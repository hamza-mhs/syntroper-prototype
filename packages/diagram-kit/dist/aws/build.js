import { layoutFlex } from '../core/flex.js';
import { checkRouting, placeLabels, routeEdges } from '../core/route.js';
import { snapUp, union, inflate } from '../core/geometry.js';
import { defaultMeasureText } from '../core/text.js';
import { AWS_GROUP_STYLE } from '../theme.js';
import { validateAwsSpec } from './validate.js';
/** Thrown by buildAwsDiagram when the spec is invalid (strict mode). `.problems` lists every issue. */
export class DiagramSpecError extends Error {
    constructor(problems) { super('Invalid diagram spec:\n- ' + problems.join('\n- ')); this.name = 'DiagramSpecError'; this.problems = problems; }
}
const SIDE = { top: 'T', right: 'R', bottom: 'B', left: 'L' };
/** Height of the label band at the top of every container. */
export const CONTAINER_HEADER = 40;
export function buildAwsDiagram(spec, options = {}) {
    const measure = options.measureText || defaultMeasureText;
    const problems = validateAwsSpec(spec);
    if (problems.length && options.strict !== false)
        throw new DiagramSpecError(problems);
    // 1 · size
    const flexNodes = {};
    for (const n of spec.nodes) {
        const compact = !!n.compact;
        const tw = Math.max(measure(n.title, compact ? 12 : 13, 600), measure(n.subtitle || '', 11, 400));
        const w = snapUp(Math.max(compact ? 120 : 168, tw + (compact ? 52 : 68) + (n.change ? 14 : 0)));
        flexNodes[n.id] = { id: n.id, x: 0, y: 0, w, h: compact ? 40 : 56, alignTo: n.placement?.alignTo, crossTo: n.placement?.crossTo, gapBefore: n.placement?.gapBefore };
    }
    // 2 · layout
    const toFlex = (b) => {
        if (typeof b === 'string')
            return b;
        const isC = b.type === 'container';
        return {
            id: isC ? b.id : undefined, direction: b.direction, gap: b.gap ?? 24,
            padding: b.padding ?? (isC ? [24, 24, 24, 24] : [0, 0, 0, 0]), align: b.align ?? 'center',
            header: isC ? CONTAINER_HEADER : 0, children: b.children.map(toFlex),
            dock: isC ? b.dock : undefined,
            group: isC ? { kind: b.kind, label: b.label, sublabel: b.sublabel } : undefined
        };
    };
    const root = toFlex(spec.layout);
    const rootBox = typeof root === 'string' ? { direction: 'row', gap: 0, padding: [0, 0, 0, 0], align: 'center', header: 0, children: [root] } : root;
    const flex = layoutFlex(rootBox, flexNodes);
    const groups = flex.groups.map(g => ({ id: g.id, kind: g.kind, label: g.label, sublabel: g.sublabel, x: g.x, y: g.y, w: g.w, h: g.h, depth: g.depth, labelWidth: measure(g.label, 12, 600) }))
        .sort((a, b) => a.depth - b.depth);
    // 3 · container labels are obstacles
    const blocks = groups.map(g => {
        const hasIcon = !!AWS_GROUP_STYLE[g.kind]?.icon;
        const tw = measure(g.label, 12, 600) + (g.sublabel ? 8 + measure(g.sublabel, 11, 400) : 0) + (hasIcon ? 38 : 14) + 12;
        return { x: g.x, y: g.y, w: snapUp(tw), h: 32 };
    });
    // 4 · route
    const rNodes = spec.nodes.map(n => ({ id: n.id, x: flexNodes[n.id].x, y: flexNodes[n.id].y, w: flexNodes[n.id].w, h: flexNodes[n.id].h }));
    const rEdges = spec.edges.map(e => ({
        id: e.id || `${e.from}>${e.to}`, from: e.from, to: e.to, label: e.label, implicit: !!e.implicit, priority: e.priority,
        fromSide: e.fromSide ? SIDE[e.fromSide] : undefined, toSide: e.toSide ? SIDE[e.toSide] : undefined, bundle: e.bundle
    }));
    routeEdges(rNodes, rEdges, groups, blocks);
    // 5 · labels
    placeLabels(rNodes, rEdges, blocks, { measure: t => measure(t, 11, 500), height: 20, padX: 8, gap: 4 });
    // 6 · world
    const nodes = spec.nodes.map(n => {
        const f = flexNodes[n.id];
        return { id: n.id, title: n.title, subtitle: n.subtitle, x: f.x, y: f.y, w: f.w, h: f.h, docked: f.docked,
            details: n.details, data: { icon: n.icon, glyph: n.glyph, tone: n.tone, external: !!n.external, compact: !!n.compact, change: n.change } };
    });
    const byId = Object.fromEntries(spec.edges.map(e => [e.id || `${e.from}>${e.to}`, e]));
    const edges = rEdges.map(r => ({
        id: r.id, from: r.from, to: r.to, label: r.label, style: byId[r.id].style || 'solid', implicit: !!r.implicit,
        points: r.points, chip: r.chip, details: byId[r.id].details
    }));
    const pts = [];
    for (const e of edges)
        for (const [x, y] of e.points)
            pts.push({ x, y, w: 0, h: 0 });
    const bounds = union([...nodes, ...groups, ...pts, ...edges.filter(e => e.chip).map(e => e.chip)]);
    const issues = problems.concat(checkRouting(rNodes, rEdges));
    return { preset: 'aws', id: spec.id, title: spec.title, subtitle: spec.subtitle, nodes, edges, groups, blocks, bounds, tour: spec.tour, issues };
}
/** Bounds plus padding, rounded out to whole pixels. */
export const paddedBounds = (w, pad) => {
    const b = inflate(w.bounds, pad);
    return { x: Math.floor(b.x), y: Math.floor(b.y), w: Math.ceil(b.w), h: Math.ceil(b.h) };
};
