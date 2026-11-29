import { useEffect, useState } from 'react';
import { Activity, FolderKanban, CheckSquare, Users, MessageSquare, Loader2 } from 'lucide-react';
import api from '../lib/api';
import EmptyState from '../components/ui/EmptyState';

interface ActivityItem {
  id: string;
  action: string;
  entityType: string;
  summary: string;
  createdAt: string;
  user?: {
    name: string;
    email: string;
  };
  project?: {
    name: string;
    key: string;
  };
}

export default function ActivityPage() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/activity')
      .then((r) => setActivities(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getActionIcon = (action: string) => {
    if (action.includes('task')) return <CheckSquare className="w-4 h-4 text-blue-600" />;
    if (action.includes('project')) return <FolderKanban className="w-4 h-4 text-indigo-600" />;
    if (action.includes('team')) return <Users className="w-4 h-4 text-emerald-600" />;
    if (action.includes('message')) return <MessageSquare className="w-4 h-4 text-amber-600" />;
    return <Activity className="w-4 h-4 text-blue-600" />;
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
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">Workspace Audit & Activity Logs</h1>
        <p className="text-sm text-slate-500 mt-1">Immutable trace of engineering tasks, deployments, and member role events</p>
      </div>

      {activities.length === 0 ? (
        <EmptyState
          icon={<Activity className="w-7 h-7" />}
          title="No activity recorded"
          description="Activity events will show up here as your team creates projects and completes tasks."
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="relative border-l border-slate-200 ml-4 space-y-6 py-2">
            {activities.map((act) => (
              <div key={act.id} className="relative pl-6">
                <div className="absolute -left-3 top-1 w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                  {getActionIcon(act.action)}
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-slate-900">{act.summary}</span>
                    <span className="text-xs text-slate-400 font-mono">
                      {new Date(act.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-2">
                    <span className="font-semibold text-slate-700">
                      {act.user?.name || 'System Operator'}
                    </span>
                    {act.project && (
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-mono text-[11px] font-semibold border border-blue-100">
                        {act.project.name}
                      </span>
                    )}
                    <span className="font-mono text-[10px] uppercase text-slate-400">{act.entityType}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
