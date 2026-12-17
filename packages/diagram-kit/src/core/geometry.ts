/**
 * Geometry helpers shared by every layout and the router.
 * Every position and size lands on an 8 px grid so lines are crisp.
 */
import type { Rect } from '../types.js';

export const GRID = 8;
export const snap = (v: number): number => Math.round(v / GRID) * GRID;
export const snapUp = (v: number): number => Math.ceil(v / GRID) * GRID;

export const inflate = (r: Rect, m: number): Rect => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m });
/** Strict overlap: rectangles that only touch do not count. */
export const overlaps = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
export const centerX = (r: Rect): number => r.x + r.w / 2;
export const centerY = (r: Rect): number => r.y + r.h / 2;

export function union(list: Rect[]): Rect {
  if (!list.length) return { x: 0, y: 0, w: 0, h: 0 };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of list) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Does the horizontal or vertical segment (x1,y1)–(x2,y2) pass through the inside of r? */
export function segmentHits(r: Rect, x1: number, y1: number, x2: number, y2: number): boolean {
  if (y1 === y2) { const a = Math.min(x1, x2), b = Math.max(x1, x2); return y1 > r.y && y1 < r.y + r.h && a < r.x + r.w && b > r.x; }
  const a = Math.min(y1, y2), b = Math.max(y1, y2); return x1 > r.x && x1 < r.x + r.w && a < r.y + r.h && b > r.y;
}

/**
 * 1-D placement with order and minimum gaps.
 *
 * Items keep their order; item i wants to start at `want[i]`, is `size[i]`
 * long, and needs `gap` before the next one. Returns the positions that
 * minimise Σ weight[i]·(p[i] − want[i])² under p[i+1] ≥ p[i] + size[i] + gap.
 *
 * This is isotonic regression, solved exactly by "pool adjacent
 * violators": items that would collide merge into one block placed at
 * the weighted mean of what its members want.
 */
export function pack1D(want: number[], size: number[], gap: number, weight?: number[]): number[] {
  const n = want.length; if (!n) return [];
  const w = weight || want.map(() => 1);
  const off = [0]; for (let i = 1; i < n; i++) off[i] = off[i - 1] + size[i - 1] + gap;
  const blocks: Array<{ sum: number; wt: number; n: number }> = [];
  for (let i = 0; i < n; i++) {
    blocks.push({ sum: w[i] * (want[i] - off[i]), wt: w[i], n: 1 });
    while (blocks.length > 1) {
      const b = blocks[blocks.length - 1], a = blocks[blocks.length - 2];
      if (a.sum / a.wt <= b.sum / b.wt) break;
      a.sum += b.sum; a.wt += b.wt; a.n += b.n; blocks.pop();
    }
  }
  const p: number[] = []; let i = 0;
  for (const b of blocks) { const v = b.sum / b.wt; for (let k = 0; k < b.n; k++, i++) p[i] = v + off[i]; }
  return p;
}
