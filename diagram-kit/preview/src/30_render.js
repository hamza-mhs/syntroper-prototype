/* =====================================================================
   Render · World → SVG markup
   ---------------------------------------------------------------------
   Paint order (bottom → top): lanes, groups, edges, label chips, nodes,
   decorations. Every interactive element carries data-id, and the edge
   line and its chip share one id, so a state class lands on both.
   Colours are CSS variables only (see the theme in page.css), so the
   same markup serves dark and light.
   ===================================================================== */
(function () {
const esc = DK.esc, f = DK.f;

/* ---------- small icon set (16 px, stroke) for kinds that are not AWS services ---------- */
DK.UI = {
  person: '<circle cx="8" cy="5.5" r="2.75"/><path d="M2.75 14c.6-2.9 2.7-4.5 5.25-4.5s4.65 1.6 5.25 4.5"/>',
  browser: '<rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2"/><path d="M1.75 6h12.5"/><path d="M4 4.4h.01M5.8 4.4h.01"/>',
  repo: '<path d="M3.5 13.25V3.5a1.75 1.75 0 0 1 1.75-1.75h7.25v9.5H5.25a1.75 1.75 0 0 0-1.75 1.75 1.75 1.75 0 0 0 1.75 1.75h7.25"/>',
  context: '<path d="M2.5 4.5 8 1.75l5.5 2.75v7L8 14.25 2.5 11.5z"/><path d="M2.5 4.5 8 7.25l5.5-2.75M8 7.25v7"/>',
  server: '<rect x="2" y="2.25" width="12" height="4.75" rx="1.5"/><rect x="2" y="9" width="12" height="4.75" rx="1.5"/><path d="M4.75 4.6h.01M4.75 11.4h.01"/>',
  db: '<ellipse cx="8" cy="3.75" rx="5.25" ry="2"/><path d="M2.75 3.75v8.5c0 1.1 2.35 2 5.25 2s5.25-.9 5.25-2v-8.5M2.75 8c0 1.1 2.35 2 5.25 2s5.25-.9 5.25-2"/>',
  bolt: '<path d="M9 1.75 3.5 9h4l-.5 5.25L12.5 7h-4z"/>',
  question: '<circle cx="8" cy="8" r="6.25"/><path d="M6.2 6.1a1.9 1.9 0 0 1 3.65.6c0 1.3-1.85 1.6-1.85 2.8M8 11.6h.01"/>',
  route: '<path d="M2 8h3.5l2-4.5h6.5M7.5 12.5H14M7.5 3.5v9"/>',
  flow: '<rect x="1.75" y="2" width="5" height="4" rx="1"/><rect x="9.25" y="10" width="5" height="4" rx="1"/><path d="M4.25 6v2.5a1.5 1.5 0 0 0 1.5 1.5h3.5"/>',
  module: '<rect x="2" y="2" width="5" height="5" rx="1.25"/><rect x="9" y="2" width="5" height="5" rx="1.25"/><rect x="2" y="9" width="5" height="5" rx="1.25"/><rect x="9" y="9" width="5" height="5" rx="1.25"/>',
  file: '<path d="M4 1.75h5l3.25 3.25v8.25a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2.75a1 1 0 0 1 1-1z"/><path d="M9 1.75V5h3.25"/>',
  gear: '<circle cx="8" cy="8" r="2"/><path d="M8 1.75v1.5M8 12.75v1.5M14.25 8h-1.5M3.25 8h-1.5M12.4 3.6l-1.05 1.05M4.65 11.35 3.6 12.4M12.4 12.4l-1.05-1.05M4.65 4.65 3.6 3.6"/>',
  team: '<circle cx="5.75" cy="5.5" r="2.25"/><circle cx="11.25" cy="6.25" r="1.75"/><path d="M1.75 13.25c.4-2.4 2-3.75 4-3.75s3.6 1.35 4 3.75M10.5 9.6c1.9 0 3.3 1.2 3.75 3.15"/>',
  org: '<rect x="5.5" y="1.75" width="5" height="3.5" rx="1"/><rect x="1.5" y="10.75" width="5" height="3.5" rx="1"/><rect x="9.5" y="10.75" width="5" height="3.5" rx="1"/><path d="M8 5.25v2.75M4 10.75V8h8v2.75"/>',
  lock: '<rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2"/>',
  cloud: '<path d="M4.5 12.5a3 3 0 0 1-.4-5.97A4.25 4.25 0 0 1 12.2 6a3.25 3.25 0 0 1 .3 6.5z"/>',
  flag: '<path d="M3.5 14.25V2M3.5 2.5h8.5l-1.75 3 1.75 3H3.5"/>',
  globe: '<circle cx="8" cy="8" r="6.25"/><path d="M1.75 8h12.5M8 1.75c1.7 1.7 2.5 3.8 2.5 6.25S9.7 12.55 8 14.25C6.3 12.55 5.5 10.45 5.5 8S6.3 3.45 8 1.75z"/>',
  key: '<circle cx="5.25" cy="10.75" r="3"/><path d="m7.4 8.6 5.6-5.6M11 4.6l1.75 1.75M9.4 6.2l1.4 1.4"/>',
  shield: '<path d="M8 1.75 13 3.5v4.25c0 3-2.1 5.4-5 6.5-2.9-1.1-5-3.5-5-6.5V3.5z"/>',
  nat: '<circle cx="8" cy="8" r="6.25"/><path d="M4.75 6.75h6.5L9.5 5M11.25 9.25h-6.5L6.5 11"/>',
  igw: '<rect x="2" y="2" width="12" height="12" rx="2"/><path d="M8 2v12M5.25 5.75 3.75 8l1.5 2.25M10.75 5.75 12.25 8l-1.5 2.25"/>',
  endpoint: '<circle cx="8" cy="8" r="2.25"/><path d="M8 1.75v4M8 10.25v4M1.75 8h4M10.25 8h4"/>',
  plus: '<path d="M8 3.5v9M3.5 8h9"/>',
  chev: '<path d="m6 4 4 4-4 4"/>',
  chevD: '<path d="m4 6 4 4 4-4"/>',
  chevU: '<path d="m4 10 4-4 4 4"/>',
  code: '<path d="m5.5 4.5-3.5 3.5 3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/>'
};
DK.ui = (name, size = 16, x = 0, y = 0, cls = '') =>
  `<g class="ui ${cls}" transform="translate(${f(x)} ${f(y)}) scale(${f(size / 16)})" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${DK.UI[name] || ''}</g>`;

/* ---------- AWS service icons (official glyphs on a flat category tile) ---------- */
DK.AWS = DK.AWS || {};
DK.awsIcon = function (name, size, x = 0, y = 0, r) {
  const ic = DK.AWS[name];
  if (!ic) return `<rect x="${f(x)}" y="${f(y)}" width="${size}" height="${size}" rx="${r ?? size * .2}" fill="#3a3d46"/>`;
  return `<g class="aws" transform="translate(${f(x)} ${f(y)})"><rect width="${size}" height="${size}" rx="${f(r ?? size * .2)}" fill="${ic.c}"/>`
    + `<g transform="scale(${f(size / 80 * 1)})" fill="#fff">${ic.g}</g></g>`;
};
/* AWS resource glyphs that are not in the service set: drawn on the category tile */
DK.awsGlyph = (glyph, colour, size, x = 0, y = 0) =>
  `<g class="aws" transform="translate(${f(x)} ${f(y)})"><rect width="${size}" height="${size}" rx="${f(size * .2)}" fill="${colour}"/>`
  + `<g transform="translate(${f(size * .19)} ${f(size * .19)}) scale(${f(size * .62 / 16)})" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${DK.UI[glyph]}</g></g>`;

/* ---------- card frame: the one shape every interactive node is drawn in ----------
   ring  outside the card, shown only when selected
   card  the fill and border that carry hover / selected / dimmed
   ct    everything inside, which fades when dimmed */
DK.frame = function (n, inner, o = {}) {
  const r = o.r ?? 10, w = n.w, h = n.h;
  let shape, ring;
  if (o.shape === 'diamond') {
    const p = (k) => `${f(w / 2)},${f(-k)} ${f(w + k)},${f(h / 2)} ${f(w / 2)},${f(h + k)} ${f(-k)},${f(h / 2)}`;
    shape = `<polygon class="card" points="${p(0)}"/>`; ring = `<polygon class="ring" points="${p(4)}"/>`;
  } else if (o.shape === 'circle') {
    shape = `<circle class="card" cx="${f(w / 2)}" cy="${f(h / 2)}" r="${f(w / 2)}"/>`; ring = `<circle class="ring" cx="${f(w / 2)}" cy="${f(h / 2)}" r="${f(w / 2 + 4)}"/>`;
  } else {
    shape = `<rect class="card" width="${w}" height="${h}" rx="${r}"/>`;
    ring = `<rect class="ring" x="-4" y="-4" width="${w + 8}" height="${h + 8}" rx="${r + 4}"/>`;
  }
  return ring + shape + `<g class="ct">${inner}</g>`;
};

/* ---------- text ---------- */
DK.t = (x, y, s, cls, extra = '') => `<text x="${f(x)}" y="${f(y)}" class="${cls}" ${extra}>${esc(s)}</text>`;
DK.lines = (x, y, lines, lh, cls) => `<text class="${cls}">${lines.map((l, i) => `<tspan x="${f(x)}" y="${f(y + i * lh)}">${esc(l)}</tspan>`).join('')}</text>`;
DK.pill = function (x, y, label, cls = '', o = {}) {                // a small rounded tag, returns {svg, w}
  const w = DK.snapUp(DK.text.measure(label, 10.5, 600) + (o.dot ? 22 : 14));
  return { w, svg: `<g class="pill ${cls}" transform="translate(${f(x)} ${f(y)})"><rect width="${w}" height="18" rx="9"/>`
    + (o.dot ? `<circle cx="9" cy="9" r="3" style="fill:${o.dot}"/>` : '')
    + `<text x="${o.dot ? 16 : 7}" y="12.5">${esc(label)}</text></g>` };
};
DK.avatar = (x, y, name, size = 18) => `<g class="av" transform="translate(${f(x)} ${f(y)})"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/><text x="${size / 2}" y="${f(size / 2 + 3.3)}" text-anchor="middle">${esc(DK.initials(name))}</text></g>`;

/* ---------- groups (AWS containers, boundaries) and lanes: never change state ---------- */
DK.drawGroup = function (g) {
  const tone = g.tone || 'var(--text-3)', tab = 28;
  const head = g.icon ? `<rect class="gt" width="${tab}" height="${tab}" rx="6" style="fill:${tone}"/>${DK.ui(g.icon, 16, 6, 6, 'gti')}` : '';
  const tx = g.icon ? tab + 10 : 14;
  return `<g class="dk-g ${g.cls || ''}" transform="translate(${f(g.x)} ${f(g.y)})">`
    + `<rect class="gb" width="${g.w}" height="${g.h}" rx="${g.r ?? 10}" style="stroke:${tone};${g.fill ? `fill:${g.fill}` : ''}" ${g.dash ? 'stroke-dasharray="6 5"' : ''}/>`
    + head
    + `<text class="gl" x="${tx}" y="${g.icon ? 18.5 : 22}" style="fill:${g.labelTone || tone}">${esc(g.label)}</text>`
    + (g.sub ? `<text class="gs" x="${f(tx + DK.text.measure(g.label, 12, 600) + 8)}" y="${g.icon ? 18.5 : 22}">${esc(g.sub)}</text>` : '') + `</g>`;
};
DK.drawLane = function (l) {
  let s = `<g class="dk-lane ${l.pool ? 'pool' : ''}" transform="translate(${f(l.x)} ${f(l.y)})"><rect class="lb" width="${l.w}" height="${l.h}" rx="${l.r ?? 0}"/>`;
  if (l.pool) s += `<path class="lh" d="M${l.r || 0} 0H${l.headW}V${l.h}H${l.r || 0}a${l.r || 0} ${l.r || 0} 0 0 1-${l.r || 0}-${l.r || 0}V${l.r || 0}a${l.r || 0} ${l.r || 0} 0 0 1 ${l.r || 0}-${l.r || 0}z"/>`
    + `<text class="lt" transform="translate(${f(l.headW / 2 + 4)} ${f(l.h / 2)}) rotate(-90)" text-anchor="middle">${esc(l.label)}</text>`;
  else if (l.headW) s += `<rect class="lh2" width="${l.headW}" height="${l.h}"/>` + (l.kind ? DK.ui(l.kind, 14, 14, 15) : '')
    + `<text class="lt2" x="${l.kind ? 34 : 14}" y="26">${esc(l.laneLabel || '')}</text>`;
  if (l.title) s += `<text class="lt2" x="16" y="24">${esc(l.title)}</text>`;
  return s + `</g>`;
};

/* ---------- edges ---------- */
DK.drawEdge = function (e, o = {}) {
  const r = o.radius ?? 8, ah = e.noArrow ? null : DK.arrowD(e.pts, o.arrow ?? 9);
  const d = DK.pathD(e.noArrow ? e.pts : DK.trimEnd(e.pts, (o.arrow ?? 9) - 2), r), full = DK.pathD(e.pts, r);
  return `<g class="dk-e s-${e.style || 'base'} ${e.implicit ? 'imp' : ''} ${e.cls || ''}" data-id="${esc(e.id)}" data-k="e"${e.rest ? ` style="--rest:${e.rest}"` : ''}>`
    + `<path class="hit" d="${full}"/><path class="ln" d="${d}"/>${ah ? `<path class="ah" d="${ah}"/>` : ''}</g>`;
};
DK.drawChip = function (e) {
  if (!e.chip) return '';
  const c = e.chip;
  return `<g class="dk-c s-${e.style || 'base'} ${e.implicit ? 'imp' : ''} ${e.cls || ''}" data-id="${esc(e.id)}" data-k="e"${e.rest ? ` style="--rest:${e.rest}"` : ''} transform="translate(${f(c.x)} ${f(c.y)})">`
    + `<rect width="${c.w}" height="${c.h}" rx="${c.h / 2}"/><text x="${f(c.w / 2)}" y="${f(c.h / 2 + 3.8)}" text-anchor="middle">${esc(e.label)}</text></g>`;
};

/* lines that share a trunk overlap there; solid lines are drawn last so a
   shared trunk always reads solid, and the dashed style shows on the branch */
DK.paintOrder = edges => edges.slice().sort((a, b) => (a.implicit ? 0 : 1) - (b.implicit ? 0 : 1) || ((a.style && a.style !== 'base') ? 0 : 1) - ((b.style && b.style !== 'base') ? 0 : 1));

/* ---------- whole world ---------- */
DK.render = function (W, preset) {
  const nodes = W.nodes.map(n => `<g class="dk-n ${n.cls || ''}" data-id="${esc(n.id)}" data-k="n" tabindex="0" role="button" aria-label="${esc(n.aria || n.title || n.id)}" style="transform:translate(${n.x}px,${n.y}px)">${preset.drawNode(n, W)}</g>`).join('');
  return `<g class="dk-lanes">${(W.lanes || []).map(DK.drawLane).join('')}</g>`
    + `<g class="dk-groups">${(W.groups || []).slice().sort((a, b) => (a.depth || 0) - (b.depth || 0)).map(DK.drawGroup).join('')}</g>`
    + `<g class="dk-under">${W.under || ''}</g>`
    + `<g class="dk-edges">${DK.paintOrder(W.edges).map(e => DK.drawEdge(e, preset.edgeOpts || {})).join('')}</g>`
    + `<g class="dk-chips">${W.edges.map(DK.drawChip).join('')}</g>`
    + `<g class="dk-nodes">${nodes}</g>`
    + `<g class="dk-over">${W.over || ''}</g>`;
};
})();
