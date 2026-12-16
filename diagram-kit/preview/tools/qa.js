/* Headless QA: builds every sample diagram in Node and runs DK.qa().
   Usage: node tools/qa.js [presetName]
   Text widths use the average-glyph fallback, so numbers differ slightly
   from the browser; the page runs the same checks with real fonts (?qa). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = path.join(__dirname, '..', 'src');
const ctx = { console, module: undefined, performance: { now: () => Date.now() } };
vm.createContext(ctx);
for (const f of fs.readdirSync(src).filter(f => f.endsWith('.js') && !f.startsWith('9')).sort())
  vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8') + '\n;globalThis.DK=DK;', ctx, { filename: f });
const DK = ctx.DK;
const only = process.argv[2];
let bad = 0;
for (const [name, spec] of Object.entries(DK.SAMPLES)) {
  if (only && name !== only) continue;
  const preset = DK.presets[spec.preset || name];
  const t0 = Date.now();
  const W = preset.build(spec);
  const issues = DK.qa(W);
  bad += issues.length;
  const b = DK.worldBounds(W);
  console.log(`${name.padEnd(10)} ${String(W.nodes.length).padStart(3)} nodes ${String(W.edges.length).padStart(3)} edges  ${Math.round(b.w)}×${Math.round(b.h)}  ${Date.now() - t0} ms  ${issues.length ? issues.length + ' issues' : 'clean'}`);
  issues.forEach(i => console.log('   · ' + i));
  if (process.env.DUMP) fs.writeFileSync(`/tmp/dk_${name}.json`, JSON.stringify({ nodes: W.nodes.map(n => ({ id: n.id, x: n.x, y: n.y, w: n.w, h: n.h, title: n.title, sub: n.sub, shape: n.shape, rest: n.rest })), groups: W.groups || [], lanes: W.lanes || [], edges: W.edges.map(e => ({ id: e.id, pts: e.pts, chip: e.chip, label: e.label, style: e.style, implicit: !!e.implicit, noArrow: !!e.noArrow })) }));
}
process.exitCode = bad ? 1 : 0;
