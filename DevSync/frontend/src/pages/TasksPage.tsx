import { useEffect, useState, type FormEvent } from 'react';
import { Plus, CheckSquare, Loader2, Search, GripVertical } from 'lucide-react';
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

interface Project { id: string; name: string; key: string; teamId: string; }

const statusColumns = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];
const statusLabels: Record<string, string> = { TODO: 'To Do', IN_PROGRESS: 'In Progress', IN_REVIEW: 'In Review', DONE: 'Done' };
const statusDot: Record<string, string> = { TODO: 'bg-slate-400', IN_PROGRESS: 'bg-blue-600', IN_REVIEW: 'bg-amber-500', DONE: 'bg-emerald-600' };
const priorityColors: Record<string, string> = {
  LOW: 'border-slate-200 text-slate-600 bg-slate-50',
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

  // Create form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [creating, setCreating] = useState(false);

  const fetchTasks = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterProject) params.set('projectId', filterProject);
    api.get(`/tasks?${params.toString()}`).then((r) => setTasks(r.data)).catch(() => { }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchTasks(); api.get('/projects').then((r) => setProjects(r.data)).catch(() => { }); }, []);
  useEffect(() => { const t = setTimeout(fetchTasks, 300); return () => clearTimeout(t); }, [search, filterProject]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!projectId) { toast('warning', 'Select a project'); return; }
    setCreating(true);
    try {
      await api.post('/tasks', { title, description: description || undefined, projectId, priority });
      toast('success', 'Task created!');
      setModalOpen(false);
      setTitle(''); setDescription(''); setProjectId(''); setPriority('MEDIUM');
      fetchTasks();
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to create task');
    } finally { setCreating(false); }
  };

  const updateStatus = async (taskId: string, status: string) => {
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status } : t));
    } catch (err: any) {
      toast('error', 'Failed to update task');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-[60vh]"><Loader2 className="w-8 h-8 text-blue-600 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 mb-1">Tasks & Sprints</h1>
          <p className="text-sm text-slate-500">Track and manage your team workflow in real-time</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors">
          <Plus className="w-4 h-4" /> New Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks..." className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600 shadow-sm" />
        </div>
        <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm focus:outline-none focus:border-blue-600 shadow-sm">
          <option value="">All Projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm">
          <button onClick={() => setView('kanban')} className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${view === 'kanban' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'} transition-colors`}>Kanban</button>
          <button onClick={() => setView('list')} className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${view === 'list' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'} transition-colors`}>List</button>
        </div>
      </div>

      {tasks.length === 0 && !search && !filterProject ? (
        <EmptyState icon={<CheckSquare className="w-7 h-7" />} title="No tasks yet" description="Create your first task to start tracking work." action={<button onClick={() => setModalOpen(true)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Create Task</button>} />
      ) : view === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {statusColumns.map((status) => {
            const colTasks = tasks.filter((t) => t.status === status);
            return (
              <div key={status} className="bg-slate-100/70 border border-slate-200 rounded-2xl p-3.5">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <div className={`w-2.5 h-2.5 rounded-full ${statusDot[status]}`} />
                  <span className="text-sm font-bold text-slate-900">{statusLabels[status]}</span>
                  <span className="text-xs text-slate-500 font-medium ml-auto bg-white px-2 py-0.5 rounded-full border border-slate-200">{colTasks.length}</span>
                </div>
                <div className="space-y-2.5 min-h-[140px]">
                  {colTasks.map((task) => (
                    <div key={task.id} className="bg-white border border-slate-200 rounded-xl p-3.5 hover:border-slate-300 transition-all shadow-sm group cursor-pointer hover:-translate-y-0.5">
                      <div className="flex items-start gap-2">
                        <GripVertical className="w-3.5 h-3.5 text-slate-400 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 leading-snug mb-1.5">{task.title}</p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${priorityColors[task.priority] || ''}`}>{task.priority}</span>
                            {task.project && <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{task.project.key}</span>}
                          </div>
                        </div>
                      </div>
                      {task.assignee && (
                        <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-slate-100">
                          <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-700 font-bold">
                            {task.assignee.name.charAt(0)}
                          </div>
                          <span className="text-xs text-slate-500">{task.assignee.name}</span>
                        </div>
                      )}
                      {/* Status switch buttons */}
                      <div className="flex gap-1 mt-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        {statusColumns.filter((s) => s !== status).map((s) => (
                          <button key={s} onClick={() => updateStatus(task.id, s)} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 font-medium transition-colors">{statusLabels[s]}</button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-200 bg-slate-50 text-slate-600 text-left">
              <th className="px-4 py-3 font-semibold">Task</th>
              <th className="px-4 py-3 font-semibold">Project</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Priority</th>
              <th className="px-4 py-3 font-semibold">Assignee</th>
            </tr></thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className="border-b border-slate-100 hover:bg-slate-50/70 transition-colors">
                  <td className="px-4 py-3 text-slate-900 font-semibold">{task.title}</td>
                  <td className="px-4 py-3 text-slate-500">{task.project?.name || '—'}</td>
                  <td className="px-4 py-3"><span className="flex items-center gap-1.5 font-medium text-slate-700"><span className={`w-2 h-2 rounded-full ${statusDot[task.status]}`} />{statusLabels[task.status]}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-bold border ${priorityColors[task.priority]}`}>{task.priority}</span></td>
                  <td className="px-4 py-3 text-slate-500">{task.assignee?.name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Task">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Project</label>
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600">
              <option value="">Select project...</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Title</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600" placeholder="Implement user auth..." />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600 resize-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600">
              {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900">Cancel</button>
            <button type="submit" disabled={creating} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold shadow-sm disabled:opacity-50">{creating ? 'Creating...' : 'Create Task'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
