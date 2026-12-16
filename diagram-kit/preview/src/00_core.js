/* =====================================================================
   Syntroper Diagram Kit · core
   ---------------------------------------------------------------------
   Pipeline for every diagram:

     spec (plain data) ──► preset.build() ──► World ──► DK.render() ──► SVG
                              │  layout            │
                              │  DK.route()        └─► DK.Diagram (camera,
                              ▼                         states, detail card)
                         positions + paths

   A World is plain data and has no DOM, so the same build runs in the
   browser, in Node (tests, CLI export) and in the TypeScript package.

   World = {
     nodes:  [{id, x, y, w, h, shape, kind, title, ...}]   x,y = top-left
     edges:  [{id, from, to, pts:[[x,y]...], label, chip:{x,y,w,h}, style}]
     groups: [{id, x, y, w, h, label, sub, tone, dash, fill, icon}]
     lanes:  [{...}]  backgrounds that never change state
     bounds: {x, y, w, h}
   }
   ===================================================================== */
'use strict';
const DK = { presets: {}, version: '0.1.0-preview' };

/* ---------- grid: every position and size lands on an 8 px grid ---------- */
DK.GRID = 8;
DK.snap = v => Math.round(v / DK.GRID) * DK.GRID;
DK.snapUp = v => Math.ceil(v / DK.GRID) * DK.GRID;

/* ---------- strings ---------- */
DK.esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
DK.f = n => (Math.round(n * 10) / 10).toString();          // one decimal, no trailing zeros

/* ---------- text measuring ----------
   The browser measures with a canvas in the real font, so cards fit their
   text exactly. Node (tests, CLI) falls back to average glyph widths for
   Inter, which are within about 3% for UI text. */
DK.FONT = '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
DK.MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';
DK.text = (() => {
  let ctx = null;
  const cache = new Map();
  const AVG = { 400: .555, 500: .57, 600: .585, 700: .6 };
  function measure(str, size = 12, weight = 400, mono = false) {
    str = String(str == null ? '' : str);
    const key = `${size}|${weight}|${mono ? 1 : 0}|${str}`;
    if (cache.has(key)) return cache.get(key);
    let w;
    if (typeof document !== 'undefined') {
      if (!ctx) ctx = document.createElement('canvas').getContext('2d');
      ctx.font = `${weight} ${size}px ${mono ? DK.MONO : DK.FONT}`;
      w = ctx.measureText(str).width;
    } else {
      w = str.length * size * (mono ? .6 : (AVG[weight] || .56));
    }
    cache.set(key, w);
    return w;
  }
  /* Greedy word wrap. Returns the lines; never more than maxLines (last one gets an ellipsis). */
  function wrap(str, width, size = 12, weight = 400, maxLines = 2) {
    const words = String(str || '').split(/\s+/).filter(Boolean), lines = [];
    let cur = '';
    for (const wd of words) {
      const t = cur ? cur + ' ' + wd : wd;
      if (measure(t, size, weight) <= width || !cur) cur = t;
      else { lines.push(cur); cur = wd; }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      const keep = lines.slice(0, maxLines);
      let last = keep[maxLines - 1] + '…';
      while (measure(last, size, weight) > width && last.length > 2) last = last.slice(0, -2) + '…';
      keep[maxLines - 1] = last;
      return keep;
    }
    return lines;
  }
  return { measure, wrap };
})();

/* ---------- rectangles: {x, y, w, h}, x/y = top-left ---------- */
DK.R = {
  inflate: (r, m) => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m }),
  /* strict overlap: touching edges do not count */
  hit: (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h,
  inside: (r, x, y) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h,
  cx: r => r.x + r.w / 2,
  cy: r => r.y + r.h / 2,
  union(list) {
    if (!list.length) return { x: 0, y: 0, w: 0, h: 0 };
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of list) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  },
  /* does the axis-aligned segment (x1,y1)-(x2,y2) pass through the inside of r? */
  segHit(r, x1, y1, x2, y2) {
    if (y1 === y2) { const a = Math.min(x1, x2), b = Math.max(x1, x2); return y1 > r.y && y1 < r.y + r.h && a < r.x + r.w && b > r.x; }
    const a = Math.min(y1, y2), b = Math.max(y1, y2); return x1 > r.x && x1 < r.x + r.w && a < r.y + r.h && b > r.y;
  }
};

/* ---------- 1-D placement with order and minimum gaps ----------
   Given items in a fixed order with wanted positions d[i], sizes s[i] and a
   gap g, find positions p[i] that keep the order (p[i+1] >= p[i]+s[i]+g) and
   minimise  sum w[i]·(p[i]-d[i])².  This is isotonic regression, solved
   exactly by "pool adjacent violators": items that would collide are merged
   into one block placed at the weighted mean of what its members want.
   Used by the layered layout (vertical order inside a rank) and by docked
   items that must not overlap. */
DK.pack1D = function (d, s, g, w) {
  const n = d.length; if (!n) return [];
  w = w || d.map(() => 1);
  // shift every item so the constraint becomes q[i+1] >= q[i]
  const off = [0]; for (let i = 1; i < n; i++) off[i] = off[i - 1] + s[i - 1] + g;
  const blocks = [];
  for (let i = 0; i < n; i++) {
    blocks.push({ sum: w[i] * (d[i] - off[i]), wt: w[i], n: 1 });
    while (blocks.length > 1) {
      const b = blocks[blocks.length - 1], a = blocks[blocks.length - 2];
      if (a.sum / a.wt <= b.sum / b.wt) break;
      a.sum += b.sum; a.wt += b.wt; a.n += b.n; blocks.pop();
    }
  }
  const p = []; let i = 0;
  for (const b of blocks) { const v = b.sum / b.wt; for (let k = 0; k < b.n; k++, i++) p[i] = v + off[i]; }
  return p;
};

/* ---------- colours at rest: Galaxy layers (from LAYERS in Codona) ----------
   These say what an element is. Interaction never uses them, and they are
   only ever used on kind dots and icons, never on borders or lines. */
DK.LAYER = {
  channel: { dark: '#A8DAFF', light: '#1F6FB2', name: 'Channel app' },
  usecase: { dark: '#B4A7FF', light: '#5B45D6', name: 'Use case' },
  api: { dark: '#6FD6C8', light: '#0E8577', name: 'Exposed API' },
  context: { dark: '#F59AC3', light: '#C53C7F', name: 'Bounded context' },
  point: { dark: '#FFB27A', light: '#C2570F', name: 'Integration point' },
  integration: { dark: '#A3A7B5', light: '#5C6070', name: 'Integration' }
};

/* ---------- small helpers ---------- */
DK.initials = name => String(name || '').split(/\s+/).map(p => p[0]).join('').slice(0, 2).toUpperCase();
DK.byId = list => Object.fromEntries(list.map(x => [x.id, x]));
DK.worldBounds = function (W, pad = 0) {
  const rs = [...W.nodes, ...(W.groups || []), ...(W.lanes || []), ...(W.extraBounds || [])];
  for (const e of W.edges) for (const [x, y] of (e.pts || [])) rs.push({ x, y, w: 0, h: 0 });
  for (const e of W.edges) if (e.chip) rs.push(e.chip);
  return DK.R.inflate(DK.R.union(rs), pad);
};

if (typeof module !== 'undefined') module.exports = DK;
