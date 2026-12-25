import { BRAND } from '../data/razethData';
import type { Translations } from '../data/translations';
import { RazethMark } from './RazethMark';

interface FooterProps {
  t: Translations['footer'];
  navT: Translations['nav'];
}

export function Footer({ t, navT }: FooterProps) {
  return (
    <footer className="w-full border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
          <a
            href="#home"
            aria-label="RAZETH Home"
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl neu-surface-sm text-[var(--ink-primary)] whitespace-nowrap self-start"
          >
            <RazethMark size={22} />
            <span className="font-display text-sm font-bold tracking-[0.26em]">
              RΛZΞTH
            </span>
          </a>
          <span className="hidden sm:inline text-[var(--border-strong)]" aria-hidden="true">
            ·
          </span>
          <span className="text-xs text-[var(--ink-muted)]">{BRAND.slogan}</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[var(--ink-muted)]">
          <a href="#about" className="hover:text-[var(--ink-primary)] transition-colors">
            {navT.about}
          </a>
          <a href="#expertise" className="hover:text-[var(--ink-primary)] transition-colors">
            {navT.expertise}
          </a>
          <a href="#projects" className="hover:text-[var(--ink-primary)] transition-colors">
            {navT.projects}
          </a>
          <a href="#lab" className="hover:text-[var(--ink-primary)] transition-colors">
            {navT.lab}
          </a>
          <a href="#playground" className="hover:text-[var(--ink-primary)] transition-colors">
            {navT.playground}
          </a>
          <a
            href={BRAND.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--ink-primary)] transition-colors"
          >
            {t.github}
          </a>
          <span className="font-mono text-[11px] tabular-nums">{t.copyright}</span>
        </div>
      </div>
    </footer>
  );
}
