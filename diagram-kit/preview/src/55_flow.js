/* =====================================================================
   Presets · flowchart and swim lane (one use case, two views)
   ---------------------------------------------------------------------
   Both are drawn from the same use case flow: steps, the decisions they
   lead to, the other paths (errors, validation, leaving) and where each
   other path goes back to or ends.
   Flowchart: DK.grid, top to bottom. The happy path is one column; other
   paths sit to the right of their decision; their endings further right.
   Loop-backs enter the step they return to from its right side.
   Swim lane: DK.grid, left to right, one lane for the persona and one
   for the system. A shopper action and the system's answer share a
   column, so every hand-off is a straight vertical line.
   Shape borders carry their type at rest (legend); interaction never
   uses those colours.
   ===================================================================== */
(function () {
const T = DK.text, esc = DK.esc, f = DK.f;
const TONE = { start: 'var(--ok)', end: 'var(--ok)', step: null, decision: 'var(--k-point)', error: 'var(--danger)', validation: 'var(--warn)', cancel: 'var(--text-3)', endalt: 'var(--text-3)' };

function size(n, wide) {
  if (n.t === 'decision') { n.shape = 'diamond'; n._l = T.wrap(n.title, 112, 11.5, 600, 2); n.w = 176; n.h = 96; return; }
  if (n.t === 'start' || n.t === 'end' || n.t === 'endalt') { n._l = [n.title]; n.w = DK.snapUp(Math.max(160, T.measure(n.title, 12, 600) + 40)); n.h = 40; return; }
  n.w = wide || 248;
  n._l = T.wrap(n.title, n.w - 56, 12.5, 600, 2);
  n._sub = n.api || n.file || (n.lines ? n.lines[0] : '');
  n.h = DK.snapUp(20 + n._l.length * 17 + (n._sub ? 22 : 0) + 14);
}
function draw(n) {
  const tone = TONE[n.t];
  const style = tone ? `style="--rest:${tone}"` : '';
  if (n.t === 'decision') {
    const ty = n.h / 2 - (n._l.length - 1) * 7.5 + 4;
    return `<g ${style}>${DK.frame(n, DK.lines(n.w / 2, ty, n._l, 15, 'fct'), { shape: 'diamond' })}</g>`;
  }
  if (n.t === 'start' || n.t === 'end' || n.t === 'endalt') {
    return `<g ${style}>${DK.frame(n, `<text class="fct" x="${n.w / 2}" y="${n.h / 2 + 4}">${esc(n.title)}</text>`, { r: n.h / 2 })}</g>`;
  }
  let s = '';
  const tx = n.num ? 44 : 16;
  if (n.num) s += `<g class="stepn"><circle cx="24" cy="${20 + 2}" r="11"/><text x="24" y="${25.5}" text-anchor="middle">${n.num}</text></g>`;
  if (n.t !== 'step') s += `<g style="color:${tone}">${DK.ui(n.t === 'cancel' ? 'chev' : 'question', 14, n.w - 28, 12)}</g>`;
  s += DK.lines(tx, 26, n._l, 17, 'fcs');
  if (n._sub) { const y = 26 + n._l.length * 17 + 2; s += `<text class="nm" x="${tx}" y="${y + 4}">${esc(clip(n._sub, n.w - tx - 14))}</text>`; }
  return `<g ${style}>${DK.frame(n, s, { r: 10 })}</g>`;
}
function clip(s, w) { s = String(s); if (T.measure(s, 11, 400, true) <= w) return s; while (s.length > 4 && T.measure(s + '…', 11, 400, true) > w) s = s.slice(0, -1); return s + '…'; }

function edgesOf(spec, N) {
  return spec.edges.map(([from, to, label, kind, o]) => {
    const e = Object.assign({ id: `${from}>${to}`, from, to, label, kindLabel: kind === 'back' ? 'Goes back' : kind === 'no' ? 'Other path' : 'Next' }, o || {});
    if (kind === 'back' || kind === 'no') { e.style = 'branch'; e.cls = 'tone'; }
    return e;
  });
}
function finish(W, opt) {
  for (const e of W.edges) if (e.style === 'branch') { const src = W.nodes.find(n => n.id === e.from); e.rest = TONE[src.t] || TONE.decision; }
  DK.route(W, Object.assign({ margin: 16, track: 8, tracks: 4, bend: 40, cross: 30 }, opt));
  DK.placeLabels(W, { h: 18 });
  return W;
}

DK.presets.flowchart = {
  edgeOpts: { radius: 10, arrow: 8 },
  build(spec) {
    const nodes = spec.nodes.map(n => Object.assign({}, n)); nodes.forEach(n => size(n));
    const N = DK.byId(nodes);
    DK.grid(nodes.map(n => ({ node: n, row: n.row, col: n.col })), { gapX: 96, gapY: 40 });
    const W = { nodes, edges: edgesOf(spec, N) };
    return finish(W, { prefer: 'v' });
  },
  drawNode: draw
};

DK.presets.swimlane = {
  edgeOpts: { radius: 10, arrow: 8 },
  build(spec) {
    const nodes = spec.nodes.map(n => Object.assign({}, n)); nodes.forEach(n => size(n, 208));
    const N = DK.byId(nodes), HEAD = 136;
    const g = DK.grid(nodes.map(n => ({ node: n, row: spec.lanes.findIndex(l => l.id === n.lane), col: n.col })), { gapX: 56, gapY: 112 });
    nodes.forEach(n => n.x += HEAD + 40);
    const width = DK.snapUp(Math.max(...nodes.map(n => n.x + n.w)) + 40);
    const W = { nodes, edges: edgesOf(spec, N), lanes: [] };
    spec.lanes.forEach((l, i) => {
      const y0 = g.ry[i] - 40, h = g.rh[i] + 80;
      W.lanes.push({ x: 0, y: y0, w: width, h, headW: HEAD, laneLabel: l.label, kind: l.kind, r: 0 });
      nodes.filter(n => n.lane === l.id).forEach(n => n.y = DK.snap(y0 + h / 2 - n.h / 2));
    });
    return finish(W, { prefer: 'h' });
  },
  drawNode: draw
};

/* ---------- samples: Complete checkout (FLOW.checkout in Codona) ---------- */
const SF = 'nextjs-starter-medusa/src/modules/';
DK.SAMPLES = DK.SAMPLES || {};
DK.SAMPLES.flow = { preset: 'flowchart',
  nodes: [
    { id: 'start', t: 'start', title: 'The cart has items', row: 0, col: 0 },
    { id: 's1', t: 'step', num: 1, title: 'Open the cart and press Go to checkout', api: 'GET /store/carts/:id', row: 1, col: 0 },
    { id: 's2', t: 'step', num: 2, title: 'Enter the shipping and billing address', api: 'POST /store/carts/:id', row: 2, col: 0 },
    { id: 'd2', t: 'decision', title: 'Address valid?', row: 3, col: 0 },
    { id: 'a1', t: 'validation', title: 'Address has errors', file: 'Required fields are marked in red', row: 3, col: 1 },
    { id: 's3', t: 'step', num: 3, title: 'Pick a delivery option', api: 'GET /store/shipping-options', row: 4, col: 0 },
    { id: 'd3', t: 'decision', title: 'Can we deliver here?', row: 5, col: 0 },
    { id: 'a2', t: 'error', title: 'No delivery option for this address', file: '“We can’t deliver to this address”', row: 5, col: 1 },
    { id: 's4', t: 'step', num: 4, title: 'Choose how to pay', api: 'POST /store/payment-collections', row: 6, col: 0 },
    { id: 's5', t: 'step', num: 5, title: 'Review the order and press Place order', api: 'POST /store/carts/:id/complete', row: 7, col: 0 },
    { id: 'd5', t: 'decision', title: 'Paid and in stock?', row: 8, col: 0 },
    { id: 'a3', t: 'error', title: 'Card is declined', file: 'The error shows under Place order', row: 8, col: 1 },
    { id: 'a4', t: 'error', title: 'An item sold out meanwhile', file: 'The stock reservation is released', row: 9, col: 1 },
    { id: 'e4', t: 'endalt', title: 'Back to the cart', row: 9, col: 2 },
    { id: 's6', t: 'step', num: 6, title: 'See the order confirmation', api: 'GET /store/orders/:id', row: 10, col: 0 },
    { id: 'end', t: 'end', title: 'Order placed and confirmation shown', row: 11, col: 0 },
    { id: 'a5', t: 'cancel', title: 'Shopper leaves checkout', file: 'Nothing is charged', row: 1, col: 2 },
    { id: 'e5', t: 'endalt', title: 'Cart kept for 30 days', row: 2, col: 2 }
  ],
  edges: [
    ['start', 's1'], ['s1', 's2'], ['s2', 'd2'], ['d2', 's3', 'Yes', 'yes', { fromSide: 'B', toSide: 'T' }], ['d2', 'a1', 'No', 'no', { fromSide: 'R', toSide: 'L' }],
    ['a1', 's2', 'Fix and retry', 'back', { fromSide: 'T', toSide: 'R', bundle: true }],
    ['s3', 'd3'], ['d3', 's4', 'Yes', 'yes', { fromSide: 'B', toSide: 'T' }], ['d3', 'a2', 'No', 'no', { fromSide: 'R', toSide: 'L' }],
    ['a2', 's2', 'Change the address', 'back', { fromSide: 'R', toSide: 'R', bundle: true }],
    ['s4', 's5'], ['s5', 'd5'], ['d5', 's6', 'Yes', 'yes', { fromSide: 'B', toSide: 'T' }],
    ['d5', 'a3', 'Declined', 'no', { fromSide: 'R', toSide: 'L', bundle: true }], ['d5', 'a4', 'Sold out', 'no', { fromSide: 'R', toSide: 'L', bundle: true }],
    ['a3', 's4', 'Pick another way to pay', 'back', { fromSide: 'T', toSide: 'R' }], ['a4', 'e4', '', 'no', { fromSide: 'R', toSide: 'L' }],
    ['s6', 'end'], ['start', 'a5', 'Any time', 'no', { fromSide: 'R', toSide: 'T' }], ['a5', 'e5', '', 'no', { fromSide: 'B', toSide: 'T' }]
  ]
};
DK.SAMPLES.swim = { preset: 'swimlane',
  lanes: [{ id: 'p', label: 'Shopper', kind: 'person' }, { id: 'sys', label: 'Storefront + Medusa', kind: 'server' }],
  nodes: [
    { id: 'start', t: 'start', title: 'The cart has items', lane: 'p', col: 0 },
    { id: 'p1', t: 'step', num: 1, title: 'Open the cart, press Go to checkout', lane: 'p', col: 1 },
    { id: 'y1', t: 'step', title: 'Load the cart and the checkout', api: 'GET /store/carts/:id', lane: 'sys', col: 1 },
    { id: 'p2', t: 'step', num: 2, title: 'Enter shipping and billing address', lane: 'p', col: 2 },
    { id: 'y2', t: 'step', title: 'Save the address on the cart', api: 'POST /store/carts/:id', lane: 'sys', col: 2 },
    { id: 'd2', t: 'decision', title: 'Address valid?', lane: 'sys', col: 3 },
    { id: 'p3', t: 'step', num: 3, title: 'Pick a delivery option', lane: 'p', col: 4 },
    { id: 'y3', t: 'step', title: 'List and price the options', api: 'GET /store/shipping-options', lane: 'sys', col: 4 },
    { id: 'p4', t: 'step', num: 4, title: 'Choose how to pay', lane: 'p', col: 5 },
    { id: 'y4', t: 'step', title: 'Start a payment session', api: 'POST /store/payment-collections', lane: 'sys', col: 5 },
    { id: 'p5', t: 'step', num: 5, title: 'Review and press Place order', lane: 'p', col: 6 },
    { id: 'y5', t: 'step', title: 'Complete the cart', api: 'POST /store/carts/:id/complete', lane: 'sys', col: 6 },
    { id: 'd5', t: 'decision', title: 'Paid and in stock?', lane: 'sys', col: 7 },
    { id: 'p6', t: 'step', num: 6, title: 'See the order confirmation', lane: 'p', col: 8 },
    { id: 'y6', t: 'step', title: 'Load the order', api: 'GET /store/orders/:id', lane: 'sys', col: 8 },
    { id: 'end', t: 'end', title: 'Order placed', lane: 'p', col: 9 }
  ],
  edges: [
    ['start', 'p1'], ['p1', 'y1', '', '', { fromSide: 'B', toSide: 'T' }], ['y1', 'p2', '', '', { fromSide: 'R', toSide: 'B' }],
    ['p2', 'y2', '', '', { fromSide: 'B', toSide: 'T' }], ['y2', 'd2'], ['d2', 'p3', 'Yes', '', { fromSide: 'T', toSide: 'L' }],
    ['d2', 'p2', 'No · fix the fields', 'back', { fromSide: 'B', toSide: 'B' }],
    ['p3', 'y3', '', '', { fromSide: 'B', toSide: 'T' }], ['y3', 'p4', '', '', { fromSide: 'R', toSide: 'B' }],
    ['p4', 'y4', '', '', { fromSide: 'B', toSide: 'T' }], ['y4', 'p5', '', '', { fromSide: 'R', toSide: 'B' }],
    ['p5', 'y5', '', '', { fromSide: 'B', toSide: 'T' }], ['y5', 'd5'], ['d5', 'p6', 'Yes', '', { fromSide: 'T', toSide: 'L' }],
    ['d5', 'p4', 'Declined · pay another way', 'back', { fromSide: 'B', toSide: 'B' }],
    ['p6', 'y6', '', '', { fromSide: 'B', toSide: 'T' }], ['y6', 'end', '', '', { fromSide: 'R', toSide: 'B' }]
  ]
};
})();
