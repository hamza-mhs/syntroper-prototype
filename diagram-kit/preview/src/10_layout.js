/* =====================================================================
   Layouts · where nodes go
   ---------------------------------------------------------------------
   DK.layered   graphs that flow one way (context maps, code cards, BPMN)
   DK.flex      nested boxes (AWS Cloud › Region › VPC › AZ › subnet)
   DK.tidyTree  hierarchies (organisation)
   DK.grid      explicit rows and columns (flowchart, swim lane)
   Every layout only sets x, y (top-left) on the nodes it is given and
   snaps them to the 8 px grid. Sizes (w, h) are set by the preset first.
   ===================================================================== */
(function () {
const R = DK.R;

/* ---------- layered (Sugiyama-style) ----------
   1. rank     longest path from the sources, or the rank the spec pins
   2. order    barycentre sweeps: each node moves to the mean position of
               its neighbours in the rank before / after (8 sweeps)
   3. columns  every rank is a column (LR) or a row (TB); its width is
               the widest node in it, ranks are `rankGap` apart
   4. offsets  inside a rank, nodes want to sit level with the mean of
               their neighbours; DK.pack1D finds the closest positions
               that keep the order and `nodeGap` between them
*/
DK.layered = function (nodes, edges, opt) {
  const o = Object.assign({ dir: 'LR', rankGap: 120, nodeGap: 32, sweeps: 8, iterations: 6, keepOrder: false }, opt || {});
  const N = DK.byId(nodes), out = {}, inc = {};
  nodes.forEach(n => { out[n.id] = []; inc[n.id] = []; });
  const E = edges.filter(e => N[e.from] && N[e.to] && e.from !== e.to && !e.noLayout);
  E.forEach(e => { out[e.from].push(e.to); inc[e.to].push(e.from); });

  // 1 · ranks (cycles are broken by ignoring edges that point back up the DFS)
  const rank = {}, state = {}, back = new Set();
  const dfs = id => { state[id] = 1; for (const t of out[id]) { if (state[t] === 1) back.add(id + '>' + t); else if (!state[t]) dfs(t); } state[id] = 2; };
  nodes.forEach(n => { if (!state[n.id]) dfs(n.id); });
  const fwd = E.filter(e => !back.has(e.from + '>' + e.to));
  nodes.forEach(n => { if (n.rank != null) rank[n.id] = n.rank; });
  let changed = true, guard = 0;
  nodes.forEach(n => { if (rank[n.id] == null) rank[n.id] = 0; });
  while (changed && guard++ < 200) {
    changed = false;
    for (const e of fwd) {
      if (N[e.to].rank != null) continue;
      const want = rank[e.from] + (e.sameRank ? 0 : 1);
      if (rank[e.to] < want) { rank[e.to] = want; changed = true; }
    }
  }
  const maxR = Math.max(0, ...Object.values(rank));
  const layers = Array.from({ length: maxR + 1 }, () => []);
  nodes.forEach(n => layers[rank[n.id]].push(n));

  // 2 · order
  const pos = {}; const setPos = () => layers.forEach(L => L.forEach((n, i) => pos[n.id] = i));
  setPos();
  if (!o.keepOrder) for (let s = 0; s < o.sweeps; s++) {
    const down = s % 2 === 0, seq = down ? layers.slice(1) : layers.slice(0, -1).reverse();
    for (const L of seq) {
      const nb = id => (down ? inc[id] : out[id]).filter(t => rank[t] !== rank[id]);
      const bc = {}; L.forEach(n => { const ns = nb(n.id); bc[n.id] = ns.length ? ns.reduce((a, t) => a + pos[t], 0) / ns.length : pos[n.id]; });
      L.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || bc[a.id] - bc[b.id] || pos[a.id] - pos[b.id]);
      L.forEach((n, i) => pos[n.id] = i);
    }
  }
  const H = o.dir === 'LR';                                        // main axis horizontal?
  const main = n => H ? n.w : n.h, cross = n => H ? n.h : n.w;

  // 3 · rank columns
  let at = 0; const colAt = [], colSize = [];
  layers.forEach((L, r) => { colSize[r] = Math.max(0, ...L.map(main)); colAt[r] = at; at += colSize[r] + (o.rankGaps ? (o.rankGaps[r] ?? o.rankGap) : o.rankGap); });
  nodes.forEach(n => { const r = rank[n.id], m = colAt[r] + (colSize[r] - main(n)) / 2; if (H) n.x = m; else n.y = m; });

  // 4 · offsets inside a rank
  const c = {};                                                     // cross-axis centre
  layers.forEach(L => { let y = -L.reduce((a, n) => a + cross(n) + o.nodeGap, -o.nodeGap) / 2; L.forEach(n => { c[n.id] = y + cross(n) / 2; y += cross(n) + o.nodeGap; }); });
  const all = id => out[id].concat(inc[id]).filter(t => rank[t] !== rank[id]);
  for (let it = 0; it < o.iterations; it++) {
    const seq = it % 2 === 0 ? layers : layers.slice().reverse();
    for (const L of seq) {
      const d = [], s = [], w = [];
      for (const n of L) {
        const ns = all(n.id);
        const want = n.alignWith && c[n.alignWith] != null ? c[n.alignWith] : ns.length ? ns.reduce((a, t) => a + c[t], 0) / ns.length : c[n.id];
        d.push(want - cross(n) / 2); s.push(cross(n)); w.push(n.weight || 1 + ns.length * .25);
      }
      const p = DK.pack1D(d, s, o.nodeGap, w);
      L.forEach((n, i) => c[n.id] = p[i] + cross(n) / 2);
    }
  }
  nodes.forEach(n => { const v = DK.snap(c[n.id] - cross(n) / 2); if (H) n.y = v; else n.x = v; if (H) n.x = DK.snap(n.x); else n.y = DK.snap(n.y); });
  return { rank, layers, back };
};

/* ---------- flex: nested rows and columns ----------
   box = { type:'row'|'col', id?, group?:{label, sub, tone, dash, fill, icon},
           gap, pad:[t,r,b,l], align:'start'|'center'|'end', children:[box|node],
           dock:[{node, side:'top'|'right'|'bottom'|'left', at?:nodeId}] }
   A node child may carry alignTo:<nodeId>: it moves along the row (or
   column) to sit centred on that node, never closer than `gap` to the
   previous child. That needs the other node's position, so the layout
   runs three passes; the second and third use the positions of the pass
   before. Groups become W.groups (drawn as AWS-style containers). */
DK.flex = function (root, nodesById, opt) {
  const o = Object.assign({ passes: 3, header: 40 }, opt || {});
  const groups = [];
  const isNode = b => !!b.__node;
  const kids = b => (b.children || []).map(c => typeof c === 'string' ? { __node: nodesById[c] } : (c.id && nodesById[c.id] && !c.type ? { __node: nodesById[c.id], gapBefore: c.gapBefore } : c));
  function measure(b) {
    if (isNode(b)) return { w: b.__node.w, h: b.__node.h };
    const ch = b._kids = kids(b), pad = b.pad || [24, 24, 24, 24], gap = b.gap ?? 24, head = b.group ? (b.header ?? o.header) : 0;
    const sizes = ch.map(measure), row = b.type === 'row';
    let cur = row ? pad[3] : pad[0] + head;
    const offs = [];
    ch.forEach((c, i) => {
      const n = c.__node;
      if (n && n.alignTo && b._abs && nodesById[n.alignTo]._abs) {
        const ref = nodesById[n.alignTo];
        const want = row ? ref._abs.x + ref.w / 2 - n.w / 2 - b._abs.x : ref._abs.y + ref.h / 2 - n.h / 2 - b._abs.y;
        cur = Math.max(cur, DK.snap(want));
      }
      offs.push(cur); cur += (row ? sizes[i].w : sizes[i].h) + (i < ch.length - 1 ? (ch[i + 1].gapBefore ?? gap) : 0);
    });
    const mainEnd = cur + (row ? pad[1] : pad[2]);
    const crossMax = Math.max(0, ...sizes.map(s => row ? s.h : s.w));
    const w = DK.snapUp(Math.max(b.minW || 0, row ? mainEnd : pad[3] + crossMax + pad[1]));
    const h = DK.snapUp(Math.max(b.minH || 0, row ? pad[0] + head + crossMax + pad[2] : mainEnd));
    b._offs = ch.map((c, i) => {
      const s = sizes[i], free = row ? (h - pad[0] - head - pad[2]) - s.h : (w - pad[3] - pad[1]) - s.w;
      const al = (c.__node && c.__node.selfAlign) || b.align || 'center';
      let k = al === 'start' ? 0 : al === 'end' ? free : free / 2;
      const ct = c.__node && c.__node.crossTo && nodesById[c.__node.crossTo];
      if (ct && ct._abs && b._abs) {                              // sit level with another node across the box
        k = row ? ct._abs.y + ct.h / 2 - c.__node.h / 2 - b._abs.y - pad[0] - head : ct._abs.x + ct.w / 2 - c.__node.w / 2 - b._abs.x - pad[3];
        k = Math.max(0, Math.min(free, k));
      }
      return row ? [offs[i], pad[0] + head + DK.snap(k)] : [pad[3] + DK.snap(k), offs[i]];
    });
    b._w = w; b._h = h;
    return { w, h };
  }
  function place(b, x, y) {
    if (isNode(b)) { b.__node.x = x; b.__node.y = y; b.__node._abs = { x, y }; return; }
    b._abs = { x, y };
    b._kids.forEach((c, i) => place(c, x + b._offs[i][0], y + b._offs[i][1]));
    if (b.group) groups.push(Object.assign({ id: b.id, x, y, w: b._w, h: b._h, depth: b.depth || 0 }, b.group));
  }
  function docks(b) {
    if (isNode(b)) return;
    (b._kids || []).forEach(docks);
    if (!b.dock) return;
    const bySide = {};
    for (const d of b.dock) (bySide[d.side] = bySide[d.side] || []).push(d);
    for (const side in bySide) {
      const list = bySide[side], horiz = side === 'top' || side === 'bottom';
      const want = list.map(d => { const n = nodesById[d.node];
        let c;
        if (Array.isArray(d.at)) {                                   // centre of the channel between two nodes
          const [a, z] = d.at.map(id => nodesById[id]);
          c = horiz ? (a.x + a.w + z.x) / 2 : (a.y + a.h + z.y) / 2;
        } else if (d.at) { const ref = nodesById[d.at]; c = horiz ? ref.x + ref.w / 2 : ref.y + ref.h / 2; }
        else c = horiz ? b._abs.x + b._w / 2 : b._abs.y + b._h / 2;
        return c + (d.shift || 0) - (horiz ? n.w : n.h) / 2; });
      const ctr = list.map((d, i) => want[i] + (horiz ? nodesById[d.node].w : nodesById[d.node].h) / 2);
      const idx = list.map((_, i) => i).sort((a, c) => ctr[a] - ctr[c] || a - c);
      const p = DK.pack1D(idx.map(i => want[i]), idx.map(i => horiz ? nodesById[list[i].node].w : nodesById[list[i].node].h), 32);
      idx.forEach((i, k) => {
        const n = nodesById[list[i].node];
        if (horiz) { n.x = DK.snap(p[k]); n.y = DK.snap((side === 'top' ? b._abs.y : b._abs.y + b._h) - n.h / 2); }
        else { n.y = DK.snap(p[k]); n.x = DK.snap((side === 'left' ? b._abs.x : b._abs.x + b._w) - n.w / 2); }
        n.docked = side; n._abs = { x: n.x, y: n.y };
      });
    }
  }
  for (let p = 0; p < o.passes; p++) { groups.length = 0; measure(root); place(root, 0, 0); docks(root); }
  return { groups, w: root._w, h: root._h };
};

/* ---------- tidy tree ----------
   Post-order: a subtree is as wide as its children side by side (or its
   own card, if wider). Pre-order: children are laid out left to right
   and the parent is centred over the span of its children. */
DK.tidyTree = function (root, opt) {
  const o = Object.assign({ gapX: 24, gapY: 72 }, opt || {});
  const span = n => { const ch = n.children || []; n._sw = ch.length ? Math.max(n.w, ch.reduce((a, c) => a + span(c), 0) + o.gapX * (ch.length - 1)) : n.w; return n._sw; };
  span(root);
  const levelH = [];
  const depth = (n, d) => { levelH[d] = Math.max(levelH[d] || 0, n.h); (n.children || []).forEach(c => depth(c, d + 1)); };
  depth(root, 0);
  const levelY = []; levelH.reduce((y, h, d) => { levelY[d] = y; return y + h + o.gapY; }, 0);
  const place = (n, x, d) => {
    n.x = DK.snap(x + (n._sw - n.w) / 2); n.y = levelY[d]; n.depth = d;
    const ch = n.children || []; if (!ch.length) return;
    const inner = ch.reduce((a, c) => a + c._sw, 0) + o.gapX * (ch.length - 1);
    let cx = x + (n._sw - inner) / 2;
    ch.forEach(c => { place(c, cx, d + 1); cx += c._sw + o.gapX; });
  };
  place(root, 0, 0);
  return { levelY, levelH };
};

/* ---------- grid: explicit rows and columns ----------
   cells = [{node, row, col, align?}] · each column is as wide as its
   widest node, each row as tall as its tallest; nodes are centred in
   their cell. Spacing can be set per column / row. */
DK.grid = function (cells, opt) {
  const o = Object.assign({ gapX: 64, gapY: 48 }, opt || {});
  const cw = [], rh = [];
  for (const c of cells) { cw[c.col] = Math.max(cw[c.col] || 0, c.node.w); rh[c.row] = Math.max(rh[c.row] || 0, c.node.h); }
  const cx = [], ry = [];
  let x = 0; for (let i = 0; i < cw.length; i++) { cx[i] = x; x += (cw[i] || 0) + (o.colGaps?.[i] ?? o.gapX); }
  let y = 0; for (let j = 0; j < rh.length; j++) { ry[j] = y; y += (rh[j] || 0) + (o.rowGaps?.[j] ?? o.gapY); }
  for (const c of cells) {
    const n = c.node;
    n.x = DK.snap(cx[c.col] + ((cw[c.col] || 0) - n.w) / 2);
    n.y = DK.snap(ry[c.row] + ((rh[c.row] || 0) - n.h) / 2);
  }
  return { cx, ry, cw, rh };
};
})();
