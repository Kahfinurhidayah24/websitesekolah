import { Users, GraduationCap, School, Trophy, type LucideIcon } from 'lucide-react';
import { SCHOOL_STATS } from '../data/schoolData';
import { useCountUp } from '../lib/useCountUp';

const ICONS: Record<string, LucideIcon> = { Users, GraduationCap, School, Trophy };

function CounterItem({ value: target, suffix, label, subtext, iconName }: {
  value: number;
  suffix: string;
  label: string;
  subtext: string;
  iconName: string;
}) {
  const { ref, value } = useCountUp(target);
  const Icon = ICONS[iconName] ?? Users;

  return (
    <div ref={ref} className="flex items-center gap-4 px-5 py-6 sm:px-6">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-800 to-brand text-amber-300 shadow-lg shadow-brand/25">
        <Icon className="h-6 w-6" />
      </div>
      <div className="min-w-0">
        <div className="flex items-baseline font-heading text-3xl font-extrabold tracking-tight text-forest-900">
          <span className="tabular-nums">{value}</span>
          <span className="ml-0.5 text-lg font-bold text-amber-500">{suffix}</span>
        </div>
        <h4 className="text-sm font-bold text-slate-800">{label}</h4>
        <p className="text-xs leading-snug text-slate-500">{subtext}</p>
      </div>
    </div>
  );
}

export function StatsCounter() {
  return (
    <section className="relative z-20 mx-auto -mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div
        data-reveal
        className="grid grid-cols-1 divide-y divide-slate-100 overflow-hidden rounded-3xl border border-white bg-white/95 shadow-[0_30px_70px_-25px_rgba(6,42,21,0.35)] backdrop-blur sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        {SCHOOL_STATS.map((stat) => (
          <CounterItem key={stat.label} {...stat} />
        ))}
      </div>
    </section>
  );
}
