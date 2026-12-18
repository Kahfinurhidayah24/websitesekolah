import React, { useEffect, useState } from 'react';
import { BarChart3, Building2, FileCheck2, Loader2, LogOut, Printer, ScrollText, Settings, Target } from 'lucide-react';
import { PPDBRegistration, PPDBSettings } from '../../types';
import { api } from '../../lib/api';
import { ContactContent } from '../../lib/content';
import { hrefFor } from '../../lib/router';
import { SCHOOL_INFO, VISION_MISSION } from '../../data/schoolData';
import { Field, Panel, SectionId } from './shared';

/* ------------------------------------------------------------------ */
/*  Profil sekolah                                                     */
/* ------------------------------------------------------------------ */
export const SchoolProfile: React.FC<{ contact: ContactContent }> = ({ contact }) => (
  <div className="space-y-5">
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="Identitas sekolah" icon={Building2}>
        <Field label="Nama sekolah" value={SCHOOL_INFO.name} />
        <Field label="NPSN" value={SCHOOL_INFO.npsn} mono />
        <Field label="Akreditasi" value={`${SCHOOL_INFO.accreditation} (SK ${SCHOOL_INFO.skAccreditation})`} />
        <Field label="Kepala sekolah" value={SCHOOL_INFO.headmaster} />
        <Field label="Alamat" value={contact.address} />
        <Field label="Jam layanan" value={contact.hours} />
      </Panel>
      <Panel title="Visi" icon={Target}>
        <p className="text-sm leading-relaxed text-slate-700">{VISION_MISSION.vision}</p>
        <h3 className="mt-5 font-heading text-sm font-extrabold text-forest-900">Misi</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-700">
          {VISION_MISSION.missions.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ol>
      </Panel>
    </div>
    <Panel title="Nilai utama">
      <ul className="grid gap-4 sm:grid-cols-2">
        {VISION_MISSION.coreValues.map((v) => (
          <li key={v.title} className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-900">{v.title}</p>
            <p className="mt-1 text-sm text-slate-600">{v.desc}</p>
          </li>
        ))}
      </ul>
      <a href={hrefFor('/')} className="mt-4 inline-block text-sm font-bold text-green-700 hover:underline">
        Lihat profil lengkap di beranda
      </a>
    </Panel>
  </div>
);

/* ------------------------------------------------------------------ */
/*  Statistik                                                          */
/* ------------------------------------------------------------------ */
type Stats = Awaited<ReturnType<typeof api.applicantStats>>;

const Bars: React.FC<{ data: Record<string, number>; order: string[]; color: string }> = ({ data, order, color }) => {
  const max = Math.max(1, ...order.map((k) => data[k] ?? 0));
  return (
    <ul className="space-y-3">
      {order.map((k) => {
        const n = data[k] ?? 0;
        return (
          <li key={k}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-semibold text-slate-700">{k}</span>
              <span className="font-bold text-slate-900">{n}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${color}`} style={{ width: `${(n / max) * 100}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export const StatsPanel: React.FC<{ settings: PPDBSettings }> = ({ settings }) => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.applicantStats().then(setStats).catch((e) => setError(e instanceof Error ? e.message : 'Statistik tidak dapat dimuat.'));
  }, []);

  if (error) return <Panel title="Statistik pendaftar" icon={BarChart3}><p className="text-sm text-rose-700">{error}</p></Panel>;
  if (!stats)
    return (
      <Panel title="Statistik pendaftar" icon={BarChart3}>
        <div className="flex justify-center py-10 text-green-600"><Loader2 className="h-6 w-6 animate-spin" /></div>
      </Panel>
    );

  const quota = settings.quota;
  const pct = quota > 0 ? Math.min(100, Math.round((stats.total / quota) * 100)) : 0;
  const accepted = stats.byStatus['Diterima'] ?? 0;

  return (
    <div className="space-y-5">
      <Panel title="Pendaftar dan kuota" icon={BarChart3}>
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total pendaftar</p>
            <p className="font-heading text-4xl font-black text-forest-900">{stats.total}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Kuota penerimaan</p>
            <p className="font-heading text-4xl font-black text-forest-900">{quota}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Sudah diterima</p>
            <p className="font-heading text-4xl font-black text-emerald-700">{accepted}</p>
          </div>
        </div>
        {quota > 0 && (
          <div className="mt-5">
            <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600">
              <span>Pendaftar terhadap kuota</span>
              <span>{pct}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-brand to-gold-400" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
      </Panel>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Berdasarkan status">
          <Bars
            data={stats.byStatus}
            order={['Menunggu Verifikasi', 'Diverifikasi', 'Diterima', 'Ditolak']}
            color="bg-brand"
          />
        </Panel>
        <Panel title="Berdasarkan jalur">
          <Bars data={stats.byPath} order={['Zonasi', 'Afirmasi', 'Prestasi', 'Pindah Tugas']} color="bg-gold-500" />
        </Panel>
        <Panel title="Berdasarkan jenis kelamin">
          <Bars data={stats.byGender} order={['Laki-laki', 'Perempuan']} color="bg-forest-700" />
        </Panel>
      </div>
      <p className="text-xs text-slate-500">Hanya angka gabungan; data pribadi pendaftar lain tidak ditampilkan.</p>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Regulasi                                                           */
/* ------------------------------------------------------------------ */
const PATHS = [
  { title: 'Jalur Zonasi Domisili', desc: 'Prioritas jarak RT/RW terdekat sekolah di Lubang Buaya.' },
  { title: 'Jalur Afirmasi', desc: 'Pemegang KJP Plus, PIP, atau keluarga pra-sejahtera.' },
  { title: 'Jalur Prestasi', desc: 'Sertifikat juara akademik, seni, atau olahraga minimal tingkat kota.' },
  { title: 'Jalur Pindah Tugas Orang Tua', desc: 'Surat penugasan resmi instansi atau kedinasan orang tua.' },
];

export const RegulationPanel: React.FC<{ settings: PPDBSettings }> = ({ settings }) => (
  <div className="space-y-5">
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="Jalur pendaftaran" icon={ScrollText}>
        <ul className="space-y-3">
          {PATHS.map((p) => (
            <li key={p.title} className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-900">{p.title}</p>
              <p className="mt-0.5 text-sm text-slate-600">{p.desc}</p>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Persyaratan berkas" icon={FileCheck2}>
        <ul className="space-y-2.5 text-sm text-slate-700">
          <li><b>Kartu Keluarga (KK)</b>: foto atau scan seluruh halaman.</li>
          <li><b>Akta Kelahiran</b>: nama dan tanggal lahir terbaca jelas.</li>
          <li><b>Pas Foto 3x4</b>: wajah terlihat jelas, latar polos.</li>
        </ul>
        <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
          Format JPG, PNG, WEBP, atau PDF dengan ukuran maksimal 3 MB per berkas.
        </p>
      </Panel>
    </div>
    <Panel title="Ketentuan umum" icon={ScrollText}>
      <ol className="list-decimal space-y-2.5 pl-5 text-sm text-slate-700">
        <li>Kuota penerimaan PPDB {settings.academicYear} adalah {settings.quota} siswa.</li>
        <li>Status pendaftaran berjalan dari Menunggu Verifikasi, Diverifikasi, lalu Diterima atau Ditolak.</li>
        <li>Berkas hanya dapat diunggah ulang saat status Menunggu Verifikasi atau Ditolak. Setelah diunggah ulang, pendaftaran diperiksa lagi dari awal.</li>
        <li>Calon siswa yang diterima wajib melakukan daftar ulang di sekolah sesuai jadwal yang diumumkan panitia.</li>
        <li>Masuk ke dashboard memakai Nomor Registrasi atau NIK beserta tanggal lahir calon siswa. Setelah 5 kali salah, login dikunci selama 5 menit.</li>
        <li>Ketentuan rinci mengikuti petunjuk teknis yang ditetapkan sekolah dan dinas pendidikan; pantau menu Info PPDB untuk pembaruan.</li>
      </ol>
    </Panel>
  </div>
);

/* ------------------------------------------------------------------ */
/*  Pengaturan akun                                                    */
/* ------------------------------------------------------------------ */
export const AccountPanel: React.FC<{
  reg: PPDBRegistration;
  goto: (id: SectionId) => void;
  onLogout: () => void;
}> = ({ reg, goto, onLogout }) => (
  <div className="grid gap-5 lg:grid-cols-2">
    <Panel title="Akun pendaftar" icon={Settings}>
      <Field label="Nomor registrasi" value={reg.registrationNo} mono copyText={reg.registrationNo} />
      <Field label="Masuk dengan" value="Nomor registrasi atau NIK, dan tanggal lahir calon siswa" />
      <Field label="No. HP / WhatsApp" value={reg.parentPhone} />
      <button
        type="button"
        onClick={() => goto('ortu')}
        className="mt-4 cursor-pointer text-sm font-bold text-green-700 hover:underline"
      >
        Ubah nomor di Biodata Orang Tua
      </button>
    </Panel>
    <Panel title="Tindakan">
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-left text-sm font-bold text-slate-800 transition hover:bg-slate-100"
        >
          <Printer className="h-4 w-4 text-brand" /> Cetak bukti pendaftaran
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-rose-50 px-4 py-3 text-left text-sm font-bold text-rose-800 transition hover:bg-rose-100"
        >
          <LogOut className="h-4 w-4" /> Keluar dari dashboard
        </button>
      </div>
    </Panel>
  </div>
);
