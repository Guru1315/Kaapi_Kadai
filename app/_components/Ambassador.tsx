// A black-and-yellow Madras taxi (the round-shouldered Ambassador), for the hero street.
export default function Ambassador({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 96" className={className} aria-hidden="true">
      <g stroke="#2a1a10" strokeWidth="3" strokeLinejoin="round">
        {/* body */}
        <path d="M8,62 Q8,48 24,46 L52,42 Q66,18 92,16 H138 Q160,16 172,40 L196,44 Q212,46 212,60 V70 Q212,74 206,74 H14 Q8,74 8,68 Z" fill="#1c1a17" />
        {/* yellow roof, the Madras taxi colours */}
        <path d="M60,42 Q72,22 94,21 H136 Q154,21 164,42 Z" fill="#f2b31c" />
        {/* windows */}
        <path d="M70,40 Q78,27 94,26 H110 V40 Z" fill="#9fc6c4" />
        <path d="M116,40 V26 H134 Q148,27 156,40 Z" fill="#9fc6c4" />
        {/* chrome */}
        <path d="M8,64 H212" stroke="#d7dcdc" strokeWidth="4" />
        <circle cx="203" cy="54" r="5" fill="#ffe9a8" className="amb-light" />
        <path d="M12,52 h10 v6 h-10 Z" fill="#b42f26" />
        <path d="M118,48 h10" stroke="#d7dcdc" strokeWidth="3" strokeLinecap="round" />
        {/* wheels */}
        <g className="amb-wheel" style={{ transformOrigin: '56px 74px' }}>
          <circle cx="56" cy="74" r="15" fill="#2a1a10" />
          <circle cx="56" cy="74" r="7" fill="#d7dcdc" />
          <path d="M56,67 V81 M49,74 H63" stroke="#2a1a10" strokeWidth="2" />
        </g>
        <g className="amb-wheel" style={{ transformOrigin: '170px 74px' }}>
          <circle cx="170" cy="74" r="15" fill="#2a1a10" />
          <circle cx="170" cy="74" r="7" fill="#d7dcdc" />
          <path d="M170,67 V81 M163,74 H177" stroke="#2a1a10" strokeWidth="2" />
        </g>
      </g>
      <text x="113" y="60" textAnchor="middle" fontSize="9" fontWeight="700" fill="#f2b31c" fontFamily="monospace">TMX 1983</text>
    </svg>
  );
}
