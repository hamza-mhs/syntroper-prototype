/** Data for a detail panel, from a world and a selection. Pure. */
import type { DiagramWorld, Selection, SelectionInfo } from './types.js';

export function describeSelection(world: DiagramWorld, sel: Selection | null): SelectionInfo | null {
  if (!sel) return null;
  const node = (id: string) => world.nodes.find(n => n.id === id);
  if (sel.kind === 'node') {
    const n = node(sel.id); if (!n) return null;
    return {
      kind: 'node', id: n.id, title: n.title, subtitle: n.subtitle, where: n.details?.where,
      facts: n.details?.facts || [], source: n.details?.source,
      connections: world.edges.filter(e => e.from === n.id || e.to === n.id).map(e => {
        const out = e.from === n.id, other = out ? e.to : e.from;
        return { edgeId: e.id, direction: out ? 'out' : 'in', otherId: other, otherTitle: node(other)?.title || other, label: e.label };
      })
    };
  }
  const e = world.edges.find(x => x.id === sel.id); if (!e) return null;
  return {
    kind: 'edge', id: e.id, title: e.label || 'Connection', subtitle: `${node(e.from)?.title} → ${node(e.to)?.title}`,
    facts: e.details?.facts || [],
    connections: [
      { edgeId: e.id, direction: 'in', otherId: e.from, otherTitle: node(e.from)?.title || e.from, label: 'from' },
      { edgeId: e.id, direction: 'out', otherId: e.to, otherTitle: node(e.to)?.title || e.to, label: 'to' }
    ]
  };
}
