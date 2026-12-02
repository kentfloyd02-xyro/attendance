import React from 'react';

const statusColors: Record<string, string> = {
  PRESENT: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  APPROVED: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  ACTIVE: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  OPEN: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  CONNECTED: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  LATE: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
  PENDING: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
  SCHEDULED: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35',
  EXCUSED: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/35',
  ABSENT: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
  REJECTED: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
  CLOSED: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
  DISCONNECTED: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
  INACTIVE: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
  NOT_CONFIGURED: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cls =
    statusColors[status] ||
    'bg-blue-500/10 text-slate-700 dark:text-slate-300 border-slate-400/30 dark:border-slate-500/30';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${cls}`}>
      {status}
    </span>
  );
};
