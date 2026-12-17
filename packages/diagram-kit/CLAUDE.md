# Guide for AI assistants working with @syntroper/diagram-kit

Read this before generating a diagram spec or changing the package. The README is for people. This file is the short, strict version.

## What it is

A pure function pipeline:

`AwsDiagramSpec` → `buildAwsDiagram` (layout + routing) → `DiagramWorld` → `renderDiagramSvg` → SVG string.

`attachDiagram(element)` adds interaction in a browser. Everything except `attachDiagram` and the React adapter is pure and runs on a server.

## Your usual task: write a spec

1. **Nodes:** one per resource you want drawn. `id` is short and stable (`apigw`, `ingest-a`). `title` is the resource name, and `subtitle` is `"<Service> · <type/runtime>"`.
   - AWS service → `icon`: a key in `AWS_ICON_NAMES`. The key is the file name of the official icon, lowercased: `lambda`, `api-gateway`, `simple-storage-service`, `simple-queue-service`, `simple-notification-service`, `dynamodb`, `rds`, `aurora`, `elasticache`, `cloudfront`, `route-53`, `elastic-load-balancing`, `cloudwatch`, `key-management-service`, `secrets-manager`, `privatelink`, `step-functions`, `eventbridge`, `ec2`, `elastic-container-service`, `elastic-kubernetes-service`, `fargate`, `cognito`, `waf`. If unsure, check `AWS_ICON_NAMES`. Never invent a key, because validation will reject it.
   - No service icon (NAT gateway, internet gateway, VPC endpoint, a client, a third-party API) → `glyph`: `nat | igw | endpoint | browser | globe | person | server | db | key | shield | bolt`. Add `external: true` for things outside AWS.
   - Border items (gateways, endpoints) → `compact: true`, placed with `dock`, not `children`.
2. **Layout:** a tree that mirrors the real topology. The usual skeleton:
   ```
   stack row [ client, container cloud row [ edge services column, container region column [
       stack row [ regional services… ],
       stack row [ api, container vpc column (dock: igw right, endpoints top) [
           container az row [ container private-subnet row [...], container public-subnet row [...] ], …same for each AZ
       ] ] ] ], external API ]
   ```
   - Every node appears **exactly once**: either in `children` or in a `dock`.
   - Give every AZ the **same structure and order**, so the zones line up.
   - Use `placement.alignTo` to put a regional service above the node or endpoint it is reached through. Use `placement.crossTo` to keep an outside system level with what it talks to.
3. **Edges:** `from` → `to` in the direction of the call or data. Labels are short verbs or protocols: `invoke`, `PutObject`, `HTTPS`, `trigger`.
   - Async (events, queues, logs) → `style: 'async'`.
   - Noise that should only show on demand (logs, KMS, metrics) → `implicit: true`.
   - One node calling several in the same direction → the same `bundle` key on those edges (fan-out). Several calling one → the same `bundle` (fan-in).
   - Only set `fromSide` / `toSide` when the automatic side is wrong (it picks the side facing the other node).
4. **Check:** run `validateAwsSpec(spec)` and fix every message (each one names the field path). Then `buildAwsDiagram(spec).issues` must be `[]`. If it isn't:
   - `label could not find free space` → shorten the label, or increase the `gap` of the row the line crosses.
   - `line through node` / `no clean route` → give the nodes more room (`gap` / `padding`), or set sides.
   - `lines overlap` → the two lines need a shared `bundle` key, or more `gap`.
   - `nodes overlap` → usually a `dock` that lands on a child. Increase the container `padding` on that side (a dock sits half inside, so padding ≥ half the docked card + 24).

Start from `src/aws/sample.ts` (`dataPipelineSample`): it uses every feature correctly.

## Rules (from the product team, don't break them)

- **Don't change the styling.** Colours, sizes, radii, fonts and the five interaction states are fixed by design (`src/theme.ts`, `src/aws/render.ts`). Don't add colours, shadows, gradients or "improvements".
- **No animation of lines or dots.** Ever. Dotted means async. It's static.
- **Inter only, no monospace.** No all-caps labels.
- **No hand-placed coordinates** in specs. If the layout is wrong, change the structure, gaps or placement hints.
- **Selection is white (dark) / charcoal (light), never purple.**

## Using it in an app

- **Server (Next.js RSC, route handlers, Node):** `renderAwsDiagram(spec, { theme })` → put the string in the page.
- **Client:** `attachDiagram(container, { onSelect })` or `createDiagramComponent(React)` from `/react`. Import `/client` in client bundles to skip the layout engine and the icons.
- **Detail panels:** `describeSelection(world, selection)` (or look up `spec.nodes` by id).
- **Several diagrams on one page:** give each spec a different `id`.

## File map

| File | What it does |
|---|---|
| `src/types.ts` | every public type, documented. Start here. |
| `src/aws/build.ts` | spec → world (size, layout, blocks, route, labels, check) |
| `src/aws/render.ts` | world → SVG string |
| `src/aws/validate.ts` | spec checks with fix-it messages |
| `src/aws/sample.ts` | reference spec |
| `src/aws/icons-data.ts` | 307 official AWS service icons (generated, don't edit) |
| `src/aws/glyphs.ts` | drawn glyphs for resources and container tabs |
| `src/core/flex.ts` | nested rows/columns, alignTo, crossTo, dock |
| `src/core/route.ts` | orthogonal A* router, port sliding, labels, layout checks |
| `src/core/states.ts` | the 5 interaction states (pure) |
| `src/interactive.ts` | browser controller: camera, hover, select, keyboard |
| `src/react.ts` | React adapter (React is injected, not imported) |
| `src/theme.ts` | tokens and CSS (literal colours, scoped to `.sdk-diagram[data-theme]`) |

## Commands

`npm run build` · `npm test` (must stay green) · `npm run example:svg` · `node scripts/demo.mjs out.html`
