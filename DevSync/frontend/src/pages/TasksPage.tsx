import { useEffect, useState, type FormEvent } from 'react';
import { Plus, CheckSquare, Loader2, Search } from 'lucide-react';
import api from '../lib/api';
import { useToast } from '../contexts/ToastContext';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  tags: string[];
  project?: { id: string; name: string; key: string };
  assignee?: { id: string; name: string; avatarUrl?: string };
  reporter?: { id: string; name: string };
}

interface Project {
  id: string;
  name: string;
  key: string;
  teamId: string;
}

const statusColumns = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];
const statusLabels: Record<string, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  IN_REVIEW: 'In Review',
  DONE: 'Done',
};
const statusDot: Record<string, string> = {
  TODO: 'bg-zinc-400',
  IN_PROGRESS: 'bg-blue-600',
  IN_REVIEW: 'bg-amber-500',
  DONE: 'bg-emerald-600',
};
const priorityColors: Record<string, string> = {
  LOW: 'border-zinc-200 text-zinc-600 bg-zinc-50',
  MEDIUM: 'border-blue-200 text-blue-700 bg-blue-50',
  HIGH: 'border-amber-200 text-amber-700 bg-amber-50',
  URGENT: 'border-red-200 text-red-700 bg-red-50',
};

export default function TasksPage() {
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [view, setView] = useState<'kanban' | 'list'>('kanban');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [creating, setCreating] = useState(false);

  const fetchTasks = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterProject) params.set('projectId', filterProject);
    api
      .get(`/tasks?${params.toString()}`)
      .then((r) => setTasks(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTasks();
    api
      .get('/projects')
      .then((r) => setProjects(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchTasks, 300);
    return () => clearTimeout(t);
  }, [search, filterProject]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!projectId) {
      toast('warning', 'Select a project');
      return;
    }
    setCreating(true);
    try {
      await api.post('/tasks', {
        title,
        description: description || undefined,
        projectId,
        priority,
      });
      toast('success', 'Task created');
      setModalOpen(false);
      setTitle('');
      setDescription('');
      setProjectId('');
      setPriority('MEDIUM');
      fetchTasks();
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to create task');
    } finally {
      setCreating(false);
    }
  };

  const updateStatus = async (taskId: string, status: string) => {
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
      toast('success', `Moved to ${statusLabels[status] || status}`);
    } catch {
      toast('error', 'Failed to update task');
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
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Tasks</h1>
          <p className="text-[13px] text-zinc-500 mt-0.5">
            Track issues across sprint stages and update status in real time.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Task
        </button>
      </div>

      {/* Filters & View Switcher */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-2.5 rounded-lg border border-zinc-200">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-8 pr-3 py-1.5 rounded-md bg-zinc-50 border border-zinc-200 text-[13px] text-zinc-950 placeholder-zinc-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
          />
        </div>

        <select
          value={filterProject}
          onChange={(e) => setFilterProject(e.target.value)}
          aria-label="Filter by project"
          className="px-3 py-1.5 rounded-md bg-zinc-50 border border-zinc-200 text-[13px] text-zinc-700 focus:outline-none focus:border-blue-600 focus:bg-white cursor-pointer"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <div className="flex rounded-md border border-zinc-200 bg-zinc-50 p-0.5">
          {(['kanban', 'list'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1 rounded text-xs font-medium capitalize transition-colors cursor-pointer ${
                view === v
                  ? 'bg-white text-zinc-950 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="w-5 h-5" />}
          title="No tasks found"
          description="Create your first task or adjust your search and project filters."
          action={
            <button
              onClick={() => setModalOpen(true)}
              className="px-3.5 py-2 rounded-md bg-zinc-950 text-white text-[13px] font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Create Task
            </button>
          }
        />
      ) : view === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {statusColumns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col);
            return (
              <div
                key={col}
                className="bg-zinc-100/70 rounded-lg p-3 border border-zinc-200/80 flex flex-col min-h-[340px]"
              >
                <div className="flex items-center justify-between px-1 mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${statusDot[col]}`} />
                    <span className="text-xs font-semibold text-zinc-800">
                      {statusLabels[col]}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-500 bg-white border border-zinc-200 px-1.5 py-0.5 rounded">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-3.5 rounded-md bg-white border border-zinc-200 hover:border-zinc-300 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        {task.project && (
                          <span className="text-[10px] font-mono font-medium text-zinc-600 bg-zinc-100 px-1.5 py-0.5 rounded">
                            {task.project.key}
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border ${
                            priorityColors[task.priority] || priorityColors.MEDIUM
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      <h4 className="text-[13px] font-medium text-zinc-950 mb-1 leading-snug">
                        {task.title}
                      </h4>

                      {task.description && (
                        <p className="text-xs text-zinc-500 line-clamp-2 mb-3 leading-relaxed">
                          {task.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-100">
                        <select
                          value={task.status}
                          onChange={(e) => updateStatus(task.id, e.target.value)}
                          aria-label={`Status for ${task.title}`}
                          className="text-[11px] bg-zinc-50 border border-zinc-200 rounded px-2 py-1 text-zinc-700 font-medium focus:outline-none focus:border-blue-600 cursor-pointer"
                        >
                          {statusColumns.map((s) => (
                            <option key={s} value={s}>
                              {statusLabels[s]}
                            </option>
                          ))}
                        </select>

                        {task.assignee && (
                          <div
                            className="w-6 h-6 rounded bg-zinc-900 flex items-center justify-center text-white text-[10px] font-semibold"
                            title={task.assignee.name}
                          >
                            {task.assignee.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-zinc-200 rounded-lg overflow-x-auto">
          <table className="w-full text-[13px] min-w-[640px]">
            <thead>
              <tr className="border-b border-zinc-200 text-left text-xs font-medium text-zinc-500 bg-zinc-50">
                <th className="py-2.5 px-4">Task</th>
                <th className="py-2.5 px-4">Project</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Priority</th>
                <th className="py-2.5 px-4">Assignee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {tasks.map((t) => (
                <tr key={t.id} className="hover:bg-zinc-50/70 transition-colors">
                  <td className="py-3 px-4 font-medium text-zinc-950">{t.title}</td>
                  <td className="py-3 px-4 font-mono text-xs text-zinc-600">
                    {t.project?.key || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={t.status}
                      onChange={(e) => updateStatus(t.id, e.target.value)}
                      className="text-xs bg-zinc-50 border border-zinc-200 rounded px-2 py-1 text-zinc-700 font-medium cursor-pointer"
                    >
                      {statusColumns.map((s) => (
                        <option key={s} value={s}>
                          {statusLabels[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded border ${
                        priorityColors[t.priority] || priorityColors.MEDIUM
                      }`}
                    >
                      {t.priority}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-zinc-600">
                    {t.assignee?.name || 'Unassigned'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Task Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create task">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Task title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] placeholder-zinc-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              placeholder="e.g. Implement JWT token rotation"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">Project</label>
              <select
                required
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] focus:outline-none focus:border-blue-600"
              >
                <option value="">Select project...</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] focus:outline-none focus:border-blue-600"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] placeholder-zinc-400 focus:outline-none focus:border-blue-600 resize-none"
              placeholder="Details, acceptance criteria, links..."
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3.5 py-2 rounded-md text-[13px] font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium disabled:opacity-50 cursor-pointer"
            >
              {creating ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
