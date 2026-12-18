/**
 * Efek riak (ripple) saat tombol utama ditekan.
 * Dipasang sekali secara global lewat event delegation, tanpa mengubah komponen satu per satu.
 */
const RIPPLE_TARGETS = [
  '.btn-gold',
  '.btn-ghost',
  'button[class*="bg-gradient"]',
  'a[class*="bg-gradient"]',
  'button[class*="bg-green-6"]',
  'button[class*="bg-green-7"]',
  'button[class*="bg-emerald-"]',
  'button[class*="bg-amber-4"]',
  'button[class*="bg-rose-6"]',
  'button[class*="bg-forest-"]',
  'button[class*="bg-brand"]',
  'button[class*="bg-white/"]',
  'button[class*="bg-slate-100"]',
  'button[class*="bg-green-50"]',
  'button[class*="bg-green-100"]',
].join(',');

export function initRipple() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return;
      const target = (e.target as Element | null)?.closest<HTMLElement>(RIPPLE_TARGETS);
      if (!target || (target as HTMLButtonElement).disabled) return;

      if (getComputedStyle(target).position === 'static') target.style.position = 'relative';
      target.style.overflow = 'hidden';

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const wave = document.createElement('span');
      wave.className = 'ripple-wave';
      wave.style.width = wave.style.height = `${size}px`;
      wave.style.left = `${e.clientX - rect.left - size / 2}px`;
      wave.style.top = `${e.clientY - rect.top - size / 2}px`;
      target.appendChild(wave);
      wave.addEventListener('animationend', () => wave.remove(), { once: true });
    },
    { passive: true },
  );
}
