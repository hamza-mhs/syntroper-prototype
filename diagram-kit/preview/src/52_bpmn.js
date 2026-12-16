/* =====================================================================
   Preset · business process, BPMN collaboration (Level 3)
   ---------------------------------------------------------------------
   Layout, all derived from the flows:
   · column (rank) = longest path along sequence flows; a message flow
     keeps sender and receiver in the same column, an association keeps
     a compensation task under the step it undoes
   · row = the lane of the element; elements that share a lane and a
     column stack, and the lane grows to fit them
   · column width = widest element in it, so events and gateways take
     little room and tasks take more
   Boundary events sit on the bottom edge of the step they belong to.
   Outside parties are collapsed pools under the platform pool; message
   flows drop straight into them (the router's port sliding does that).
   ===================================================================== */
(function () {
const T = DK.text, esc = DK.esc, f = DK.f;
const TASK_W = 176, TASK_H = 64, GW = 48, EV = 36, BEV = 28;
const POOL_HEAD = 32, LANE_HEAD = 132, COL_GAP = 48, LANE_PAD = 32, STACK_GAP = 48, EXT_H = 56;

const EV_TONE = { start: 'var(--ok)', 'start-msg': 'var(--ok)', end: 'var(--text)', 'end-msg': 'var(--text)', 'end-error': 'var(--danger)', 'throw-msg': 'var(--text-2)', 'catch-msg': 'var(--text-2)', 'throw-comp': 'var(--k-point)', 'b-error': 'var(--danger)', 'b-comp': 'var(--k-point)' };

function size(n) {
  if (n.bp === 'task') { n.w = TASK_W; n._t = T.wrap(n.title, TASK_W - 28, 12.5, 600, 2); n.h = TASK_H; }
  else if (n.bp === 'gw') { n.w = n.h = GW; n.shape = 'diamond'; }
  else if (n.bp === 'bev') { n.w = n.h = BEV; n.shape = 'circle'; n.noObstacle = true; n.noQA = true; }
  else if (n.bp === 'ev') { n.w = n.h = EV; n.shape = 'circle'; }
  if ((n.bp === 'gw' || n.bp === 'ev') && n.title) {          // the name sits under the shape and counts as part of it
    const lines = T.wrap(n.title, 132, 11, 500, 2), tw = Math.max(...lines.map(l => T.measure(l, 11, 500)));
    n._lbl = lines; n._lw = tw;
  }
}

DK.presets.bpmn = {
  edgeOpts: { radius: 8, arrow: 8 },
  build(spec) {
    const nodes = spec.nodes.map(n => Object.assign({}, n));
    nodes.forEach(size);
    const N = DK.byId(nodes);
    // names go under events and over gateways, unless a vertical flow leaves or enters that side
    for (const n of nodes) if (n._lbl) {
      const down = spec.edges.some(([a, b, , k]) => (a === n.id && k === 'msg' && N[b].bp === 'pool') || (b === n.id && k === 'msg' && spec.nodes.findIndex(x => x.id === a) > spec.nodes.findIndex(x => x.id === b) && N[a].lane !== n.lane));
      n._top = n.bp === 'gw' ? true : down;
    }
    const lanes = spec.pools.flatMap(p => p.lanes.map(l => Object.assign({ pool: p.id }, l)));
    const laneIx = Object.fromEntries(lanes.map((l, i) => [l.id, i]));
    const E = spec.edges.map(([from, to, label, kind]) => ({ id: `${from}>${to}`, from, to, label, kind: kind || 'seq', facts: spec.edgeFacts?.[`${from}>${to}`] ? [spec.edgeFacts[`${from}>${to}`]] : null }));

    // 1 · columns: longest path, message flows and associations keep the column
    const rank = {}; nodes.forEach(n => rank[n.id] = 0);
    const host = id => N[id].attach ? N[N[id].attach] : N[id];
    for (let it = 0; it < 60; it++) {
      let ch = false;
      for (const e of E) {
        if (N[e.to].bp === 'pool' || N[e.from].bp === 'pool') continue;
        const a = rank[host(e.from).id], d = e.kind === 'msg' || e.kind === 'assoc' ? 0 : 1;
        if (rank[e.to] < a + d) { rank[e.to] = a + d; ch = true; }
      }
      for (const n of nodes) if (n.attach && rank[n.id] !== rank[n.attach]) { rank[n.id] = rank[n.attach]; ch = true; }
      if (!ch) break;
    }
    const flow = nodes.filter(n => n.bp !== 'pool' && !n.attach);
    const nCol = Math.max(...flow.map(n => rank[n.id])) + 1;
    const colW = Array(nCol).fill(0);
    flow.forEach(n => colW[rank[n.id]] = Math.max(colW[rank[n.id]], n.bp === 'task' ? n.w : Math.max(n.w, Math.min(n._lw || 0, 120))));
    const colX = []; let x = POOL_HEAD + LANE_HEAD + 32;
    colW.forEach((w, i) => { colX[i] = x; x += w + COL_GAP; });
    const totalW = DK.snapUp(x - COL_GAP + 32);

    // 2 · rows: stack per (lane, column), lane height from the tallest stack
    const cell = {};
    flow.forEach(n => { const k = n.lane + '|' + rank[n.id]; (cell[k] = cell[k] || []).push(n); });
    const extH = n => n.h + (n._lbl ? 6 + n._lbl.length * 14 : 0);
    const laneH = lanes.map(l => {
      let h = 0;
      for (let c = 0; c < nCol; c++) { const st = cell[l.id + '|' + c]; if (st) h = Math.max(h, st.reduce((a, n) => a + extH(n), 0) + STACK_GAP * (st.length - 1)); }
      return Math.max(l.min || 112, DK.snapUp(h + LANE_PAD * 2));
    });
    const laneY = []; let y = 0, prevPool = null;
    lanes.forEach((l, i) => { if (prevPool && prevPool !== l.pool) y += 32; laneY[i] = y; y += laneH[i]; prevPool = l.pool; });
    for (const k in cell) {
      const [lid, c] = k.split('|'), st = cell[k], i = laneIx[lid];
      const h = st.reduce((a, n) => a + extH(n), 0) + STACK_GAP * (st.length - 1);
      // a lone event or gateway: centre the shape itself on the lane, its name hangs outside
      let yy = st.length === 1 && st[0]._lbl ? laneY[i] + laneH[i] / 2 - st[0].h / 2 - (st[0]._top ? 6 + st[0]._lbl.length * 14 : 0) : laneY[i] + (laneH[i] - h) / 2;
      for (const n of st) { n.x = DK.snap(colX[c] + (colW[c] - n.w) / 2); n.y = DK.snap(yy + (n._top && n._lbl ? 6 + n._lbl.length * 14 : 0)); yy += extH(n) + STACK_GAP; }
    }
    // boundary events on the host's bottom edge
    for (const n of nodes) if (n.attach) { const h = N[n.attach]; n.x = n.side === 'left' ? h.x + 20 : h.x + h.w - 20 - n.w; n.y = h.y + h.h - n.h / 2; }
    // the target of a boundary flow sits just below-right of the boundary event, so the flow is one clean elbow
    for (const e of E) if (e.kind === 'bnd') { const b = N[e.from], t = N[e.to], k = t.lane + '|' + rank[t.id];
      if (cell[k] && cell[k].length === 1) t.y = DK.snap(b.y + b.h + 40 - t.h / 2); }
    // collapsed pools for outside parties
    // collapsed pools span the columns they talk to; pools that don't overlap share a row
    const rows = [];
    for (const n of nodes.filter(n => n.bp === 'pool')) {
      const peers = E.filter(e => e.to === n.id || e.from === n.id).map(e => N[e.to === n.id ? e.from : e.to]);
      let x0 = Math.min(...peers.map(p => p.x)) - 120, x1 = Math.max(...peers.map(p => p.x + p.w)) + 120;
      if (x1 - x0 < 420) { const c = (x0 + x1) / 2; x0 = c - 210; x1 = c + 210; }
      x0 = Math.max(0, x0); x1 = Math.min(totalW, x1);
      let r = rows.findIndex(row => row.every(([a, b]) => x1 + 24 <= a || x0 >= b + 24));
      if (r < 0) { rows.push([]); r = rows.length - 1; }
      rows[r].push([x0, x1]);
      n.x = DK.snap(x0); n.w = DK.snapUp(x1 - x0); n.y = y + 48 + r * (EXT_H + 16); n.h = EXT_H;
    }
    // obstacles include the labels under events and gateways
    for (const n of nodes) if (n._lbl) { const w = DK.snapUp(Math.max(n.w, n._lw + 8)), lh = DK.snapUp(6 + n._lbl.length * 14); n.ob = { x: n.x + n.w / 2 - w / 2, y: n._top ? n.y - lh : n.y, w, h: n.h + lh }; }

    // 3 · pools and lanes (backgrounds, never change state)
    const W = { nodes, edges: [], lanes: [], groups: [] };
    for (const p of spec.pools) {
      const ls = lanes.map((l, i) => [l, i]).filter(([l]) => l.pool === p.id);
      const y0 = laneY[ls[0][1]], y1 = laneY[ls[ls.length - 1][1]] + laneH[ls[ls.length - 1][1]];
      W.lanes.push({ x: 0, y: y0, w: totalW, h: y1 - y0, headW: POOL_HEAD, label: p.label, r: 10, pool: 1 });
      for (const [l, i] of ls) W.lanes.push({ x: POOL_HEAD, y: laneY[i], w: totalW - POOL_HEAD, h: laneH[i], headW: LANE_HEAD, laneLabel: l.label, kind: l.kind });
    }
    // 4 · flows
    W.edges = E.map(e => {
      const o = Object.assign({}, e);
      if (e.kind === 'msg') { o.style = 'msg'; o.kindLabel = 'Message flow'; o.fromSide = 'B'; o.toSide = 'T';
        if (N[e.to].y < N[e.from].y) { o.fromSide = 'T'; o.toSide = 'B'; } }
      else if (e.kind === 'assoc') { o.style = 'assoc'; o.noArrow = true; o.fromSide = 'B'; o.toSide = 'T'; o.kindLabel = 'Compensation'; }
      else if (e.kind === 'bnd') { o.fromSide = 'B'; o.kindLabel = 'Boundary event'; }
      else o.kindLabel = 'Sequence flow';
      if (N[e.from].bp === 'gw' && !o.fromSide) {                  // gateways branch from a corner, never from the label below
        const t = N[e.to], g = N[e.from];
        o.fromSide = t.y + t.h <= g.y ? 'T' : t.y >= g.y + g.h + 8 ? 'B' : 'R';
      }
      return o;
    });
    DK.route(W, { margin: 14, track: 8, tracks: 3, bend: 36, cross: 30, prefer: 'h' });
    DK.placeLabels(W, { h: 18 });
    return W;
  },
  drawNode(n) {
    if (n.bp === 'pool') {
      return DK.frame(n, `<rect x="0" y="0" width="${POOL_HEAD}" height="${n.h}" rx="0" class="phead"/>`
        + DK.t(POOL_HEAD + 16, 24, n.title, 'n14') + DK.t(POOL_HEAD + 16, 41, n.sub || '', 'ns')
        + (n.status === 'unresolved' ? DK.pill(0, 0, 'Unresolved', 'warn').svg.replace('translate(0 0)', `translate(${POOL_HEAD + 24 + T.measure(n.title, 14, 600)} 12)`) : ''), { r: 10 });
    }
    if (n.bp === 'task') {
      const icon = n.lane === 'shopper' ? 'person' : n.comp ? 'flow' : 'gear';
      const lines = n._t, ty = n.h / 2 - (lines.length - 1) * 8 + 4;
      let s = DK.ui(icon, 14, 10, 9, 'bpi') + DK.lines(n.w / 2, ty + 2, lines, 16, 'bt');
      if (n.step) s += `<g class="stepn sm"><circle cx="${n.w - 16}" cy="16" r="8"/><text x="${n.w - 16}" y="19.3" text-anchor="middle">${n.step}</text></g>`;
      if (n.comp) s += `<path class="compm" d="M${n.w / 2 - 9} ${n.h - 10}l5-4v8zM${n.w / 2 - 2} ${n.h - 10}l5-4v8z"/>`;
      if (n.marker) s += `<g class="qmark"><circle cx="${n.w - 16}" cy="${n.h - 16}" r="8"/><text x="${n.w - 16}" y="${n.h - 12.5}" text-anchor="middle">?</text></g>`;
      return DK.frame(n, s, { r: 10 });
    }
    const lbl = n._lbl ? DK.lines(n.w / 2, n._top ? -6 - (n._lbl.length - 1) * 14 - 4 : n.h + 16, n._lbl, 14, 'bl') : '';
    if (n.bp === 'gw') {
      const c = n.w / 2, m = n.par ? `<path class="gwm" d="M${c} ${c - 10}v20M${c - 10} ${c}h20"/>` : `<path class="gwm" d="M${c - 7} ${c - 7}l14 14M${c + 7} ${c - 7}l-14 14"/>`;
      return DK.frame(n, m, { shape: 'diamond' }) + lbl;
    }
    const tone = EV_TONE[n.ev] || 'var(--text-2)', c = n.w / 2;
    let inner = '';
    if (/msg/.test(n.ev)) inner = `<path class="${/throw|end/.test(n.ev) ? 'evf' : 'evo'}" d="M${c - 7} ${c - 4.5}h14v9h-14zM${c - 7} ${c - 4.5}l7 5 7-5"/>`;
    if (/error/.test(n.ev)) inner = `<path class="evf" style="fill:var(--danger)" d="M${c - 6} ${c + 6}l3-11 4 6 5-7-3 11-4-6z"/>`;
    if (/comp/.test(n.ev)) inner = `<path class="evf" style="fill:var(--k-point)" d="M${c - 7} ${c}l6-4.5v9zM${c} ${c}l6-4.5v9z"/>`;
    if (/throw|catch/.test(n.ev)) inner = `<circle cx="${c}" cy="${c}" r="${c - 3.5}" class="evr" style="stroke:${tone}"/>` + inner;
    const w = /^end/.test(n.ev) ? 3 : 1.5;
    return `<g style="--rest:${tone};--rest-w:${w}">${DK.frame(n, inner, { shape: 'circle' })}</g>` + lbl;
  }
};

/* ---------- sample: Complete Checkout as a business process (Codona BP data) ---------- */
DK.SAMPLES = DK.SAMPLES || {};
DK.SAMPLES.l3 = { preset: 'bpmn',
  pools: [
    { id: 'shopper', label: 'Shopper', lanes: [{ id: 'shopper', label: 'Shopper', kind: 'person', min: 120 }] },
    { id: 'platform', label: 'Commerce platform', lanes: [
      { id: 'cart', label: 'Cart' }, { id: 'customers', label: 'Customers' }, { id: 'pricing', label: 'Pricing & Promotions' },
      { id: 'payments', label: 'Payments' }, { id: 'inventory', label: 'Inventory' }, { id: 'orders', label: 'Orders' }] }
  ],
  nodes: [
    { id: 's-start', bp: 'ev', ev: 'start', lane: 'shopper', title: 'Wants to buy', kind: 'Start event' },
    { id: 's-place', bp: 'task', lane: 'shopper', title: 'Place the order', kind: 'User task', owner: 'Shopper' },
    { id: 's-wait', bp: 'ev', ev: 'catch-msg', lane: 'shopper', title: 'Gets the result', kind: 'Message event' },
    { id: 's-end', bp: 'ev', ev: 'end', lane: 'shopper', title: 'Done', kind: 'End event' },
    { id: 'p-start', bp: 'ev', ev: 'start-msg', lane: 'cart', title: 'Order received', kind: 'Message start event' },
    { id: 'd3-wf', bp: 'task', lane: 'cart', title: 'Lock the cart', kind: 'Service task', desc: 'Stops a second checkout of the same cart.', owner: 'Hamza M.', facts: ['Stops a second checkout of the same cart', 'Owner Hamza M.'], src: 'core-flows/cart/steps/complete-cart.ts:24' },
    { id: 'd3-cust', bp: 'task', lane: 'customers', title: 'Resolve the customer', step: 1, kind: 'Service task', owner: 'Sarah R.', src: 'core-flows/cart/steps/find-or-create-customer.ts:41' },
    { id: 'd3-price', bp: 'task', lane: 'pricing', title: 'Calculate prices', step: 2, kind: 'Service task', owner: 'Amy N.', status: 'suggested', cls: 's-suggested', src: 'core-flows/cart/steps/get-variant-price-sets.ts:22' },
    { id: 'd3-pay', bp: 'task', lane: 'payments', title: 'Authorize payment', step: 3, kind: 'Service task', owner: 'Oliver F.' },
    { id: 'b-comp', bp: 'bev', ev: 'b-comp', attach: 'd3-pay', side: 'left', title: 'Undo', kind: 'Compensation boundary event' },
    { id: 'b-err', bp: 'bev', ev: 'b-error', attach: 'd3-pay', side: 'right', title: 'Fails', kind: 'Error boundary event' },
    { id: 'd3-comp', bp: 'task', lane: 'payments', title: 'Cancel the authorization', comp: true, kind: 'Compensation task', owner: 'Oliver F.' },
    { id: 'd3-x1', bp: 'ev', ev: 'end-error', lane: 'payments', title: 'Payment declined', kind: 'Error end event' },
    { id: 'd3-inv', bp: 'task', lane: 'inventory', title: 'Reserve stock', step: 4, kind: 'Service task', owner: 'Zoe K.', marker: '?', src: 'core-flows/cart/steps/reserve-inventory.ts:18' },
    { id: 'd3-gw2', bp: 'gw', lane: 'inventory', title: 'All items in stock?', kind: 'Decision' },
    { id: 'd3-cthrow', bp: 'ev', ev: 'throw-comp', lane: 'inventory', title: 'Undo the payment', kind: 'Compensation event' },
    { id: 'd3-x2', bp: 'ev', ev: 'end', lane: 'inventory', title: 'Out of stock', kind: 'End event' },
    { id: 'd3-ord', bp: 'task', lane: 'orders', title: 'Create the order', step: 5, kind: 'Service task', owner: 'Oliver F.', src: 'core-flows/cart/steps/create-orders.ts:12' },
    { id: 'd3-par', bp: 'gw', par: 1, lane: 'orders', title: '', kind: 'Parallel gateway' },
    { id: 'd3-ful', bp: 'task', lane: 'orders', title: 'Fulfil the order', kind: 'Call activity', owner: 'Fulfillment team' },
    { id: 'd3-msg', bp: 'ev', ev: 'throw-msg', lane: 'orders', title: 'order.placed sent', kind: 'Message event' },
    { id: 'd3-join', bp: 'gw', par: 1, lane: 'orders', title: '', kind: 'Parallel gateway' },
    { id: 'd3-end', bp: 'ev', ev: 'end-msg', lane: 'orders', title: 'Order placed', kind: 'Message end event' },
    { id: 'd3-ghost', bp: 'pool', title: 'Payment provider', sub: 'Address not resolved yet: PAYMENT_SERVICE_ADDR', status: 'unresolved', kind: 'Collapsed pool', cls: 's-ghost' },
    { id: 'd3-notify', bp: 'pool', title: 'Notification provider', sub: 'SendGrid, from medusa-config.ts', kind: 'Collapsed pool' }
  ],
  edges: [
    ['s-start', 's-place'], ['s-place', 's-wait'], ['s-wait', 's-end'],
    ['s-place', 'p-start', 'Order', 'msg'], ['p-start', 'd3-wf'], ['d3-wf', 'd3-cust'], ['d3-cust', 'd3-price'], ['d3-price', 'd3-pay'],
    ['d3-pay', 'd3-inv'], ['b-err', 'd3-x1', '', 'bnd'], ['b-comp', 'd3-comp', '', 'assoc'], ['d3-pay', 'd3-ghost', 'Authorize', 'msg'],
    ['d3-inv', 'd3-gw2'], ['d3-gw2', 'd3-ord', 'Yes'], ['d3-gw2', 'd3-cthrow', 'No'], ['d3-cthrow', 'd3-x2'],
    ['d3-ord', 'd3-par'], ['d3-par', 'd3-ful'], ['d3-par', 'd3-msg'], ['d3-ful', 'd3-join'], ['d3-msg', 'd3-join'], ['d3-join', 'd3-end'],
    ['d3-msg', 'd3-notify', 'order.placed', 'msg'], ['d3-end', 's-wait', 'Confirmation', 'msg']
  ],
  edgeFacts: {
    'd3-gw2>d3-ord': 'Every line item has stock at a location.', 'd3-gw2>d3-cthrow': 'At least one item is short. The payment is undone first.',
    'b-err>d3-x1': 'The provider declined, or didn’t answer in 30 s. Checkout stops and the cart unlocks.',
    'b-comp>d3-comp': 'Compensation: if a later step fails, this undoes Authorize payment.',
    'd3-pay>d3-ghost': 'Message to the payment provider. Its address comes from config and isn’t resolved yet.',
    's-place>p-start': 'The storefront posts to /store/carts/:id/complete.', 'd3-end>s-wait': 'The storefront shows the order confirmation.',
    'd3-msg>d3-notify': 'Sends the confirmation email.', 'd3-par>d3-ful': 'Runs at the same time as the order.placed message.'
  }
};
})();
