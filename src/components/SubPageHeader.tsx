import { useEffect, useState, type ReactNode } from 'react';
import { Logo } from './Logo';
import { hrefFor } from '../lib/router';

/** Header halaman dalam (Pendaftaran, Dashboard Pendaftar): satu gaya dengan navbar beranda. */
export function SubPageHeader({ children, wide }: { children: ReactNode; wide?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`print:hidden sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? 'border-white/10 bg-forest-950/90 shadow-xl shadow-black/20 backdrop-blur-xl'
          : 'border-white/5 bg-forest-950'
      }`}
    >
      <div className={`mx-auto flex ${wide ? 'max-w-none lg:px-8' : 'max-w-5xl'} items-center justify-between gap-3 px-4 py-3 sm:px-6`}>
        <a href={hrefFor('/')} className="flex min-w-0 items-center gap-3">
          <Logo className="h-10 w-10 shrink-0" />
          <span className="truncate font-heading text-sm font-extrabold tracking-tight text-white">
            SDN LUBANG BUAYA 04 <span className="text-amber-400">PAGI</span>
          </span>
        </a>
        <div className="flex shrink-0 items-center gap-1.5">{children}</div>
      </div>
    </header>
  );
}

/** Gaya tautan/tombol di dalam SubPageHeader. */
export const subNavLink =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-white/85 transition hover:bg-white/10 hover:text-white';
export const subNavPrimary =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:-translate-y-0.5 hover:brightness-105';
