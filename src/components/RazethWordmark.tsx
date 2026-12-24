interface RazethWordmarkProps {
  className?: string;
  height?: number;
  preserveOriginalColors?: boolean;
}

/**
 * Exact geometry from /src/assets/images/razeth-wordmark-plain.svg
 * Preserves the updated RΛZΞTH viewBox, transforms, and vector paths verbatim.
 */
export function RazethWordmark({
  className = '',
  height = 18,
  preserveOriginalColors = false,
}: RazethWordmarkProps) {
  const crimson = preserveOriginalColors ? '#B91030' : 'var(--logo-crimson)';
  const platinum = preserveOriginalColors ? '#E5E4E2' : 'var(--logo-platinum)';
  const width = Math.round((height * 2140) / 392);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-60 -60 2140 392"
      width={width}
      height={height}
      role="img"
      aria-label="RAZETH"
      className={className}
    >
      <g transform="translate(0 0)">
        <path
          fill={platinum}
          d="M26.00,0.00 L0.00,49.00 L234.00,49.00 L237.65,49.08 L241.11,49.33 L244.36,49.74 L247.39,50.33 L250.19,51.08 L252.76,52.01 L255.07,53.10 L257.12,54.38 L258.91,55.82 L260.42,57.45 L261.63,59.25 L262.55,61.23 L263.15,63.40 L263.44,65.75 L263.39,68.28 L263.00,71.00 L262.15,73.94 L261.08,76.75 L259.81,79.43 L258.34,81.97 L256.67,84.35 L254.81,86.57 L252.75,88.63 L250.50,90.50 L248.06,92.19 L245.44,93.68 L242.64,94.96 L239.66,96.03 L236.50,96.88 L233.17,97.50 L229.67,97.87 L226.00,98.00 L102.00,98.00 L11.00,272.00 L89.00,272.00 L147.00,161.00 L230.00,161.00 L239.37,160.20 L248.36,158.94 L256.93,157.20 L265.09,154.98 L272.82,152.30 L280.10,149.13 L286.91,145.49 L293.25,141.38 L299.10,136.78 L304.43,131.69 L309.25,126.13 L313.53,120.08 L317.26,113.54 L320.43,106.52 L323.01,99.00 L325.00,91.00 L326.68,80.75 L327.23,71.01 L326.69,61.81 L325.06,53.16 L322.38,45.08 L318.67,37.60 L313.95,30.73 L308.25,24.50 L301.59,18.93 L293.98,14.03 L285.47,9.83 L276.06,6.34 L265.79,3.60 L254.67,1.61 L242.73,0.41 L230.00,0.00Z "
        />
        <path
          fill={crimson}
          d="M157.00,172.00 L224.00,272.00 L309.00,272.00 L230.00,172.00Z "
        />
      </g>
      <g transform="translate(377 0)">
        <path fill={crimson} d="M141 0L283 272H205L141 150L77 272H0Z" />
      </g>
      <g transform="translate(700 0)">
        <path fill={platinum} d="M0 0H283V50L113 222H283V272H0V222L170 50H0Z" />
      </g>
      <g transform="translate(1023 0)">
        <g fill={crimson}>
          <rect x="0" y="0" width="283" height="50" />
          <rect x="0" y="111" width="283" height="50" />
          <rect x="0" y="222" width="283" height="50" />
        </g>
      </g>
      <g transform="translate(1346 0)">
        <path fill={platinum} d="M0 0H283V50H166.5V272H116.5V50H0Z" />
      </g>
      <g transform="translate(1669 0)">
        <path fill={crimson} d="M0 0H50V111H233V0H283V272H233V161H50V272H0V0Z" />
      </g>
    </svg>
  );
}
