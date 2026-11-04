// Generates the animated README art in docs/.
// Run with: node scripts/gen-readme-art.mjs
//
// GitHub shows README images as plain <img>, which runs no JavaScript, but SVG
// animation (SMIL and CSS keyframes inside the file) still plays. So everything
// here is SVG: the "3D" is drawn with gradients, extrusion and isometric
// projection, and the motion is SMIL so it works in every browser.
// System fonts only: <img> SVGs cannot load web fonts.
import { mkdirSync, writeFileSync } from 'node:fs';
import { skylineInner } from './gen-retro-art.mjs';

const out = new URL('../docs/', import.meta.url);
mkdirSync(out, { recursive: true });
const save = (name, svg) => { writeFileSync(new URL(name, out), svg); console.log('wrote docs/' + name, (svg.length / 1024).toFixed(1) + ' KB'); };
const r = (n) => Math.round(n * 10) / 10;

const C = {
  paper: '#f3e3bf', paper3: '#fbf3df', ink: '#2a1a10', green: '#1d4a39', green2: '#2c6a50', teal: '#3c8f88',
  mustard: '#e6a925', sun: '#ffd166', red: '#b42f26', maroon: '#6b1d18', brass: '#d8a23a', brassLt: '#f4cf6e', brassDk: '#9c6b1c',
};
const SERIF = "Rockwell, 'Rockwell Extra Bold', 'Bodoni MT Black', Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const SCRIPT = "'Brush Script MT', 'Segoe Script', 'Snell Roundhand', cursive";
const TAMIL = "'Nirmala UI', 'Tamil Sangam MN', 'Noto Sans Tamil', Latha, sans-serif";
const MONO = "'Courier New', Courier, monospace";

// 3D extruded poster text: a stack of offset copies behind a stroked face.
function extruded({ x, y, text, size, width, depth = 9, face = C.sun, side = C.maroon, anchor = 'middle', family = SERIF }) {
  const attrs = `x="${x}" y="${y}" font-family="${family}" font-weight="900" font-size="${size}" text-anchor="${anchor}" textLength="${width}" lengthAdjust="spacingAndGlyphs"`;
  let s = '';
  for (let i = depth; i >= 1; i--) s += `<text ${attrs} transform="translate(${i},${i})" fill="${i === depth ? C.ink : side}">${text}</text>`;
  s += `<text ${attrs} fill="${face}" stroke="${C.ink}" stroke-width="3" paint-order="stroke">${text}</text>`;
  return s;
}

// Bulbs around a rectangle, alternating so they "chase".
function bulbs(x, y, w, h, gap = 30) {
  const pts = [];
  for (let i = x; i <= x + w; i += gap) pts.push([i, y], [i, y + h]);
  for (let j = y + gap; j < y + h; j += gap) pts.push([x, j], [x + w, j]);
  return pts.map(([a, b], i) => `<circle class="bulb b${i % 2}" cx="${r(a)}" cy="${r(b)}" r="5"/>`).join('');
}

const BASE_STYLE = `
  .bulb{fill:#fff6c2;stroke:${C.ink};stroke-width:1}
  .b0{animation:blink 1s steps(1) infinite}
  .b1{animation:blink 1s steps(1) infinite .5s}
  @keyframes blink{0%{opacity:1}50%{opacity:.25}}
  .steam{fill:none;stroke:#fff;stroke-width:6;stroke-linecap:round;stroke-dasharray:60 200;animation:steam 3.2s ease-in-out infinite;opacity:0}
  .steam.s2{animation-delay:1s}.steam.s3{animation-delay:2s}
  @keyframes steam{0%{stroke-dashoffset:60;opacity:0}30%{opacity:.85}100%{stroke-dashoffset:-140;opacity:0}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

// ════════════════════════════════════════════════════════════════════════════
// Banner
// ════════════════════════════════════════════════════════════════════════════
function tumblerSet(cx, base) {
  // davara (bowl) and tumbler; the moving gradient bands make the brass look like it spins
  const tTop = base - 250, tBot = base - 26, tw = 92, bw = 70;
  const bodyPath = `M${cx - tw},${tTop} L${cx - bw},${tBot} Q${cx},${tBot + 16} ${cx + bw},${tBot} L${cx + tw},${tTop} Z`;
  const rings = [0.18, 0.62, 0.86].map((f) => {
    const y = tTop + (tBot - tTop) * f;
    const half = tw - (tw - bw) * f;
    return `<path d="M${r(cx - half)},${r(y)} Q${cx},${r(y + 14)} ${r(cx + half)},${r(y)}" fill="none" stroke="${C.brassDk}" stroke-width="5"/><path d="M${r(cx - half)},${r(y - 5)} Q${cx},${r(y + 9)} ${r(cx + half)},${r(y - 5)}" fill="none" stroke="${C.brassLt}" stroke-width="2" opacity=".8"/>`;
  }).join('');
  const bubbles = Array.from({ length: 18 }, (_, i) => {
    const a = (i * 137.5 * Math.PI) / 180, d = 12 + ((i * 29) % 70);
    return `<circle cx="${r(cx + Math.cos(a) * d)}" cy="${r(tTop + Math.sin(a) * d * 0.17)}" r="${2 + (i % 3)}" fill="#fff3dc" opacity=".55"/>`;
  }).join('');
  return `
  <ellipse cx="${cx}" cy="${base + 54}" rx="250" ry="34" fill="${C.ink}" opacity=".28"/>
  <!-- davara -->
  <path d="M${cx - 230},${base - 20} Q${cx - 214},${base + 46} ${cx},${base + 50} Q${cx + 214},${base + 46} ${cx + 230},${base - 20} Z" fill="url(#brassSpin)" stroke="${C.ink}" stroke-width="5"/>
  <path d="M${cx - 230},${base - 20} Q${cx - 214},${base + 46} ${cx},${base + 50} Q${cx + 214},${base + 46} ${cx + 230},${base - 20} Z" fill="url(#cylShade)"/>
  <ellipse cx="${cx}" cy="${base - 20}" rx="232" ry="40" fill="url(#brassRim)" stroke="${C.ink}" stroke-width="5"/>
  <ellipse cx="${cx}" cy="${base - 16}" rx="196" ry="28" fill="${C.brassDk}" opacity=".55"/>
  <!-- tumbler -->
  <path d="${bodyPath}" fill="url(#brassSpin)" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>
  <path d="${bodyPath}" fill="url(#cylShade)"/>
  ${rings}
  <ellipse cx="${cx}" cy="${tTop}" rx="${tw + 5}" ry="18" fill="url(#brassRim)" stroke="${C.ink}" stroke-width="5"/>
  <ellipse cx="${cx}" cy="${tTop + 2}" rx="${tw - 8}" ry="12" fill="url(#froth)"/>
  ${bubbles}
  <path class="steam" d="M${cx - 40},${tTop - 20} q-22,-34 0,-66 q22,-32 0,-66"/>
  <path class="steam s2" d="M${cx},${tTop - 26} q-22,-34 0,-66 q22,-32 0,-66"/>
  <path class="steam s3" d="M${cx + 40},${tTop - 20} q-22,-34 0,-66 q22,-32 0,-66"/>`;
}

function bean(id) {
  return `<g id="${id}"><ellipse rx="16" ry="11" fill="#3b2314" stroke="${C.ink}" stroke-width="2.5"/><path d="M-12,1 Q0,-4 12,1" fill="none" stroke="#140a04" stroke-width="2.5"/><ellipse cx="-5" cy="-5" rx="5" ry="2" fill="#fff" opacity=".25"/></g>`;
}

// Beans orbit the tumbler: the front half is drawn over it, the back half behind it.
function beanOrbit(cx, cy, rx, ry, layer) {
  const path = `M${cx + rx},${cy} A${rx},${ry} 0 1,1 ${cx - rx},${cy} A${rx},${ry} 0 1,1 ${cx + rx},${cy}`;
  const n = 6, dur = 9;
  // first half of the path runs along the bottom (front), second half along the top (back)
  const vis = layer === 'front' ? '1;1;0;0;1' : '0;0;1;1;0';
  return Array.from({ length: n }, (_, i) => {
    const begin = -(i * dur) / n;
    return `<g opacity="0">
      <animate attributeName="opacity" values="${vis}" keyTimes="0;.49;.5;.99;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      <animateMotion path="${path}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      <g transform="scale(${layer === 'front' ? 1.15 : 0.75})"><use href="#bean"><animateTransform attributeName="transform" type="rotate" from="0" to="${i % 2 ? 360 : -360}" dur="${3 + i * 0.4}s" repeatCount="indefinite"/></use></g>
    </g>`;
  }).join('');
}

function ambassador() {
  return `<g stroke="${C.ink}" stroke-width="3" stroke-linejoin="round">
    <path d="M8,62 Q8,48 24,46 L52,42 Q66,18 92,16 H138 Q160,16 172,40 L196,44 Q212,46 212,60 V70 Q212,74 206,74 H14 Q8,74 8,68 Z" fill="#1c1a17"/>
    <path d="M60,42 Q72,22 94,21 H136 Q154,21 164,42 Z" fill="#f2b31c"/>
    <path d="M70,40 Q78,27 94,26 H110 V40 Z" fill="#9fc6c4"/><path d="M116,40 V26 H134 Q148,27 156,40 Z" fill="#9fc6c4"/>
    <path d="M8,64 H212" stroke="#d7dcdc" stroke-width="4"/>
    <circle cx="203" cy="54" r="5" fill="#ffe9a8"/>
    ${[56, 170].map((x) => `<g><circle cx="${x}" cy="74" r="15" fill="${C.ink}"/><circle cx="${x}" cy="74" r="7" fill="#d7dcdc"/><path d="M${x},67 V81 M${x - 7},74 H${x + 7}" stroke-width="2"/><animateTransform attributeName="transform" type="rotate" from="0 ${x} 74" to="360 ${x} 74" dur=".6s" repeatCount="indefinite"/></g>`).join('')}
  </g>`;
}

function banner() {
  const W = 1600, H = 860;
  const wedges = Array.from({ length: 36 }, (_, i) => {
    const a0 = (i * 10 * Math.PI) / 180, a1 = ((i * 10 + 5) * Math.PI) / 180, R = 1100;
    return `M0,0 L${r(Math.cos(a0) * R)},${r(Math.sin(a0) * R)} L${r(Math.cos(a1) * R)},${r(Math.sin(a1) * R)} Z`;
  }).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kaapi Kadai: a 1983 Madras coffee shop, online. A spinning brass tumbler and davara over a Madras skyline.">
<title>Kaapi Kadai · காப்பி கடை</title>
<style>${BASE_STYLE}</style>
<defs>
  <clipPath id="frame"><rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="34"/></clipPath>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffe6a3"/><stop offset=".35" stop-color="#ffc25a"/><stop offset=".7" stop-color="#f08a3c"/><stop offset="1" stop-color="#c9472c"/>
  </linearGradient>
  <radialGradient id="burstFade"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <mask id="burstMask"><circle r="900" fill="url(#burstFade)"/></mask>
  <!-- spinning brass: highlight bands slide sideways forever -->
  <linearGradient id="brassSpin" x1="0" y1="0" x2="1" y2="0" spreadMethod="repeat" gradientUnits="objectBoundingBox">
    <stop offset="0" stop-color="${C.brassDk}"/><stop offset=".18" stop-color="${C.brass}"/><stop offset=".3" stop-color="#fff1b8"/>
    <stop offset=".42" stop-color="${C.brass}"/><stop offset=".62" stop-color="#b98322"/><stop offset=".78" stop-color="${C.brassLt}"/><stop offset="1" stop-color="${C.brassDk}"/>
    <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="1 0" dur="2.6s" repeatCount="indefinite"/>
  </linearGradient>
  <!-- fixed cylinder shading on top: dark edges, clear middle -->
  <linearGradient id="cylShade" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${C.ink}" stop-opacity=".55"/><stop offset=".22" stop-color="${C.ink}" stop-opacity="0"/>
    <stop offset=".72" stop-color="${C.ink}" stop-opacity="0"/><stop offset="1" stop-color="${C.ink}" stop-opacity=".6"/>
  </linearGradient>
  <linearGradient id="brassRim" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="${C.brass}"/><stop offset="1" stop-color="${C.brassDk}"/>
  </linearGradient>
  <radialGradient id="froth"><stop offset="0" stop-color="#f6dfb8"/><stop offset=".6" stop-color="#d9a873"/><stop offset="1" stop-color="#8a5428"/></radialGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>
    <feColorMatrix values="0 0 0 0 .16  0 0 0 0 .1  0 0 0 0 .06  0 0 0 .55 0"/>
  </filter>
  ${bean('bean')}
</defs>

<g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <g transform="translate(1170 360)" opacity=".42">
    <g mask="url(#burstMask)"><path d="${wedges}" fill="#fff6d2">
      <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="80s" repeatCount="indefinite"/></path></g>
  </g>

  <!-- Madras skyline (same drawing as the site) -->
  <g transform="translate(0 ${H - 440})">${skylineInner}</g>

  <!-- the taxi -->
  <g transform="translate(-260 ${H - 98})">
    <animateTransform attributeName="transform" type="translate" values="-260 ${H - 98}; ${W + 40} ${H - 98}" dur="14s" repeatCount="indefinite"/>
    ${ambassador()}
  </g>

  <!-- 3D brass set with orbiting beans -->
  ${beanOrbit(1170, 380, 300, 70, 'back')}
  ${tumblerSet(1170, 530)}
  ${beanOrbit(1170, 380, 300, 70, 'front')}

  <!-- badge -->
  <g transform="translate(1460 120)">
    <animateTransform attributeName="transform" type="rotate" values="-8;8;-8" dur="5s" repeatCount="indefinite" additive="sum"/>
    <circle r="74" fill="${C.green}" stroke="${C.ink}" stroke-width="5"/>
    <circle r="60" fill="none" stroke="${C.sun}" stroke-width="2.5" stroke-dasharray="7 6"/>
    <text y="-22" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="14" letter-spacing="2" fill="${C.sun}">100% PURE</text>
    <text y="6" text-anchor="middle" font-family="${SERIF}" font-weight="900" font-size="24" fill="${C.paper3}">Filter</text>
    <text y="32" text-anchor="middle" font-family="${SERIF}" font-weight="900" font-size="24" fill="${C.paper3}">Coffee</text>
  </g>

  <!-- hanging signboard -->
  <g>
    <animateTransform attributeName="transform" type="rotate" values="-1.2 470 0;1.2 470 0;-1.2 470 0" dur="6s" repeatCount="indefinite"/>
    <path d="M200,0 V58 M740,0 V58" stroke="${C.ink}" stroke-width="5"/>
    <rect x="76" y="62" width="800" height="272" rx="22" fill="${C.ink}"/>
    <rect x="64" y="50" width="800" height="272" rx="22" fill="${C.red}" stroke="${C.ink}" stroke-width="6"/>
    <rect x="80" y="66" width="768" height="240" rx="14" fill="none" stroke="${C.mustard}" stroke-width="6"/>
    ${bulbs(100, 84, 728, 204, 28)}
    <text x="464" y="128" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="20" letter-spacing="6" fill="${C.sun}">ESTD. 1983 · MYLAPORE · MADRAS-4</text>
    ${extruded({ x: 464, y: 232, text: 'KAAPI KADAI', size: 112, width: 660 })}
    <text x="464" y="288" text-anchor="middle" font-family="${TAMIL}" font-weight="700" font-size="40" fill="${C.paper3}">காப்பி கடை</text>
  </g>

  <text x="104" y="404" font-family="${SCRIPT}" font-size="58" fill="${C.green}" transform="rotate(-4 104 404)">Filter coffee forever…</text>
  <g transform="translate(96 436)">
    <rect width="640" height="50" rx="25" fill="${C.paper3}" stroke="${C.ink}" stroke-width="4"/>
    <text x="320" y="33" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="20" fill="${C.ink}" textLength="590" lengthAdjust="spacingAndGlyphs">Next.js 15 · React 19 · Supabase · three.js · a 1983 coffee shop, online</text>
  </g>

  <rect width="${W}" height="${H}" filter="url(#grain)" opacity=".35"/>
</g>
<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="34" fill="none" stroke="${C.ink}" stroke-width="10"/>
</svg>
`;
}

// ════════════════════════════════════════════════════════════════════════════
// 3D buttons
// ════════════════════════════════════════════════════════════════════════════
const ICONS = {
  play: `<circle r="24" fill="${C.sun}" stroke="${C.ink}" stroke-width="3"/><path d="M-7,-12 L13,0 L-7,12 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>`,
  code: `<circle r="24" fill="${C.sun}" stroke="${C.ink}" stroke-width="3"/><path d="M-6,-10 L-15,0 L-6,10 M6,-10 L15,0 L6,10" fill="none" stroke="${C.green}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  book: `<circle r="24" fill="${C.paper3}" stroke="${C.ink}" stroke-width="3"/><path d="M-14,-10 Q-7,-14 0,-9 Q7,-14 14,-10 V11 Q7,7 0,12 Q-7,7 -14,11 Z M0,-9 V12" fill="${C.mustard}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>`,
};

function button({ label, sub, face, text = C.paper3, subColor = C.sun, icon, lights = false, delay = 0 }) {
  const W = 440, H = 124;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
<title>${label}</title>
<style>${BASE_STYLE}</style>
<defs><clipPath id="face"><rect x="8" y="8" width="410" height="92" rx="20"/></clipPath></defs>
<rect x="18" y="22" width="410" height="92" rx="20" fill="${C.ink}"/>
<g>
  <animateTransform attributeName="transform" type="translate" values="0 0;0 0;10 12;0 0;0 0" keyTimes="0;.62;.68;.78;1" dur="4s" begin="${delay}s" repeatCount="indefinite"/>
  <rect x="8" y="8" width="410" height="92" rx="20" fill="${face}" stroke="${C.ink}" stroke-width="5"/>
  <rect x="18" y="18" width="390" height="72" rx="14" fill="none" stroke="${subColor}" stroke-width="2" stroke-dasharray="8 6" opacity=".8"/>
  <g clip-path="url(#face)">
    <rect x="-120" y="-20" width="70" height="160" fill="#fff" opacity=".28" transform="skewX(-20)">
      <animate attributeName="x" values="-160;-160;520" keyTimes="0;.55;1" dur="4s" begin="${delay}s" repeatCount="indefinite"/>
    </rect>
  </g>
  ${lights ? bulbs(30, 12, 366, 84, 26).replace(/r="5"/g, 'r="3.2"') : ''}
  <g transform="translate(66 54)">${ICONS[icon]}</g>
  <text x="108" y="56" font-family="${SERIF}" font-weight="900" font-size="34" fill="${text}" stroke="${C.ink}" stroke-width="5" paint-order="stroke" textLength="${Math.min(290, label.length * 22)}" lengthAdjust="spacingAndGlyphs">${label}</text>
  <text x="110" y="82" font-family="${MONO}" font-weight="700" font-size="16" fill="${subColor}" textLength="${Math.min(288, sub.length * 9.4)}" lengthAdjust="spacingAndGlyphs">${sub}</text>
</g>
</svg>
`;
}

// ════════════════════════════════════════════════════════════════════════════
// Ticker and divider
// ════════════════════════════════════════════════════════════════════════════
function ticker() {
  const items = ['FRESH DECOCTION EVERY 30 MINUTES', 'சுடச்சுட டிகிரி காபி', 'FREE DELIVERY ABOVE ₹499', 'USE MADRAS83 FOR 15% OFF', 'PEABERRY · PLANTATION A · CHICORY 80:20', 'EARN 1 KAAPI POINT FOR EVERY ₹10', 'காலை 6 மணி முதல்'];
  const line = items.join('   ✦   ') + '   ✦   ';
  const L = Math.round(line.length * 12.4);
  const t = (x) => `<text x="${x}" y="35" font-family="${SANS}, ${TAMIL}" font-weight="800" font-size="20" letter-spacing="1" fill="${C.sun}" textLength="${L}" lengthAdjust="spacingAndGlyphs">${line}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 54" role="img" aria-label="${items.join('. ')}">
<rect width="1600" height="54" fill="${C.green}"/><rect y="50" width="1600" height="4" fill="${C.ink}"/>
<g><animateTransform attributeName="transform" type="translate" from="0 0" to="${-L} 0" dur="${Math.round(L / 60)}s" repeatCount="indefinite"/>${t(0)}${t(L)}${t(2 * L)}</g>
</svg>
`;
}

function divider() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 36" preserveAspectRatio="none" role="img" aria-label="Madras check divider">
<defs><pattern id="check" width="60" height="36" patternUnits="userSpaceOnUse">
  <rect width="60" height="36" fill="${C.paper3}"/>
  <rect width="14" height="36" fill="${C.red}" opacity=".85"/><rect x="26" width="6" height="36" fill="${C.green}" opacity=".85"/><rect x="44" width="4" height="36" fill="#1f5fa8" opacity=".6"/>
  <rect width="60" height="8" fill="${C.mustard}" opacity=".75"/><rect y="14" width="60" height="4" fill="${C.red}" opacity=".55"/><rect y="26" width="60" height="5" fill="${C.green}" opacity=".45"/>
  <animateTransform attributeName="patternTransform" type="translate" from="0 0" to="60 0" dur="3s" repeatCount="indefinite"/>
</pattern></defs>
<rect width="1600" height="36" fill="url(#check)"/><rect width="1600" height="36" fill="none" stroke="${C.ink}" stroke-width="5"/>
</svg>
`;
}

// ════════════════════════════════════════════════════════════════════════════
// Isometric architecture diagram
// ════════════════════════════════════════════════════════════════════════════
const ISO = { cos: 0.866, sin: 0.5 };
const iso = (ox, oy) => (x, y, z = 0) => [r(ox + (x - y) * ISO.cos), r(oy + (x + y) * ISO.sin - z)];
const poly = (pts, fill, extra = '') => `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${fill}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" ${extra}/>`;
function box(p, x0, y0, w, d, h, [top, left, right]) {
  return poly([p(x0, y0, h), p(x0 + w, y0, h), p(x0 + w, y0 + d, h), p(x0, y0 + d, h)], top)
    + poly([p(x0, y0 + d, 0), p(x0 + w, y0 + d, 0), p(x0 + w, y0 + d, h), p(x0, y0 + d, h)], left)
    + poly([p(x0 + w, y0, 0), p(x0 + w, y0 + d, 0), p(x0 + w, y0 + d, h), p(x0 + w, y0, h)], right);
}
// matrices that lay flat 2D content onto the two visible walls and the top of a box
const onLeftWall = (p, x, y, z) => { const [e, f] = p(x, y, z); return `matrix(${ISO.cos},${ISO.sin},0,1,${e},${f})`; };
const onRightWall = (p, x, y, z) => { const [e, f] = p(x, y, z); return `matrix(${ISO.cos},${-ISO.sin},0,1,${e},${f})`; };
// top face, text running up-right (along -y) so it reads naturally
const onTopUpRight = (p, x, y, z) => { const [e, f] = p(x, y, z); return `matrix(${ISO.cos},${-ISO.sin},${ISO.cos},${ISO.sin},${e},${f})`; };

function architecture() {
  const W = 1600, H = 800;
  const A = iso(300, 360), B = iso(800, 330), D = iso(1300, 360);

  // ① browser: slab + laptop
  const browser = box(A, 0, 0, 220, 220, 26, [C.paper3, '#e3cfa2', '#cdb789'])
    + box(A, 40, 60, 150, 110, 10, ['#d7dcdc', '#aab3b5', '#8d999c'])
    + poly([A(40, 60, 10), A(190, 60, 10), A(190, 60, 120), A(40, 60, 120)], C.ink)
    + `<g transform="${onLeftWall(A, 48, 60, 112)}">
         <rect width="134" height="94" fill="#f08a3c"/>
         <rect width="134" height="28" fill="${C.red}"/>
         <text x="67" y="20" text-anchor="middle" font-family="${SERIF}" font-weight="900" font-size="15" fill="${C.sun}" textLength="110" lengthAdjust="spacingAndGlyphs">KAAPI KADAI</text>
         <path d="M58,84 L62,48 H76 L80,84 Z" fill="${C.brass}" stroke="${C.ink}" stroke-width="2"/>
         <ellipse cx="69" cy="84" rx="24" ry="5" fill="${C.brass}" stroke="${C.ink}" stroke-width="2"/>
       </g>`;

  // ② Next.js API box with the four guard() lamps on its front wall
  const lamps = ['Rate limit', 'Same origin', 'Logged in', 'Zod check'];
  const api = box(B, 0, 0, 240, 200, 150, [C.green2, C.green, '#163a2d'])
    + `<g transform="${onTopUpRight(B, 150, 175, 150)}"><text x="0" y="0" font-family="${SERIF}" font-weight="900" font-size="34" fill="${C.sun}">guard()</text></g>`
    + `<g transform="${onLeftWall(B, 0, 200, 150)}">
         <text x="16" y="30" font-family="${SANS}" font-weight="800" font-size="17" letter-spacing="1" fill="${C.paper3}">NEXT.JS API · VERCEL</text>
         ${lamps.map((l, i) => `<g transform="translate(${22 + (i % 2) * 112} ${56 + Math.floor(i / 2) * 40})">
           <circle r="10" fill="#4a3a2a" stroke="${C.ink}" stroke-width="2"/>
           <circle r="10" fill="${C.sun}" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;${(0.2 + i * 0.04).toFixed(2)};${(0.22 + i * 0.04).toFixed(2)};.45;.5" dur="8s" repeatCount="indefinite"/></circle>
           <text x="16" y="5" font-family="${SANS}" font-weight="700" font-size="14" fill="${C.paper3}">${l}</text></g>`).join('')}
       </g>`
    + `<g transform="${onRightWall(B, 240, 200, 150)}"><text x="18" y="34" font-family="${MONO}" font-weight="700" font-size="16" fill="${C.sun}">/api/checkout</text><text x="18" y="58" font-family="${MONO}" font-weight="700" font-size="16" fill="${C.sun}">/api/cart</text><text x="18" y="82" font-family="${MONO}" font-weight="700" font-size="16" fill="${C.sun}">/api/orders …</text></g>`;

  // ③ Supabase: database cylinder + RLS shield
  const [dx, dy] = D(110, 110, 0);
  const disc = (y, fill) => `<path d="M${dx - 130},${y} V${y + 52} A130,58 0 0,0 ${dx + 130},${y + 52} V${y} Z" fill="${fill}" stroke="${C.ink}" stroke-width="3"/><ellipse cx="${dx}" cy="${y}" rx="130" ry="58" fill="#3ecf8e" stroke="${C.ink}" stroke-width="3"/>`;
  const db = box(D, 0, 0, 220, 220, 26, [C.paper3, '#e3cfa2', '#cdb789'])
    + disc(dy - 110, '#2aa56f') + disc(dy - 170, '#2aa56f') + disc(dy - 230, '#2aa56f')
    + `<text x="${dx}" y="${dy - 222}" text-anchor="middle" font-family="${SERIF}" font-weight="900" font-size="28" fill="${C.ink}">Postgres</text>`
    + `<g transform="translate(${dx - 170} ${dy - 120})">
         <path d="M0,-40 L36,-28 V6 Q36,32 0,46 Q-36,32 -36,6 V-28 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="4"/>
         <text y="10" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="20" fill="${C.paper3}">RLS</text>
       </g>`;

  // wires and the packets that travel them
  const [ax, ay] = A(115, 60, 130), [bx, by] = B(120, 100, 150), [cx2, cy2] = [dx, dy - 290];
  const wire = `M${ax},${ay} Q${(ax + bx) / 2},${by - 120} ${bx},${by} Q${(bx + cx2) / 2},${by - 120} ${cx2},${cy2}`;
  const back = `M${cx2},${cy2} Q${(bx + cx2) / 2},${by - 120} ${bx},${by} Q${(ax + bx) / 2},${by - 120} ${ax},${ay}`;
  const packet = (fill, label) => `<g><circle r="16" fill="${fill}" stroke="${C.ink}" stroke-width="3"/><text y="5" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="13" fill="${C.ink}">${label}</text></g>`;

  const caption = (x, n, title, sub) => `<g transform="translate(${x} 726)">
    <circle r="22" fill="${C.red}" stroke="${C.ink}" stroke-width="3"/><text y="8" text-anchor="middle" font-family="${SERIF}" font-weight="900" font-size="22" fill="${C.paper3}">${n}</text>
    <text x="34" y="-2" font-family="${SERIF}" font-weight="900" font-size="26" fill="${C.maroon}">${title}</text>
    <text x="34" y="24" font-family="${SANS}" font-weight="600" font-size="16" fill="#5b4331">${sub}</text></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="A request goes from the browser through the Next.js API checks to Supabase, where Row Level Security blocks anything that is not yours.">
<title>How a request flows</title>
<style>${BASE_STYLE}
  .wire{fill:none;stroke:${C.ink};stroke-width:4;stroke-dasharray:2 12;stroke-linecap:round;animation:flow 1s linear infinite}
  @keyframes flow{to{stroke-dashoffset:-14}}
</style>
<rect x="5" y="5" width="${W - 10}" height="${H - 10}" rx="30" fill="${C.paper}" stroke="${C.ink}" stroke-width="10"/>
<text x="800" y="70" text-anchor="middle" font-family="${SERIF}" font-weight="900" font-size="44" fill="${C.maroon}">How an order travels</text>
<text x="800" y="106" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="19" fill="#5b4331" textLength="1180" lengthAdjust="spacingAndGlyphs">Every request passes four checks in the API, then the database checks again. Nobody can touch another person&#8217;s cart.</text>

${browser}${api}${db}
<path class="wire" d="${wire}"/>

<!-- the order (brass) goes in, the receipt (green) comes back -->
<g opacity="0">${packet(C.brass, '₹')}
  <animateMotion path="${wire}" dur="8s" keyPoints="0;.5;.5;1;1" keyTimes="0;.2;.5;.7;1" calcMode="linear" repeatCount="indefinite"/>
  <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.7;.71;1" dur="8s" repeatCount="indefinite"/></g>
<g opacity="0">${packet('#a8d8b9', '✓')}
  <animateMotion path="${back}" dur="8s" keyPoints="0;0;1;1" keyTimes="0;.72;.95;1" calcMode="linear" repeatCount="indefinite"/>
  <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.71;.72;.95;1" dur="8s" repeatCount="indefinite"/></g>
<!-- someone else's cart: stopped by Row Level Security -->
<g opacity="0">${packet('#f1b3ad', '?')}
  <animateMotion path="${wire}" dur="8s" begin="4s" keyPoints="0;.5;.5;.93;.93" keyTimes="0;.18;.3;.45;1" calcMode="linear" repeatCount="indefinite"/>
  <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.45;.5;1" dur="8s" begin="4s" repeatCount="indefinite"/></g>
<g opacity="0" transform="translate(${cx2 - 230} ${cy2 - 40})">
  <rect x="-10" y="-30" width="210" height="44" rx="10" fill="${C.red}" stroke="${C.ink}" stroke-width="3"/>
  <text x="95" y="0" text-anchor="middle" font-family="${SANS}" font-weight="900" font-size="18" fill="${C.paper3}">✕ blocked by RLS</text>
  <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.44;.46;.62;.66;1" dur="8s" begin="4s" repeatCount="indefinite"/>
</g>

${caption(130, 1, 'Your browser', 'React pages · 3D tumbler · no secrets')}
${caption(640, 2, 'Next.js API', 'rate limit · origin · login · Zod')}
${caption(1140, 3, 'Supabase', 'RLS · place_order() · admin_stats()')}
</svg>
`;
}

save('banner.svg', banner());
save('btn-demo.svg', button({ label: 'LIVE DEMO', sub: 'kaapi-kadai-sail22.vercel.app', face: C.red, icon: 'play', lights: true }));
save('btn-code.svg', button({ label: 'SOURCE CODE', sub: 'Guru1315/Kaapi_Kadai', face: C.green, icon: 'code', delay: 1.3 }));
save('btn-setup.svg', button({ label: 'RUN IT LOCALLY', sub: '5-minute setup guide', face: C.mustard, text: C.paper3, subColor: C.ink, icon: 'book', delay: 2.6 }));
save('ticker.svg', ticker());
save('divider.svg', divider());
save('architecture.svg', architecture());
