/* =====================================================================
   Preset · sequence diagram (System / Bounded contexts / Code)
   ---------------------------------------------------------------------
   Columns: lifeline i sits at x[i]. Two rules give the minimum gaps:
     neighbours:  x[i+1] − x[i] ≥ (w[i] + w[i+1]) / 2 + 32
     messages:    x[b] − x[a]   ≥ label width + 48   for a message a→b
   Every rule points left to right, so the smallest x that meets them all
   is one pass:  x[j] = max over rules (x[i] + gap(i, j)),  i < j.
   Rows: one message every 44 px; a self call takes 60; a step heading
   adds 36; an alt fragment adds a 32 px tab on top and 16 below.
   Activation bars run from a call to the reply that answers it.
   ===================================================================== */
(function () {
const T = DK.text, esc = DK.esc, f = DK.f;
const HEAD_H = 56, ROW = 44, SELF = 60, STEP_H = 40, FRAG_TOP = 36, FRAG_BOT = 16, ACT = 10, LEFT = 176;

DK.presets.sequence = {
  edgeOpts: { radius: 6, arrow: 8 },
  build(spec) {
    const lv = spec.levels[spec.level || 'sys'];
    const nodes = lv.lifelines.map(l => Object.assign({}, l, { title: l.title, kind: l.kind }));
    nodes.forEach(n => { n.w = DK.snapUp(Math.max(144, T.measure(n.title, 13, 600) + 56)); n.h = HEAD_H; n.y = 0;
      if (n.status === 'unresolved') n.cls = 's-ghost'; });
    const ix = Object.fromEntries(nodes.map((n, i) => [n.id, i]));
    // 1 · columns: smallest x that keeps neighbours apart and fits every label
    const need = nodes.map(() => nodes.map(() => 0));
    for (let i = 0; i + 1 < nodes.length; i++) need[i][i + 1] = (nodes[i].w + nodes[i + 1].w) / 2 + 32;
    for (const m of lv.msgs) {
      if (m.from === m.to) { const i = ix[m.from]; if (i + 1 < nodes.length) need[i][i + 1] = Math.max(need[i][i + 1], T.measure(m.label, 11.5, 500) + 64); continue; }
      const a = Math.min(ix[m.from], ix[m.to]), b = Math.max(ix[m.from], ix[m.to]);
      need[a][b] = Math.max(need[a][b], T.measure(m.label, 11.5, 500) + 48);
    }
    const cx = [LEFT + nodes[0].w / 2];
    for (let j = 1; j < nodes.length; j++) { let v = -Infinity; for (let i = 0; i < j; i++) if (need[i][j]) v = Math.max(v, cx[i] + need[i][j]); cx[j] = DK.snap(v); }
    nodes.forEach((n, i) => { n.cx = cx[i]; n.x = DK.snap(cx[i] - n.w / 2); });
    const right = nodes[nodes.length - 1].x + nodes[nodes.length - 1].w;

    // 2 · rows
    let y = HEAD_H + 32, step = null;
    const edges = [], under = [], over = [], acts = [], open = {};
    const frags = [];
    lv.msgs.forEach((m, k) => {
      if (m.step && m.step !== step) {
        step = m.step; y += k ? 12 : 0;
        const st = spec.steps[m.step];
        under.push(`<line class="sq-step" x1="16" x2="${right + 24}" y1="${y}" y2="${y}"/>`
          + `<text class="sq-sn" x="16" y="${y + 22}">${esc(st.n)}</text><text class="sq-st" x="${16 + (st.n ? 22 : 0)}" y="${y + 22}">${esc(st.t)}</text>`);
        y += STEP_H - 12;
      }
      if (m.alt === 'start') { frags.push({ y0: y, label: m.altLabel, cols: [] }); y += FRAG_TOP; }
      const a = nodes[ix[m.from]], b = nodes[ix[m.to]], self = m.from === m.to;
      y += self ? 8 : 0;
      const id = `m${k}`;
      // activation: a call opens a bar on the callee, its reply closes it
      if (!m.ret && !self && m.style !== 'event') { (open[m.to] = open[m.to] || []).push({ y, by: m.from }); }
      let x1 = a.cx, x2 = b.cx;
      const actOn = id2 => (open[id2] || []).length;
      const dir = Math.sign(x2 - x1) || 1;
      x1 += dir * (actOn(m.from) ? ACT / 2 : 0); x2 -= dir * ACT / 2 * (!m.ret || actOn(m.to) ? 1 : 0);
      let pts;
      if (self) pts = [[a.cx + ACT / 2, y], [a.cx + 48, y], [a.cx + 48, y + 22], [a.cx + ACT / 2, y + 22]];
      else pts = [[x1, y], [x2, y]];
      if (m.ret) { const st = open[m.from]; if (st && st.length) { const o = st.pop(); acts.push({ x: a.cx - ACT / 2, y0: o.y - 6, y1: y + 6 }); } }
      const lw = DK.snapUp(T.measure(m.label, 11.5, 500) + 16);
      const chip = self ? { x: a.cx + 56, y: y + 2, w: lw, h: 20 } : { x: (x1 + x2) / 2 - lw / 2, y: y - 25, w: lw, h: 20 };
      edges.push({ id, from: m.from, to: m.to, pts, label: m.label, chip, style: m.ret ? 'return' : m.style || 'base', step: m.step, cls: 'sq', kindLabel: m.ret ? 'Reply' : self ? 'Self call' : 'Message', facts: m.facts, noQA: true });
      if (frags.length && !frags[frags.length - 1].done) frags[frags.length - 1].cols.push(ix[m.from], ix[m.to]);
      y += self ? SELF : ROW;
      if (m.alt === 'end') { const fr = frags[frags.length - 1]; fr.y1 = y - ROW + 16 + FRAG_BOT; fr.done = true; y += FRAG_BOT + 8; }
    });
    for (const id in open) for (const o of open[id]) acts.push({ x: nodes[ix[id]].cx - ACT / 2, y0: o.y - 6, y1: y - 20 });
    const bottom = y + 16;
    // lifelines and activation bars (never change state)
    for (const n of nodes) under.unshift(`<line class="sq-life" x1="${n.cx}" x2="${n.cx}" y1="${HEAD_H}" y2="${bottom}"/>`);
    for (const a of acts) under.push(`<rect class="sq-act" x="${a.x}" y="${a.y0}" width="${ACT}" height="${a.y1 - a.y0}" rx="2"/>`);
    for (const fr of frags) {
      const c0 = Math.min(...fr.cols), c1 = Math.max(...fr.cols), x0 = nodes[c0].cx - 40, x1 = nodes[c1].cx + 40;
      const tw = DK.snapUp(T.measure(fr.label, 11, 600) + 46);
      under.push(`<g class="sq-frag"><rect x="${x0}" y="${fr.y0}" width="${x1 - x0}" height="${fr.y1 - fr.y0}" rx="8"/><path d="M${x0} ${fr.y0 + 22}h${tw}l8-8V${fr.y0 + 8}a8 8 0 0 0-8-8H${x0 + 8}a8 8 0 0 0-8 8z"/><text x="${x0 + 10}" y="${fr.y0 + 15}"><tspan class="k">alt</tspan> ${esc(fr.label)}</text></g>`);
    }
    const W = { nodes, edges, under: under.join(''), extraBounds: [{ x: 0, y: 0, w: right + 40, h: bottom }] };
    // selecting a message connects the other messages of the same step
    W.related = sel => sel.k === 'e' ? edges.filter(e => e.step && e.step === W.edges.find(x => x.id === sel.id)?.step && e.id !== sel.id).map(e => 'e:' + e.id) : [];
    return W;
  },
  drawNode(n) {
    const icon = n.icon || 'server', tone = n.tone || 'var(--text-2)';
    return DK.frame(n, `<g style="color:${tone}">${DK.ui(icon, 16, 14, 12)}</g>` + DK.t(38, 25, n.title, 'nt') + DK.t(14, 44, n.kind || '', 'ns'), { r: 10 });
  }
};

/* ---------- sample: Complete Checkout at three levels ---------- */
const STEPS = {
  cart: { n: '', t: 'Lock and complete the cart' }, cust: { n: '1', t: 'Resolve customer' }, price: { n: '2', t: 'Calculate prices' },
  pay: { n: '3', t: 'Authorize payment' }, inv: { n: '4', t: 'Reserve inventory' }, ord: { n: '5', t: 'Create order' }, done: { n: '', t: 'Confirm' }
};
const M = (from, to, label, step, o = {}) => Object.assign({ from, to, label, step }, o);
const P = { icon: 'person', tone: 'var(--k-channel)' }, CH = { icon: 'browser', tone: 'var(--k-channel)' }, BC = { icon: 'context', tone: 'var(--k-context)' };
DK.SAMPLES = DK.SAMPLES || {};
DK.SAMPLES.seq = { preset: 'sequence', level: 'sys', steps: STEPS,
  levels: {
    sys: { lifelines: [
      Object.assign({ id: 'shopper', title: 'Shopper', kind: 'Person' }, P), Object.assign({ id: 'store', title: 'Storefront', kind: 'Channel app · Next.js' }, CH),
      { id: 'server', title: 'Medusa server', kind: 'Container · Node.js' }, { id: 'redis', title: 'Redis', kind: 'Event bus · locks', icon: 'bolt' },
      { id: 'pg', title: 'Postgres', kind: 'Database', icon: 'db' }, { id: 'psp', title: 'Payment provider', kind: 'Unresolved address', icon: 'question', tone: 'var(--warn)', status: 'unresolved' }],
      msgs: [
        M('shopper', 'store', 'Press Place order', 'cart'), M('store', 'server', 'POST /store/carts/:id/complete', 'cart'), M('server', 'redis', 'Acquire cart lock', 'cart'), M('redis', 'server', 'locked', 'cart', { ret: 1 }),
        M('server', 'pg', 'Find or create customer', 'cust'), M('pg', 'server', 'customer', 'cust', { ret: 1 }),
        M('server', 'pg', 'Read price sets', 'price'), M('pg', 'server', 'prices', 'price', { ret: 1 }),
        M('server', 'psp', 'Authorize payment session', 'pay', { style: 'ghost' }), M('psp', 'server', 'authorized', 'pay', { ret: 1 }),
        M('psp', 'server', 'declined', 'pay', { ret: 1, alt: 'start', altLabel: 'Card is declined' }), M('server', 'store', '402 Payment required', 'pay', { ret: 1, alt: 'end' }),
        M('server', 'pg', 'Create reservation items', 'inv'), M('pg', 'server', 'reserved', 'inv', { ret: 1 }),
        M('server', 'pg', 'INSERT order', 'ord'), M('pg', 'server', 'order', 'ord', { ret: 1 }), M('server', 'redis', 'emit order.placed', 'ord', { style: 'event' }),
        M('server', 'store', '200 { type: "order" }', 'done', { ret: 1 }), M('store', 'shopper', 'Show the confirmation', 'done', { ret: 1 })] },
    ctx: { lifelines: [
      Object.assign({ id: 'shopper', title: 'Shopper', kind: 'Person' }, P), Object.assign({ id: 'store', title: 'Storefront', kind: 'Channel app' }, CH),
      Object.assign({ id: 'cart', title: 'Cart', kind: 'Bounded context · owner' }, BC), Object.assign({ id: 'cust', title: 'Customers', kind: 'Bounded context' }, BC),
      Object.assign({ id: 'price', title: 'Pricing & Promotions', kind: 'Bounded context' }, BC), Object.assign({ id: 'pay', title: 'Payments', kind: 'Bounded context' }, BC),
      Object.assign({ id: 'inv', title: 'Inventory', kind: 'Bounded context' }, BC), Object.assign({ id: 'ord', title: 'Orders', kind: 'Bounded context' }, BC)],
      msgs: [
        M('shopper', 'store', 'Press Place order', 'cart'), M('store', 'cart', 'POST /complete', 'cart'), M('cart', 'cart', 'Lock the cart', 'cart'),
        M('cart', 'cust', 'resolve customer', 'cust'), M('cust', 'cart', 'customer', 'cust', { ret: 1 }),
        M('cart', 'price', 'recalculate', 'price', { style: 'suggested' }), M('price', 'cart', 'prices', 'price', { ret: 1 }),
        M('cart', 'pay', 'authorize', 'pay'), M('pay', 'cart', 'authorized', 'pay', { ret: 1 }),
        M('pay', 'cart', 'declined', 'pay', { ret: 1, alt: 'start', altLabel: 'Card is declined' }), M('cart', 'store', '402 Payment required', 'pay', { ret: 1, alt: 'end' }),
        M('cart', 'inv', 'reserve stock', 'inv'), M('inv', 'cart', 'reserved', 'inv', { ret: 1 }),
        M('cart', 'ord', 'create order', 'ord'), M('ord', 'cart', 'order', 'ord', { ret: 1 }),
        M('cart', 'store', 'order', 'done', { ret: 1 }), M('store', 'shopper', 'Show the confirmation', 'done', { ret: 1 })] },
    code: { lifelines: [
      { id: 'route', title: 'route.ts', kind: 'POST /complete', icon: 'file', tone: 'var(--k-api)' }, { id: 'wf', title: 'completeCartWorkflow', kind: 'Workflow', icon: 'flow', tone: 'var(--k-usecase)' },
      { id: 's1', title: 'findOrCreateCustomerStep', kind: 'Step 1', icon: 'file', tone: 'var(--k-context)' }, { id: 's2', title: 'getVariantPriceSetsStep', kind: 'Step 2', icon: 'file', tone: 'var(--k-context)' },
      { id: 's3', title: 'authorizePaymentSessionStep', kind: 'Step 3', icon: 'file', tone: 'var(--k-context)' }, { id: 's4', title: 'reserveInventoryStep', kind: 'Step 4', icon: 'file', tone: 'var(--k-context)' },
      { id: 's5', title: 'createOrdersStep', kind: 'Step 5', icon: 'file', tone: 'var(--k-context)' }],
      msgs: [
        M('route', 'wf', 'run({ input: { id } })', 'cart'),
        M('wf', 's1', 'invoke({ cart })', 'cust'), M('s1', 'wf', 'StepResponse(customer)', 'cust', { ret: 1 }),
        M('wf', 's2', 'invoke({ variantIds })', 'price'), M('s2', 'wf', 'StepResponse(sets)', 'price', { ret: 1 }),
        M('wf', 's3', 'invoke({ id })', 'pay'), M('s3', 'wf', 'StepResponse(res, id)', 'pay', { ret: 1 }),
        M('wf', 's4', 'invoke(reservations)', 'inv'), M('s4', 'wf', 'StepResponse(items)', 'inv', { ret: 1 }),
        M('wf', 's5', 'invoke([orderInput])', 'ord'), M('s5', 'wf', 'StepResponse(orders)', 'ord', { ret: 1 }),
        M('wf', 'route', 'WorkflowResponse(order)', 'done', { ret: 1 })] }
  }
};
})();
