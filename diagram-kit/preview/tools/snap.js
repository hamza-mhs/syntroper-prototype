/* Static snapshot of one diagram, with states, for visual checks without a browser.
   node tools/snap.js <sample> '<json opts>' out.svg
   opts: { sel:"n:id"|"e:id", hov:"n:id", level, open:{id:true}, view, showImp, crop:[x,y,w,h], scale }
   Then tools/snap.py inlines the theme CSS and rasterises it. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = path.join(__dirname, '..', 'src');
const ctx = { console, module: undefined, performance: { now: () => Date.now() } };
vm.createContext(ctx);
for (const f of fs.readdirSync(src).filter(f => f.endsWith('.js') && !f.startsWith('9')).sort())
  vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8') + '\n;globalThis.DK=DK;', ctx, { filename: f });
const DK = ctx.DK;
DK.AWS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'aws_icons.json'), 'utf8'));
const [name, optStr, out] = process.argv.slice(2);
const o = JSON.parse(optStr || '{}');
const spec = Object.assign({}, DK.SAMPLES[name], o.level ? { level: o.level } : {}, o.open !== undefined ? { open: o.open } : {});
const preset = DK.presets[spec.preset || name];
const W = preset.build(spec);
const sp = s => { if (!s) return null; const [k, ...r] = s.split(':'); return { k, id: r.join(':') }; };
const st = DK.states(W, sp(o.sel), sp(o.hov), { showImp: o.showImp });
let svg = DK.render(W, preset);
// apply state classes
svg = svg.replace(/<g class="([^"]*)" data-id="([^"]*)" data-k="([ne])"/g, (m, cls, id, k) => {
  const id2 = id.replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  return `<g class="${cls} ${st.get(k + ':' + id2) || ''}" data-id="${id}" data-k="${k}"`;
});
const b = o.crop ? { x: o.crop[0], y: o.crop[1], w: o.crop[2], h: o.crop[3] } : DK.worldBounds(W, 40);
const sc = o.scale || 1;
const doc = `<svg xmlns="http://www.w3.org/2000/svg" class="dk-svg" width="${Math.round(b.w * sc)}" height="${Math.round(b.h * sc)}" viewBox="${b.x} ${b.y} ${b.w} ${b.h}"><g class="dk-world">${svg}</g></svg>`;
fs.writeFileSync(out, doc);
console.log('snap', name, JSON.stringify(o), '→', out, Math.round(b.w), 'x', Math.round(b.h), 'issues:', DK.qa(W).length);
