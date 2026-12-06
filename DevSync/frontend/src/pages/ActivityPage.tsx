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
    api
      .get('/activity')
      .then((r) => setActivities(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getActionIcon = (action: string) => {
    if (action.includes('task')) return <CheckSquare className="w-3.5 h-3.5 text-blue-600" />;
    if (action.includes('project')) return <FolderKanban className="w-3.5 h-3.5 text-zinc-700" />;
    if (action.includes('team')) return <Users className="w-3.5 h-3.5 text-emerald-600" />;
    if (action.includes('message')) return <MessageSquare className="w-3.5 h-3.5 text-amber-600" />;
    return <Activity className="w-3.5 h-3.5 text-zinc-600" />;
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
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Activity</h1>
        <p className="text-[13px] text-zinc-500 mt-0.5">
          Audit trail of project mutations, task transitions, and team events.
        </p>
      </div>

      {activities.length === 0 ? (
        <EmptyState
          icon={<Activity className="w-5 h-5" />}
          title="No activity recorded"
          description="Events will appear here as your team creates projects and updates tasks."
        />
      ) : (
        <div className="bg-white border border-zinc-200 rounded-lg divide-y divide-zinc-100">
          {activities.map((act) => (
            <div
              key={act.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-zinc-50/70 transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-7 h-7 rounded-md bg-zinc-100 border border-zinc-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                  {getActionIcon(act.action)}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-zinc-950 leading-snug">
                    {act.summary}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-zinc-500">
                    <span className="font-medium text-zinc-700">
                      {act.user?.name || 'System'}
                    </span>
                    {act.project && (
                      <>
                        <span className="text-zinc-300">·</span>
                        <span className="font-mono text-zinc-700 bg-zinc-100 px-1.5 py-0.5 rounded">
                          {act.project.name}
                        </span>
                      </>
                    )}
                    <span className="text-zinc-300">·</span>
                    <span className="font-mono uppercase text-zinc-400">{act.entityType}</span>
                  </div>
                </div>
              </div>

              <span className="text-[11px] text-zinc-400 font-mono flex-shrink-0 pl-10 sm:pl-0">
                {new Date(act.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
