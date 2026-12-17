/** Data for a detail panel, from a world and a selection. Pure. */
import type { DiagramWorld, Selection, SelectionInfo } from './types.js';
export declare function describeSelection(world: DiagramWorld, sel: Selection | null): SelectionInfo | null;
