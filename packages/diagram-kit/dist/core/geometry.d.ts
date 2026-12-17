/**
 * Geometry helpers shared by every layout and the router.
 * Every position and size lands on an 8 px grid so lines are crisp.
 */
import type { Rect } from '../types.js';
export declare const GRID = 8;
export declare const snap: (v: number) => number;
export declare const snapUp: (v: number) => number;
export declare const inflate: (r: Rect, m: number) => Rect;
/** Strict overlap: rectangles that only touch do not count. */
export declare const overlaps: (a: Rect, b: Rect) => boolean;
export declare const centerX: (r: Rect) => number;
export declare const centerY: (r: Rect) => number;
export declare function union(list: Rect[]): Rect;
/** Does the horizontal or vertical segment (x1,y1)–(x2,y2) pass through the inside of r? */
export declare function segmentHits(r: Rect, x1: number, y1: number, x2: number, y2: number): boolean;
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
export declare function pack1D(want: number[], size: number[], gap: number, weight?: number[]): number[];
