/**
 * Orthogonal edge router: lines never pass through a node or a label.
 *
 *  1. Sides   Each end leaves from one side of its node (L, R, T, B):
 *             the one the spec fixes, or the side facing the other node.
 *  2. Ports   Ends sharing a side are spread along it (16 px apart), in the
 *             order of where their other ends are, so they never cross.
 *             Ends with the same bundle key share one port and one trunk.
 *  3. Grid    A sparse grid built from the obstacles: one line `margin` px
 *             outside every node edge, the centre of every free channel,
 *             plus parallel tracks `track` px apart. Every corner a route
 *             can take is on this grid.
 *  4. Search  A* over (grid point, heading). Step cost =
 *                length
 *              + bend            when the heading changes
 *              + cross           when it crosses another line
 *              + reuse·len/8     when it runs on top of another line
 *              + border·len      when it runs along a container border
 *             A bundle sibling's path costs share·len, so siblings merge.
 *  5. Slide   A port slides under the line when that removes a final jog.
 *  6. Labels  A chip goes where it covers no node, no other chip and the
 *             fewest other lines.
 *
 * Visible edges are routed first. Implicit edges are routed after, with
 * their own ports, so showing them never moves a visible line.
 */
import type { Point, Rect } from '../types.js';
export type S = 'L' | 'R' | 'T' | 'B';
export interface RouteNode extends Rect {
    id: string; /** obstacle, if larger than the node */
    ob?: Rect;
}
export interface RouteEdge {
    id: string;
    from: string;
    to: string;
    label?: string;
    implicit?: boolean;
    priority?: number;
    fromSide?: S;
    toSide?: S;
    /** bundle key; ends with the same key on the same node side share a port */
    bundle?: string;
    points?: Point[];
    chip?: Rect;
    _fs?: S;
    _ts?: S;
    _fp?: Point;
    _tp?: Point;
    _sp?: Point;
    _tq?: Point;
    _bfrom?: string;
    _bto?: string;
    fallback?: boolean;
    chipForced?: boolean;
}
export interface RouteGroup extends Rect {
}
export interface RouteOptions {
    margin: number;
    track: number;
    tracks: number;
    bend: number;
    cross: number;
    reuse: number;
    share: number;
    border: number;
    portGap: number;
}
export declare const ROUTE_DEFAULTS: RouteOptions;
/** Route every edge without points. Mutates edges (points, internal fields). */
export declare function routeEdges(nodes: RouteNode[], edges: RouteEdge[], groups: RouteGroup[], blocks: Rect[], opt?: Partial<RouteOptions>): void;
export declare function sharesSegment(pts: Point[], x1: number, y1: number, x2: number, y2: number): boolean;
export interface LabelOptions {
    measure: (text: string) => number;
    height: number;
    padX: number;
    gap: number;
}
/** Place one chip per labelled edge. Score = vertical runs +24, distance from the run's middle, shared runs +400, each crossed line +80. */
export declare function placeLabels(nodes: RouteNode[], edges: RouteEdge[], blocks: Rect[], o: LabelOptions): void;
export declare function checkRouting(nodes: RouteNode[], edges: RouteEdge[]): string[];
