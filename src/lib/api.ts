import { ContactMessage, PPDBRegistration, RegistrationStatus } from '../types';

// Relatif terhadap index.html, jadi aman dipasang di htdocs/<folder-apa-saja>.
// Mode dev: /api di-proxy ke Apache (lihat vite.config.ts). Produksi: relatif terhadap <base> halaman.
const API_BASE: string = (import.meta.env.VITE_API_URL as string | undefined) ?? (import.meta.env.DEV ? '/api' : './api');

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/${path}`, { credentials: 'include', ...init });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Pastikan Apache & MySQL (XAMPP) sudah aktif.');
  }
  // Baca sebagai teks dulu supaya kalau bukan JSON kita bisa menampilkan penyebab sebenarnya.
  const raw = await res.text();
  let data: any = null;
  try {
    data = JSON.parse(raw.replace(/^\uFEFF/, ''));
  } catch {
    const file = path.split('?')[0];
    if (res.status === 404) {
      throw new Error(
        `File api/${file} tidak ditemukan di server (404). Salin SEMUA file dari folder public/api (atau dist/api) ke folder api di htdocs, lalu coba lagi.`,
      );
    }
    if (/<b>(Parse error|Fatal error|Warning|Notice)/i.test(raw) || /(Parse error|Fatal error):/i.test(raw)) {
      throw new Error(
        `Ada error PHP di api/${file}. Pastikan semua file api/*.php versi terbaru dan PHP minimal 7.4. Cek log di xampp/apache/logs/error.log.`,
      );
    }
    throw new Error(
      `api/${file} tidak mengembalikan JSON (HTTP ${res.status}). Pastikan Apache aktif dan folder website ada di htdocs. Jika memakai npm run dev, jalankan dengan PHP_SERVER=http://localhost/NAMA_FOLDER (lihat README).`,
    );
  }
  if (!res.ok) throw new Error(data?.error || `Terjadi kesalahan (${res.status}).`);
  return data as T;
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export interface RegisterPayload extends Omit<PPDBRegistration, 'id' | 'registrationNo' | 'documents' | 'status' | 'createdAt' | 'distanceKm'> {}

export const api = {
  async register(payload: RegisterPayload, files: { kk?: File; akta?: File; foto?: File }) {
    const fd = new FormData();
    Object.entries(payload).forEach(([k, v]) => fd.append(k, String(v ?? '')));
    (['kk', 'akta', 'foto'] as const).forEach((k) => {
      const f = files[k];
      if (f) fd.append(k, f);
    });
    const r = await request<{ registration: PPDBRegistration }>('register.php', { method: 'POST', body: fd });
    return r.registration;
  },

  async checkStatus(q: string) {
    const r = await request<{ registration: PPDBRegistration | null }>(`status.php?q=${encodeURIComponent(q)}`);
    return r.registration;
  },

  session: () => request<{ loggedIn: boolean; name: string | null }>('auth.php'),
  login: (username: string, password: string) =>
    request<{ loggedIn: boolean; name: string }>('auth.php', json('POST', { action: 'login', username, password })),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>('auth.php', json('POST', { action: 'change_password', currentPassword, newPassword })),
  logout: () => request<{ ok: boolean }>('auth.php', json('POST', { action: 'logout' })),

  async listRegistrations() {
    const r = await request<{ registrations: PPDBRegistration[] }>('registrations.php');
    return r.registrations;
  },
  async addRegistration(reg: Partial<PPDBRegistration>) {
    const r = await request<{ registration: PPDBRegistration }>('registrations.php', json('POST', reg));
    return r.registration;
  },
  async updateStatus(id: string, status: RegistrationStatus, notes?: string) {
    const r = await request<{ registration: PPDBRegistration }>('registrations.php', json('PATCH', { id, status, notes }));
    return r.registration;
  },
  async getContent() {
    const r = await request<{ content: Record<string, any> }>('content.php');
    return r.content;
  },
  saveContent: (key: string, data: unknown) =>
    request<{ ok: boolean }>('content.php', json('POST', { key, data })),
  async uploadImage(file: File) {
    const fd = new FormData();
    fd.append('image', file);
    const r = await request<{ url: string }>('upload_image.php', { method: 'POST', body: fd });
    return r.url;
  },

  // ----- Pesan Kontak -----
  sendMessage: (m: { name: string; email: string; phone: string; subject: string; message: string; website?: string }) =>
    request<{ ok: boolean }>('messages.php', json('POST', m)),
  async listMessages() {
    const r = await request<{ messages: ContactMessage[] }>('messages.php');
    return r.messages;
  },
  setMessageRead: (id: string, isRead: boolean) =>
    request<{ ok: boolean }>('messages.php', json('PATCH', { id, isRead })),
  deleteMessage: (id: string) => request<{ ok: boolean }>('messages.php', json('DELETE', { id })),

  // ----- Dashboard Pendaftar (orang tua / calon siswa) -----
  applicantSession: () =>
    request<{ loggedIn: boolean; registration: PPDBRegistration | null }>('applicant.php'),
  async applicantLogin(identifier: string, birthDate: string) {
    const r = await request<{ registration: PPDBRegistration }>('applicant.php', json('POST', { action: 'login', identifier, birthDate }));
    return r.registration;
  },
  applicantLogout: () => request<{ ok: boolean }>('applicant.php', json('POST', { action: 'logout' })),
  async applicantReupload(files: { kk?: File; akta?: File; foto?: File }) {
    const fd = new FormData();
    fd.append('action', 'reupload');
    (['kk', 'akta', 'foto'] as const).forEach((k) => {
      const f = files[k];
      if (f) fd.append(k, f);
    });
    const r = await request<{ registration: PPDBRegistration }>('applicant.php', { method: 'POST', body: fd });
    return r.registration;
  },

  async applicantUpdateContact(parentPhone: string) {
    const r = await request<{ registration: PPDBRegistration }>('applicant.php', json('POST', { action: 'update_contact', parentPhone }));
    return r.registration;
  },

  applicantStats: () =>
    request<{ total: number; byStatus: Record<string, number>; byPath: Record<string, number>; byGender: Record<string, number> }>(
      'applicant.php?stats=1',
    ),

  deleteRegistration: (id: string) => request<{ ok: boolean }>('registrations.php', json('DELETE', { id })),
};
