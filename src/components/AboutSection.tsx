import type { CSSProperties } from 'react';
import {
  Compass,
  Crosshair,
  Network,
  PenTool,
  ScanSearch,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { PHILOSOPHY_PRINCIPLES, WORKING_TRAITS } from '../data/razethData';
import type { Translations } from '../data/translations';
import { GNDrive } from './GNDrive';
import razethGundamHeadDark from '../assets/images/razeth_gundam_dark_v4_1798300563646.jpg';
import razethGundamHeadLight from '../assets/images/razeth_gundam_light_v5_1798300565572.jpg';

interface TraitVisualMeta {
  index: string;
  tag: string;
  Icon: LucideIcon;
  colorDark: string;
  colorLight: string;
  seed: number;
}

const TRAIT_VISUALS: Record<string, TraitVisualMeta> = {
  Analytical: {
    index: '01',
    tag: 'Root-cause focus',
    Icon: ScanSearch,
    colorDark: '#d8b44c',
    colorLight: '#9e6f06',
    seed: 11,
  },
  'Architecture-oriented': {
    index: '02',
    tag: 'System boundaries',
    Icon: Network,
    colorDark: '#5b9fe6',
    colorLight: '#1c5ea8',
    seed: 23,
  },
  'Detail-oriented': {
    index: '03',
    tag: 'Precision standards',
    Icon: Crosshair,
    colorDark: '#df5670',
    colorLight: '#b81032',
    seed: 37,
  },
  'Independent thinker': {
    index: '04',
    tag: 'Critical judgment',
    Icon: Compass,
    colorDark: '#a084e8',
    colorLight: '#5f3fb3',
    seed: 53,
  },
  'Quality-conscious': {
    index: '05',
    tag: 'Long-term clarity',
    Icon: ShieldCheck,
    colorDark: '#48c296',
    colorLight: '#137352',
    seed: 67,
  },
  'Creative craftsman': {
    index: '06',
    tag: 'Form & logic',
    Icon: PenTool,
    colorDark: '#e08e55',
    colorLight: '#ab5116',
    seed: 83,
  },
};

interface MosaicCell {
  key: string;
  x: number;
  y: number;
  minOpacity: number;
  maxOpacity: number;
  spreadOpacity: number;
  duration: number;
  delay: number;
  waveDelay: number;
  exitDelay: number;
  hueMix: number;
  isSpread: boolean;
}

function seededRand(seed: number): number {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function buildMosaicCells(seed: number): MosaicCell[] {
  const cols = 34;
  const rows = 22;
  const cellSize = 7;
  const gap = 2;
  const step = cellSize + gap;
  const cells: MosaicCell[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = seededRand(seed * 97 + r * 31 + c * 17);
      const h2 = seededRand(seed * 53 + r * 43 + c * 29);
      const h3 = seededRand(seed * 71 + r * 19 + c * 41);

      const xRatio = c / (cols - 1);
      const yBias = 1 - (r / (rows - 1)) * 0.42;

      // Base resting mosaic stays clustered tightly in the right / upper-right
      const restDensity = c >= 15 ? Math.pow((c - 15) / (cols - 16), 1.45) * yBias : 0;
      const isBase = c >= 15 && h <= restDensity * 0.9 + 0.02;

      // Hover spread wave ripples further leftward across the card
      const spreadDensity = Math.pow(xRatio, 1.05) * (1 - (r / (rows - 1)) * 0.25);
      const isSpread = !isBase && h <= spreadDensity * 0.8 + 0.02;

      if (!isBase && !isSpread) continue;

      const distFromRight = cols - 1 - c;
      const baseStrength = isBase
        ? Math.min(1, Math.max(0.16, restDensity * 1.15))
        : Math.min(0.85, Math.max(0.16, spreadDensity * 0.9));

      cells.push({
        key: `${r}-${c}`,
        x: c * step,
        y: r * step,
        minOpacity: Number((baseStrength * 0.14).toFixed(2)),
        maxOpacity: Number((baseStrength * (0.55 + h2 * 0.4)).toFixed(2)),
        spreadOpacity: Number((baseStrength * (0.48 + h2 * 0.42)).toFixed(2)),
        duration: Number((2.8 + h2 * 3.2).toFixed(2)),
        delay: Number((h3 * 4.5).toFixed(2)),
        waveDelay: Math.round(distFromRight * 16 + h3 * 55),
        exitDelay: Math.round(c * 9 + h2 * 30),
        hueMix: h2,
        isSpread,
      });
    }
  }
  return cells;
}

function PixelMosaic({
  seed,
  color,
}: {
  seed: number;
  color: string;
}) {
  const cells = buildMosaicCells(seed);
  return (
    <svg
      width="306"
      height="198"
      viewBox="0 0 306 198"
      className="pointer-events-none select-none absolute top-0 right-0 opacity-90 dark:opacity-100"
      aria-hidden="true"
    >
      {cells.map((cell) => {
        const style = {
          '--px-min': cell.minOpacity,
          '--px-max': cell.maxOpacity,
          '--px-spread-op': cell.spreadOpacity,
          '--px-dur': `${cell.duration}s`,
          '--px-delay': `-${cell.delay}s`,
          '--px-wave-delay': `${cell.waveDelay}ms`,
          '--px-exit-delay': `${cell.exitDelay}ms`,
        } as CSSProperties;
        return (
          <rect
            key={cell.key}
            x={cell.x}
            y={cell.y}
            width="7"
            height="7"
            rx="1"
            fill={cell.hueMix > 0.72 ? `color-mix(in srgb, ${color} 68%, #ffffff)` : color}
            className={cell.isSpread ? 'trait-pixel-spread' : 'trait-pixel'}
            style={style}
          />
        );
      })}
    </svg>
  );
}

interface AboutSectionProps {
  t: Translations['about'];
  isDark: boolean;
}

export function AboutSection({ t, isDark }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="w-full py-24 lg:py-28 border-b border-[var(--border-hairline)] bg-[var(--surface-base)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Editorial About spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-4">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent-main)]">
                {t.eyebrow}
              </p>
              <h2 className="font-display text-3xl lg:text-[40px] font-bold leading-[1.12] text-[var(--ink-primary)]">
                {t.headline}
              </h2>
            </div>

            {/* Sculpted Razeth GN-001R Gundam head display frame with rotating crimson border */}
            <figure className="group gundam-frame w-full max-w-[260px]">
              <div className="gundam-frame-inner p-3">
                <div className="relative rounded-2xl overflow-hidden bg-[#e8ebf0] dark:bg-[#1a1c22] aspect-square border border-black/5 dark:border-white/5 transition-colors duration-300">
                  <div className="gundam-zoom w-full h-full">
                    <div className="gundam-float relative w-full h-full">
                      <img
                        src={razethGundamHeadLight}
                        alt="Razeth GN-001R mecha head emblem in platinum, obsidian, and crimson"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-out ${
                          isDark ? 'opacity-0 pointer-events-none' : 'opacity-100'
                        }`}
                      />
                      <img
                        src={razethGundamHeadDark}
                        alt="Razeth GN-001R mecha head emblem in obsidian, platinum, and crimson"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-out ${
                          isDark ? 'opacity-100' : 'opacity-0 pointer-events-none'
                        }`}
                      />
                    </div>
                  </div>
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#cfd5df]/35 via-transparent to-transparent dark:from-[#0b0c10]/55"
                    aria-hidden="true"
                  />
                </div>
                <figcaption className="mt-2.5 px-1.5 flex items-center justify-between font-mono text-[10.5px] tracking-[0.14em] text-[var(--ink-muted)]">
                  <span>GN-001R · RΛZΞTH</span>
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--accent-main)] shadow-[0_0_8px_var(--accent-main)]"
                    aria-hidden="true"
                  />
                </figcaption>
              </div>
            </figure>
          </div>

          <div className="lg:col-span-7 p-7 sm:p-9 rounded-3xl neu-surface space-y-5 text-[15.5px] leading-[1.72] text-[var(--ink-secondary)]">
            <p>{t.p1}</p>
            <p>{t.p2}</p>
            <p className="text-[var(--ink-muted)] text-[14.5px] pt-2 border-t border-[var(--border-hairline)]">
              {t.p3}
            </p>
          </div>
        </div>

        {/* Infisical-inspired working traits grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {WORKING_TRAITS.map((trait) => {
            const meta = TRAIT_VISUALS[trait.name] ?? TRAIT_VISUALS.Analytical;
            const accent = isDark ? meta.colorDark : meta.colorLight;
            const Icon = meta.Icon;
            const cardVars = {
              '--trait-border': isDark
                ? `color-mix(in srgb, ${accent} 22%, rgba(255,255,255,0.06))`
                : `color-mix(in srgb, ${accent} 18%, rgba(15,17,21,0.08))`,
              '--trait-border-hover': isDark
                ? `color-mix(in srgb, ${accent} 58%, rgba(255,255,255,0.12))`
                : `color-mix(in srgb, ${accent} 48%, rgba(15,17,21,0.12))`,
              '--trait-wash': isDark
                ? `color-mix(in srgb, ${accent} 16%, transparent)`
                : `color-mix(in srgb, ${accent} 9%, transparent)`,
              '--trait-glow': isDark
                ? `color-mix(in srgb, ${accent} 38%, transparent)`
                : `color-mix(in srgb, ${accent} 22%, transparent)`,
            } as CSSProperties;

            return (
              <div
                key={trait.name}
                style={cardVars}
                className="group trait-card rounded-2xl p-6 flex flex-col justify-between min-h-[192px]"
              >
                <span className="trait-card-glow" aria-hidden="true" />
                <PixelMosaic seed={meta.seed} color={accent} />

                <div className="relative z-10 space-y-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center neu-inset-sm transition-transform duration-200 group-hover:scale-105"
                    style={{ color: accent }}
                  >
                    <Icon className="w-[20px] h-[20px]" strokeWidth={1.85} />
                  </div>

                  <div className="space-y-1.5 max-w-[30ch]">
                    <h3
                      className="font-display text-[17px] font-semibold tracking-tight"
                      style={{ color: accent }}
                    >
                      {trait.name}
                    </h3>
                    <p className="text-[13.5px] leading-relaxed text-[var(--ink-muted)]">
                      {trait.description}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 mt-6 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[var(--ink-muted)]">{meta.tag}</span>
                  <span className="tabular-nums" style={{ color: accent }}>
                    {meta.index}
                  </span>
                </div>
              </div>
            );
          })}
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

            {/* Activated GN-001R Drive reactor core */}
            <GNDrive isDark={isDark} />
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
