import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderKanban, Loader2, Trash2, ArrowRight } from 'lucide-react';
import api from '../lib/api';
import { useToast } from '../contexts/ToastContext';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';

interface Project {
  id: string;
  name: string;
  key: string;
  description?: string;
  status: string;
  createdAt: string;
  team?: { id: string; name: string };
  _count?: { tasks: number; documents: number };
  tasks?: { id: string; status: string }[];
}

interface Team {
  id: string;
  name: string;
}

const statusBadges: Record<string, { label: string; style: string }> = {
  PLANNING: { label: 'Planning', style: 'bg-slate-100 text-slate-700 border-slate-200' },
  ACTIVE: { label: 'Active', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ON_HOLD: { label: 'On Hold', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  COMPLETED: { label: 'Completed', style: 'bg-blue-50 text-blue-700 border-blue-200' },
  ARCHIVED: { label: 'Archived', style: 'bg-slate-100 text-slate-500 border-slate-200' },
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [teamId, setTeamId] = useState('');
  const [creating, setCreating] = useState(false);
  const { toast } = useToast();

  const fetchProjects = () => {
    api.get('/projects').then((r) => setProjects(r.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProjects();
    api.get('/teams').then((r) => setTeams(r.data)).catch(() => {});
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!teamId) { toast('warning', 'Please select a team'); return; }
    setCreating(true);
    try {
      await api.post('/projects', { name, description: description || undefined, teamId });
      toast('success', 'Project created successfully');
      setModalOpen(false);
      setName('');
      setDescription('');
      setTeamId('');
      fetchProjects();
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      await api.delete(`/projects/${id}`);
      toast('success', 'Project deleted');
      setProjects((p) => p.filter((x) => x.id !== id));
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to delete project');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">Projects</h1>
          <p className="text-sm text-slate-500 mt-1">Manage project roadmaps, progress, and linked repositories</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="w-7 h-7" />}
          title="No projects created yet"
          description="Create your first project to organize developer tasks, track milestones, and sync documents."
          action={
            <button
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Create Project
            </button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => {
            const totalTasks = project.tasks?.length || project._count?.tasks || 0;
            const doneTasks = project.tasks?.filter((t) => t.status === 'DONE').length ?? 0;
            const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
            const badge = statusBadges[project.status] || statusBadges.ACTIVE;

            return (
              <Link
                key={project.id}
                to={`/app/projects/${project.id}`}
                className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between relative"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                      {project.key}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${badge.style}`}>
                      {badge.label}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-1.5 text-base">
                    {project.name}
                  </h3>

                  {project.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                      {project.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 mt-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                    <span className="font-medium text-slate-600">{project.team?.name || 'General Team'}</span>
                    <span className="font-mono">{doneTasks}/{totalTasks} tasks</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-2">
                    <span>{pct}% complete</span>
                    <span className="inline-flex items-center gap-1 text-blue-600 font-semibold group-hover:translate-x-0.5 transition-transform">
                      Open <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDelete(project.id);
                  }}
                  className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-red-50 transition-all cursor-pointer"
                  title="Delete project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </Link>
            );
          })}
        </div>
      )}

      {/* Modal Create Project */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create New Project">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Team</label>
            <select
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
            >
              <option value="">Select a team...</option>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Project Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
              placeholder="e.g. Identity Service API"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600 resize-none"
              placeholder="What are the goals of this project?"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
            >
              {creating ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
