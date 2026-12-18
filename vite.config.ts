import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, type Plugin} from 'vite';
import {cpSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

/**
 * Alamat Apache (XAMPP) tempat folder "api" berada saat mode dev (npm run dev).
 * Dibaca otomatis dari lokasi proyek: bila proyek ada di C:\xampp\htdocs\sdn04,
 * alamatnya menjadi http://localhost/sdn04. Bisa ditimpa lewat env PHP_SERVER.
 */
function detectPhpServer(): string {
  if (process.env.PHP_SERVER) return process.env.PHP_SERVER;
  const match = process.cwd().replace(/\\/g, '/').match(/\/htdocs\/(.+)$/i);
  return match ? `http://localhost/${match[1]}` : 'http://localhost';
}
const PHP_SERVER = detectPhpServer();

/**
 * Mode dev: bila folder "api" belum ada di root proyek, salin otomatis dari public/api
 * supaya Apache (XAMPP) bisa menjalankan PHP-nya. Folder yang sudah ada tidak ditimpa.
 */
function syncApi(): Plugin {
  return {
    name: 'sdn04-sync-api',
    apply: 'serve',
    configureServer() {
      const target = join(process.cwd(), 'api');
      const source = join(process.cwd(), 'public', 'api');
      if (!existsSync(target) && existsSync(source)) {
        cpSync(source, target, {recursive: true});
        console.log('[sdn04] Folder api disalin otomatis dari public/api ke api/');
      }
    },
  };
}

/**
 * Halaman /pendaftaran, /dashboard, dan /admin dibuat sebagai folder sungguhan
 * di hasil build (dist/pendaftaran, dist/dashboard, dist/admin), sehingga alamat
 * tersebut langsung bisa dibuka di Apache/XAMPP tanpa aturan rewrite.
 * <base href="../"> memastikan aset (JS/CSS/api) tetap terbaca dari folder utama.
 */
function subPages(): Plugin {
  return {
    name: 'sdn04-subpages',
    apply: 'build',
    closeBundle() {
      const out = join(process.cwd(), 'dist');
      const html = readFileSync(join(out, 'index.html'), 'utf-8');
      const withBase = html.replace('<head>', '<head>\n    <base href="../" />');
      for (const dir of ['pendaftaran', 'dashboard', 'admin']) {
        mkdirSync(join(out, dir), {recursive: true});
        writeFileSync(join(out, dir, 'index.html'), withBase);
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), subPages(), syncApi()],
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      // Semua request /api dari port 3000 diteruskan ke Apache
      '/api': {
        target: PHP_SERVER,
        changeOrigin: true,
      },
    },
  },
});
