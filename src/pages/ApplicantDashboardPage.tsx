import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Loader2, LogOut, Menu, Printer } from 'lucide-react';
import { SubPageHeader, subNavLink } from '../components/SubPageHeader';
import { ToastContainer } from '../components/Toast';
import { LoginForm } from '../components/applicant/LoginForm';
import { DocumentsPanel, DOCS } from '../components/applicant/DocumentsPanel';
import {
  AnnouncementList,
  HelpPanels,
  NextScheduleCard,
  nextScheduleItem,
  ParentPanel,
  ScheduleList,
  StudentPanel,
} from '../components/applicant/InfoPanels';
import { MenuTiles, SECTIONS, Sidebar, WelcomeCard } from '../components/applicant/Layout';
import { AccountPanel, RegulationPanel, SchoolProfile, StatsPanel } from '../components/applicant/MorePanels';
import { HeroCard, NextSteps, ProgressTracker, ReregisterChecklist, StatusNotice } from '../components/applicant/Overview';
import { PrintProof } from '../components/applicant/PrintProof';
import { Notify, SectionId, STATUS_META } from '../components/applicant/shared';
import { api } from '../lib/api';
import { useContent } from '../lib/content';
import { getPPDBState } from '../lib/ppdb';
import { hrefFor } from '../lib/router';
import { useToasts } from '../lib/useToasts';
import { PPDBRegistration } from '../types';

const REFRESH_MS = 60_000;

/* ------------------------------------------------------------------ */
/*  Dashboard                                                          */
/* ------------------------------------------------------------------ */
const Dashboard: React.FC<{
  reg: PPDBRegistration;
  onUpdated: (r: PPDBRegistration) => void;
  onExpired: () => void;
  onLogout: () => void;
  notify: Notify;
}> = ({ reg, onUpdated, onExpired, onLogout, notify }) => {
  const { content } = useContent();
  const settings = content.ppdbSettings;
  const schedule = content.ppdbSchedule;
  const announcements = [...content.ppdbAnnouncements].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || (b.date || '').localeCompare(a.date || ''),
  );
  const open = getPPDBState(settings).open;
  const docsDone = DOCS.filter((d) => reg.documents[d.key]).length;
  const upcoming = nextScheduleItem(schedule);

  const [section, setSection] = useState<SectionId>('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const go = (id: SectionId) => {
    setSection(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(() => new Date());
  const statusRef = useRef(reg.status);
  statusRef.current = reg.status;

  /* Muat ulang status dari server (otomatis tiap menit saat tab terlihat, atau manual). */
  const refresh = useCallback(
    async (manual: boolean) => {
      setRefreshing(true);
      try {
        const s = await api.applicantSession();
        if (!s.registration) {
          onExpired();
          return;
        }
        const before = statusRef.current;
        onUpdated(s.registration);
        setUpdatedAt(new Date());
        if (s.registration.status !== before) {
          notify('info', 'Status berubah', `Pendaftaran Anda kini: ${STATUS_META[s.registration.status].label}.`);
        } else if (manual) {
          notify('info', 'Sudah terbaru', 'Belum ada perubahan status dari panitia.');
        }
      } catch {
        if (manual) notify('error', 'Gagal memuat', 'Tidak dapat menghubungi server. Coba lagi sebentar lagi.');
      } finally {
        setRefreshing(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh(false);
    }, REFRESH_MS);
    return () => window.clearInterval(id);
  }, [refresh]);

  /* Satu momen perayaan: confetti saat pertama kali membuka dashboard dengan status Diterima. */
  useEffect(() => {
    if (reg.status !== 'Diterima') return;
    const key = `ppdb-celebrated-${reg.registrationNo}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      /* abaikan */
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.35 }, colors: ['#009639', '#f5b82e', '#ffffff', '#0b3d20'] });
  }, [reg.status, reg.registrationNo]);

  const current = SECTIONS.find((x) => x.id === section)!;
  const printBtn = (
    <div className="flex justify-end">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-forest-800"
      >
        <Printer className="h-4 w-4" /> Cetak bukti pendaftaran
      </button>
    </div>
  );

  return (
    <>
      <div className="flex w-full items-start gap-6 px-4 py-6 print:hidden sm:px-6 lg:px-8">
        <Sidebar reg={reg} active={section} docsDone={docsDone} open={menuOpen} onClose={() => setMenuOpen(false)} onSelect={go} />

        <main className="min-w-0 flex-1 space-y-5">
          <div className="sticky top-[64px] z-30 -mx-4 flex items-center gap-3 border-b border-forest-900/10 bg-cream-50/90 px-4 py-2.5 backdrop-blur sm:-mx-6 sm:px-6 lg:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Buka menu"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-forest-800 px-3 py-2 text-xs font-bold text-white"
            >
              <Menu className="h-4 w-4" /> Menu
            </button>
            <span className="font-heading text-sm font-extrabold text-forest-900">{current.label}</span>
          </div>

          {section === 'dashboard' && (
            <>
              <WelcomeCard reg={reg} year={settings.academicYear} docsDone={docsDone} goto={go} />
              <StatusNotice reg={reg} />
              <MenuTiles reg={reg} docsDone={docsDone} announcementCount={announcements.length} goto={go} />
              <div className="grid gap-5 xl:grid-cols-3">
                <div className="xl:col-span-2">
                  <ProgressTracker reg={reg} />
                </div>
                <div className="space-y-5">
                  <NextScheduleCard item={upcoming} />
                  <NextSteps reg={reg} docsDone={docsDone} goto={go} />
                </div>
              </div>
            </>
          )}

          {section === 'siswa' && <StudentPanel reg={reg} />}
          {section === 'ortu' && <ParentPanel reg={reg} onUpdated={onUpdated} notify={notify} />}
          {section === 'berkas' && <DocumentsPanel reg={reg} onUpdated={onUpdated} notify={notify} />}

          {section === 'hasil' && (
            <>
              <HeroCard
                reg={reg}
                year={settings.academicYear}
                docsDone={docsDone}
                refreshing={refreshing}
                updatedAt={updatedAt}
                onRefresh={() => void refresh(true)}
              />
              <StatusNotice reg={reg} />
              <ProgressTracker reg={reg} />
              {reg.status === 'Diterima' && <ReregisterChecklist registrationNo={reg.registrationNo} />}
              {printBtn}
            </>
          )}

          {section === 'info' && (
            <div className="grid gap-5 lg:grid-cols-2">
              <ScheduleList schedule={schedule} open={open} />
              <AnnouncementList items={announcements} />
            </div>
          )}

          {section === 'profil' && <SchoolProfile contact={content.contact} />}
          {section === 'statistik' && <StatsPanel settings={settings} />}
          {section === 'regulasi' && <RegulationPanel settings={settings} />}
          {section === 'helpdesk' && <HelpPanels reg={reg} contact={content.contact} />}
          {section === 'akun' && <AccountPanel reg={reg} goto={go} onLogout={onLogout} />}
        </main>
      </div>

      <PrintProof reg={reg} year={settings.academicYear} address={content.contact.address} />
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
    showToast('info', 'Keluar berhasil', 'Sesi dashboard pendaftar telah ditutup.');
  };

  return (
    <div className="min-h-screen bg-cream-50">
      <SubPageHeader wide>
        <a href={hrefFor('/')} className={subNavLink}>
          <ArrowLeft className="h-3.5 w-3.5 text-amber-300" /> <span className="hidden sm:inline">Beranda</span>
        </a>
        {reg && (
          <button
            onClick={logout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/30"
          >
            <LogOut className="h-3.5 w-3.5" /> Keluar
          </button>
        )}
      </SubPageHeader>

      {checking ? (
        <div className="flex justify-center py-32 text-green-600">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : reg ? (
        <Dashboard
          reg={reg}
          onUpdated={setReg}
          onExpired={() => {
            setReg(null);
            showToast('info', 'Sesi berakhir', 'Silakan masuk kembali.');
          }}
          onLogout={logout}
          notify={showToast}
        />
      ) : (
        <LoginForm
          onSuccess={(r) => {
            setReg(r);
            showToast('success', 'Berhasil masuk', `Selamat datang, orang tua/wali ${r.studentName}.`);
          }}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
