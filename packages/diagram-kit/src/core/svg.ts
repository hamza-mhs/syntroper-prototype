/** Small string helpers for building SVG markup safely. */
import type { Point } from '../types.js';

/** Escape text and attribute values. */
export const esc = (s: unknown): string => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Number with at most one decimal, no trailing zeros. */
export const num = (n: number): string => (Math.round(n * 10) / 10).toString();

/** Orthogonal polyline with rounded corners (radius r, never more than half a segment). */
export function pathD(pts: Point[], r = 8): string {
  if (!pts || pts.length < 2) return '';
  let d = `M${num(pts[0][0])} ${num(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    if (rr < 0.5) { d += `L${num(x1)} ${num(y1)}`; continue; }
    const ax = x1 - (x1 - x0) / l1 * rr, ay = y1 - (y1 - y0) / l1 * rr;
    const bx = x1 + (x2 - x1) / l2 * rr, by = y1 + (y2 - y1) / l2 * rr;
    d += `L${num(ax)} ${num(ay)}Q${num(x1)} ${num(y1)} ${num(bx)} ${num(by)}`;
  }
  const last = pts[pts.length - 1];
  return d + `L${num(last[0])} ${num(last[1])}`;
}

/** Filled arrowhead whose tip is the last point, pointing along the last segment. */
export function arrowD(pts: Point[], size = 9): string {
  const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1];
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l;
  const bx = x2 - ux * size, by = y2 - uy * size, hw = size * 0.5;
  return `M${num(x2)} ${num(y2)}L${num(bx - uy * hw)} ${num(by + ux * hw)}L${num(bx + uy * hw)} ${num(by - ux * hw)}Z`;
}

/** Shorten the last segment so a thick line stops at the arrowhead's base. */
export function trimEnd(pts: Point[], by: number): Point[] {
  const p = pts.map(q => [q[0], q[1]] as Point), n = p.length;
  const [x1, y1] = p[n - 2], [x2, y2] = p[n - 1], l = Math.hypot(x2 - x1, y2 - y1);
  if (l > by) p[n - 1] = [x2 - (x2 - x1) / l * by, y2 - (y2 - y1) / l * by];
  return p;
}
