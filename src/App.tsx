import React from 'react';
import { currentRoute } from './lib/router';
import LandingPage from './pages/LandingPage';
import RegistrationPage from './pages/RegistrationPage';
import AdminPage from './pages/AdminPage';
import ApplicantDashboardPage from './pages/ApplicantDashboardPage';

/**
 * Setiap rute adalah halaman penuh:
 *   /            -> Landing Page
 *   /pendaftaran -> Formulir Pendaftaran PPDB Online
 *   /dashboard   -> Dashboard Pendaftar PPDB (login orang tua / calon siswa)
 *   /admin       -> Panel Admin
 */
export default function App() {
  const route = currentRoute();
  if (route === 'pendaftaran') return <RegistrationPage />;
  if (route === 'dashboard') return <ApplicantDashboardPage />;
  if (route === 'admin') return <AdminPage />;
  return <LandingPage />;
}
