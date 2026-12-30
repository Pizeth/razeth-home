import mcsBlueprintRaw from '../assets/images/ministry-of-civil-service-blueprint.svg?raw';

export type BlueprintProfile = 'blueprint' | 'obsidian' | 'platinum';

export interface BlueprintProfileOption {
  id: BlueprintProfile;
  label: string;
  filename: string;
  bgColor: string;
  swatchBg: string;
  swatchAccent: string;
}

export const BLUEPRINT_PROFILES: BlueprintProfileOption[] = [
  {
    id: 'blueprint',
    label: 'Blueprint',
    filename: 'ministry-of-civil-service-blueprint.svg',
    bgColor: '#0b1c36',
    swatchBg: '#0c1f3a',
    swatchAccent: '#8ac4ff',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    filename: 'ministry-of-civil-service-obsidian.svg',
    bgColor: '#0b0b0d',
    swatchBg: '#0b0b0d',
    swatchAccent: '#ef4444',
  },
  {
    id: 'platinum',
    label: 'Platinum',
    filename: 'ministry-of-civil-service-platinum.svg',
    bgColor: '#e8ebf0',
    swatchBg: '#e8ebf0',
    swatchAccent: '#b91c1c',
  },
];

/**
 * Exact hex-to-hex architectural drafting palette remappings.
 * Single-pass replacement guarantees zero chained collisions and preserves
 * the original blueprint vector 100% untouched when `blueprint` is selected.
 */
const PALETTE_MAPS: Record<Exclude<BlueprintProfile, 'blueprint'>, Record<string, string>> = {
  obsidian: {
    // Drafting sheet background gradient (deep Razeth Obsidian)
    '#122b4d': '#151519',
    '#0c1f3a': '#0b0b0d',
    '#081528': '#050507',
    // Roof & Bosbok shaded architectural planes (obsidian-crimson depth)
    '#1e4a7d': '#2b1015',
    '#123055': '#190a0d',
    '#194272': '#240d12',
    '#0f2848': '#14080b',
    // Opaque wall planes (sculpted obsidian)
    '#102744': '#121216',
    '#0b1d35': '#0a0a0d',
    // Glazing tint (subtle crimson glass sheen)
    '#84c5ff': '#ef4444',
    '#2c639c': '#7f1d1d',
    // Primary & secondary drafting linework (luminous & deep Razeth Crimson)
    '#e8f4ff': '#f87171',
    '#e4f2ff': '#ef4444',
    '#d4eaff': '#dc2626',
    '#9acbf9': '#dc2626',
    '#8ec4f8': '#b91c1c',
    '#8ac4ff': '#ef4444',
    '#7ab8f5': '#dc2626',
  },
  platinum: {
    // Drafting sheet background gradient (signature Razeth Platinum #E8EBF0)
    '#122b4d': '#f2f4f8',
    '#0c1f3a': '#e8ebf0',
    '#081528': '#dce0e8',
    // Roof & Bosbok shaded architectural planes (sculpted cool platinum-crimson)
    '#1e4a7d': '#dcd6db',
    '#123055': '#d0c8ce',
    '#194272': '#d8d0d6',
    '#0f2848': '#cbc2c9',
    // Opaque wall planes (clean elevated platinum)
    '#102744': '#edf0f5',
    '#0b1d35': '#e3e7ee',
    // Glazing tint (subtle crimson architectural glass)
    '#84c5ff': '#dc2626',
    '#2c639c': '#991b1b',
    // Primary & secondary drafting linework (high-contrast deep & vivid Crimson)
    '#e8f4ff': '#991b1b',
    '#e4f2ff': '#b91c1c',
    '#d4eaff': '#dc2626',
    '#9acbf9': '#b91c1c',
    '#8ec4f8': '#dc2626',
    '#8ac4ff': '#991b1b',
    '#7ab8f5': '#dc2626',
  },
};

const HEX_PATTERN = /#[0-9a-fA-F]{6}\b/g;

export function getThemedBlueprintSvg(profile: BlueprintProfile): string {
  if (profile === 'blueprint') {
    return mcsBlueprintRaw;
  }

  const map = PALETTE_MAPS[profile];
  let svg = mcsBlueprintRaw.replace(HEX_PATTERN, (match) => {
    const key = match.toLowerCase();
    return map[key] ?? match;
  });

  // Slightly increase fine grid & annotation visibility on bright Platinum surface
  if (profile === 'platinum') {
    svg = svg
      .replace('stroke-opacity="0.065"', 'stroke-opacity="0.085"')
      .replace('stroke-opacity="0.14"', 'stroke-opacity="0.18"')
      .replace('fill-opacity="0.62"', 'fill-opacity="0.78"');
  }

  return svg;
}

export function getThemedBlueprintDataUrl(profile: BlueprintProfile): string {
  const svg = getThemedBlueprintSvg(profile);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
