// Writes a single-file demo (bundle inlined) for people without a dev server:
//   node scripts/demo.mjs ../../Syntroper_AWS_Diagram_Package.html
import fs from 'node:fs';
const out = process.argv[2] || 'examples/out/demo.html';
const page = fs.readFileSync(new URL('../examples/vanilla.html', import.meta.url), 'utf8');
const bundle = fs.readFileSync(new URL('../dist/diagram-kit.iife.js', import.meta.url), 'utf8');
fs.writeFileSync(out, page.replace('<script src="../dist/diagram-kit.iife.js"></script>', () => `<script>\n${bundle}\n</script>`));
console.log('demo →', out, Math.round(fs.statSync(out).size / 1024), 'KB');
