import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { useCountUp } from '../lib/useCountUp';

type Tone = 'green' | 'emerald' | 'amber' | 'rose';

const TONES: Record<Tone, { bar: string; icon: string; value: string; sub: string; glow: string }> = {
  green:   { bar: 'from-green-500 to-emerald-400', icon: 'from-green-600 to-emerald-500',  value: 'text-slate-900',   sub: 'text-green-700',   glow: 'bg-green-400/20' },
  emerald: { bar: 'from-emerald-500 to-teal-400',  icon: 'from-emerald-600 to-teal-500',   value: 'text-emerald-600', sub: 'text-emerald-600', glow: 'bg-emerald-400/20' },
  amber:   { bar: 'from-amber-400 to-yellow-300',  icon: 'from-amber-500 to-yellow-400',   value: 'text-amber-600',   sub: 'text-amber-700',   glow: 'bg-amber-300/25' },
  rose:    { bar: 'from-rose-500 to-pink-400',     icon: 'from-rose-600 to-pink-500',      value: 'text-rose-600',    sub: 'text-rose-600',    glow: 'bg-rose-400/20' },
};

interface StatCardProps {
  label: string;
  value: number;
  note: string;
  icon: LucideIcon;
  tone: Tone;
  index?: number;
}

/** Kartu statistik dengan angka yang menghitung naik dan efek hover. */
export function StatCard({ label, value, note, icon: Icon, tone, index = 0 }: StatCardProps) {
  const t = TONES[tone];
  const { ref, value: shown } = useCountUp(value, 1000);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className="card group relative overflow-hidden p-5"
    >
      <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${t.bar}`} />
      <span className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-150 ${t.glow}`} />
      <div className="relative flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <p className={`mt-1 font-heading text-3xl font-black tabular-nums ${t.value}`}>{shown}</p>
          <span className={`text-[11px] font-medium ${t.sub}`}>{note}</span>
        </div>
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${t.icon}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </motion.div>
  );
}
