import { useState, type CSSProperties } from 'react';

type DriveMode = 'razeth' | 'gn' | 'transam';

interface DrivePalette {
  label: string;
  core: string;
  coreBright: string;
  glow: string;
  ring: string;
  spinOuter: string;
  spinInner: string;
  pulseDur: string;
}

const DRIVE_MODES_DARK: Record<DriveMode, DrivePalette> = {
  razeth: {
    label: 'RAZETH',
    core: '#dc143c',
    coreBright: '#ff8da3',
    glow: 'rgba(220, 20, 60, 0.72)',
    ring: '#e01a42',
    spinOuter: '14s',
    spinInner: '8.5s',
    pulseDur: '2.8s',
  },
  gn: {
    label: 'GN',
    core: '#10e8b8',
    coreBright: '#c9fff2',
    glow: 'rgba(16, 232, 184, 0.68)',
    ring: '#22f3c4',
    spinOuter: '11s',
    spinInner: '6.5s',
    pulseDur: '2.4s',
  },
  transam: {
    label: 'TRANS-AM',
    core: '#ff1f4c',
    coreBright: '#ffe1e7',
    glow: 'rgba(255, 31, 76, 0.92)',
    ring: '#ff476e',
    spinOuter: '4.2s',
    spinInner: '2.4s',
    pulseDur: '1.15s',
  },
};

const DRIVE_MODES_LIGHT: Record<DriveMode, DrivePalette> = {
  razeth: {
    label: 'RAZETH',
    core: '#b81032',
    coreBright: '#ff90a6',
    glow: 'rgba(184, 16, 50, 0.55)',
    ring: '#a80e2d',
    spinOuter: '14s',
    spinInner: '8.5s',
    pulseDur: '2.8s',
  },
  gn: {
    label: 'GN',
    core: '#099e82',
    coreBright: '#96f7e2',
    glow: 'rgba(9, 158, 130, 0.52)',
    ring: '#0b8770',
    spinOuter: '11s',
    spinInner: '6.5s',
    pulseDur: '2.4s',
  },
  transam: {
    label: 'TRANS-AM',
    core: '#d90f38',
    coreBright: '#ffd6df',
    glow: 'rgba(217, 15, 56, 0.72)',
    ring: '#c81236',
    spinOuter: '4.2s',
    spinInner: '2.4s',
    pulseDur: '1.15s',
  },
};

const MODE_ORDER: DriveMode[] = ['razeth', 'gn', 'transam'];

interface ParticleSpec {
  id: number;
  angleDeg: number;
  radius: number;
  distance: number;
  delay: number;
  duration: number;
}

const GN_PARTICLES: ParticleSpec[] = Array.from({ length: 16 }, (_, i) => {
  const angleDeg = (i * 22.5 + (i % 3) * 7) % 360;
  const dist = 58 + (i % 4) * 14;
  return {
    id: i,
    angleDeg,
    radius: 1.4 + (i % 3) * 0.75,
    distance: dist,
    delay: Number(((i * 0.27) % 2.6).toFixed(2)),
    duration: Number((1.9 + (i % 5) * 0.35).toFixed(2)),
  };
});

interface GNDriveProps {
  isDark: boolean;
}

export function GNDrive({ isDark }: GNDriveProps) {
  const [mode, setMode] = useState<DriveMode>('razeth');
  const [pulseKey, setPulseKey] = useState(0);

  const palette = (isDark ? DRIVE_MODES_DARK : DRIVE_MODES_LIGHT)[mode];

  const handleCycle = () => {
    const nextIdx = (MODE_ORDER.indexOf(mode) + 1) % MODE_ORDER.length;
    setMode(MODE_ORDER[nextIdx]);
    setPulseKey((k) => k + 1);
  };

  const handleSelectMode = (nextMode: DriveMode) => {
    setMode(nextMode);
    setPulseKey((k) => k + 1);
  };

  const driveVars = {
    '--gn-core': palette.core,
    '--gn-bright': palette.coreBright,
    '--gn-glow': palette.glow,
    '--gn-ring': palette.ring,
    '--gn-spin-outer': palette.spinOuter,
    '--gn-spin-inner': palette.spinInner,
    '--gn-pulse-dur': palette.pulseDur,
  } as CSSProperties;

  return (
    <div
      style={driveVars}
      className="w-full max-w-[320px] rounded-3xl neu-inset p-5 space-y-4 select-none"
    >
      {/* Interactive GN Drive core aperture */}
      <button
        type="button"
        onClick={handleCycle}
        aria-label={`Activated GN-001R Drive (${palette.label} mode). Click to cycle mode.`}
        className="group relative w-full aspect-[4/3] rounded-2xl overflow-hidden flex items-center justify-center cursor-pointer transition-transform duration-200 active:scale-[0.985]"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--gn-core) 20%, #0d0f14) 0%, #101218 68%)'
            : 'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--gn-core) 14%, #eef1f6) 0%, #dce1ea 74%)',
        }}
      >
        {/* Expanding activation shockwave triggered on click / mode switch */}
        {pulseKey > 0 && (
          <span
            key={pulseKey}
            className="gn-shockwave"
            aria-hidden="true"
          />
        )}

        <svg
          viewBox="0 0 240 200"
          className="w-full h-full max-w-[260px]"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="gn-core-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={palette.coreBright} stopOpacity="1" />
              <stop offset="38%" stopColor={palette.core} stopOpacity="0.92" />
              <stop offset="72%" stopColor={palette.core} stopOpacity="0.28" />
              <stop offset="100%" stopColor={palette.core} stopOpacity="0" />
            </radialGradient>
            <filter id="gn-glow-filter" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizontal structural rail */}
          <line
            x1="12"
            y1="100"
            x2="228"
            y2="100"
            stroke="var(--border-strong)"
            strokeWidth="0.9"
            strokeDasharray="3 5"
          />
          <line
            x1="120"
            y1="12"
            x2="120"
            y2="188"
            stroke="var(--border-strong)"
            strokeWidth="0.9"
            strokeDasharray="3 5"
          />

          {/* Ambient glowing energy bloom behind core */}
          <circle
            cx="120"
            cy="100"
            r="68"
            fill="url(#gn-core-grad)"
            className="gn-core-bloom"
          />

          {/* Outer stationary armor housing with 6 precision clamps */}
          <g>
            <circle
              cx="120"
              cy="100"
              r="76"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
              opacity="0.7"
            />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 120 100)`}>
                <rect
                  x="116.5"
                  y="19"
                  width="7"
                  height="11"
                  rx="1.5"
                  fill={isDark ? '#2a2e38' : '#b7beca'}
                  stroke="var(--border-strong)"
                  strokeWidth="0.8"
                />
                <circle cx="120" cy="24.5" r="1.2" fill={palette.ring} />
              </g>
            ))}
          </g>

          {/* Outer counter-rotating segmented collar (6-fold symmetric: 2π*61 / 6 = 63.879) */}
          <g className="gn-spin-cw" style={{ transformOrigin: '120px 100px' }}>
            <circle
              cx="120"
              cy="100"
              r="61"
              stroke={palette.ring}
              strokeWidth="2.4"
              strokeDasharray="31.94 12 7.94 12"
              strokeLinecap="round"
              filter="url(#gn-glow-filter)"
            />
            <circle
              cx="120"
              cy="100"
              r="54"
              stroke="var(--ink-muted)"
              strokeWidth="0.9"
              strokeDasharray="3 11.137"
              opacity="0.7"
            />
          </g>

          {/* Inner rotating turbine aperture blades (8-fold symmetric: 2π*43 / 8 = 33.7721) */}
          <g className="gn-spin-ccw" style={{ transformOrigin: '120px 100px' }}>
            <circle
              cx="120"
              cy="100"
              r="43"
              stroke={palette.coreBright}
              strokeWidth="1.8"
              strokeDasharray="20 13.7721"
              strokeDashoffset="10"
              opacity="0.9"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="120"
                y1="57"
                x2="120"
                y2="68"
                stroke={palette.ring}
                strokeWidth="2"
                strokeLinecap="round"
                transform={`rotate(${deg} 120 100)`}
              />
            ))}
          </g>

          {/* Emitting GN particle motes drifting outward */}
          {GN_PARTICLES.map((p) => {
            const rad = (p.angleDeg * Math.PI) / 180;
            const dx = Math.cos(rad) * p.distance;
            const dy = Math.sin(rad) * p.distance;
            const pStyle = {
              '--gn-dx': `${dx.toFixed(1)}px`,
              '--gn-dy': `${dy.toFixed(1)}px`,
              '--gn-p-dur': `${mode === 'transam' ? (p.duration * 0.55).toFixed(2) : p.duration}s`,
              '--gn-p-delay': `-${p.delay}s`,
            } as CSSProperties;
            return (
              <circle
                key={p.id}
                cx="120"
                cy="100"
                r={p.radius}
                fill={palette.coreBright}
                className="gn-particle"
                style={pStyle}
              />
            );
          })}

          {/* Central GN Drive glowing cone & energy core */}
          <circle
            cx="120"
            cy="100"
            r="27"
            fill={isDark ? '#12151c' : '#dce1ea'}
            stroke={palette.ring}
            strokeWidth="2"
          />
          <circle
            cx="120"
            cy="100"
            r="19"
            fill="url(#gn-core-grad)"
            className="gn-core-pulse"
            filter="url(#gn-glow-filter)"
          />
          <circle
            cx="120"
            cy="100"
            r="8.5"
            fill={palette.coreBright}
            className="gn-core-pulse"
          />
        </svg>
      </button>

      {/* Clean minimal header + mode switch */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between font-mono text-[10.5px] tracking-[0.14em]">
          <span className="text-[var(--ink-muted)]">GN-001R DRIVE</span>
          <span
            className="inline-flex items-center gap-1.5 font-medium"
            style={{ color: palette.ring }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{
                backgroundColor: palette.core,
                boxShadow: `0 0 8px ${palette.glow}`,
              }}
              aria-hidden="true"
            />
            {palette.label}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {MODE_ORDER.map((m) => {
            const active = mode === m;
            const p = (isDark ? DRIVE_MODES_DARK : DRIVE_MODES_LIGHT)[m];
            return (
              <button
                key={m}
                type="button"
                onClick={() => handleSelectMode(m)}
                aria-pressed={active}
                className={`min-h-[30px] rounded-xl text-[10px] font-mono tracking-[0.08em] transition-all duration-150 cursor-pointer ${
                  active
                    ? 'neu-surface-sm font-semibold'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
                style={active ? { color: p.ring } : undefined}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
