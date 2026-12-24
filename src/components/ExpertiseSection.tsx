import { EXPERTISE_DOMAINS } from '../data/razethData';
import type { Translations } from '../data/translations';

interface ExpertiseSectionProps {
  t: Translations['expertise'];
}

export function ExpertiseSection({ t }: ExpertiseSectionProps) {
  return (
    <section
      id="expertise"
      className="w-full py-24 lg:py-28 border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent-main)]">
              {t.eyebrow}
            </p>
            <h2 className="font-display text-3xl lg:text-[42px] font-bold leading-[1.1] text-[var(--ink-primary)]">
              {t.headline}
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm lg:text-[15px] leading-relaxed text-[var(--ink-muted)] lg:text-right max-w-[46ch] lg:ml-auto">
            {t.subcopy}
          </p>
        </div>

        {/* Sculpted 2x3 neumorphic expertise modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {EXPERTISE_DOMAINS.map((domain) => (
            <article
              key={domain.index}
              className="rounded-3xl neu-card p-8 flex flex-col justify-between gap-7"
            >
              <div className="space-y-4">
                <span className="w-10 h-10 rounded-xl neu-inset-sm inline-flex items-center justify-center font-mono text-xs font-medium text-[var(--accent-main)] tabular-nums">
                  {domain.index}
                </span>
                <h3 className="font-display text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
                  {domain.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {domain.focus}
                </p>
              </div>

              <p className="font-mono text-[12px] leading-relaxed text-[var(--ink-muted)] pt-4 border-t border-[var(--border-hairline)]">
                {domain.capabilities.join(' · ')}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
