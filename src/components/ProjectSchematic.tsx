import { useMemo } from 'react';
import type { ProjectItem } from '../data/razethData';
import { RazethMark } from './RazethMark';
import mcsBlueprintSvg from '../assets/images/ministry-of-civil-service-blueprint.svg';
import {
  getThemedBlueprintDataUrl,
  type BlueprintProfile,
} from '../utils/blueprintProfiles';

interface ProjectSchematicProps {
  type: ProjectItem['schematic'];
  expanded?: boolean;
  blueprintProfile?: BlueprintProfile;
}

const BLUEPRINT_BG_CLASSES: Record<BlueprintProfile, string> = {
  blueprint: 'bg-[#0b1c36]',
  obsidian: 'bg-[#0b0b0d]',
  platinum: 'bg-[#e8ebf0]',
};

/**
 * Original geometric architectural schematics tailored to each domain.
 * For the 'identity' slot, displays the exact provided Razeth monogram SVG with plain text wordmark.
 * For the 'hr' slot, displays the symmetrical Ministry of Civil Service building blueprint SVG.
 */
export function ProjectSchematic({
  type,
  expanded = false,
  blueprintProfile = 'blueprint',
}: ProjectSchematicProps) {
  const stroke = 'var(--border-strong)';
  const accent = 'var(--accent-main)';
  const ink = 'var(--ink-secondary)';

  const hrSrc = useMemo(() => {
    if (blueprintProfile === 'blueprint') return mcsBlueprintSvg;
    return getThemedBlueprintDataUrl(blueprintProfile);
  }, [blueprintProfile]);

  if (type === 'identity') {
    return (
      <div className="w-full h-44 bg-[var(--surface-subtle)] border-b border-[var(--border-hairline)] flex flex-col items-center justify-center gap-3 px-8 py-6 overflow-hidden">
        <RazethMark size={86} className="shrink-0" />
        <span className="font-display text-xs font-bold tracking-[0.38em] text-[var(--ink-primary)] pl-[0.38em]">
          RΛZΞTH
        </span>
      </div>
    );
  }

  if (type === 'hr') {
    return (
      <div
        className={`w-full ${
          expanded ? 'aspect-[1200/820]' : 'h-44'
        } ${BLUEPRINT_BG_CLASSES[blueprintProfile]} border-b border-[var(--border-hairline)] flex items-center justify-center overflow-hidden transition-colors duration-200`}
      >
        <img
          src={hrSrc}
          alt={`Symmetrical architectural blueprint vector sketch of the Ministry of Civil Service building (${blueprintProfile} profile)`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain block"
        />
      </div>
    );
  }

  return (
    <div className="w-full h-44 bg-[var(--surface-subtle)] border-b border-[var(--border-hairline)] flex items-center justify-center p-6 overflow-hidden">
      <svg
        viewBox="0 0 320 140"
        className="w-full h-full max-w-[300px]"
        fill="none"
        aria-hidden="true"
      >
        {type === 'pharmacy' && (
          <>
            <rect x="24" y="26" width="66" height="88" stroke={stroke} strokeWidth="1.2" />
            <rect x="127" y="26" width="66" height="88" stroke={accent} strokeWidth="1.25" />
            <rect x="230" y="26" width="66" height="88" stroke={stroke} strokeWidth="1.2" />
            <line x1="90" y1="54" x2="127" y2="54" stroke={ink} strokeWidth="1" />
            <line x1="193" y1="86" x2="230" y2="86" stroke={ink} strokeWidth="1" />
            <line x1="36" y1="48" x2="78" y2="48" stroke={stroke} strokeWidth="1" />
            <line x1="36" y1="68" x2="78" y2="68" stroke={stroke} strokeWidth="1" />
            <line x1="36" y1="88" x2="64" y2="88" stroke={stroke} strokeWidth="1" />
            <line x1="139" y1="48" x2="181" y2="48" stroke={ink} strokeWidth="1.2" />
            <line x1="139" y1="68" x2="181" y2="68" stroke={accent} strokeWidth="1.5" />
            <line x1="139" y1="88" x2="167" y2="88" stroke={stroke} strokeWidth="1" />
            <rect x="242" y="42" width="42" height="14" stroke={stroke} strokeWidth="1" />
            <rect x="242" y="66" width="42" height="14" stroke={stroke} strokeWidth="1" />
            <rect x="242" y="90" width="22" height="10" fill={accent} opacity="0.85" />
          </>
        )}

        {type === 'auth' && (
          <>
            <circle cx="160" cy="70" r="48" stroke={stroke} strokeWidth="1" strokeDasharray="4 6" />
            <circle cx="160" cy="70" r="30" stroke={ink} strokeWidth="1.2" />
            <polygon points="160,52 176,61 176,79 160,88 144,79 144,61" stroke={accent} strokeWidth="1.5" />
            <circle cx="160" cy="70" r="4" fill={accent} />
            <line x1="40" y1="70" x2="112" y2="70" stroke={stroke} strokeWidth="1" />
            <line x1="208" y1="70" x2="280" y2="70" stroke={stroke} strokeWidth="1" />
            <circle cx="40" cy="70" r="4" fill={ink} />
            <circle cx="280" cy="70" r="4" fill={ink} />
          </>
        )}

        {type === 'frontend' && (
          <>
            <rect x="28" y="20" width="264" height="100" stroke={stroke} strokeWidth="1.2" />
            <line x1="28" y1="42" x2="292" y2="42" stroke={stroke} strokeWidth="1" />
            <line x1="92" y1="42" x2="92" y2="120" stroke={stroke} strokeWidth="1" />
            <rect x="40" y="54" width="40" height="8" fill={accent} opacity="0.9" />
            <rect x="40" y="70" width="32" height="6" fill={stroke} />
            <rect x="40" y="84" width="36" height="6" fill={stroke} />
            <line x1="108" y1="62" x2="274" y2="62" stroke={ink} strokeWidth="1" />
            <line x1="108" y1="80" x2="274" y2="80" stroke={stroke} strokeWidth="1" />
            <line x1="108" y1="98" x2="274" y2="98" stroke={stroke} strokeWidth="1" />
          </>
        )}

        {type === 'utilities' && (
          <>
            <line x1="24" y1="70" x2="296" y2="70" stroke={stroke} strokeWidth="1" strokeDasharray="3 5" />
            <rect x="34" y="48" width="54" height="44" stroke={stroke} strokeWidth="1.2" />
            <rect x="133" y="40" width="54" height="60" stroke={accent} strokeWidth="1.4" />
            <rect x="232" y="48" width="54" height="44" stroke={ink} strokeWidth="1.2" />
            <line x1="88" y1="70" x2="133" y2="70" stroke={ink} strokeWidth="1.2" />
            <line x1="187" y1="70" x2="232" y2="70" stroke={accent} strokeWidth="1.4" />
            <circle cx="160" cy="70" r="5" fill={accent} />
          </>
        )}

        {type === 'graphics' && (
          <>
            <ellipse cx="160" cy="70" rx="112" ry="30" transform="rotate(-14 160 70)" stroke={stroke} strokeWidth="1" />
            <circle cx="160" cy="70" r="42" stroke={ink} strokeWidth="1.2" />
            <path d="M126 94 A 42 42 0 0 0 198 52" stroke={accent} strokeWidth="2.2" />
            <circle cx="268" cy="44" r="4" fill={ink} />
          </>
        )}
      </svg>
    </div>
  );
}
