interface OrbitalFallbackProps {
  isDark?: boolean;
}

export function OrbitalFallback({ isDark = true }: OrbitalFallbackProps) {
  const ringStroke = isDark ? '#52525b' : '#9ca3af';
  const bodyCore = isDark ? '#0e0e12' : '#d8dce3';
  const bodyShade = isDark ? '#050506' : '#a7aeb8';

  return (
    <div
      className="relative w-full h-full flex items-center justify-center select-none"
      aria-hidden="true"
    >
      <svg viewBox="0 0 420 420" className="w-full max-w-[440px] h-auto">
        <defs>
          <radialGradient id="razeth-globe-grad" cx="35%" cy="32%" r="68%">
            <stop offset="0%" stopColor={isDark ? '#2c2f38' : '#ffffff'} />
            <stop offset="55%" stopColor={bodyCore} />
            <stop offset="100%" stopColor={bodyShade} />
          </radialGradient>
          <radialGradient id="razeth-atmo-grad" cx="50%" cy="50%" r="50%">
            <stop offset="68%" stopColor="rgba(184,16,50,0)" />
            <stop offset="86%" stopColor="rgba(184,16,50,0.28)" />
            <stop offset="100%" stopColor="rgba(201,205,210,0)" />
          </radialGradient>
        </defs>

        <circle cx="210" cy="210" r="158" fill="url(#razeth-atmo-grad)" />
        <ellipse
          cx="210"
          cy="210"
          rx="186"
          ry="58"
          transform="rotate(-18 210 210)"
          fill="none"
          stroke={ringStroke}
          strokeWidth="1"
          opacity="0.7"
        />
        <ellipse
          cx="210"
          cy="210"
          rx="156"
          ry="156"
          fill="none"
          stroke={ringStroke}
          strokeWidth="0.75"
          strokeDasharray="4 8"
          opacity="0.45"
        />
        <circle
          cx="210"
          cy="210"
          r="116"
          fill="url(#razeth-globe-grad)"
          stroke={isDark ? '#3a3d47' : '#9aa1ad'}
          strokeWidth="1"
        />
        <path
          d="M 110 245 A 116 116 0 0 0 322 184"
          fill="none"
          stroke="#b81032"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.85"
        />
        <ellipse
          cx="210"
          cy="210"
          rx="186"
          ry="58"
          transform="rotate(-18 210 210)"
          fill="none"
          stroke="#b81032"
          strokeWidth="1.5"
          strokeDasharray="85 500"
          strokeDashoffset="40"
        />
        <circle cx="352" cy="146" r="4" fill="#c9cdd2" />
      </svg>
    </div>
  );
}
