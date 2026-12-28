import { BadgeDefinition } from '../types';

interface BadgeEmblemProps {
  badge: BadgeDefinition;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const TIER_STYLES: Record<
  BadgeDefinition['tier'],
  { stroke: string; fill: string; rim: string }
> = {
  Bronze: { stroke: '#C28D60', fill: '#2B2118', rim: '#8C623E' },
  Silver: { stroke: '#C4CCD9', fill: '#1E232B', rim: '#7E8796' },
  Gold: { stroke: '#D4B06A', fill: '#262013', rim: '#A38142' },
  Obsidian: { stroke: '#EAE2CE', fill: '#14171D', rim: '#C9A25B' },
};

export function BadgeEmblem({ badge, unlocked, size = 'md' }: BadgeEmblemProps) {
  const dim = size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-20 h-20' : 'w-14 h-14';
  const palette = unlocked
    ? TIER_STYLES[badge.tier]
    : { stroke: '#4E5460', fill: '#14171C', rim: '#2A2F38' };

  return (
    <div
      className={`${dim} relative flex items-center justify-center shrink-0 transition-transform duration-200 ${
        unlocked ? 'opacity-100' : 'opacity-55'
      }`}
      aria-label={`${badge.name} badge (${unlocked ? 'unlocked' : 'locked'})`}
    >
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
        {/* Outer octagonal engraved seal */}
        <polygon
          points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20"
          fill={palette.fill}
          stroke={palette.rim}
          strokeWidth="1.5"
        />
        <polygon
          points="22,9 42,9 55,22 55,42 42,55 22,55 9,42 9,22"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.75"
          strokeOpacity="0.45"
        />

        {badge.motif === 'key' && (
          <g stroke={palette.stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="24" cy="32" r="7" />
            <circle cx="24" cy="32" r="2.2" fill={palette.stroke} />
            <line x1="31" y1="32" x2="48" y2="32" />
            <line x1="42" y1="32" x2="42" y2="38" />
            <line x1="47" y1="32" x2="47" y2="36" />
          </g>
        )}

        {badge.motif === 'scales' && (
          <g stroke={palette.stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="32" y1="18" x2="32" y2="46" />
            <line x1="23" y1="46" x2="41" y2="46" />
            <line x1="18" y1="24" x2="46" y2="24" />
            <path d="M18 24 L14 34 L22 34 Z" />
            <path d="M46 24 L42 34 L50 34 Z" />
          </g>
        )}

        {badge.motif === 'seal' && (
          <g stroke={palette.stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="32" cy="32" r="11" />
            <path d="M27 32 L30.5 35.5 L37.5 28" />
            <line x1="32" y1="16" x2="32" y2="19" />
            <line x1="32" y1="45" x2="32" y2="48" />
          </g>
        )}

        {badge.motif === 'lantern' && (
          <g stroke={palette.stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M27 21 H37 L40 40 H24 Z" />
            <line x1="25" y1="21" x2="39" y2="21" />
            <line x1="22" y1="40" x2="42" y2="40" />
            <path d="M28 21 C28 16 36 16 36 21" />
            <line x1="32" y1="27" x2="32" y2="34" />
          </g>
        )}

        {badge.motif === 'compass' && (
          <g stroke={palette.stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="32" cy="32" r="13" />
            <polygon points="32,21 36,32 32,43 28,32" fill={palette.stroke} fillOpacity="0.2" />
            <circle cx="32" cy="32" r="1.8" fill={palette.stroke} />
          </g>
        )}

        {badge.motif === 'crown' && (
          <g stroke={palette.stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 40 L20 24 L27 31 L32 21 L37 31 L44 24 L46 40 Z" />
            <line x1="18" y1="44" x2="46" y2="44" />
          </g>
        )}

        {badge.motif === 'dossier' && (
          <g stroke={palette.stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 22 H28 L31 26 H45 V43 H19 Z" />
            <line x1="24" y1="33" x2="40" y2="33" />
            <line x1="24" y1="38" x2="34" y2="38" />
          </g>
        )}

        {badge.motif === 'chronometer' && (
          <g stroke={palette.stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="32" cy="34" r="11" />
            <line x1="28" y1="18" x2="36" y2="18" />
            <line x1="32" y1="18" x2="32" y2="23" />
            <polyline points="32,28 32,34 37,37" />
          </g>
        )}
      </svg>
    </div>
  );
}
