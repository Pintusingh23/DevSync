import { useEffect, useState } from 'react';
import { FolderKanban, CheckSquare, TrendingUp, Clock, Loader2, ShieldCheck, Zap } from 'lucide-react';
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

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Active Projects',
      value: stats?.totalProjects ?? 0,
      icon: FolderKanban,
      color: 'bg-blue-50 text-blue-600 border border-blue-100',
      badge: 'Team',
    },
    {
      label: 'Sprint Backlog / Tasks',
      value: stats?.totalTasks ?? 0,
      icon: CheckSquare,
      color: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
      badge: 'Scope',
    },
    {
      label: 'Completed Tasks',
      value: stats?.completedTasks ?? 0,
      icon: TrendingUp,
      color: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
      badge: 'Shipped',
    },
    {
      label: 'Assigned to Me',
      value: stats?.myOpenTasks ?? 0,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600 border border-amber-100',
      badge: 'Actionable',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 flex items-center gap-3">
            Dashboard
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Synced
            </span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time project telemetry and engineering sprint tracking.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition-all duration-200 group relative overflow-hidden hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center font-bold group-hover:scale-105 transition-transform`}>
                <card.icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                {card.badge}
              </span>
            </div>
            <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{card.value}</p>
            <p className="text-xs font-medium text-slate-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Two Columns: Task Distribution + Recent Activity */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Progress Card */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-600" />
                Sprint Status Breakdown
              </h2>
              <span className="text-xs text-slate-500 font-mono">{stats?.totalTasks || 0} Total</span>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Backlog / Todo', value: stats?.todoTasks ?? 0, color: 'bg-slate-400' },
                { label: 'In Development', value: stats?.inProgressTasks ?? 0, color: 'bg-blue-600' },
                { label: 'Code Review', value: stats?.inReviewTasks ?? 0, color: 'bg-amber-500' },
                { label: 'Completed / Shipped', value: stats?.completedTasks ?? 0, color: 'bg-emerald-500' },
              ].map((item) => {
                const total = stats?.totalTasks || 1;
                const pct = Math.round((item.value / total) * 100);
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 font-medium">{item.label}</span>
                      <span className="text-slate-500 font-mono">{item.value} ({pct}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all duration-500 shadow-sm`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              Dual-Store Architecture
            </span>
            <span className="text-emerald-600 font-medium">Synced</span>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200 flex flex-col shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              Recent Domain Events
            </h2>
            <span className="text-xs text-slate-500">Live Feed</span>
          </div>

          {!stats?.recentActivity?.length ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-slate-400">
              <p className="text-sm">No activity recorded yet.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {stats.recentActivity.map((a: any) => (
                <div
                  key={a.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors flex items-start gap-3.5"
                >
                  <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs flex-shrink-0 mt-0.5">
                    {a.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-900 leading-snug">{a.summary}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-500">
                      <span>{a.user?.name || 'System'}</span>
                      <span>·</span>
                      <span>{new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {a.project && (
                        <>
                          <span>·</span>
                          <span className="text-blue-600 font-mono font-medium">{a.project.key}</span>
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
