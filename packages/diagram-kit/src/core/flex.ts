/**
 * Nested rows and columns (AWS Cloud › Region › VPC › AZ › subnet).
 *
 * Every box is sized from its content: padding + children + gaps, plus a
 * 40 px label band for containers. Sizes snap up to the 8 px grid.
 *
 * Three refinements need positions that are only known after a first
 * layout, so the layout runs 3 passes, each using the previous pass:
 *  · alignTo   a node slides along its row to sit centred on another node
 *              (never closer than `gap` to the node before it)
 *  · crossTo   a node sits level with another node across its row
 *  · dock      a node sits on a container's border (half in, half out),
 *              at a node, at the gap between two nodes, or centred.
 *              Several docks on one border are spread with pack1D, 32 px apart.
 */
import { pack1D, snap, snapUp } from './geometry.js';

export interface FlexNode {
  id: string; x: number; y: number; w: number; h: number;
  alignTo?: string; crossTo?: string; gapBefore?: number;
  docked?: 'top' | 'right' | 'bottom' | 'left';
  /** absolute position from the previous pass */
  abs?: { x: number; y: number };
}
export interface FlexDock { node: string; side: 'top' | 'right' | 'bottom' | 'left'; at?: string | [string, string]; shift?: number }
export interface FlexBox {
  id?: string;
  direction: 'row' | 'column';
  gap: number;
  padding: [number, number, number, number];
  align: 'start' | 'center' | 'end';
  /** label band height on top (containers: 40, stacks: 0) */
  header: number;
  children: Array<FlexBox | string>;
  dock?: FlexDock[];
  /** present on containers: copied to the output group */
  group?: { kind: string; label: string; sublabel?: string };
  /* filled in by the layout */
  w?: number; h?: number; abs?: { x: number; y: number }; offs?: Array<[number, number]>;
}
export interface FlexGroup { id: string; kind: string; label: string; sublabel?: string; x: number; y: number; w: number; h: number; depth: number }

export function layoutFlex(root: FlexBox, nodes: Record<string, FlexNode>, passes = 3): { groups: FlexGroup[]; w: number; h: number } {
  const isBox = (c: FlexBox | string): c is FlexBox => typeof c !== 'string';
  const sizeOf = (c: FlexBox | string) => isBox(c) ? { w: c.w!, h: c.h! } : { w: nodes[c].w, h: nodes[c].h };

  function measure(b: FlexBox): void {
    b.children.forEach(c => { if (isBox(c)) measure(c); });
    const row = b.direction === 'row', pad = b.padding, head = b.header, gap = b.gap;
    const sizes = b.children.map(sizeOf);
    let cur = row ? pad[3] : pad[0] + head;
    const offs: number[] = [];
    b.children.forEach((c, i) => {
      const n = isBox(c) ? null : nodes[c];
      if (n && n.alignTo && b.abs && nodes[n.alignTo]?.abs) {
        const ref = nodes[n.alignTo];
        const want = row ? ref.abs!.x + ref.w / 2 - n.w / 2 - b.abs.x : ref.abs!.y + ref.h / 2 - n.h / 2 - b.abs.y;
        cur = Math.max(cur, snap(want));
      }
      offs.push(cur);
      const next = b.children[i + 1];
      const nextGap = next === undefined ? 0 : (!isBox(next) && nodes[next].gapBefore != null ? nodes[next].gapBefore! : gap);
      cur += (row ? sizes[i].w : sizes[i].h) + nextGap;
    });
    const mainEnd = cur + (row ? pad[1] : pad[2]);
    const crossMax = Math.max(0, ...sizes.map(s => row ? s.h : s.w));
    const w = snapUp(row ? mainEnd : pad[3] + crossMax + pad[1]);
    const h = snapUp(row ? pad[0] + head + crossMax + pad[2] : mainEnd);
    b.offs = b.children.map((c, i) => {
      const s = sizes[i], free = row ? (h - pad[0] - head - pad[2]) - s.h : (w - pad[3] - pad[1]) - s.w;
      let k = b.align === 'start' ? 0 : b.align === 'end' ? free : free / 2;
      const n = isBox(c) ? null : nodes[c];
      const ct = n && n.crossTo ? nodes[n.crossTo] : null;
      if (n && ct && ct.abs && b.abs) {
        k = row ? ct.abs.y + ct.h / 2 - n.h / 2 - b.abs.y - pad[0] - head : ct.abs.x + ct.w / 2 - n.w / 2 - b.abs.x - pad[3];
        k = Math.max(0, Math.min(free, k));
      }
      return row ? [offs[i], pad[0] + head + snap(k)] as [number, number] : [pad[3] + snap(k), offs[i]] as [number, number];
    });
    b.w = w; b.h = h;
  }

  const groups: FlexGroup[] = [];
  function place(b: FlexBox, x: number, y: number, depth: number): void {
    b.abs = { x, y };
    b.children.forEach((c, i) => {
      const [dx, dy] = b.offs![i];
      if (isBox(c)) place(c, x + dx, y + dy, depth + (b.group ? 1 : 0));
      else { const n = nodes[c]; n.x = x + dx; n.y = y + dy; n.abs = { x: n.x, y: n.y }; }
    });
    if (b.group) groups.push({ id: b.id || '', kind: b.group.kind, label: b.group.label, sublabel: b.group.sublabel, x, y, w: b.w!, h: b.h!, depth });
  }

  function dock(b: FlexBox): void {
    b.children.forEach(c => { if (isBox(c)) dock(c); });
    if (!b.dock) return;
    const bySide: Record<string, FlexDock[]> = {};
    for (const d of b.dock) (bySide[d.side] = bySide[d.side] || []).push(d);
    for (const side of Object.keys(bySide)) {
      const list = bySide[side], horiz = side === 'top' || side === 'bottom';
      const len = (d: FlexDock) => horiz ? nodes[d.node].w : nodes[d.node].h;
      const want = list.map(d => {
        let c: number;
        if (Array.isArray(d.at)) {                                 // centre of the gap between two nodes
          const [a, z] = d.at.map(id => nodes[id]);
          c = horiz ? (a.x + a.w + z.x) / 2 : (a.y + a.h + z.y) / 2;
        } else if (d.at) { const r = nodes[d.at]; c = horiz ? r.x + r.w / 2 : r.y + r.h / 2; }
        else c = horiz ? b.abs!.x + b.w! / 2 : b.abs!.y + b.h! / 2;
        return c + (d.shift || 0) - len(d) / 2;
      });
      const ctr = list.map((d, i) => want[i] + len(d) / 2);
      const idx = list.map((_, i) => i).sort((a, c) => ctr[a] - ctr[c] || a - c);
      const p = pack1D(idx.map(i => want[i]), idx.map(i => len(list[i])), 32);
      idx.forEach((i, k) => {
        const n = nodes[list[i].node];
        if (horiz) { n.x = snap(p[k]); n.y = snap((side === 'top' ? b.abs!.y : b.abs!.y + b.h!) - n.h / 2); }
        else { n.y = snap(p[k]); n.x = snap((side === 'left' ? b.abs!.x : b.abs!.x + b.w!) - n.w / 2); }
        n.docked = side as FlexNode['docked']; n.abs = { x: n.x, y: n.y };
      });
    }
  }

  for (let p = 0; p < passes; p++) { groups.length = 0; measure(root); place(root, 0, 0, 0); dock(root); }
  return { groups, w: root.w!, h: root.h! };
}
