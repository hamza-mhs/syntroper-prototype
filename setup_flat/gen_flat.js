// Variation 2: flat 2D line graphics. Black fill, one 1px white stroke (non-scaling), sparse accent.
const fs = require('fs');
const W = 600, H = 420, GREEN = '#3FB950', RED = '#F85149';
const f = n => Math.round(n * 100) / 100;
const NS = 'vector-effect="non-scaling-stroke"';
const ic = (x, y, k, inner) => `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">${inner}</g>`;
const node = (x, y, r, inner = '', k = 1) => `<circle cx="${x}" cy="${y}" r="${r}"/>` + (inner ? ic(x, y, k, inner) : '');
const dot = (x, y, r = 2.2, c = '#fff') => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}" stroke="none"/>`;

const GH = '<path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" transform="translate(-8 -8)" fill="#fff" stroke="none"/>';
const I = {
  folder: `<path d="M-9 -6.5H-3L-1 -4.5H9V7H-9Z" fill="none" ${NS}/>`,
  braces: `<path d="M-3 -8Q-6 -8 -6 -5V-2.5Q-6 0 -8.5 0Q-6 0 -6 2.5V5Q-6 8 -3 8M3 -8Q6 -8 6 -5V-2.5Q6 0 8.5 0Q6 0 6 2.5V5Q6 8 3 8" fill="none" ${NS}/>`,
  branch: `<path d="M-4 -5V5M5 -1Q5 4 -4 4" fill="none" ${NS}/><circle cx="-4" cy="-7" r="2" ${NS}/><circle cx="-4" cy="7" r="2" ${NS}/><circle cx="5" cy="-3" r="2" ${NS}/>`,
  lambda: `<path d="M-7 8L-1 -1M-6 -8H-3L5 8H8" fill="none" ${NS}/>`,
  bucket: `<path d="M-8 -5L-6 7Q0 9.5 6 7L8 -5" fill="none" ${NS}/><ellipse cx="0" cy="-5" rx="8" ry="2.6" fill="none" ${NS}/>`,
  db: `<ellipse cx="0" cy="-6" rx="7" ry="2.6" fill="none" ${NS}/><path d="M-7 -6V6A7 2.6 0 0 0 7 6V-6M-7 0A7 2.6 0 0 0 7 0" fill="none" ${NS}/>`,
  chip: `<rect x="-6" y="-6" width="12" height="12" rx="2" fill="none" ${NS}/><path d="M-3 -6V-9M0 -6V-9M3 -6V-9M-3 6V9M0 6V9M3 6V9M-6 -3H-9M-6 0H-9M-6 3H-9M6 -3H9M6 0H9M6 3H9" fill="none" ${NS}/>`,
  coin: `<path d="M3.5 -4.5Q2.5 -6 0 -6Q-4 -6 -4 -3Q-4 -0.6 0 0Q4 0.6 4 3Q4 6 0 6Q-2.8 6 -3.8 4.3M0 -8.5V-6M0 6V8.5" fill="none" ${NS}/>`,
  terminal: `<path d="M-7 -4L-2 0L-7 4M0 5H7" fill="none" ${NS}/>`,
  star: (() => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.4 : 8; p.push(f(r * Math.cos(a)) + ',' + f(r * Math.sin(a))); } return `<polygon points="${p.join(' ')}" fill="none" ${NS}/>`; })(),
};
let clipN = 0;
function avatar(x, y, r) {
  return `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${f(y - r * 0.2)}" r="${f(r * 0.3)}"/><path d="M${f(x - r * 0.6)} ${f(y + r * 0.8)}A${f(r * 0.62)} ${f(r * 0.56)} 0 0 1 ${f(x + r * 0.6)} ${f(y + r * 0.8)}" fill="none"/>`;
}

/* ---------- 1. Map your code ---------- */
function code() {
  let s = '';
  const hub = [292, 186];
  const src = [[96, 66, 'gh'], [96, 136, 'folder'], [96, 206, 'braces'], [96, 276, 'branch']];
  // ghost feeder lines with dot starts (behind)
  [[150, 101], [176, 171], [140, 241], [184, 92], [160, 228]].forEach(([x, y]) => { s += `<path d="M${x} ${y}H200C238 ${y} 246 ${hub[1]} ${hub[0] - 6} ${hub[1]}" fill="none"/>` + dot(x, y, 2); });
  src.forEach(([x, y]) => s += `<path d="M${x + 22} ${y}H200C238 ${y} 246 ${hub[1]} ${hub[0] - 6} ${hub[1]}" fill="none"/>`);
  src.forEach(([x, y, k]) => s += k === 'gh' ? `<circle cx="${x}" cy="${y}" r="22"/>` + ic(x, y, 1.25, GH) : node(x, y, 22, I[k], 1));
  // diff rows fanning out
  const rows = [[' ', 96], ['-', 120], ['-', 78], ['+', 132], ['+', 104], ['+', 64], [' ', 88]];
  const y0 = 108, dy = 26, xs = 392;
  rows.forEach(([t, len], i) => {
    const y = y0 + i * dy;
    s += `<path d="M${hub[0] + 6} ${hub[1]}C338 ${hub[1]} 342 ${y} 372 ${y}H${xs - 4}" fill="none"/>`;
  });
  rows.forEach(([t, len], i) => {
    const y = y0 + i * dy, c = t === '+' ? GREEN : t === '-' ? RED : '#fff';
    if (t === '+') s += `<path d="M${xs + 2} ${y}H${xs + 10}M${xs + 6} ${y - 4}V${y + 4}" stroke="${c}"/>`;
    else if (t === '-') s += `<path d="M${xs + 2} ${y}H${xs + 10}" stroke="${c}"/>`;
    else s += dot(xs + 6, y, 1.4);
    s += `<rect x="${xs + 20}" y="${y - 3.5}" width="${len}" height="7" rx="3.5" ${t === '-' ? 'stroke-dasharray="2 3"' : ''}/>`;
  });
  s += `<circle cx="${hub[0]}" cy="${hub[1]}" r="6" fill="#fff" stroke="none"/>`;
  // commit history strip
  const cols = 36, rws = 4, sz = 7, p = 10, gx = W / 2 - (cols * p - 3) / 2, gy = 322;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rws; r++) {
    const on = rnd() < 0.06 + c / cols * 0.34;
    s += on ? `<rect x="${gx + c * p}" y="${gy + r * p}" width="${sz}" height="${sz}" rx="1.5" fill="${GREEN}" stroke="none"/>` : `<rect x="${gx + c * p}" y="${gy + r * p}" width="${sz}" height="${sz}" rx="1.5"/>`;
  }
  return s;
}

/* ---------- 2. Add cloud sources ---------- */
function cloudPts(cx, cy, k) {
  const cs = [[-44, -6, 26], [0, -22, 40], [44, -2, 28]];
  const inU = (x, y) => (y >= -10 && y <= 26 && x >= -44 && x <= 44) || (y >= -10 && y <= 26 && (Math.hypot(x + 44, y - 8) <= 18 || Math.hypot(x - 44, y - 8) <= 18)) || cs.some(c => Math.hypot(x - c[0], y - c[1]) <= c[2]);
  const o = [];
  for (let i = 0; i < 240; i++) { const a = i / 240 * Math.PI * 2; let r = 0; while (inU((r + .2) * Math.cos(a), 4 + (r + .2) * Math.sin(a))) r += .2; o.push(f(cx + k * r * Math.cos(a)) + ',' + f(cy + k * (4 + r * Math.sin(a)))); }
  return o.join(' ');
}
function cloud() {
  let s = '';
  const c = [300, 196], R = 148;
  s += `<circle cx="${c[0]}" cy="${c[1]}" r="${R}" fill="none" stroke-dasharray="0.01 6"/>`;
  s += `<circle cx="${c[0]}" cy="${c[1]}" r="${R - 46}" fill="none"/>`;
  const svc = [['lambda', -90], ['bucket', -18], ['coin', 54], ['chip', 126], ['db', 198]];
  // spokes from inner ring to each service
  svc.forEach(([k, a]) => { const t = a * Math.PI / 180; s += `<path d="M${f(c[0] + (R - 46) * Math.cos(t))} ${f(c[1] + (R - 46) * Math.sin(t))}L${f(c[0] + (R - 20) * Math.cos(t))} ${f(c[1] + (R - 20) * Math.sin(t))}" fill="none"/>`; });
  // cost sparkline off the $ node
  const ct = 54 * Math.PI / 180, cx0 = c[0] + (R + 20) * Math.cos(ct), cy0 = c[1] + (R + 20) * Math.sin(ct);
  s += `<path d="M${f(cx0 - 6)} ${f(cy0 - 8)}Q${f(cx0 + 20)} ${f(cy0 + 30)} 470 372" fill="none"/>`;
  svc.forEach(([k, a]) => { const t = a * Math.PI / 180; s += node(f(c[0] + R * Math.cos(t)), f(c[1] + R * Math.sin(t)), 20, I[k], 1); });
  // cloud
  s += `<polygon points="${cloudPts(c[0], c[1] + 4, 1.25)}"/>`;
  s += `<text x="${c[0]}" y="${c[1] + 10}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="800" letter-spacing="-0.6" fill="#fff" stroke="none">aws</text>`;
  s += `<path d="M${c[0] - 20} ${c[1] + 18}Q${c[0]} ${c[1] + 26} ${c[0] + 20} ${c[1] + 18}M${c[0] + 15} ${c[1] + 15.5}L${c[0] + 20.5} ${c[1] + 18}L${c[0] + 17} ${c[1] + 22.5}" fill="none"/>`;
  // cost chart, bottom-right
  const bx = 470, by = 372, pts = [[0, 0], [18, -6], [36, -4], [54, -18], [72, -14], [90, -34], [108, -42]];
  s += `<path d="M${bx} ${by + 8}H${bx + 112}" fill="none" stroke-dasharray="2 3"/>`;
  s += `<polyline points="${pts.map(p => (bx + p[0]) + ',' + (by + p[1])).join(' ')}" fill="none"/>`;
  pts.forEach(p => s += `<circle cx="${bx + p[0]}" cy="${by + p[1]}" r="2.6"/>`);
  s += dot(bx + 108, by - 42, 2.6, GREEN);
  return s;
}

/* ---------- 3. Bring your team in ---------- */
function team() {
  let s = '';
  const root = [300, 78], L1 = [[176, 186], [300, 186], [424, 186]], L2 = [[136, 286], [216, 286], [384, 286], [464, 286]];
  const bus = (px, py, kids, ry, r) => {
    const yb = (py + ry) / 2; let d = `M${px} ${py}V${yb}`;
    let t = `<path d="${d}" fill="none"/>`;
    const xs = kids.map(k => k[0]), mn = Math.min(...xs), mx = Math.max(...xs);
    t += `<path d="M${mn} ${ry}V${yb + r}Q${mn} ${yb} ${mn + r} ${yb}H${mx - r}Q${mx} ${yb} ${mx} ${yb + r}V${ry}" fill="none"/>`;
    kids.filter(k => k[0] !== mn && k[0] !== mx).forEach(k => t += `<path d="M${k[0]} ${yb}V${ry}" fill="none"/>`);
    return t;
  };
  s += bus(root[0], root[1], L1, L1[0][1], 10);
  s += bus(L1[0][0], L1[0][1], L2.slice(0, 2), L2[0][1], 8);
  s += bus(L1[2][0], L1[2][1], L2.slice(2), L2[0][1], 8);
  s += avatar(root[0], root[1], 26);
  L1.forEach((p, i) => s += avatar(p[0], p[1], 20, 'a' + i));
  L2.forEach((p, i) => s += avatar(p[0], p[1], 15, 'b' + i));
  // name tags beside level-1 middle
  // shield team badge, top-left
  s += `<path d="M118 53.2L139.6 60.4V79.6Q139.6 101.2 118 113.2Q96.4 101.2 96.4 79.6V60.4Z"/>`;
  { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.5 : 10.5; p.push(f(118 + r * Math.cos(a)) + ',' + f(81 + r * Math.sin(a))); } s += `<polygon points="${p.join(' ')}" fill="none"/>`; }
  // ID badge on clip, top-right
  const bx = 456, by = 52;
  s += `<rect x="${bx + 16}" y="${by - 10}" width="20" height="10" rx="3"/><rect x="${bx}" y="${by}" width="52" height="68" rx="8"/>`;
  s += `<path d="M${bx + 20} ${by + 8}H${bx + 32}" fill="none"/>` + avatar(bx + 26, by + 28, 10, 'id') + `<path d="M${bx + 12} ${by + 48}H${bx + 40}M${bx + 17} ${by + 56}H${bx + 35}" fill="none"/>`;
  // team pill: stacked avatars + count
  const px = 236, py = 352;
  s += `<rect x="${px}" y="${py}" width="128" height="36" rx="18"/>`;
  [0, 1, 2].forEach(i => s += avatar(px + 22 + i * 18, py + 18, 11, 'p' + i));
  s += `<text x="${px + 92}" y="${py + 22.5}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="500" fill="#fff" stroke="none">+12</text>`;
  s += dot(px + 122, py + 6, 3, GREEN);
  return s;
}

function svg(id, body) {
  clipN = 0;
  const bg = `<defs><pattern id="d-${id}" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r=".8" fill="#fff"/></pattern><radialGradient id="g-${id}" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="m-${id}"><rect width="${W}" height="${H}" fill="url(#g-${id})"/></mask></defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" id="${id}">${bg}<rect width="${W}" height="${H}" fill="#000"/><rect class="bg" width="${W}" height="${H}" fill="url(#d-${id})" mask="url(#m-${id})"/><g class="art" fill="#000" stroke="#fff" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" ${NS}>${body()}</g></svg>`;
}
const out = { code: svg('fcode', code), cloud: svg('fcloud', cloud), team: svg('fteam', team) };
const dir = process.argv[2] || __dirname;
for (const k in out) fs.writeFileSync(dir + '/' + k + '.svg', out[k]);
module.exports = out;
