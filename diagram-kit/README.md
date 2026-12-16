# Syntroper Diagram Kit · preview v0.1

Every diagram in one engine. A diagram is **data** (a spec). The kit works out where everything goes, routes every line, and draws it in Codona's colours with Codona's interaction rules. Nobody hand-places a node or writes a path.

This folder is the **preview**: plain JavaScript, built into one HTML page so the team can review the look and the behaviour before the TypeScript package is written. The module boundaries below are the package boundaries.

Open `../Syntroper_Diagram_Kit_Preview.html`. It has four tabs:

| Tab | Diagrams | Preset |
|---|---|---|
| AWS infrastructure | Data Pipeline on AWS, with the official AWS icons | `aws` |
| Use case levels | L1 Context, L2 Containers, L3 Business process (BPMN), L4 Code cards | `context`, `bpmn`, `code` |
| Sequence steps | Sequence (System / Bounded contexts / Code), Flowchart, Swim lane | `sequence`, `flowchart`, `swimlane` |
| Organization | Teams tree, a team opens in place | `org` |

## Pipeline

```
spec ──► preset.build(spec) ──► World ──► DK.render(World) ──► SVG
            │ layout                │
            │ DK.route              └──► DK.Diagram: camera + DK.states + detail card
            ▼
       positions + paths
```

A **World** is plain data (`nodes`, `edges`, `groups`, `lanes`), with no DOM, so the same build runs in the browser, in Node (tests, export) and later in the TypeScript package.

## Modules (`preview/src`)

| File | What it does | The maths |
|---|---|---|
| `00_core.js` | grid, text measuring, rectangles, `DK.pack1D`, layer colours | `pack1D`: order-preserving placement with minimum gaps, minimising Σ w·(p−want)². Solved exactly by pool-adjacent-violators |
| `10_layout.js` | `DK.layered`, `DK.flex`, `DK.tidyTree`, `DK.grid` | layered: longest-path ranks, barycentre ordering, `pack1D` offsets. flex: nested rows/columns sized from their content, with `alignTo`/`crossTo`/`dock` resolved over 3 passes |
| `20_route.js` | `DK.route`, `DK.bus`, `DK.placeLabels`, `DK.pathD`, `DK.qa` | A* over a sparse orthogonal grid (node margins, channel centres, parallel tracks). Cost = length + bends + crossings + overlap + running along group borders. Then port sliding removes jogs. The bus gives fan-out and fan-in tree connectors. |
| `30_render.js` | World → SVG markup, icons, card frame, groups, lanes | paint order puts solid lines over dashed ones on shared trunks |
| `40_interact.js` | `DK.states` (pure), `DK.Diagram` (pan, zoom at pointer, fit, keyboard) | one function decides every element's state |
| `50_aws.js` … `56_org.js` | one preset per diagram type + its sample spec | see each file's header |
| `page.css` | Black Graphite tokens (dark + light) and **one rule set per state** | |
| `90_app.js`, `95_tabs.js` | the preview page only | |

## Interaction (same in every diagram)

These rules come from `Syntroper_Interaction_Rules.html`, which takes them from the context diagram. Each element is in exactly one state: **Selected › Connected › Hover › Dimmed › Rest**.

- **Hover:** only the element under the pointer changes. Cards get a dashed border, lines get a thick dashed line. Neighbours don't change.
- **Click:** the element is selected (solid border and a 2px ring, or a thick solid line). Its connections turn `--rel`, and everything else dims to 14%. Cards stay opaque.
- **Never change state:** lanes, AWS groups, lifelines, fragments, org connectors, legends and the zoom bar.
- **Clearing:** Esc, clicking empty canvas, or clicking the selection again. Focus looks like hover, and Enter selects.
- **Colour:** selection is white in dark mode and charcoal in light mode, not purple. Layer colours (channel blue, use case violet, API teal, context pink, integration point orange, integration grey) appear only on kind icons and dots, never on borders or lines.
- **No animated lines.** Dotted and dashed lines are static and carry meaning: event, reply, message flow, suggested, unresolved.

## Checks

```
cd preview
node tools/qa.js                      # builds every sample: overlaps, lines through nodes, labels on nodes/labels, lines on top of lines
node tools/smoke.js ../../Syntroper_Diagram_Kit_Preview.html   # runs the real page in a tiny DOM, clicks every tab/level/view
node tools/snap.js aws '{"sel":"n:ina"}' /tmp/a.svg && python3 tools/snap.py /tmp/a.svg out.png [light]   # static picture with a state
python3 tools/build_preview.py        # rebuilds the page
python3 -I tools/build_icons.py <AWS icon folder> ../assets/aws_icons.json
```

The page runs the same `DK.qa` live. The badge in the top bar shows "Layout checks pass" or lists what failed.

## AWS icons

`assets/aws_icons.json` contains all 307 service icons from the official set, keyed by file name (`lambda`, `api-gateway`, `simple-queue-service`…). Each one is the white glyph on that category's flat AWS colour. The upload has no **group** icons (Region, VPC, subnet) and no **resource** icons (NAT gateway, internet gateway, VPC endpoint), so those are drawn in AWS style for now. Add the `Architecture-Group-Icons` and `Resource-Icons` folders from the same AWS download and rerun `build_icons.py`.

## Next: the TypeScript package

1. `@syntroper/diagram-kit` with the same modules, typed (`Spec`, `World`, `Node`, `Edge`, `Preset<TSpec>`), ESM plus one IIFE bundle, and no runtime dependencies.
2. A JSON Schema for each preset's spec, generated from the types.
3. A CLI: `diagram-kit render spec.json --out file.svg`.
4. Golden SVG tests from the samples here, plus `qa` in CI.
5. Stable layout: pins and remembered order, so adding a node doesn't reshuffle the picture.
