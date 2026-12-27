import { useId, type CSSProperties } from 'react';

interface GundamTechBackdropProps {
  isDark: boolean;
}

interface FloatingParticle {
  id: number;
  left: string;
  bottom: string;
  size: number;
  driftX: string;
  driftY: string;
  duration: string;
  delay: string;
}

const GN_MIST_PARTICLES: FloatingParticle[] = [
  { id: 0, left: '16%', bottom: '18%', size: 2.5, driftX: '-8px', driftY: '-96px', duration: '4.6s', delay: '-0.8s' },
  { id: 1, left: '26%', bottom: '12%', size: 3, driftX: '6px', driftY: '-118px', duration: '5.4s', delay: '-2.1s' },
  { id: 2, left: '37%', bottom: '20%', size: 2, driftX: '-5px', driftY: '-104px', duration: '4.9s', delay: '-3.5s' },
  { id: 3, left: '49%', bottom: '10%', size: 3.2, driftX: '4px', driftY: '-128px', duration: '5.8s', delay: '-1.3s' },
  { id: 4, left: '61%', bottom: '16%', size: 2.2, driftX: '9px', driftY: '-110px', duration: '4.4s', delay: '-2.9s' },
  { id: 5, left: '72%', bottom: '14%', size: 2.8, driftX: '-6px', driftY: '-116px', duration: '5.2s', delay: '-0.4s' },
  { id: 6, left: '83%', bottom: '22%', size: 2, driftX: '8px', driftY: '-92px', duration: '4.7s', delay: '-3.9s' },
  { id: 7, left: '22%', bottom: '34%', size: 2, driftX: '5px', driftY: '-84px', duration: '4.2s', delay: '-1.7s' },
  { id: 8, left: '78%', bottom: '32%', size: 2.4, driftX: '-7px', driftY: '-88px', duration: '5.0s', delay: '-2.6s' },
  { id: 9, left: '54%', bottom: '26%', size: 2, driftX: '-4px', driftY: '-102px', duration: '4.5s', delay: '-4.1s' },
];

export function GundamTechBackdrop({ isDark }: GundamTechBackdropProps) {
  const uid = useId().replace(/:/g, '');
  const hexPatternId = `gundam-hex-${uid}`;
  const hexMaskId = `gundam-hex-mask-${uid}`;
  const maskGradId = `gundam-mask-grad-${uid}`;

  const accent = isDark ? '#e01a42' : '#b81032';
  const accentSoft = isDark ? 'rgba(224, 26, 66, 0.52)' : 'rgba(184, 16, 50, 0.44)';
  const gridStroke = isDark ? 'rgba(205, 212, 226, 0.14)' : 'rgba(20, 24, 34, 0.13)';
  const ringMuted = isDark ? 'rgba(205, 212, 226, 0.24)' : 'rgba(20, 24, 34, 0.2)';
  const bracketStroke = isDark ? 'rgba(224, 26, 66, 0.65)' : 'rgba(184, 16, 50, 0.58)';

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* 1. Deep hangar cockpit radial well */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 48%, rgba(220, 20, 60, 0.22) 0%, rgba(28, 31, 40, 0.94) 48%, #101218 100%)'
            : 'radial-gradient(circle at 50% 48%, rgba(184, 16, 50, 0.14) 0%, rgba(232, 235, 240, 0.94) 50%, #d7dce6 100%)',
        }}
      />

      {/* 2. Hover-intensified GN-Condenser core aura behind the head */}
      <div
        className="gundam-tech-aura absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 50%, rgba(255, 42, 85, 0.34) 0%, rgba(200, 18, 54, 0.12) 38%, transparent 68%)'
            : 'radial-gradient(circle at 50% 50%, rgba(200, 18, 54, 0.24) 0%, rgba(184, 16, 50, 0.08) 40%, transparent 70%)',
        }}
      />

      {/* 3. Hexagonal GN-Field lattice + counter-rotating Celestial Being HUD rings */}
      <svg
        viewBox="0 0 260 260"
        className="absolute inset-0 w-full h-full"
        fill="none"
      >
        <defs>
          <pattern
            id={hexPatternId}
            width="24"
            height="20.7846"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M6 0 L18 0 L24 10.3923 L18 20.7846 L6 20.7846 L0 10.3923 Z"
              stroke={gridStroke}
              strokeWidth="0.7"
              fill="none"
            />
          </pattern>
          <radialGradient id={maskGradId} cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="62%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <mask id={hexMaskId}>
            <rect width="260" height="260" fill={`url(#${maskGradId})`} />
          </mask>
        </defs>

        {/* Hexagonal armor / GN-field mesh */}
        <rect
          width="260"
          height="260"
          fill={`url(#${hexPatternId})`}
          mask={`url(#${hexMaskId})`}
        />

        {/* Subtle orthogonal calibration axes */}
        <line
          x1="14"
          y1="130"
          x2="246"
          y2="130"
          stroke={ringMuted}
          strokeWidth="0.7"
          strokeDasharray="2 6"
        />
        <line
          x1="130"
          y1="14"
          x2="130"
          y2="246"
          stroke={ringMuted}
          strokeWidth="0.7"
          strokeDasharray="2 6"
        />

        {/* Outer rotating azimuth ring (clockwise) */}
        <g className="gundam-hud-cw" style={{ transformOrigin: '130px 130px' }}>
          <circle
            cx="130"
            cy="130"
            r="105"
            stroke={ringMuted}
            strokeWidth="0.9"
            strokeDasharray="2 7.163"
          />
          <circle
            cx="130"
            cy="130"
            r="98"
            stroke={accentSoft}
            strokeWidth="1.35"
            strokeDasharray="34 68.625"
            strokeLinecap="round"
          />
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1="130"
              y1="21"
              x2="130"
              y2="28"
              stroke={accent}
              strokeWidth="1.4"
              strokeLinecap="round"
              transform={`rotate(${deg} 130 130)`}
            />
          ))}
        </g>

        {/* Inner counter-rotating orbital condenser ring */}
        <g className="gundam-hud-ccw" style={{ transformOrigin: '130px 130px' }}>
          <circle
            cx="130"
            cy="130"
            r="79"
            stroke={ringMuted}
            strokeWidth="0.85"
            strokeDasharray="14 17.023"
          />
          {[45, 135, 225, 315].map((deg) => (
            <circle
              key={deg}
              cx="130"
              cy="51"
              r="2"
              fill={accent}
              opacity="0.85"
              transform={`rotate(${deg} 130 130)`}
            />
          ))}
        </g>

        {/* Corner optical viewfinder brackets */}
        <g stroke={bracketStroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 30 V16 H30" />
          <path d="M230 16 H244 V30" />
          <path d="M16 230 V244 H30" />
          <path d="M230 244 H244 V230" />
        </g>
      </svg>

      {/* 4. Subtle holographic calibration scanline */}
      <div
        className="gundam-tech-scanline absolute inset-x-0 h-14"
        style={{
          background: isDark
            ? 'linear-gradient(to bottom, transparent 0%, rgba(224, 26, 66, 0.16) 50%, transparent 100%)'
            : 'linear-gradient(to bottom, transparent 0%, rgba(184, 16, 50, 0.12) 50%, transparent 100%)',
        }}
      />

      {/* 5. Rising luminous GN particles drifting upward */}
      {GN_MIST_PARTICLES.map((p) => {
        const style = {
          left: p.left,
          bottom: p.bottom,
          width: `${p.size}px`,
          height: `${p.size}px`,
          backgroundColor: isDark ? '#ff6b8a' : '#c81236',
          boxShadow: isDark
            ? '0 0 8px rgba(255, 56, 96, 0.9), 0 0 2px #ffffff'
            : '0 0 6px rgba(184, 16, 50, 0.65)',
          '--gn-mist-x': p.driftX,
          '--gn-mist-y': p.driftY,
          '--gn-mist-dur': p.duration,
          '--gn-mist-delay': p.delay,
        } as CSSProperties;
        return (
          <span
            key={p.id}
            className="gundam-gn-mote absolute rounded-full"
            style={style}
          />
        );
      })}

      {/* 6. Soft recessed vignette edge so foreground reads cleanly */}
      <div
        className="absolute inset-0 rounded-2xl"
        style={{
          boxShadow: isDark
            ? 'inset 0 0 24px rgba(5, 6, 9, 0.72)'
            : 'inset 0 0 20px rgba(130, 140, 160, 0.3)',
        }}
      />
    </div>
  );
}
