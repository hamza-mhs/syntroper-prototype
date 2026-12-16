/* =====================================================================
   Router · orthogonal edges that never pass through a node
   ---------------------------------------------------------------------
   1. Sides   Each end of an edge leaves from one side of its node
              (L, R, T, B). The preset can fix it; otherwise the side
              facing the other node is used.
   2. Ports   Ends that share a side are spread along it, ordered by
              where the other end is, so lines leaving one side never
              cross each other. Bundled ends share one port and one trunk.
   3. Grid    A sparse grid is built from the obstacles: one line at
              `margin` outside every node edge, the centre line of every
              free channel between nodes, plus parallel tracks `track` px
              apart. Every corner a route can take lies on this grid.
   4. Search  A* over (grid point, heading). Cost of a step =
                length
              + bend      when the heading changes
              + cross     when it crosses another edge
              + reuse·len when it runs on top of another edge
              + border·len when it runs along a group border
              Bundle siblings pay share·len instead, so they merge.
   5. Labels  A chip goes on the free part of the route where it covers
              no node, no other chip, and the fewest other lines.
   ===================================================================== */
(function () {
const R = DK.R;
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];               // 0 +x, 1 +y, 2 -x, 3 -y
const SIDE_OUT = { R: 0, B: 1, L: 2, T: 3 };                   // outward heading of a side

DK.ROUTE_DEFAULTS = {
  margin: 16,      // clearance between a line and any node
  track: 8,        // distance between parallel lines in a channel
  tracks: 3,       // extra tracks on each side of a channel centre
  bend: 32,        // cost of one corner, in px of length
  cross: 24,       // cost of crossing another edge
  reuse: 600,      // cost per px of running on top of another edge
  share: .35,      // cost factor per px when a bundle sibling already runs here
  border: 3,       // cost factor per px along a group border
  portGap: 16,     // preferred distance between ports on one side
  prefer: 'h',     // 'h': horizontal sides first (LR diagrams), 'v': vertical first (TB)
  bundle: false,   // true: all ends on one side with the same direction share a port
  radius: 8        // corner radius when drawn
};

/* ---------- 1 · sides ---------- */
function pickSide(a, b, prefer) {
  const right = b.x >= a.x + a.w, left = b.x + b.w <= a.x, below = b.y >= a.y + a.h, above = b.y + b.h <= a.y;
  const h = right ? 'R' : left ? 'L' : null, v = below ? 'B' : above ? 'T' : null;
  if (prefer === 'v') return v || h || 'B';
  return h || v || 'R';
}
const OPP = { L: 'R', R: 'L', T: 'B', B: 'T' };

function sidePoint(n, side, t) {                                // t = offset from the side centre
  if (side === 'L') return [n.x, R.cy(n) + t];
  if (side === 'R') return [n.x + n.w, R.cy(n) + t];
  if (side === 'T') return [R.cx(n) + t, n.y];
  return [R.cx(n) + t, n.y + n.h];
}

/* ---------- 2 · ports ---------- */
function assignPorts(W, N, o) {
  const ends = new Map();                                        // "node|side" → [{e, which}]
  for (const e of W.edges) {
    const a = N[e.from], b = N[e.to];
    e._fs = e.fromSide || pickSide(a, b, o.prefer);
    e._ts = e.toSide || (e.fromSide && !e.toSide ? autoTo(a, b, e._fs, o) : OPP[pickSide(a, b, o.prefer)]);
    for (const [which, id, side] of [['from', e.from, e._fs], ['to', e.to, e._ts]]) {
      const k = id + '|' + side; if (!ends.has(k)) ends.set(k, []); ends.get(k).push({ e, which });
    }
  }
  for (const [k, list] of ends) {
    const [id, side] = k.split('|'), n = N[id], vert = side === 'L' || side === 'R';
    // one slot per bundle (same direction), one slot per unbundled end
    const slots = [];
    for (const it of list) {
      const other = N[it.which === 'from' ? it.e.to : it.e.from];
      const key = (it.e.bundle !== undefined ? it.e.bundle : o.bundle) ? 'b:' + it.which + (it.e.bundleKey || '') : 'e:' + it.e.id + it.which;
      let s = slots.find(x => x.key === key);
      if (!s) { s = { key, items: [], pos: [] }; slots.push(s); }
      s.items.push(it); s.pos.push(vert ? R.cy(other) : R.cx(other));
    }
    for (const s of slots) s.at = s.pos.reduce((a, b) => a + b, 0) / s.pos.length;
    slots.sort((a, b) => a.at - b.at || (a.key < b.key ? -1 : 1));
    const len = vert ? n.h : n.w, gap = Math.min(o.portGap, (len - 8) / Math.max(1, slots.length));
    slots.forEach((s, i) => {
      const t = slots.length === 1 ? 0 : (i - (slots.length - 1) / 2) * gap;
      for (const it of s.items) {
        it.e[it.which === 'from' ? '_fp' : '_tp'] = sidePoint(n, side, it.e[it.which === 'from' ? 'fromOffset' : 'toOffset'] ?? t);
        it.e._bundled = it.e._bundled || s.items.length > 1;
        if (s.items.length > 1) it.e['_b' + it.which] = id + '|' + side + '|' + s.key;
      }
    });
  }
}
function autoTo(a, b, fs) {                                      // target side when only the source side is fixed
  // one elbow when the target is off to the side, straight on when it is ahead
  const h = fs === 'L' || fs === 'R';
  const ahead = h ? (fs === 'R' ? b.x >= a.x + a.w : b.x + b.w <= a.x) : (fs === 'B' ? b.y >= a.y + a.h : b.y + b.h <= a.y);
  if (h) return ahead && !(b.y >= a.y + a.h || b.y + b.h <= a.y) ? OPP[fs] : (R.cy(b) > R.cy(a) ? 'T' : 'B');
  if (ahead && !(b.x >= a.x + a.w || b.x + b.w <= a.x)) return OPP[fs];
  return R.cx(b) > R.cx(a) ? 'L' : 'R';
}

/* ---------- 3 · grid ---------- */
function uniq(arr) { arr.sort((a, b) => a - b); const out = []; for (const v of arr) if (!out.length || v - out[out.length - 1] > .5) out.push(v); return out; }

function channelLines(edgesLo, edgesHi, m, track, tracks, out) {
  // edgesLo/Hi: sorted obstacle boundaries; add centre + tracks of every free gap
  const all = uniq(edgesLo.concat(edgesHi));
  for (let i = 0; i + 1 < all.length; i++) {
    const a = all[i], b = all[i + 1];
    if (b - a < 2 * m) continue;
    const c = Math.round((a + b) / 8) * 4; out.push(c);
    for (let k = 1; k <= tracks; k++) for (const v of [c - k * track, c + k * track]) if (v >= a + m && v <= b - m) out.push(v);
  }
}

function buildGrid(W, obs, o) {
  const m = o.margin, xs = [], ys = [];
  for (const r of obs) { xs.push(r.x - m, r.x + r.w + m); ys.push(r.y - m, r.y + r.h + m); }
  channelLines(obs.map(r => r.x), obs.map(r => r.x + r.w), m, o.track, o.tracks, xs);
  channelLines(obs.map(r => r.y), obs.map(r => r.y + r.h), m, o.track, o.tracks, ys);
  for (const e of W.edges) for (const p of [e._fp, e._tp, e._sp, e._tq]) if (p) { xs.push(p[0]); ys.push(p[1]); }
  for (const g of (W.groups || [])) {                            // lines just inside / outside group borders
    for (const v of [g.x - 2 * m, g.x + 2 * m, g.x + g.w - 2 * m, g.x + g.w + 2 * m]) xs.push(v);
    for (const v of [g.y - 2 * m, g.y + 2 * m, g.y + g.h - 2 * m, g.y + g.h + 2 * m]) ys.push(v);
  }
  const b = R.union(obs);
  for (let k = 0; k <= 4; k++) { xs.push(b.x - m - k * o.track * 2, b.x + b.w + m + k * o.track * 2); ys.push(b.y - m - k * o.track * 2, b.y + b.h + m + k * o.track * 2); }
  const X = uniq(xs), Y = uniq(ys), NX = X.length, NY = Y.length;
  const blockP = new Uint8Array(NX * NY), blockH = new Uint8Array(NX * NY), blockV = new Uint8Array(NX * NY);
  const lo = (A, v) => { let i = 0; while (i < A.length && A[i] <= v + .25) i++; return i; };        // first index > v
  const hi = (A, v) => { let i = A.length - 1; while (i >= 0 && A[i] >= v - .25) i--; return i; };   // last index < v
  for (const r0 of obs) {
    const r = R.inflate(r0, m);
    const i0 = lo(X, r.x), i1 = hi(X, r.x + r.w), j0 = lo(Y, r.y), j1 = hi(Y, r.y + r.h);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) blockP[j * NX + i] = 1;
    // horizontal segment (i → i+1) on row j is blocked if its midpoint is strictly inside
    for (let j = j0; j <= j1; j++) for (let i = Math.max(0, i0 - 1); i <= i1 && i + 1 < NX; i++) { const mx = (X[i] + X[i + 1]) / 2; if (mx > r.x && mx < r.x + r.w) blockH[j * NX + i] = 1; }
    for (let i = i0; i <= i1; i++) for (let j = Math.max(0, j0 - 1); j <= j1 && j + 1 < NY; j++) { const my = (Y[j] + Y[j + 1]) / 2; if (my > r.y && my < r.y + r.h) blockV[j * NX + i] = 1; }
  }
  // group borders: segments lying on them cost more
  const onBorderH = new Uint8Array(NX * NY), onBorderV = new Uint8Array(NX * NY);
  for (const g of (W.groups || [])) {
    for (let j = 0; j < NY; j++) if (Math.abs(Y[j] - g.y) < 6 || Math.abs(Y[j] - g.y - g.h) < 6)
      for (let i = 0; i + 1 < NX; i++) if (X[i] >= g.x - 1 && X[i + 1] <= g.x + g.w + 1) onBorderH[j * NX + i] = 1;
    for (let i = 0; i < NX; i++) if (Math.abs(X[i] - g.x) < 6 || Math.abs(X[i] - g.x - g.w) < 6)
      for (let j = 0; j + 1 < NY; j++) if (Y[j] >= g.y - 1 && Y[j + 1] <= g.y + g.h + 1) onBorderV[j * NX + i] = 1;
  }
  const ix = v => X.findIndex(a => Math.abs(a - v) < .5), iy = v => Y.findIndex(a => Math.abs(a - v) < .5);
  return { X, Y, NX, NY, blockP, blockH, blockV, onBorderH, onBorderV, ix, iy };
}

/* ---------- 4 · A* ---------- */
class Heap {
  constructor() { this.k = []; this.v = []; }
  get size() { return this.k.length; }
  push(key, val) { const k = this.k, v = this.v; let i = k.length; k.push(key); v.push(val);
    while (i) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; } k[i] = key; v[i] = val; }
  pop() { const k = this.k, v = this.v, top = v[0], lk = k.pop(), lv = v.pop(), n = k.length;
    if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && k[c + 1] < k[c]) c++; if (k[c] >= lk) break; k[i] = k[c]; v[i] = v[c]; i = c; } k[i] = lk; v[i] = lv; }
    return top; }
}

function astar(G, occ, e, s, sd, t, td, o) {
  const { X, Y, NX, NY } = G, n4 = NX * NY * 4;
  const gs = new Float64Array(n4).fill(Infinity), from = new Int32Array(n4).fill(-1);
  const tx = X[t % NX], ty = Y[(t / NX) | 0];
  const hfun = p => Math.abs(X[p % NX] - tx) + Math.abs(Y[(p / NX) | 0] - ty);
  const heap = new Heap(), st = s * 4 + sd;
  gs[st] = 0; heap.push(hfun(s), st);
  // the goal is the target stub reached in any heading except straight away from the node;
  // arriving sideways costs one more bend (the last corner turns into the port)
  let goal = -1, best = Infinity;
  while (heap.size) {
    if (heap.k[0] >= best) break;
    const cur = heap.pop(), p = cur >> 2, d = cur & 3, g0 = gs[cur];
    if (p === t) {
      if (d === ((td + 2) & 3)) continue;
      const total = g0 + (d === td ? 0 : o.bend);
      if (total < best) { best = total; goal = cur; }
      continue;
    }
    const i = p % NX, j = (p / NX) | 0;
    for (let d2 = 0; d2 < 4; d2++) {
      if (d2 === ((d + 2) & 3)) continue;                        // no U-turns
      const ni = i + DIRS[d2][0], nj = j + DIRS[d2][1];
      if (ni < 0 || nj < 0 || ni >= NX || nj >= NY) continue;
      const q = nj * NX + ni;
      const horiz = d2 === 0 || d2 === 2, si = horiz ? j * NX + Math.min(i, ni) : Math.min(j, nj) * NX + i;
      if (horiz ? G.blockH[si] : G.blockV[si]) continue;
      if (G.blockP[q] && q !== t) continue;
      const len = horiz ? Math.abs(X[ni] - X[i]) : Math.abs(Y[nj] - Y[j]);
      let c = len;
      if (d2 !== d) c += o.bend;
      const key = (horiz ? 'h' : 'v') + si, users = occ.seg.get(key);
      if (users) {
        let sib = false, other = false;
        for (const u of users) { if (isSibling(u, e)) sib = true; else other = true; }
        if (other) c += o.reuse * len / 8; else if (sib) c -= len * (1 - o.share);
      }
      if ((horiz ? G.onBorderH : G.onBorderV)[si]) c += o.border * len;
      const pu = occ.pt.get(q);
      if (pu) for (const u of pu) if (!isSibling(u.e, e) && u.h !== horiz) { c += o.cross; break; }
      const nk = q * 4 + d2, ng = g0 + c;
      if (ng < gs[nk]) { gs[nk] = ng; from[nk] = cur; heap.push(ng + hfun(q), nk); }
    }
  }
  if (goal < 0) return null;
  const pts = []; let k = goal;
  while (k >= 0) { const p = k >> 2; pts.push([X[p % NX], Y[(p / NX) | 0]]); k = from[k]; }
  return pts.reverse();
}
function isSibling(u, e) {
  if (u === e) return true;
  return (u._bfrom && u._bfrom === e._bfrom) || (u._bto && u._bto === e._bto);
}

function simplify(pts) {
  const out = [];
  for (const p of pts) {
    if (out.length && Math.abs(out[out.length - 1][0] - p[0]) < .01 && Math.abs(out[out.length - 1][1] - p[1]) < .01) continue;
    out.push(p);
    while (out.length >= 3) {
      const [a, b, c] = out.slice(-3);
      if ((Math.abs(a[0] - b[0]) < .01 && Math.abs(b[0] - c[0]) < .01) || (Math.abs(a[1] - b[1]) < .01 && Math.abs(b[1] - c[1]) < .01)) out.splice(out.length - 2, 1);
      else break;
    }
  }
  return out;
}

function occupy(G, occ, e, pts) {
  for (let k = 0; k + 1 < pts.length; k++) {
    const [x1, y1] = pts[k], [x2, y2] = pts[k + 1], horiz = Math.abs(y1 - y2) < .01;
    if (horiz) {
      const j = G.iy(y1); if (j < 0) continue;
      let i = G.ix(Math.min(x1, x2)); const iE = G.ix(Math.max(x1, x2)); if (i < 0 || iE < 0) continue;
      for (; i < iE; i++) { const key = 'h' + (j * G.NX + i); if (!occ.seg.has(key)) occ.seg.set(key, []); occ.seg.get(key).push(e); addPt(occ, j * G.NX + i + 1, e, true); addPt(occ, j * G.NX + i, e, true); }
    } else {
      const i = G.ix(x1); if (i < 0) continue;
      let j = G.iy(Math.min(y1, y2)); const jE = G.iy(Math.max(y1, y2)); if (j < 0 || jE < 0) continue;
      for (; j < jE; j++) { const key = 'v' + (j * G.NX + i); if (!occ.seg.has(key)) occ.seg.set(key, []); occ.seg.get(key).push(e); addPt(occ, (j + 1) * G.NX + i, e, false); addPt(occ, j * G.NX + i, e, false); }
    }
  }
}
function addPt(occ, q, e, h) { if (!occ.pt.has(q)) occ.pt.set(q, []); occ.pt.get(q).push({ e, h }); }

/* ---------- public: route every edge of a World ----------
   Visible edges are routed first and own the ports. Implicit edges (logs,
   keys…, shown only when one of their ends is selected) are routed after,
   with their own ports, so they never shift a visible line. */
DK.route = function (W, opt) {
  const o = Object.assign({}, DK.ROUTE_DEFAULTS, opt || {});
  const N = DK.byId(W.nodes);
  const todo = W.edges.filter(e => !e.pts);                     // presets may pre-route some edges
  if (!todo.length) return W;
  const obs = W.nodes.filter(n => !n.noObstacle).map(n => n.ob || n).concat(W.blocks || []);
  const occ = { seg: new Map(), pt: new Map() };
  const phases = [todo.filter(e => !e.implicit), todo.filter(e => e.implicit)];
  for (const list of phases) {
    if (!list.length) continue;
    assignPorts({ edges: list }, N, o);
    for (const e of list) { e._sp = stub(N[e.from], e._fs, e._fp, o.margin); e._tq = stub(N[e.to], e._ts, e._tp, o.margin); }
    const done = W.edges.filter(e => e.pts && !list.includes(e));
    const G = buildGrid({ edges: list.concat(done.map(e => ({ _fp: e.pts[0], _tp: e.pts[e.pts.length - 1] }))), groups: W.groups }, obs, o);
    // replay the routes already drawn so the new ones avoid them
    occ.seg.clear(); occ.pt.clear();
    for (const e of done) occupy(G, occ, e, e.pts);
    const order = list.slice().sort((a, b) => (a.priority || 0) - (b.priority || 0)
      || (Math.abs(a._fp[0] - a._tp[0]) + Math.abs(a._fp[1] - a._tp[1])) - (Math.abs(b._fp[0] - b._tp[0]) + Math.abs(b._fp[1] - b._tp[1])));
    for (const e of order) {
      routeOne(G, occ, e, o, N);
      occupy(G, occ, e, e.pts);
    }
    straighten(list, N, o);
  }
  return W;
};

/* the stub leaves the port straight out, to `margin` beyond the node's obstacle
   (which can be larger than the node, e.g. an event with its name under it) */
function stub(n, side, p, m) {
  const r = n.ob || n;
  if (side === 'R') return [r.x + r.w + m, p[1]];
  if (side === 'L') return [r.x - m, p[1]];
  if (side === 'T') return [p[0], r.y - m];
  return [p[0], r.y + r.h + m];
}
function routeOne(G, occ, e, o, N) {
  const m = o.margin;
  const sd = SIDE_OUT[e._fs], td = SIDE_OUT[OPP[e._ts]];            // arrive heading into the target side
  const sp = e._sp, tq = e._tq;
  const si = G.ix(sp[0]), sj = G.iy(sp[1]), ti = G.ix(tq[0]), tj = G.iy(tq[1]);
  let path = null;
  if (si >= 0 && sj >= 0 && ti >= 0 && tj >= 0) path = astar(G, occ, e, sj * G.NX + si, sd, tj * G.NX + ti, td, o);
  if (!path) {                                                    // fallback: one elbow, flagged for QA
    e._fallback = true;
    path = sd % 2 === 0 ? [sp, [(sp[0] + tq[0]) / 2, sp[1]], [(sp[0] + tq[0]) / 2, tq[1]], tq] : [sp, [sp[0], (sp[1] + tq[1]) / 2], [tq[0], (sp[1] + tq[1]) / 2], tq];
  }
  e.pts = simplify([e._fp, ...path, e._tp]);
}

/* Port sliding: if a route reaches its port with a short sideways jog
       │                    │
       └──┐        ►        │
          ▼                 ▼
   and the straight line would still land on the same side (12 px clear of
   the corners and 12 px from any other port), the port slides under the
   line and the jog disappears. Bundle siblings slide together. */
function straighten(list, N, o) {
  const portsOn = (id, side, skip) => {
    const out = [];
    for (const e of list) {
      if (skip.has(e)) continue;
      if (e.from === id && e._fs === side) out.push(e.pts[0]);
      if (e.to === id && e._ts === side) out.push(e.pts[e.pts.length - 1]);
    }
    return out;
  };
  for (const end of ['to', 'from']) {
    const seen = new Set();
    for (const e of list) {
      if (seen.has(e) || e.pts.length < 4) continue;
      const key = end === 'to' ? e._bto : e._bfrom;
      const group = key ? list.filter(f => (end === 'to' ? f._bto : f._bfrom) === key) : [e];
      group.forEach(f => seen.add(f));
      const side = end === 'to' ? e._ts : e._fs, n = N[end === 'to' ? e.to : e.from];
      const vert = side === 'T' || side === 'B';                    // last run is vertical
      const ax = vert ? 0 : 1;                                       // the coordinate that slides
      const pick = f => { const p = end === 'to' ? f.pts : f.pts.slice().reverse(); return p; };
      const cand = group.map(f => { const p = pick(f), k = p.length; return k >= 4 ? p[k - 3][ax] : null; });
      if (cand.some(v => v == null) || cand.some(v => Math.abs(v - cand[0]) > .01)) continue;
      const v = cand[0], lo = vert ? n.x + 12 : n.y + 12, hi = vert ? n.x + n.w - 12 : n.y + n.h - 12;
      if (v < lo || v > hi) continue;
      if (Math.abs(v - pick(e)[pick(e).length - 1][ax]) < .01) continue;
      const others = portsOn(n.id, side, new Set(group));
      if (others.some(p => Math.abs(p[ax] - v) < 12)) continue;
      for (const f of group) {
        const p = pick(f), k = p.length;
        const port = p[k - 1].slice(); port[ax] = v;
        const np = p.slice(0, k - 3).concat([port]);
        const fixed = simplify(end === 'to' ? np : np.reverse());
        f.pts = fixed;
      }
    }
  }
}

/* ---------- bus: tree connectors for fan-out and fan-in (left to right) ----------
   When one node calls several nodes in the next column (or several call
   one), the lines share one port and one vertical bus `offset` px from
   that node, then branch straight into each target:

        ┌──► A          A ──┐
   S ───┼──► B          B ──┼───► T
        └──► C          C ──┘

   The branches are long and straight, so every label fits on its own
   branch. Edges routed here get pts, and DK.route leaves them alone. */
DK.bus = function (W, opt) {
  const o = Object.assign({ offset: 40, min: 2 }, opt || {});
  const N = DK.byId(W.nodes), free = W.edges.filter(e => !e.pts && !e.fromSide && !e.toSide);
  const right = (a, b) => b.x >= a.x + a.w + o.offset * 2;
  const used = new Set();
  const groups = (key, test) => { const m = new Map(); for (const e of free) { if (used.has(e) || !test(e)) continue; const k = key(e); if (!m.has(k)) m.set(k, []); m.get(k).push(e); } return [...m.values()].filter(g => g.length >= o.min); };
  const inCount = id => W.edges.filter(e => e.to === id).length, outCount = id => W.edges.filter(e => e.from === id).length;
  // fan-out
  for (const g of groups(e => e.from, e => right(N[e.from], N[e.to]) && inCount(e.to) === 1)) {
    const s = N[g[0].from], bx = s.x + s.w + o.offset, sy = DK.R.cy(s);
    for (const e of g) { const t = N[e.to], ty = DK.R.cy(t);
      e.pts = Math.abs(ty - sy) < 1 ? [[s.x + s.w, sy], [t.x, sy]] : [[s.x + s.w, sy], [bx, sy], [bx, ty], [t.x, ty]];
      e._bfrom = 'bus:' + s.id; e._fs = 'R'; e._ts = 'L'; used.add(e); }
  }
  // fan-in
  for (const g of groups(e => e.to, e => right(N[e.from], N[e.to]) && outCount(e.from) === 1)) {
    const t = N[g[0].to], bx = t.x - o.offset, ty = DK.R.cy(t);
    for (const e of g) { const s = N[e.from], sy = DK.R.cy(s);
      e.pts = Math.abs(ty - sy) < 1 ? [[s.x + s.w, sy], [t.x, sy]] : [[s.x + s.w, sy], [bx, sy], [bx, ty], [t.x, ty]];
      e._bto = 'bus:' + t.id; e._fs = 'R'; e._ts = 'L'; used.add(e); }
  }
  return W;
};

/* ---------- 5 · labels ---------- */
DK.placeLabels = function (W, opt) {
  const o = Object.assign({ size: 11, weight: 500, padX: 8, h: 20, gap: 4 }, opt || {});
  const nodes = W.nodes.filter(n => !n.noObstacle).map(n => R.inflate(n.ob || n, 4)).concat((W.blocks || []).map(b => R.inflate(b, 2)));
  const placed = [];
  const segs = [];
  for (const e of W.edges) for (let k = 0; k + 1 < e.pts.length; k++) segs.push({ e, a: e.pts[k], b: e.pts[k + 1] });
  const list = W.edges.filter(e => e.label).sort((a, b) => (a.implicit ? 1 : 0) - (b.implicit ? 1 : 0));
  for (const e of list) {
    const w = DK.snapUp(DK.text.measure(e.label, o.size, o.weight) + o.padX * 2), h = o.h;
    let best = null;
    const n = e.pts.length;
    for (let k = 0; k + 1 < n; k++) {
      const [x1, y1] = e.pts[k], [x2, y2] = e.pts[k + 1], horiz = Math.abs(y1 - y2) < .01;
      const L = horiz ? Math.abs(x2 - x1) : Math.abs(y2 - y1), need = (horiz ? w : h) + 12;
      if (L < need) continue;
      const shared = W.edges.some(f => f !== e && f.pts && sharesSeg(f.pts, x1, y1, x2, y2));
      for (const t of [.5, .35, .65, .2, .8]) {
        const cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t;
        const c = { x: cx - w / 2, y: cy - h / 2, w, h };
        if (nodes.some(r => R.hit(r, c))) continue;
        if (placed.some(r => R.hit(R.inflate(r, o.gap), c))) continue;
        let s = (horiz ? 0 : 24) + Math.abs(t - .5) * 40 + (shared ? 400 : 0) + (k === 0 || k === n - 2 ? 6 : 0) - Math.min(L, 400) * .02;
        for (const sg of segs) if (sg.e !== e && R.segHit(c, sg.a[0], sg.a[1], sg.b[0], sg.b[1])) s += 80;
        if (!best || s < best.s) best = { s, c };
      }
    }
    if (!best) {                                                   // nowhere free: middle of the longest run, flagged for QA
      let L = -1, c = null;
      for (let k = 0; k + 1 < n; k++) { const [x1, y1] = e.pts[k], [x2, y2] = e.pts[k + 1], l = Math.abs(x2 - x1) + Math.abs(y2 - y1);
        if (l > L) { L = l; c = { x: (x1 + x2) / 2 - w / 2, y: (y1 + y2) / 2 - h / 2, w, h }; } }
      best = { c }; e._chipForced = true;
    }
    e.chip = best.c; placed.push(best.c);
  }
  return W;
};
function sharesSeg(pts, x1, y1, x2, y2) {
  const horiz = Math.abs(y1 - y2) < .01;
  for (let k = 0; k + 1 < pts.length; k++) {
    const [a1, b1] = pts[k], [a2, b2] = pts[k + 1];
    if (horiz && Math.abs(b1 - b2) < .01 && Math.abs(b1 - y1) < .01) { if (Math.min(Math.max(a1, a2), Math.max(x1, x2)) - Math.max(Math.min(a1, a2), Math.min(x1, x2)) > 8) return true; }
    if (!horiz && Math.abs(a1 - a2) < .01 && Math.abs(a1 - x1) < .01) { if (Math.min(Math.max(b1, b2), Math.max(y1, y2)) - Math.max(Math.min(b1, b2), Math.min(y1, y2)) > 8) return true; }
  }
  return false;
}

/* ---------- path drawing: orthogonal polyline with rounded corners ---------- */
DK.pathD = function (pts, r = 8) {
  if (!pts || pts.length < 2) return '';
  const f = DK.f;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    if (rr < .5) { d += `L${f(x1)} ${f(y1)}`; continue; }
    const ax = x1 - (x1 - x0) / l1 * rr, ay = y1 - (y1 - y0) / l1 * rr;
    const bx = x1 + (x2 - x1) / l2 * rr, by = y1 + (y2 - y1) / l2 * rr;
    d += `L${f(ax)} ${f(ay)}Q${f(x1)} ${f(y1)} ${f(bx)} ${f(by)}`;
  }
  const L = pts[pts.length - 1];
  return d + `L${f(L[0])} ${f(L[1])}`;
};

/* arrowhead: a filled triangle whose tip is the last point, pointing along the last segment */
DK.arrowD = function (pts, size = 8) {
  const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1];
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l, f = DK.f;
  const bx = x2 - ux * size, by = y2 - uy * size, hw = size * .5;
  return `M${f(x2)} ${f(y2)}L${f(bx - uy * hw)} ${f(by + ux * hw)}L${f(bx + uy * hw)} ${f(by - ux * hw)}Z`;
};
/* the line stops at the base of the arrowhead so a thick line never pokes past the tip */
DK.trimEnd = function (pts, by) {
  const p = pts.map(q => q.slice()), n = p.length;
  const [x1, y1] = p[n - 2], [x2, y2] = p[n - 1], l = Math.hypot(x2 - x1, y2 - y1);
  if (l > by) { p[n - 1] = [x2 - (x2 - x1) / l * by, y2 - (y2 - y1) / l * by]; }
  return p;
};

/* ---------- QA: the checks that make "pixel perfect" measurable ---------- */
DK.qa = function (W) {
  const out = [], nodes = W.nodes.filter(n => !n.noObstacle && !n.noQA);
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++)
    if (R.hit(nodes[i].ob || nodes[i], nodes[j].ob || nodes[j])) out.push(`nodes overlap: ${nodes[i].id} × ${nodes[j].id}`);
  for (const e of W.edges) {
    if (!e.pts) continue;
    if (e._fallback) out.push(`fallback route: ${e.id}`);
    if (e._chipForced) out.push(`label forced: ${e.id}`);
    for (const n of nodes) {
      if (n.id === e.from || n.id === e.to) continue;
      const r = R.inflate(n.ob || n, -1);
      for (let k = 0; k + 1 < e.pts.length; k++) if (R.segHit(r, e.pts[k][0], e.pts[k][1], e.pts[k + 1][0], e.pts[k + 1][1])) { out.push(`line through node: ${e.id} × ${n.id}`); break; }
    }
    if (e.chip) for (const n of nodes) if (R.hit(R.inflate(n.ob || n, -1), e.chip)) out.push(`label on node: ${e.id} × ${n.id}`);
  }
  const chips = W.edges.filter(e => e.chip);
  for (let i = 0; i < chips.length; i++) for (let j = i + 1; j < chips.length; j++) if (R.hit(chips[i].chip, chips[j].chip)) out.push(`labels overlap: ${chips[i].id} × ${chips[j].id}`);
  // lines on top of each other (bundles excepted)
  const es = W.edges.filter(e => e.pts && !e.noQA);
  for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) {
    const a = es[i], b = es[j];
    if ((a._bfrom && a._bfrom === b._bfrom) || (a._bto && a._bto === b._bto)) continue;
    if (a.implicit !== b.implicit) continue;
    for (let k = 0; k + 1 < a.pts.length; k++) if (sharesSeg(b.pts, a.pts[k][0], a.pts[k][1], a.pts[k + 1][0], a.pts[k + 1][1])) { out.push(`lines overlap: ${a.id} × ${b.id}`); break; }
  }
  return out;
};
})();
