/** Small string helpers for building SVG markup safely. */
import type { Point } from '../types.js';
/** Escape text and attribute values. */
export declare const esc: (s: unknown) => string;
/** Number with at most one decimal, no trailing zeros. */
export declare const num: (n: number) => string;
/** Orthogonal polyline with rounded corners (radius r, never more than half a segment). */
export declare function pathD(pts: Point[], r?: number): string;
/** Filled arrowhead whose tip is the last point, pointing along the last segment. */
export declare function arrowD(pts: Point[], size?: number): string;
/** Shorten the last segment so a thick line stops at the arrowhead's base. */
export declare function trimEnd(pts: Point[], by: number): Point[];
