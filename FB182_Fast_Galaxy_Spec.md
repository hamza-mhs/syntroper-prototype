# FB182 · Fast Galaxy · specification and rules

Codona V2 · 16 Dec 2026 · `Codona_V2_Galaxy_Fast.html`

The fast Galaxy looks and behaves the same as the V5 Slim Galaxy in `Codona_V2.html`: same data, colours, hover cards, route arcs, zoom pill, light mode and dots. Only the way it's drawn changed. This file covers what was slow, the rules that fixed it, how the code is laid out, and how it was measured.

---

## 1. Why the old Galaxy was slow

| # | Cause | Where | Cost |
|---|---|---|---|
| 1 | ~7,000 SVG nodes (1,413 hover groups, 271 rotated labels, 360 ticks) | `fb178` render() | Every repaint rasterises all of them |
| 2 | Pan and zoom write the SVG `transform` attribute on `<g id="pan">` | `update()` | The whole SVG repaints on every pointer move |
| 3 | Hover writes `style.opacity` on all 1,413 groups | `show()` | Style recalculation, and each dimmed group is painted as its own transparency layer |
| 4 | The hover card sets `left`/`top` and reads `offsetWidth`/`offsetHeight` on every move | `preview()` | Forced layout on every mouse move |
| 5 | Hit testing goes through the DOM (`closest('g[data]')`) over invisible fat strokes | `target()` | The browser hit-tests thousands of paths |
| 6 | (Explorer only) Health mode rewrote thousands of `stroke`/`fill` attributes; dot loops ran `requestAnimationFrame` forever | `tint()`, `GX_DOTS` | 27 ms per toggle, plus CPU used while idle |

---

## 2. The rules

These apply to any heavy diagram we build (galaxies, org maps, architecture maps), in plain HTML or React.

### Rendering

1. **Draw over ~1,000 shapes on a `<canvas>`, not in the DOM.** One bitmap is one paint, however many shapes it holds.
2. **Batch by style.** Put every shape with the same stroke colour, width and opacity into one `Path2D` and stroke it once. Thousands of shapes become a few dozen draw calls.
3. **Keep the base and the highlight apart.**
   - The base canvas holds everything and is redrawn only when the camera or the theme changes.
   - The overlay canvas holds only what's highlighted: related items, the selection ring and route arcs.
4. **Dim with one CSS opacity, never per item.** Hover sets `opacity: .13` on the base canvas, which only costs a composite. The related items are drawn at full strength on the overlay.
5. **Set text in screen pixels.** Draw labels with the font size × zoom and a pixel-aligned transform, so small text keeps proper letter spacing. Labels scaled as world units come out unevenly spaced.
6. **Size the canvas for the screen's pixel density**, with `devicePixelRatio` capped at 2.

### Interaction

7. **Hit test with maths, not the DOM.** The layout is radial, so:
   - convert the pointer to world space and work out its angle and its distance from the centre;
   - look only in the 1° angle buckets around that angle;
   - test each candidate as a band (arc), a segment (spoke or line) or a dot.
8. **Exact hits first, then the nearest one.** Shapes the pointer is actually inside win, top-most (last drawn) first, like SVG stacking. If there are none, take the nearest shape within 3 screen px. Thin spokes get easier to hit without stealing from their neighbours.
9. **Match SVG hit sizes.** SVG counts the stroke as part of the hit area, so dot hit radius = radius + ½ stroke (1.7 → 2.2) and spoke width = 1.8 + 0.5. That's what got the hits to match the old file.
10. **Work out related items once, at build time.** Each item stores `rel`, the sorted list of every item it connects to, so hover is a lookup, not a search.
11. **One pointer update per frame.** Store the latest `pointermove` and handle it in `requestAnimationFrame`.
12. **The hover card moves with `transform: translate3d()`.** Read its size only when its content changes.

### Camera

13. **Redraw pan in the next frame.** It's cheap because glyph sizes don't change.
14. **While the wheel is turning, scale the last bitmap with CSS** (`transform: translate() scale()` on the wrapper) and **redraw sharp 140 ms after the wheel stops.** Each zoom step changes every label's pixel size, so redrawing on every step would re-rasterise every glyph.
15. **Fall back automatically on slow machines.** If a full base redraw ever takes more than 8 ms, panning uses the CSS-transform-then-sharpen path too.
16. **Nothing runs while idle.** No permanent `requestAnimationFrame` loops. A frame is only scheduled when something changed.

### Compatibility

17. **Keep the ids and classes other layers depend on:** `#fb178g`, `#fb178svg`, `#fb178tip`, `body.fb178-on`. The pages layer still hides the Galaxy through them.
18. **The empty `#fb178svg` sits on top.** It receives the pointer and carries the camera in `svg.__zoom`, which keeps the FB164 infinite dots in step with the diagram.
19. **Keep an SVG export.** `FB182.exportSVG()` rebuilds the V5-style markup from the same primitives, for Figma import, which can't read a canvas.

### React (if this moves into the app)

20. **Use React for the panels, search and hover card only.** Draw the diagram in plain code that holds the canvas through a `useRef`, with no React state or component per node. 1,413 components would be slower than the old SVG.
21. **Reach for WebGL (PixiJS, regl, deck.gl) only past ~50,000 elements** or for continuous animation. At this size a plain canvas is enough and much simpler.

---

## 3. How the code is laid out

`source/build_fb182.py` writes `source/fb182_galaxy_fast.patch.html` and `Codona_V2_Galaxy_Fast.html`.

- It **reads** `Codona_V2.html` and `source/fb178_galaxy.patch.html`.
- It **cuts, not copies,** two parts of the FB178 code by markers: the data plus palettes (`/* ===== data` up to `/* ===== drawing`) and the hover-card text (`function status(` up to `function preview(`). So the content still comes from one place.
- It **swaps** the FB178 block in V2 for FB182 and writes the variation file. `Codona_V2.html` is not changed.
- It **stops with an error** if V2 doesn't contain the current FB178 patch word for word. In that case, rerun `build_v2.py` first.

### Inside the patch

| Part | What it does |
|---|---|
| `build()` | Turns V5's shapes into primitives (`arc` / `line` / `dot` / `text`). Each item gets `prims` (what to draw), `hits` (hit shapes) and `rel` (related items). Fills the 360 angle buckets. |
| `batch()` | Groups the primitives into `Path2D` batches by stroke, plus fill batches for dots and a text list. Keeps the static rings and ticks as a separate batch for the overlay. |
| `drawBase()` | Clears the canvas, sets the camera transform, strokes the batches, fills the dots, draws the labels in screen pixels. |
| `drawOver()` | Dims the base canvas through a class, then draws the statics, related items, the hovered label in white (black in light mode), the selection ring and route arcs. |
| `hit(x,y)` | Polar hit test (rules 7–9). |
| `frame()` | The one place drawing happens. Either redraws, or scales the last bitmap with CSS and schedules a sharp redraw. |
| `area()`, `zoom()`, `fit()` | FB178's camera: centred to the right of the sidebar, zoom from 0.6× to 10×, hooked to the V2 zoom pill. |
| `sync()`, `watch()` | Shows and hides with `#gxC` like FB178. Rebuilds when the theme changes. |
| `window.FB182` | Debug tools: `items`, `hit()`, `show()`, `stats`, `cam()`, `exportSVG()`, `redraw()`. |

---

## 4. Results

Measured in headless Chromium with software rendering, at 1600 × 1000, on the same 46 hover points, a 40-step drag and 20 wheel steps. The time is from the input event to the next painted frame.

| | Codona V2 (SVG) | Fast (canvas) |
|---|---|---|
| Galaxy DOM nodes | 6,956 | 4 |
| Hover · median / p90 / max | 18.2 / 24.2 / 59.9 ms | 4.3 / 5.0 / 8.2 ms |
| Pan · median / p90 / max | 12.1 / 13.5 / 146 ms | 7.2 / 9.7 / 18.8 ms |
| Wheel · median / p90 / max | 20.0 / 22.6 / 79.9 ms | 3.3 / 4.0 / 6.3 ms |
| Full base redraw | — | ~1.3–1.6 ms |
| Same item under the pointer as the old file | — | 200 of 202 points |

On a real graphics card both versions will be faster, and the gap should stay.

Seen in screenshots: the default view, a hover card with its route arc, zoom at 383%, and light mode with hover. Not seen: a real GPU, a HiDPI screen, and the pages layer over the Galaxy.

---

## 5. Known gaps

- **First-sync build-in** (`fb163_es`, empty-state files) reveals the Galaxy layer by layer by putting `.es-hid` on `#fb178map > g[data-l]`. There are no SVG groups in FB182. To port it, add a `layers` visibility set and an alpha per layer in `drawBase()`.
- **Accessibility:** canvas text can't be found with find-in-page or read by screen readers. The fix is a hidden list of item names, or wiring up the search.
- **Soft image while zooming:** the bitmap is scaled for up to 140 ms before it sharpens. That's on purpose.

---

## 6. Files in this zip

| File | What it is |
|---|---|
| `Codona_V2_Galaxy_Fast.html` | The full Codona V2 with the fast Galaxy. Open it in a browser. |
| `Codona_V2.html` | The original slow version, for side-by-side comparison |
| `source/build_fb182.py` | Build script. Run it from `source/` |
| `source/fb182_galaxy_fast.patch.html` | The generated patch (CSS + JS) |
| `bench/bench.py` | Hover, pan and wheel timing, old vs new (Playwright) |
| `bench/vis.py` | Hover-match check plus hover, zoom and light screenshots |
| `bench/shot.py` | Default-view screenshots plus console errors |
| `screenshots/` | Old vs new default view, hover, zoom, light |

To run the benchmarks: `pip install playwright && python -m playwright install chromium`, then set `ROOT` at the top of each script to the folder holding the HTML files.
