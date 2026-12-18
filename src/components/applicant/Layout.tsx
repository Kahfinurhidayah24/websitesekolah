import React from 'react';
import {
  BarChart3,
  Building2,
  FolderOpen,
  GraduationCap,
  Headset,
  LayoutDashboard,
  Megaphone,
  ScrollText,
  Settings,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { PPDBRegistration } from '../../types';
import { Avatar, CopyButton, SectionId, StatusBadge } from './shared';

export const SECTIONS: { id: SectionId; label: string; Icon: React.ElementType; group: string }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard, group: 'Pendaftaran' },
  { id: 'siswa', label: 'Biodata Siswa', Icon: GraduationCap, group: 'Pendaftaran' },
  { id: 'ortu', label: 'Biodata Orang Tua', Icon: Users, group: 'Pendaftaran' },
  { id: 'berkas', label: 'Berkas Persyaratan', Icon: FolderOpen, group: 'Pendaftaran' },
  { id: 'hasil', label: 'Hasil PPDB', Icon: Trophy, group: 'Pendaftaran' },
  { id: 'info', label: 'Info PPDB', Icon: Megaphone, group: 'Informasi' },
  { id: 'profil', label: 'Profil Sekolah', Icon: Building2, group: 'Informasi' },
  { id: 'statistik', label: 'Statistik', Icon: BarChart3, group: 'Informasi' },
  { id: 'regulasi', label: 'Regulasi', Icon: ScrollText, group: 'Informasi' },
  { id: 'helpdesk', label: 'Helpdesk', Icon: Headset, group: 'Bantuan' },
  { id: 'akun', label: 'Pengaturan Akun', Icon: Settings, group: 'Bantuan' },
];

/* ------------------------------------------------------------------ */
/*  Sidebar (drawer di layar kecil)                                    */
/* ------------------------------------------------------------------ */
export const Sidebar: React.FC<{
  reg: PPDBRegistration;
  active: SectionId;
  docsDone: number;
  open: boolean;
  onClose: () => void;
  onSelect: (id: SectionId) => void;
}> = ({ reg, active, docsDone, open, onClose, onSelect }) => {
  const groups = Array.from(new Set(SECTIONS.map((s) => s.group)));

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        aria-label="Menu dashboard"
        className={`fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto bg-white p-4 shadow-2xl transition-transform duration-300 lg:sticky lg:top-[80px] lg:z-0 lg:max-h-[calc(100vh-96px)] lg:w-64 lg:shrink-0 lg:translate-x-0 lg:self-start lg:rounded-2xl lg:border lg:border-forest-900/10 lg:shadow-none ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup menu"
          className="absolute right-3 top-3 cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3 pr-8 lg:pr-0">
            <Avatar
              reg={reg}
              imgClass="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-amber-300"
              fallbackClass="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-800 font-heading text-base font-black text-amber-300"
            />
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-extrabold text-forest-900">{reg.studentName}</p>
              <div className="flex items-center">
                <span className="truncate font-mono text-[11px] font-semibold text-slate-500">{reg.registrationNo}</span>
                <CopyButton text={reg.registrationNo} label="Salin nomor registrasi" />
              </div>
            </div>
          </div>
          <div className="mt-2.5">
            <StatusBadge status={reg.status} />
          </div>
        </div>

        <nav className="mt-3 space-y-3">
          {groups.map((g) => (
            <div key={g}>
              <p className="px-3 pb-1 text-xs font-semibold text-slate-400">{g}</p>
              <ul className="space-y-0.5">
                {SECTIONS.filter((s) => s.group === g).map(({ id, label, Icon }) => {
                  const isActive = active === id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => onSelect(id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors ${
                          isActive ? 'bg-green-50 text-forest-900' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {isActive && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-brand" />}
                        <Icon className={`h-[18px] w-[18px] ${isActive ? 'text-brand' : 'text-slate-400'}`} />
                        <span className="flex-1">{label}</span>
                        {id === 'berkas' && (
                          <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${docsDone === 3 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                            {docsDone}/3
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
};

/* ------------------------------------------------------------------ */
/*  Kartu sambutan                                                     */
/* ------------------------------------------------------------------ */
const Illustration: React.FC = () => (
  <svg viewBox="0 0 240 190" className="h-full w-full" role="img" aria-label="Ilustrasi formulir pendaftaran">
    <rect x="48" y="18" width="136" height="150" rx="14" fill="#fff" stroke="#bfe3cb" strokeWidth="3" />
    <rect x="48" y="18" width="136" height="30" rx="14" fill="#14532d" />
    <circle cx="66" cy="33" r="4" fill="#f5b82e" />
    <circle cx="80" cy="33" r="4" fill="#86c79a" />
    <circle cx="94" cy="33" r="4" fill="#fff" fillOpacity=".7" />
    <circle cx="82" cy="78" r="15" fill="#e9f4ec" stroke="#009639" strokeWidth="3" />
    <circle cx="82" cy="73" r="5" fill="#009639" />
    <path d="M71 90c2-8 20-8 22 0" fill="none" stroke="#009639" strokeWidth="4" strokeLinecap="round" />
    <rect x="108" y="66" width="62" height="7" rx="3.5" fill="#cfe8d7" />
    <rect x="108" y="82" width="44" height="7" rx="3.5" fill="#e6f1ea" />
    <rect x="62" y="112" width="108" height="7" rx="3.5" fill="#e6f1ea" />
    <rect x="62" y="128" width="84" height="7" rx="3.5" fill="#e6f1ea" />
    <rect x="62" y="144" width="96" height="7" rx="3.5" fill="#e6f1ea" />
    <g transform="rotate(38 196 120)">
      <rect x="188" y="62" width="16" height="84" rx="3" fill="#f5b82e" />
      <rect x="188" y="62" width="16" height="14" rx="3" fill="#e6a30f" />
      <path d="M188 146h16l-8 18z" fill="#f4d7a8" />
      <path d="M193 158h6l-3 6z" fill="#14532d" />
    </g>
  </svg>
);

export const WelcomeCard: React.FC<{
  reg: PPDBRegistration;
  year: string;
  docsDone: number;
  goto: (id: SectionId) => void;
}> = ({ reg, year, docsDone, goto }) => (
  <section className="grid items-center gap-4 rounded-3xl border border-forest-900/10 bg-white p-6 sm:p-8 md:grid-cols-[1fr_220px]">
    <div>
      <h1 className="font-heading text-3xl font-black text-forest-900 sm:text-4xl">Selamat datang di dashboard</h1>
      <p className="mt-1 font-heading text-lg font-bold text-brand">PPDB SDN Lubang Buaya 04 Pagi</p>
      <p className="text-sm font-semibold text-slate-500">Tahun Ajaran {year}</p>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600">
        Halo, orang tua/wali dari <b className="text-slate-900">{reg.studentName}</b>. Dari sini Anda bisa memantau status seleksi,
        memeriksa biodata, mengunggah ulang berkas, dan melihat jadwal serta pengumuman panitia.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => goto('hasil')}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-forest-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-forest-700"
        >
          <Trophy className="h-4 w-4 text-amber-300" /> Lihat hasil PPDB
        </button>
        <button
          type="button"
          onClick={() => goto(docsDone < 3 ? 'berkas' : 'siswa')}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
        >
          {docsDone < 3 ? <FolderOpen className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
          {docsDone < 3 ? 'Lengkapi berkas' : 'Periksa biodata'}
        </button>
      </div>
    </div>
    <div className="mx-auto hidden h-44 w-52 md:block">
      <Illustration />
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/*  Kartu menu                                                         */
/* ------------------------------------------------------------------ */
export const MenuTiles: React.FC<{
  reg: PPDBRegistration;
  docsDone: number;
  announcementCount: number;
  goto: (id: SectionId) => void;
}> = ({ reg, docsDone, announcementCount, goto }) => {
  const tiles: { id: SectionId; title: string; sub: string; Icon: React.ElementType }[] = [
    { id: 'siswa', title: 'Biodata Siswa', sub: 'Periksa data calon siswa', Icon: GraduationCap },
    { id: 'ortu', title: 'Biodata Orang Tua', sub: reg.parentName, Icon: Users },
    { id: 'berkas', title: 'Berkas Persyaratan', sub: `${docsDone} dari 3 berkas lengkap`, Icon: FolderOpen },
    {
      id: 'info',
      title: 'Informasi PPDB',
      sub: announcementCount ? `${announcementCount} pengumuman` : 'Jadwal dan pengumuman',
      Icon: Megaphone,
    },
    { id: 'helpdesk', title: 'Helpdesk', sub: 'Hubungi panitia', Icon: Headset },
    { id: 'akun', title: 'Pengaturan Akun', sub: 'Nomor HP, cetak, keluar', Icon: Settings },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tiles.map(({ id, title, sub, Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => goto(id)}
          className="group flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-forest-800 p-5 text-left text-white transition hover:-translate-y-0.5 hover:bg-forest-700 hover:shadow-lg hover:shadow-forest-900/25"
        >
          <span className="min-w-0">
            <span className="block font-heading text-lg font-extrabold leading-tight">{title}</span>
            <span className="mt-1 block truncate text-sm text-green-100/80">{sub}</span>
          </span>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/12 text-amber-300 ring-1 ring-white/15 transition group-hover:bg-amber-300 group-hover:text-forest-900">
            <Icon className="h-6 w-6" />
          </span>
        </button>
      ))}
    </div>
  );
};
