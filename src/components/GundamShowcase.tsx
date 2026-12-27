import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import razethGundamDark from '../assets/images/exia_astray_dark_1798357998247.jpg';
import razethGundamLight from '../assets/images/exia_astray_light_1798357998460.jpg';

type SuitMode = 'razeth' | 'gn' | 'transam';
type HangarConfig = 'obsidian' | 'platinum';
type HotspotId = 'head' | 'ribbons' | 'chest' | 'sword' | 'katana' | 'frame';

interface SuitHotspot {
  id: HotspotId;
  code: string;
  name: string;
  lineage: 'HYBRID CORE' | 'EXIA LINEAGE' | 'ASTRAY LINEAGE';
  summary: string;
  spec: string;
  obsidianPos: { x: number; y: number };
  platinumPos: { x: number; y: number };
}

const SUIT_HOTSPOTS: SuitHotspot[] = [
  {
    id: 'head',
    code: '01',
    name: 'GN-001R Sensor Head',
    lineage: 'HYBRID CORE',
    summary:
      'Fuses Astray swept cheek-vent armor with Exia dual-fin blade geometry, crowned by an anodized crimson V-fin centerpiece and backlit Razeth R-in-A crest.',
    spec: 'Dual-Spectrum Cameras · Integrated V-Fin Telemetry',
    obsidianPos: { x: 49, y: 13.5 },
    platinumPos: { x: 49.5, y: 14.5 },
  },
  {
    id: 'ribbons',
    code: '02',
    name: 'GN Ribbon Conduits',
    lineage: 'EXIA LINEAGE',
    summary:
      'Translucent flexible GN particle ribbons routed beneath sharp layered Astray shoulder pauldrons, channeling high-density output straight to arm actuators.',
    spec: 'Flexible Optical Mesh · Direct Shoulder Feed',
    obsidianPos: { x: 73.5, y: 20.5 },
    platinumPos: { x: 76, y: 22 },
  },
  {
    id: 'chest',
    code: '03',
    name: 'Solar Furnace Condenser',
    lineage: 'EXIA LINEAGE',
    summary:
      'Recessed circular GN-001R chest lens coupled directly to the dorsal TD-Blanket Solar Furnace, regulating full-frame particle flow and Trans-Am overdrive.',
    spec: 'GN-001R Direct Coupler · Zero-Decay Yield',
    obsidianPos: { x: 45.5, y: 24.5 },
    platinumPos: { x: 46, y: 25.5 },
  },
  {
    id: 'sword',
    code: '04',
    name: 'GN Sword (Folding Blade)',
    lineage: 'EXIA LINEAGE',
    summary:
      'Right-forearm folding solid blade coated in an E-Carbon GN cutting field. Pivots cleanly between stowed guard posture and full close-quarters deployment.',
    spec: 'E-Carbon Edge · Stowed / Deployed Pivot Mount',
    obsidianPos: { x: 23, y: 44 },
    platinumPos: { x: 20, y: 66 },
  },
  {
    id: 'katana',
    code: '05',
    name: 'GN Gerbera Katana',
    lineage: 'ASTRAY LINEAGE',
    summary:
      'Hip-mounted Astray Red Frame tactical katana forged in layered platinum-steel with a crimson-wrapped hilt, reinforced for high-speed iaijutsu draw strikes.',
    spec: 'Forged Alloy Blade · Left-Hip Quick-Draw Scabbard',
    obsidianPos: { x: 61.5, y: 37.5 },
    platinumPos: { x: 62.5, y: 38.5 },
  },
  {
    id: 'frame',
    code: '06',
    name: 'Crimson Frame & Condensers',
    lineage: 'ASTRAY LINEAGE',
    summary:
      'Signature Astray exposed metallic-crimson skeletal inner frame delivering human-like articulation, paired with Exia circular knee and calf GN condensers.',
    spec: 'Exposed Crimson Skeleton · Twin Leg GN Condensers',
    obsidianPos: { x: 68.5, y: 64.5 },
    platinumPos: { x: 70, y: 66 },
  },
];

interface SuitPalette {
  label: string;
  badge: string;
  accent: string;
  bright: string;
  glow: string;
  moteSpeed: number;
  ringDuration: string;
  telemetry: {
    gnOutputLabel: string;
    gnOutputPct: number;
    mobilityLabel: string;
    mobilityPct: number;
    rigidityLabel: string;
    rigidityPct: number;
    syncLabel: string;
    syncPct: number;
  };
}

const SUIT_PALETTES_DARK: Record<SuitMode, SuitPalette> = {
  razeth: {
    label: 'RAZETH',
    badge: 'STANDARD OUTPUT',
    accent: '#e01a42',
    bright: '#ff8ea5',
    glow: 'rgba(224, 26, 66, 0.72)',
    moteSpeed: 1,
    ringDuration: '26s',
    telemetry: {
      gnOutputLabel: '100% NOMINAL',
      gnOutputPct: 68,
      mobilityLabel: '96% ASTRAY-FLEX',
      mobilityPct: 96,
      rigidityLabel: '92% E-CARBON',
      rigidityPct: 92,
      syncLabel: '98.6% LOCK',
      syncPct: 98,
    },
  },
  gn: {
    label: 'GN',
    badge: 'HIGH-COMPRESSION',
    accent: '#10e8b8',
    bright: '#c6fff2',
    glow: 'rgba(16, 232, 184, 0.74)',
    moteSpeed: 0.8,
    ringDuration: '20s',
    telemetry: {
      gnOutputLabel: '124% BOOSTED',
      gnOutputPct: 80,
      mobilityLabel: '98% VECTORED',
      mobilityPct: 98,
      rigidityLabel: '95% GN-FIELD',
      rigidityPct: 95,
      syncLabel: '99.3% LOCK',
      syncPct: 99,
    },
  },
  transam: {
    label: 'TRANS-AM',
    badge: '3× OVERDRIVE',
    accent: '#ff1f4c',
    bright: '#ffe4ea',
    glow: 'rgba(255, 31, 76, 0.96)',
    moteSpeed: 0.42,
    ringDuration: '7.5s',
    telemetry: {
      gnOutputLabel: '300% TRANS-AM',
      gnOutputPct: 100,
      mobilityLabel: '100% MAX-G',
      mobilityPct: 100,
      rigidityLabel: '99% SATURATED',
      rigidityPct: 99,
      syncLabel: '99.9% OVERCLOCK',
      syncPct: 100,
    },
  },
};

const SUIT_PALETTES_LIGHT: Record<SuitMode, SuitPalette> = {
  razeth: {
    label: 'RAZETH',
    badge: 'STANDARD OUTPUT',
    accent: '#b81032',
    bright: '#ff6d8b',
    glow: 'rgba(184, 16, 50, 0.5)',
    moteSpeed: 1,
    ringDuration: '26s',
    telemetry: SUIT_PALETTES_DARK.razeth.telemetry,
  },
  gn: {
    label: 'GN',
    badge: 'HIGH-COMPRESSION',
    accent: '#09967a',
    bright: '#36dfc0',
    glow: 'rgba(9, 150, 122, 0.5)',
    moteSpeed: 0.8,
    ringDuration: '20s',
    telemetry: SUIT_PALETTES_DARK.gn.telemetry,
  },
  transam: {
    label: 'TRANS-AM',
    badge: '3× OVERDRIVE',
    accent: '#d90f38',
    bright: '#ff5c7d',
    glow: 'rgba(217, 15, 56, 0.72)',
    moteSpeed: 0.42,
    ringDuration: '7.5s',
    telemetry: SUIT_PALETTES_DARK.transam.telemetry,
  },
};

const MODE_LIST: SuitMode[] = ['razeth', 'gn', 'transam'];

interface MoteSpec {
  id: number;
  left: string;
  bottom: string;
  size: number;
  dx: string;
  dy: string;
  baseDur: number;
  delay: number;
}

const HANGAR_MOTES: MoteSpec[] = [
  { id: 0, left: '16%', bottom: '12%', size: 3.2, dx: '12px', dy: '-160px', baseDur: 5.4, delay: 0.2 },
  { id: 1, left: '28%', bottom: '8%', size: 2.4, dx: '-10px', dy: '-190px', baseDur: 6.0, delay: 1.4 },
  { id: 2, left: '40%', bottom: '18%', size: 3.6, dx: '8px', dy: '-175px', baseDur: 4.8, delay: 2.3 },
  { id: 3, left: '52%', bottom: '10%', size: 2.8, dx: '-14px', dy: '-210px', baseDur: 5.6, delay: 0.8 },
  { id: 4, left: '64%', bottom: '16%', size: 3.4, dx: '16px', dy: '-185px', baseDur: 5.0, delay: 1.9 },
  { id: 5, left: '78%', bottom: '14%', size: 2.6, dx: '-12px', dy: '-165px', baseDur: 6.2, delay: 2.9 },
  { id: 6, left: '34%', bottom: '34%', size: 2.2, dx: '18px', dy: '-140px', baseDur: 4.6, delay: 3.4 },
  { id: 7, left: '68%', bottom: '36%', size: 3.0, dx: '-16px', dy: '-155px', baseDur: 5.2, delay: 0.5 },
  { id: 8, left: '22%', bottom: '46%', size: 2.4, dx: '10px', dy: '-125px', baseDur: 5.8, delay: 1.7 },
  { id: 9, left: '84%', bottom: '28%', size: 2.2, dx: '-8px', dy: '-145px', baseDur: 5.1, delay: 2.6 },
];

interface GundamShowcaseProps {
  isDark: boolean;
}

export function GundamShowcase({ isDark }: GundamShowcaseProps) {
  const uid = useId().replace(/:/g, '');
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<SuitMode>('razeth');
  const [hangarConfig, setHangarConfig] = useState<HangarConfig>(() =>
    isDark ? 'obsidian' : 'platinum'
  );
  const [selectedId, setSelectedId] = useState<HotspotId>('chest');
  const [hoveredId, setHoveredId] = useState<HotspotId | null>(null);
  const [showHotspots, setShowHotspots] = useState(true);
  const [showHud, setShowHud] = useState(true);
  const [showMist, setShowMist] = useState(true);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });

  // Sync hangar lighting configuration whenever site theme toggles
  useEffect(() => {
    setHangarConfig(isDark ? 'obsidian' : 'platinum');
  }, [isDark]);

  const isObsidianStage = hangarConfig === 'obsidian';
  const palette = (isDark ? SUIT_PALETTES_DARK : SUIT_PALETTES_LIGHT)[mode];
  const stagePalette = (isObsidianStage ? SUIT_PALETTES_DARK : SUIT_PALETTES_LIGHT)[mode];
  const activeId = hoveredId ?? selectedId;
  const activeHotspot =
    SUIT_HOTSPOTS.find((h) => h.id === activeId) ?? SUIT_HOTSPOTS[2];

  const getPos = (h: SuitHotspot) =>
    isObsidianStage ? h.obsidianPos : h.platinumPos;

  const activePos = getPos(activeHotspot);

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const ry = (nx - 0.5) * 7.5;
    const rx = (0.5 - ny) * 6.5;
    setTilt({
      rx,
      ry,
      gx: Math.round(nx * 100),
      gy: Math.round(ny * 100),
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  };

  const stageBg = isObsidianStage ? '#0e1116' : '#d5dae3';
  const hudInk = isObsidianStage ? 'rgba(226, 232, 242, 0.72)' : 'rgba(22, 28, 38, 0.72)';
  const hudHairline = isObsidianStage ? 'rgba(226, 232, 242, 0.14)' : 'rgba(22, 28, 38, 0.14)';

  const stageStyle = {
    '--suit-accent': stagePalette.accent,
    '--suit-bright': stagePalette.bright,
    '--suit-glow': stagePalette.glow,
    '--suit-ring-dur': stagePalette.ringDuration,
  } as CSSProperties;

  const telemetryRows = [
    {
      label: 'GN Particle Output',
      value: palette.telemetry.gnOutputLabel,
      pct: palette.telemetry.gnOutputPct,
    },
    {
      label: 'Frame Articulation & Mobility',
      value: palette.telemetry.mobilityLabel,
      pct: palette.telemetry.mobilityPct,
    },
    {
      label: 'E-Carbon Armor Integrity',
      value: palette.telemetry.rigidityLabel,
      pct: palette.telemetry.rigidityPct,
    },
    {
      label: 'Exia × Astray Sync',
      value: palette.telemetry.syncLabel,
      pct: palette.telemetry.syncPct,
    },
  ];

  return (
    <div
      style={stageStyle}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
    >
      {/* Left 6 cols: Interactive 3D-Tilt Mobile Suit Hangar Stage */}
      <div className="lg:col-span-6 space-y-4">
        <div
          className={`gundam-frame rounded-3xl ${
            mode === 'transam' ? 'gundam-showcase-transam' : ''
          }`}
        >
          <div className="gundam-frame-inner overflow-hidden">
            {/* Top Hangar Telemetry Bar */}
            <div
              className="flex items-center justify-between gap-2 px-4 py-2.5 border-b font-mono text-[10px] tracking-[0.14em]"
              style={{
                backgroundColor: stageBg,
                borderColor: hudHairline,
                color: hudInk,
              }}
            >
              <span className="truncate">UNIT MBF-GN01R · EXIA × ASTRAY FRAME</span>
              <span
                className="inline-flex items-center gap-1.5 font-semibold shrink-0"
                style={{ color: stagePalette.accent }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{
                    backgroundColor: stagePalette.accent,
                    boxShadow: `0 0 8px ${stagePalette.glow}`,
                  }}
                  aria-hidden="true"
                />
                {stagePalette.label} · {stagePalette.badge}
              </span>
            </div>

            {/* 3D Perspective Tilt Viewport */}
            <div
              ref={stageRef}
              onMouseMove={handlePointerMove}
              onMouseLeave={handlePointerLeave}
              className="relative w-full aspect-[3/4] max-h-[600px] mx-auto overflow-hidden select-none"
              style={{
                backgroundColor: stageBg,
                perspective: '1100px',
              }}
            >
              <div
                className="relative w-full h-full will-change-transform"
                style={{
                  transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
                    2
                  )}deg) scale(${tilt.active ? 1.015 : 1})`,
                  transition: tilt.active
                    ? 'transform 140ms ease-out'
                    : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Full-body Studio Renders with Smooth Theme/Loadout Crossfade */}
                <img
                  src={razethGundamDark}
                  alt="MBF-GN01R Razeth Gundam — Exia and Astray Red Frame hybrid in Obsidian hangar lighting"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
                    isObsidianStage ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                  style={{
                    filter:
                      mode === 'transam'
                        ? 'saturate(1.36) contrast(1.06) drop-shadow(0 0 22px rgba(255, 31, 76, 0.45))'
                        : mode === 'gn'
                          ? 'saturate(0.95) brightness(1.03)'
                          : undefined,
                  }}
                />
                <img
                  src={razethGundamLight}
                  alt="MBF-GN01R Razeth Gundam — Exia and Astray Red Frame hybrid with GN Sword deployed"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
                    isObsidianStage ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
                  style={{
                    filter:
                      mode === 'transam'
                        ? 'saturate(1.32) contrast(1.05)'
                        : mode === 'gn'
                          ? 'saturate(0.94) brightness(1.02)'
                          : undefined,
                  }}
                />

                {/* Drive Mode Atmospheric Wash (Subtle GN Emerald / Intense Trans-Am Overdrive Aura) */}
                <div
                  className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
                    mode === 'transam' ? 'gundam-transam-wash' : ''
                  }`}
                  style={{
                    opacity: mode === 'transam' ? 0.56 : mode === 'gn' ? 0.38 : 0.2,
                    mixBlendMode: isObsidianStage ? 'screen' : 'multiply',
                    background:
                      mode === 'transam'
                        ? 'radial-gradient(ellipse 68% 72% at 50% 42%, rgba(255, 31, 76, 0.42) 0%, rgba(184, 16, 50, 0.22) 52%, transparent 82%)'
                        : mode === 'gn'
                          ? 'radial-gradient(ellipse 64% 68% at 50% 34%, rgba(16, 232, 184, 0.32) 0%, rgba(9, 150, 122, 0.14) 50%, transparent 80%)'
                          : 'radial-gradient(ellipse 56% 58% at 48% 28%, rgba(224, 26, 66, 0.24) 0%, transparent 72%)',
                  }}
                  aria-hidden="true"
                />

                {/* Pointer-Reactive Specular Sheen */}
                <div
                  className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                  style={{
                    opacity: tilt.active ? (isObsidianStage ? 0.22 : 0.16) : 0,
                    background: `radial-gradient(circle 220px at ${tilt.gx}% ${tilt.gy}%, ${stagePalette.bright}, transparent 72%)`,
                    mixBlendMode: isObsidianStage ? 'screen' : 'soft-light',
                  }}
                  aria-hidden="true"
                />

                {/* Seamless Edge Vignette Matching Hangar Well */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    boxShadow: `inset 0 0 46px 14px ${stageBg}`,
                  }}
                  aria-hidden="true"
                />

                {/* Toggleable Holographic HUD Overlay (Rings, Scale Ruler, Scanline, Brackets) */}
                {showHud && (
                  <>
                    <svg
                      viewBox="0 0 360 480"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      fill="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <radialGradient id={`suit-hud-fade-${uid}`} cx="50%" cy="35%" r="55%">
                          <stop offset="0%" stopColor={stagePalette.accent} stopOpacity="0.28" />
                          <stop offset="100%" stopColor={stagePalette.accent} stopOpacity="0" />
                        </radialGradient>
                      </defs>

                      {/* Rotating Orbital Targeting Rings centered on Chest GN Core */}
                      <g
                        className="gundam-suit-ring-cw"
                        style={{ transformOrigin: '166px 120px' }}
                      >
                        <circle
                          cx="166"
                          cy="120"
                          r="92"
                          stroke={stagePalette.accent}
                          strokeWidth="0.9"
                          strokeDasharray="24 14 4 14"
                          opacity={isObsidianStage ? 0.42 : 0.34}
                        />
                      </g>
                      <g
                        className="gundam-suit-ring-ccw"
                        style={{ transformOrigin: '166px 120px' }}
                      >
                        <circle
                          cx="166"
                          cy="120"
                          r="68"
                          stroke={hudInk}
                          strokeWidth="0.7"
                          strokeDasharray="8 12"
                          opacity={isObsidianStage ? 0.32 : 0.26}
                        />
                      </g>

                      {/* Left-edge height telemetry ruler (18.0m scale) */}
                      <g stroke={hudHairline} strokeWidth="0.9">
                        <line x1="16" y1="54" x2="16" y2="426" />
                        {[54, 116, 178, 240, 302, 364, 426].map((y, idx) => (
                          <g key={y}>
                            <line x1="16" y1={y} x2={idx % 2 === 0 ? 25 : 21} y2={y} />
                          </g>
                        ))}
                      </g>
                      <text
                        x="28"
                        y="58"
                        fill={hudInk}
                        fontSize="7.5"
                        fontFamily="JetBrains Mono, monospace"
                        opacity="0.7"
                      >
                        18.0M
                      </text>
                      <text
                        x="28"
                        y="428"
                        fill={hudInk}
                        fontSize="7.5"
                        fontFamily="JetBrains Mono, monospace"
                        opacity="0.7"
                      >
                        00.0M
                      </text>

                      {/* Corner Optical Viewfinder Brackets */}
                      <g stroke={stagePalette.accent} strokeWidth="1.4" opacity="0.62">
                        <path d="M 14 34 L 14 14 L 34 14" />
                        <path d="M 326 14 L 346 14 L 346 34" />
                        <path d="M 14 446 L 14 466 L 34 466" />
                        <path d="M 326 466 L 346 466 L 346 446" />
                      </g>

                      {/* Dynamic SVG Callout Vector from Active Hotspot */}
                      {showHotspots &&
                        (() => {
                          const px = (activePos.x / 100) * 360;
                          const py = (activePos.y / 100) * 480;
                          const goRight = activePos.x < 54;
                          const elbowX = goRight
                            ? Math.min(px + 42, 314)
                            : Math.max(px - 42, 46);
                          const elbowY = Math.max(py - 20, 32);
                          const endX = goRight
                            ? Math.min(elbowX + 38, 336)
                            : Math.max(elbowX - 38, 24);
                          return (
                            <g>
                              <polyline
                                points={`${px},${py} ${elbowX},${elbowY} ${endX},${elbowY}`}
                                stroke={stagePalette.accent}
                                strokeWidth="1.15"
                                opacity="0.88"
                              />
                              <circle cx={endX} cy={elbowY} r="2.2" fill={stagePalette.bright} />
                            </g>
                          );
                        })()}
                    </svg>

                    {/* Soft Vertical Scanline Sweep */}
                    <div
                      className="gundam-tech-scanline absolute inset-x-0 top-0 h-16 pointer-events-none"
                      style={{
                        background: `linear-gradient(180deg, transparent 0%, ${stagePalette.accent}24 50%, transparent 100%)`,
                      }}
                      aria-hidden="true"
                    />
                  </>
                )}

                {/* Rising Luminous GN Particle Mist */}
                {showMist && (
                  <div
                    className="absolute inset-0 pointer-events-none overflow-hidden"
                    aria-hidden="true"
                  >
                    {HANGAR_MOTES.map((m) => (
                      <span
                        key={m.id}
                        className="gundam-gn-mote absolute rounded-full"
                        style={
                          {
                            left: m.left,
                            bottom: m.bottom,
                            width: `${m.size}px`,
                            height: `${m.size}px`,
                            backgroundColor: stagePalette.bright,
                            boxShadow: `0 0 ${m.size * 3.2}px ${stagePalette.glow}`,
                            '--gn-mist-x': m.dx,
                            '--gn-mist-y': m.dy,
                            '--gn-mist-dur': `${(m.baseDur * stagePalette.moteSpeed).toFixed(2)}s`,
                            '--gn-mist-delay': `-${m.delay}s`,
                          } as CSSProperties
                        }
                      />
                    ))}
                  </div>
                )}

                {/* Interactive Subsystem Hotspot Beacons */}
                {showHotspots &&
                  SUIT_HOTSPOTS.map((h) => {
                    const pos = getPos(h);
                    const isActive = activeId === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onMouseEnter={() => setHoveredId(h.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onFocus={() => setHoveredId(h.id)}
                        onBlur={() => setHoveredId(null)}
                        onClick={() => setSelectedId(h.id)}
                        aria-label={`Inspect ${h.name}`}
                        aria-pressed={selectedId === h.id}
                        style={{
                          left: `${pos.x}%`,
                          top: `${pos.y}%`,
                        }}
                        className="group absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center cursor-pointer focus:outline-none z-20"
                      >
                        {/* Outer expanding sonar pulse ring */}
                        <span
                          className={`absolute rounded-full pointer-events-none ${
                            isActive ? 'gundam-hotspot-ping' : 'opacity-45'
                          }`}
                          style={{
                            width: isActive ? '28px' : '18px',
                            height: isActive ? '28px' : '18px',
                            border: `1.5px solid ${stagePalette.accent}`,
                            boxShadow: isActive ? `0 0 12px ${stagePalette.glow}` : undefined,
                          }}
                          aria-hidden="true"
                        />

                        {/* Locked Diamond Reticle */}
                        {isActive && (
                          <span
                            className="absolute w-5 h-5 rotate-45 rounded-[3px] pointer-events-none transition-transform duration-300"
                            style={{
                              border: `1px solid ${stagePalette.bright}`,
                              boxShadow: `0 0 10px ${stagePalette.glow}`,
                            }}
                            aria-hidden="true"
                          />
                        )}

                        {/* Inner glowing node */}
                        <span
                          className="relative flex items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-125"
                          style={{
                            width: isActive ? '10px' : '8px',
                            height: isActive ? '10px' : '8px',
                            backgroundColor: isActive ? stagePalette.bright : stagePalette.accent,
                            boxShadow: `0 0 10px ${stagePalette.glow}`,
                          }}
                        />

                        {/* Compact Code Chip */}
                        <span
                          className={`pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded font-mono text-[9px] font-bold tracking-wider whitespace-nowrap transition-all duration-200 ${
                            isActive
                              ? 'opacity-100 translate-y-0'
                              : 'opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0'
                          }`}
                          style={{
                            backgroundColor: isObsidianStage
                              ? 'rgba(12, 14, 20, 0.88)'
                              : 'rgba(244, 246, 250, 0.92)',
                            color: stagePalette.accent,
                            border: `1px solid ${stagePalette.accent}66`,
                          }}
                        >
                          {h.code}
                        </span>
                      </button>
                    );
                  })}

                {/* Bottom-Inside Floating Loadout Switcher */}
                <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 z-20 pointer-events-none">
                  <div
                    className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-xl border"
                    style={{
                      backgroundColor: isObsidianStage
                        ? 'rgba(14, 17, 22, 0.82)'
                        : 'rgba(232, 236, 243, 0.86)',
                      borderColor: hudHairline,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setHangarConfig('obsidian')}
                      aria-pressed={isObsidianStage}
                      className={`px-2.5 py-1 rounded-lg font-mono text-[10px] tracking-[0.06em] transition-all cursor-pointer ${
                        isObsidianStage ? 'font-semibold' : 'opacity-65 hover:opacity-100'
                      }`}
                      style={{
                        color: isObsidianStage ? stagePalette.bright : hudInk,
                        backgroundColor: isObsidianStage
                          ? 'rgba(255, 255, 255, 0.08)'
                          : 'transparent',
                      }}
                    >
                      STOWED · DARK
                    </button>
                    <button
                      type="button"
                      onClick={() => setHangarConfig('platinum')}
                      aria-pressed={!isObsidianStage}
                      className={`px-2.5 py-1 rounded-lg font-mono text-[10px] tracking-[0.06em] transition-all cursor-pointer ${
                        !isObsidianStage ? 'font-semibold' : 'opacity-65 hover:opacity-100'
                      }`}
                      style={{
                        color: !isObsidianStage ? stagePalette.accent : hudInk,
                        backgroundColor: !isObsidianStage
                          ? 'rgba(15, 17, 21, 0.08)'
                          : 'transparent',
                      }}
                    >
                      DEPLOYED · LIGHT
                    </button>
                  </div>

                  <span
                    className="hidden sm:inline-block font-mono text-[9.5px] tracking-[0.12em] px-2.5 py-1 rounded-lg border"
                    style={{
                      backgroundColor: isObsidianStage
                        ? 'rgba(14, 17, 22, 0.78)'
                        : 'rgba(232, 236, 243, 0.84)',
                      borderColor: hudHairline,
                      color: hudInk,
                    }}
                  >
                    {activeHotspot.code} · {activeHotspot.name.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right 6 cols: Mobile Suit Tactical Dossier, Controls & Live Telemetry */}
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-2.5">
          <p className="font-mono text-[11px] text-[var(--accent-main)]">
            Experiment 05 · Mobile Suit Hangar
          </p>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-2xl sm:text-[28px] font-bold text-[var(--ink-primary)]">
              Razeth Astray Exia
            </h3>
            <span
              className="font-mono text-[10.5px] tracking-[0.12em] uppercase font-semibold"
              style={{ color: palette.accent }}
            >
              EXIA × ASTRAY HYBRID
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
            A custom close-quarters Mobile Suit uniting{' '}
            <span className="text-[var(--ink-primary)] font-medium">Gundam Exia’s</span> GN Solar
            Furnace, translucent ribbon conduits, and folding GN Sword with{' '}
            <span className="text-[var(--ink-primary)] font-medium">Gundam Astray Red Frame’s</span>{' '}
            exposed crimson skeletal frame and hip-mounted katana.
          </p>
        </div>

        {/* Compact Technical Spec Grid */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[var(--border-hairline)]">
          <div className="rounded-xl neu-inset-sm px-3 py-2.5">
            <dt className="font-mono text-[9.5px] tracking-[0.12em] uppercase text-[var(--ink-muted)]">
              Designation
            </dt>
            <dd className="font-mono text-xs font-semibold text-[var(--ink-primary)] mt-0.5">
              MBF-GN01R
            </dd>
          </div>
          <div className="rounded-xl neu-inset-sm px-3 py-2.5">
            <dt className="font-mono text-[9.5px] tracking-[0.12em] uppercase text-[var(--ink-muted)]">
              Powerplant
            </dt>
            <dd className="font-mono text-xs font-semibold text-[var(--ink-primary)] mt-0.5">
              GN-001R Core
            </dd>
          </div>
          <div className="rounded-xl neu-inset-sm px-3 py-2.5">
            <dt className="font-mono text-[9.5px] tracking-[0.12em] uppercase text-[var(--ink-muted)]">
              Height
            </dt>
            <dd className="font-mono text-xs font-semibold text-[var(--ink-primary)] mt-0.5">
              18.0 m
            </dd>
          </div>
          <div className="rounded-xl neu-inset-sm px-3 py-2.5">
            <dt className="font-mono text-[9.5px] tracking-[0.12em] uppercase text-[var(--ink-muted)]">
              Frame
            </dt>
            <dd className="font-mono text-xs font-semibold text-[var(--ink-primary)] mt-0.5">
              Crimson Astray
            </dd>
          </div>
        </dl>

        {/* Drive Output Mode Switcher + Hangar Overlays */}
        <div className="space-y-3 pt-3 border-t border-[var(--border-hairline)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              GN Drive State
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowHotspots((prev) => !prev)}
                aria-pressed={showHotspots}
                className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-medium cursor-pointer transition-all ${
                  showHotspots
                    ? 'neu-inset-sm text-[var(--ink-primary)] font-semibold'
                    : 'neu-btn text-[var(--ink-muted)]'
                }`}
              >
                Hotspots
              </button>
              <button
                type="button"
                onClick={() => setShowHud((prev) => !prev)}
                aria-pressed={showHud}
                className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-medium cursor-pointer transition-all ${
                  showHud
                    ? 'neu-inset-sm text-[var(--ink-primary)] font-semibold'
                    : 'neu-btn text-[var(--ink-muted)]'
                }`}
              >
                HUD
              </button>
              <button
                type="button"
                onClick={() => setShowMist((prev) => !prev)}
                aria-pressed={showMist}
                className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-medium cursor-pointer transition-all ${
                  showMist
                    ? 'neu-inset-sm text-[var(--ink-primary)] font-semibold'
                    : 'neu-btn text-[var(--ink-muted)]'
                }`}
              >
                GN Mist
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl neu-inset-sm">
            {MODE_LIST.map((m) => {
              const active = mode === m;
              const p = (isDark ? SUIT_PALETTES_DARK : SUIT_PALETTES_LIGHT)[m];
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  aria-pressed={active}
                  className={`min-h-[36px] rounded-xl font-mono text-[11px] tracking-[0.08em] transition-all cursor-pointer ${
                    active
                      ? 'neu-surface-sm font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                  style={active ? { color: p.accent } : undefined}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Subsystem Inspection Card */}
        <div className="rounded-2xl neu-inset-sm p-4 sm:p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              className="font-mono text-[10.5px] tracking-[0.14em] font-semibold"
              style={{ color: palette.accent }}
            >
              SUBSYSTEM {activeHotspot.code} · {activeHotspot.name.toUpperCase()}
            </p>
            <span className="font-mono text-[9.5px] tracking-[0.12em] text-[var(--ink-muted)]">
              {activeHotspot.lineage}
            </span>
          </div>
          <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--ink-secondary)]">
            {activeHotspot.summary}
          </p>
          <p className="font-mono text-[10.5px] text-[var(--ink-muted)] pt-1 border-t border-[var(--border-hairline)]">
            {activeHotspot.spec}
          </p>
        </div>

        {/* 6-Part Interactive Subsystem Selector */}
        <div className="space-y-2">
          <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
            Inspect Subsystems
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SUIT_HOTSPOTS.map((h) => {
              const isSelected = selectedId === h.id;
              const isHovered = hoveredId === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(h.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedId(h.id)}
                  aria-pressed={isSelected}
                  className={`text-left px-3 py-2 rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? 'neu-inset-sm text-[var(--ink-primary)]'
                      : isHovered
                        ? 'neu-surface-sm text-[var(--ink-primary)]'
                        : 'hover:bg-[var(--surface-subtle)]/50 text-[var(--ink-secondary)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="font-mono text-[10px] font-semibold tabular-nums shrink-0"
                      style={{
                        color: isSelected || isHovered ? palette.accent : undefined,
                      }}
                    >
                      {h.code}
                    </span>
                    <span className="text-xs font-medium truncate">{h.name}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Animated Telemetry Meters */}
        <div className="space-y-3 pt-3 border-t border-[var(--border-hairline)]">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              Combat Telemetry
            </p>
            <span
              className="font-mono text-[10px] font-semibold tracking-[0.1em]"
              style={{ color: palette.accent }}
            >
              {mode === 'transam' ? 'OVERDRIVE ENGAGED' : 'SYSTEMS NOMINAL'}
            </span>
          </div>

          <div className="space-y-2.5">
            {telemetryRows.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--ink-secondary)]">{row.label}</span>
                  <span
                    className="font-mono text-[10.5px] font-semibold tabular-nums"
                    style={{ color: mode === 'transam' ? palette.accent : 'var(--ink-primary)' }}
                  >
                    {row.value}
                  </span>
                </div>
                <div className="h-2 rounded-full neu-inset-sm overflow-hidden p-[1px]">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${row.pct}%`,
                      background: `linear-gradient(90deg, ${palette.accent}, ${palette.bright})`,
                      boxShadow: `0 0 10px ${palette.glow}`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
