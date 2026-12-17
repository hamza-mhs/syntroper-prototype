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
  edges: Array<{ id: string; from: string; to: string; implicit?: boolean }>;
}

export interface ElementStates {
  /** `"node:<id>"` / `"edge:<id>"` → state */
  state: Map<string, ElementState>;
  /** an element under the pointer that is also connected/dimmed keeps that, plus hover */
  hover: string | null;
  /** implicit edges that are visible right now */
  visibleImplicit: Set<string>;
}

export const keyOf = (s: Selection): string => `${s.kind}:${s.id}`;

export function computeStates(g: StateGraph, selected: Selection | null, hovered: Selection | null): ElementStates {
  const connected = new Set<string>(), visibleImplicit = new Set<string>();
  if (selected) {
    if (selected.kind === 'node') {
      for (const e of g.edges) if (e.from === selected.id || e.to === selected.id) {
        connected.add('edge:' + e.id); connected.add('node:' + (e.from === selected.id ? e.to : e.from));
        if (e.implicit) visibleImplicit.add(e.id);
      }
    } else {
      const e = g.edges.find(x => x.id === selected.id);
      if (e) { connected.add('node:' + e.from); connected.add('node:' + e.to); if (e.implicit) visibleImplicit.add(e.id); }
    }
  }
  const state = new Map<string, ElementState>();
  const sk = selected ? keyOf(selected) : null, hk = hovered ? keyOf(hovered) : null;
  const all = g.nodes.map(id => 'node:' + id).concat(g.edges.map(e => 'edge:' + e.id));
  for (const k of all) {
    if (k === sk) state.set(k, 'selected');
    else if (connected.has(k)) state.set(k, 'connected');
    else if (sk) state.set(k, 'dimmed');
    else if (k === hk) state.set(k, 'hover');
    else state.set(k, 'rest');
  }
  if (sk && selected!.kind === 'edge' && g.edges.find(e => e.id === selected!.id)?.implicit) visibleImplicit.add(selected!.id);
  return { state, hover: hk && hk !== sk ? hk : null, visibleImplicit };
}
