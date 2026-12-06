import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 bg-white border border-dashed border-zinc-300 rounded-lg text-center">
      <div className="w-11 h-11 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-600 mb-3.5">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-zinc-950 mb-1">{title}</h3>
      <p className="text-[13px] text-zinc-500 max-w-sm mb-5 leading-relaxed">{description}</p>
      {action}
    </div>
  );
}
