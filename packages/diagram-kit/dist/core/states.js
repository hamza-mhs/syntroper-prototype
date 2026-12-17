export const keyOf = (s) => `${s.kind}:${s.id}`;
export function computeStates(g, selected, hovered) {
    const connected = new Set(), visibleImplicit = new Set();
    if (selected) {
        if (selected.kind === 'node') {
            for (const e of g.edges)
                if (e.from === selected.id || e.to === selected.id) {
                    connected.add('edge:' + e.id);
                    connected.add('node:' + (e.from === selected.id ? e.to : e.from));
                    if (e.implicit)
                        visibleImplicit.add(e.id);
                }
        }
        else {
            const e = g.edges.find(x => x.id === selected.id);
            if (e) {
                connected.add('node:' + e.from);
                connected.add('node:' + e.to);
                if (e.implicit)
                    visibleImplicit.add(e.id);
            }
        }
    }
    const state = new Map();
    const sk = selected ? keyOf(selected) : null, hk = hovered ? keyOf(hovered) : null;
    const all = g.nodes.map(id => 'node:' + id).concat(g.edges.map(e => 'edge:' + e.id));
    for (const k of all) {
        if (k === sk)
            state.set(k, 'selected');
        else if (connected.has(k))
            state.set(k, 'connected');
        else if (sk)
            state.set(k, 'dimmed');
        else if (k === hk)
            state.set(k, 'hover');
        else
            state.set(k, 'rest');
    }
    if (sk && selected.kind === 'edge' && g.edges.find(e => e.id === selected.id)?.implicit)
        visibleImplicit.add(selected.id);
    return { state, hover: hk && hk !== sk ? hk : null, visibleImplicit };
}
