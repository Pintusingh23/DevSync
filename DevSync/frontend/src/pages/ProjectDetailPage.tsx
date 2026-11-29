import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckSquare, FileText, Loader2, Users } from 'lucide-react';
import api from '../lib/api';

interface ProjectDetail {
  id: string;
  name: string;
  key: string;
  description?: string;
  status: string;
  startDate?: string;
  dueDate?: string;
  createdAt: string;
  team?: { id: string; name: string; members?: any[] };
  createdBy?: { id: string; name: string; email: string; avatarUrl?: string };
  tasks?: { id: string; title: string; status: string; priority: string; assignee?: any }[];
  _count?: { tasks: number; documents: number };
}

const statusColors: Record<string, string> = {
  PLANNING: 'bg-navy-300/20 text-navy-100',
  ACTIVE: 'bg-accent-green/10 text-accent-green',
  ON_HOLD: 'bg-accent-amber/10 text-accent-amber',
  COMPLETED: 'bg-accent-blue/10 text-accent-blue',
  ARCHIVED: 'bg-navy-400/20 text-navy-200',
};

const priorityColors: Record<string, string> = {
  LOW: 'text-navy-200',
  MEDIUM: 'text-accent-blue',
  HIGH: 'text-accent-amber',
  URGENT: 'text-accent-red',
};

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.get(`/projects/${id}`)
      .then((r) => setProject(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="flex items-center justify-center h-[60vh]"><Loader2 className="w-8 h-8 text-accent-blue animate-spin" /></div>;
  }

  if (!project) {
    return <div className="text-center py-20 text-text-muted">Project not found</div>;
  }

  const tasks = project.tasks || [];
  const doneTasks = tasks.filter((t) => t.status === 'DONE').length;
  const pct = tasks.length > 0 ? Math.round((doneTasks / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <Link to="/app/projects" className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Projects
      </Link>

      <div className="bg-surface border border-border-subtle rounded-xl p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs font-mono text-text-muted bg-navy-700 px-2 py-0.5 rounded">{project.key}</span>
              <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${statusColors[project.status] || ''}`}>
                {project.status.replace('_', ' ')}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-text-primary">{project.name}</h1>
            {project.description && <p className="text-text-secondary mt-2 max-w-2xl">{project.description}</p>}
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm text-text-muted mt-4">
          <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {project.team?.name}</span>
          <span className="flex items-center gap-1.5"><CheckSquare className="w-4 h-4" /> {tasks.length} tasks</span>
          <span className="flex items-center gap-1.5"><FileText className="w-4 h-4" /> {project._count?.documents ?? 0} docs</span>
          {project.createdBy && <span>Created by {project.createdBy.name}</span>}
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-sm mb-1.5">
            <span className="text-text-secondary">Progress</span>
            <span className="text-text-primary font-medium">{pct}%</span>
          </div>
          <div className="h-2 rounded-full bg-navy-700 overflow-hidden">
            <div className="h-full rounded-full bg-accent-green transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Task list */}
      <div className="bg-surface border border-border-subtle rounded-xl p-6">
        <h2 className="text-base font-semibold text-text-primary mb-4">Tasks</h2>
        {tasks.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-6">No tasks in this project yet. Go to the Tasks page to create one.</p>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-navy-800/50 border border-border-subtle/50">
                <div className={`w-2 h-2 rounded-full ${task.status === 'DONE' ? 'bg-accent-green' : task.status === 'IN_PROGRESS' ? 'bg-accent-blue' : task.status === 'IN_REVIEW' ? 'bg-accent-amber' : 'bg-navy-300'}`} />
                <span className={`text-sm flex-1 ${task.status === 'DONE' ? 'text-text-muted line-through' : 'text-text-primary'}`}>{task.title}</span>
                <span className={`text-xs font-medium ${priorityColors[task.priority] || ''}`}>{task.priority}</span>
                <span className="text-xs text-text-muted">{task.status.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Team Members */}
      {project.team?.members && project.team.members.length > 0 && (
        <div className="bg-surface border border-border-subtle rounded-xl p-6">
          <h2 className="text-base font-semibold text-text-primary mb-4">Team Members</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {project.team.members.map((m: any) => (
              <div key={m.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-navy-800/50 border border-border-subtle/50">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-violet to-accent-pink flex items-center justify-center text-white text-xs font-semibold">
                  {m.user?.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary truncate">{m.user?.name}</p>
                  <p className="text-xs text-text-muted truncate">{m.user?.email}</p>
                </div>
                <span className="text-xs text-text-muted">{m.role}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
