import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ShieldCheck, Sparkles, KeyRound, LayoutDashboard } from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolData';
import { Logo } from './Logo';
import { hrefFor } from '../lib/router';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'profil', label: 'Profil' },
  { id: 'program', label: 'Ekstrakurikuler' },
  { id: 'galeri', label: 'Galeri' },
  { id: 'berita', label: 'Berita' },
  { id: 'cek-status', label: 'Cek Status' },
  { id: 'kontak', label: 'Kontak' },
];

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'border-b border-white/10 bg-forest-950/85 py-2 shadow-xl shadow-black/20 backdrop-blur-xl'
          : 'bg-gradient-to-b from-black/40 to-transparent py-4'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & nama sekolah */}
          <button
            onClick={() => handleLinkClick('beranda')}
            className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left focus:outline-none sm:gap-3 lg:shrink-0"
            aria-label="Ke beranda"
          >
            <Logo className="h-11 w-11 sm:h-12 sm:w-12" />
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="whitespace-nowrap font-heading text-[13px] font-extrabold tracking-tight text-white sm:text-base">
                  SDN LUBANG BUAYA 04
                </span>
                <span className="hidden rounded bg-amber-400 px-1.5 py-0.5 text-[10px] min-[430px]:inline font-extrabold uppercase tracking-wider text-slate-950">
                  Pagi
                </span>
              </div>
              <p className="mt-0.5 hidden text-[11px] text-white/60 xl:block">
                NPSN {SCHOOL_INFO.npsn} &bull; Akreditasi {SCHOOL_INFO.accreditation}
              </p>
            </div>
          </button>

          {/* Menu desktop */}
          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Menu utama">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleLinkClick(item.id)}
                  className={`relative cursor-pointer whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-semibold transition-colors ${
                    isActive ? 'bg-white/15 text-amber-300' : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Aksi desktop */}
          <div className="hidden items-center gap-2 sm:flex">
            <a
              href={hrefFor('/dashboard')}
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 px-3.5 py-2 text-xs font-semibold text-white/90 transition hover:bg-white/10 xl:flex"
              title="Masuk Dashboard Pendaftar PPDB"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-amber-300" />
              Dashboard Pendaftar
            </a>
            <a
              href={hrefFor('/pendaftaran')}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-300 to-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:-translate-y-0.5 hover:brightness-105"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Daftar PPDB
            </a>
            <a
              href={hrefFor('/admin')}
              className="flex items-center justify-center rounded-full border border-white/20 p-2 text-amber-300 transition hover:bg-white/10"
              title="Login Admin PPDB"
              aria-label="Login Admin"
            >
              <KeyRound className="h-4 w-4" />
            </a>
          </div>

          {/* Aksi mobile */}
          <div className="flex items-center gap-1.5 sm:hidden">
            <a
              href={hrefFor('/pendaftaran')}
              className="flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-[11px] font-extrabold text-slate-950"
            >
              <Sparkles className="h-3 w-3" />
              PPDB
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="cursor-pointer rounded-full border border-white/20 p-2 text-white focus:outline-none"
              aria-label="Buka menu navigasi"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5 text-amber-300" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Tombol menu untuk tablet */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="hidden cursor-pointer rounded-full border border-white/20 p-2 text-white focus:outline-none sm:block lg:hidden"
            aria-label="Buka menu navigasi"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5 text-amber-300" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Laci menu mobile */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-white/10 bg-forest-950/95 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto max-w-7xl space-y-1 px-4 py-4">
              {NAV_LINKS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleLinkClick(item.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors ${
                      isActive ? 'bg-brand text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.label}
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />}
                  </button>
                );
              })}

              <div className="mt-3 grid gap-2 border-t border-white/10 pt-3">
                <a
                  href={hrefFor('/dashboard')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-green-200"
                >
                  <LayoutDashboard className="h-4 w-4 text-amber-300" />
                  Dashboard Pendaftar PPDB
                </a>
                <a
                  href={hrefFor('/admin')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-green-200"
                >
                  <ShieldCheck className="h-4 w-4 text-amber-300" />
                  Login Admin
                </a>
                <a href={hrefFor('/pendaftaran')} className="btn-gold !rounded-xl">
                  <Sparkles className="h-4 w-4" />
                  Daftar PPDB Online
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
