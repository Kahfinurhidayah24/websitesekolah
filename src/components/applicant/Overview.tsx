import React, { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Clock, Loader2, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { PPDBRegistration } from '../../types';
import {
  Avatar,
  CopyButton,
  fmtShortDate,
  Panel,
  Status,
  StatusBadge,
  TabId,
} from './shared';

/* ------------------------------------------------------------------ */
/*  Kartu pendaftaran (hero)                                           */
/* ------------------------------------------------------------------ */
export const HeroCard: React.FC<{
  reg: PPDBRegistration;
  year: string;
  docsDone: number;
  refreshing: boolean;
  updatedAt: Date;
  onRefresh: () => void;
}> = ({ reg, year, docsDone, refreshing, updatedAt, onRefresh }) => {
  const facts: [string, string][] = [
    ['Tahun ajaran', year],
    ['Jalur', reg.path],
    ['Mendaftar', fmtShortDate(reg.createdAt)],
    ['Berkas', `${docsDone} dari 3 lengkap`],
  ];

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-950 via-forest-800 to-green-700 text-white shadow-[0_28px_60px_-24px_rgba(6,42,21,0.6)]">
      <div className="bg-dots-light pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:gap-7 sm:p-8">
        <Avatar
          reg={reg}
          imgClass="h-32 w-24 shrink-0 rounded-xl object-cover ring-2 ring-amber-300/80"
          fallbackClass="flex h-32 w-24 shrink-0 items-center justify-center rounded-xl bg-white/10 font-heading text-3xl font-black text-amber-300 ring-2 ring-amber-300/60"
        />

        <div className="min-w-0 flex-1">
          <p className="text-sm text-green-100/80">Orang tua/wali dari</p>
          <h1 className="font-heading text-3xl font-black leading-tight sm:text-4xl">{reg.studentName}</h1>
          <div className="mt-2 flex items-center gap-1">
            <span className="font-mono text-sm font-bold text-amber-300">{reg.registrationNo}</span>
            <CopyButton text={reg.registrationNo} label="Salin nomor registrasi" onDark />
          </div>
          <div className="mt-3">
            <StatusBadge status={reg.status} onDark />
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 self-start rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white/90 ring-1 ring-white/20 transition hover:bg-white/20 disabled:opacity-60"
          title="Muat status terbaru dari panitia"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Diperbarui {updatedAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
        </button>
      </div>

      {/* Garis sobekan tiket */}
      <div className="relative">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-cream-50" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-cream-50" />
        <div className="mx-6 border-t border-dashed border-white/25" />
      </div>

      <dl className="relative grid grid-cols-2 gap-x-6 gap-y-3 px-6 py-5 sm:grid-cols-4 sm:px-8">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-green-100/70">{k}</dt>
            <dd className="text-sm font-bold">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/*  Pesan status                                                       */
/* ------------------------------------------------------------------ */
export const StatusNotice: React.FC<{ reg: PPDBRegistration }> = ({ reg }) => {
  const first = reg.studentName.split(' ')[0];
  const map: Record<Status, { cls: string; Icon: React.ElementType; title: string; text: string }> = {
    'Menunggu Verifikasi': {
      cls: 'border-amber-200 bg-amber-50 text-amber-950',
      Icon: Clock,
      title: 'Pendaftaran diterima, menunggu diperiksa panitia',
      text: 'Halaman ini memuat ulang status otomatis tiap menit, jadi Anda tidak perlu terus menekan refresh.',
    },
    Diverifikasi: {
      cls: 'border-green-200 bg-green-50 text-green-950',
      Icon: ShieldCheck,
      title: 'Berkas sudah terverifikasi',
      text: 'Tinggal menunggu pengumuman hasil seleksi. Cek menu Info PPDB untuk tanggalnya.',
    },
    Diterima: {
      cls: 'border-emerald-200 bg-emerald-50 text-emerald-950',
      Icon: CheckCircle2,
      title: `Selamat! ${first} diterima di SDN Lubang Buaya 04 Pagi`,
      text: 'Lanjutkan ke daftar ulang. Siapkan dokumen dengan daftar periksa di bawah.',
    },
    Ditolak: {
      cls: 'border-rose-200 bg-rose-50 text-rose-950',
      Icon: XCircle,
      title: 'Ada berkas yang perlu diperbaiki',
      text: 'Baca catatan panitia, lalu unggah ulang berkas di menu Berkas Persyaratan. Pendaftaran akan diperiksa lagi.',
    },
  };
  const m = map[reg.status];
  return (
    <div role="status" className={`flex gap-3 rounded-2xl border p-4 ${m.cls}`}>
      <m.Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="text-sm">
        <p className="font-bold">{m.title}</p>
        <p className="mt-0.5 opacity-85">{m.text}</p>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Progres                                                            */
/* ------------------------------------------------------------------ */
type StepState = 'done' | 'active' | 'fail' | 'todo';

export const ProgressTracker: React.FC<{ reg: PPDBRegistration }> = ({ reg }) => {
  const verified = reg.status !== 'Menunggu Verifikasi';
  const steps: { title: string; sub: string; state: StepState }[] = [
    { title: 'Terdaftar', sub: fmtShortDate(reg.createdAt), state: 'done' },
    { title: 'Verifikasi berkas', sub: verified ? 'Selesai' : 'Dalam antrean', state: verified ? 'done' : 'active' },
    {
      title: 'Hasil seleksi',
      sub: reg.status === 'Diterima' ? 'Lolos seleksi' : reg.status === 'Ditolak' ? 'Perlu perbaikan' : 'Menunggu',
      state: reg.status === 'Diterima' ? 'done' : reg.status === 'Ditolak' ? 'fail' : verified ? 'active' : 'todo',
    },
    {
      title: 'Daftar ulang',
      sub: reg.status === 'Diterima' ? 'Silakan ke sekolah' : 'Setelah diterima',
      state: reg.status === 'Diterima' ? 'active' : 'todo',
    },
  ];
  const dot: Record<StepState, string> = {
    done: 'bg-emerald-500 text-white',
    active: 'bg-amber-400 text-slate-950 ring-4 ring-amber-100',
    fail: 'bg-rose-500 text-white',
    todo: 'bg-slate-200 text-slate-500',
  };
  const sym: Record<StepState, string> = { done: '✓', active: '•', fail: '✕', todo: '' };
  const doneCount = steps.filter((s) => s.state === 'done').length;

  return (
    <Panel
      title="Progres pendaftaran"
      icon={ShieldCheck}
      right={<span className="text-xs font-bold text-slate-500">{doneCount} dari 4 tahap</span>}
    >
      <ol className="sm:hidden">
        {steps.map((s, i) => {
          const last = i === steps.length - 1;
          return (
            <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
              {!last && (
                <span
                  aria-hidden="true"
                  className={`absolute left-[17px] top-9 h-[calc(100%-2.25rem)] w-0.5 ${s.state === 'done' ? 'bg-emerald-400' : 'bg-slate-200'}`}
                />
              )}
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${dot[s.state]}`}>
                {sym[s.state] || i + 1}
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">{s.title}</p>
                <p className="text-xs text-slate-500">{s.sub}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <ol className="hidden grid-cols-4 sm:grid">
        {steps.map((s, i) => (
          <li key={s.title} className="relative text-center">
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-1/2 top-[17px] h-0.5 w-full ${s.state === 'done' ? 'bg-emerald-400' : 'bg-slate-200'}`}
              />
            )}
            <span className={`relative mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${dot[s.state]}`}>
              {sym[s.state] || i + 1}
            </span>
            <p className="text-sm font-bold text-slate-900">{s.title}</p>
            <p className="text-xs text-slate-500">{s.sub}</p>
          </li>
        ))}
      </ol>

      <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-4">
        <p className="text-xs font-bold text-slate-500">Catatan panitia</p>
        <p className="mt-1 text-sm italic text-slate-800">
          {reg.verifierNotes || 'Belum ada catatan. Dokumen sedang dalam tahap pemeriksaan panitia PPDB sekolah.'}
        </p>
        {reg.verifiedAt && <p className="mt-1.5 text-xs text-slate-500">Diperbarui {fmtShortDate(reg.verifiedAt)}</p>}
      </div>
    </Panel>
  );
};

/* ------------------------------------------------------------------ */
/*  Langkah berikutnya                                                 */
/* ------------------------------------------------------------------ */
export const NextSteps: React.FC<{ reg: PPDBRegistration; docsDone: number; goto: (t: TabId) => void }> = ({
  reg,
  docsDone,
  goto,
}) => {
  const link = (tab: TabId, text: string) => (
    <button type="button" onClick={() => goto(tab)} className="cursor-pointer font-bold text-green-700 underline-offset-2 hover:underline">
      {text}
    </button>
  );
  const items: Record<Status, React.ReactNode[]> = {
    'Menunggu Verifikasi': [
      docsDone < 3 ? <>Lengkapi berkas di menu {link('berkas', 'Berkas Persyaratan')} (baru {docsDone} dari 3).</> : <>Periksa lagi apakah ketiga berkas terbaca jelas di menu {link('berkas', 'Berkas Persyaratan')}.</>,
      <>Pastikan nomor WhatsApp orang tua aktif; ubah di menu {link('ortu', 'Biodata Orang Tua')} bila perlu.</>,
      <>Lihat {link('info', 'jadwal')} untuk perkiraan tanggal pengumuman.</>,
    ],
    Diverifikasi: [
      <>Tunggu pengumuman hasil seleksi sesuai {link('info', 'jadwal')}.</>,
      <>Simpan atau cetak bukti pendaftaran (tombol cetak di bawah).</>,
    ],
    Diterima: [
      <>Cetak bukti pendaftaran dan siapkan dokumen daftar ulang (lihat daftar periksa).</>,
      <>Datang ke sekolah pada jadwal daftar ulang di menu {link('info', 'Info PPDB')}.</>,
    ],
    Ditolak: [
      <>Baca catatan panitia di menu Hasil PPDB.</>,
      <>Unggah ulang berkas yang bermasalah di menu {link('berkas', 'Berkas Persyaratan')}.</>,
      <>Hubungi panitia di menu {link('helpdesk', 'Helpdesk')} bila ada yang belum jelas.</>,
    ],
  };
  return (
    <Panel title="Yang perlu Anda lakukan" icon={ClipboardCheck}>
      <ul className="space-y-2.5">
        {items[reg.status].map((n, i) => (
          <li key={i} className="flex gap-2.5 text-sm text-slate-700">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
            <span>{n}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
};

/* ------------------------------------------------------------------ */
/*  Daftar periksa daftar ulang (disimpan di perangkat ini)             */
/* ------------------------------------------------------------------ */
const REREG_ITEMS = [
  'Bukti pendaftaran sudah dicetak',
  'Kartu Keluarga (KK): asli dan fotokopi',
  'Akta kelahiran: asli dan fotokopi',
  'Pas foto 3x4 terbaru',
  'Ijazah atau surat keterangan lulus TK/PAUD (bila ada)',
  'KTP orang tua/wali yang mendaftar',
];

export const ReregisterChecklist: React.FC<{ registrationNo: string }> = ({ registrationNo }) => {
  const key = `ppdb-rereg-${registrationNo}`;
  const [checked, setChecked] = useState<boolean[]>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '[]');
      return REREG_ITEMS.map((_, i) => Boolean(raw[i]));
    } catch {
      return REREG_ITEMS.map(() => false);
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(checked));
    } catch {
      /* penyimpanan tidak tersedia */
    }
  }, [checked, key]);

  const done = checked.filter(Boolean).length;
  return (
    <Panel
      title="Daftar periksa daftar ulang"
      icon={ClipboardCheck}
      right={<span className="text-xs font-bold text-emerald-700">{done} dari {REREG_ITEMS.length} siap</span>}
    >
      <ul className="space-y-1">
        {REREG_ITEMS.map((label, i) => (
          <li key={label}>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50">
              <input
                type="checkbox"
                checked={checked[i]}
                onChange={() => setChecked((p) => p.map((v, j) => (j === i ? !v : v)))}
                className="mt-0.5 h-4 w-4 cursor-pointer accent-green-600"
              />
              <span className={`text-sm ${checked[i] ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{label}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">
        Ini panduan umum. Ikuti juga arahan terbaru panitia di pengumuman. Centang tersimpan di perangkat ini saja.
      </p>
    </Panel>
  );
};

export const Spinner: React.FC = () => <Loader2 className="h-4 w-4 animate-spin" />;
