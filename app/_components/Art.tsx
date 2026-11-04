import type { Art as ArtKind } from '@/lib/types';

// Poster-style product illustrations, drawn in SVG so they're crisp, tiny and
// allowed by the Content-Security-Policy (no outside image hosts).
const INK = '#2a1a10';
const BRASS = '#d8a23a';
const BRASS_LT = '#f4cf6e';
const BRASS_DK = '#9c6b1c';
const STEEL = '#c9d1d3';
const STEEL_DK = '#8d999c';
const FROTH = '#e9c79a';
const COFFEE = '#6b3a1f';

function Steam({ x = 60, y = 22 }: { x?: number; y?: number }) {
  return (
    <g className="art-steam" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85">
      <path d={`M${x - 10},${y} q-6,-8 0,-14 q6,-6 0,-14`} />
      <path d={`M${x},${y - 2} q-6,-8 0,-14 q6,-6 0,-14`} />
      <path d={`M${x + 10},${y} q-6,-8 0,-14 q6,-6 0,-14`} />
    </g>
  );
}

function Tumbler({ x = 60, top = 34, h = 58, w = 34 }) {
  const b = w * 0.78;
  return (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d={`M${x - w / 2},${top} L${x - b / 2},${top + h} H${x + b / 2} L${x + w / 2},${top} Z`} fill={BRASS} />
      <path d={`M${x - w / 2 + 6},${top + 6} L${x - b / 2 + 5},${top + h - 6}`} stroke={BRASS_LT} strokeWidth="4" strokeLinecap="round" />
      <path d={`M${x - b / 2 - 1},${top + h - 10} H${x + b / 2 + 1}`} stroke={BRASS_DK} strokeWidth="3" />
      <ellipse cx={x} cy={top} rx={w / 2 + 2} ry="5" fill={FROTH} />
    </g>
  );
}

const ART: Record<ArtKind, React.ReactNode> = {
  tumbler: (
    <>
      <Steam y={28} />
      <Tumbler top={40} h={62} w={40} />
    </>
  ),
  davara: (
    <>
      <Steam y={22} />
      <Tumbler top={34} h={52} w={34} />
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M22,78 Q24,104 60,104 Q96,104 98,78 Z" fill={BRASS} />
        <ellipse cx="60" cy="78" rx="40" ry="8" fill={BRASS_LT} />
        <path d="M44,104 h32 v6 h-32 Z" fill={BRASS_DK} />
      </g>
      <Tumbler top={40} h={40} w={30} />
    </>
  ),
  filter: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M52,14 h16 v8 h-16 Z" fill={STEEL_DK} />
      <path d="M34,22 h52 v8 h-52 Z" fill={STEEL} />
      <path d="M38,30 h44 v28 h-44 Z" fill={STEEL} />
      <path d="M42,34 v20" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M30,58 h60 v6 h-60 Z" fill={STEEL_DK} />
      <path d="M34,64 h52 v40 q0,6 -6,6 h-40 q-6,0 -6,-6 Z" fill={STEEL} />
      <path d="M40,70 v32" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <g fill={COFFEE} stroke="none" className="art-drip">
        <circle cx="60" cy="74" r="2.6" /><circle cx="56" cy="84" r="2" /><circle cx="64" cy="92" r="2.2" />
      </g>
    </g>
  ),
  powder: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M30,30 L36,18 H84 L90,30 V106 H30 Z" fill="#f3e3bf" />
      <path d="M30,30 H90" />
      <path d="M30,46 H90 V78 H30 Z" fill="#b42f26" />
      <text x="60" y="68" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="15" fill="#ffd166" stroke="none">KAAPI</text>
      <path d="M40,90 H80 M44,98 H76" stroke={INK} strokeWidth="2" />
      <g fill="#3b2314">
        <ellipse cx="22" cy="100" rx="7" ry="5" transform="rotate(-30 22 100)" />
        <ellipse cx="98" cy="96" rx="7" ry="5" transform="rotate(25 98 96)" />
        <ellipse cx="102" cy="108" rx="6" ry="4.5" transform="rotate(-10 102 108)" />
      </g>
    </g>
  ),
  murukku: (
    <g stroke={INK} strokeWidth="3">
      <ellipse cx="60" cy="98" rx="46" ry="10" fill="#4f8a3c" />
      <g fill="none" strokeLinecap="round">
        <path d="M60,62 m-30,0 a30,30 0 1,0 60,0 a30,30 0 1,0 -60,0" stroke="#b9742a" strokeWidth="9" />
        <path d="M60,62 m-19,0 a19,19 0 1,0 38,0 a19,19 0 1,0 -38,0" stroke="#d08b35" strokeWidth="8" />
        <path d="M60,62 m-8,0 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0" stroke="#b9742a" strokeWidth="7" />
      </g>
      <g fill="none" stroke={INK} strokeWidth="2.5">
        <circle cx="60" cy="62" r="35" /><circle cx="60" cy="62" r="24.5" /><circle cx="60" cy="62" r="14" />
      </g>
    </g>
  ),
  sweet: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M12,94 Q60,66 108,94 Q60,116 12,94 Z" fill="#4f8a3c" />
      <path d="M14,94 Q60,84 106,94" stroke="#2f5e24" strokeWidth="2" fill="none" />
      {[[30, 58], [58, 52], [44, 34]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x},${y} h30 l6,6 v22 h-30 l-6,-6 Z`} fill="#e9a93a" />
          <path d={`M${x},${y} h30 l6,6 h-30 Z`} fill="#f6cf6a" />
          <g fill="#b9742a" stroke="none">
            <circle cx={x + 10} cy={y + 16} r="1.6" /><circle cx={x + 20} cy={y + 22} r="1.4" /><circle cx={x + 26} cy={y + 14} r="1.5" />
          </g>
        </g>
      ))}
    </g>
  ),
  kettle: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <Steam x={92} y={30} />
      <path d="M86,62 Q100,56 104,36" fill="none" strokeWidth="7" stroke={INK} strokeLinecap="round" />
      <path d="M86,62 Q100,56 104,36" fill="none" strokeWidth="3.5" stroke={BRASS} strokeLinecap="round" />
      <path d="M30,48 Q58,8 86,48" fill="none" strokeWidth="5" />
      <path d="M26,50 h68 l6,44 q2,12 -12,12 h-56 q-14,0 -12,-12 Z" fill={BRASS} />
      <path d="M34,58 l-4,36" stroke={BRASS_LT} strokeWidth="5" strokeLinecap="round" />
      <path d="M30,50 h60 v-6 h-60 Z" fill={BRASS_DK} />
      <circle cx="60" cy="40" r="5" fill={BRASS_DK} />
    </g>
  ),
  gift: (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M20,48 h80 v56 h-80 Z" fill="#1d4a39" />
      <path d="M16,36 h88 v14 h-88 Z" fill="#2c6a50" />
      <path d="M54,36 h12 v68 h-12 Z" fill="#b42f26" />
      <path d="M60,36 q-22,-26 -26,-6 q4,10 26,6 q22,4 26,-6 q-4,-20 -26,6 Z" fill="#b42f26" />
      <g fill="none" stroke="#e6a925" strokeWidth="2">
        <circle cx="36" cy="76" r="9" /><circle cx="84" cy="76" r="9" />
        <path d="M36,67 v18 M27,76 h18 M84,67 v18 M75,76 h18" />
      </g>
    </g>
  ),
};

export default function Art({ kind, className }: { kind: ArtKind; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {ART[kind] ?? ART.tumbler}
    </svg>
  );
}
