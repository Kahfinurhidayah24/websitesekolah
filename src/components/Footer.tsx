import { MapPin, Phone, Mail, Clock, ArrowUp, ExternalLink, Lock, ArrowRight } from 'lucide-react';
import { Logo } from './Logo';
import { SCHOOL_INFO } from '../data/schoolData';
import { useContent } from '../lib/content';
import { safeHttpUrl } from '../lib/maps';
import { hrefFor } from '../lib/router';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { content } = useContent();
  const c = content.contact;
  const menu = content.menu.filter((m) => m.visible);

  const contactRows = [
    { icon: MapPin, text: c.address },
    { icon: Phone, text: c.phone ? `${c.phone}${c.whatsapp ? ` • WA ${c.whatsapp}` : ''}` : '' },
    { icon: Mail, text: c.email },
    { icon: Clock, text: c.hours },
  ].filter((r) => r.text && r.text.trim());

  return (
    <footer className="relative mt-24 bg-forest-950 text-slate-300">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="bg-dots-light absolute inset-0 opacity-50" />
        <div className="absolute -top-20 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Ajakan daftar */}
        <div className="-mt-14 mb-12">
          <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-gradient-to-r from-brand to-forest-700 p-7 shadow-2xl shadow-black/30 sm:flex-row sm:items-center sm:p-9">
            <div>
              <h3 className="font-heading text-xl font-extrabold text-white sm:text-2xl">
                Bergabunglah bersama keluarga besar SDN Lubang Buaya 04 Pagi
              </h3>
              <p className="mt-1 text-sm text-white/80">Daftarkan putra-putri Anda secara online, mudah dan transparan.</p>
            </div>
            <a href={hrefFor('/pendaftaran')} className="btn-gold shrink-0">
              Daftar PPDB Online <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Identitas */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-3">
              <Logo className="h-14 w-14" />
              <div>
                <h3 className="font-heading text-lg font-bold text-white">{SCHOOL_INFO.name}</h3>
                <p className="text-xs text-green-300">
                  NPSN {SCHOOL_INFO.npsn} &bull; Akreditasi {SCHOOL_INFO.accreditation}
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              Sekolah Dasar Negeri di bawah binaan Suku Dinas Pendidikan Wilayah II Kota Administrasi Jakarta Timur,
              Provinsi DKI Jakarta. Mewujudkan peserta didik yang berakhlak mulia, cerdas, mandiri, dan berbudaya lingkungan.
            </p>
          </div>

          {/* Navigasi */}
          <div className="lg:col-span-3">
            <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-white">Navigasi</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              {menu.map((m) => (
                <li key={m.id}>
                  {m.id === 'ppdb' ? (
                    <a href={hrefFor('/pendaftaran')} className="font-bold text-amber-400 hover:underline">
                      {m.label}
                    </a>
                  ) : (
                    <button onClick={() => onNavigate(m.id)} className="cursor-pointer text-left transition-colors hover:text-amber-300">
                      {m.label}
                    </button>
                  )}
                </li>
              ))}
              <li className="pt-1">
                <a href={hrefFor('/admin')} className="inline-flex items-center gap-1.5 text-green-400 transition-colors hover:text-green-300">
                  <Lock className="h-3.5 w-3.5 text-amber-400" />
                  Login Admin PPDB
                </a>
              </li>
            </ul>
          </div>

          {/* Kontak */}
          <div className="lg:col-span-4">
            <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-white">Kontak & Alamat</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              {contactRows.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span className="leading-relaxed">{text}</span>
                </li>
              ))}
            </ul>
            <a
              href={safeHttpUrl(c.mapsLink, 'https://maps.google.com/')}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-green-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <MapPin className="h-3.5 w-3.5" />
              Buka Petunjuk Arah Google Maps
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-slate-500 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} <strong className="text-slate-300">{SCHOOL_INFO.name}</strong>. Hak Cipta Dilindungi.
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-slate-300 transition-colors hover:bg-brand hover:text-white"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Ke Atas
          </button>
        </div>
      </div>
    </footer>
  );
}
