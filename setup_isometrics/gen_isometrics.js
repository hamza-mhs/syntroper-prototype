// Flat isometric setup graphics: black fill, single white stroke, nothing else.
const fs = require('fs');
const C = Math.sqrt(3) / 2, RX = Math.SQRT2 * C, RY = Math.SQRT2 * 0.5;
const SW = 1.5;
let OX = 0, OY = 0, BB;
const f = n => Math.round(n * 100) / 100;
const P = ([x, y, z]) => { const q = [(x - y) * C + OX, (x + y) * 0.5 - z + OY]; BB.push(q); return q; };
const V2 = ([x, y, z]) => [(x - y) * C, (x + y) * 0.5 - z];
const pts = a => a.map(P).map(q => f(q[0]) + ',' + f(q[1])).join(' ');
const poly = (a, x = '') => `<polygon points="${pts(a)}" ${x}/>`;
const line = (a, b, x = '') => { const p = P(a), q = P(b); return `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" ${x}/>`; };
const pline = (a, x = "") => `<polyline points="${pts(a)}" fill="none" ${x.replace(/fill="none"/g, "")}/>`;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dsum = a => a[0] + a[1] + a[2];

function box(x, y, z, w, d, h, a = '') {
  const X = x + w, Y = y + d, Z = z + h;
  return poly([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], a) +
    poly([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], a) +
    poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], a);
}
function frustum(cx, cy, z, rb, rt, h, a = '') {
  const [tx, ty] = P([cx, cy, z + h]), [bx, by] = P([cx, cy, z]);
  const bxr = rb * RX, byr = rb * RY, txr = rt * RX, tyr = rt * RY;
  P([cx - rb, cy + rb, z]); P([cx + rb, cy - rb, z + h]); P([cx + rb, cy + rb, z]);
  let s = '';
  if (h > 0) s += `<path d="M${f(tx - txr)} ${f(ty)}L${f(bx - bxr)} ${f(by)}A${f(bxr)} ${f(byr)} 0 0 0 ${f(bx + bxr)} ${f(by)}L${f(tx + txr)} ${f(ty)}Z" ${a}/>`;
  s += `<ellipse cx="${f(tx)}" cy="${f(ty)}" rx="${f(txr)}" ry="${f(tyr)}" ${a}/>`;
  return s;
}
const cyl = (cx, cy, z, r, h, a = '') => frustum(cx, cy, z, r, r, h, a);
function sphere(c, r, a = '') { const p = P(c); return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r * RX)}" ${a}/>`; }
function mat(o, U, V) { const a = V2(U), c = V2(V), e = P(o); return `matrix(${f(a[0])} ${f(a[1])} ${f(c[0])} ${f(c[1])} ${f(e[0])} ${f(e[1])})`; }
// planes: top (u→x, v→y), left (+y face: u→x, v→down), right (+x face: u→-y, v→down)
const TOP = [[1, 0, 0], [0, 1, 0]], TOP2 = [[0, -1, 0], [1, 0, 0]], LEFT = [[1, 0, 0], [0, 0, -1]], RIGHT = [[0, -1, 0], [0, 0, -1]];
const onPlane = (o, pl, k, inner) => `<g transform="${mat(o, mul(pl[0], k), mul(pl[1], k))}">${inner}</g>`;

function extrude(p2, o, pl, e, opt = {}) {
  const [U, V] = pl, k = opt.k || 1;
  const to3 = ([u, v]) => add(o, add(mul(U, u * k), mul(V, v * k)));
  const n = p2.length, A = p2.map(to3), B = A.map(p => add(p, e));
  const front = dsum(e) > 0 ? B : A;
  let area = 0; for (let i = 0; i < n; i++) { const a = p2[i], b = p2[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sg = area > 0 ? 1 : -1; // (u,v) with v down
  const quads = [], facing = [];
  for (let i = 0; i < n; i++) {
    const a = p2[i], b = p2[(i + 1) % n], du = b[0] - a[0], dv = b[1] - a[1];
    const nu = sg * dv, nv = -sg * du; // outward in uv
    const n3 = add(mul(U, nu), mul(V, nv));
    const fc = dsum(n3) > 1e-9; facing.push(fc);
    if (fc) { const q = [A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]]; quads.push({ q, d: dsum(q.reduce((s, p) => add(s, p), [0, 0, 0])) }); }
  }
  quads.sort((x, y) => x.d - y.d);
  let s = '';
  if (opt.smooth) {
    s += quads.map(q => poly(q.q, `stroke-width="${SW * 2 + 1.2}"`)).join('');
    s += quads.map(q => poly(q.q, 'stroke="#000" stroke-width="1.2"')).join('');
    for (let i = 0; i < n; i++) {
      const a = p2[(i - 1 + n) % n], b = p2[i], c = p2[(i + 1) % n];
      const t1 = Math.atan2(b[1] - a[1], b[0] - a[0]), t2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
      let t = Math.abs(t2 - t1); if (t > Math.PI) t = 2 * Math.PI - t;
      if (!opt.noSharp && t > 0.5 && (facing[i] || facing[(i - 1 + n) % n]) && !(facing[i] && facing[(i - 1 + n) % n] && false)) s += line(A[i], B[i]);
    }
  } else s += quads.map(q => poly(q.q)).join('');
  s += poly(front, opt.frontAttr || '');
  return s;
}
// shape helpers (uv, v down)
function rrect(x, y, w, h, r, seg = 5) {
  const out = [], cs = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= seg; i++) { const a = (a0 + 90 * i / seg) * Math.PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return out;
}
function circ(cx, cy, r, seg = 36) { const o = []; for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

const GH = 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z';
const G = (inner, x = '') => `<g ${x}>${inner}</g>`;
const ns = 'vector-effect="non-scaling-stroke"';
const glyphStroke = d => `<path d="${d}" fill="none" ${ns}/>`;

/* ---------------- Scene 1: Map your code ---------------- */
function sceneCode() {
  let s = '';
  // >_ prompt, floating back-left (behind grid)
  const chev = [[0, 0], [12, 0], [34, 22], [12, 44], [0, 44], [22, 22]];
  s += extrude(chev, [-150, 0, 118], LEFT, [0, -12, 0], { k: 1 });
  s += extrude([[42, 34], [70, 34], [70, 44], [42, 44]], [-150, 0, 118], LEFT, [0, -12, 0], { k: 1 });
  // contribution slab
  const cols = 10, rows = 7, pitch = 20, cell = 14, pad = 7;
  const W = pad * 2 + cols * pitch - (pitch - cell), D = pad * 2 + rows * pitch - (pitch - cell);
  const x0 = -W / 2, y0 = -D / 2;
  s += box(x0, y0, 0, W, D, 8);
  const r = rng(11), L = [];
  for (let c = 0; c < cols; c++) { L[c] = []; for (let rr = 0; rr < rows; rr++) { const v = r(); const bias = c / cols; L[c][rr] = Math.min(4, Math.floor(Math.pow(v, 1.6 - bias) * 5 * (0.55 + bias * 0.6))); } }
  const H = [1.5, 5, 10, 16, 24];
  for (let k = 0; k <= cols + rows - 2; k++) for (let c = 0; c < cols; c++) { const rr = k - c; if (rr < 0 || rr >= rows) continue; s += box(x0 + pad + c * pitch, y0 + pad + rr * pitch, 8, cell, cell, H[L[c][rr]]); }
  // GitHub coin
  s += cyl(-26, -34, 78, 42, 10);
  s += onPlane([-26, -34, 88], TOP2, 3.4, `<path d="${GH}" transform="translate(-8 -8)" fill="#fff" stroke="none"/>`);
  // folder with sheet, right
  const sheet = [[0, 0], [64, 0], [78, 14], [78, 70], [0, 70]];
  s += extrude(sheet, [166, 62, 104], RIGHT, [-2, 0, 0]);
  s += onPlane([166, 62, 104], RIGHT, 1, glyphStroke('M12 12H44M12 22H34'));
  const folder = [[0, 4], [4, 0], [36, 0], [46, 12], [104, 12], [108, 16], [108, 82], [104, 86], [4, 86], [0, 82]];
  s += extrude(folder, [174, 70, 86], RIGHT, [-14, 0, 0]);
  s += onPlane([174, 70, 86], RIGHT, 1, glyphStroke('M42 38L30 50L42 62M66 38L78 50L66 62M58 34L50 66'));
  // diff lines, front-left
  const rowsD = [['c', 64], ['-', 82], ['-', 54], ['+', 96], ['+', 70], ['+', 40], ['c', 58]];
  rowsD.forEach(([t, len], i) => {
    const y = 96 + i * 22, x = -128;
    if (t !== 'c') {
      s += box(x, y, 0, 12, 12, 4);
      const g = t === '+' ? 'M-3 0H3M0 -3V3' : 'M-3 0H3';
      s += onPlane([x + 6, y + 6, 4], TOP2, 1, glyphStroke(g));
    }
    s += box(x + 18, y + 2, 0, len, 8, 4, t === '-' ? 'stroke-dasharray="3 3"' : '');
  });
  return s;
}

/* ---------------- Scene 2: Add cloud sources ---------------- */
function cloudShape() {
  const cs = [[44, 38, 18], [74, 28, 25], [100, 44, 15]];
  const pill = (x, y) => { if (y < 42 || y > 70) return false; if (x >= 24 && x <= 104) return true; return Math.hypot(x - (x < 24 ? 24 : 104), y - 56) <= 14; };
  const inU = (x, y) => pill(x, y) || cs.some(c => Math.hypot(x - c[0], y - c[1]) <= c[2]);
  const cx = 66, cy = 50, out = [];
  for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2; let r = 0; while (inU(cx + (r + 0.25) * Math.cos(a), cy + (r + 0.25) * Math.sin(a))) r += 0.25; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return out;
}
function sceneCloud() {
  let s = '';
  const dash = 'stroke-dasharray="4 4"';
  s += pline([[0, 0, 0], [-130, 0, 0], [-130, -48, 0]], dash);
  s += pline([[0, 0, 0], [0, -96, 0], [96, -96, 0]], dash);
  s += pline([[0, 0, 0], [0, 116, 0], [-50, 116, 0]], dash);
  s += pline([[0, 0, 0], [116, 0, 0], [116, 80, 0]], dash);
  // S3 bucket, back-left
  s += frustum(-130, -48, 0, 18, 26, 42);
  // database stack, back-right
  for (let i = 0; i < 3; i++) s += cyl(96, -96, i * 18, 24, 12);
  // hex platform
  const hex = []; for (let i = 0; i < 6; i++) { const a = i * 60 * Math.PI / 180; hex.push([80 * Math.cos(a), 80 * Math.sin(a)]); }
  s += extrude(hex, [0, 0, 0], TOP, [0, 0, 16]);
  // cloud, upright on platform (left-facing plane), smooth extrusion
  const cl = cloudShape(), k = 1.15;
  s += extrude(cl, [-76, 16, 16 + 70 * k], LEFT, [0, -22, 0], { smooth: true, k, noSharp: true });
  // AWS coin floating above cloud
  s += cyl(40, -60, 128, 32, 8);
  s += onPlane([40, -60, 136], TOP2, 1, `<text x="0" y="3" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="21" font-weight="800" letter-spacing="-0.5" fill="#fff" stroke="none">aws</text><path d="M-16 9Q0 16 16 9M12 6.5L16.5 9L13 12.5" fill="none" stroke="#fff" ${ns}/>`);
  // lambda, front-left, upright
  const lam = [[2, 0], [16, 0], [46, 60], [58, 60], [58, 70], [40, 70], [27, 42], [14, 70], [0, 70], [20, 28], [12, 10], [2, 10]];
  s += extrude(lam, [-80, 116, 70], LEFT, [0, -12, 0]);
  // cost: bars + coin stack, front-right
  s += box(98, 72, 0, 100, 30, 5);
  [16, 26, 22, 44].forEach((h, i) => s += box(104 + i * 23, 80, 5, 14, 14, h));
  for (let i = 0; i < 4; i++) s += cyl(222, 102, i * 6, 15, 6);
  s += onPlane([222, 102, 24], TOP2, 1, `<text x="0" y="6" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="17" font-weight="700" fill="#fff" stroke="none">$</text>`);
  return s;
}

/* ---------------- Scene 3: Bring your team in ---------------- */
function sceneTeam() {
  let s = '';
  // shield badge, back-left floating
  const q = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  const shield = [[0, 6], [28, 0], [56, 6], [56, 36]];
  for (let i = 1; i <= 10; i++) shield.push(q([56, 36], [56, 62], [28, 76], i / 10));
  for (let i = 1; i < 10; i++) shield.push(q([28, 76], [0, 62], [0, 36], i / 10));
  s += extrude(shield, [-150, -66, 118], LEFT, [0, -10, 0], { smooth: true });
  const star = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 6 : 14; star.push([28 + rr * Math.cos(a), 36 + rr * Math.sin(a)]); }
  s += onPlane([-150, -66, 118], LEFT, 1, `<polygon points="${star.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" ${ns}/>`);
  // name badge on lanyard, back-right floating
  const bo = [120, -60, 124];
  s += extrude(rrect(0, 0, 80, 104, 9), bo, RIGHT, [-4, 0, 0], { smooth: true });
  s += onPlane(bo, RIGHT, 1, `<rect x="30" y="8" width="20" height="5" rx="2.5" ${ns}/><circle cx="40" cy="42" r="15" ${ns}/><circle cx="40" cy="38" r="5" ${ns}/><path d="M31 52a10 9 0 0 1 18 0" fill="none" ${ns}/>` + glyphStroke('M20 72H60M28 84H52'));
  // org tree lines on ground
  const R = [-130, 0], L1 = [[-20, -80], [-20, 0], [-20, 80]], L2 = [[90, -36], [90, 36]];
  s += pline([[R[0], 0, 0], [-75, 0, 0]]);
  s += pline([[-75, -80, 0], [-75, 80, 0]]);
  L1.forEach(([x, y]) => s += pline([[-75, y, 0], [x, y, 0]]));
  s += pline([[-20, 0, 0], [35, 0, 0]]);
  s += pline([[35, -36, 0], [35, 36, 0]]);
  L2.forEach(([x, y]) => s += pline([[35, y, 0], [x, y, 0]]));
  // pedestals + pawns, back to front
  const nodes = [[R[0], R[1], 30, 16, 1.25], ...L1.map(p => [p[0], p[1], 22, 10, 1]), ...L2.map(p => [p[0], p[1], 18, 8, 0.85])];
  nodes.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])).forEach(([x, y, r, h, k]) => {
    s += cyl(x, y, 0, r, h);
    s += frustum(x, y, h, 11 * k, 8 * k, 20 * k);
    s += sphere([x, y, h + 20 * k + 9 * k], 8 * k);
  });
  // people list: three pills lying flat, front-right
  for (let i = 0; i < 3; i++) {
    const o = [128, -16 + i * 30, 0];
    s += extrude(rrect(0, 0, 96, 24, 12, 8), o, TOP, [0, 0, 7], { smooth: true });
    s += onPlane([o[0], o[1], 7], TOP, 1, `<circle cx="12" cy="12" r="7" ${ns}/>` + glyphStroke(`M26 9H${i === 1 ? 70 : 82}M26 16H${i === 2 ? 50 : 60}`));
  }
  return s;
}

function svg(id, body) {
  BB = []; OX = 0; OY = 0; const content = body();
  const xs = BB.map(p => p[0]), ys = BB.map(p => p[1]);
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
  const W = 600, H = 420, tx = W / 2 - (minx + maxx) / 2, ty = H / 2 - (miny + maxy) / 2;
  const pat = `<defs><pattern id="d-${id}" width="${f(34.641)}" height="20" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r="1"/><circle cx="34.641" cy="0" r="1"/><circle cx="0" cy="20" r="1"/><circle cx="34.641" cy="20" r="1"/><circle cx="17.32" cy="10" r="1"/></pattern><radialGradient id="g-${id}" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="m-${id}"><rect width="${W}" height="${H}" fill="url(#g-${id})"/></mask></defs>`;
  return { size: [f(maxx - minx), f(maxy - miny)], s: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" id="${id}">${pat}<rect width="${W}" height="${H}" fill="#000"/><g class="bg" mask="url(#m-${id})" fill="#fff"><rect width="${W}" height="${H}" fill="url(#d-${id})"/></g><g class="art" transform="translate(${f(tx)} ${f(ty)})" fill="#000" stroke="#fff" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round">${content}</g></svg>` };
}
const out = { code: svg('code', sceneCode), cloud: svg('cloud', sceneCloud), team: svg('team', sceneTeam) };
for (const k in out) { fs.writeFileSync(__dirname + '/' + k + '.svg', out[k].s); console.log(k, out[k].size); }
module.exports = out;
