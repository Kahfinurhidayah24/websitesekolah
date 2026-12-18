import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface SectionHeadingProps {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description?: ReactNode;
  /** Rata tengah (bawaan) atau rata kiri. */
  align?: 'center' | 'left';
  /** Warna aksen eyebrow. */
  tone?: 'green' | 'gold';
  /** Konten tambahan di bawah deskripsi (mis. tab / filter). */
  children?: ReactNode;
  className?: string;
}

/** Judul section yang seragam di seluruh halaman: eyebrow + judul + deskripsi. */
export function SectionHeading({
  icon: Icon,
  eyebrow,
  title,
  description,
  align = 'center',
  tone = 'green',
  children,
  className = '',
}: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div
      data-reveal
      className={`mb-12 max-w-3xl ${centered ? 'mx-auto text-center' : ''} ${className}`}
    >
      <span className={`eyebrow ${tone === 'gold' ? 'eyebrow-gold' : ''}`}>
        <Icon className="h-3.5 w-3.5" />
        {eyebrow}
      </span>
      <h2 className="section-title mt-4">{title}</h2>
      <span className={`title-rule ${centered ? 'mx-auto' : ''}`} aria-hidden="true" />
      {description && <p className="section-desc mt-4">{description}</p>}
      {children}
    </div>
  );
}
