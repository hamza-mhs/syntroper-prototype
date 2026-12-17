// Render the sample to files from Node (a script, a CI job, an API route).
//   node examples/node-render.mjs   →  examples/out/data-pipeline.dark.svg, .light.svg, .json
import fs from 'node:fs';
import { buildAwsDiagram, renderDiagramSvg, dataPipelineSample } from '../dist/index.js';

const world = buildAwsDiagram(dataPipelineSample);          // throws DiagramSpecError if the spec is invalid
if (world.issues.length) console.warn('layout issues:', world.issues);

fs.mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
for (const theme of ['dark', 'light']) {
  fs.writeFileSync(new URL(`./out/data-pipeline.${theme}.svg`, import.meta.url), renderDiagramSvg(world, { theme }));
}
fs.writeFileSync(new URL('./out/data-pipeline.world.json', import.meta.url), JSON.stringify(world, null, 2));
console.log(`ok · ${world.nodes.length} nodes · ${world.edges.length} lines · ${world.bounds.w}×${world.bounds.h}px · issues: ${world.issues.length}`);
