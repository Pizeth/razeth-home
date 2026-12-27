import { useEffect, useMemo, useRef, useState } from 'react';
import { RazethMark } from './RazethMark';
import { RazethWordmark } from './RazethWordmark';
import { GNDriveBlueprint } from './GNDriveBlueprint';
import { GundamShowcase } from './GundamShowcase';

import type { Translations } from '../data/translations';
import type { LabTabId } from './Navbar';

type LabTab = LabTabId;

interface ParsedDuration {
  ok: boolean;
  error?: string;
  totalMs: number;
  parts: { days: number; hours: number; minutes: number; seconds: number };
  formattedLong: string;
  formattedCompact: string;
}

const UNIT_MS: Record<string, number> = {
  d: 86_400_000,
  day: 86_400_000,
  days: 86_400_000,
  h: 3_600_000,
  hr: 3_600_000,
  hrs: 3_600_000,
  hour: 3_600_000,
  hours: 3_600_000,
  m: 60_000,
  min: 60_000,
  mins: 60_000,
  minute: 60_000,
  minutes: 60_000,
  s: 1_000,
  sec: 1_000,
  secs: 1_000,
  second: 1_000,
  seconds: 1_000,
};

function parseDurationInput(raw: string): ParsedDuration {
  const input = raw.trim().toLowerCase();
  if (!input) {
    return {
      ok: false,
      error: 'Enter a duration such as "2d 4h 30m" or "1.5h 45s".',
      totalMs: 0,
      parts: { days: 0, hours: 0, minutes: 0, seconds: 0 },
      formattedLong: '—',
      formattedCompact: '—',
    };
  }

  const tokenRegex = /(-?\d+(?:\.\d+)?)\s*([a-z]+)/g;
  let match: RegExpExecArray | null;
  let totalMs = 0;
  let consumed = '';
  let count = 0;

  while ((match = tokenRegex.exec(input)) !== null) {
    const val = Number(match[1]);
    const unit = match[2];
    if (Number.isNaN(val) || val < 0) {
      return {
        ok: false,
        error: 'Duration values must be non-negative numbers.',
        totalMs: 0,
        parts: { days: 0, hours: 0, minutes: 0, seconds: 0 },
        formattedLong: '—',
        formattedCompact: '—',
      };
    }
    const factor = UNIT_MS[unit];
    if (!factor) {
      return {
        ok: false,
        error: `Unsupported unit "${unit}". Use d, h, m, or s.`,
        totalMs: 0,
        parts: { days: 0, hours: 0, minutes: 0, seconds: 0 },
        formattedLong: '—',
        formattedCompact: '—',
      };
    }
    totalMs += val * factor;
    consumed += match[0];
    count += 1;
  }

  const strippedInput = input.replace(/[\s,]+/g, '');
  const strippedConsumed = consumed.replace(/[\s,]+/g, '');
  if (count === 0 || strippedInput !== strippedConsumed) {
    return {
      ok: false,
      error: 'Unrecognized token. Combine numbers with d, h, m, or s (e.g. "1d 6h 15m").',
      totalMs: 0,
      parts: { days: 0, hours: 0, minutes: 0, seconds: 0 },
      formattedLong: '—',
      formattedCompact: '—',
    };
  }

  const roundedSec = Math.round(totalMs / 1000);
  const days = Math.floor(roundedSec / 86400);
  const hours = Math.floor((roundedSec % 86400) / 3600);
  const minutes = Math.floor((roundedSec % 3600) / 60);
  const seconds = roundedSec % 60;

  const longSegments: string[] = [];
  if (days) longSegments.push(`${days} ${days === 1 ? 'day' : 'days'}`);
  if (hours) longSegments.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
  if (minutes) longSegments.push(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`);
  if (seconds || longSegments.length === 0) {
    longSegments.push(`${seconds} ${seconds === 1 ? 'second' : 'seconds'}`);
  }

  const compactSegments: string[] = [];
  if (days) compactSegments.push(`${days}d`);
  if (hours) compactSegments.push(`${hours}h`);
  if (minutes) compactSegments.push(`${minutes}m`);
  if (seconds || compactSegments.length === 0) compactSegments.push(`${seconds}s`);

  return {
    ok: true,
    totalMs: Math.round(totalMs),
    parts: { days, hours, minutes, seconds },
    formattedLong: longSegments.join(', '),
    formattedCompact: compactSegments.join(' '),
  };
}

function AtmosphereCanvas({
  solarAngle,
  density,
  crimsonMix,
  isDark,
}: {
  solarAngle: number;
  density: number;
  crimsonMix: number;
  isDark: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 520;
    const h = 340;
    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = isDark ? '#070709' : '#16181f';
    ctx.fillRect(0, 0, w, h);

    // Subtle coordinate crosshair
    ctx.strokeStyle = 'rgba(201, 205, 210, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();

    const cx = w * 0.5;
    const cy = h * 0.52;
    const r = 98;
    const rad = (solarAngle * Math.PI) / 180;
    const lx = Math.cos(rad);
    const ly = Math.sin(rad);

    // Outer atmospheric scattering halo
    const atmoR = r + 24 + density * 28;
    const halo = ctx.createRadialGradient(
      cx + lx * 18,
      cy + ly * 18,
      r * 0.78,
      cx,
      cy,
      atmoR
    );
    const cr = Math.round(184 + crimsonMix * 36);
    const cg = Math.round(16 + (1 - crimsonMix) * 165);
    const cb = Math.round(50 + (1 - crimsonMix) * 160);
    halo.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${(0.52 * density).toFixed(2)})`);
    halo.addColorStop(0.45, `rgba(184, 16, 50, ${(0.34 * crimsonMix * density).toFixed(2)})`);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, atmoR, 0, Math.PI * 2);
    ctx.fill();

    // Planetary body shaded along solar vector
    const bodyGrad = ctx.createRadialGradient(
      cx + lx * r * 0.65,
      cy + ly * r * 0.65,
      r * 0.1,
      cx,
      cy,
      r
    );
    bodyGrad.addColorStop(0, '#cfd4dc');
    bodyGrad.addColorStop(0.32, '#474c58');
    bodyGrad.addColorStop(0.68, '#14151a');
    bodyGrad.addColorStop(1, '#060608');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Terminator crimson refraction rim
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const termGrad = ctx.createLinearGradient(
      cx + lx * r,
      cy + ly * r,
      cx - lx * r,
      cy - ly * r
    );
    termGrad.addColorStop(0, 'rgba(201, 205, 210, 0.08)');
    termGrad.addColorStop(0.48, `rgba(184, 16, 50, ${(0.42 * crimsonMix).toFixed(2)})`);
    termGrad.addColorStop(0.75, 'rgba(5, 5, 6, 0.85)');
    termGrad.addColorStop(1, 'rgba(5, 5, 6, 0.96)');
    ctx.fillStyle = termGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    // Crisp rim outline
    ctx.strokeStyle = `rgba(218, 222, 230, ${(0.18 + density * 0.25).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Solar direction indicator vector
    const vx0 = cx + lx * (r + 18);
    const vy0 = cy + ly * (r + 18);
    const vx1 = cx + lx * (r + 48);
    const vy1 = cy + ly * (r + 48);
    ctx.strokeStyle = '#dc143c';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(vx0, vy0);
    ctx.lineTo(vx1, vy1);
    ctx.stroke();
    ctx.fillStyle = '#dc143c';
    ctx.beginPath();
    ctx.arc(vx1, vy1, 3, 0, Math.PI * 2);
    ctx.fill();
  }, [solarAngle, density, crimsonMix, isDark]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-auto block rounded-2xl neu-inset-sm"
      aria-label="Interactive atmospheric limb scattering visualizer"
    />
  );
}

interface LabSectionProps {
  isDark: boolean;
  t: Translations['lab'];
  activeTab: LabTabId;
  onTabChange: (tab: LabTabId) => void;
}

const DURATION_PRESETS = ['2d 4h 30m', '1.5h 45s', '90m', '3 days, 12 hrs'];

export function LabSection({ isDark, t, activeTab, onTabChange }: LabSectionProps) {
  // Experiment 1: Atmosphere scattering state
  const [solarAngle, setSolarAngle] = useState(-35);
  const [density, setDensity] = useState(0.85);
  const [crimsonMix, setCrimsonMix] = useState(0.68);

  // Experiment 2: Original Razeth brand geometry inspection state
  const [activeAsset, setActiveAsset] = useState<'monogram' | 'wordmark'>('monogram');
  const [showCircle, setShowCircle] = useState(true);
  const [showGuides, setShowGuides] = useState(true);
  const [previewSurface, setPreviewSurface] = useState<'obsidian' | 'platinum'>(() =>
    isDark ? 'obsidian' : 'platinum'
  );

  // Experiment 3: Real TypeScript duration parser state
  const [durationInput, setDurationInput] = useState('2d 4h 30m');
  const [localeFormat, setLocaleFormat] = useState<'compact' | 'long'>('long');

  const parsed = useMemo(() => parseDurationInput(durationInput), [durationInput]);

  return (
    <section
      id="lab"
      className="w-full py-24 lg:py-28 border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent-main)]">
              {t.eyebrow}
            </p>
            <h2 className="font-display text-3xl lg:text-[42px] font-bold leading-[1.1] text-[var(--ink-primary)]">
              {t.headline}
            </h2>
            <p className="text-sm lg:text-[15px] leading-relaxed text-[var(--ink-muted)]">
              {t.subcopy}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select Razeth Lab experiment"
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl neu-inset-sm self-start lg:self-auto"
          >
            {(
              [
                { id: 'atmosphere', label: t.tabs.atmosphere },
                { id: 'geometry', label: t.tabs.geometry },
                { id: 'duration', label: t.tabs.duration },
                { id: 'blueprint', label: t.tabs.blueprint },
                { id: 'gundam', label: t.tabs.gundam },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab.id as LabTab)}
                  className={`min-h-[38px] px-4 py-1.5 text-xs font-medium rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'neu-surface-sm text-[var(--ink-primary)] font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Experiment viewport */}
        <div className="rounded-3xl neu-surface p-6 sm:p-8 lg:p-10">
          {activeTab === 'atmosphere' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7">
                <AtmosphereCanvas
                  solarAngle={solarAngle}
                  density={density}
                  crimsonMix={crimsonMix}
                  isDark={isDark}
                />
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-2">
                  <p className="font-mono text-[11px] text-[var(--accent-main)]">
                    Experiment 01 · Canvas Physics
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                    Terminator Scattering Study
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                    Adjust solar incidence, atmospheric density, and crimson dusk refraction across
                    the planetary limb.
                  </p>
                </div>

                <div className="space-y-5 pt-2 border-t border-[var(--border-hairline)]">
                  <label className="block space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--ink-secondary)]">Solar incidence angle</span>
                      <span className="font-mono text-[var(--ink-primary)] tabular-nums">
                        {solarAngle}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={solarAngle}
                      onChange={(e) => setSolarAngle(Number(e.target.value))}
                      className="w-full accent-[var(--accent-main)] cursor-pointer"
                    />
                  </label>

                  <label className="block space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--ink-secondary)]">Atmospheric density</span>
                      <span className="font-mono text-[var(--ink-primary)] tabular-nums">
                        {density.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={1.2}
                      step={0.05}
                      value={density}
                      onChange={(e) => setDensity(Number(e.target.value))}
                      className="w-full accent-[var(--accent-main)] cursor-pointer"
                    />
                  </label>

                  <label className="block space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--ink-secondary)]">Crimson terminator bias</span>
                      <span className="font-mono text-[var(--ink-primary)] tabular-nums">
                        {Math.round(crimsonMix * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={crimsonMix}
                      onChange={(e) => setCrimsonMix(Number(e.target.value))}
                      className="w-full accent-[var(--accent-main)] cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'geometry' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div
                className={`lg:col-span-7 rounded-2xl flex flex-col items-center justify-center p-8 min-h-[340px] relative transition-[background-color,box-shadow,border-color] duration-200 ${
                  previewSurface === 'obsidian' ? 'neu-preview-obsidian' : 'neu-preview-platinum'
                }`}
              >
                {activeAsset === 'monogram' ? (
                  <div className="relative flex flex-col items-center justify-center gap-4">
                    <div className="relative flex items-center justify-center">
                      {showGuides && (
                        <svg
                          viewBox="0 0 260 260"
                          className="absolute inset-0 w-full h-full pointer-events-none"
                          fill="none"
                          aria-hidden="true"
                        >
                          <line
                            x1="130"
                            y1="0"
                            x2="130"
                            y2="260"
                            stroke={previewSurface === 'obsidian' ? 'rgba(229,228,226,0.18)' : 'rgba(20,20,23,0.16)'}
                            strokeWidth="1"
                            strokeDasharray="3 5"
                          />
                          <line
                            x1="0"
                            y1="130"
                            x2="260"
                            y2="130"
                            stroke={previewSurface === 'obsidian' ? 'rgba(229,228,226,0.18)' : 'rgba(20,20,23,0.16)'}
                            strokeWidth="1"
                            strokeDasharray="3 5"
                          />
                          <rect
                            x="12"
                            y="12"
                            width="236"
                            height="236"
                            stroke={previewSurface === 'obsidian' ? 'rgba(229,228,226,0.12)' : 'rgba(20,20,23,0.12)'}
                            strokeWidth="1"
                          />
                        </svg>
                      )}
                      <div className={`p-5 ${previewSurface === 'obsidian' ? 'dark' : ''}`}>
                        <RazethMark
                          size={184}
                          showCircle={showCircle}
                          preserveOriginalColors={previewSurface === 'obsidian'}
                          className={
                            previewSurface === 'obsidian'
                              ? ''
                              : '[--logo-platinum:#141417] [--logo-crimson:#B91030]'
                          }
                        />
                      </div>
                    </div>
                    <span
                      className={`font-display text-sm font-bold tracking-[0.36em] pl-[0.36em] ${
                        previewSurface === 'obsidian' ? 'text-[#E5E4E2]' : 'text-[#141417]'
                      }`}
                    >
                      RΛZΞTH
                    </span>
                  </div>
                ) : (
                  <div className="relative flex items-center justify-center w-full py-12 px-4">
                    {showGuides && (
                      <svg
                        viewBox="0 0 420 120"
                        className="absolute inset-0 w-full h-full pointer-events-none"
                        fill="none"
                        aria-hidden="true"
                      >
                        <line
                          x1="0"
                          y1="60"
                          x2="420"
                          y2="60"
                          stroke={previewSurface === 'obsidian' ? 'rgba(229,228,226,0.16)' : 'rgba(20,20,23,0.14)'}
                          strokeWidth="1"
                          strokeDasharray="3 5"
                        />
                        <rect
                          x="16"
                          y="18"
                          width="388"
                          height="84"
                          stroke={previewSurface === 'obsidian' ? 'rgba(229,228,226,0.12)' : 'rgba(20,20,23,0.12)'}
                          strokeWidth="1"
                        />
                      </svg>
                    )}
                    <div
                      className={
                        previewSurface === 'obsidian'
                          ? ''
                          : '[--logo-platinum:#141417] [--logo-crimson:#B91030]'
                      }
                    >
                      <RazethWordmark
                        height={54}
                        preserveOriginalColors={previewSurface === 'obsidian'}
                        className="max-w-full h-auto"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-2">
                  <p className="font-mono text-[11px] text-[var(--accent-main)]">
                    Experiment 02 · Original Brand Assets
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                    Razeth Identity Spec
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                    Inspect each original SVG independently — preserving exact paths, viewBox
                    proportions, and <span className="font-mono text-[var(--ink-primary)]">#B91030</span>{' '}
                    crimson accent.
                  </p>
                </div>

                <div className="space-y-5 pt-3 border-t border-[var(--border-hairline)]">
                  <div className="space-y-2">
                    <span className="block text-xs text-[var(--ink-secondary)]">Active asset</span>
                    <div className="inline-flex items-center gap-1.5 p-1.5 rounded-xl neu-inset-sm">
                      <button
                        type="button"
                        onClick={() => setActiveAsset('monogram')}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          activeAsset === 'monogram'
                            ? 'neu-surface-sm text-[var(--ink-primary)] font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        R-in-A Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveAsset('wordmark')}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          activeAsset === 'wordmark'
                            ? 'neu-surface-sm text-[var(--ink-primary)] font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        RΛZΞTH Wordmark
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs text-[var(--ink-secondary)]">
                      Preview surface
                    </span>
                    <div className="inline-flex items-center gap-1.5 p-1.5 rounded-xl neu-inset-sm">
                      <button
                        type="button"
                        onClick={() => setPreviewSurface('obsidian')}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          previewSurface === 'obsidian'
                            ? 'neu-surface-sm text-[var(--ink-primary)] font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        Obsidian (#0B0B0D)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewSurface('platinum')}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          previewSurface === 'platinum'
                            ? 'neu-surface-sm text-[var(--ink-primary)] font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        Platinum (#E8EBF0)
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {activeAsset === 'monogram' && (
                      <button
                        type="button"
                        onClick={() => setShowCircle((prev) => !prev)}
                        className="min-h-[40px] px-4 py-2 rounded-xl neu-btn text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
                      >
                        {showCircle ? 'Hide outer ring' : 'Show outer ring'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowGuides((prev) => !prev)}
                      className="min-h-[40px] px-4 py-2 rounded-xl neu-btn text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
                    >
                      {showGuides ? 'Hide axis guides' : 'Show axis guides'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'duration' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-2">
                  <p className="font-mono text-[11px] text-[var(--accent-main)]">
                    Experiment 03 · TypeScript Utility
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                    Duration Parser Sandbox
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                    Deterministic parsing of compound and decimal durations with explicit error
                    handling and dual output formatting.
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="duration-input" className="block text-xs font-medium text-[var(--ink-secondary)]">
                    Input expression
                  </label>
                  <input
                    id="duration-input"
                    type="text"
                    value={durationInput}
                    onChange={(e) => setDurationInput(e.target.value)}
                    placeholder="e.g. 2d 4h 30m"
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl font-mono text-sm neu-inset-sm text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-main)]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {DURATION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDurationInput(preset)}
                      className="min-h-[34px] px-3.5 py-1 rounded-xl neu-btn font-mono text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className="inline-flex items-center gap-1.5 p-1.5 rounded-xl neu-inset-sm">
                  <button
                    type="button"
                    onClick={() => setLocaleFormat('long')}
                    className={`min-h-[34px] px-3.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      localeFormat === 'long'
                        ? 'neu-surface-sm text-[var(--ink-primary)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    Verbose format
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocaleFormat('compact')}
                    className={`min-h-[34px] px-3.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      localeFormat === 'compact'
                        ? 'neu-surface-sm text-[var(--ink-primary)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    Compact format
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-2xl neu-inset p-6 sm:p-8 space-y-5">
                {parsed.ok ? (
                  <>
                    <div className="space-y-1 pb-4 border-b border-[var(--border-hairline)]">
                      <p className="font-mono text-[11px] text-[var(--ink-muted)]">Normalized output</p>
                      <p className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                        {localeFormat === 'long' ? parsed.formattedLong : parsed.formattedCompact}
                      </p>
                    </div>

                    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-[var(--border-hairline)]">
                      <div>
                        <dt className="font-mono text-[11px] text-[var(--ink-muted)]">Days</dt>
                        <dd className="font-mono text-lg text-[var(--ink-primary)] tabular-nums mt-0.5">
                          {parsed.parts.days}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] text-[var(--ink-muted)]">Hours</dt>
                        <dd className="font-mono text-lg text-[var(--ink-primary)] tabular-nums mt-0.5">
                          {parsed.parts.hours}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] text-[var(--ink-muted)]">Minutes</dt>
                        <dd className="font-mono text-lg text-[var(--ink-primary)] tabular-nums mt-0.5">
                          {parsed.parts.minutes}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] text-[var(--ink-muted)]">Seconds</dt>
                        <dd className="font-mono text-lg text-[var(--ink-primary)] tabular-nums mt-0.5">
                          {parsed.parts.seconds}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-[var(--ink-muted)]">
                      <span>Milliseconds</span>
                      <span className="text-[var(--ink-primary)] tabular-nums">
                        {parsed.totalMs.toLocaleString()} ms
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="py-6 space-y-2" role="alert">
                    <p className="font-mono text-xs text-[var(--accent-main)]">Parse error</p>
                    <p className="text-sm text-[var(--ink-secondary)]">{parsed.error}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'blueprint' && <GNDriveBlueprint isDark={isDark} />}

          {activeTab === 'gundam' && <GundamShowcase isDark={isDark} />}
        </div>
      </div>
    </section>
  );
}
