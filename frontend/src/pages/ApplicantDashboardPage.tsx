import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  LogIn,
  LogOut,
  Pin,
  Printer,
  ShieldCheck,
  Upload,
  User,
  Users,
  XCircle,
} from 'lucide-react';
import { Logo } from '../components/layout/Logo';
import { ToastContainer } from '../components/ui/Toast';
import { api } from '../services/api';
import { useContent } from '../context/content';
import { formatDateID, getPPDBState } from '../lib/ppdb';
import { assetUrl, hrefFor } from '../lib/router';
import { useToasts } from '../hooks/useToasts';
import { PPDBRegistration } from '../types';

/* ------------------------------------------------------------------ */
/*  Utilitas tampilan                                                  */
/* ------------------------------------------------------------------ */
const STATUS_STYLE: Record<PPDBRegistration['status'], { cls: string; label: string; Icon: React.ElementType }> = {
  'Menunggu Verifikasi': { cls: 'bg-amber-100 text-amber-800 border-amber-300', label: 'Menunggu Pemeriksaan Panitia', Icon: Clock },
  Diverifikasi: { cls: 'bg-green-100 text-green-800 border-green-300', label: 'Dokumen Terverifikasi', Icon: ShieldCheck },
  Diterima: { cls: 'bg-emerald-100 text-emerald-800 border-emerald-300', label: 'Diterima / Lolos Seleksi', Icon: CheckCircle2 },
  Ditolak: { cls: 'bg-rose-100 text-rose-800 border-rose-300', label: 'Berkas Belum Memenuhi Syarat', Icon: XCircle },
};

const StatusBadge: React.FC<{ status: PPDBRegistration['status'] }> = ({ status }) => {
  const { cls, label, Icon } = STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${cls}`}>
      <Icon className="w-4 h-4" />
      {label}
    </span>
  );
};

function fmtDateTime(v?: string | null) {
  if (!v) return '-';
  const d = new Date(v.replace(' ', 'T'));
  if (isNaN(d.getTime())) return v;
  return d.toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const Field: React.FC<{ label: string; value?: React.ReactNode; mono?: boolean }> = ({ label, value, mono }) => (
  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
    <p className={`mt-0.5 text-sm font-semibold text-slate-900 break-words ${mono ? 'font-mono' : ''}`}>{value || '-'}</p>
  </div>
);

const Card: React.FC<{ title: string; icon: React.ElementType; children: React.ReactNode; right?: React.ReactNode }> = ({
  title,
  icon: Icon,
  children,
  right,
}) => (
  <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6">
    <div className="flex items-center justify-between gap-3 mb-4">
      <h2 className="flex items-center gap-2 text-base font-black text-slate-900 font-['Outfit']">
        <span className="w-8 h-8 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
          <Icon className="w-4 h-4" />
        </span>
        {title}
      </h2>
      {right}
    </div>
    {children}
  </section>
);

/* ------------------------------------------------------------------ */
/*  Form login pendaftar                                               */
/* ------------------------------------------------------------------ */
const LoginForm: React.FC<{ onSuccess: (r: PPDBRegistration) => void }> = ({ onSuccess }) => {
  const [identifier, setIdentifier] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !birthDate) {
      setError('Isi Nomor Registrasi (atau NIK) dan Tanggal Lahir calon siswa.');
      return;
    }
    setLoading(true);
    try {
      onSuccess(await api.applicantLogin(identifier.trim(), birthDate));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full px-4 py-2.5 rounded-xl bg-green-50/60 border border-green-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/30 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all';

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center px-4 py-10 bg-gradient-to-b from-green-50 to-white">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center mb-3">
            <User className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 font-['Outfit']">Dashboard Pendaftar PPDB</h1>
          <p className="mt-1 text-xs text-slate-500">
            Masuk untuk melihat status seleksi, data pendaftaran, berkas, jadwal, dan pengumuman.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="ident" className="block text-xs font-bold text-slate-700 mb-1">
              Nomor Registrasi / NIK Calon Siswa
            </label>
            <input
              id="ident"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="PPDB-LB04-2026-0001"
              autoComplete="off"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="bd" className="block text-xs font-bold text-slate-700 mb-1">
              Tanggal Lahir Calon Siswa
            </label>
            <input id="bd" type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className={inputCls} />
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl text-sm font-bold bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            {loading ? 'Memeriksa...' : 'Masuk ke Dashboard'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500 space-y-1.5">
          <p>Nomor Registrasi ada di Tanda Bukti Pendaftaran yang Anda dapat setelah mengisi formulir.</p>
          <p>
            Belum mendaftar?{' '}
            <a href={hrefFor('/pendaftaran')} className="font-bold text-green-700 hover:underline">
              Isi formulir PPDB
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Berkas + unggah ulang                                              */
/* ------------------------------------------------------------------ */
const DOCS: { key: 'kk' | 'akta' | 'foto'; label: string }[] = [
  { key: 'kk', label: 'Kartu Keluarga (KK)' },
  { key: 'akta', label: 'Akta Kelahiran' },
  { key: 'foto', label: 'Pas Foto 3x4' },
];

const DocumentsCard: React.FC<{
  reg: PPDBRegistration;
  onUpdated: (r: PPDBRegistration) => void;
  notify: (t: 'success' | 'error' | 'info', title: string, msg: string) => void;
}> = ({ reg, onUpdated, notify }) => {
  const canEdit = reg.status === 'Menunggu Verifikasi' || reg.status === 'Ditolak';
  const [files, setFiles] = useState<{ kk?: File; akta?: File; foto?: File }>({});
  const [saving, setSaving] = useState(false);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});

  const pick = (key: 'kk' | 'akta' | 'foto', f?: File) => {
    if (f && f.size > 3 * 1024 * 1024) {
      notify('error', 'Berkas Terlalu Besar', 'Ukuran maksimal 3 MB per berkas.');
      return;
    }
    setFiles((p) => ({ ...p, [key]: f }));
  };

  const hasNew = Object.values(files).some(Boolean);

  const upload = async () => {
    setSaving(true);
    try {
      const updated = await api.applicantReupload(files);
      onUpdated(updated);
      setFiles({});
      Object.values(inputs.current).forEach((i) => i && (i.value = ''));
      notify('success', 'Berkas Diperbarui', 'Berkas baru tersimpan dan masuk antrean pemeriksaan panitia.');
    } catch (err) {
      notify('error', 'Gagal Mengunggah', err instanceof Error ? err.message : 'Berkas tidak dapat diunggah.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Berkas Pendaftaran" icon={FileText}>
      <div className="space-y-3">
        {DOCS.map(({ key, label }) => {
          const url = reg.documents[key];
          return (
            <div key={key} className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{label}</p>
                  <p className={`text-[11px] font-semibold ${url ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {url ? 'Sudah diunggah' : 'Belum diunggah'}
                  </p>
                </div>
                {url && (
                  <a
                    href={assetUrl(url)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-green-700 bg-green-100 hover:bg-green-200"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Lihat
                  </a>
                )}
              </div>
              {canEdit && (
                <div className="mt-2">
                  <input
                    ref={(el) => {
                      inputs.current[key] = el;
                    }}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(e) => pick(key, e.target.files?.[0])}
                    className="block w-full text-xs text-slate-600 file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-green-600 file:text-white hover:file:bg-green-700 file:cursor-pointer"
                    aria-label={`Ganti ${label}`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {canEdit ? (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">JPG, PNG, WEBP, atau PDF — maks. 3 MB per berkas. Mengunggah ulang akan mengembalikan status ke antrean pemeriksaan.</p>
          <button
            onClick={upload}
            disabled={!hasNew || saving}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Simpan Berkas Baru
          </button>
        </div>
      ) : (
        <p className="mt-4 text-[11px] text-slate-500">Berkas tidak dapat diubah lagi karena pendaftaran sudah diproses panitia.</p>
      )}
    </Card>
  );
};

/* ------------------------------------------------------------------ */
/*  Stepper progres                                                    */
/* ------------------------------------------------------------------ */
const ProgressSteps: React.FC<{ reg: PPDBRegistration }> = ({ reg }) => {
  const verified = reg.status !== 'Menunggu Verifikasi';
  const decided = reg.status === 'Diterima' || reg.status === 'Ditolak';
  const steps = [
    { title: 'Terdaftar', sub: reg.createdAt.substring(0, 10), state: 'done' as const },
    { title: 'Verifikasi Berkas', sub: verified ? 'Selesai' : 'Dalam antrean', state: verified ? ('done' as const) : ('active' as const) },
    {
      title: 'Hasil Seleksi',
      sub: reg.status === 'Diterima' ? 'Lolos seleksi' : reg.status === 'Ditolak' ? 'Perlu perbaikan' : 'Menunggu',
      state: reg.status === 'Diterima' ? ('done' as const) : reg.status === 'Ditolak' ? ('fail' as const) : verified ? ('active' as const) : ('todo' as const),
    },
    { title: 'Daftar Ulang', sub: reg.status === 'Diterima' ? 'Silakan datang ke sekolah' : 'Setelah diterima', state: reg.status === 'Diterima' ? ('active' as const) : ('todo' as const) },
  ];
  const dot = {
    done: 'bg-emerald-500 text-white',
    active: 'bg-amber-400 text-slate-950',
    fail: 'bg-rose-500 text-white',
    todo: 'bg-slate-200 text-slate-500',
  };
  const sym = { done: '✓', active: '•', fail: '✕', todo: '' };
  void decided;
  return (
    <ol className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {steps.map((s, i) => (
        <li key={s.title} className="text-center">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center mx-auto mb-1.5 text-sm font-bold ${dot[s.state]}`}>
            {sym[s.state] || i + 1}
          </div>
          <p className="text-xs font-bold text-slate-800">{s.title}</p>
          <p className="text-[10px] text-slate-500">{s.sub}</p>
        </li>
      ))}
    </ol>
  );
};

/* ------------------------------------------------------------------ */
/*  Bukti pendaftaran (hanya tampil saat dicetak)                      */
/* ------------------------------------------------------------------ */
const PrintProof: React.FC<{ reg: PPDBRegistration; year: string }> = ({ reg, year }) => (
  <div className="hidden print:block p-8 text-black">
    <div className="flex items-center gap-4 border-b-2 border-black pb-3">
      <Logo className="w-16 h-16" glow={false} />
      <div>
        <p className="text-lg font-black leading-tight">SDN LUBANG BUAYA 04 PAGI</p>
        <p className="text-sm">Bukti Pendaftaran PPDB Tahun Ajaran {year}</p>
      </div>
    </div>
    <table className="mt-5 w-full text-sm">
      <tbody>
        {[
          ['Nomor Registrasi', reg.registrationNo],
          ['Nama Calon Siswa', reg.studentName],
          ['NIK', reg.nik],
          ['Tempat, Tanggal Lahir', `${reg.birthPlace}, ${formatDateID(reg.birthDate)}`],
          ['Jenis Kelamin', reg.gender],
          ['Alamat', `${reg.address}${reg.rt ? `, RT ${reg.rt}` : ''}${reg.rw ? `/RW ${reg.rw}` : ''}, ${reg.kelurahan}`],
          ['Asal Sekolah', reg.previousSchool],
          ['Orang Tua / Wali', `${reg.parentName} (${reg.parentPhone})`],
          ['Jalur Pendaftaran', reg.path],
          ['Tanggal Mendaftar', fmtDateTime(reg.createdAt)],
          ['Status Saat Ini', reg.status],
        ].map(([k, v]) => (
          <tr key={k} className="border-b border-gray-300 align-top">
            <td className="py-1.5 pr-4 w-48 font-semibold">{k}</td>
            <td className="py-1.5">: {v}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <p className="mt-6 text-xs">
      Dokumen ini dicetak dari Dashboard Pendaftar PPDB pada {fmtDateTime(new Date().toISOString())}. Simpan sebagai bukti pendaftaran.
    </p>
  </div>
);

/* ------------------------------------------------------------------ */
/*  Dashboard                                                          */
/* ------------------------------------------------------------------ */
const Dashboard: React.FC<{
  reg: PPDBRegistration;
  onUpdated: (r: PPDBRegistration) => void;
  notify: (t: 'success' | 'error' | 'info', title: string, msg: string) => void;
}> = ({ reg, onUpdated, notify }) => {
  const { content } = useContent();
  const settings = content.ppdbSettings;
  const schedule = content.ppdbSchedule;
  const announcements = [...content.ppdbAnnouncements].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || (b.date || '').localeCompare(a.date || ''),
  );
  const st = getPPDBState(settings);
  const firstName = reg.studentName.split(' ')[0];

  return (
    <>
      <div className="print:hidden max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Ringkasan */}
        <section className="rounded-3xl bg-gradient-to-br from-forest-800 to-green-700 text-white p-6 sm:p-8 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-green-200 uppercase tracking-wider">Selamat datang, orang tua/wali dari</p>
              <h1 className="text-2xl sm:text-3xl font-black font-['Outfit'] mt-0.5">{reg.studentName}</h1>
              <p className="mt-1 font-mono text-sm text-amber-300 font-bold">{reg.registrationNo}</p>
              <p className="mt-0.5 text-xs text-green-200">
                PPDB Tahun Ajaran {settings.academicYear} • Jalur {reg.path}
              </p>
            </div>
            <div className="shrink-0">
              <StatusBadge status={reg.status} />
            </div>
          </div>
        </section>

        {/* Pesan sesuai status */}
        {reg.status === 'Diterima' && (
          <div className="flex gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900">
            <CheckCircle2 className="w-6 h-6 shrink-0 text-emerald-600" />
            <div className="text-sm">
              <p className="font-bold">Selamat! {firstName} dinyatakan diterima di SDN Lubang Buaya 04 Pagi.</p>
              <p className="mt-0.5 text-xs">
                Silakan lakukan daftar ulang di sekolah sesuai jadwal di bawah dengan membawa berkas asli dan cetakan bukti pendaftaran ini.
              </p>
            </div>
          </div>
        )}
        {reg.status === 'Ditolak' && (
          <div className="flex gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900">
            <XCircle className="w-6 h-6 shrink-0 text-rose-600" />
            <div className="text-sm">
              <p className="font-bold">Berkas belum memenuhi syarat.</p>
              <p className="mt-0.5 text-xs">
                Baca catatan panitia di bawah, lalu unggah ulang berkas yang perlu diperbaiki pada bagian “Berkas Pendaftaran”. Pendaftaran akan diperiksa kembali.
              </p>
            </div>
          </div>
        )}
        {reg.status === 'Menunggu Verifikasi' && (
          <div className="flex gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
            <Clock className="w-6 h-6 shrink-0 text-amber-600" />
            <p className="text-xs sm:text-sm">Pendaftaran Anda sudah diterima dan sedang menunggu pemeriksaan panitia. Cek halaman ini secara berkala.</p>
          </div>
        )}

        {/* Progres */}
        <Card title="Progres Pendaftaran" icon={ShieldCheck}>
          <ProgressSteps reg={reg} />
          <div className="mt-5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Catatan Panitia PPDB</p>
            <p className="mt-0.5 italic text-slate-800">
              {reg.verifierNotes || 'Belum ada catatan. Dokumen sedang dalam tahapan pemeriksaan panitia PPDB sekolah.'}
            </p>
            {reg.verifiedAt && <p className="mt-1 text-[10px] text-slate-500">Diperbarui: {fmtDateTime(reg.verifiedAt)}</p>}
          </div>
        </Card>

        <div className="grid lg:grid-cols-2 gap-5">
          <Card title="Data Calon Siswa" icon={User}>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <Field label="Nama Lengkap" value={reg.studentName} />
              <Field label="NIK" value={reg.nik} mono />
              <Field label="Tempat Lahir" value={reg.birthPlace} />
              <Field label="Tanggal Lahir" value={formatDateID(reg.birthDate)} />
              <Field label="Jenis Kelamin" value={reg.gender} />
              <Field label="Agama" value={reg.religion} />
              <Field label="Asal Sekolah" value={reg.previousSchool} />
              <Field label="Kelurahan" value={reg.kelurahan} />
              <div className="sm:col-span-2">
                <Field
                  label="Alamat"
                  value={`${reg.address}${reg.rt ? `, RT ${reg.rt}` : ''}${reg.rw ? `/RW ${reg.rw}` : ''}`}
                />
              </div>
            </div>
          </Card>

          <Card title="Orang Tua / Wali & Jalur" icon={Users}>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <Field label="Nama Orang Tua / Wali" value={reg.parentName} />
              <Field label="NIK Orang Tua / Wali" value={reg.parentNik} mono />
              <Field label="No. HP / WhatsApp" value={reg.parentPhone} />
              <Field label="Pekerjaan" value={reg.parentJob} />
              <Field label="Jalur Pendaftaran" value={`Jalur ${reg.path}`} />
              <Field label="Tanggal Mendaftar" value={fmtDateTime(reg.createdAt)} />
            </div>
          </Card>
        </div>

        <DocumentsCard reg={reg} onUpdated={onUpdated} notify={notify} />

        <div className="grid lg:grid-cols-2 gap-5">
          <Card
            title="Pengumuman PPDB"
            icon={Bell}
            right={
              announcements.length > 0 ? (
                <span className="text-[10px] font-bold text-slate-400">{announcements.length} pengumuman</span>
              ) : undefined
            }
          >
            {announcements.length === 0 ? (
              <p className="text-xs text-slate-500">Belum ada pengumuman dari panitia.</p>
            ) : (
              <ul className="space-y-3">
                {announcements.map((a) => (
                  <li key={a.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">{a.title}</p>
                      {a.pinned && <Pin className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" aria-label="Disematkan" />}
                    </div>
                    {a.date && <p className="text-[10px] text-slate-400 font-semibold">{formatDateID(a.date)}</p>}
                    <p className="mt-1 text-xs text-slate-700 whitespace-pre-line">{a.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Jadwal PPDB" icon={CalendarDays}>
            {schedule.length === 0 ? (
              <p className="text-xs text-slate-500">Jadwal belum tersedia.</p>
            ) : (
              <ol className="space-y-3">
                {schedule.map((s, i) => (
                  <li key={s.id} className="flex gap-3">
                    <span className="w-7 h-7 shrink-0 rounded-full bg-green-600 text-white text-xs font-bold flex items-center justify-center">{i + 1}</span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{s.title}</p>
                      <p className="text-[11px] font-semibold text-green-700">
                        {s.startDate ? formatDateID(s.startDate) : 'Jadwal menyusul'}
                        {s.endDate && s.endDate !== s.startDate ? ` – ${formatDateID(s.endDate)}` : ''}
                      </p>
                      {s.desc && <p className="text-xs text-slate-600 mt-0.5">{s.desc}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-4 text-[11px] text-slate-500">
              Status pendaftaran sekolah: <b>{st.open ? 'Dibuka' : 'Ditutup'}</b>
            </p>
          </Card>
        </div>

        {/* Aksi */}
        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak Bukti Pendaftaran
          </button>
        </div>
      </div>

      <PrintProof reg={reg} year={settings.academicYear} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/*  Halaman                                                            */
/* ------------------------------------------------------------------ */
/** Dashboard Pendaftar PPDB (/dashboard): login orang tua/calon siswa, lalu pantau pendaftaran. */
export default function ApplicantDashboardPage() {
  const { toasts, showToast, dismissToast } = useToasts();
  const [checking, setChecking] = useState(true);
  const [reg, setReg] = useState<PPDBRegistration | null>(null);

  useEffect(() => {
    api
      .applicantSession()
      .then((s) => setReg(s.registration))
      .catch(() => setReg(null))
      .finally(() => setChecking(false));
  }, []);

  const logout = async () => {
    try {
      await api.applicantLogout();
    } catch (e) {
      console.error(e);
    }
    setReg(null);
    showToast('info', 'Keluar Berhasil', 'Sesi dashboard pendaftar telah ditutup.');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      <header className="print:hidden sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <a href={hrefFor('/')} className="flex items-center gap-3 min-w-0">
            <Logo className="w-10 h-10 shrink-0" />
            <span className="text-sm font-black tracking-tight text-slate-900 font-['Outfit'] truncate">
              SDN LUBANG BUAYA 04 <span className="text-amber-500">PAGI</span>
            </span>
          </a>
          <div className="flex items-center gap-2 shrink-0">
            <a href={hrefFor('/')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-green-700 hover:bg-green-50">
              <ArrowLeft className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Beranda</span>
            </a>
            {reg && (
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Keluar
              </button>
            )}
          </div>
        </div>
      </header>

      {checking ? (
        <div className="py-32 flex justify-center text-green-600">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : reg ? (
        <Dashboard reg={reg} onUpdated={setReg} notify={showToast} />
      ) : (
        <LoginForm
          onSuccess={(r) => {
            setReg(r);
            showToast('success', 'Berhasil Masuk', `Selamat datang, orang tua/wali ${r.studentName}.`);
          }}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
