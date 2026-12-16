/* =====================================================================
   Preset · code cards (Level 4)
   ---------------------------------------------------------------------
   Each card is a file. Collapsed it shows the lines that prove the step;
   expanded it shows the whole excerpt. A call leaves from the exact line
   that makes it (the port sits on that line) and enters the header of the
   file it calls. Cards in a column want to sit level with the line that
   calls them; DK.pack1D keeps them in order with a 24 px gap, so when a
   card opens, the cards under it move down by exactly what it grew.
   ===================================================================== */
(function () {
const T = DK.text, esc = DK.esc, f = DK.f;
const CW = 424, HEAD = 48, LH = 18, PADC = 12, FOOT = 32;
const KW = /\b(import|from|export|const|let|async|await|return|if|else|throw|new|function|type)\b/g;

function tokens(line) {
  // returns [[cls, text]...] for keywords, strings, calls, comments
  if (/^\s*\/\//.test(line)) return [['c', line]];
  const out = []; let i = 0;
  const re = /("[^"]*"|'[^']*'|`[^`]*`)|\b(import|from|export|const|let|async|await|return|if|else|throw|new|function|type)\b|([A-Za-z_$][\w$]*)(?=\()/g;
  let m;
  while ((m = re.exec(line))) {
    if (m.index > i) out.push(['', line.slice(i, m.index)]);
    out.push([m[1] ? 's' : m[2] ? 'k' : 'f', m[0]]); i = m.index + m[0].length;
  }
  if (i < line.length) out.push(['', line.slice(i)]);
  return out;
}
const visible = n => n.open ? n.lines.map((_, i) => i) : n.focus;

function size(n) {
  n.w = CW;
  const rows = visible(n).length + (n.open ? 0 : (n.focus[0] > 0 ? 1 : 0) + (n.focus[n.focus.length - 1] < n.lines.length - 1 ? 1 : 0));
  n.h = DK.snapUp(HEAD + PADC + rows * LH + PADC + (n.lines.length > n.focus.length ? FOOT : 0));
}
/* y (inside the card) of a source line, or null when it is folded away */
function lineY(n, li) {
  const vis = visible(n); let y = HEAD + PADC, row = 0;
  if (!n.open && n.focus[0] > 0) row++;
  const k = vis.indexOf(li); if (k < 0) return null;
  return y + (row + k) * LH + LH / 2;
}

DK.presets.code = {
  edgeOpts: { radius: 8, arrow: 8 },
  build(spec) {
    const open = spec.open || {};
    const nodes = spec.files.map(fl => Object.assign({ shape: 'card' }, fl, { title: fl.name, open: !!open[fl.id] }));
    nodes.forEach(size);
    const N = DK.byId(nodes);
    // columns
    let x = 0; const cols = [];
    spec.columns.forEach((ids, c) => { cols[c] = ids.map(id => N[id]); ids.forEach(id => N[id].x = x); x += CW + 120; });
    // column 0 sits level with what it calls; later columns sit level with the line that calls them
    cols[1].forEach((n, i) => n.y = i === 0 ? 0 : 0);
    let yy = 0; cols[1].forEach(n => { n.y = yy; yy += n.h + 24; });
    for (let c = 0; c < cols.length; c++) {
      if (c === 1) continue;
      const want = cols[c].map(n => {
        const call = spec.calls.find(k => k.to === n.id) || spec.calls.find(k => k.from === n.id);
        if (c > 1 && call && call.to === n.id) { const src = N[call.from], ly = lineY(src, call.line); return (ly == null ? src.y + src.h / 2 : src.y + ly) - HEAD / 2; }
        if (call && call.from === n.id) { const ly = lineY(n, call.line), tgt = N[call.to]; return tgt.y + HEAD / 2 - (ly ?? n.h / 2); }
        return 0;
      });
      const p = DK.pack1D(want, cols[c].map(n => n.h), 24);
      cols[c].forEach((n, i) => n.y = DK.snap(p[i]));
    }
    const edges = spec.calls.map(k => {
      const s = N[k.from], t = N[k.to], ly = lineY(s, k.line);
      return { id: `${k.from}>${k.to}`, from: k.from, to: k.to, label: k.label, fromSide: 'R', toSide: 'L',
        fromOffset: ly == null ? 0 : ly - s.h / 2, toOffset: HEAD / 2 - t.h / 2, kindLabel: 'Call', facts: [`${s.name}:${s.start + k.line} calls ${t.name}`] };
    });
    const W = { nodes, edges };
    DK.route(W, { margin: 16, track: 8, tracks: 4, bend: 36, cross: 30 });
    DK.placeLabels(W, { h: 18 });
    return W;
  },
  drawNode(n) {
    let s = `<rect class="codebg" x="1" y="${HEAD}" width="${n.w - 2}" height="${n.h - HEAD - 1}" rx="0"/>`
      + `<line class="sep" x1="0" x2="${n.w}" y1="${HEAD}" y2="${HEAD}"/>`;
    s += `<g style="color:var(--k-api)">${DK.ui('file', 16, 14, 16)}</g>` + DK.t(38, 23, n.name, 'nt') + DK.t(38, 38, n.path, 'nm');
    if (n.tag) { const p = DK.pill(0, 15, n.tag); s += p.svg.replace('translate(0 ', `translate(${n.w - 14 - p.w} `); }
    let y = HEAD + PADC, row = 0;
    const gutter = 44;
    const fold = yy => `<text class="fold" x="${gutter}" y="${yy + 13}">⋯</text>`;
    const vis = visible(n);
    if (!n.open && n.focus[0] > 0) { s += fold(y); row++; }
    vis.forEach((li, k) => {
      const yy = y + (row + k) * LH, hot = (n.hot || []).includes(li);
      if (hot) s += `<rect class="hot" x="1" y="${yy}" width="${n.w - 2}" height="${LH}"/>`;
      s += `<text class="lno" x="${gutter - 12}" y="${yy + 13}" text-anchor="end">${n.start + li}</text>`;
      const code = n.lines[li];
      s += `<text class="code" x="${gutter}" y="${yy + 13}" xml:space="preserve">${tokens(code).map(([c, t]) => c ? `<tspan class="t${c}">${esc(t)}</tspan>` : esc(t)).join('')}</text>`;
    });
    if (!n.open && n.focus[n.focus.length - 1] < n.lines.length - 1) s += fold(y + (row + vis.length) * LH);
    if (n.lines.length > n.focus.length) {
      const fy = n.h - FOOT, more = n.lines.length - n.focus.length;
      s += `<line class="sep" x1="0" x2="${n.w}" y1="${fy}" y2="${fy}"/><g class="dk-act drill" data-act="open" data-arg="${esc(n.id)}"><rect x="1" y="${fy + 1}" width="${n.w - 2}" height="${FOOT - 2}"/>`
        + DK.t(14, fy + 20, n.open ? 'Show the key lines only' : `Show ${more} more lines`, 'dr') + DK.ui(n.open ? 'chevU' : 'chevD', 16, n.w - 30, fy + 8, 'drc') + `</g>`;
    }
    return DK.frame(n, s, { r: 12 });
  }
};

/* ---------- sample: the code behind Complete Checkout (Medusa v2, trimmed) ---------- */
DK.SAMPLES = DK.SAMPLES || {};
DK.SAMPLES.l4 = { preset: 'code',
  files: [
    { id: 'route', name: 'route.ts', path: 'api/store/carts/[id]/complete/', tag: 'POST /complete', start: 1, focus: [10, 11, 12], hot: [10, 11],
      lines: ['import {', '  MedusaRequest,', '  MedusaResponse,', '} from "@medusajs/framework/http"', 'import { completeCartWorkflow } from "@medusajs/core-flows"', '', 'export const POST = async (', '  req: MedusaRequest,', '  res: MedusaResponse', ') => {', '  const { result } = await completeCartWorkflow(req.scope)', '    .run({ input: { id: req.params.id } })', '', '  res.status(200).json({ type: "order", order: result })', '}'] },
    { id: 'wf', name: 'complete-cart.ts', path: 'core-flows/cart/workflows/', tag: 'Workflow', start: 38, focus: [3, 4, 5, 6, 7, 8], hot: [3, 4, 5, 6, 7],
      lines: ['export const completeCartWorkflow = createWorkflow(', '  "complete-cart",', '  (input: WorkflowData<{ id: string }>) => {', '    const customer = findOrCreateCustomerStep({ cart })', '    const prices = getVariantPriceSetsStep({ variantIds })', '    const payment = authorizePaymentSessionStep({ id })', '    reserveInventoryStep(reservations)', '    const order = createOrdersStep([orderInput])', '    emitEventStep({ eventName: "order.placed" })', '    return new WorkflowResponse(order)', '  }', ')'] },
    { id: 's1', name: 'find-or-create-customer.ts', path: 'core-flows/cart/steps/', tag: 'Step 1', start: 22, focus: [2, 3, 4], hot: [3],
      lines: ['export const findOrCreateCustomerStep = createStep(', '  "find-or-create-customer",', '  async (data, { container }) => {', '    const service = container.resolve(Modules.CUSTOMER)', '    const [customer] = await service.listCustomers({ email })', '    if (customer) return new StepResponse(customer)', '    return new StepResponse(await service.createCustomers({ email }))', '  }', ')'] },
    { id: 's2', name: 'get-variant-price-sets.ts', path: 'core-flows/cart/steps/', tag: 'Step 2', start: 14, focus: [3, 4], hot: [4],
      lines: ['export const getVariantPriceSetsStep = createStep(', '  "get-variant-price-sets",', '  async (data, { container }) => {', '    const pricing = container.resolve(Modules.PRICING)', '    const sets = await pricing.calculatePrices({ id: ids }, { context })', '    return new StepResponse(sets)', '  }', ')'] },
    { id: 's3', name: 'authorize-payment-session.ts', path: 'core-flows/payment/steps/', tag: 'Step 3', start: 18, focus: [3, 4, 5], hot: [4],
      lines: ['export const authorizePaymentSessionStep = createStep(', '  "authorize-payment-session",', '  async ({ id }, { container }) => {', '    const payment = container.resolve(Modules.PAYMENT)', '    const res = await payment.authorizePaymentSession(id, {})', '    return new StepResponse(res, id)', '  },', '  // compensation: cancel the authorization', '  async (id, { container }) => cancelPayment(container, id)', ')'] },
    { id: 's4', name: 'reserve-inventory.ts', path: 'core-flows/cart/steps/', tag: 'Step 4', start: 18, focus: [3, 4], hot: [4],
      lines: ['export const reserveInventoryStep = createStep(', '  "reserve-inventory-step",', '  async (data, { container }) => {', '    const inventory = container.resolve(Modules.INVENTORY)', '    const items = await inventory.createReservationItems(data.items)', '    return new StepResponse(items, items.map((i) => i.id))', '  }', ')'] },
    { id: 's5', name: 'create-orders.ts', path: 'core-flows/order/steps/', tag: 'Step 5', start: 12, focus: [3, 4], hot: [4],
      lines: ['export const createOrdersStep = createStep(', '  "create-orders",', '  async (data, { container }) => {', '    const service = container.resolve(Modules.ORDER)', '    const orders = await service.createOrders(data)', '    return new StepResponse(orders, orders.map((o) => o.id))', '  }', ')'] }
  ],
  columns: [['route'], ['wf'], ['s1', 's2', 's3', 's4', 's5']],
  calls: [
    { from: 'route', to: 'wf', line: 10, label: 'run()' },
    { from: 'wf', to: 's1', line: 3 }, { from: 'wf', to: 's2', line: 4 }, { from: 'wf', to: 's3', line: 5 },
    { from: 'wf', to: 's4', line: 6 }, { from: 'wf', to: 's5', line: 7 }
  ]
};
})();
