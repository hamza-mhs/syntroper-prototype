// node --test test/   (after npm run build)
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAwsDiagram, renderAwsDiagram, renderDiagramSvg, validateAwsSpec, dataPipelineSample, DiagramSpecError, AWS_ICON_NAMES, describeSelection, computeStates } from '../dist/index.js';

test('sample builds with zero layout issues', () => {
  const w = buildAwsDiagram(dataPipelineSample);
  assert.deepEqual(w.issues, []);
  assert.equal(w.nodes.length, 18);
  assert.equal(w.edges.length, 24);
  for (const e of w.edges) for (let i = 1; i < e.points.length; i++) {
    const [a, b] = [e.points[i - 1], e.points[i]];
    assert.ok(a[0] === b[0] || a[1] === b[1], `diagonal segment in ${e.id}`);
  }
});

test('build is deterministic (same input → same geometry)', () => {
  assert.equal(JSON.stringify(buildAwsDiagram(dataPipelineSample)), JSON.stringify(buildAwsDiagram(structuredClone(dataPipelineSample))));
});

test('everything sits on the 8 px grid', () => {
  const w = buildAwsDiagram(dataPipelineSample);
  for (const n of w.nodes) for (const k of ['x', 'y', 'w', 'h']) assert.equal(n[k] % 8, 0, `${n.id}.${k}=${n[k]}`);
  for (const g of w.groups) for (const k of ['x', 'y', 'w', 'h']) assert.equal(g[k] % 8, 0, `${g.id}.${k}`);
});

test('both Availability Zones line up exactly', () => {
  const w = buildAwsDiagram(dataPipelineSample), N = Object.fromEntries(w.nodes.map(n => [n.id, n]));
  for (const [a, b] of [['ina', 'inb'], ['dpa', 'dpb'], ['nata', 'natb']]) assert.equal(N[a].x, N[b].x);
});

test('render returns self-contained SVG', () => {
  const svg = renderAwsDiagram(dataPipelineSample, { theme: 'light' });
  assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" class="sdk-diagram" data-theme="light"/);
  assert.match(svg, /<style>/);
  assert.equal((svg.match(/class="sdk-node"/g) || []).length, 18);
  assert.equal((svg.match(/class="sdk-edge"/g) || []).length, 24);
  assert.ok(!/var\(--/.test(svg), 'no CSS variables (portable to <img>, PDF, Figma)');
  assert.ok(!renderDiagramSvg(buildAwsDiagram(dataPipelineSample), { embedStyles: false }).includes('<style>'));
});

test('validation explains what to fix', () => {
  const bad = { id: 'x', title: 'T', nodes: [{ id: 'a', title: 'A', icon: 'lamda' }, { id: 'b', title: 'B', glyph: 'nat' }],
    layout: { type: 'stack', direction: 'row', children: ['a'] }, edges: [{ from: 'a', to: 'zzz' }] };
  const p = validateAwsSpec(bad);
  assert.ok(p.some(m => m.includes('unknown AWS icon "lamda"')));
  assert.ok(p.some(m => m.includes('node "b" is not placed')));
  assert.ok(p.some(m => m.includes('edges[0].to: no node "zzz"')));
  assert.throws(() => buildAwsDiagram(bad), DiagramSpecError);
  assert.deepEqual(validateAwsSpec(dataPipelineSample), []);
});

test('icon registry has the official service icons', () => {
  assert.ok(AWS_ICON_NAMES.length >= 300);
  for (const k of ['lambda', 'api-gateway', 'simple-storage-service', 'simple-queue-service', 'cloudwatch', 'cloudfront']) assert.ok(AWS_ICON_NAMES.includes(k), k);
});

test('states follow the interaction rules', () => {
  const g = { nodes: ['a', 'b', 'c'], edges: [{ id: 'a>b', from: 'a', to: 'b' }, { id: 'b>c', from: 'b', to: 'c', implicit: true }] };
  let s = computeStates(g, null, { kind: 'node', id: 'a' });
  assert.equal(s.state.get('node:a'), 'hover'); assert.equal(s.state.get('node:b'), 'rest');      // hover changes one element
  s = computeStates(g, { kind: 'node', id: 'b' }, null);
  assert.equal(s.state.get('node:b'), 'selected'); assert.equal(s.state.get('node:a'), 'connected');
  assert.equal(s.state.get('edge:a>b'), 'connected'); assert.ok(s.visibleImplicit.has('b>c'));
  s = computeStates(g, { kind: 'edge', id: 'a>b' }, { kind: 'node', id: 'c' });
  assert.equal(s.state.get('node:c'), 'dimmed'); assert.equal(s.hover, 'node:c');               // hovering a dimmed card
});

test('describeSelection gives a detail panel its data', () => {
  const w = buildAwsDiagram(dataPipelineSample);
  const d = describeSelection(w, { kind: 'node', id: 'sqs' });
  assert.equal(d.title, 'shipments'); assert.ok(d.facts.length > 0);
  assert.ok(d.connections.some(c => c.otherId === 'dlq' && c.direction === 'out'));
});

test('custom measureText is used', () => {
  const wide = buildAwsDiagram(dataPipelineSample, { measureText: (t, s) => t.length * s });
  const normal = buildAwsDiagram(dataPipelineSample);
  assert.ok(wide.nodes.find(n => n.id === 'dpa').w > normal.nodes.find(n => n.id === 'dpa').w);
});
