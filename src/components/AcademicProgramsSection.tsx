import React from 'react';
import { BookOpenCheck, CheckCircle2 } from 'lucide-react';
import { SectionHeading } from './SectionHeading';
import { useContent } from '../lib/content';

export const AcademicProgramsSection: React.FC = () => {
  const { content } = useContent();
  const programs = content.programs;
  if (programs.length === 0) return null;
  return (
    <section id="program-akademik" className="section section-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading icon={BookOpenCheck} eyebrow="Akademik" title="Program Akademik" description="Kurikulum dan program pembelajaran yang menumbuhkan kompetensi, karakter, dan kecintaan belajar." />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {programs.map((p) => (
            <article key={p.id} className="card card-hover p-7">
              {p.level && <span className="text-[11px] font-bold uppercase tracking-wide text-amber-600">{p.level}</span>}
              <h3 className="mt-1 font-heading text-lg font-extrabold text-slate-900 leading-snug">{p.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{p.desc}</p>
              {p.highlights.filter((h) => h.trim()).length > 0 && (
                <ul className="mt-4 space-y-1.5">
                  {p.highlights.filter((h) => h.trim()).map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" /> <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
