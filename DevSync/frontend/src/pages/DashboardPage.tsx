import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FolderKanban,
  CheckSquare,
  Loader2,
  Plus,
} from 'lucide-react';
import api from '../lib/api';

interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  inReviewTasks: number;
  myOpenTasks: number;
  projectProgress: Record<string, number>;
  recentActivity: any[];
}

interface ProjectSummary {
  id: string;
  name: string;
  key: string;
  status: string;
  tasks?: { id: string; status: string }[];
  _count?: { tasks: number };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats').catch(() => ({ data: null })),
      api.get('/projects').catch(() => ({ data: [] })),
    ])
      .then(([statsRes, projectsRes]) => {
        if (statsRes.data) setStats(statsRes.data);
        if (Array.isArray(projectsRes.data)) setProjects(projectsRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[55vh]">
        <Loader2 className="w-6 h-6 text-zinc-400 animate-spin" />
      </div>
    );
  }

  const totalTasks = stats?.totalTasks ?? 0;
  const completedTasks = stats?.completedTasks ?? 0;
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const metrics = [
    { label: 'Active projects', value: stats?.totalProjects ?? projects.length, sub: 'Workspace' },
    { label: 'Total tasks', value: totalTasks, sub: `${stats?.inProgressTasks ?? 0} in progress` },
    { label: 'Completed', value: completedTasks, sub: `${completionPct}% velocity` },
    { label: 'Assigned to you', value: stats?.myOpenTasks ?? 0, sub: 'Open items' },
  ];

  const statusBreakdown = [
    { label: 'To Do', value: stats?.todoTasks ?? 0, dot: 'bg-zinc-400' },
    { label: 'In Progress', value: stats?.inProgressTasks ?? 0, dot: 'bg-blue-600' },
    { label: 'In Review', value: stats?.inReviewTasks ?? 0, dot: 'bg-amber-500' },
    { label: 'Done', value: completedTasks, dot: 'bg-emerald-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Overview</h1>
          <p className="text-[13px] text-zinc-500 mt-0.5">
            Workspace velocity, active projects, and recent engineering events.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/app/tasks"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-zinc-200 hover:bg-zinc-50 text-[13px] font-medium text-zinc-700 transition-colors"
          >
            <CheckSquare className="w-3.5 h-3.5 text-zinc-500" />
            Task Board
          </Link>
          <Link
            to="/app/projects"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-950 hover:bg-zinc-800 text-[13px] font-medium text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Project
          </Link>
        </div>
      </div>

      {/* Unified Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-zinc-200 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-zinc-200">
        {metrics.map((m) => (
          <div key={m.label} className="p-4 sm:p-5">
            <p className="text-xs font-medium text-zinc-500">{m.label}</p>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                {m.value}
              </span>
              <span className="text-[11px] font-mono text-zinc-400">{m.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Two-Column Content */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Column: Active Projects + Status Breakdown */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active Projects */}
          <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-zinc-950 flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-zinc-500" />
                Active Projects
              </h2>
              <Link
                to="/app/projects"
                className="text-xs font-medium text-zinc-500 hover:text-zinc-950 inline-flex items-center gap-1 transition-colors"
              >
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {projects.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-zinc-500">
                No projects yet.{' '}
                <Link to="/app/projects" className="text-blue-600 font-medium hover:underline">
                  Create your first project
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {projects.slice(0, 5).map((p) => {
                  const pTotal = p.tasks?.length ?? p._count?.tasks ?? 0;
                  const pDone = p.tasks?.filter((t) => t.status === 'DONE').length ?? 0;
                  const pPct = pTotal > 0 ? Math.round((pDone / pTotal) * 100) : 0;
                  return (
                    <Link
                      key={p.id}
                      to={`/app/projects/${p.id}`}
                      className="block px-4 py-3 hover:bg-zinc-50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[11px] font-mono font-medium text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded">
                            {p.key}
                          </span>
                          <span className="text-[13px] font-medium text-zinc-900 truncate">
                            {p.name}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-zinc-500 flex-shrink-0">
                          {pDone}/{pTotal}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                          style={{ width: `${pPct}%` }}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sprint Status Distribution */}
          <div className="bg-white border border-zinc-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[13px] font-semibold text-zinc-950">Task Distribution</h2>
              <span className="text-xs font-mono text-zinc-500">{totalTasks} total</span>
            </div>

            {/* Proportional Multi-Segment Bar */}
            <div className="h-2 rounded-full bg-zinc-100 overflow-hidden flex mb-4">
              {totalTasks > 0 &&
                statusBreakdown.map((item) => {
                  const widthPct = (item.value / totalTasks) * 100;
                  if (widthPct === 0) return null;
                  return (
                    <div
                      key={item.label}
                      className={`${item.dot} h-full transition-all duration-300`}
                      style={{ width: `${widthPct}%` }}
                      title={`${item.label}: ${item.value}`}
                    />
                  );
                })}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {statusBreakdown.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-zinc-50 border border-zinc-100 text-xs"
                >
                  <span className="flex items-center gap-2 text-zinc-600">
                    <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                    {item.label}
                  </span>
                  <span className="font-mono font-medium text-zinc-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Activity Feed */}
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-lg flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-zinc-950">Recent Activity</h2>
            <Link
              to="/app/activity"
              className="text-xs font-medium text-zinc-500 hover:text-zinc-950 inline-flex items-center gap-1 transition-colors"
            >
              Audit log <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {!stats?.recentActivity?.length ? (
            <div className="flex-1 flex flex-col items-center justify-center py-14 px-4 text-center">
              <p className="text-[13px] font-medium text-zinc-700">No recent events</p>
              <p className="text-xs text-zinc-500 mt-1">
                Project updates, task transitions, and team actions appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 max-h-[420px] overflow-y-auto">
              {stats.recentActivity.map((a: any) => (
                <div
                  key={a.id}
                  className="px-4 py-3 flex items-start gap-3 hover:bg-zinc-50/70 transition-colors"
                >
                  <div className="w-7 h-7 rounded-md bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 font-semibold text-[11px] flex-shrink-0 mt-0.5">
                    {a.user?.name?.charAt(0)?.toUpperCase() || 'S'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-zinc-900 leading-snug">
                      {a.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-zinc-500">
                      <span>{a.user?.name || 'System'}</span>
                      <span className="text-zinc-300">·</span>
                      <span className="font-mono">
                        {new Date(a.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {a.project && (
                        <>
                          <span className="text-zinc-300">·</span>
                          <span className="font-mono text-zinc-700 bg-zinc-100 px-1.5 py-0.5 rounded">
                            {a.project.key}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
