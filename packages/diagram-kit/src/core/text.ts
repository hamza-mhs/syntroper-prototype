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
import { METRIC_BOLD, METRIC_CHARS, METRIC_REGULAR } from './metrics.js';

const INDEX = new Map<string, number>();
for (let i = 0; i < METRIC_CHARS.length; i++) INDEX.set(METRIC_CHARS[i], i);
const AVG_REG = METRIC_REGULAR.reduce((a, b) => a + b, 0) / METRIC_REGULAR.length;
const AVG_BOLD = METRIC_BOLD.reduce((a, b) => a + b, 0) / METRIC_BOLD.length;

/** Inter-like advance widths. Weight 400 → regular, 700 → bold, in between interpolated. */
export const defaultMeasureText: MeasureText = (text, fontSize, fontWeight) => {
  const t = Math.max(0, Math.min(1, (fontWeight - 400) / 300));
  let w = 0;
  for (const ch of String(text ?? '')) {
    const i = INDEX.get(ch);
    const r = i === undefined ? AVG_REG : METRIC_REGULAR[i];
    const b = i === undefined ? AVG_BOLD : METRIC_BOLD[i];
    w += r + (b - r) * t;
  }
  return w * fontSize;
};
