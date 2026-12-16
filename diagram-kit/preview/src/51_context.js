/* =====================================================================
   Preset · context map (Levels 1 and 2)
   ---------------------------------------------------------------------
   Layout: DK.layered, left to right. Ranks can be pinned in the spec
   (rank), vertical order too (order). A boundary (the repository or
   system) is drawn around its members; any other node that would fall
   inside it is moved out, so the boundary never lies about membership.
   Cards: kind (with its Galaxy layer colour), title, two lines of
   description, owner and repository, counts, and a drill-down action.
   ===================================================================== */
(function () {
const T = DK.text, esc = DK.esc, f = DK.f;
const W0 = 272, PAD = 16;

/* kind → icon + layer colour (colours at rest, only on the kind dot / icon) */
function kindOf(n) {
  const k = (n.kind || '').toLowerCase();
  if (n.type === 'person') return { icon: 'person', tone: 'var(--k-channel)' };
  if (n.type === 'ghost') return { icon: 'question', tone: 'var(--warn)' };
  if (k.includes('bounded context')) return { icon: 'context', tone: 'var(--k-context)' };
  if (k.includes('channel') || k.includes('next.js')) return { icon: 'browser', tone: 'var(--k-channel)' };
  if (k.includes('repository') || n.type === 'ext') return { icon: 'repo', tone: 'var(--k-int)' };
  if (k.includes('database')) return { icon: 'db', tone: 'var(--k-int)' };
  if (k.includes('event')) return { icon: 'bolt', tone: 'var(--k-int)' };
  return { icon: 'server', tone: 'var(--k-int)' };
}
const STATUS = { suggested: ['Suggested', 'warn'], unresolved: ['Unresolved', 'warn'] };

function size(n) {
  if (n.type === 'person') { n.w = DK.snapUp(Math.max(T.measure(n.title, 14, 600), T.measure(n.desc || 'Person', 11)) + 58 + 24); n.h = 64; return; }
  n.w = W0;
  n._desc = T.wrap(n.desc, W0 - PAD * 2, 12, 400, 2);
  n.h = DK.snapUp(PAD + 16 + 10 + 20 + 4 + n._desc.length * 17 + 14 + (n.owner || n.repo ? 22 : 0) + (n.drill ? 34 : 0) + PAD - 6);
}

DK.presets.context = {
  edgeOpts: { radius: 10, arrow: 9 },
  build(spec) {
    const nodes = spec.nodes.map(n => Object.assign({}, n, { title: n.title, cls: n.status === 'suggested' ? 's-suggested' : n.type === 'ghost' ? 's-ghost' : '' }));
    nodes.forEach(size);
    const N = DK.byId(nodes);
    const edges = spec.edges.map(([from, to, label, kind]) => {
      const e = { id: `${from}>${to}`, from, to, label, facts: spec.edgeFacts && spec.edgeFacts[`${from}>${to}`] };
      if (kind === 'event' || kind === 'event-down') e.style = 'event', e.kindLabel = 'Event';
      if (kind === 'ghost' || kind === 'ghost-down') e.style = 'ghost', e.kindLabel = 'Unresolved call';
      if (kind && kind.endsWith('down')) { e.fromSide = 'B'; e.toSide = 'T'; e.sameRank = true; e.noLayout = true; }
      if (N[to].status === 'suggested' && !e.style) e.style = 'suggested';
      return e;
    });
    DK.layered(nodes, edges, { dir: 'LR', rankGap: 168, rankGaps: spec.rankGaps, nodeGap: 40, keepOrder: true });
    // vertical pairs ("down" edges): the lower node sits under the upper one
    for (const e of edges) if (e.fromSide === 'B') {
      const a = N[e.from], b = N[e.to];
      b.x = DK.snap(a.x + (a.w - b.w) / 2);
      if (b.y < a.y + a.h + 72) b.y = DK.snap(a.y + a.h + 72);
    }
    const W = { nodes, edges, groups: [], blocks: [] };
    if (spec.boundary) {
      const mem = spec.boundary.members.map(id => N[id]);
      const b = DK.R.union(mem), pad = 32, head = 40;
      const g = { id: 'boundary', cls: 'boundary', x: b.x - pad, y: b.y - pad - head, w: b.w + pad * 2, h: b.h + pad * 2 + head, label: spec.boundary.label, sub: spec.boundary.sub, tone: 'var(--text-3)', labelTone: 'var(--text-2)', icon: null, r: 16 };
      W.groups.push(g);
      W.blocks.push({ x: g.x, y: g.y, w: DK.snapUp(T.measure(g.label, 12, 600) + (g.sub ? T.measure(g.sub, 11) + 8 : 0) + 28), h: 32 });
      for (const n of nodes) if (!spec.boundary.members.includes(n.id) && DK.R.hit(DK.R.inflate(g, 40), n)) n.y = DK.snap(g.y + g.h + 56);
    }
    DK.bus(W, { offset: 48 });
    DK.route(W, { margin: 16, track: 8, tracks: 4, bend: 36, cross: 30, bundle: false, prefer: 'h' });
    DK.placeLabels(W);
    return W;
  },
  drawNode(n) {
    const k = kindOf(n);
    if (n.type === 'person') {
      return DK.frame(n, `<circle cx="32" cy="32" r="16" style="fill:var(--raised)"/>${DK.ui('person', 18, 23, 23)}`
        + DK.t(58, 28, n.title, 'n14') + DK.t(58, 45, n.desc || 'Person', 'ns'), { r: 32 });
    }
    let s = '', y = PAD;
    // row 1: kind + status
    s += `<g style="color:${k.tone}">${DK.ui(k.icon, 14, PAD, y + 1)}</g>` + DK.t(PAD + 20, y + 12, n.kind, 'nk');
    const st = STATUS[n.status];
    if (st) { const p = DK.pill(0, y - 1, st[0], st[1]); s += p.svg.replace('translate(0 ', `translate(${n.w - PAD - p.w} `); }
    else if (n.owns) { const p = DK.pill(0, y - 1, 'Owns the use case'); s += p.svg.replace('translate(0 ', `translate(${n.w - PAD - p.w} `); }
    y += 26;
    // title (with step number)
    let tx = PAD;
    if (n.step) { s += `<g class="stepn"><circle cx="${PAD + 10}" cy="${y + 10}" r="10"/><text x="${PAD + 10}" y="${y + 14}" text-anchor="middle">${n.step}</text></g>`; tx += 28; }
    s += DK.t(tx, y + 15, n.title, 'n14');
    y += 26;
    s += DK.lines(PAD, y + 12, n._desc, 17, 'nd');
    y += n._desc.length * 17 + 14;
    if (n.owner || n.repo) {
      if (n.owner) s += DK.avatar(PAD, y, n.owner, 18) + DK.t(PAD + 24, y + 13, n.owner, 'ns');
      const right = [n.uc != null ? `${n.uc} use cases` : '', n.cov != null ? `${n.cov}% traced` : ''].filter(Boolean).join(' · ');
      if (right) s += DK.t(n.w - PAD, y + 13, right, 'ns', 'text-anchor="end"');
      else if (n.repo) s += DK.t(n.w - PAD, y + 13, n.repo, 'nm', 'text-anchor="end"');
      y += 22;
    }
    if (n.drill) {
      s += `<line x1="0" x2="${n.w}" y1="${y + 8}" y2="${y + 8}" class="sep"/>`
        + `<g class="dk-act drill" data-act="drill" data-arg="${esc(n.id)}"><rect x="1" y="${y + 9}" width="${n.w - 2}" height="${n.h - y - 10}" rx="0"/>${DK.t(PAD, y + 26, n.drill, 'dr')}${DK.ui('chev', 14, n.w - PAD - 14, y + 15, 'drc')}</g>`;
    }
    return DK.frame(n, s, { r: 12 });
  }
};

/* ---------- samples: Complete Checkout, Levels 1 and 2 (data from Codona DIAGRAMS) ---------- */
DK.SAMPLES = DK.SAMPLES || {};
DK.SAMPLES.l1 = { preset: 'context',
  nodes: [
    { id: 'd1-shopper', type: 'person', kind: 'Person', title: 'Shopper', desc: 'Starts checkout in the store', rank: 0, order: 0 },
    { id: 'd1-store', kind: 'Channel app', title: 'Storefront', desc: 'Next.js storefront', owner: 'Amy N.', repo: 'nextjs-starter-medusa', status: 'reviewed', uc: 9, rank: 0, order: 1 },
    { id: 'd1-ship', type: 'ext', kind: 'Other repository', title: 'shipping-rates', desc: 'Quotes shipping at checkout', owner: 'Hamza M.', repo: 'acme/shipping-rates', status: 'suggested', rank: 0, order: 2 },
    { id: 'd1-cart', owns: true, kind: 'Bounded context', title: 'Cart', desc: 'Owns Complete Checkout. Validates and locks the cart.', owner: 'Hamza M.', repo: 'medusajs/medusa', status: 'reviewed', uc: 9, cov: 100, drill: 'Open containers', rank: 1, weight: 3 },
    { id: 'd1-customers', step: 1, kind: 'Bounded context', title: 'Customers', desc: 'Resolves the customer for the cart.', owner: 'Sarah R.', uc: 4, cov: 100, rank: 2, order: 0 },
    { id: 'd1-pricing', step: 2, kind: 'Bounded context', title: 'Pricing & Promotions', desc: 'Recalculates line item prices.', owner: 'Amy N.', status: 'suggested', uc: 7, cov: 80, rank: 2, order: 1 },
    { id: 'd1-payments', step: 3, kind: 'Bounded context', title: 'Payments', desc: 'Authorizes the payment session.', owner: 'Oliver F.', uc: 6, cov: 60, rank: 2, order: 2 },
    { id: 'd1-inventory', step: 4, kind: 'Bounded context', title: 'Inventory', desc: 'Reserves stock for each item.', owner: 'Zoe K.', uc: 5, cov: 100, rank: 2, order: 3 },
    { id: 'd1-orders', step: 5, kind: 'Bounded context', title: 'Orders', desc: 'Creates the order from the cart.', owner: 'Oliver F.', uc: 8, cov: 100, rank: 2, order: 4 },
    { id: 'd1-ghost', type: 'ghost', kind: 'Unknown destination', title: 'PAYMENT_SERVICE_ADDR', desc: 'Read from config. Nothing in the 3 repositories maps it.', status: 'unresolved', rank: 3, alignWith: 'd1-payments' }
  ],
  edges: [
    ['d1-shopper', 'd1-store', 'uses', 'down'], ['d1-store', 'd1-cart', 'POST /complete'], ['d1-ship', 'd1-cart', '/rates/quote'],
    ['d1-cart', 'd1-customers', 'resolve customer'], ['d1-cart', 'd1-pricing', 'recalculate'], ['d1-cart', 'd1-payments', 'authorize'],
    ['d1-cart', 'd1-inventory', 'reserve stock'], ['d1-cart', 'd1-orders', 'order.placed', 'event'], ['d1-payments', 'd1-ghost', 'payment provider', 'ghost']
  ],
  rankGaps: [184, 264, 184],
  boundary: { label: 'Commerce engine', sub: 'medusajs/medusa', members: ['d1-cart', 'd1-customers', 'd1-pricing', 'd1-payments', 'd1-inventory', 'd1-orders'] }
};
DK.SAMPLES.l2 = { preset: 'context',
  nodes: [
    { id: 'd2-store', kind: 'Container · Next.js', title: 'Storefront', desc: 'Server-rendered shop.', owner: 'Amy N.', repo: 'nextjs-starter-medusa', rank: 0, order: 0 },
    { id: 'd2-ship', type: 'ext', kind: 'Container · Go', title: 'shipping-rates', desc: 'Rates service from the k8s manifest.', owner: 'Hamza M.', repo: 'acme/shipping-rates', status: 'suggested', rank: 0, order: 1 },
    { id: 'd2-server', owns: true, kind: 'Container · Node.js', title: 'Medusa server', desc: 'HTTP API. Runs the checkout workflow.', owner: 'Hamza M.', repo: 'packages/medusa', uc: 44, cov: 83, drill: 'Open the business process', rank: 1, order: 0, weight: 3 },
    { id: 'd2-ghost', type: 'ghost', kind: 'Unknown destination', title: 'PAYMENT_SERVICE_ADDR', desc: 'Payment provider address. Not resolved.', status: 'unresolved', rank: 1, order: 1 },
    { id: 'd2-pg', kind: 'Database · Postgres', title: 'Postgres', desc: 'Carts, orders, stock and payments.', owner: 'Ryan S.', repo: 'infra/docker-compose.yml', rank: 2, order: 0 },
    { id: 'd2-redis', kind: 'Event bus · Redis', title: 'Redis', desc: 'Workflow events and locks.', owner: 'Ryan S.', repo: 'infra/docker-compose.yml', rank: 2, order: 1 },
    { id: 'd2-worker', kind: 'Container · Node.js', title: 'Medusa worker', desc: 'Runs subscribers for order.placed.', owner: 'Oliver F.', repo: 'packages/medusa', status: 'suggested', rank: 2, order: 2 }
  ],
  edges: [
    ['d2-store', 'd2-server', 'Store API'], ['d2-ship', 'd2-server', '/rates/quote'], ['d2-server', 'd2-pg', 'SQL'],
    ['d2-server', 'd2-redis', 'events'], ['d2-redis', 'd2-worker', 'order.placed', 'event-down'], ['d2-server', 'd2-ghost', 'payments', 'ghost-down']
  ],
  rankGaps: [184, 216],
  boundary: { label: 'medusajs/medusa', sub: 'repository', members: ['d2-server', 'd2-pg', 'd2-redis', 'd2-worker'] }
};
})();
