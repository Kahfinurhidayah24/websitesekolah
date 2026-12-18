import React, { useState } from 'react';
import { Check, CheckCircle2, Clock, Copy, ShieldCheck, XCircle } from 'lucide-react';
import { PPDBRegistration } from '../../types';
import { assetUrl } from '../../lib/router';

export type Status = PPDBRegistration['status'];

export const STATUS_META: Record<Status, { label: string; light: string; dark: string; Icon: React.ElementType }> = {
  'Menunggu Verifikasi': {
    label: 'Menunggu pemeriksaan panitia',
    light: 'bg-amber-50 text-amber-800 ring-amber-200',
    dark: 'bg-amber-300 text-amber-950',
    Icon: Clock,
  },
  Diverifikasi: {
    label: 'Berkas terverifikasi',
    light: 'bg-green-50 text-green-800 ring-green-200',
    dark: 'bg-green-300 text-green-950',
    Icon: ShieldCheck,
  },
  Diterima: {
    label: 'Diterima',
    light: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    dark: 'bg-emerald-300 text-emerald-950',
    Icon: CheckCircle2,
  },
  Ditolak: {
    label: 'Berkas perlu diperbaiki',
    light: 'bg-rose-50 text-rose-800 ring-rose-200',
    dark: 'bg-rose-300 text-rose-950',
    Icon: XCircle,
  },
};

export const StatusBadge: React.FC<{ status: Status; onDark?: boolean }> = ({ status, onDark }) => {
  const { label, light, dark, Icon } = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
        onDark ? dark : `${light} ring-1`
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </span>
  );
};

export function fmtDateTime(v?: string | null) {
  if (!v) return '-';
  const d = new Date(v.replace(' ', 'T'));
  if (isNaN(d.getTime())) return v;
  return d.toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function fmtShortDate(iso?: string | null) {
  if (!iso) return '-';
  const d = new Date(`${iso.substring(0, 10)}T00:00:00`);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export const isImageUrl = (u?: string | null) => !!u && /\.(jpe?g|png|webp)$/i.test(u);

/** Nomor lokal (08xx) / +62 menjadi format wa.me (62xx). */
export function waNumber(raw: string) {
  const d = raw.replace(/\D/g, '');
  if (d.startsWith('0')) return `62${d.slice(1)}`;
  return d;
}

export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1600);
    } catch {
      /* clipboard tidak tersedia; abaikan */
    }
  };
  return { copied, copy };
}

export const CopyButton: React.FC<{ text: string; label: string; onDark?: boolean }> = ({ text, label, onDark }) => {
  const { copied, copy } = useCopy();
  const done = copied === 'v';
  return (
    <button
      type="button"
      onClick={() => copy('v', text)}
      aria-label={done ? 'Tersalin' : label}
      title={done ? 'Tersalin' : label}
      className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition ${
        onDark ? 'text-white/70 hover:bg-white/15 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
      }`}
    >
      {done ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
};

/** Panel konten: judul + ikon kecil, tanpa dekorasi berlebih. */
export const Panel: React.FC<{
  title: string;
  icon?: React.ElementType;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, icon: Icon, right, children, className = '' }) => (
  <section className={`rounded-2xl border border-forest-900/10 bg-white p-5 sm:p-6 ${className}`}>
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 font-heading text-base font-extrabold text-forest-900">
        {Icon && <Icon className="h-[18px] w-[18px] text-brand" />}
        {title}
      </h2>
      {right}
    </div>
    {children}
  </section>
);

export const Field: React.FC<{ label: string; value?: React.ReactNode; mono?: boolean; copyText?: string }> = ({
  label,
  value,
  mono,
  copyText,
}) => (
  <div className="flex items-start justify-between gap-2 border-b border-slate-100 py-2.5 last:border-b-0">
    <div className="min-w-0">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className={`mt-0.5 break-words text-sm font-semibold text-slate-900 ${mono ? 'font-mono tracking-tight' : ''}`}>
        {value || '-'}
      </p>
    </div>
    {copyText && <CopyButton text={copyText} label={`Salin ${label}`} />}
  </div>
);

export type Notify = (t: 'success' | 'error' | 'info', title: string, msg: string) => void;
export type SectionId =
  | 'dashboard' | 'siswa' | 'ortu' | 'berkas' | 'hasil'
  | 'info' | 'profil' | 'statistik' | 'regulasi' | 'helpdesk' | 'akun';
export type TabId = SectionId;

/** Foto siswa; bila berkas bukan gambar atau gagal dimuat, tampil inisial. */
export const Avatar: React.FC<{ reg: PPDBRegistration; imgClass: string; fallbackClass: string }> = ({ reg, imgClass, fallbackClass }) => {
  const [failed, setFailed] = useState(false);
  const url = reg.documents.foto;
  if (isImageUrl(url) && !failed) {
    return <img src={assetUrl(url)} alt={`Pas foto ${reg.studentName}`} onError={() => setFailed(true)} className={imgClass} />;
  }
  return (
    <span aria-hidden="true" className={fallbackClass}>
      {initials(reg.studentName)}
    </span>
  );
};
