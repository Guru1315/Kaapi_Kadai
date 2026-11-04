// Generates the retro background art in public/retro/.
// Run with: node scripts/gen-retro-art.mjs
// Everything is drawn from code (no stock images), so it is ours to ship and stays tiny.
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const isMain = import.meta.url === pathToFileURL(process.argv[1]).href;
const out = new URL('../public/retro/', import.meta.url);
if (isMain) mkdirSync(out, { recursive: true });
const r = (n) => Math.round(n * 10) / 10;

// ─── Madras skyline ─────────────────────────────────────────────────────────
const W = 1600, H = 440, G = 420; // G = ground line

function gopuram(cx, baseW, tiers, tierH, step) {
  const parts = [];
  // base wall with a doorway
  parts.push(`M${cx - baseW / 2 - 14},${G} V${G - 70} H${cx + baseW / 2 + 14} V${G} H${cx + 18} V${G - 44} Q${cx},${G - 62} ${cx - 18},${G - 44} V${G} Z`);
  let y = G - 70, w = baseW;
  for (let i = 0; i < tiers; i++) {
    const x0 = cx - w / 2, x1 = cx + w / 2;
    // each tier: a slab plus a row of little shrine bumps on top
    let d = `M${x0},${y} V${y - tierH + 6}`;
    const bumps = Math.max(3, Math.round(w / 26));
    const bw = w / bumps;
    for (let b = 0; b < bumps; b++) {
      const bx = x0 + b * bw;
      d += ` H${r(bx + bw * 0.2)} V${y - tierH} H${r(bx + bw * 0.8)} V${y - tierH + 6}`;
    }
    d += ` H${x1} V${y} Z`;
    parts.push(d);
    y -= tierH;
    w -= step;
  }
  // barrel-vault crown (shala) with kalasam finials
  const sw = w + 10;
  parts.push(`M${cx - sw / 2},${y} V${y - 12} Q${cx - sw / 2},${y - 34} ${cx},${y - 36} Q${cx + sw / 2},${y - 34} ${cx + sw / 2},${y - 12} V${y} Z`);
  const fin = [];
  for (let k = 0; k < 5; k++) {
    const fx = cx - sw / 2 + 8 + (k * (sw - 16)) / 4;
    const top = y - 36 + Math.abs(k - 2) * 4;
    fin.push(`M${r(fx - 3)},${r(top + 2)} H${r(fx + 3)} V${r(top - 8)} Q${r(fx)},${r(top - 16)} ${r(fx - 3)},${r(top - 8)} Z`);
  }
  return parts.concat(fin).join(' ');
}

function palm(x, h, lean = 0, scale = 1) {
  const topX = x + lean, topY = G - h;
  const trunk = `M${x - 6 * scale},${G} Q${x + lean * 0.2},${G - h * 0.5} ${topX - 3 * scale},${topY} L${topX + 3 * scale},${topY} Q${x + lean * 0.2 + 8 * scale},${G - h * 0.5} ${x + 6 * scale},${G} Z`;
  const fronds = [];
  const angles = [-160, -130, -100, -70, -40, -15, 15];
  angles.forEach((a, i) => {
    const len = (70 + (i % 2) * 14) * scale;
    const rad = (a * Math.PI) / 180;
    const ex = topX + Math.cos(rad) * len, ey = topY + Math.sin(rad) * len * 0.55 + len * 0.35;
    const mx = topX + Math.cos(rad) * len * 0.55, my = topY + Math.sin(rad) * len * 0.55 - 14 * scale;
    fronds.push(`M${r(topX)},${r(topY)} Q${r(mx)},${r(my - 6)} ${r(ex)},${r(ey)} Q${r(mx)},${r(my + 8)} ${r(topX)},${r(topY + 4)} Z`);
  });
  return trunk + ' ' + fronds.join(' ');
}

function windows(x0, y0, cols, rows, w, h, gx, gy) {
  let d = '';
  for (let c = 0; c < cols; c++) for (let rr = 0; rr < rows; rr++) {
    d += `M${x0 + c * gx},${y0 + rr * gy} h${w} v${h} h${-w} Z `;
  }
  return d;
}

// Central Station: long Indo-Saracenic block with the clock tower.
const station = [
  `M880,${G} V300 H1250 V${G} Z`,
  `M1035,300 V150 H1115 V300 Z`,              // clock tower shaft
  `M1028,152 L1075,92 L1122,152 Z`,             // tower roof
  `M1073,92 V70 H1077 V92 Z`,                   // flag pole
  `M1077,70 h18 v9 h-18 Z`,                     // flag
  `M880,300 V262 Q900,238 920,262 V300 Z`,      // corner turrets with domes
  `M1210,300 V262 Q1230,238 1250,262 V300 Z`,
  `M960,300 V280 Q975,264 990,280 V300 Z`,
  `M1160,300 V280 Q1175,264 1190,280 V300 Z`,
].join(' ');
const stationArches = Array.from({ length: 14 }, (_, i) => {
  const x = 892 + i * 26;
  if (x > 1028 && x < 1118) return '';
  return `M${x},400 V352 Q${x + 8},340 ${x + 16},352 V400 Z`;
}).join(' ');
const clockFace = `<circle cx="1075" cy="190" r="17" fill="#f3e3bf" opacity=".85"/><path d="M1075,190 V179 M1075,190 L1083,195" stroke="#1d4a39" stroke-width="2.5" stroke-linecap="round"/>`;

// LIC building, once the tallest in Madras.
const lic = `M1310,${G} V160 H1420 V${G} Z M1322,160 V146 H1408 V160 Z`;
const licWindows = windows(1320, 172, 6, 15, 9, 10, 16, 16);

// Marina lighthouse
const lighthouse = `M1500,${G} L1512,200 H1540 L1552,${G} Z M1508,200 V186 H1544 V200 Z M1514,186 V170 H1538 V186 Z M1520,170 L1526,156 L1532,170 Z`;

// Shop row with striped awnings
const shops = [
  `M450,${G} V318 H560 V${G} Z`,
  `M570,${G} V296 H690 V${G} Z`,
  `M700,${G} V330 H800 V${G} Z`,
  `M810,${G} V310 H870 V${G} Z`,
].join(' ');

function awning(x, y, w) {
  const stripes = [];
  const n = Math.round(w / 14);
  for (let i = 0; i < n; i++) {
    stripes.push(`<path d="M${r(x + (i * w) / n)},${y} h${r(w / n)} l2,22 q${r(-w / n / 2)},8 ${r(-w / n)},0 Z" fill="${i % 2 ? '#f3e3bf' : '#b42f26'}"/>`);
  }
  return stripes.join('');
}

// The inner drawing is exported so the README banner (scripts/gen-readme-art.mjs) can reuse it.
export const skylineInner = `  <defs>
    <mask id="sunStripes">
      <rect width="${W}" height="${H}" fill="#fff"/>
      ${Array.from({ length: 7 }, (_, i) => `<rect x="0" y="${300 + i * 17}" width="${W}" height="${3 + i * 1.6}" fill="#000"/>`).join('')}
    </mask>
    <linearGradient id="sunFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd166"/><stop offset="1" stop-color="#e86a2b"/>
    </linearGradient>
  </defs>
  <circle cx="760" cy="300" r="190" fill="url(#sunFill)" mask="url(#sunStripes)"/>

  <!-- far layer: Central Station, LIC, lighthouse -->
  <g fill="#2f6f68" opacity=".78">
    <path d="${station}"/><path d="${lic}"/><path d="${lighthouse}"/>
  </g>
  <g fill="#f3e3bf" opacity=".22"><path d="${stationArches}"/><path d="${licWindows}"/></g>
  ${clockFace}

  <!-- mid layer: Kapaleeshwarar-style gopuram, shop row, palms -->
  <g fill="#1d4a39">
    <path d="${gopuram(260, 200, 8, 27, 19)}"/>
    <path d="${shops}"/>
    <path d="${palm(90, 230, -18, 1.1)}"/>
    <path d="${palm(430, 190, 14, 0.9)}"/>
    <path d="${palm(880, 170, -10, 0.85)}"/>
    <path d="${palm(1460, 210, 20, 1)}"/>
    <path d="${palm(1590, 180, -12, 0.9)}"/>
  </g>
  ${awning(450, 318, 110)}${awning(570, 296, 120)}${awning(700, 330, 100)}
  <g fill="#e6a925" stroke="#2a1a10" stroke-width="2">
    <rect x="588" y="262" width="84" height="26" rx="3"/>
  </g>
  <text x="630" y="281" text-anchor="middle" font-family="Nirmala UI, Latha, sans-serif" font-size="15" font-weight="700" fill="#6b1d18">காப்பி கடை</text>

  <!-- electric poles and sagging wires -->
  <g stroke="#2a1a10" stroke-width="3" fill="none" opacity=".8">
    <path d="M150,${G} V250 M138,258 H162 M720,${G} V240 M708,248 H732 M1290,${G} V246 M1278,254 H1302"/>
    <path d="M150,256 Q435,300 720,246 Q1005,298 1290,252 Q1450,280 1600,262" stroke-width="1.6"/>
    <path d="M0,270 Q75,290 150,262 M150,262 Q435,310 720,252 Q1005,306 1290,258" stroke-width="1.2"/>
  </g>

  <!-- road -->
  <rect x="0" y="${G}" width="${W}" height="${H - G}" fill="#2a1a10"/>
  <path d="M0,${G + 10} H${W}" stroke="#e6a925" stroke-width="2.5" stroke-dasharray="34 26"/>
`;
const skyline = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">
  ${skylineInner}</svg>
`;
if (isMain) writeFileSync(new URL('madras-skyline.svg', out), skyline);

// ─── Kolam tile: dots and loops, very faint, for the paper background ─────
const kolam = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <g fill="none" stroke="#6b1d18" stroke-opacity=".09" stroke-width="1.6" stroke-linecap="round">
    <path d="M48,14 C64,14 82,32 82,48 C82,64 64,82 48,82 C32,82 14,64 14,48 C14,32 32,14 48,14 Z"/>
    <path d="M48,30 Q66,48 48,66 Q30,48 48,30 Z"/>
    <path d="M30,48 Q48,30 66,48 Q48,66 30,48 Z"/>
    <path d="M0,0 Q14,14 0,28 M96,0 Q82,14 96,28 M0,96 Q14,82 0,68 M96,96 Q82,82 96,68"/>
  </g>
  <g fill="#6b1d18" fill-opacity=".12">
    <circle cx="48" cy="48" r="2.2"/><circle cx="48" cy="22" r="1.6"/><circle cx="48" cy="74" r="1.6"/>
    <circle cx="22" cy="48" r="1.6"/><circle cx="74" cy="48" r="1.6"/>
    <circle cx="0" cy="48" r="1.6"/><circle cx="96" cy="48" r="1.6"/><circle cx="48" cy="0" r="1.6"/><circle cx="48" cy="96" r="1.6"/>
  </g>
</svg>
`;
if (isMain) {
  writeFileSync(new URL('kolam-tile.svg', out), kolam);
  console.log('Wrote public/retro/madras-skyline.svg and kolam-tile.svg');
}
