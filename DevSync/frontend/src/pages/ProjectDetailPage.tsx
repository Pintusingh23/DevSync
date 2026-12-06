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
  PLANNING: { label: 'Planning', style: 'bg-zinc-100 text-zinc-700 border-zinc-200' },
  ACTIVE: { label: 'Active', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ON_HOLD: { label: 'On Hold', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  COMPLETED: { label: 'Completed', style: 'bg-blue-50 text-blue-700 border-blue-200' },
  ARCHIVED: { label: 'Archived', style: 'bg-zinc-100 text-zinc-500 border-zinc-200' },
};

const priorityBadges: Record<string, string> = {
  LOW: 'border-zinc-200 text-zinc-600 bg-zinc-50',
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
  TODO: 'bg-zinc-100 text-zinc-700 border-zinc-200',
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
      toast('success', 'Task created');
      setTasks((prev) => [data, ...prev]);
      setModalOpen(false);
      setTaskTitle('');
      setTaskDesc('');
      setTaskPriority('MEDIUM');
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
      toast('success', `Task moved to ${taskStatusLabels[newStatus]}`);
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to update task');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[55vh]">
        <Loader2 className="w-6 h-6 text-zinc-400 animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-16 bg-white border border-zinc-200 rounded-lg p-8">
        <h2 className="text-base font-semibold text-zinc-950 mb-1">Project not found</h2>
        <p className="text-[13px] text-zinc-500 mb-5">This project may have been deleted or moved.</p>
        <Link
          to="/app/projects"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-zinc-950 text-white text-[13px] font-medium hover:bg-zinc-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Projects
        </Link>
      </div>
    );
  }

  const doneTasks = tasks.filter((t) => t.status === 'DONE').length;
  const pct = tasks.length > 0 ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const badge = statusBadges[project.status] || statusBadges.ACTIVE;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-zinc-500">
        <Link to="/app/projects" className="hover:text-zinc-950 transition-colors inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Projects
        </Link>
        <span className="text-zinc-300">/</span>
        <span className="font-mono text-zinc-700">{project.key}</span>
      </div>

      {/* Project Overview */}
      <div className="bg-white border border-zinc-200 rounded-lg p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="text-[11px] font-mono font-medium text-zinc-600 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded">
                {project.key}
              </span>
              <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${badge.style}`}>
                {badge.label}
              </span>
            </div>
            <h1 className="text-xl font-semibold text-zinc-950 tracking-tight">
              {project.name}
            </h1>
            {project.description && (
              <p className="text-[13px] text-zinc-600 mt-1.5 max-w-2xl leading-relaxed">
                {project.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Task
            </button>
            <Link
              to="/app/tasks"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-[13px] font-medium transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400" /> Board
            </Link>
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-5 text-xs text-zinc-500 pt-4 border-t border-zinc-100">
          <span className="flex items-center gap-1.5 font-medium text-zinc-700">
            <Users className="w-3.5 h-3.5 text-zinc-400" /> {project.team?.name || 'Engineering'}
          </span>
          <span className="flex items-center gap-1.5">
            <CheckSquare className="w-3.5 h-3.5 text-zinc-400" /> {tasks.length} tasks
          </span>
          <span className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-zinc-400" /> {project._count?.documents ?? 0} docs
          </span>
          {project.createdBy && (
            <span>
              Owner: <strong className="text-zinc-700 font-medium">{project.createdBy.name}</strong>
            </span>
          )}
        </div>

        {/* Progress */}
        <div className="mt-5 pt-4 border-t border-zinc-100">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-zinc-700">Completion</span>
            <span className="font-mono text-zinc-600">
              {doneTasks}/{tasks.length} done ({pct}%)
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-zinc-950">
            Project Tasks ({tasks.length})
          </h2>
          <button
            onClick={() => setModalOpen(true)}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            + Add task
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-12 px-4">
            <CheckSquare className="w-7 h-7 text-zinc-300 mx-auto mb-2" />
            <p className="text-[13px] font-medium text-zinc-800">No tasks in this project</p>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
              Add your first task to start tracking deliverables and sprint progress.
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-4 px-3.5 py-1.5 rounded-md bg-zinc-950 text-white text-xs font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Create First Task
            </button>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-zinc-50/70 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      task.status === 'DONE'
                        ? 'bg-emerald-600'
                        : task.status === 'IN_PROGRESS'
                        ? 'bg-blue-600'
                        : task.status === 'IN_REVIEW'
                        ? 'bg-amber-500'
                        : 'bg-zinc-400'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[13px] font-medium truncate ${
                        task.status === 'DONE'
                          ? 'text-zinc-400 line-through'
                          : 'text-zinc-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-zinc-500 truncate mt-0.5">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                  <span
                    className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded border ${
                      priorityBadges[task.priority] || priorityBadges.MEDIUM
                    }`}
                  >
                    {task.priority}
                  </span>

                  <select
                    value={task.status}
                    onChange={(e) => handleUpdateStatus(task.id, e.target.value)}
                    aria-label={`Change status for ${task.title}`}
                    className={`text-xs font-medium px-2.5 py-1 rounded-md border cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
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
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`Add task to ${project.name}`}>
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Task title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Implement OAuth login with GitHub"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-zinc-200 bg-white text-[13px] text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Description (optional)
            </label>
            <textarea
              rows={3}
              placeholder="Provide technical requirements or acceptance criteria..."
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-zinc-200 bg-white text-[13px] text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Priority
            </label>
            <select
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-zinc-200 bg-white text-[13px] text-zinc-950 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 cursor-pointer"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3.5 py-2 rounded-md text-[13px] font-medium text-zinc-600 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingTask}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {creatingTask && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Create Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
