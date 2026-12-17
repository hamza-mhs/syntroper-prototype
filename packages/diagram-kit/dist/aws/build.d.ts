/**
 * buildAwsDiagram: spec → world. Pure: no DOM, no randomness, same input
 * gives the same output on the server and in the browser.
 *
 *  1. size     every card is sized from its text (8 px grid)
 *  2. layout   the box tree is laid out with layoutFlex (containers sized
 *              from content, alignTo / crossTo / dock resolved in 3 passes)
 *  3. blocks   container labels become obstacles, so no line crosses one
 *  4. route    routeEdges: visible lines first, implicit lines after
 *  5. labels   placeLabels puts each label chip on a free part of its line
 *  6. check    checkLayout lists anything that is not clean (normally empty)
 */
import type { AwsDiagramSpec, BuildOptions, DiagramWorld, Rect } from '../types.js';
/** Thrown by buildAwsDiagram when the spec is invalid (strict mode). `.problems` lists every issue. */
export declare class DiagramSpecError extends Error {
    problems: string[];
    constructor(problems: string[]);
}
/** Height of the label band at the top of every container. */
export declare const CONTAINER_HEADER = 40;
export declare function buildAwsDiagram(spec: AwsDiagramSpec, options?: BuildOptions): DiagramWorld;
/** Bounds plus padding, rounded out to whole pixels. */
export declare const paddedBounds: (w: DiagramWorld, pad: number) => Rect;
