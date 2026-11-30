import { useEffect, useState, type FormEvent } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckSquare,
  FileText,
  Loader2,
  Users,
  Plus,
  ExternalLink,
  Layers,
} from 'lucide-react';
import api from '../lib/api';
import { useToast } from '../contexts/ToastContext';
import Modal from '../components/ui/Modal';

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  tags?: string[];
  assignee?: { id: string; name: string; avatarUrl?: string };
}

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
  createdBy?: { id: string; name: string; email: string };
  tasks?: Task[];
  _count?: { tasks: number; documents: number };
}

const statusBadges: Record<string, { label: string; style: string }> = {
  PLANNING: { label: 'Planning', style: 'bg-slate-100 text-slate-700 border-slate-200' },
  ACTIVE: { label: 'Active', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ON_HOLD: { label: 'On Hold', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  COMPLETED: { label: 'Completed', style: 'bg-blue-50 text-blue-700 border-blue-200' },
  ARCHIVED: { label: 'Archived', style: 'bg-slate-100 text-slate-500 border-slate-200' },
};

const priorityBadges: Record<string, string> = {
  LOW: 'border-slate-200 text-slate-600 bg-slate-50',
  MEDIUM: 'border-blue-200 text-blue-700 bg-blue-50',
  HIGH: 'border-amber-200 text-amber-700 bg-amber-50',
  URGENT: 'border-red-200 text-red-700 bg-red-50',
};

const taskStatuses = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];
const taskStatusLabels: Record<string, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  IN_REVIEW: 'In Review',
  DONE: 'Done',
};
const taskStatusPills: Record<string, string> = {
  TODO: 'bg-slate-100 text-slate-700 border-slate-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-200',
  IN_REVIEW: 'bg-amber-50 text-amber-700 border-amber-200',
  DONE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // New task modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [creatingTask, setCreatingTask] = useState(false);

  const fetchProjectData = () => {
    if (!id) return;
    Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/tasks?projectId=${id}`),
    ])
      .then(([projRes, tasksRes]) => {
        setProject(projRes.data);
        // Combine tasks from tasks API and project.tasks (deduplicated by id)
        const allTasksMap = new Map<string, Task>();
        (projRes.data.tasks || []).forEach((t: Task) => allTasksMap.set(t.id, t));
        (tasksRes.data || []).forEach((t: Task) => allTasksMap.set(t.id, t));
        setTasks(Array.from(allTasksMap.values()));
      })
      .catch((err) => {
        toast('error', err?.response?.data?.message || 'Failed to load project details');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const handleCreateTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) {
      toast('warning', 'Task title is required');
      return;
    }
    setCreatingTask(true);
    try {
      const { data } = await api.post('/tasks', {
        title: taskTitle.trim(),
        description: taskDesc.trim() || undefined,
        projectId: id,
        priority: taskPriority,
      });
      toast('success', 'Task created successfully!');
      setTasks((prev) => [data, ...prev]);
      setModalOpen(false);
      setTaskTitle('');
      setTaskDesc('');
      setTaskPriority('MEDIUM');
      // Refresh project telemetry
      fetchProjectData();
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to create task');
    } finally {
      setCreatingTask(false);
    }
  };

  const handleUpdateStatus = async (taskId: string, newStatus: string) => {
    try {
      await api.patch(`/tasks/${taskId}`, { status: newStatus });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)),
      );
      toast('success', `Task updated to ${taskStatusLabels[newStatus]}`);
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to update task');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl p-8">
        <h2 className="text-lg font-bold text-slate-800 mb-2">Project not found</h2>
        <p className="text-sm text-slate-500 mb-4">This project may have been deleted or moved.</p>
        <Link
          to="/app/projects"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Projects
        </Link>
      </div>
    );
  }

  const doneTasks = tasks.filter((t) => t.status === 'DONE').length;
  const pct = tasks.length > 0 ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const badge = statusBadges[project.status] || statusBadges.ACTIVE;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link
          to="/app/projects"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Projects
        </Link>
      </div>

      {/* Project Overview Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
                {project.key}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.style}`}>
                {badge.label}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              {project.name}
            </h1>
            {project.description && (
              <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
                {project.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Task
            </button>
            <Link
              to="/app/tasks"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-slate-400" /> Kanban Board
            </Link>
          </div>
        </div>

        {/* Project Meta Information */}
        <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm text-slate-500 mt-4 pt-4 border-t border-slate-100">
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <Users className="w-4 h-4 text-slate-400" /> {project.team?.name || 'Engineering Team'}
          </span>
          <span className="flex items-center gap-1.5">
            <CheckSquare className="w-4 h-4 text-slate-400" /> {tasks.length} tasks
          </span>
          <span className="flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-slate-400" /> {project._count?.documents ?? 0} docs
          </span>
          {project.createdBy && (
            <span className="text-slate-400">
              Created by <strong className="text-slate-700 font-medium">{project.createdBy.name}</strong>
            </span>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
            <span className="font-semibold text-slate-700">Project Completion</span>
            <span className="font-mono font-bold text-slate-900">
              {doneTasks} of {tasks.length} tasks completed ({pct}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tasks Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-950">
              Project Tasks ({tasks.length})
            </h2>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
          >
            + Create New
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <CheckSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No tasks in this project yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Add your first task to start tracking work items, sprint tickets, and deliverables.
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              + Create First Task
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 hover:bg-slate-50 hover:border-slate-300 transition-all"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                      task.status === 'DONE'
                        ? 'bg-emerald-500'
                        : task.status === 'IN_PROGRESS'
                        ? 'bg-blue-600'
                        : task.status === 'IN_REVIEW'
                        ? 'bg-amber-500'
                        : 'bg-slate-400'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold truncate ${
                        task.status === 'DONE'
                          ? 'text-slate-400 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-shrink-0 self-end sm:self-center">
                  {/* Priority badge */}
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                      priorityBadges[task.priority] || priorityBadges.MEDIUM
                    }`}
                  >
                    {task.priority}
                  </span>

                  {/* Status select pill */}
                  <select
                    value={task.status}
                    onChange={(e) => handleUpdateStatus(task.id, e.target.value)}
                    className={`text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                      taskStatusPills[task.status] || taskStatusPills.TODO
                    }`}
                  >
                    {taskStatuses.map((st) => (
                      <option key={st} value={st}>
                        {taskStatusLabels[st]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`Add Task to ${project.name}`}>
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Implement OAuth login with GitHub"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description (optional)
            </label>
            <textarea
              rows={3}
              placeholder="Provide technical requirements or acceptance criteria..."
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Priority
            </label>
            <select
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 cursor-pointer"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingTask}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {creatingTask && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
