import React, { useState } from 'react';
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Pin,
  User,
  Users,
} from 'lucide-react';
import { PPDBAnnouncement, PPDBRegistration, PPDBScheduleItem } from '../../types';
import { api } from '../../lib/api';
import { ContactContent } from '../../lib/content';
import { formatDateID, todayWIB } from '../../lib/ppdb';
import { fmtDateTime, Field, Notify, Panel, waNumber } from './shared';

/* ------------------------------------------------------------------ */
/*  Data pendaftar                                                     */
/* ------------------------------------------------------------------ */
const PhoneEditor: React.FC<{ reg: PPDBRegistration; onUpdated: (r: PPDBRegistration) => void; notify: Notify }> = ({
  reg,
  onUpdated,
  notify,
}) => {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(reg.parentPhone);
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = value.replace(/[\s\-().]/g, '');
    if (!/^\+?[0-9]{9,15}$/.test(clean)) {
      notify('error', 'Nomor tidak valid', 'Isi nomor HP/WhatsApp 9 sampai 15 angka, contoh 081234567890.');
      return;
    }
    setSaving(true);
    try {
      onUpdated(await api.applicantUpdateContact(clean));
      setEditing(false);
      notify('success', 'Nomor diperbarui', 'Panitia akan menghubungi nomor yang baru.');
    } catch (err) {
      notify('error', 'Gagal menyimpan', err instanceof Error ? err.message : 'Nomor tidak dapat disimpan.');
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 py-2.5">
        <div>
          <p className="text-xs font-semibold text-slate-500">No. HP / WhatsApp</p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">{reg.parentPhone || '-'}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setValue(reg.parentPhone);
            setEditing(true);
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-green-700 hover:bg-green-50"
        >
          <Pencil className="h-3 w-3" /> Ubah
        </button>
      </div>
    );
  }
  return (
    <form onSubmit={save} className="border-b border-slate-100 py-2.5">
      <label htmlFor="phone-edit" className="text-xs font-semibold text-slate-500">
        No. HP / WhatsApp
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id="phone-edit"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          inputMode="tel"
          autoFocus
          className="min-w-0 flex-1 rounded-lg border border-green-300 bg-green-50/50 px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-green-600 px-3.5 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Simpan
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="cursor-pointer rounded-lg px-3 text-xs font-bold text-slate-600 hover:bg-slate-100"
        >
          Batal
        </button>
      </div>
    </form>
  );
};

export const StudentPanel: React.FC<{ reg: PPDBRegistration }> = ({ reg }) => (
  <Panel title="Biodata siswa" icon={User}>
    <Field label="Nama lengkap" value={reg.studentName} />
    <Field label="NIK" value={reg.nik} mono copyText={reg.nik} />
    <Field label="Tempat, tanggal lahir" value={`${reg.birthPlace}, ${formatDateID(reg.birthDate)}`} />
    <Field label="Jenis kelamin" value={reg.gender} />
    <Field label="Agama" value={reg.religion} />
    <Field label="Asal sekolah" value={reg.previousSchool} />
    <Field
      label="Alamat"
      value={`${reg.address}${reg.rt ? `, RT ${reg.rt}` : ''}${reg.rw ? `/RW ${reg.rw}` : ''}, ${reg.kelurahan}`}
    />
    <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
      Ada data yang salah (nama, NIK, atau tanggal lahir)? Hubungi panitia lewat menu Helpdesk dan sebutkan nomor registrasi Anda.
    </p>
  </Panel>
);

export const ParentPanel: React.FC<{ reg: PPDBRegistration; onUpdated: (r: PPDBRegistration) => void; notify: Notify }> = ({
  reg,
  onUpdated,
  notify,
}) => (
  <Panel title="Biodata orang tua / wali" icon={Users}>
    <Field label="Nama orang tua / wali" value={reg.parentName} />
    <Field label="NIK orang tua / wali" value={reg.parentNik} mono copyText={reg.parentNik} />
    <PhoneEditor reg={reg} onUpdated={onUpdated} notify={notify} />
    <Field label="Pekerjaan" value={reg.parentJob} />
    <Field label="Jalur pendaftaran" value={`Jalur ${reg.path}`} />
    {reg.path === 'Zonasi' && reg.distanceKm > 0 && <Field label="Jarak rumah ke sekolah" value={`${reg.distanceKm} km`} />}
    <Field label="Waktu mendaftar" value={fmtDateTime(reg.createdAt)} />
  </Panel>
);

/* ------------------------------------------------------------------ */
/*  Jadwal                                                             */
/* ------------------------------------------------------------------ */
type SchedState = 'done' | 'now' | 'soon' | 'tbd';

function schedState(s: PPDBScheduleItem, today: string): SchedState {
  if (!s.startDate) return 'tbd';
  const end = s.endDate || s.startDate;
  if (today > end) return 'done';
  if (today >= s.startDate) return 'now';
  return 'soon';
}

function daysUntil(iso: string, today: string) {
  const a = new Date(`${iso}T00:00:00`).getTime();
  const b = new Date(`${today}T00:00:00`).getTime();
  return Math.round((a - b) / 86400000);
}

export function nextScheduleItem(schedule: PPDBScheduleItem[]) {
  const today = todayWIB();
  return schedule.find((s) => ['now', 'soon'].includes(schedState(s, today))) ?? null;
}

export const NextScheduleCard: React.FC<{ item: PPDBScheduleItem | null }> = ({ item }) => {
  if (!item) return null;
  const today = todayWIB();
  const st = schedState(item, today);
  const d = daysUntil(item.startDate, today);
  return (
    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <p className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
        <Clock className="h-3.5 w-3.5" /> Agenda terdekat
      </p>
      <p className="mt-2 font-heading text-lg font-extrabold leading-snug text-forest-900">{item.title}</p>
      <p className="mt-1 text-sm font-semibold text-amber-900">
        {formatDateID(item.startDate)}
        {item.endDate && item.endDate !== item.startDate ? ` – ${formatDateID(item.endDate)}` : ''}
      </p>
      <p className="mt-2 inline-block rounded-full bg-amber-200/70 px-2.5 py-1 text-xs font-bold text-amber-950">
        {st === 'now' ? 'Sedang berlangsung' : d === 1 ? 'Besok' : `${d} hari lagi`}
      </p>
    </section>
  );
};

export const ScheduleList: React.FC<{ schedule: PPDBScheduleItem[]; open: boolean }> = ({ schedule, open }) => {
  const today = todayWIB();
  const dot: Record<SchedState, string> = {
    done: 'bg-emerald-500',
    now: 'bg-amber-400 ring-4 ring-amber-100',
    soon: 'bg-white ring-2 ring-slate-300',
    tbd: 'bg-white ring-2 ring-dashed ring-slate-300',
  };
  const tag: Record<SchedState, string> = { done: 'Selesai', now: 'Berlangsung', soon: 'Akan datang', tbd: 'Jadwal menyusul' };
  return (
    <Panel title="Jadwal PPDB" icon={CalendarDays}>
      {schedule.length === 0 ? (
        <p className="text-sm text-slate-500">Jadwal belum diumumkan panitia.</p>
      ) : (
        <ol>
          {schedule.map((s, i) => {
            const st = schedState(s, today);
            return (
              <li key={s.id} className="relative flex gap-4 pb-6 last:pb-0">
                {i < schedule.length - 1 && <span aria-hidden="true" className="absolute left-[7px] top-5 h-[calc(100%-1rem)] w-0.5 bg-slate-200" />}
                <span className={`relative mt-1 h-4 w-4 shrink-0 rounded-full ${dot[st]}`} />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">{s.title}</p>
                  <p className="text-xs font-semibold text-green-700">
                    {s.startDate ? formatDateID(s.startDate) : 'Jadwal menyusul'}
                    {s.endDate && s.endDate !== s.startDate ? ` – ${formatDateID(s.endDate)}` : ''}
                    <span className="ml-2 font-normal text-slate-500">{tag[st]}</span>
                  </p>
                  {s.desc && <p className="mt-0.5 text-xs text-slate-600">{s.desc}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-500">
        Pendaftaran sekolah saat ini: <b className={open ? 'text-emerald-700' : 'text-slate-700'}>{open ? 'dibuka' : 'ditutup'}</b>
      </p>
    </Panel>
  );
};

/* ------------------------------------------------------------------ */
/*  Pengumuman                                                         */
/* ------------------------------------------------------------------ */
export const AnnouncementList: React.FC<{ items: PPDBAnnouncement[]; limit?: number }> = ({ items, limit }) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const shown = limit ? items.slice(0, limit) : items;
  return (
    <Panel
      title="Pengumuman PPDB"
      icon={Bell}
      right={items.length > 0 ? <span className="text-xs font-bold text-slate-500">{items.length} pengumuman</span> : undefined}
    >
      {shown.length === 0 ? (
        <p className="text-sm text-slate-500">Belum ada pengumuman dari panitia.</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((a) => {
            const long = a.content.length > 140;
            const open = openId === a.id;
            return (
              <li key={a.id} className={`rounded-xl border-l-4 bg-slate-50 p-3.5 ${a.pinned ? 'border-amber-400' : 'border-slate-200'}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">{a.title}</p>
                  {a.pinned && <Pin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" aria-label="Disematkan" />}
                </div>
                {a.date && <p className="text-xs text-slate-500">{formatDateID(a.date)}</p>}
                <p className={`mt-1.5 whitespace-pre-line text-sm text-slate-700 ${long && !open ? 'line-clamp-2' : ''}`}>{a.content}</p>
                {long && (
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : a.id)}
                    className="mt-1 inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-green-700 hover:underline"
                  >
                    {open ? 'Tutup' : 'Baca selengkapnya'}
                    <ChevronDown className={`h-3 w-3 transition ${open ? 'rotate-180' : ''}`} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
};

/* ------------------------------------------------------------------ */
/*  Bantuan                                                            */
/* ------------------------------------------------------------------ */
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Saya lupa nomor registrasi. Bagaimana cara masuk?',
    a: 'Di halaman masuk, Anda juga bisa memakai NIK calon siswa bersama tanggal lahirnya. Nomor registrasi juga tertera di bukti pendaftaran.',
  },
  {
    q: 'Berapa lama berkas diperiksa?',
    a: 'Panitia memeriksa berkas secara bertahap. Status di halaman ini berubah otomatis begitu panitia selesai, tanpa perlu menghubungi sekolah.',
  },
  {
    q: 'Berkas saya dinyatakan perlu diperbaiki. Apa yang harus dilakukan?',
    a: 'Baca catatan panitia di menu Hasil PPDB, lalu unggah ulang berkas yang bermasalah di menu Berkas Persyaratan. Setelah disimpan, pendaftaran masuk antrean pemeriksaan lagi.',
  },
  {
    q: 'Ada data yang salah ketik. Bisakah diperbaiki?',
    a: 'Nomor HP/WhatsApp bisa diubah sendiri di menu Biodata Orang Tua. Untuk nama, NIK, atau tanggal lahir, hubungi panitia dan sebutkan nomor registrasi Anda.',
  },
  {
    q: 'Apa yang dibawa saat daftar ulang?',
    a: 'Cetak bukti pendaftaran dan siapkan dokumen asli beserta fotokopinya. Daftar periksa lengkap muncul di menu Hasil PPDB setelah dinyatakan diterima.',
  },
];

export const HelpPanels: React.FC<{ reg: PPDBRegistration; contact: ContactContent }> = ({ reg, contact }) => {
  const [open, setOpen] = useState<number | null>(0);
  const wa = waNumber(contact.whatsapp || '');
  const msg = encodeURIComponent(`Assalamualaikum, saya orang tua/wali dari ${reg.studentName} (No. Registrasi ${reg.registrationNo}). Saya ingin bertanya tentang PPDB.`);

  const rows: { Icon: React.ElementType; label: string; value: string; href?: string }[] = [
    { Icon: Phone, label: 'Telepon sekolah', value: contact.phone, href: contact.phone ? `tel:${contact.phone.replace(/[^\d+]/g, '')}` : undefined },
    { Icon: Mail, label: 'Email', value: contact.email, href: contact.email ? `mailto:${contact.email}` : undefined },
    { Icon: Clock, label: 'Jam layanan', value: contact.hours },
    { Icon: MapPin, label: 'Alamat', value: contact.address, href: contact.mapsLink || undefined },
  ].filter((r) => r.value);

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <Panel title="Hubungi panitia" icon={MessageCircle} className="lg:col-span-2">
        {wa && (
          <a
            href={`https://wa.me/${wa}?text=${msg}`}
            target="_blank"
            rel="noreferrer"
            className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-green-700"
          >
            <MessageCircle className="h-4 w-4" /> Chat WhatsApp panitia
          </a>
        )}
        <ul className="space-y-3">
          {rows.map(({ Icon, label, value, href }) => (
            <li key={label} className="flex gap-3 text-sm">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500">{label}</p>
                {href ? (
                  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="inline-flex items-start gap-1 font-semibold text-slate-900 hover:text-green-700">
                    <span className="break-words">{value}</span>
                    {href.startsWith('http') && <ExternalLink className="mt-1 h-3 w-3 shrink-0" />}
                  </a>
                ) : (
                  <p className="font-semibold text-slate-900">{value}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Pertanyaan yang sering muncul" className="lg:col-span-3">
        <ul className="divide-y divide-slate-100">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={f.q}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 py-3.5 text-left"
                >
                  <span className="text-sm font-bold text-slate-900">{f.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && <p className="pb-4 text-sm leading-relaxed text-slate-600">{f.a}</p>}
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
};
