import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Alamat Apache (XAMPP) tempat folder "api" berada saat mode dev (npm run dev).
// Contoh bila backend dijalankan langsung dari folder proyek:
//   $env:PHP_SERVER="http://localhost/website-sdn04/backend"; npm run dev
// Atau bila mengarah ke hasil build/deploy di htdocs/sdn04:
//   $env:PHP_SERVER="http://localhost/sdn04"; npm run dev
const PHP_SERVER = process.env.PHP_SERVER ?? 'http://localhost';

const ROOT_DIR = dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = resolve(ROOT_DIR, 'frontend');
const BACKEND_DIR = resolve(ROOT_DIR, 'backend');
const DIST_DIR = resolve(ROOT_DIR, 'dist');

/** Salin isi direktori secara rekursif; pertahankan berkas unggahan user yang sudah ada di dist/api/uploads. */
function copyDirSync(src: string, dest: string, preserveExisting = false) {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath, preserveExisting || entry.name === 'uploads');
    } else if (!preserveExisting || !existsSync(destPath)) {
      copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Plugin build produksi untuk XAMPP/Apache:
 * 1. Membersihkan aset bundle lama di dist/ tanpa menghapus dist/api/uploads/.
 * 2. Membuat folder halaman penuh (dist/pendaftaran, dist/dashboard, dist/admin)
 *    dengan <base href="../"> agar dapat diakses tanpa aturan rewrite tambahan.
 * 3. Menyalin backend/api dan backend/database/database.sql ke dalam dist/.
 */
function xamppPackagePlugin(): Plugin {
  return {
    name: 'sdn04-xampp-package',
    apply: 'build',
    buildStart() {
      for (const target of ['assets', 'pendaftaran', 'dashboard', 'admin', 'index.html', 'database.sql', 'favicon.png', 'logo.png']) {
        rmSync(join(DIST_DIR, target), { recursive: true, force: true });
      }
    },
    closeBundle() {
      const html = readFileSync(join(DIST_DIR, 'index.html'), 'utf-8');
      const withBase = html.replace('<head>', '<head>\n    <base href="../" />');
      for (const dir of ['pendaftaran', 'dashboard', 'admin']) {
        mkdirSync(join(DIST_DIR, dir), { recursive: true });
        writeFileSync(join(DIST_DIR, dir, 'index.html'), withBase);
      }

      copyDirSync(join(BACKEND_DIR, 'api'), join(DIST_DIR, 'api'));
      const sqlSrc = join(BACKEND_DIR, 'database', 'database.sql');
      if (existsSync(sqlSrc)) {
        copyFileSync(sqlSrc, join(DIST_DIR, 'database.sql'));
      }
    },
  };
}

export default defineConfig({
  root: FRONTEND_DIR,
  publicDir: resolve(FRONTEND_DIR, 'public'),
  base: './',
  plugins: [react(), tailwindcss(), xamppPackagePlugin()],
  build: {
    outDir: DIST_DIR,
    emptyOutDir: false,
  },
  server: {
    port: 3000,
    proxy: {
      // Semua request /api dari port 3000 diteruskan ke Apache
      '/api': {
        target: PHP_SERVER,
        changeOrigin: true,
      },
    },
  },
});
