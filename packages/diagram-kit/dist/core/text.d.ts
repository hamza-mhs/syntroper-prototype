/**
 * Text measuring without a DOM.
 *
 * Card widths depend on text widths, and the layout must give the same
 * result on the server and in the browser (or the hydrated page would
 * jump). So the default measurer is a fixed per-character table, not a
 * canvas. Widths are then rounded up to the 8 px grid, which absorbs the
 * few percent of difference to the real font.
 *
 * If you want exact widths (e.g. a custom font), pass your own
 * `measureText` in BuildOptions, the same function on server and client.
 */
import type { MeasureText } from '../types.js';
/** Inter-like advance widths. Weight 400 → regular, 700 → bold, in between interpolated. */
export declare const defaultMeasureText: MeasureText;
