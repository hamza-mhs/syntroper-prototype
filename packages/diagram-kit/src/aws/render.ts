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
import type { DiagramWorld, RenderOptions, WorldEdge, WorldGroup, WorldNode } from '../types.js';
import { arrowD, esc, num, pathD, trimEnd } from '../core/svg.js';
import { AWS_GROUP_STYLE, diagramCss } from '../theme.js';
import { paddedBounds } from './build.js';
import { AWS_ICONS } from './icons-data.js';
import { GLYPHS } from './glyphs.js';

const NETWORK = '#8C4FFF', EXTERNAL = '#3A3D46';
const ARROW = 9, RADIUS = 10, TAB = 28;

/** A 16-px line glyph, white, scaled into a box. */
const glyph = (name: string, size: number, x: number, y: number): string =>
  `<g transform="translate(${num(x)} ${num(y)}) scale(${num(size / 16)})" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${(GLYPHS as Record<string, string>)[name] || ''}</g>`;

/** Official AWS service icon: white glyph on its flat category tile. */
function serviceIcon(name: string, size: number, x: number, y: number, r: number): string {
  const ic = AWS_ICONS[name];
  if (!ic) return `<rect x="${num(x)}" y="${num(y)}" width="${size}" height="${size}" rx="${r}" fill="${EXTERNAL}"/>`;
  return `<g transform="translate(${num(x)} ${num(y)})"><rect width="${size}" height="${size}" rx="${num(r)}" fill="${ic.color}"/><g transform="scale(${num(size / 80)})" fill="#fff">${ic.glyph}</g></g>`;
}
/** Resource glyph on a tile (NAT gateway, internet gateway, endpoint, outside systems). */
function glyphTile(name: string, colour: string, size: number, x: number, y: number): string {
  return `<g transform="translate(${num(x)} ${num(y)})"><rect width="${size}" height="${size}" rx="${num(size * 0.2)}" fill="${colour}"/>`
    + `<g transform="translate(${num(size * 0.19)} ${num(size * 0.19)}) scale(${num(size * 0.62 / 16)})" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${(GLYPHS as Record<string, string>)[name] || ''}</g></g>`;
}

function drawNode(n: WorldNode): string {
  const d = n.data as { icon?: string; glyph?: string; tone?: string; external?: boolean; compact?: boolean; change?: string };
  const c = !!d.compact, s = c ? 24 : 32, pad = c ? 8 : 12, iy = (n.h - s) / 2, r = c ? 8 : 10;
  const tone = d.tone === 'external' ? EXTERNAL : d.tone === 'network' ? NETWORK : d.tone || (d.external ? EXTERNAL : NETWORK);
  const icon = d.icon ? serviceIcon(d.icon, s, pad, iy, c ? 5 : 7) : glyphTile(d.glyph || 'globe', tone, s, pad, iy);
  const tx = pad + s + (c ? 10 : 12), ty = c ? 17 : 24;
  const change = d.change ? `<g class="sdk-change"><circle cx="${n.w - 12}" cy="12" r="4"/><title>${esc(d.change)}</title></g>` : '';
  const aria = [n.title, n.subtitle, n.details?.where].filter(Boolean).join(', ');
  return `<g class="sdk-node" data-id="${esc(n.id)}" data-state="rest" tabindex="0" role="button" aria-label="${esc(aria)}" transform="translate(${n.x} ${n.y})">`
    + `<rect class="sdk-ring" x="-4" y="-4" width="${n.w + 8}" height="${n.h + 8}" rx="${r + 4}"/>`
    + `<rect class="sdk-card" width="${n.w}" height="${n.h}" rx="${r}"/>`
    + `<g class="sdk-ct">${icon}<text class="sdk-t1${c ? ' sdk-sm' : ''}" x="${tx}" y="${ty}">${esc(n.title)}</text>`
    + `<text class="sdk-t2" x="${tx}" y="${ty + (c ? 14 : 17)}">${esc(n.subtitle || '')}</text>${change}</g></g>`;
}

function drawGroup(g: WorldGroup): string {
  const st = AWS_GROUP_STYLE[g.kind] || AWS_GROUP_STYLE.group;
  const fill = st.fill ? `fill:${st.fill};` : 'fill:none;';
  const tab = st.icon ? `<rect class="sdk-gt" width="${TAB}" height="${TAB}" rx="6"${st.tone ? ` style="fill:${st.tone}"` : ''}/>${glyph(st.icon, 16, 6, 6)}` : '';
  const tx = st.icon ? TAB + 10 : 14, ty = st.icon ? 18.5 : 22;
  // the sublabel flows right after the label in the same <text>, so it never overlaps whatever font is used
  const sub = g.sublabel ? `<tspan class="sdk-gs" dx="8">${esc(g.sublabel)}</tspan>` : '';
  return `<g class="sdk-group" data-kind="${g.kind}" data-id="${esc(g.id)}" transform="translate(${g.x} ${g.y})">`
    + `<rect class="sdk-gb" width="${g.w}" height="${g.h}" rx="${st.radius}" style="${fill}${st.tone ? `stroke:${st.tone}` : ''}"${st.dash ? ' stroke-dasharray="6 5"' : ''}/>`
    + tab + `<text class="sdk-gl" x="${tx}" y="${ty}"><tspan${st.tone ? ` style="fill:${st.tone}"` : ''}>${esc(g.label)}</tspan>${sub}</text></g>`;
}

function edgeAttrs(e: WorldEdge): string {
  return `data-id="${esc(e.id)}" data-from="${esc(e.from)}" data-to="${esc(e.to)}" data-state="rest"${e.style === 'async' ? ' data-style="async"' : ''}${e.implicit ? ' data-implicit=""' : ''}`;
}
function drawEdge(e: WorldEdge): string {
  return `<g class="sdk-edge" ${edgeAttrs(e)}><path class="sdk-hit" d="${pathD(e.points, RADIUS)}"/>`
    + `<path class="sdk-line" d="${pathD(trimEnd(e.points, ARROW - 2), RADIUS)}"/><path class="sdk-head" d="${arrowD(e.points, ARROW)}"/></g>`;
}
function drawChip(e: WorldEdge): string {
  if (!e.chip || !e.label) return '';
  const c = e.chip;
  return `<g class="sdk-chip" ${edgeAttrs(e)} transform="translate(${num(c.x)} ${num(c.y)})"><rect width="${c.w}" height="${c.h}" rx="${c.h / 2}"/>`
    + `<text x="${num(c.w / 2)}" y="${num(c.h / 2 + 3.8)}" text-anchor="middle">${esc(e.label)}</text></g>`;
}

/**
 * Render a built world to SVG markup.
 * @example
 *   const world = buildAwsDiagram(spec);
 *   const svg = renderDiagramSvg(world, { theme: 'dark' });
 */
export function renderDiagramSvg(world: DiagramWorld, options: RenderOptions = {}): string {
  const theme = options.theme || 'dark';
  const b = paddedBounds(world, options.padding ?? 40);
  const pid = `${world.id}-dots`.replace(/[^\w-]/g, '_');
  // solid lines last, so a shared trunk always reads solid
  const edges = world.edges.slice().sort((a, b2) => (a.implicit ? 0 : 1) - (b2.implicit ? 0 : 1) || (a.style === 'async' ? 0 : 1) - (b2.style === 'async' ? 0 : 1));
  const bg = options.background === false ? '' :
    `<defs><pattern id="${pid}" class="sdk-dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle class="sdk-dot" cx="1" cy="1" r="1"/></pattern></defs>`
    + `<rect class="sdk-bg" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}"/><rect class="sdk-bgdots" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="url(#${pid})"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="sdk-diagram" data-theme="${theme}" data-preset="${world.preset}" data-id="${esc(world.id)}"`
    + ` data-bounds="${b.x},${b.y},${b.w},${b.h}" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${options.width ?? b.w}" height="${options.height ?? b.h}"`
    + ` role="img" aria-label="${esc(options.ariaLabel || world.title)}">`
    + (options.embedStyles === false ? '' : `<style>${diagramCss([theme === 'dark' ? 'dark' : 'light', theme === 'dark' ? 'light' : 'dark'])}</style>`)
    + bg
    + `<g class="sdk-world">`
    + `<g class="sdk-groups">${world.groups.map(drawGroup).join('')}</g>`
    + `<g class="sdk-edges">${edges.map(drawEdge).join('')}</g>`
    + `<g class="sdk-chips">${world.edges.map(drawChip).join('')}</g>`
    + `<g class="sdk-nodes">${world.nodes.map(drawNode).join('')}</g>`
    + `</g></svg>`;
}
