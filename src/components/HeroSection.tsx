import { lazy, Suspense } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { BRAND } from '../data/razethData';
import type { Translations } from '../data/translations';
import { OrbitalFallback } from './OrbitalFallback';
import { RazethWordmark } from './RazethWordmark';

const OrbitalScene = lazy(() => import('./OrbitalScene'));

interface HeroSectionProps {
  isDark: boolean;
  t: Translations['hero'];
}

export function HeroSection({ isDark, t }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative w-full min-h-[82svh] flex flex-col justify-between border-b border-[var(--border-hairline)] overflow-hidden"
    >
      {/* Subtle architectural grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 arch-grid opacity-[0.28]"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 lg:pt-16 lg:pb-12 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Typographic anchor */}
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-2xl neu-surface-sm">
              <RazethWordmark height={20} className="block" />
              <span className="font-mono text-xs text-[var(--accent-main)]" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-xs tracking-[0.12em] text-[var(--ink-muted)]">
                {BRAND.domain}
              </span>
            </div>

            <h1
              className="font-display font-bold text-[var(--ink-primary)] leading-[1.06] tracking-[-0.03em]"
              style={{ fontSize: 'clamp(2.4rem, 4.6vw, 4rem)' }}
            >
              {t.headline}
            </h1>

            <p className="text-base lg:text-[17px] leading-relaxed text-[var(--ink-secondary)] max-w-[50ch]">
              {t.subcopy}
            </p>

            <p className="text-sm font-medium text-[var(--ink-muted)]">{t.slogan}</p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-2xl neu-accent-btn text-white text-sm font-medium whitespace-nowrap shrink-0"
              >
                <span>{t.primaryCta}</span>
                <ArrowDownRight className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              </a>

              <a
                href="#about"
                className="inline-flex items-center gap-1.5 min-h-[48px] px-6 py-3 rounded-2xl neu-btn text-sm font-medium text-[var(--ink-primary)] hover:text-[var(--accent-main)] whitespace-nowrap shrink-0"
              >
                <span>{t.secondaryCta}</span>
              </a>
            </div>
          </div>

          {/* Interactive 3D orbital centerpiece inside a recessed neumorphic well */}
          <div className="lg:col-span-6 relative">
            <div className="rounded-[2rem] neu-inset p-4 sm:p-6">
              <div className="w-full h-[340px] sm:h-[420px] lg:h-[460px] relative">
                <Suspense fallback={<OrbitalFallback isDark={isDark} />}>
                  <OrbitalScene isDark={isDark} />
                </Suspense>
              </div>
            </div>
            <p className="text-center font-mono text-[11px] text-[var(--ink-muted)] tracking-wider mt-3.5">
              {t.globeHint}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom sculpted neumorphic coordinate tiles */}
      <div className="relative z-10 w-full py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.pillars.map((pillar, idx) => {
            const isHrd = idx === 3;
            const inner = (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                    {pillar.index} / {pillar.label}
                  </span>
                  {isHrd && (
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-[var(--accent-main)] shrink-0"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                  {pillar.statement}
                </span>
              </div>
            );

            if (isHrd) {
              return (
                <a
                  key={pillar.index}
                  href={BRAND.hrdUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-5 rounded-2xl neu-card block"
                >
                  {inner}
                </a>
              );
            }
            return (
              <div key={pillar.index} className="p-5 rounded-2xl neu-surface-sm">
                {inner}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
