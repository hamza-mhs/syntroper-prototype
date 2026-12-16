/* =====================================================================
   Preset · organisation (teams)
   ---------------------------------------------------------------------
   Layout: DK.tidyTree. A subtree is as wide as its children side by side;
   a parent is centred over its children. Connectors are an elbow bus
   halfway between levels, and they never change state.
   Selecting a team opens it in place: the card grows to list its people
   and the tree re-flows around it (nodes slide, lines fade back in).
   ===================================================================== */
(function () {
const T = DK.text, esc = DK.esc, f = DK.f;
const CW = 256, ROWH = 32;

function size(n, open) {
  n.w = CW;
  n.open = open === n.id && n.people;
  n.h = n.kind === 'org' ? 88 : DK.snapUp(96 + (n.open ? 12 + n.people.length * ROWH : 0));
}

DK.presets.org = {
  build(spec) {
    const all = [];
    const mk = (t, parent) => { const n = Object.assign({}, t, { children: [] }); delete n.teams; size(n, spec.open); all.push(n); (t.teams || []).forEach(c => n.children.push(mk(c, n))); return n; };
    const root = mk(spec.org);
    DK.tidyTree(root, { gapX: 32, gapY: 80 });
    const under = [];
    const walk = n => {
      if (n.children.length) {
        const y0 = n.y + n.h, ys = Math.min(...n.children.map(c => c.y)), mid = DK.snap(y0 + (ys - y0) / 2), cx = n.x + n.w / 2;
        const xs = n.children.map(c => c.x + c.w / 2);
        under.push(`<path class="org-ln" d="M${cx} ${y0}V${mid}${xs.length > 1 ? `M${Math.min(...xs)} ${mid}H${Math.max(...xs)}` : `H${xs[0]}`}${xs.map(x => `M${x} ${mid}V${ys}`).join('')}"/>`);
      }
      n.children.forEach(walk);
    };
    walk(root);
    const nodes = all.map(n => { const o = Object.assign({}, n); delete o.children; return o; });
    return { nodes, edges: [], under: under.join('') };
  },
  drawNode(n) {
    let s = '';
    if (n.kind === 'org') {
      s += `<rect x="16" y="16" width="40" height="40" rx="10" class="orgic"/>${DK.ui('org', 20, 26, 26, 'orgi')}`
        + DK.t(68, 33, n.title, 'n14') + DK.t(68, 51, n.sub, 'ns') + DK.t(68, 69, n.note || '', 'ns');
      return DK.frame(n, s, { r: 14 });
    }
    s += `<g style="color:var(--text-2)">${DK.ui('team', 16, 16, 16)}</g>` + DK.t(40, 29, n.title, 'n14');
    s += DK.t(16, 52, `${n.people.length} people · lead ${n.lead}`, 'ns');
    // avatar stack
    n.people.slice(0, 5).forEach((p, i) => { s += DK.avatar(16 + i * 15, 64, p[0], 20); });
    if (n.people.length > 5) s += DK.t(16 + 5 * 15 + 12, 78, `+${n.people.length - 5}`, 'ns');
    s += `<g class="dk-act plus" data-act="invite" data-arg="${esc(n.id)}"><rect x="${n.w - 44}" y="58" width="28" height="28" rx="8"/>${DK.ui('plus', 14, n.w - 37, 65)}</g>`;
    if (n.open) {
      s += `<line class="sep" x1="0" x2="${n.w}" y1="96" y2="96"/>`;
      n.people.forEach((p, i) => { const y = 108 + i * ROWH; s += DK.avatar(16, y, p[0], 22) + DK.t(48, y + 15, p[0], 'pn') + DK.t(n.w - 16, y + 15, p[1], 'ns', 'text-anchor="end"'); });
    }
    return DK.frame(n, s, { r: 12 });
  }
};

DK.SAMPLES = DK.SAMPLES || {};
DK.SAMPLES.org = { preset: 'org', open: null,
  org: { id: 'org', kind: 'org', title: 'Acme Commerce', sub: 'Business system · medusajs/medusa', note: '15 people in 4 teams',
    teams: [
      { id: 't-checkout', title: 'Checkout', lead: 'Hamza M.', people: [['Hamza M.', 'Lead'], ['Sarah R.', 'Engineer'], ['Zoe K.', 'Engineer'], ['Daniel P.', 'Engineer'], ['Mia T.', 'Designer'], ['Leo B.', 'QA']],
        teams: [{ id: 't-payments', title: 'Payments', lead: 'Oliver F.', people: [['Oliver F.', 'Lead'], ['Priya S.', 'Engineer'], ['Tom W.', 'Engineer'], ['Ana G.', 'Analyst']] }] },
      { id: 't-storefront', title: 'Storefront', lead: 'Amy N.', people: [['Amy N.', 'Lead'], ['Jon H.', 'Engineer'], ['Lina V.', 'Designer']] },
      { id: 't-platform', title: 'Platform', lead: 'Ryan S.', people: [['Ryan S.', 'Lead'], ['Noah K.', 'SRE'], ['Elif D.', 'Engineer'], ['Sam J.', 'Engineer'], ['Kai M.', 'Engineer']] }
    ] }
};
})();
