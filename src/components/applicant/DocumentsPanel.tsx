import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ExternalLink, FileText, FileUp, Loader2, Upload, X } from 'lucide-react';
import { PPDBRegistration } from '../../types';
import { api } from '../../lib/api';
import { assetUrl } from '../../lib/router';
import { isImageUrl, Notify, Panel } from './shared';

type DocKey = 'kk' | 'akta' | 'foto';

export const DOCS: { key: DocKey; label: string; hint: string }[] = [
  { key: 'kk', label: 'Kartu Keluarga (KK)', hint: 'Foto atau scan seluruh halaman KK, tulisan terbaca jelas.' },
  { key: 'akta', label: 'Akta Kelahiran', hint: 'Pastikan nama dan tanggal lahir tidak terpotong.' },
  { key: 'foto', label: 'Pas Foto 3x4', hint: 'Wajah terlihat jelas, latar polos.' },
];

const MAX_BYTES = 3 * 1024 * 1024;
const kb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

const DocCard: React.FC<{
  doc: (typeof DOCS)[number];
  url: string;
  canEdit: boolean;
  picked?: File;
  onPick: (f?: File) => void;
}> = ({ doc, url, canEdit, picked, onPick }) => {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (picked && picked.type.startsWith('image/')) {
      const u = URL.createObjectURL(picked);
      setPreview(u);
      return () => URL.revokeObjectURL(u);
    }
    setPreview('');
  }, [picked]);

  const shown = preview || (isImageUrl(url) ? assetUrl(url) : '');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex gap-4">
        <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-slate-400">
          {shown ? <img src={shown} alt={`Pratinjau ${doc.label}`} className="h-full w-full object-cover" /> : <FileText className="h-7 w-7" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-900">{doc.label}</p>
          <p className="mt-0.5 text-xs text-slate-500">{doc.hint}</p>
          <p className={`mt-1.5 inline-flex items-center gap-1 text-xs font-bold ${url ? 'text-emerald-700' : 'text-rose-600'}`}>
            {url && <CheckCircle2 className="h-3.5 w-3.5" />}
            {url ? 'Sudah diunggah' : 'Belum diunggah'}
          </p>
          {url && (
            <a
              href={assetUrl(url)}
              target="_blank"
              rel="noreferrer"
              className="ml-3 inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:underline"
            >
              Buka berkas <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      {canEdit && (
        <div className="mt-3">
          {picked ? (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-green-50 px-3 py-2 text-xs">
              <span className="min-w-0 truncate font-semibold text-green-900">
                {picked.name} <span className="font-normal text-green-700">({kb(picked.size)})</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onPick(undefined);
                  if (input.current) input.current.value = '';
                }}
                aria-label={`Batalkan pilihan ${doc.label}`}
                className="cursor-pointer rounded-md p-1 text-green-800 hover:bg-green-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                onPick(e.dataTransfer.files?.[0]);
              }}
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed px-3 py-3 text-xs font-semibold transition ${
                drag ? 'border-green-500 bg-green-50 text-green-800' : 'border-slate-300 text-slate-600 hover:border-green-400 hover:bg-green-50/50'
              }`}
            >
              <FileUp className="h-4 w-4" />
              {url ? 'Ganti berkas: pilih atau seret ke sini' : 'Unggah berkas: pilih atau seret ke sini'}
            </button>
          )}
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="sr-only"
            onChange={(e) => onPick(e.target.files?.[0])}
            aria-label={`Pilih berkas ${doc.label}`}
          />
        </div>
      )}
    </div>
  );
};

export const DocumentsPanel: React.FC<{
  reg: PPDBRegistration;
  onUpdated: (r: PPDBRegistration) => void;
  notify: Notify;
}> = ({ reg, onUpdated, notify }) => {
  const canEdit = reg.status === 'Menunggu Verifikasi' || reg.status === 'Ditolak';
  const [files, setFiles] = useState<Partial<Record<DocKey, File>>>({});
  const [saving, setSaving] = useState(false);
  const done = DOCS.filter((d) => reg.documents[d.key]).length;
  const hasNew = Object.values(files).some(Boolean);

  const pick = (key: DocKey, f?: File) => {
    if (f && f.size > MAX_BYTES) {
      notify('error', 'Berkas terlalu besar', `${f.name} berukuran ${kb(f.size)}. Maksimal 3 MB per berkas.`);
      return;
    }
    if (f && !/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(f.type)) {
      notify('error', 'Format tidak didukung', 'Gunakan JPG, PNG, WEBP, atau PDF.');
      return;
    }
    setFiles((p) => ({ ...p, [key]: f }));
  };

  const upload = async () => {
    setSaving(true);
    try {
      onUpdated(await api.applicantReupload(files));
      setFiles({});
      notify('success', 'Berkas tersimpan', 'Berkas baru masuk antrean pemeriksaan panitia.');
    } catch (err) {
      notify('error', 'Gagal mengunggah', err instanceof Error ? err.message : 'Berkas tidak dapat diunggah.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel
      title="Berkas pendaftaran"
      icon={FileText}
      right={<span className={`text-xs font-bold ${done === 3 ? 'text-emerald-700' : 'text-amber-700'}`}>{done} dari 3 lengkap</span>}
    >
      {reg.status === 'Ditolak' && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
          Panitia meminta perbaikan. Ganti berkas yang bermasalah, lalu simpan. Pendaftaran akan diperiksa ulang.
        </p>
      )}
      <div className="grid gap-3 md:grid-cols-3">
        {DOCS.map((d) => (
          <DocCard key={d.key} doc={d} url={reg.documents[d.key]} canEdit={canEdit} picked={files[d.key]} onPick={(f) => pick(d.key, f)} />
        ))}
      </div>

      {canEdit ? (
        <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            JPG, PNG, WEBP, atau PDF, maksimal 3 MB per berkas. Mengunggah ulang mengembalikan status ke antrean pemeriksaan.
          </p>
          <button
            type="button"
            onClick={upload}
            disabled={!hasNew || saving}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Simpan berkas baru
          </button>
        </div>
      ) : (
        <p className="mt-5 text-xs text-slate-500">Berkas dikunci karena pendaftaran sudah diproses panitia.</p>
      )}
    </Panel>
  );
};
