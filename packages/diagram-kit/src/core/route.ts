/**
 * Orthogonal edge router: lines never pass through a node or a label.
 *
 *  1. Sides   Each end leaves from one side of its node (L, R, T, B):
 *             the one the spec fixes, or the side facing the other node.
 *  2. Ports   Ends sharing a side are spread along it (16 px apart), in the
 *             order of where their other ends are, so they never cross.
 *             Ends with the same bundle key share one port and one trunk.
 *  3. Grid    A sparse grid built from the obstacles: one line `margin` px
 *             outside every node edge, the centre of every free channel,
 *             plus parallel tracks `track` px apart. Every corner a route
 *             can take is on this grid.
 *  4. Search  A* over (grid point, heading). Step cost =
 *                length
 *              + bend            when the heading changes
 *              + cross           when it crosses another line
 *              + reuse·len/8     when it runs on top of another line
 *              + border·len      when it runs along a container border
 *             A bundle sibling's path costs share·len, so siblings merge.
 *  5. Slide   A port slides under the line when that removes a final jog.
 *  6. Labels  A chip goes where it covers no node, no other chip and the
 *             fewest other lines.
 *
 * Visible edges are routed first. Implicit edges are routed after, with
 * their own ports, so showing them never moves a visible line.
 */
import type { Point, Rect } from '../types.js';
import { centerX, centerY, inflate, overlaps, segmentHits, snapUp, union } from './geometry.js';

export type S = 'L' | 'R' | 'T' | 'B';

export interface RouteNode extends Rect { id: string; /** obstacle, if larger than the node */ ob?: Rect }
export interface RouteEdge {
  id: string; from: string; to: string;
  label?: string; implicit?: boolean; priority?: number;
  fromSide?: S; toSide?: S;
  /** bundle key; ends with the same key on the same node side share a port */
  bundle?: string;
  points?: Point[]; chip?: Rect;
  /* internal */
  _fs?: S; _ts?: S; _fp?: Point; _tp?: Point; _sp?: Point; _tq?: Point;
  _bfrom?: string; _bto?: string; fallback?: boolean; chipForced?: boolean;
}
export interface RouteGroup extends Rect {}

export interface RouteOptions {
  margin: number; track: number; tracks: number; bend: number; cross: number;
  reuse: number; share: number; border: number; portGap: number;
}
export const ROUTE_DEFAULTS: RouteOptions = { margin: 16, track: 8, tracks: 4, bend: 40, cross: 28, reuse: 600, share: 0.35, border: 3, portGap: 16 };

const DIRS: Array<[number, number]> = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const SIDE_OUT: Record<S, number> = { R: 0, B: 1, L: 2, T: 3 };
const OPP: Record<S, S> = { L: 'R', R: 'L', T: 'B', B: 'T' };

/* ---------- 1 · sides ---------- */
function pickSide(a: Rect, b: Rect): S {
  const right = b.x >= a.x + a.w, left = b.x + b.w <= a.x, below = b.y >= a.y + a.h, above = b.y + b.h <= a.y;
  return right ? 'R' : left ? 'L' : below ? 'B' : above ? 'T' : 'R';
}
/** Target side when only the source side is fixed: straight on when the target is ahead, else one elbow. */
function autoTo(a: Rect, b: Rect, fs: S): S {
  const h = fs === 'L' || fs === 'R';
  const ahead = h ? (fs === 'R' ? b.x >= a.x + a.w : b.x + b.w <= a.x) : (fs === 'B' ? b.y >= a.y + a.h : b.y + b.h <= a.y);
  if (h) return ahead && !(b.y >= a.y + a.h || b.y + b.h <= a.y) ? OPP[fs] : (centerY(b) > centerY(a) ? 'T' : 'B');
  if (ahead && !(b.x >= a.x + a.w || b.x + b.w <= a.x)) return OPP[fs];
  return centerX(b) > centerX(a) ? 'L' : 'R';
}
function sidePoint(n: Rect, side: S, t: number): Point {
  if (side === 'L') return [n.x, centerY(n) + t];
  if (side === 'R') return [n.x + n.w, centerY(n) + t];
  if (side === 'T') return [centerX(n) + t, n.y];
  return [centerX(n) + t, n.y + n.h];
}

/* ---------- 2 · ports ---------- */
function assignPorts(edges: RouteEdge[], N: Record<string, RouteNode>, o: RouteOptions): void {
  const ends = new Map<string, Array<{ e: RouteEdge; which: 'from' | 'to' }>>();
  for (const e of edges) {
    const a = N[e.from], b = N[e.to];
    e._fs = e.fromSide || pickSide(a, b);
    e._ts = e.toSide || (e.fromSide ? autoTo(a, b, e._fs) : OPP[pickSide(a, b)]);
    for (const [which, id, side] of [['from', e.from, e._fs], ['to', e.to, e._ts]] as const) {
      const k = id + '|' + side; if (!ends.has(k)) ends.set(k, []); ends.get(k)!.push({ e, which });
    }
  }
  for (const [k, list] of ends) {
    const [id, side] = k.split('|') as [string, S], n = N[id], vert = side === 'L' || side === 'R';
    const slots: Array<{ key: string; items: typeof list; pos: number[]; at: number }> = [];
    for (const it of list) {
      const other = N[it.which === 'from' ? it.e.to : it.e.from];
      const key = it.e.bundle ? 'b:' + it.which + it.e.bundle : 'e:' + it.e.id + it.which;
      let s = slots.find(x => x.key === key);
      if (!s) { s = { key, items: [], pos: [], at: 0 }; slots.push(s); }
      s.items.push(it); s.pos.push(vert ? centerY(other) : centerX(other));
    }
    for (const s of slots) s.at = s.pos.reduce((a, b) => a + b, 0) / s.pos.length;
    slots.sort((a, b) => a.at - b.at || (a.key < b.key ? -1 : 1));
    const len = vert ? n.h : n.w, gap = Math.min(o.portGap, (len - 8) / Math.max(1, slots.length));
    slots.forEach((s, i) => {
      const t = slots.length === 1 ? 0 : (i - (slots.length - 1) / 2) * gap;
      for (const it of s.items) {
        const p = sidePoint(n, side, t);
        if (it.which === 'from') it.e._fp = p; else it.e._tp = p;
        if (s.items.length > 1) { if (it.which === 'from') it.e._bfrom = k + '|' + s.key; else it.e._bto = k + '|' + s.key; }
      }
    });
  }
}
/** The stub leaves the port straight out, to `margin` beyond the node's obstacle. */
function stub(n: RouteNode, side: S, p: Point, m: number): Point {
  const r = n.ob || n;
  if (side === 'R') return [r.x + r.w + m, p[1]];
  if (side === 'L') return [r.x - m, p[1]];
  if (side === 'T') return [p[0], r.y - m];
  return [p[0], r.y + r.h + m];
}

/* ---------- 3 · grid ---------- */
function uniq(arr: number[]): number[] { arr.sort((a, b) => a - b); const out: number[] = []; for (const v of arr) if (!out.length || v - out[out.length - 1] > 0.5) out.push(v); return out; }
function channelLines(lo: number[], hi: number[], m: number, track: number, tracks: number, out: number[]): void {
  const all = uniq(lo.concat(hi));
  for (let i = 0; i + 1 < all.length; i++) {
    const a = all[i], b = all[i + 1];
    if (b - a < 2 * m) continue;
    const c = Math.round((a + b) / 8) * 4; out.push(c);                     // channel centre on a 4 px grid
    for (let k = 1; k <= tracks; k++) for (const v of [c - k * track, c + k * track]) if (v >= a + m && v <= b - m) out.push(v);
  }
}
interface Grid {
  X: number[]; Y: number[]; NX: number; NY: number;
  blockP: Uint8Array; blockH: Uint8Array; blockV: Uint8Array; onBorderH: Uint8Array; onBorderV: Uint8Array;
  ix(v: number): number; iy(v: number): number;
}
function buildGrid(points: Point[], groups: RouteGroup[], obs: Rect[], o: RouteOptions): Grid {
  const m = o.margin, xs: number[] = [], ys: number[] = [];
  for (const r of obs) { xs.push(r.x - m, r.x + r.w + m); ys.push(r.y - m, r.y + r.h + m); }
  channelLines(obs.map(r => r.x), obs.map(r => r.x + r.w), m, o.track, o.tracks, xs);
  channelLines(obs.map(r => r.y), obs.map(r => r.y + r.h), m, o.track, o.tracks, ys);
  for (const p of points) { xs.push(p[0]); ys.push(p[1]); }
  for (const g of groups) {
    xs.push(g.x - 2 * m, g.x + 2 * m, g.x + g.w - 2 * m, g.x + g.w + 2 * m);
    ys.push(g.y - 2 * m, g.y + 2 * m, g.y + g.h - 2 * m, g.y + g.h + 2 * m);
  }
  const b = union(obs);
  for (let k = 0; k <= 4; k++) { xs.push(b.x - m - k * o.track * 2, b.x + b.w + m + k * o.track * 2); ys.push(b.y - m - k * o.track * 2, b.y + b.h + m + k * o.track * 2); }
  const X = uniq(xs), Y = uniq(ys), NX = X.length, NY = Y.length;
  const blockP = new Uint8Array(NX * NY), blockH = new Uint8Array(NX * NY), blockV = new Uint8Array(NX * NY);
  const lo = (A: number[], v: number) => { let i = 0; while (i < A.length && A[i] <= v + 0.25) i++; return i; };
  const hi = (A: number[], v: number) => { let i = A.length - 1; while (i >= 0 && A[i] >= v - 0.25) i--; return i; };
  for (const r0 of obs) {
    const r = inflate(r0, m);
    const i0 = lo(X, r.x), i1 = hi(X, r.x + r.w), j0 = lo(Y, r.y), j1 = hi(Y, r.y + r.h);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) blockP[j * NX + i] = 1;
    for (let j = j0; j <= j1; j++) for (let i = Math.max(0, i0 - 1); i <= i1 && i + 1 < NX; i++) { const mx = (X[i] + X[i + 1]) / 2; if (mx > r.x && mx < r.x + r.w) blockH[j * NX + i] = 1; }
    for (let i = i0; i <= i1; i++) for (let j = Math.max(0, j0 - 1); j <= j1 && j + 1 < NY; j++) { const my = (Y[j] + Y[j + 1]) / 2; if (my > r.y && my < r.y + r.h) blockV[j * NX + i] = 1; }
  }
  const onBorderH = new Uint8Array(NX * NY), onBorderV = new Uint8Array(NX * NY);
  for (const g of groups) {
    for (let j = 0; j < NY; j++) if (Math.abs(Y[j] - g.y) < 6 || Math.abs(Y[j] - g.y - g.h) < 6)
      for (let i = 0; i + 1 < NX; i++) if (X[i] >= g.x - 1 && X[i + 1] <= g.x + g.w + 1) onBorderH[j * NX + i] = 1;
    for (let i = 0; i < NX; i++) if (Math.abs(X[i] - g.x) < 6 || Math.abs(X[i] - g.x - g.w) < 6)
      for (let j = 0; j + 1 < NY; j++) if (Y[j] >= g.y - 1 && Y[j + 1] <= g.y + g.h + 1) onBorderV[j * NX + i] = 1;
  }
  return { X, Y, NX, NY, blockP, blockH, blockV, onBorderH, onBorderV,
    ix: v => X.findIndex(a => Math.abs(a - v) < 0.5), iy: v => Y.findIndex(a => Math.abs(a - v) < 0.5) };
}

/* ---------- 4 · A* ---------- */
class Heap {
  k: number[] = []; v: number[] = [];
  get size(): number { return this.k.length; }
  push(key: number, val: number): void {
    const k = this.k, v = this.v; let i = k.length; k.push(key); v.push(val);
    while (i) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; }
    k[i] = key; v[i] = val;
  }
  pop(): number {
    const k = this.k, v = this.v, top = v[0], lk = k.pop()!, lv = v.pop()!, n = k.length;
    if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && k[c + 1] < k[c]) c++; if (k[c] >= lk) break; k[i] = k[c]; v[i] = v[c]; i = c; } k[i] = lk; v[i] = lv; }
    return top;
  }
}
interface Occupancy { seg: Map<string, RouteEdge[]>; pt: Map<number, Array<{ e: RouteEdge; h: boolean }>> }
const isSibling = (u: RouteEdge, e: RouteEdge): boolean => u === e || (!!u._bfrom && u._bfrom === e._bfrom) || (!!u._bto && u._bto === e._bto);

function astar(G: Grid, occ: Occupancy, e: RouteEdge, s: number, sd: number, t: number, td: number, o: RouteOptions): Point[] | null {
  const { X, Y, NX, NY } = G, n4 = NX * NY * 4;
  const gs = new Float64Array(n4).fill(Infinity), from = new Int32Array(n4).fill(-1);
  const tx = X[t % NX], ty = Y[(t / NX) | 0];
  const hfun = (p: number) => Math.abs(X[p % NX] - tx) + Math.abs(Y[(p / NX) | 0] - ty);
  const heap = new Heap(), st = s * 4 + sd;
  gs[st] = 0; heap.push(hfun(s), st);
  // goal: the target stub reached in any heading except away from the node; sideways costs one more bend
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
      if (d2 === ((d + 2) & 3)) continue;                                 // no U-turns
      const ni = i + DIRS[d2][0], nj = j + DIRS[d2][1];
      if (ni < 0 || nj < 0 || ni >= NX || nj >= NY) continue;
      const q = nj * NX + ni;
      const horiz = d2 === 0 || d2 === 2, si = horiz ? j * NX + Math.min(i, ni) : Math.min(j, nj) * NX + i;
      if (horiz ? G.blockH[si] : G.blockV[si]) continue;
      if (G.blockP[q] && q !== t) continue;
      const len = horiz ? Math.abs(X[ni] - X[i]) : Math.abs(Y[nj] - Y[j]);
      let c = len;
      if (d2 !== d) c += o.bend;
      const users = occ.seg.get((horiz ? 'h' : 'v') + si);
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
  const pts: Point[] = []; let k = goal;
  while (k >= 0) { const p = k >> 2; pts.push([X[p % NX], Y[(p / NX) | 0]]); k = from[k]; }
  return pts.reverse();
}

function simplify(pts: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of pts) {
    const l = out[out.length - 1];
    if (l && Math.abs(l[0] - p[0]) < 0.01 && Math.abs(l[1] - p[1]) < 0.01) continue;
    out.push(p);
    while (out.length >= 3) {
      const [a, b, c] = out.slice(-3);
      if ((Math.abs(a[0] - b[0]) < 0.01 && Math.abs(b[0] - c[0]) < 0.01) || (Math.abs(a[1] - b[1]) < 0.01 && Math.abs(b[1] - c[1]) < 0.01)) out.splice(out.length - 2, 1);
      else break;
    }
  }
  return out;
}
function addPt(occ: Occupancy, q: number, e: RouteEdge, h: boolean): void { if (!occ.pt.has(q)) occ.pt.set(q, []); occ.pt.get(q)!.push({ e, h }); }
function occupy(G: Grid, occ: Occupancy, e: RouteEdge, pts: Point[]): void {
  for (let k = 0; k + 1 < pts.length; k++) {
    const [x1, y1] = pts[k], [x2, y2] = pts[k + 1];
    if (Math.abs(y1 - y2) < 0.01) {
      const j = G.iy(y1); let i = G.ix(Math.min(x1, x2)); const iE = G.ix(Math.max(x1, x2));
      if (j < 0 || i < 0 || iE < 0) continue;
      for (; i < iE; i++) { const key = 'h' + (j * G.NX + i); if (!occ.seg.has(key)) occ.seg.set(key, []); occ.seg.get(key)!.push(e); addPt(occ, j * G.NX + i + 1, e, true); addPt(occ, j * G.NX + i, e, true); }
    } else {
      const i = G.ix(x1); let j = G.iy(Math.min(y1, y2)); const jE = G.iy(Math.max(y1, y2));
      if (i < 0 || j < 0 || jE < 0) continue;
      for (; j < jE; j++) { const key = 'v' + (j * G.NX + i); if (!occ.seg.has(key)) occ.seg.set(key, []); occ.seg.get(key)!.push(e); addPt(occ, (j + 1) * G.NX + i, e, false); addPt(occ, j * G.NX + i, e, false); }
    }
  }
}
function routeOne(G: Grid, occ: Occupancy, e: RouteEdge, o: RouteOptions): void {
  const sd = SIDE_OUT[e._fs!], td = SIDE_OUT[OPP[e._ts!]];
  const sp = e._sp!, tq = e._tq!;
  const si = G.ix(sp[0]), sj = G.iy(sp[1]), ti = G.ix(tq[0]), tj = G.iy(tq[1]);
  let path: Point[] | null = null;
  if (si >= 0 && sj >= 0 && ti >= 0 && tj >= 0) path = astar(G, occ, e, sj * G.NX + si, sd, tj * G.NX + ti, td, o);
  if (!path) {                                                            // fallback: one elbow, reported by checkLayout
    e.fallback = true;
    path = sd % 2 === 0 ? [sp, [(sp[0] + tq[0]) / 2, sp[1]], [(sp[0] + tq[0]) / 2, tq[1]], tq] : [sp, [sp[0], (sp[1] + tq[1]) / 2], [tq[0], (sp[1] + tq[1]) / 2], tq];
  }
  e.points = simplify([e._fp!, ...path, e._tp!]);
}

/* ---------- 5 · port sliding ---------- */
function straighten(list: RouteEdge[], N: Record<string, RouteNode>): void {
  const portsOn = (id: string, side: S, skip: Set<RouteEdge>) => {
    const out: Point[] = [];
    for (const e of list) {
      if (skip.has(e)) continue;
      if (e.from === id && e._fs === side) out.push(e.points![0]);
      if (e.to === id && e._ts === side) out.push(e.points![e.points!.length - 1]);
    }
    return out;
  };
  for (const end of ['to', 'from'] as const) {
    const seen = new Set<RouteEdge>();
    for (const e of list) {
      if (seen.has(e) || e.points!.length < 4) continue;
      const key = end === 'to' ? e._bto : e._bfrom;
      const group = key ? list.filter(f => (end === 'to' ? f._bto : f._bfrom) === key) : [e];
      group.forEach(f => seen.add(f));
      const side = (end === 'to' ? e._ts : e._fs)!, n = N[end === 'to' ? e.to : e.from];
      const vert = side === 'T' || side === 'B', ax = vert ? 0 : 1;
      const pick = (f: RouteEdge) => end === 'to' ? f.points! : f.points!.slice().reverse();
      const cand = group.map(f => { const p = pick(f), k = p.length; return k >= 4 ? p[k - 3][ax] : null; });
      if (cand.some(v => v == null) || cand.some(v => Math.abs(v! - cand[0]!) > 0.01)) continue;
      const v = cand[0]!, lo = vert ? n.x + 12 : n.y + 12, hi = vert ? n.x + n.w - 12 : n.y + n.h - 12;
      if (v < lo || v > hi) continue;
      const pe = pick(e);
      if (Math.abs(v - pe[pe.length - 1][ax]) < 0.01) continue;
      if (portsOn(n.id, side, new Set(group)).some(p => Math.abs(p[ax] - v) < 12)) continue;
      for (const f of group) {
        const p = pick(f), k = p.length;
        const port: Point = [p[k - 1][0], p[k - 1][1]]; port[ax] = v;
        const np = p.slice(0, k - 3).concat([port]);
        f.points = simplify(end === 'to' ? np : np.reverse());
      }
    }
  }
}

/** Route every edge without points. Mutates edges (points, internal fields). */
export function routeEdges(nodes: RouteNode[], edges: RouteEdge[], groups: RouteGroup[], blocks: Rect[], opt?: Partial<RouteOptions>): void {
  const o: RouteOptions = { ...ROUTE_DEFAULTS, ...(opt || {}) };
  const N: Record<string, RouteNode> = Object.fromEntries(nodes.map(n => [n.id, n]));
  const todo = edges.filter(e => !e.points);
  if (!todo.length) return;
  const obs: Rect[] = nodes.map(n => n.ob || n).concat(blocks);
  const occ: Occupancy = { seg: new Map(), pt: new Map() };
  for (const list of [todo.filter(e => !e.implicit), todo.filter(e => e.implicit)]) {
    if (!list.length) continue;
    assignPorts(list, N, o);
    for (const e of list) { e._sp = stub(N[e.from], e._fs!, e._fp!, o.margin); e._tq = stub(N[e.to], e._ts!, e._tp!, o.margin); }
    const done = edges.filter(e => e.points && !list.includes(e));
    const pts: Point[] = [];
    for (const e of list) pts.push(e._fp!, e._tp!, e._sp!, e._tq!);
    for (const e of done) pts.push(e.points![0], e.points![e.points!.length - 1]);
    const G = buildGrid(pts, groups, obs, o);
    occ.seg.clear(); occ.pt.clear();
    for (const e of done) occupy(G, occ, e, e.points!);              // new routes avoid the ones already drawn
    const order = list.slice().sort((a, b) => (a.priority || 0) - (b.priority || 0)
      || (Math.abs(a._fp![0] - a._tp![0]) + Math.abs(a._fp![1] - a._tp![1])) - (Math.abs(b._fp![0] - b._tp![0]) + Math.abs(b._fp![1] - b._tp![1])));
    for (const e of order) { routeOne(G, occ, e, o); occupy(G, occ, e, e.points!); }
    straighten(list, N);
  }
}

/* ---------- 6 · labels ---------- */
export function sharesSegment(pts: Point[], x1: number, y1: number, x2: number, y2: number): boolean {
  const horiz = Math.abs(y1 - y2) < 0.01;
  for (let k = 0; k + 1 < pts.length; k++) {
    const [a1, b1] = pts[k], [a2, b2] = pts[k + 1];
    if (horiz && Math.abs(b1 - b2) < 0.01 && Math.abs(b1 - y1) < 0.01 && Math.min(Math.max(a1, a2), Math.max(x1, x2)) - Math.max(Math.min(a1, a2), Math.min(x1, x2)) > 8) return true;
    if (!horiz && Math.abs(a1 - a2) < 0.01 && Math.abs(a1 - x1) < 0.01 && Math.min(Math.max(b1, b2), Math.max(y1, y2)) - Math.max(Math.min(b1, b2), Math.min(y1, y2)) > 8) return true;
  }
  return false;
}

export interface LabelOptions { measure: (text: string) => number; height: number; padX: number; gap: number }

/** Place one chip per labelled edge. Score = vertical runs +24, distance from the run's middle, shared runs +400, each crossed line +80. */
export function placeLabels(nodes: RouteNode[], edges: RouteEdge[], blocks: Rect[], o: LabelOptions): void {
  const avoid = nodes.map(n => inflate(n.ob || n, 4)).concat(blocks.map(b => inflate(b, 2)));
  const placed: Rect[] = [];
  const segs: Array<{ e: RouteEdge; a: Point; b: Point }> = [];
  for (const e of edges) for (let k = 0; k + 1 < e.points!.length; k++) segs.push({ e, a: e.points![k], b: e.points![k + 1] });
  const list = edges.filter(e => e.label).sort((a, b) => (a.implicit ? 1 : 0) - (b.implicit ? 1 : 0));
  for (const e of list) {
    const w = snapUp(o.measure(e.label!) + o.padX * 2), h = o.height, pts = e.points!, n = pts.length;
    let best: { s: number; c: Rect } | null = null;
    for (let k = 0; k + 1 < n; k++) {
      const [x1, y1] = pts[k], [x2, y2] = pts[k + 1], horiz = Math.abs(y1 - y2) < 0.01;
      const L = horiz ? Math.abs(x2 - x1) : Math.abs(y2 - y1);
      if (L < (horiz ? w : h) + 12) continue;
      const shared = edges.some(f => f !== e && f.points && sharesSegment(f.points, x1, y1, x2, y2));
      for (const t of [0.5, 0.35, 0.65, 0.2, 0.8]) {
        const cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t;
        const c: Rect = { x: cx - w / 2, y: cy - h / 2, w, h };
        if (avoid.some(r => overlaps(r, c))) continue;
        if (placed.some(r => overlaps(inflate(r, o.gap), c))) continue;
        let s = (horiz ? 0 : 24) + Math.abs(t - 0.5) * 40 + (shared ? 400 : 0) + (k === 0 || k === n - 2 ? 6 : 0) - Math.min(L, 400) * 0.02;
        for (const sg of segs) if (sg.e !== e && segmentHits(c, sg.a[0], sg.a[1], sg.b[0], sg.b[1])) s += 80;
        if (!best || s < best.s) best = { s, c };
      }
    }
    if (!best) {                                                          // nowhere free: middle of the longest run (reported)
      let L = -1, c: Rect = { x: 0, y: 0, w, h };
      for (let k = 0; k + 1 < n; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[k + 1], l = Math.abs(x2 - x1) + Math.abs(y2 - y1);
        if (l > L) { L = l; c = { x: (x1 + x2) / 2 - w / 2, y: (y1 + y2) / 2 - h / 2, w, h }; } }
      best = { s: 0, c }; e.chipForced = true;
    }
    e.chip = best.c; placed.push(best.c);
  }
}

/* ---------- layout checks: what "pixel perfect" means, measurably ---------- */
export function checkRouting(nodes: RouteNode[], edges: RouteEdge[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++)
    if (overlaps(nodes[i].ob || nodes[i], nodes[j].ob || nodes[j])) out.push(`nodes overlap: ${nodes[i].id} × ${nodes[j].id}`);
  for (const e of edges) {
    const p = e.points!;
    if (e.fallback) out.push(`no clean route, fallback used: ${e.id}`);
    if (e.chipForced) out.push(`label could not find free space: ${e.id}`);
    for (const n of nodes) {
      if (n.id === e.from || n.id === e.to) continue;
      const r = inflate(n.ob || n, -1);
      for (let k = 0; k + 1 < p.length; k++) if (segmentHits(r, p[k][0], p[k][1], p[k + 1][0], p[k + 1][1])) { out.push(`line through node: ${e.id} × ${n.id}`); break; }
    }
    if (e.chip) for (const n of nodes) if (overlaps(inflate(n.ob || n, -1), e.chip)) out.push(`label on node: ${e.id} × ${n.id}`);
  }
  const chips = edges.filter(e => e.chip);
  for (let i = 0; i < chips.length; i++) for (let j = i + 1; j < chips.length; j++) if (overlaps(chips[i].chip!, chips[j].chip!)) out.push(`labels overlap: ${chips[i].id} × ${chips[j].id}`);
  for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
    const a = edges[i], b = edges[j];
    if ((a._bfrom && a._bfrom === b._bfrom) || (a._bto && a._bto === b._bto) || !!a.implicit !== !!b.implicit) continue;
    const p = a.points!;
    for (let k = 0; k + 1 < p.length; k++) if (sharesSegment(b.points!, p[k][0], p[k][1], p[k + 1][0], p[k + 1][1])) { out.push(`lines overlap: ${a.id} × ${b.id}`); break; }
  }
  return out;
}
