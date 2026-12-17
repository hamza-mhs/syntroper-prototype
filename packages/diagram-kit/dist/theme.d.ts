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
    canvas: string;
    node: string;
    panel: string;
    border: string;
    borderSoft: string;
    text: string;
    text2: string;
    text3: string;
    line: string;
    connected: string;
    hover: string;
    selected: string;
    onSelected: string;
    dimFill: string;
    dimBorder: string;
    dimOpacity: number;
    chipBorder: string;
    chipConnected: string;
    dot: string;
    change: string;
    cloud: string;
}
export declare const TOKENS: Record<Theme, Tokens>;
/** AWS container colours (AWS Architecture Icons group guidelines). Same in both themes, except the AWS Cloud border. */
export declare const AWS_GROUP_STYLE: Record<string, {
    tone: string | null;
    dash: boolean;
    fill: string | null;
    icon: string | null;
    radius: number;
}>;
export declare const FONT = "Inter, ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif";
/**
 * The stylesheet for one theme, or both (default). Load it once per page
 * (`<style>{diagramCss()}</style>`), or let the renderer embed it.
 */
export declare function diagramCss(themes?: Theme[]): string;
