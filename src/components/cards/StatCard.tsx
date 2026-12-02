import React from 'react';
import { LucideIcon } from 'lucide-react';
import { SpotlightCard } from '@/components/spotlight/SpotlightCard';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  accent?: 'blue' | 'violet' | 'emerald' | 'amber' | 'rose';
}

const accentStyles: Record<NonNullable<StatCardProps['accent']>, string> = {
  blue: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 shadow-sm shadow-blue-500/15',
  violet: 'bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 text-violet-600 dark:text-violet-400 border-violet-500/30 shadow-sm shadow-violet-500/15',
  emerald: 'bg-gradient-to-br from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-sm shadow-emerald-500/15',
  amber: 'bg-gradient-to-br from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 shadow-sm shadow-amber-500/15',
  rose: 'bg-gradient-to-br from-rose-500/20 to-pink-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 shadow-sm shadow-rose-500/15',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
}) => {
  return (
    <SpotlightCard className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${accentStyles[accent]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </SpotlightCard>
  );
};
