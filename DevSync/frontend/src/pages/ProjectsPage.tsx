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
  PLANNING: { label: 'Planning', style: 'bg-zinc-100 text-zinc-700 border-zinc-200' },
  ACTIVE: { label: 'Active', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ON_HOLD: { label: 'On Hold', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  COMPLETED: { label: 'Completed', style: 'bg-blue-50 text-blue-700 border-blue-200' },
  ARCHIVED: { label: 'Archived', style: 'bg-zinc-100 text-zinc-500 border-zinc-200' },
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
    api
      .get('/projects')
      .then((r) => setProjects(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProjects();
    api
      .get('/teams')
      .then((r) => setTeams(r.data))
      .catch(() => {});
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!teamId) {
      toast('warning', 'Please select a team');
      return;
    }
    setCreating(true);
    try {
      await api.post('/projects', { name, description: description || undefined, teamId });
      toast('success', 'Project created');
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
      <div className="flex items-center justify-center h-[55vh]">
        <Loader2 className="w-6 h-6 text-zinc-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Projects</h1>
          <p className="text-[13px] text-zinc-500 mt-0.5">
            Track milestones, sprint progress, and linked tasks across your teams.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      {/* Grid */}
      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="w-5 h-5" />}
          title="No projects yet"
          description="Create your first project to organize developer tasks, track milestones, and sync technical docs."
          action={
            <button
              onClick={() => setModalOpen(true)}
              className="px-3.5 py-2 rounded-md bg-zinc-950 text-white text-[13px] font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Create Project
            </button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => {
            const totalTasks = project.tasks?.length || project._count?.tasks || 0;
            const doneTasks = project.tasks?.filter((t) => t.status === 'DONE').length ?? 0;
            const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
            const badge = statusBadges[project.status] || statusBadges.ACTIVE;

            return (
              <Link
                key={project.id}
                to={`/app/projects/${project.id}`}
                className="group bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg p-5 transition-colors flex flex-col justify-between relative"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-mono font-medium text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                      {project.key}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${badge.style}`}>
                        {badge.label}
                      </span>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDelete(project.id);
                        }}
                        aria-label={`Delete ${project.name}`}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-zinc-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-all cursor-pointer"
                        title="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-semibold text-zinc-950 group-hover:text-blue-600 transition-colors text-[15px] mb-1">
                    {project.name}
                  </h3>

                  {project.description && (
                    <p className="text-[13px] text-zinc-500 line-clamp-2 leading-relaxed mb-4">
                      {project.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-zinc-100 mt-3">
                  <div className="flex items-center justify-between text-xs text-zinc-500 mb-1.5">
                    <span className="font-medium text-zinc-600 truncate">
                      {project.team?.name || 'Engineering'}
                    </span>
                    <span className="font-mono text-[11px] flex-shrink-0">
                      {doneTasks}/{totalTasks} tasks
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-3">
                    <span className="font-mono">{pct}% complete</span>
                    <span className="inline-flex items-center gap-1 text-zinc-700 group-hover:text-blue-600 font-medium transition-colors">
                      Open <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create project">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Project name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] placeholder-zinc-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              placeholder="e.g. Payments Gateway API"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Team</label>
            <select
              required
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            >
              <option value="">Select a team...</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            {teams.length === 0 && (
              <p className="text-xs text-amber-600 mt-1.5">
                You need to create a team first on the Teams page.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] placeholder-zinc-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 resize-none"
              placeholder="Brief overview of the project scope..."
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3.5 py-2 rounded-md text-[13px] font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors disabled:opacity-50 cursor-pointer"
            >
              {creating ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
