import React, { useState } from 'react';
import { AlertCircle, CalendarDays, CheckCircle2, FileText, Loader2, LogIn, Printer, ShieldCheck, User } from 'lucide-react';
import { motion } from 'motion/react';
import { api } from '../../lib/api';
import { hrefFor } from '../../lib/router';
import { PPDBRegistration } from '../../types';

/* ------------------------------------------------------------------ */
/*  Form login pendaftar                                               */
/* ------------------------------------------------------------------ */
export const LoginForm: React.FC<{ onSuccess: (r: PPDBRegistration) => void }> = ({ onSuccess }) => {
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
    <div className="relative flex min-h-[calc(100vh-65px)] items-center justify-center overflow-hidden px-4 py-10">
      <div className="absolute inset-0 bg-gradient-to-br from-[#e9f4ec] via-cream-50 to-[#eef7f1]" />
      <div className="bg-dots absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-brand/15 blur-[90px]" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-amber-300/20 blur-[90px]" />

      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white bg-white shadow-[0_35px_80px_-25px_rgba(6,42,21,0.4)] md:grid-cols-5"
      >
        {/* Panel samping */}
        <div className="relative hidden overflow-hidden bg-gradient-to-br from-forest-950 via-forest-800 to-green-700 p-8 text-white md:col-span-2 md:flex md:flex-col md:justify-between">
          <div className="bg-dots-light absolute inset-0 opacity-60" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-amber-300/20 blur-3xl" />
          <div className="relative">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-amber-300 ring-1 ring-white/20 backdrop-blur">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-heading text-2xl font-extrabold leading-tight">Pantau pendaftaran putra-putri Anda</h2>
            <p className="mt-2 text-sm text-white/70">Satu tempat untuk semua informasi PPDB SDN Lubang Buaya 04 Pagi.</p>
          </div>
          <ul className="relative mt-8 space-y-3 text-sm text-white/90">
            {[
              [CheckCircle2, 'Status seleksi terkini'],
              [FileText, 'Berkas & unggah ulang dokumen'],
              [CalendarDays, 'Jadwal dan pengumuman'],
              [Printer, 'Cetak bukti pendaftaran'],
            ].map(([Icon, label], i) => {
              const I = Icon as React.ElementType;
              return (
                <motion.li
                  key={label as string}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-amber-300">
                    <I className="h-4 w-4" />
                  </span>
                  {label as string}
                </motion.li>
              );
            })}
          </ul>
        </div>

        {/* Form */}
        <div className="p-6 sm:p-10 md:col-span-3">
          <div className="mb-7">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-green-600 to-emerald-500 text-white shadow-lg shadow-green-600/30 md:hidden">
              <User className="h-6 w-6" />
            </span>
            <h1 className="font-heading text-2xl font-black text-slate-900 sm:text-3xl">Dashboard Pendaftar PPDB</h1>
            <span className="title-rule" aria-hidden="true" />
            <p className="mt-3 text-sm text-slate-500">
              Masuk untuk melihat status seleksi, data pendaftaran, berkas, jadwal, dan pengumuman.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="ident" className="mb-1.5 block text-xs font-bold text-slate-700">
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
              <label htmlFor="bd" className="mb-1.5 block text-xs font-bold text-slate-700">
                Tanggal Lahir Calon Siswa
              </label>
              <input id="bd" type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className={inputCls} />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 to-emerald-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-600/30 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              {loading ? 'Memeriksa...' : 'Masuk ke Dashboard'}
            </button>
          </form>

          <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-500">
            Nomor Registrasi ada di Tanda Bukti Pendaftaran yang Anda dapat setelah mengisi formulir.
            <br />
            Belum mendaftar?{' '}
            <a href={hrefFor('/pendaftaran')} className="font-bold text-green-700 hover:underline">
              Isi formulir PPDB
            </a>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

