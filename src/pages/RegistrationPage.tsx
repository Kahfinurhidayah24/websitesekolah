import { ArrowLeft, LayoutDashboard, Loader2, Lock, Search } from 'lucide-react';
import { SubPageHeader, subNavLink, subNavPrimary } from '../components/SubPageHeader';
import { PPDBSection } from '../components/PPDBSection';
import { PPDBInfoSection } from '../components/PPDBInfoSection';
import { ToastContainer } from '../components/Toast';
import { useContent } from '../lib/content';
import { useToasts } from '../lib/useToasts';
import { getPPDBState, stateMessage } from '../lib/ppdb';
import { hrefFor } from '../lib/router';
import { PPDBRegistration } from '../types';

/** Halaman khusus Formulir Pendaftaran PPDB Online (/pendaftaran). */
export default function RegistrationPage() {
  const { content, loaded } = useContent();
  const { toasts, showToast, dismissToast } = useToasts();
  const s = content.ppdbSettings;
  const st = getPPDBState(s);

  const onSubmitted = (reg: PPDBRegistration) =>
    showToast('success', 'Pendaftaran Berhasil!', `Nomor Registrasi ${reg.registrationNo} atas nama ${reg.studentName} berhasil tersimpan.`);

  // Setelah mendaftar, "Lacak Status" membuka beranda di bagian Cek Status dengan nomor terisi.
  const goToChecker = (regNo: string) => {
    window.location.assign(`${hrefFor('/')}?reg=${encodeURIComponent(regNo)}#cek-status`);
  };

  return (
    <div className="min-h-screen bg-cream-50">
      <SubPageHeader>
        <a href={`${hrefFor('/')}#cek-status`} className={`${subNavLink} !hidden sm:!inline-flex`}>
          <Search className="h-3.5 w-3.5 text-amber-300" /> Cek Status
        </a>
        <a href={hrefFor('/dashboard')} className={subNavLink}>
          <LayoutDashboard className="h-3.5 w-3.5 text-amber-300" /> <span className="hidden sm:inline">Dashboard Pendaftar</span>
        </a>
        <a href={hrefFor('/')} className={subNavPrimary}>
          <ArrowLeft className="h-3.5 w-3.5" /> Beranda
        </a>
      </SubPageHeader>

      {!loaded ? (
        <div className="py-32 flex justify-center text-green-600">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : st.open ? (
        <PPDBSection onRegistrationSubmitted={onSubmitted} onGoToChecker={goToChecker} reducedMotion={false} />
      ) : (
        <div className="py-16">
          <div className="max-w-2xl mx-auto px-4">
            <div className="card p-8 text-center">
              <div className="mx-auto w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
                <Lock className="w-7 h-7" />
              </div>
              <h1 className="font-heading text-2xl font-extrabold text-slate-900">Pendaftaran Sedang Ditutup</h1>
              <p className="mt-2 text-sm text-slate-600">{stateMessage(s, st)}</p>
              <a
                href={hrefFor('/')}
                className="mt-6 btn-gold"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
              </a>
            </div>
          </div>
          <PPDBInfoSection showCta={false} id="info-ppdb" />
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
