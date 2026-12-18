import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Search, Sparkles } from 'lucide-react';
import { useContent } from '../lib/content';
import { resolveUrl, assetUrl } from '../lib/router';
import { getPPDBState } from '../lib/ppdb';
import { SCHOOL_INFO } from '../data/schoolData';

interface HeroSectionProps {
  onSearch: (sectionId: string) => void;
}

/** Kata kunci pencarian -> id section di halaman. */
const SEARCH_MAP: { id: string; keywords: string[] }[] = [
  { id: 'info-ppdb', keywords: ['ppdb', 'daftar', 'pendaftaran', 'formulir', 'siswa baru', 'jadwal'] },
  { id: 'cek-status', keywords: ['status', 'cek', 'lacak', 'hasil'] },
  { id: 'profil', keywords: ['profil', 'visi', 'misi', 'guru', 'kepala sekolah', 'sejarah', 'sambutan'] },
  { id: 'program', keywords: ['ekstra', 'ekskul', 'program', 'fasilitas', 'urban', 'farming', 'hidroponik'] },
  { id: 'galeri', keywords: ['galeri', 'foto', 'video', 'gambar'] },
  { id: 'berita', keywords: ['berita', 'prestasi', 'info', 'pengumuman', 'lomba'] },
  { id: 'kontak', keywords: ['kontak', 'alamat', 'telepon', 'lokasi', 'peta', 'hubungi'] },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  const { content } = useContent();
  const hero = content.hero;
  const ppdb = getPPDBState(content.ppdbSettings);
  // Jika admin mengunggah banner utama, itu yang dipakai; jika tidak, slideshow Galeri.
  const slides = hero.image
    ? [{ id: 'hero-banner', title: 'SDN Lubang Buaya 04 Pagi', image: hero.image }]
    : content.gallery.filter((g) => g.image);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const total = slides.length;
  const go = (i: number) => total > 0 && setCurrent(((i % total) + total) % total);

  // Geser otomatis tiap 6 detik
  useEffect(() => {
    if (total < 2 || paused) return;
    const t = setInterval(() => setCurrent((c) => (c + 1) % total), 6000);
    return () => clearInterval(t);
  }, [total, paused]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    const match = SEARCH_MAP.find((s) => s.keywords.some((k) => q.includes(k) || k.includes(q)));
    onSearch(match ? match.id : 'profil');
  };

  return (
    <section
      id="beranda"
      className="relative w-full overflow-hidden bg-forest-950 text-white"
      style={{ minHeight: `max(${hero.minHeight}px, 100svh)` }}
    >
      {/* Latar: slideshow foto Galeri / banner utama */}
      <div
        className="absolute inset-0"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {slides.map((item, i) => (
          <img
            key={item.id}
            src={assetUrl(item.image)}
            alt={item.title}
            loading={i === 0 ? 'eager' : 'lazy'}
            aria-hidden={i !== current}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ease-in-out ${
              i === current ? 'opacity-100 scale-105' : 'opacity-0'
            } transition-transform`}
            style={{ transitionDuration: '1400ms, 8000ms' }}
          />
        ))}
      </div>

      {/* Lapisan warna: hijau pekat di kiri agar teks terbaca, menipis ke kanan */}
      <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-900/70 to-forest-900/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-transparent to-forest-950/50" />
      <div className="bg-dots-light absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-brand/30 blur-[120px]" />

      {/* Konten */}
      <div className="relative z-10 mx-auto flex min-h-[inherit] max-w-7xl flex-col justify-center px-4 pb-36 pt-32 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              {ppdb.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />}
              <span className={`relative inline-flex h-2 w-2 rounded-full ${ppdb.open ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            </span>
            PPDB {content.ppdbSettings.academicYear} {ppdb.open ? 'sedang dibuka' : 'informasi terbaru'}
          </span>

          <h1
            className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            style={{ textShadow: '0 4px 28px rgba(0,0,0,0.45)' }}
          >
            SDN Lubang Buaya 04{' '}
            <span className="bg-gradient-to-r from-amber-300 to-yellow-400 bg-clip-text text-transparent">Pagi</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            {SCHOOL_INFO.tagline}. Sekolah dasar negeri di Cipayung, Jakarta Timur yang menumbuhkan karakter,
            kecerdasan, dan prestasi sejak dini.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={resolveUrl(hero.ctaUrl)}
              {...(/^https?:/i.test(hero.ctaUrl) ? { target: '_blank', rel: 'noreferrer' } : {})}
              className="btn-gold"
            >
              <Sparkles className="h-4 w-4" />
              {hero.ctaText}
              <ArrowRight className="h-4 w-4" />
            </a>
            <button type="button" onClick={() => onSearch('profil')} className="btn-ghost cursor-pointer">
              Kenali Sekolah Kami
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            role="search"
            className="mt-10 flex w-full max-w-xl items-center rounded-full border border-white/25 bg-white/95 p-1.5 shadow-2xl shadow-black/30 backdrop-blur"
          >
            <Search className="ml-4 h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari informasi: PPDB, galeri, kontak…"
              aria-label="Cari informasi sekolah"
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 cursor-pointer rounded-full bg-forest-800 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-forest-700"
            >
              Cari
            </button>
          </form>
        </div>
      </div>

      {total > 1 && (
        <>
          <button
            onClick={() => go(current - 1)}
            aria-label="Foto sebelumnya"
            className="absolute left-4 top-1/2 z-10 hidden -translate-y-1/2 cursor-pointer rounded-full border border-white/20 bg-white/10 p-3 text-white backdrop-blur-md transition hover:bg-white/25 lg:block"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => go(current + 1)}
            aria-label="Foto berikutnya"
            className="absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 cursor-pointer rounded-full border border-white/20 bg-white/10 p-3 text-white backdrop-blur-md transition hover:bg-white/25 lg:block"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-24 right-4 z-10 flex flex-col items-end gap-3 sm:right-8 lg:bottom-28">
            <p className="hidden max-w-[16rem] text-right text-xs font-medium text-white/80 md:block">{slides[current]?.title}</p>
            <div className="flex items-center gap-2">
              {slides.map((item, i) => (
                <button
                  key={item.id}
                  onClick={() => go(i)}
                  aria-label={`Foto ${i + 1}`}
                  className={`h-1.5 cursor-pointer rounded-full transition-all ${
                    i === current ? 'w-8 bg-amber-400' : 'w-3 bg-white/50 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </div>
        </>
      )}

      <button
        onClick={() => onSearch('profil')}
        aria-label="Gulir ke bawah"
        className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 cursor-pointer text-white/70 hover:text-white sm:block"
      >
        <ChevronDown className="h-6 w-6 animate-bounce" />
      </button>
    </section>
  );
};
