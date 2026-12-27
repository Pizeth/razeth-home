import { useEffect, useId, useState, type CSSProperties } from 'react';

type BlueprintMode = 'razeth' | 'gn' | 'transam';

type LayerId = 'cone' | 'collar' | 'containment' | 'core' | 'turbine' | 'aperture';

interface BlueprintLayer {
  id: LayerId;
  code: string;
  name: string;
  role: string;
  spec: string;
  assembledX: number;
  explodedX: number;
  calloutY: number;
  calloutSide: 'top' | 'bottom';
  calloutAnchorOffsetY: number;
}

const BLUEPRINT_LAYERS: BlueprintLayer[] = [
  {
    id: 'cone',
    code: '01',
    name: 'Thruster Cone',
    role: 'Tapered conical vernier housing & GN exhaust vector shroud',
    spec: 'E-Carbon Composite · 4× Stabilizer Fins',
    assembledX: 224,
    explodedX: 98,
    calloutY: 58,
    calloutSide: 'top',
    calloutAnchorOffsetY: -62,
  },
  {
    id: 'collar',
    code: '02',
    name: 'Locking Collar',
    role: 'Six-point structural armature & magnetic torque anchor ring',
    spec: '6× Titanium Clamps · 0.02mm Tolerance',
    assembledX: 282,
    explodedX: 196,
    calloutY: 368,
    calloutSide: 'bottom',
    calloutAnchorOffsetY: 78,
  },
  {
    id: 'containment',
    code: '03',
    name: 'Stator Field Rings',
    role: 'Counter-rotating electromagnetic flux containment coils',
    spec: 'Dual Phase Coils · Zero-Decay Flux',
    assembledX: 326,
    explodedX: 280,
    calloutY: 58,
    calloutSide: 'top',
    calloutAnchorOffsetY: -76,
  },
  {
    id: 'core',
    code: '04',
    name: 'TD-Blanket Core',
    role: 'Central topological defect solar furnace & particle generator',
    spec: 'Baryon Decay Chamber · Continuous Yield',
    assembledX: 360,
    explodedX: 360,
    calloutY: 368,
    calloutSide: 'bottom',
    calloutAnchorOffsetY: 52,
  },
  {
    id: 'turbine',
    code: '05',
    name: 'Condenser Turbine',
    role: 'Eight-blade particle focusing impeller & density regulator',
    spec: '8× Focusing Vanes · Variable RPM',
    assembledX: 400,
    explodedX: 454,
    calloutY: 58,
    calloutSide: 'top',
    calloutAnchorOffsetY: -70,
  },
  {
    id: 'aperture',
    code: '06',
    name: 'Emitter Aperture',
    role: 'Forward optical condenser bezel & synchronized particle nozzle',
    spec: 'Optical Lens Array · Axial Beam Lock',
    assembledX: 450,
    explodedX: 564,
    calloutY: 368,
    calloutSide: 'bottom',
    calloutAnchorOffsetY: 72,
  },
];

interface ModePalette {
  label: string;
  accent: string;
  bright: string;
  glow: string;
  streamSpeed: string;
  pulseSpeed: string;
}

const MODE_PALETTES_DARK: Record<BlueprintMode, ModePalette> = {
  razeth: {
    label: 'RAZETH',
    accent: '#e01a42',
    bright: '#ff8da3',
    glow: 'rgba(224, 26, 66, 0.72)',
    streamSpeed: '2.8s',
    pulseSpeed: '3.0s',
  },
  gn: {
    label: 'GN',
    accent: '#10e8b8',
    bright: '#c6fff2',
    glow: 'rgba(16, 232, 184, 0.72)',
    streamSpeed: '2.4s',
    pulseSpeed: '2.5s',
  },
  transam: {
    label: 'TRANS-AM',
    accent: '#ff1f4c',
    bright: '#ffe4ea',
    glow: 'rgba(255, 31, 76, 0.94)',
    streamSpeed: '1.15s',
    pulseSpeed: '1.1s',
  },
};

const MODE_PALETTES_LIGHT: Record<BlueprintMode, ModePalette> = {
  razeth: {
    label: 'RAZETH',
    accent: '#b81032',
    bright: '#ff6d8b',
    glow: 'rgba(184, 16, 50, 0.48)',
    streamSpeed: '2.8s',
    pulseSpeed: '3.0s',
  },
  gn: {
    label: 'GN',
    accent: '#09967a',
    bright: '#36dfc0',
    glow: 'rgba(9, 150, 122, 0.48)',
    streamSpeed: '2.4s',
    pulseSpeed: '2.5s',
  },
  transam: {
    label: 'TRANS-AM',
    accent: '#d90f38',
    bright: '#ff5c7d',
    glow: 'rgba(217, 15, 56, 0.68)',
    streamSpeed: '1.15s',
    pulseSpeed: '1.1s',
  },
};

const MODE_LIST: BlueprintMode[] = ['razeth', 'gn', 'transam'];

interface StreamMote {
  id: number;
  offsetY: number;
  radius: number;
  delay: number;
  dir: 'forward' | 'rear';
}

const STREAM_MOTES: StreamMote[] = [
  { id: 0, offsetY: -12, radius: 2.2, delay: 0, dir: 'forward' },
  { id: 1, offsetY: 0, radius: 2.8, delay: 0.45, dir: 'forward' },
  { id: 2, offsetY: 11, radius: 2.0, delay: 0.95, dir: 'forward' },
  { id: 3, offsetY: -5, radius: 2.4, delay: 1.4, dir: 'forward' },
  { id: 4, offsetY: 6, radius: 1.8, delay: 1.9, dir: 'forward' },
  { id: 5, offsetY: -9, radius: 2.0, delay: 2.35, dir: 'forward' },
  { id: 6, offsetY: -8, radius: 2.2, delay: 0.2, dir: 'rear' },
  { id: 7, offsetY: 0, radius: 2.6, delay: 0.8, dir: 'rear' },
  { id: 8, offsetY: 9, radius: 2.0, delay: 1.5, dir: 'rear' },
  { id: 9, offsetY: 3, radius: 1.8, delay: 2.1, dir: 'rear' },
];

interface GNDriveBlueprintProps {
  isDark: boolean;
}

export function GNDriveBlueprint({ isDark }: GNDriveBlueprintProps) {
  const uid = useId().replace(/:/g, '');
  const gridPatternId = `gn-bp-grid-${uid}`;
  const coreGradId = `gn-bp-core-${uid}`;
  const glowFilterId = `gn-bp-glow-${uid}`;

  const [explodePct, setExplodePct] = useState(82);
  const [autoAnimate, setAutoAnimate] = useState(true);
  const [mode, setMode] = useState<BlueprintMode>('razeth');
  const [selectedLayer, setSelectedLayer] = useState<LayerId | null>(null);
  const [hoveredLayer, setHoveredLayer] = useState<LayerId | null>(null);
  const [showCallouts, setShowCallouts] = useState(true);
  const [showStream, setShowStream] = useState(true);

  // Smooth breathing explode/assemble motion when Auto-Animate is enabled
  useEffect(() => {
    if (!autoAnimate) return;
    let frameId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      // Smooth sine oscillation between 22% (semi-assembled) and 96% (exploded)
      const wave = 0.5 - 0.5 * Math.cos(elapsed * 0.65);
      const next = Math.round(22 + wave * 74);
      setExplodePct(next);
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [autoAnimate]);

  const palette = (isDark ? MODE_PALETTES_DARK : MODE_PALETTES_LIGHT)[mode];
  const activeLayerId = hoveredLayer ?? selectedLayer;
  const activeLayer =
    BLUEPRINT_LAYERS.find((l) => l.id === activeLayerId) ?? BLUEPRINT_LAYERS[3];

  const t = explodePct / 100;
  const getX = (layer: BlueprintLayer) =>
    layer.assembledX + (layer.explodedX - layer.assembledX) * t;

  const linePrimary = isDark ? 'rgba(232, 236, 244, 0.86)' : 'rgba(20, 24, 34, 0.84)';
  const lineSecondary = isDark ? 'rgba(180, 190, 208, 0.42)' : 'rgba(30, 38, 54, 0.36)';
  const lineFaint = isDark ? 'rgba(165, 178, 200, 0.16)' : 'rgba(24, 32, 48, 0.14)';
  const shellFill = isDark ? 'rgba(22, 26, 36, 0.78)' : 'rgba(232, 236, 244, 0.82)';
  const shellDeepFill = isDark ? 'rgba(13, 16, 23, 0.86)' : 'rgba(216, 222, 234, 0.86)';
  const gridMinor = isDark ? 'rgba(190, 202, 224, 0.05)' : 'rgba(24, 32, 48, 0.06)';
  const gridMajor = isDark ? 'rgba(190, 202, 224, 0.11)' : 'rgba(24, 32, 48, 0.11)';

  const layerOpacity = (id: LayerId) =>
    !activeLayerId || activeLayerId === id ? 1 : 0.32;

  const layerStroke = (id: LayerId) =>
    activeLayerId === id ? palette.accent : linePrimary;

  const bpVars = {
    '--bp-stream-dur': palette.streamSpeed,
    '--bp-pulse-dur': palette.pulseSpeed,
    '--bp-accent': palette.accent,
    '--bp-bright': palette.bright,
  } as CSSProperties;

  const xCone = getX(BLUEPRINT_LAYERS[0]);
  const xCollar = getX(BLUEPRINT_LAYERS[1]);
  const xContainment = getX(BLUEPRINT_LAYERS[2]);
  const xCore = getX(BLUEPRINT_LAYERS[3]);
  const xTurbine = getX(BLUEPRINT_LAYERS[4]);
  const xAperture = getX(BLUEPRINT_LAYERS[5]);
  const axisY = 212;

  return (
    <div style={bpVars} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left 7 cols: Interactive CAD Exploded-View Blueprint Viewport */}
      <div className="lg:col-span-7 space-y-4">
        <div
          className={`relative rounded-2xl overflow-hidden border transition-colors duration-300 ${
            isDark
              ? 'neu-preview-obsidian border-white/8'
              : 'neu-preview-platinum border-black/10'
          }`}
        >
          {/* Blueprint top drafting bar */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-hairline)] font-mono text-[10px] tracking-[0.14em] text-[var(--ink-muted)]">
            <span className="truncate">FIG. GN-001R · SOLAR FURNACE EXPLODED ASSEMBLY</span>
            <span
              className="inline-flex items-center gap-1.5 font-semibold shrink-0"
              style={{ color: palette.accent }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{
                  backgroundColor: palette.accent,
                  boxShadow: `0 0 8px ${palette.glow}`,
                }}
                aria-hidden="true"
              />
              {palette.label} · {explodePct}%
            </span>
          </div>

          <svg
            viewBox="0 0 720 424"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Interactive animated GN-001R Drive exploded-view engineering blueprint"
          >
            <defs>
              <pattern id={gridPatternId} width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 10 0 V 40 M 20 0 V 40 M 30 0 V 40 M 0 10 H 40 M 0 20 H 40 M 0 30 H 40"
                  stroke={gridMinor}
                  strokeWidth="0.6"
                  fill="none"
                />
                <path d="M 40 0 L 0 0 0 40" stroke={gridMajor} strokeWidth="0.9" fill="none" />
              </pattern>

              <radialGradient id={coreGradId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={palette.bright} stopOpacity="1" />
                <stop offset="38%" stopColor={palette.accent} stopOpacity="0.88" />
                <stop offset="74%" stopColor={palette.accent} stopOpacity="0.22" />
                <stop offset="100%" stopColor={palette.accent} stopOpacity="0" />
              </radialGradient>

              <filter id={glowFilterId} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Technical drafting grid */}
            <rect width="720" height="424" fill={`url(#${gridPatternId})`} />

            {/* Outer drafting frame & corner registration ticks */}
            <rect
              x="14"
              y="14"
              width="692"
              height="396"
              rx="10"
              fill="none"
              stroke={lineFaint}
              strokeWidth="1"
            />

            {/* Primary central coaxial propulsion datum axis */}
            <line
              x1="30"
              y1={axisY}
              x2="690"
              y2={axisY}
              stroke={palette.accent}
              strokeWidth="1"
              strokeDasharray="8 6 2 6"
              opacity="0.58"
            />
            <text
              x="34"
              y={axisY - 8}
              fill={lineSecondary}
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1.2"
            >
              AFT AXIS
            </text>
            <text
              x="686"
              y={axisY - 8}
              textAnchor="end"
              fill={lineSecondary}
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1.2"
            >
              EMITTER AXIS
            </text>

            {/* Guide tie-lines connecting exploded layers symmetrically */}
            {t > 0.08 && (
              <g stroke={lineFaint} strokeWidth="0.9" strokeDasharray="3 5">
                <line x1={xCone + 28} y1={axisY - 58} x2={xAperture - 14} y2={axisY - 58} />
                <line x1={xCone + 28} y1={axisY + 58} x2={xAperture - 14} y2={axisY + 58} />
              </g>
            )}

            {/* Animated GN particle stream flowing coaxially from TD-Blanket Core */}
            {showStream && (
              <g pointerEvents="none">
                {STREAM_MOTES.map((m) => (
                  <circle
                    key={m.id}
                    cx={xCore}
                    cy={axisY + m.offsetY}
                    r={m.radius}
                    fill={palette.bright}
                    filter={`url(#${glowFilterId})`}
                    className={
                      m.dir === 'forward' ? 'gn-bp-stream-fwd' : 'gn-bp-stream-aft'
                    }
                    style={{ animationDelay: `-${m.delay}s` }}
                  />
                ))}
              </g>
            )}

            {/* LAYER 01: Rear Thruster Cone & Vernier Nozzle */}
            <g
              transform={`translate(${xCone}, ${axisY})`}
              opacity={layerOpacity('cone')}
              onMouseEnter={() => setHoveredLayer('cone')}
              onMouseLeave={() => setHoveredLayer(null)}
              onClick={() => setSelectedLayer((prev) => (prev === 'cone' ? null : 'cone'))}
              className="cursor-pointer transition-opacity duration-200"
            >
              {/* Rear GN vernier exhaust glow */}
              <path
                d="M -66,0 L -34,-20 L -34,20 Z"
                fill={`url(#${coreGradId})`}
                className="gn-bp-pulse"
              />
              {/* Top & bottom stabilizer fins */}
              <polygon
                points="-22,-22 14,-56 32,-54 14,-34"
                fill={shellDeepFill}
                stroke={layerStroke('cone')}
                strokeWidth="1.2"
              />
              <polygon
                points="-22,22 14,56 32,54 14,34"
                fill={shellDeepFill}
                stroke={layerStroke('cone')}
                strokeWidth="1.2"
              />
              {/* Main tapered conical fuselage */}
              <path
                d="M -38,-18 L 28,-54 A 24,54 0 0 1 28,54 L -38,18 A 9,18 0 0 1 -38,-18 Z"
                fill={shellFill}
                stroke={layerStroke('cone')}
                strokeWidth="1.5"
              />
              {/* Conical panel seam lines */}
              <line x1="-26" y1="-24" x2="18" y2="-46" stroke={lineSecondary} strokeWidth="0.8" />
              <line x1="-26" y1="24" x2="18" y2="46" stroke={lineSecondary} strokeWidth="0.8" />
              <ellipse
                cx="28"
                cy="0"
                rx="22"
                ry="54"
                fill={shellDeepFill}
                stroke={layerStroke('cone')}
                strokeWidth="1.4"
              />
              <ellipse
                cx="28"
                cy="0"
                rx="14"
                ry="34"
                fill="none"
                stroke={palette.accent}
                strokeWidth="1.2"
                strokeDasharray="6 4"
              />
              <ellipse
                cx="-38"
                cy="0"
                rx="8"
                ry="18"
                fill={shellDeepFill}
                stroke={palette.accent}
                strokeWidth="1.4"
              />
            </g>

            {/* LAYER 02: Outer Armor Locking Collar (6 precision clamps) */}
            <g
              transform={`translate(${xCollar}, ${axisY})`}
              opacity={layerOpacity('collar')}
              onMouseEnter={() => setHoveredLayer('collar')}
              onMouseLeave={() => setHoveredLayer(null)}
              onClick={() => setSelectedLayer((prev) => (prev === 'collar' ? null : 'collar'))}
              className="cursor-pointer transition-opacity duration-200"
            >
              <ellipse
                cx="-6"
                cy="0"
                rx="32"
                ry="76"
                fill={shellDeepFill}
                stroke={lineSecondary}
                strokeWidth="1.1"
              />
              <ellipse
                cx="6"
                cy="0"
                rx="32"
                ry="76"
                fill={shellFill}
                stroke={layerStroke('collar')}
                strokeWidth="1.5"
              />
              <ellipse
                cx="6"
                cy="0"
                rx="22"
                ry="54"
                fill="none"
                stroke={layerStroke('collar')}
                strokeWidth="1.2"
              />
              {/* 6 Radial Clamp Lugs */}
              {[0, 60, 120, 180, 240, 300].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const cx = 6 + Math.cos(rad) * 32;
                const cy = Math.sin(rad) * 76;
                return (
                  <g key={deg}>
                    <rect
                      x={cx - 4.5}
                      y={cy - 4.5}
                      width="9"
                      height="9"
                      rx="1.8"
                      fill={shellDeepFill}
                      stroke={layerStroke('collar')}
                      strokeWidth="1.2"
                    />
                    <circle cx={cx} cy={cy} r="1.6" fill={palette.accent} />
                  </g>
                );
              })}
            </g>

            {/* LAYER 03: Counter-Rotating Magnetic Containment Stator Rings */}
            <g
              transform={`translate(${xContainment}, ${axisY})`}
              opacity={layerOpacity('containment')}
              onMouseEnter={() => setHoveredLayer('containment')}
              onMouseLeave={() => setHoveredLayer(null)}
              onClick={() =>
                setSelectedLayer((prev) => (prev === 'containment' ? null : 'containment'))
              }
              className="cursor-pointer transition-opacity duration-200"
            >
              <ellipse
                cx="-7"
                cy="0"
                rx="30"
                ry="72"
                fill="none"
                stroke={lineSecondary}
                strokeWidth="1.2"
              />
              <ellipse
                cx="-7"
                cy="0"
                rx="26"
                ry="64"
                fill="none"
                stroke={palette.accent}
                strokeWidth="2"
                strokeDasharray="18 14"
                className="gn-bp-dash-fwd"
                filter={`url(#${glowFilterId})`}
              />
              <ellipse
                cx="9"
                cy="0"
                rx="25"
                ry="60"
                fill="none"
                stroke={layerStroke('containment')}
                strokeWidth="1.3"
              />
              <ellipse
                cx="9"
                cy="0"
                rx="21"
                ry="50"
                fill="none"
                stroke={palette.bright}
                strokeWidth="1.6"
                strokeDasharray="12 16"
                className="gn-bp-dash-rev"
              />
            </g>

            {/* LAYER 04: Central TD-Blanket & Topological Defect Core */}
            <g
              transform={`translate(${xCore}, ${axisY})`}
              opacity={layerOpacity('core')}
              onMouseEnter={() => setHoveredLayer('core')}
              onMouseLeave={() => setHoveredLayer(null)}
              onClick={() => setSelectedLayer((prev) => (prev === 'core' ? null : 'core'))}
              className="cursor-pointer transition-opacity duration-200"
            >
              {/* Luminous ambient plasma bloom */}
              <circle
                cx="0"
                cy="0"
                r="56"
                fill={`url(#${coreGradId})`}
                className="gn-bp-pulse"
              />
              {/* Topological containment cage */}
              <ellipse
                cx="0"
                cy="0"
                rx="20"
                ry="44"
                fill="none"
                stroke={layerStroke('core')}
                strokeWidth="1.3"
                strokeDasharray="5 4"
              />
              <ellipse
                cx="0"
                cy="0"
                rx="36"
                ry="22"
                fill="none"
                stroke={palette.accent}
                strokeWidth="1.2"
                opacity="0.85"
                className="gn-bp-dash-fwd"
                strokeDasharray="14 10"
              />
              {/* Central luminous solar furnace core sphere */}
              <circle
                cx="0"
                cy="0"
                r="23"
                fill={shellDeepFill}
                stroke={palette.accent}
                strokeWidth="2"
              />
              <circle
                cx="0"
                cy="0"
                r="17"
                fill={`url(#${coreGradId})`}
                filter={`url(#${glowFilterId})`}
                className="gn-bp-pulse"
              />
              <circle cx="0" cy="0" r="6.5" fill={palette.bright} />
            </g>

            {/* LAYER 05: Primary 8-Blade GN-Condenser Turbine */}
            <g
              transform={`translate(${xTurbine}, ${axisY})`}
              opacity={layerOpacity('turbine')}
              onMouseEnter={() => setHoveredLayer('turbine')}
              onMouseLeave={() => setHoveredLayer(null)}
              onClick={() => setSelectedLayer((prev) => (prev === 'turbine' ? null : 'turbine'))}
              className="cursor-pointer transition-opacity duration-200"
            >
              <ellipse
                cx="0"
                cy="0"
                rx="28"
                ry="68"
                fill={shellFill}
                stroke={layerStroke('turbine')}
                strokeWidth="1.4"
              />
              <ellipse
                cx="0"
                cy="0"
                rx="18"
                ry="44"
                fill="none"
                stroke={palette.bright}
                strokeWidth="1.5"
                strokeDasharray="14 10.6"
                className="gn-bp-dash-rev"
              />
              {/* 8 Foreshortened Radial Turbine Focusing Blades */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const x1 = Math.cos(rad) * 10;
                const y1 = Math.sin(rad) * 24;
                const x2 = Math.cos(rad) * 25;
                const y2 = Math.sin(rad) * 61;
                return (
                  <line
                    key={deg}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={activeLayerId === 'turbine' ? palette.bright : palette.accent}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                );
              })}
              <ellipse
                cx="0"
                cy="0"
                rx="10"
                ry="24"
                fill={shellDeepFill}
                stroke={layerStroke('turbine')}
                strokeWidth="1.4"
              />
            </g>

            {/* LAYER 06: Front Emitter Aperture & Optical Focusing Bezel */}
            <g
              transform={`translate(${xAperture}, ${axisY})`}
              opacity={layerOpacity('aperture')}
              onMouseEnter={() => setHoveredLayer('aperture')}
              onMouseLeave={() => setHoveredLayer(null)}
              onClick={() => setSelectedLayer((prev) => (prev === 'aperture' ? null : 'aperture'))}
              className="cursor-pointer transition-opacity duration-200"
            >
              {/* Forward collimated particle beam cone */}
              <path
                d="M 12,-28 L 76,-44 L 76,44 L 12,28 Z"
                fill={`url(#${coreGradId})`}
                opacity="0.34"
              />
              {/* Bezel barrel */}
              <path
                d="M -16,-64 L 12,-54 A 24,54 0 0 1 12,54 L -16,64 A 27,64 0 0 1 -16,-64 Z"
                fill={shellFill}
                stroke={layerStroke('aperture')}
                strokeWidth="1.5"
              />
              <ellipse
                cx="12"
                cy="0"
                rx="24"
                ry="54"
                fill={shellDeepFill}
                stroke={layerStroke('aperture')}
                strokeWidth="1.6"
              />
              <ellipse
                cx="12"
                cy="0"
                rx="16"
                ry="36"
                fill="none"
                stroke={palette.accent}
                strokeWidth="1.8"
                filter={`url(#${glowFilterId})`}
              />
              <ellipse
                cx="12"
                cy="0"
                rx="8"
                ry="18"
                fill={`url(#${coreGradId})`}
                className="gn-bp-pulse"
              />
              {/* 4 Cardinal Emitter Alignment Notches */}
              {[0, 90, 180, 270].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const x1 = 12 + Math.cos(rad) * 18;
                const y1 = Math.sin(rad) * 41;
                const x2 = 12 + Math.cos(rad) * 24;
                const y2 = Math.sin(rad) * 54;
                return (
                  <line
                    key={deg}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={palette.bright}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>

            {/* Technical Callout Leader Lines Tracking Exploded Components */}
            {showCallouts &&
              BLUEPRINT_LAYERS.map((layer) => {
                const lx = getX(layer);
                const anchorY = axisY + layer.calloutAnchorOffsetY;
                const isTop = layer.calloutSide === 'top';
                const elbowY = isTop ? layer.calloutY + 14 : layer.calloutY - 14;
                const isHighlighted = activeLayerId === layer.id;
                const strokeColor = isHighlighted ? palette.accent : lineSecondary;

                return (
                  <g
                    key={layer.id}
                    opacity={!activeLayerId || isHighlighted ? 1 : 0.35}
                    onMouseEnter={() => setHoveredLayer(layer.id)}
                    onMouseLeave={() => setHoveredLayer(null)}
                    onClick={() =>
                      setSelectedLayer((prev) => (prev === layer.id ? null : layer.id))
                    }
                    className="cursor-pointer transition-opacity duration-200"
                  >
                    <circle
                      cx={lx}
                      cy={anchorY}
                      r={isHighlighted ? 3.2 : 2.2}
                      fill={isHighlighted ? palette.accent : linePrimary}
                    />
                    <polyline
                      points={`${lx},${anchorY} ${lx},${elbowY} ${lx + 12},${layer.calloutY}`}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isHighlighted ? '1.3' : '0.9'}
                    />
                    <text
                      x={lx + 16}
                      y={layer.calloutY + 3}
                      fill={isHighlighted ? palette.accent : linePrimary}
                      fontSize="9.5"
                      fontWeight={isHighlighted ? '700' : '500'}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {layer.code} · {layer.name.toUpperCase()}
                    </text>
                  </g>
                );
              })}

            {/* Bottom drafting spec strip */}
            <text
              x="28"
              y="398"
              fill={lineSecondary}
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1"
            >
              SCALE 1:4 · AXIAL EXPLOSION {explodePct}%
            </text>
            <text
              x="692"
              y="398"
              textAnchor="end"
              fill={lineSecondary}
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1"
            >
              CELESTIAL ENGINEERING · RΛZΞTH LAB
            </text>
          </svg>
        </div>

        {/* Focused Sub-Assembly Telemetry Bar */}
        <div className="rounded-2xl neu-inset-sm px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="font-mono text-[10.5px] tracking-[0.14em]" style={{ color: palette.accent }}>
              ASSEMBLY {activeLayer.code} · {activeLayer.name.toUpperCase()}
            </p>
            <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
              {activeLayer.role}
            </p>
          </div>
          <span className="font-mono text-[10.5px] text-[var(--ink-muted)] shrink-0 sm:text-right">
            {activeLayer.spec}
          </span>
        </div>
      </div>

      {/* Right 5 cols: Blueprint Controls & 6-Part Assembly Manifest */}
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-2">
          <p className="font-mono text-[11px] text-[var(--accent-main)]">
            Experiment 04 · Interactive CAD Schematic
          </p>
          <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
            GN-001R Exploded Blueprint
          </h3>
          <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
            Inspect the coaxial solar furnace assembly across six mechanical layers. Drag the
            separation slider, toggle auto-cycling, or click any assembly to isolate its geometry.
          </p>
        </div>

        {/* Explode Separation Slider + Auto-Cycle */}
        <div className="space-y-4 pt-3 border-t border-[var(--border-hairline)]">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--ink-secondary)]">Axial separation</span>
              <span className="font-mono text-[var(--ink-primary)] tabular-nums">
                {explodePct}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={explodePct}
              onChange={(e) => {
                setAutoAnimate(false);
                setExplodePct(Number(e.target.value));
              }}
              aria-label="Axial exploded view separation percentage"
              className="w-full accent-[var(--accent-main)] cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAutoAnimate((prev) => !prev)}
              aria-pressed={autoAnimate}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                autoAnimate
                  ? 'neu-inset-sm text-[var(--accent-main)] font-semibold'
                  : 'neu-btn text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {autoAnimate ? 'Auto-Cycle: On' : 'Auto-Cycle: Off'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoAnimate(false);
                setExplodePct((prev) => (prev > 45 ? 0 : 92));
              }}
              className="min-h-[36px] px-3.5 rounded-xl text-xs font-medium neu-btn text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              {explodePct > 45 ? 'Assemble (0%)' : 'Full Explode (92%)'}
            </button>
            <button
              type="button"
              onClick={() => setShowCallouts((prev) => !prev)}
              aria-pressed={showCallouts}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                showCallouts
                  ? 'neu-inset-sm text-[var(--ink-primary)] font-semibold'
                  : 'neu-btn text-[var(--ink-muted)]'
              }`}
            >
              Callouts
            </button>
            <button
              type="button"
              onClick={() => setShowStream((prev) => !prev)}
              aria-pressed={showStream}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                showStream
                  ? 'neu-inset-sm text-[var(--ink-primary)] font-semibold'
                  : 'neu-btn text-[var(--ink-muted)]'
              }`}
            >
              GN Stream
            </button>
          </div>
        </div>

        {/* Drive Output Mode */}
        <div className="space-y-2 pt-3 border-t border-[var(--border-hairline)]">
          <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
            Drive Output State
          </p>
          <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl neu-inset-sm">
            {MODE_LIST.map((m) => {
              const active = mode === m;
              const p = (isDark ? MODE_PALETTES_DARK : MODE_PALETTES_LIGHT)[m];
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  aria-pressed={active}
                  className={`min-h-[34px] rounded-xl font-mono text-[10.5px] tracking-[0.08em] transition-all cursor-pointer ${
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

        {/* 6-Part Assembly Manifest */}
        <div className="space-y-1.5 pt-3 border-t border-[var(--border-hairline)]">
          <div className="flex items-center justify-between mb-1">
            <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              Assembly Manifest
            </p>
            {selectedLayer && (
              <button
                type="button"
                onClick={() => setSelectedLayer(null)}
                className="font-mono text-[10px] text-[var(--accent-main)] hover:underline cursor-pointer"
              >
                Show all
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {BLUEPRINT_LAYERS.map((layer) => {
              const isSelected = selectedLayer === layer.id;
              const isHovered = hoveredLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onMouseEnter={() => setHoveredLayer(layer.id)}
                  onMouseLeave={() => setHoveredLayer(null)}
                  onClick={() =>
                    setSelectedLayer((prev) => (prev === layer.id ? null : layer.id))
                  }
                  aria-pressed={isSelected}
                  className={`text-left px-3 py-2 rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? 'neu-inset-sm text-[var(--ink-primary)]'
                      : isHovered
                        ? 'neu-surface-sm text-[var(--ink-primary)]'
                        : 'hover:bg-[var(--surface-subtle)]/50 text-[var(--ink-secondary)]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono text-[10px] font-semibold tabular-nums"
                      style={{ color: isSelected || isHovered ? palette.accent : undefined }}
                    >
                      {layer.code}
                    </span>
                    <span className="text-xs font-medium truncate">{layer.name}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
