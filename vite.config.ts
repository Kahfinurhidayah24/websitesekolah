import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, type Plugin} from 'vite';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

// Alamat Apache (XAMPP) tempat folder "api" berada saat mode dev (npm run dev).
// Karena API ada di C:\xampp\htdocs\api, alamatnya cukup http://localhost
// Bisa ditimpa lewat environment variable PHP_SERVER bila perlu.
const PHP_SERVER = process.env.PHP_SERVER ?? 'http://localhost';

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
  plugins: [react(), tailwindcss(), subPages()],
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