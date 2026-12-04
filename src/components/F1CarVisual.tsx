import type { CarLivery } from '../data/liveries';

interface F1CarVisualProps {
  number?: string;
  driverName?: string;
  livery: CarLivery;
  compact?: boolean;
  flip?: boolean;
}

export function F1CarVisual({
  number = '55',
  driverName = 'F1 Driver',
  livery,
  compact = false,
  flip = false,
}: F1CarVisualProps) {
  return (
    <svg
      viewBox="0 0 280 86"
      className={compact ? 'h-8 w-24 shrink-0' : 'h-20 w-full'}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      role="img"
      aria-label={`${driverName} #${number} Formula 1 car`}
    >
      {/* Aero slipstream lines */}
      {!compact && (
        <g opacity="0.5">
          <line x1="8" y1="22" x2="54" y2="22" stroke="#00F0FF" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="2" y1="30" x2="38" y2="30" stroke={livery.secondary} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="14" y1="68" x2="62" y2="68" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

      {/* Ground shadow */}
      <ellipse cx="146" cy="72" rx="112" ry="6" fill="rgba(0,0,0,0.6)" />

      {/* Rear DRS Wing */}
      <path d="M 32 22 L 50 22 L 48 44 L 35 44 Z" fill={livery.wing} stroke={livery.secondary} strokeWidth="1.1" />
      <rect x="27" y="18" width="22" height="5" rx="2" fill={livery.body} />

      {/* Floor / Venturi undertray */}
      <path d="M 52 61 L 236 61 L 244 65 L 48 65 Z" fill="#090B10" stroke="rgba(255,255,255,0.16)" strokeWidth="0.8" />

      {/* Engine cover + shark fin + chassis */}
      <path
        d="M 48 46 L 68 29 L 116 28 L 136 37 L 194 42 L 254 53 L 256 60 L 52 61 Z"
        fill={livery.body}
      />

      {/* Secondary aero stripe */}
      <path
        d="M 68 41 L 122 39 L 188 47 L 236 55 L 182 55 L 74 52 Z"
        fill={livery.secondary}
        opacity="0.9"
      />

      {/* Sidepod intake */}
      <path d="M 118 42 L 154 43 L 150 56 L 112 56 Z" fill="#0B0D12" />

      {/* Cockpit + Halo */}
      <ellipse cx="151" cy="39" rx="14" ry="5" fill="#0B0D12" />
      <circle cx="146" cy="35" r="6" fill={livery.helmet} stroke="#0B0D12" strokeWidth="1.2" />
      <path
        d="M 134 40 Q 152 24 172 41"
        fill="none"
        stroke="#E5E7EB"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Front Wing */}
      <path d="M 224 55 L 266 56 L 268 64 L 222 64 Z" fill={livery.wing} stroke={livery.secondary} strokeWidth="1" />
      <path d="M 244 52 L 265 55 L 265 58 L 242 56 Z" fill={livery.body} />

      {/* Car number on engine cover */}
      {!compact && (
        <text
          x="93"
          y="40"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="12"
          fontFamily="Titillium Web, Arial Black, sans-serif"
          fontWeight="900"
          fontStyle="italic"
          style={flip ? { transform: 'scaleX(-1)', transformOrigin: '93px 36px' } : undefined}
        >
          {number}
        </text>
      )}

      {/* Rear Tyre */}
      <g>
        <circle cx="66" cy="56" r="15" fill="#12141A" stroke="#2A2F3A" strokeWidth="2" />
        <circle cx="66" cy="56" r="11" fill="none" stroke={livery.tyreRing} strokeWidth="2" />
        <circle cx="66" cy="56" r="6" fill="#232832" />
        <circle cx="66" cy="56" r="2.2" fill="#00F0FF" />
      </g>

      {/* Front Tyre */}
      <g>
        <circle cx="218" cy="57" r="14" fill="#12141A" stroke="#2A2F3A" strokeWidth="2" />
        <circle cx="218" cy="57" r="10" fill="none" stroke={livery.tyreRing} strokeWidth="2" />
        <circle cx="218" cy="57" r="5.5" fill="#232832" />
        <circle cx="218" cy="57" r="2" fill="#00F0FF" />
      </g>
    </svg>
  );
}
