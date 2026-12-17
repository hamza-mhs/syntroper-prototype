import { AWS_ICONS } from './icons-data.js';
import { GLYPHS } from './glyphs.js';
const ID = /^[A-Za-z][\w-]*$/;
const KINDS = new Set(['cloud', 'region', 'vpc', 'az', 'private-subnet', 'public-subnet', 'group']);
const SIDES = new Set(['top', 'right', 'bottom', 'left']);
export function validateAwsSpec(spec) {
    const err = [];
    if (!spec || typeof spec !== 'object')
        return ['spec: expected an object'];
    if (!spec.id)
        err.push('id: required (used to prefix SVG ids)');
    if (!spec.title)
        err.push('title: required');
    if (!Array.isArray(spec.nodes) || !spec.nodes.length)
        err.push('nodes: needs at least one node');
    if (!Array.isArray(spec.edges))
        err.push('edges: required (can be empty [])');
    const ids = new Set();
    (spec.nodes || []).forEach((n, i) => {
        const at = `nodes[${i}]${n && n.id ? ` (${n.id})` : ''}`;
        if (!n.id || !ID.test(n.id))
            err.push(`${at}.id: must start with a letter and use only letters, digits, "-" or "_"`);
        else if (ids.has(n.id))
            err.push(`${at}.id: duplicate id "${n.id}"`);
        ids.add(n.id);
        if (!n.title)
            err.push(`${at}.title: required`);
        if (n.icon && !AWS_ICONS[n.icon])
            err.push(`${at}.icon: unknown AWS icon "${n.icon}". Use a key from AWS_ICON_NAMES, e.g. "lambda", "api-gateway", "simple-queue-service"`);
        if (!n.icon && n.glyph && !(n.glyph in GLYPHS))
            err.push(`${at}.glyph: unknown glyph "${n.glyph}". Use one of: ${Object.keys(GLYPHS).join(', ')}`);
        if (!n.icon && !n.glyph)
            err.push(`${at}: set "icon" (AWS service) or "glyph" (resource / outside system)`);
        for (const k of ['alignTo', 'crossTo']) {
            const r = n.placement?.[k];
            if (r && !(spec.nodes || []).some(m => m.id === r))
                err.push(`${at}.placement.${k}: no node "${r}"`);
        }
    });
    // layout: every node exactly once (children or dock)
    const seen = new Map();
    const walk = (b, path) => {
        if (typeof b === 'string') {
            if (!ids.has(b))
                err.push(`${path}: no node "${b}"`);
            seen.set(b, (seen.get(b) || 0) + 1);
            return;
        }
        if (!b || (b.type !== 'container' && b.type !== 'stack')) {
            err.push(`${path}.type: "container" or "stack"`);
            return;
        }
        if (b.direction !== 'row' && b.direction !== 'column')
            err.push(`${path}.direction: "row" or "column"`);
        if (b.type === 'container') {
            if (!KINDS.has(b.kind))
                err.push(`${path}.kind: one of ${[...KINDS].join(', ')}`);
            if (!b.id)
                err.push(`${path}.id: required on containers`);
            if (!b.label)
                err.push(`${path}.label: required on containers`);
            (b.dock || []).forEach((d, i) => {
                if (!ids.has(d.node))
                    err.push(`${path}.dock[${i}].node: no node "${d.node}"`);
                if (!SIDES.has(d.side))
                    err.push(`${path}.dock[${i}].side: top, right, bottom or left`);
                const at = Array.isArray(d.at) ? d.at : d.at ? [d.at] : [];
                for (const a of at)
                    if (!ids.has(a))
                        err.push(`${path}.dock[${i}].at: no node "${a}"`);
                seen.set(d.node, (seen.get(d.node) || 0) + 1);
            });
        }
        if (!Array.isArray(b.children)) {
            err.push(`${path}.children: required`);
            return;
        }
        b.children.forEach((c, i) => walk(c, `${path}.children[${i}]`));
    };
    if (spec.layout)
        walk(spec.layout, 'layout');
    else
        err.push('layout: required');
    for (const id of ids) {
        const c = seen.get(id) || 0;
        if (c === 0)
            err.push(`layout: node "${id}" is not placed. Add it to a container's children (or dock)`);
        if (c > 1)
            err.push(`layout: node "${id}" is placed ${c} times. Each node goes in exactly one place`);
    }
    const eids = new Set();
    (spec.edges || []).forEach((e, i) => {
        const at = `edges[${i}]`, id = e.id || `${e.from}>${e.to}`;
        if (!ids.has(e.from))
            err.push(`${at}.from: no node "${e.from}"`);
        if (!ids.has(e.to))
            err.push(`${at}.to: no node "${e.to}"`);
        if (e.from === e.to)
            err.push(`${at}: a line needs two different nodes`);
        if (eids.has(id))
            err.push(`${at}.id: duplicate edge id "${id}". Give one of them an explicit "id"`);
        eids.add(id);
        for (const k of ['fromSide', 'toSide'])
            if (e[k] && !SIDES.has(e[k]))
                err.push(`${at}.${k}: top, right, bottom or left`);
        if (e.style && e.style !== 'solid' && e.style !== 'async')
            err.push(`${at}.style: "solid" or "async"`);
    });
    (spec.tour?.edges || []).forEach((id, i) => { if (!eids.has(id))
        err.push(`tour.edges[${i}]: no edge "${id}"`); });
    return err;
}
