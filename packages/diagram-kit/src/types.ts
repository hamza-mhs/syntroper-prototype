/**
 * Public types of @syntroper/diagram-kit.
 *
 * Mental model
 * ------------
 *   AwsDiagramSpec  (plain JSON you write or generate)
 *        │  buildAwsDiagram(spec)          pure, no DOM, runs on the server
 *        ▼
 *   DiagramWorld    (every node, line, label and container with final x/y)
 *        │  renderDiagramSvg(world)        pure, returns an SVG string
 *        ▼
 *   SVG markup      (works as-is: SSR HTML, <img>, file download, Figma)
 *        │  attachDiagram(container)       browser only, optional
 *        ▼
 *   Pan, zoom, hover, select (Syntroper interaction rules)
 *
 * Coordinates are in px, x/y are the top-left corner, y grows downwards.
 */

/* =====================================================================
   AWS diagram spec: the input
   ===================================================================== */

/** One AWS resource, external system or client drawn as a card. */
export interface AwsNodeSpec {
  /** Unique id. Used by edges, layout and selection. Letters, digits, `-`, `_`. */
  id: string;
  /** Bold first line, usually the resource name: `"orders-api"`. */
  title: string;
  /** Second line, usually service and type: `"API Gateway · REST"`. */
  subtitle?: string;
  /**
   * Key of an official AWS service icon, e.g. `"lambda"`, `"api-gateway"`,
   * `"simple-storage-service"`, `"simple-queue-service"`, `"cloudwatch"`.
   * See `AWS_ICON_NAMES` for all 307. Takes precedence over `glyph`.
   */
  icon?: string;
  /**
   * A drawn glyph for things that have no service icon (resources and
   * non-AWS systems): `"nat" | "igw" | "endpoint" | "browser" | "globe" | ...`
   * (see `GLYPH_NAMES`). Drawn white on a tile coloured by `tone`.
   */
  glyph?: string;
  /** Tile colour for `glyph` nodes: `"network"` (AWS purple), `"external"` (neutral) or any hex. Default `"network"`, or `"external"` when `external` is true. */
  tone?: 'network' | 'external' | string;
  /** Outside AWS (a client, a third-party API). Only changes the default tone. */
  external?: boolean;
  /** Smaller card (40 px tall), for things that sit on a border: endpoints, gateways. */
  compact?: boolean;
  /** Small orange dot in the corner, with this text as its tooltip (e.g. "Changed in v12: timeout 15 s → 60 s"). */
  change?: string;
  /** Shown by your detail panel via `describeSelection()`. Not drawn on the card. */
  details?: {
    where?: string;
    facts?: string[];
    /** Where it is defined, e.g. `"infra/pipeline/lambda.tf:14"`. */
    source?: string;
  };
  /**
   * Fine placement inside its row / column.
   * - `alignTo`: sit centred on another node along the row's direction
   *   (a service above the subnet it is reached from).
   * - `crossTo`: sit level with another node across the row
   *   (the external API level with the internet gateway).
   * - `gapBefore`: space before this node instead of the row's `gap`.
   */
  placement?: { alignTo?: string; crossTo?: string; gapBefore?: number };
}

/** AWS container kinds, drawn with AWS's group conventions. */
export type AwsContainerKind = 'cloud' | 'region' | 'vpc' | 'az' | 'private-subnet' | 'public-subnet' | 'group';

/**
 * Where things live. A tree of boxes. A leaf is a node id (string).
 * - `container` draws an AWS group (border, corner tab, label).
 * - `stack` is an invisible row or column, for arranging only.
 */
export type AwsLayoutBox = string | AwsContainerBox | AwsStackBox;

export interface AwsBoxBase {
  /** `"row"` lays children left → right, `"column"` top → bottom. */
  direction: 'row' | 'column';
  children: AwsLayoutBox[];
  /** Space between children in px. Default 24 (stack 0 padding, 24 gap). */
  gap?: number;
  /** Inner padding `[top, right, bottom, left]` in px. The container label area (40 px) is added on top automatically. */
  padding?: [number, number, number, number];
  /** How children line up across the direction. Default `"center"`. */
  align?: 'start' | 'center' | 'end';
}

export interface AwsContainerBox extends AwsBoxBase {
  type: 'container';
  kind: AwsContainerKind;
  id: string;
  /** e.g. `"Region"`, `"VPC"`, `"Private subnet"`. */
  label: string;
  /** e.g. `"eu-west-1 · Ireland"`, `"10.0.1.0/24"`. */
  sublabel?: string;
  /**
   * Nodes that sit ON this container's border (half in, half out):
   * internet gateways, VPC endpoints. They are not listed in `children`.
   * - `side`: which border.
   * - `at`: centre on this node, or on the gap between two nodes `[a, b]`.
   *   Without `at`, centred on the border.
   * - `shift`: extra offset along the border, px.
   */
  dock?: Array<{ node: string; side: 'top' | 'right' | 'bottom' | 'left'; at?: string | [string, string]; shift?: number }>;
}

export interface AwsStackBox extends AwsBoxBase {
  type: 'stack';
}

/** Which side of a card a line leaves from or arrives at. */
export type Side = 'top' | 'right' | 'bottom' | 'left';

/** A call, a trigger, a data flow. Always drawn as a routed orthogonal line with an arrow. */
export interface AwsEdgeSpec {
  /** Optional. Default `"<from>><to>"`, e.g. `"apigw>ingest-a"`. */
  id?: string;
  from: string;
  to: string;
  /** Text on the line's label chip: `"invoke"`, `"PutObject"`. */
  label?: string;
  /** `"solid"` = synchronous call (default). `"async"` = event / queue / log (dotted). */
  style?: 'solid' | 'async';
  /**
   * Hidden until one of its ends is selected (logs, keys, metrics).
   * Routed after the visible lines, so it never moves them.
   */
  implicit?: boolean;
  /** Force the side the line leaves from. Default: the side facing the other node. */
  fromSide?: Side;
  /** Force the side the line arrives at. */
  toSide?: Side;
  /**
   * Lines with the same `bundle` key that share an end (same node, same
   * side) share one port and one trunk, then branch. Use it for
   * fan-out / fan-in: `apigw → ingest-a / ingest-b`.
   */
  bundle?: string;
  /** Lower routes first and gets the straightest path. Default 0. */
  priority?: number;
  /** Shown by your detail panel. */
  details?: { facts?: string[] };
}

export interface AwsDiagramSpec {
  /** Stable id of the diagram (used to prefix SVG ids so several can share a page). */
  id: string;
  title: string;
  subtitle?: string;
  nodes: AwsNodeSpec[];
  /** The root box, usually a row: `[client, AWS Cloud container, external API]`. */
  layout: AwsLayoutBox;
  edges: AwsEdgeSpec[];
  /** Optional guided walk-through: edge ids in order, with a caption for each. */
  tour?: { edges: string[]; captions?: string[] };
}

/* =====================================================================
   World: the output of build (all geometry resolved)
   ===================================================================== */

export interface Rect { x: number; y: number; w: number; h: number }
export type Point = [number, number];

export interface WorldNode extends Rect {
  id: string;
  title: string;
  subtitle?: string;
  /** Preset-specific drawing data (icon, glyph, tone, compact, change...). */
  data: Record<string, unknown>;
  details?: AwsNodeSpec['details'];
  /** Docked on a container border. */
  docked?: Side;
}

export interface WorldEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  style: 'solid' | 'async';
  implicit: boolean;
  /** Orthogonal polyline from the source port to the target port. */
  points: Point[];
  /** Label chip rectangle (centre of the chip sits on the line). */
  chip?: Rect;
  details?: AwsEdgeSpec['details'];
}

export interface WorldGroup extends Rect {
  id: string;
  kind: AwsContainerKind;
  label: string;
  sublabel?: string;
  /** Nesting depth (0 = outermost); lower depths are drawn first. */
  depth: number;
  /** Width of the label text, px (the sublabel starts 8 px after it). */
  labelWidth: number;
}

export interface DiagramWorld {
  /** Which renderer draws it. */
  preset: 'aws';
  id: string;
  title: string;
  subtitle?: string;
  nodes: WorldNode[];
  edges: WorldEdge[];
  groups: WorldGroup[];
  /** Areas lines must avoid besides nodes (container labels). */
  blocks: Rect[];
  /** Everything drawn, used for the viewBox and for fit-to-screen. */
  bounds: Rect;
  tour?: AwsDiagramSpec['tour'];
  /** Layout problems found by `checkLayout` (empty when perfect). */
  issues: string[];
}

/* =====================================================================
   Options
   ===================================================================== */

/** Measures text width in px. Supply one backed by canvas for exact widths in the browser. */
export type MeasureText = (text: string, fontSize: number, fontWeight: number) => number;

export interface BuildOptions {
  /** Default: built-in Inter-like metrics (works on the server, deterministic). */
  measureText?: MeasureText;
  /** Throw on an invalid spec instead of returning `issues`. Default true. */
  strict?: boolean;
}

export type Theme = 'dark' | 'light';

export interface RenderOptions {
  /** Default `"dark"`. Can be switched later with `controller.setTheme()` or the `data-theme` attribute. */
  theme?: Theme;
  /**
   * Put the stylesheet inside the SVG (default true), so the markup is
   * self-contained: `<img src>`, file download, PDF, Figma all look right.
   * Set false if you load `diagramCss()` once on the page yourself.
   */
  embedStyles?: boolean;
  /** Draw the canvas colour and the 32 px dot grid behind the diagram. Default true. */
  background?: boolean;
  /** Extra space around the diagram in the viewBox, px. Default 40. */
  padding?: number;
  /** Width/height attributes. Default: the diagram's own size in px. Use `"100%"` to fill a container. */
  width?: number | string;
  height?: number | string;
  /** Accessible name. Default: the diagram title. */
  ariaLabel?: string;
}

/* =====================================================================
   Interaction
   ===================================================================== */

/** What is selected or hovered: a node (card) or an edge (line and its label). */
export interface Selection { kind: 'node' | 'edge'; id: string }

/** The five states of the Syntroper interaction rules, strongest first. */
export type ElementState = 'selected' | 'connected' | 'hover' | 'dimmed' | 'rest';

export interface AttachOptions {
  /** Called when the selection changes (null = cleared). */
  onSelect?: (selection: Selection | null) => void;
  /** Called when the hovered element changes. */
  onHover?: (hover: Selection | null) => void;
  /** Zoom limits. Default 0.2 – 3. */
  minZoom?: number;
  maxZoom?: number;
  /** Largest zoom used by fit(). Default 1.1. */
  maxFitZoom?: number;
  /** Space kept free around the diagram by fit(), px: number or {top,right,bottom,left}. Default 40. */
  fitPadding?: number | { top: number; right: number; bottom: number; left: number };
  /** Show implicit lines (logs, keys) all the time. Default false. */
  showImplicit?: boolean;
  /** Mouse wheel / trackpad zooms and pans. Default true. */
  wheel?: boolean;
}

export interface DiagramController {
  select(selection: Selection | null): void;
  getSelection(): Selection | null;
  fit(animate?: boolean): void;
  /** Zoom by a factor around the centre: 1.25 in, 0.8 out. */
  zoomBy(factor: number): void;
  /** Current zoom (1 = 100%). */
  getZoom(): number;
  setShowImplicit(show: boolean): void;
  setTheme(theme: Theme): void;
  /** Remove listeners. Call on unmount. */
  destroy(): void;
}

/** What a detail panel needs about the current selection. */
export interface SelectionInfo {
  kind: 'node' | 'edge';
  id: string;
  title: string;
  subtitle?: string;
  where?: string;
  facts: string[];
  source?: string;
  /** For a node: its lines. For an edge: its two ends. */
  connections: Array<{ edgeId: string; direction: 'in' | 'out'; otherId: string; otherTitle: string; label?: string }>;
}

/** One AWS service icon. */
export interface AwsIcon { category: string; color: string; glyph: string }
