/**
 * World → SVG string. Pure (safe in Server Components, API routes, Node).
 *
 * Structure of the output (classes are the styling and interaction hooks):
 *
 *   <svg class="sdk-diagram" data-theme="dark" data-bounds="x,y,w,h" viewBox=…>
 *     <style>…</style>                      (embedStyles)
 *     <defs><pattern id="<id>-dots">…</defs>
 *     <rect class="sdk-bg"/> <rect fill="url(#<id>-dots)"/>   (background)
 *     <g class="sdk-world">
 *       <g class="sdk-groups">  <g class="sdk-group" data-kind="vpc">…  never change state
 *       <g class="sdk-edges">   <g class="sdk-edge" data-id data-from data-to [data-style] [data-implicit]>
 *       <g class="sdk-chips">   <g class="sdk-chip" data-id …>   (label of the edge with the same id)
 *       <g class="sdk-nodes">   <g class="sdk-node" data-id tabindex="0" role="button">
 *     </g>
 *   </svg>
 *
 * attachDiagram() only toggles data-state / data-hover / data-visible on
 * these elements and transforms .sdk-world, so server markup and client
 * behaviour never disagree.
 */
import type { DiagramWorld, RenderOptions } from '../types.js';
/**
 * Render a built world to SVG markup.
 * @example
 *   const world = buildAwsDiagram(spec);
 *   const svg = renderDiagramSvg(world, { theme: 'dark' });
 */
export declare function renderDiagramSvg(world: DiagramWorld, options?: RenderOptions): string;
