/**
 * The five interaction states, decided by one pure function.
 * Source: Syntroper_Interaction_Rules.html (taken from the context diagram).
 *
 *   Selected › Connected › Hover › Dimmed › Rest   (the stronger one wins)
 *
 * · Hover changes only the element under the pointer (dashed border/line).
 * · Connections appear on click only. A selected node connects its lines
 *   and the nodes at their other ends; a selected line connects its ends.
 * · While something is selected, everything else is dimmed (14 %).
 * · Containers, labels of containers, legends never change state.
 * · Implicit lines are hidden unless an end is selected (or shown globally).
 */
import type { ElementState, Selection } from '../types.js';
export interface StateGraph {
    nodes: string[];
    edges: Array<{
        id: string;
        from: string;
        to: string;
        implicit?: boolean;
    }>;
}
export interface ElementStates {
    /** `"node:<id>"` / `"edge:<id>"` → state */
    state: Map<string, ElementState>;
    /** an element under the pointer that is also connected/dimmed keeps that, plus hover */
    hover: string | null;
    /** implicit edges that are visible right now */
    visibleImplicit: Set<string>;
}
export declare const keyOf: (s: Selection) => string;
export declare function computeStates(g: StateGraph, selected: Selection | null, hovered: Selection | null): ElementStates;
