interface RazethMarkProps {
  className?: string;
  size?: number;
  showCircle?: boolean;
  /** Render using original verbatim SVG colors (#E5E4E2 / #B91030) instead of theme-adapted platinum ink */
  preserveOriginalColors?: boolean;
}

/**
 * Exact geometry from /src/assets/images/razeth-logo-R-in-A.svg
 * Preserves the original 512x512 viewBox, circle ring, crimson A, and platinum R paths verbatim.
 */
export function RazethMark({
  className = '',
  size = 28,
  showCircle = true,
  preserveOriginalColors = false,
}: RazethMarkProps) {
  const crimson = preserveOriginalColors ? '#B91030' : 'var(--logo-crimson)';
  const platinum = preserveOriginalColors ? '#E5E4E2' : 'var(--logo-platinum)';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      role="img"
      aria-label="Razeth monogram"
      className={className}
    >
      {showCircle && (
        <circle
          cx="256"
          cy="256"
          r="250"
          fill="none"
          stroke={crimson}
          strokeWidth="6"
        />
      )}
      <path
        fill={crimson}
        d="M213.49,105.77 L293.36,105.77 L293.40,105.77 L298.60,105.94 L256.00,24.00Z M370.93,245.08 L365.92,249.85 L365.83,249.93 L359.76,254.70 L359.67,254.77 L353.09,259.04 L353.00,259.10 L345.93,262.87 L345.84,262.92 L338.29,266.20 L338.20,266.23 L330.18,269.02 L330.10,269.05 L321.63,271.34 L321.55,271.36 L312.65,273.17 L312.58,273.18 L305.16,274.22 L364.98,389.27 L445.90,389.27Z "
      />
      <path
        fill={platinum}
        d="M81.67,107.02 L54.68,157.86 L297.51,157.86 L301.30,157.95 L304.89,158.21 L308.26,158.64 L311.40,159.24 L314.31,160.02 L316.97,160.98 L319.37,162.12 L321.51,163.44 L323.36,164.94 L324.92,166.63 L326.18,168.50 L327.13,170.56 L327.76,172.81 L328.05,175.24 L328.00,177.87 L327.60,180.69 L326.71,183.74 L325.61,186.66 L324.30,189.45 L322.77,192.08 L321.04,194.55 L319.10,196.86 L316.96,198.99 L314.63,200.93 L312.10,202.68 L309.38,204.22 L306.47,205.56 L303.38,206.67 L300.10,207.55 L296.64,208.19 L293.01,208.58 L289.21,208.71 L160.53,208.71 L66.10,389.27 L147.04,389.27 L207.23,274.09 L293.36,274.09 L303.08,273.26 L312.41,271.95 L321.31,270.14 L329.77,267.85 L337.79,265.06 L345.34,261.78 L352.42,258.00 L358.99,253.72 L365.06,248.95 L370.60,243.68 L375.60,237.90 L380.04,231.62 L383.91,224.84 L387.19,217.55 L389.87,209.75 L391.94,201.45 L393.68,190.81 L394.26,180.71 L393.69,171.15 L392.00,162.18 L389.22,153.80 L385.37,146.03 L380.48,138.91 L374.56,132.44 L367.64,126.66 L359.75,121.57 L350.92,117.21 L341.16,113.60 L330.50,110.75 L318.96,108.69 L306.57,107.44 L293.36,107.02Z "
      />
    </svg>
  );
}
