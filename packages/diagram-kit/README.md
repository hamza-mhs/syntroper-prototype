# @syntroper/diagram-kit

Syntroper's diagrams, as code. You describe a diagram as plain JSON. The kit lays it out, routes every line, and draws it as SVG, with Codona's colours and interaction rules. Nobody hand-places a box or draws a line.

**v0.1 ships the AWS infrastructure diagram.** Context, Containers, Sequence, BPMN, Code cards, Organisation, Flowchart and Swim lane come next, ported from `Codona_V2.html` with their current styling.

- **Framework-free.** The core is pure TypeScript with no dependencies and no DOM access. It runs in Node, Next.js Server Components, API routes, edge runtimes, Vite, plain `<script>` pages, or a CLI.
- **Server-first.** Lay out and render on the server, send finished SVG, and the browser does no layout work. The markup is identical on server and client, so hydration is clean.
- **Interactive when you want it.** `attachDiagram()` adds pan, zoom, hover and selection (about 20 KB unminified, no icons). There is also a React adapter that doesn't depend on React.
- **Portable output.** The SVG embeds its stylesheet and uses no CSS variables, so it looks right in `<img>`, downloads, PDFs and Figma.

```
spec (JSON) ──buildAwsDiagram──► world (geometry) ──renderDiagramSvg──► SVG string ──attachDiagram──► interactive
            └──────────────── renderAwsDiagram (both steps) ───────────────┘
```

## Install

It's a local package in this repo for now (`packages/diagram-kit`). From an app in the same monorepo:

```bash
npm install ../path/to/packages/diagram-kit     # or a workspace: "@syntroper/diagram-kit": "workspace:*"
cd packages/diagram-kit && npm run build          # needs TypeScript (tsc) for the build only
```

Entry points:

| Import | Use it for | Contains icons/layout? |
|---|---|---|
| `@syntroper/diagram-kit` | building and rendering (server or client) | yes (≈ 950 KB, server-side is fine) |
| `@syntroper/diagram-kit/client` | `attachDiagram`, `computeStates`, `describeSelection` in the browser | no (small) |
| `@syntroper/diagram-kit/react` | `createDiagramComponent(React)` | no |
| `@syntroper/diagram-kit/styles.css` | the stylesheet, if you render with `embedStyles: false` | – |
| `@syntroper/diagram-kit/browser` | `<script>` build → `window.SyntroperDiagramKit` | yes |
| `@syntroper/diagram-kit/schema.json` | JSON Schema of the spec | – |

## Quick start

### Next.js (App Router)

```tsx
// app/infrastructure/page.tsx: Server Component
import { renderAwsDiagram } from '@syntroper/diagram-kit';
import { AwsDiagramClient } from './AwsDiagramClient';

export default async function Page() {
  const spec = await getSpecFromYourBackend();     // AwsDiagramSpec
  const svg = renderAwsDiagram(spec, { theme: 'dark' });
  return <AwsDiagramClient svg={svg} />;
}
```

```tsx
// app/infrastructure/AwsDiagramClient.tsx
'use client';
import * as React from 'react';
import { createDiagramComponent } from '@syntroper/diagram-kit/react';
const Diagram = createDiagramComponent(React);

export function AwsDiagramClient({ svg }: { svg: string }) {
  const [sel, setSel] = React.useState(null);
  return <Diagram svg={svg} selection={sel} onSelect={setSel} style={{ height: '100vh' }} />;
}
```

Full version with a detail panel and toolbar: `examples/nextjs-app-router/`. An SVG endpoint (`GET /api/diagram`) for `<img>` and downloads is there too.

### Any framework / plain HTML

```js
import { renderAwsDiagram, attachDiagram } from '@syntroper/diagram-kit';

el.innerHTML = renderAwsDiagram(spec);            // el needs a size, e.g. height: 600px
const diagram = attachDiagram(el, { onSelect: sel => console.log(sel) });
diagram.fit();  diagram.zoomBy(1.25);  diagram.select({ kind: 'node', id: 'sqs' });
diagram.setTheme('light');  diagram.setShowImplicit(true);  diagram.destroy();
```

Vue, Svelte and Angular use the same two calls: set the HTML, then call `attachDiagram` on mount and `destroy` on unmount. `examples/vanilla.html` is a complete page (toolbar, tour, detail card).

### Node / CLI / CI

```js
import { buildAwsDiagram, renderDiagramSvg } from '@syntroper/diagram-kit';
const world = buildAwsDiagram(spec);              // throws DiagramSpecError with .problems if invalid
fs.writeFileSync('diagram.svg', renderDiagramSvg(world, { theme: 'light' }));
```

## The spec in one page

```ts
const spec: AwsDiagramSpec = {
  id: 'data-pipeline',
  title: 'Data Pipeline on AWS',
  nodes: [
    { id: 'apigw', icon: 'api-gateway', title: 'orders-api', subtitle: 'API Gateway · REST' },
    { id: 'fn',    icon: 'lambda',      title: 'ingest-orders', subtitle: 'Lambda · Node.js 20',
      details: { where: 'Private subnet · eu-west-1a', facts: ['512 MB'], source: 'infra/lambda.tf:14' } },
    { id: 'nat',   glyph: 'nat',        title: 'nat-a', subtitle: 'NAT gateway' },
  ],
  layout: {                                         // where things live: a tree of boxes
    type: 'container', kind: 'region', id: 'r', label: 'Region', sublabel: 'eu-west-1',
    direction: 'row', gap: 72, children: [
      'apigw',
      { type: 'container', kind: 'vpc', id: 'v', label: 'VPC', direction: 'row', children: ['fn', 'nat'] },
    ],
  },
  edges: [
    { from: 'apigw', to: 'fn', label: 'invoke' },
    { from: 'fn', to: 'nat', label: 'HTTPS' },
  ],
};
```

| Field | Meaning |
|---|---|
| `nodes[].icon` | Official AWS service icon key. All 307 are in `AWS_ICON_NAMES` (`lambda`, `api-gateway`, `simple-storage-service`, `simple-queue-service`, `cloudwatch`, `cloudfront`, `key-management-service`, `privatelink`…) |
| `nodes[].glyph` | For things without a service icon: `nat`, `igw`, `endpoint`, `browser`, `globe`, `person`, `server`, `db`, `key`, `shield`, `bolt` |
| `nodes[].external` | Outside AWS (neutral tile) |
| `nodes[].compact` | Small card for border items (endpoints, gateways) |
| `nodes[].change` | Orange dot plus tooltip ("Changed in v12…") |
| `nodes[].placement` | `alignTo` (line up with another node along the row), `crossTo` (level with another node across), `gapBefore` |
| `layout` | `container` (AWS group: `cloud`, `region`, `vpc`, `az`, `private-subnet`, `public-subnet`, `group`) or `stack` (invisible row/column). Leaves are node ids. |
| `container.dock` | Nodes on the border: `{ node: 'igw', side: 'right' }`, `{ node: 'vpce', side: 'top', at: ['a', 'b'] }` |
| `edges[].style` | `solid` (call) or `async` (event, queue, log: dotted) |
| `edges[].implicit` | Hidden until an end is selected (logs, keys) |
| `edges[].bundle` | Same key + same end gives a shared port and trunk (fan-out / fan-in) |
| `edges[].fromSide/toSide` | Force `top`, `right`, `bottom` or `left` |
| `tour` | Edge ids in order, with captions, for a "follow the request" walkthrough |

Full types with comments: `src/types.ts`. JSON Schema: `schema/aws-diagram.schema.json`. Reference spec that uses every feature: `src/aws/sample.ts` (`dataPipelineSample`).

## How the layout works

1. **Size.** Each card is as wide as its text plus icon and padding, at least 168 px, rounded up to the 8 px grid.
2. **Boxes.** `layoutFlex` sizes every container from its children (padding, plus a 40 px label band). `alignTo`, `crossTo` and `dock` need other nodes' positions, so the layout runs 3 passes, each using the previous one. Docks on one border are spread with an exact 1-D solver (pool-adjacent-violators, `pack1D`).
3. **Lines.** `routeEdges` does an A* search on a sparse orthogonal grid: node margins, channel centres and parallel tracks 8 px apart. The cost is length + 40 per bend + 28 per crossing + a heavy penalty for overlapping another line + a penalty for running along a container border. Container labels are obstacles. Bundled lines share trunks. When it removes a final jog, a port slides under its line. Implicit lines are routed last, so showing them never moves anything.
4. **Labels.** Each chip goes where it covers no card, no other chip and the fewest lines.
5. **Check.** `world.issues` lists overlaps, lines through cards, labels on cards or on each other, and lines on top of lines. It's empty for a clean diagram, so show it in dev tools or fail CI on it.

All of this is deterministic: the same spec always gives the same picture.

## Interaction rules (built in)

There are five states, and the stronger one wins: **Selected › Connected › Hover › Dimmed › Rest**.

- **Hover:** only the element under the pointer changes (dashed border, or a thick dashed line).
- **Click:** the element is selected (solid border and a 2 px ring, or a thick solid line). Its lines and neighbours become connected, and everything else dims to 14%.
- **Clearing:** click again, click empty canvas, or press Esc. Tab focuses cards and Enter selects.
- **Never change state:** containers.
- **Animation:** none. Dotted lines mean async and never move.

The markup carries the state as attributes: `data-state="rest|hover|connected|selected|dimmed"`, `data-hover`, `data-visible`, `data-theme`, `data-show-implicit`. You can restyle with your own CSS if needed. `computeStates(graph, selection, hover)` is the pure function behind it.

## Text width

Layout needs text widths, and on a server there is no font engine. The kit ships Inter-like glyph metrics, so server and browser compute identical layouts. Widths round up to the 8 px grid, which absorbs the small differences. Load **Inter** on the page for the intended look. If you use another font, pass the same `measureText(text, size, weight)` on the server and the client.

## Develop

```bash
npm run build       # tsc → dist/, then dist/styles.css and dist/diagram-kit.iife.js
npm test            # 15 tests: layout checks, determinism, 8 px grid, validation, states, attachDiagram, the vanilla example
npm run example:svg # writes examples/out/*.svg and the world JSON
node scripts/demo.mjs out.html    # single-file demo with the bundle inlined
python3 -I scripts/build_icons.py <AWS icon folder> assets.json   # refresh icons (then regenerate src/aws/icons-data.ts)
```

## Known gaps

- AWS **group** icons (Region, VPC, subnet tabs) and **resource** icons (NAT gateway, internet gateway, VPC endpoint) are drawn glyphs, because the uploaded icon set only had service icons. Add the official `Architecture-Group-Icons` / `Resource-Icons` folders and the drawn ones can be swapped out.
- Layout is fully automatic. Adding one node can move others. Pinned positions are planned.
