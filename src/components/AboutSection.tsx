import { PHILOSOPHY_PRINCIPLES, WORKING_TRAITS } from '../data/razethData';
import type { Translations } from '../data/translations';

interface AboutSectionProps {
  t: Translations['about'];
}

export function AboutSection({ t }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="w-full py-24 lg:py-28 border-b border-[var(--border-hairline)] bg-[var(--surface-base)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Editorial About spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent-main)]">
              {t.eyebrow}
            </p>
            <h2 className="font-display text-3xl lg:text-[40px] font-bold leading-[1.12] text-[var(--ink-primary)]">
              {t.headline}
            </h2>
          </div>

          <div className="lg:col-span-7 p-7 sm:p-9 rounded-3xl neu-surface space-y-5 text-[15.5px] leading-[1.72] text-[var(--ink-secondary)]">
            <p>{t.p1}</p>
            <p>{t.p2}</p>
            <p className="text-[var(--ink-muted)] text-[14.5px] pt-2 border-t border-[var(--border-hairline)]">
              {t.p3}
            </p>
          </div>
        </div>

        {/* Sculpted working traits grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {WORKING_TRAITS.map((trait) => (
            <div key={trait.name} className="p-6 rounded-2xl neu-card space-y-2">
              <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                {trait.name}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {trait.description}
              </p>
            </div>
          ))}
        </div>

        {/* Engineering Philosophy ledger */}
        <div className="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
            <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent-main)]">
              {t.philosophyEyebrow}
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-bold leading-[1.12] text-[var(--ink-primary)]">
              {t.philosophyHeadline}
            </h2>
            <p className="text-sm lg:text-[15px] leading-relaxed text-[var(--ink-muted)] max-w-[42ch]">
              {t.philosophySub}
            </p>

            {/* Minimal geometric architectural diagram in a recessed well */}
            <div className="inline-flex items-center justify-center p-6 rounded-3xl neu-inset w-full max-w-[320px]">
              <svg
                viewBox="0 0 280 120"
                className="w-full text-[var(--border-strong)]"
                fill="none"
                aria-hidden="true"
              >
                <line x1="0" y1="60" x2="280" y2="60" stroke="currentColor" strokeWidth="1" />
                <circle cx="60" cy="60" r="28" stroke="currentColor" strokeWidth="1" />
                <circle cx="140" cy="60" r="44" stroke="var(--accent-main)" strokeWidth="1.25" />
                <circle cx="220" cy="60" r="28" stroke="currentColor" strokeWidth="1" />
                <rect x="137" y="57" width="6" height="6" fill="var(--accent-main)" />
                <line x1="140" y1="6" x2="140" y2="114" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 5" />
              </svg>
            </div>
          </div>

          <ol className="lg:col-span-7 p-4 sm:p-7 rounded-3xl neu-surface divide-y divide-[var(--border-hairline)]">
            {PHILOSOPHY_PRINCIPLES.map((principle) => (
              <li
                key={principle.index}
                className="py-5 px-2 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-center"
              >
                <span className="sm:col-span-1 w-9 h-9 rounded-xl neu-inset-sm inline-flex items-center justify-center font-mono text-[11px] font-medium text-[var(--accent-main)] tabular-nums">
                  {principle.index}
                </span>
                <h3 className="sm:col-span-5 font-display text-[15px] font-semibold text-[var(--ink-primary)]">
                  {principle.title}
                </h3>
                <p className="sm:col-span-6 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {principle.summary}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
