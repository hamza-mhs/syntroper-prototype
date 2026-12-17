/**
 * Colours and the stylesheet.
 *
 * Tokens are Codona V2 "Black Graphite" (dark) and V2 light. Selection is
 * white in dark and charcoal in light (not purple). The CSS uses literal
 * colours, not CSS variables, so a rendered SVG looks right anywhere,
 * including <img>, PDF converters and Figma import.
 *
 * Every rule is scoped to `.sdk-diagram[data-theme="…"]`, so it cannot
 * leak into the host app, and two diagrams with different themes can sit
 * on one page.
 */
import type { Theme } from './types.js';

export interface Tokens {
  canvas: string; node: string; panel: string;
  border: string; borderSoft: string;
  text: string; text2: string; text3: string;
  line: string; connected: string; hover: string; selected: string; onSelected: string;
  dimFill: string; dimBorder: string; dimOpacity: number;
  chipBorder: string; chipConnected: string;
  dot: string; change: string; cloud: string;
}

export const TOKENS: Record<Theme, Tokens> = {
  dark: {
    canvas: '#000000', node: '#131417', panel: '#131417', border: '#41444C', borderSoft: '#2B2D33',
    text: '#F5F5F5', text2: '#B4B6BC', text3: '#92959D',
    line: '#5C5F66', connected: '#B4B6BC', hover: 'rgba(255,255,255,.62)', selected: '#FFFFFF', onSelected: '#000000',
    dimFill: '#0B0C0E', dimBorder: '#1A1B1F', dimOpacity: 0.14,
    chipBorder: '#50535B', chipConnected: '#FFFFFF', dot: 'rgba(255,255,255,.12)', change: '#FFB27A', cloud: '#92959D'
  },
  light: {
    canvas: '#EEEEEE', node: '#FFFFFF', panel: '#FFFFFF', border: '#D0D0D4', borderSoft: '#E3E3E3',
    text: '#0A0A0A', text2: '#52525B', text3: '#71717A',
    line: '#A1A1AA', connected: '#3F3F46', hover: 'rgba(0,0,0,.55)', selected: '#141414', onSelected: '#FFFFFF',
    dimFill: '#F8F8F8', dimBorder: '#EDEDED', dimOpacity: 0.16,
    chipBorder: '#C9C9CE', chipConnected: '#141414', dot: 'rgba(0,0,0,.12)', change: '#C2570F', cloud: '#71717A'
  }
};

/** AWS container colours (AWS Architecture Icons group guidelines). Same in both themes, except the AWS Cloud border. */
export const AWS_GROUP_STYLE: Record<string, { tone: string | null; dash: boolean; fill: string | null; icon: string | null; radius: number }> = {
  cloud: { tone: null, dash: false, fill: null, icon: 'cloud', radius: 12 },
  region: { tone: '#00A4A6', dash: true, fill: null, icon: 'flag', radius: 12 },
  vpc: { tone: '#8C4FFF', dash: false, fill: null, icon: 'lock', radius: 10 },
  az: { tone: '#3B8FD9', dash: true, fill: null, icon: null, radius: 10 },
  'private-subnet': { tone: '#00A4A6', dash: false, fill: 'rgba(0,164,166,.07)', icon: 'lock', radius: 8 },
  'public-subnet': { tone: '#7AA116', dash: false, fill: 'rgba(122,161,22,.08)', icon: 'globe', radius: 8 },
  group: { tone: null, dash: true, fill: null, icon: null, radius: 10 }
};

export const FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

/**
 * The stylesheet for one theme, or both (default). Load it once per page
 * (`<style>{diagramCss()}</style>`), or let the renderer embed it.
 */
export function diagramCss(themes: Theme[] = ['dark', 'light']): string {
  return themes.map(themeCss).join('\n') + '\n' + baseCss();
}

function baseCss(): string {
  return `
.sdk-diagram{font-family:${FONT};user-select:none;-webkit-user-select:none}
.sdk-diagram text{font-family:${FONT}}
.sdk-diagram .sdk-node{cursor:pointer;outline:none}
.sdk-diagram .sdk-edge,.sdk-diagram .sdk-chip{cursor:pointer}
.sdk-diagram .sdk-hit{fill:none;stroke:transparent;stroke-width:14}
.sdk-diagram .sdk-line{fill:none;stroke:currentColor;stroke-width:1.4;stroke-linejoin:round}
.sdk-diagram .sdk-head{fill:currentColor}
.sdk-diagram .sdk-edge[data-style=async] .sdk-line{stroke-dasharray:2 4;stroke-linecap:round}
.sdk-diagram .sdk-edge[data-implicit]:not([data-visible]),.sdk-diagram .sdk-chip[data-implicit]:not([data-visible]){display:none}
.sdk-diagram[data-show-implicit] .sdk-edge[data-implicit],.sdk-diagram[data-show-implicit] .sdk-chip[data-implicit]{display:inline}
.sdk-diagram .sdk-ring{fill:none;stroke-width:2;opacity:0}
.sdk-diagram .sdk-card{stroke-width:1}
.sdk-diagram .sdk-t1{font-size:13px;font-weight:600}
.sdk-diagram .sdk-t1.sdk-sm{font-size:12px}
.sdk-diagram .sdk-t2{font-size:11px;font-weight:400}
.sdk-diagram .sdk-gb{stroke-width:1.25}
.sdk-diagram .sdk-gl{font-size:12px;font-weight:600}
.sdk-diagram .sdk-gs{font-size:11px;font-weight:400}
.sdk-diagram .sdk-chip text{font-size:11px;font-weight:500}
.sdk-diagram .sdk-chip rect{stroke-width:1}
/* hover: dashed border / thick dashed line, nothing else */
.sdk-diagram .sdk-node[data-hover] .sdk-card{stroke-dasharray:5 3.5;stroke-width:1.25}
.sdk-diagram .sdk-edge[data-hover] .sdk-line{stroke-width:3.5;stroke-dasharray:7 5;stroke-linecap:butt}
.sdk-diagram .sdk-chip[data-hover] rect{stroke-dasharray:3 2.5}
/* selected: solid border + 2px ring / thick solid line / filled chip */
.sdk-diagram .sdk-node[data-state=selected] .sdk-card{stroke-dasharray:none;stroke-width:1.5}
.sdk-diagram .sdk-node[data-state=selected] .sdk-ring{opacity:1}
.sdk-diagram .sdk-edge[data-state=selected] .sdk-line{stroke-width:3.5;stroke-dasharray:none}
.sdk-diagram .sdk-chip[data-state=selected] text{font-weight:600}
/* connected: lines solid; cards look like rest */
.sdk-diagram .sdk-edge[data-state=connected] .sdk-line{stroke-dasharray:none;stroke-width:2}
.sdk-diagram .sdk-edge[data-state=connected][data-hover] .sdk-line{stroke-width:3.5;stroke-dasharray:7 5}
/* dimmed: cards stay solid, content fades; lines fade */
.sdk-diagram .sdk-node[data-state=dimmed] .sdk-card{stroke-dasharray:none}
.sdk-diagram .sdk-node[data-state=dimmed][data-hover] .sdk-ct{opacity:1}
.sdk-diagram .sdk-node[data-state=dimmed][data-hover] .sdk-card{stroke-dasharray:5 3.5}
.sdk-diagram .sdk-edge[data-state=dimmed][data-hover]{opacity:1}
.sdk-diagram .sdk-anim .sdk-node{transition:transform .34s cubic-bezier(.25,.8,.25,1)}
@media (prefers-reduced-motion: reduce){.sdk-diagram .sdk-anim .sdk-node{transition:none}}
`.trim();
}

function themeCss(theme: Theme): string {
  const t = TOKENS[theme], R = `.sdk-diagram[data-theme=${theme}]`;
  return `
${R}{color-scheme:${theme}}
${R} .sdk-bg{fill:${t.canvas}}
${R} .sdk-dot{fill:${t.dot}}
${R} text{fill:${t.text}}
${R} .sdk-t2,${R} .sdk-gs{fill:${t.text3}}
${R} .sdk-card{fill:${t.node};stroke:${t.border}}
${R} .sdk-ring{stroke:${t.selected}}
${R} .sdk-change circle{fill:${t.change};stroke:${t.node};stroke-width:2}
${R} .sdk-group[data-kind=cloud] .sdk-gb{stroke:${t.cloud}}
${R} .sdk-group[data-kind=cloud] .sdk-gt{fill:${t.cloud}}
${R} .sdk-group[data-kind=cloud] .sdk-gl{fill:${t.cloud}}
${R} .sdk-group[data-kind=group] .sdk-gb{stroke:${t.text3}}
${R} .sdk-group[data-kind=group] .sdk-gl{fill:${t.text2}}
${R} .sdk-edge{color:${t.line}}
${R} .sdk-chip rect{fill:${t.panel};stroke:${t.chipBorder}}
${R} .sdk-chip text{fill:${t.text2}}
${R} .sdk-node[data-hover] .sdk-card{stroke:${t.hover}}
${R} .sdk-edge[data-hover]{color:${t.hover}}
${R} .sdk-chip[data-hover] rect{stroke:${t.selected}}
${R} .sdk-node[data-state=selected] .sdk-card{stroke:${t.selected}}
${R} .sdk-edge[data-state=selected]{color:${t.selected}}
${R} .sdk-chip[data-state=selected] rect{fill:${t.selected};stroke:${t.selected}}
${R} .sdk-chip[data-state=selected] text{fill:${t.onSelected}}
${R} .sdk-edge[data-state=connected]{color:${t.connected}}
${R} .sdk-edge[data-state=connected][data-hover]{color:${t.hover}}
${R} .sdk-chip[data-state=connected] rect{stroke:${t.chipConnected}}
${R} .sdk-chip[data-state=connected] text{fill:${t.chipConnected}}
${R} .sdk-node[data-state=dimmed] .sdk-card{fill:${t.dimFill};stroke:${t.dimBorder}}
${R} .sdk-node[data-state=dimmed] .sdk-ct{opacity:${t.dimOpacity}}
${R} .sdk-node[data-state=dimmed][data-hover] .sdk-card{stroke:${t.hover}}
${R} .sdk-edge[data-state=dimmed],${R} .sdk-chip[data-state=dimmed]{opacity:${t.dimOpacity}}
`.trim();
}
