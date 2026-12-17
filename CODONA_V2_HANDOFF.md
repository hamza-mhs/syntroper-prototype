# Codona V2 — handoff for development · 15 Dec 2026

_Generated 17 Dec 2026 from the prototype (`source/dev/entries.py`). The review guide in `Codona_V2_Dev.html` (Codona V2 tab, section "15 Dec 2026") shows the same 29 items on the design. Numbers follow the guide, where newer days sit on top. The next day's items are in `CODONA_V2_HANDOFF_16_DEC.md`._

## How to read this

- **Open the design:** the `development` branch deploy (Vercel). Pick a tab at the top (Codona V2 or V2 · Empty cards), then click **Review guide** (top right, or the pencil icon in the left rail). The guide slides in from the left and pushes the design right; pink numbers mark every item; click a row or a number to jump to it. Dark / Light switch at the top of the guide.
- **Scope of this day:** the Codona V2 workspace screen (layout, navigation, breadcrumbs, business system card, levels, canvas, chat, colours, controls).
- **Values are the source of truth.** The "How the prototype does it" notes explain the behaviour and name the prototype's classes so you can inspect them; the prototype code is layered patches and is not meant to be copied.
- **Figma:** Syntroper – Product (`YGKYJ8jHUnh406BI9JKMJ8`). Business system card: nodes `25615:710341` (no levels) and `25615:710360` (with levels). Variables: collection Mapped `9701:85093` (Dark `9701:1`, Light `11002:0`), primitives `color/gray`.

## Contents

1. [Shell and layout](#shell-and-layout)
2. [Breadcrumbs](#breadcrumbs)
3. [Business system card](#business-system-card)
4. [Navigation](#navigation)
5. [Canvas](#canvas)
6. [Colour and controls](#colour-and-controls)
7. [Colour tables](#colour-tables)
8. [Motion](#motion)
9. [Data model note](#data-model-note)

## Shell and layout

### 39. The organization is the business system

**Where:** Left rail (business system logos) and the profile menu

**Before:** An organization held several business systems. The rail showed the org, and a separate business system picker sat in the top navigation bar.

**Now:** One organization = one business system. They are the same object in the data and in the UI. The left rail lists business systems (Square, Zapier, Linear, Notion, Vercel) with their real logos; picking one switches the whole workspace. The profile menu no longer lists organizations.

**Design values**

- Rail width 68px, background = frame colour (dark #131417, light #FFFFFF)
- Each system = 40px logo tile, radius 10px; the active one has a 2px ring (white in dark, #141414 in light)
- Breadcrumb root = the business system name with its logo (no separate org crumb)

**How the prototype does it**

- Rail: #rail > .nvp-rail; system tiles .nvp-t (active .on), logo .nvp-av.v2l (svg logo inside, background --v2l-bg per system)
- Profile menu: .fnr-menu .tb-ph, .tb-org hidden in V2 (fb156 §5)
- Data rule for the real product: an organization record and a business system record are one entity; there is no org→systems one-to-many

### 40. No top navigation bar

**Where:** Whole app

**Before:** A full-width top bar held the product nav, business system picker, search and account controls.

**Now:** The top bar is gone. Navigation lives in the left column (business system card + navigation card); the only bar on top is the breadcrumb strip, which is part of the canvas.

**Design values**

- Breadcrumb strip height 50px, same colour as the canvas (dark #000000, light #EEEEEE), no dots on it

**How the prototype does it**

- Top bar markup not rendered in V2; #pbA is the breadcrumb strip (see Breadcrumbs)

### 41. Business systems rail collapses and expands

**Where:** Collapse button at the top of the rail; expand button at the left end of the breadcrumb strip

**Before:** The rail was always visible.

**Now:** Click the collapse button: the rail slides out to the left and the canvas grows into the space. The expand button fades in at the start of the breadcrumb strip; click it to bring the rail back.

**Design values**

- Duration 340ms, easing cubic-bezier(.25,.8,.25,1); no animation when prefers-reduced-motion
- Rail slides by its full width (68px)
- Expand button fades in (opacity = 1 − open) and the breadcrumb trail shifts right by 30px to make room

**How the prototype does it**

- One registered CSS number drives everything: @property --v2-open {syntax:"<number>"; initial-value:1}. 1 = rail out, 0 = rail in. body.v2-closed sets it to 0 and the transition animates it.
- --v2-left = 68px × open, --v2-inset = 12px × open. Rail left, canvas left/right/bottom, breadcrumb left/right and the rim radius are all calc() on these, so they move in one motion.
- The rail moves with `left`, not transform: a transform would trap position:fixed children (account card, menus).
- Buttons: #v2Hide (in the rail, first child) and #v2Show (in #pbA). One click handler toggles body.v2-closed and moves focus to the other button.

### 42. Rounded canvas becomes full-bleed on collapse

**Where:** The canvas edge

**Before:** Square canvas edge, flush with the rail.

**Now:** With the rail open, the canvas is a card inside the app frame: 12px from the right and bottom, 24px rounded corners. When the rail collapses, the inset and the radius shrink to 0 at the same time, so the canvas ends up full width, full height, square corners.

**Design values**

- Inset 12px → 0, radius 24px → 0, both driven by --v2-open (340ms)
- Frame colour around it: dark #131417, light #FFFFFF

**How the prototype does it**

- #v2Rim: a fixed, pointer-events:none div with inset = canvas edges and border-radius = 24px × open; box-shadow: 0 0 0 200px var(--v2-frame) paints the frame colour outside the rounded corner.
- Light mode needs an explicit rule for the rim shadow (a light-mode reset kills box-shadows otherwise).

### 43. Notifications + profile pill when the rail is collapsed

**Where:** Top right of the canvas (only while the rail is collapsed)

**Before:** Notifications and profile were at the bottom of the rail, so they disappeared with it.

**Now:** When the rail collapses, notifications and the profile avatar move into a small floating pill at the top right, level with the business system card.

**Design values**

- Pill 40px high, padding 4px, gap 2px, radius 999px, background = floating card colour, card shadow
- Buttons 32–36px circles; hover = nav hover colour
- Appears with a 260ms fade + 4px slide down

**How the prototype does it**

- #rail .nvp-rail .bot becomes position:fixed (top: var(--v2-acct-t), measured from the business system card), only .pk-bell and .me stay visible
- #rail z-index raised to 180 while collapsed so the pill sits above canvas panels

### 44. Left column: business system card + navigation card

**Where:** Left side of the canvas

**Before:** Navigation was a full-height sidebar attached to the app edge.

**Now:** Two floating cards on the canvas: the business system card on top, the navigation card below. Item details open inside this column too (see Navigation). Width 340px.

**Design values**

- Column 340px wide, 12px from the canvas edge, 12px between the cards
- Cards: radius 24px; dark #131417 with shadow 0 8px 20px rgba(0,0,0,.33); light #FFFFFF with shadow inset 0 0 0 1px #F9F9F9, 0 2px 4px -1px rgba(37,37,37,.055), 0 12px 28px -9px rgba(37,37,37,.104)

**How the prototype does it**

- #cPanel holds the cards: #cPanel > section.card.sys (business system) and the navigation card (.fnv-card with .fnv-sc rows)

### 45. The Galaxy chart sits in the free space on the right

**Where:** Canvas centre-right

**Before:** The chart centred on the whole window, partly under the sidebar.

**Now:** The chart fits into the free area: right of the left column, below the breadcrumb strip, clear of the tools pill and chat. Zoom and pan stay free.

**Design values**

- Fit padding 16px around the free area
- Zoom range 0.2× – 12×

**How the prototype does it**

- Galaxy = d3.zoom on svg#gxC; fitT() reads opts.reserve() (left = column right edge) before computing the fit transform

### 46. Tools pill top right: comments + zoom

**Where:** Top right of the canvas

**Before:** A dock at the bottom of the canvas (later a vertical tool column on the left) held Syntroper, stories, comments, zoom and a level slider.

**Now:** One horizontal pill at the top right: comments (with an options arrow), zoom out, zoom %, zoom in, fit. The level slider and the Syntroper/stories buttons are gone from the canvas (levels moved into the business system card).

**Design values**

- Height 40px, radius 999px, floating card colour + shadow
- Moves 82px left when the rail is collapsed so it never sits under the account pill

**How the prototype does it**

- #cDock (class .dock) re-laid out horizontally; #lvSl hidden; .ai-db and .st-dc hidden

### 47. Comments options arrow

**Where:** Tools pill, next to the comments button

**Before:** A right-pointing chevron that did not match where the menu opened.

**Now:** A chevron that points down and turns up while the comments menu is open. The menu drops in and fades out smoothly.

**Design values**

- Arrow turn 220ms cubic-bezier(.22,1,.36,1)
- Menu in: 200ms, from opacity 0 / translateY(−6px) / scale .98
- Menu out: 150ms ease-in

**How the prototype does it**

- #cDock .cx-dm (own chevron-down svg); class .on rotates 180°; menu .cx-dmenu gets .v163-in on open; close is intercepted to play the fade first

## Breadcrumbs

### 48. Breadcrumb strip

**Where:** Top of the canvas

**Before:** A path bar at the bottom of the canvas, starting with the organization.

**Now:** The path runs along the top of the canvas: business system (with logo) / layer / item / level. Slashes separate steps; chevrons only appear where a step has a dropdown. If the path is too long the middle folds into "…".

**Design values**

- Height 50px, background = canvas colour, no dots
- Text 14px; current step semibold; separators "/" in tertiary text colour

**How the prototype does it**

- #pbA > .pb-trail, items .pb-i, separators .pb-sep, folded steps .pb-more (menu .pb-menu)

### 49. Layer dropdown: jump to any layer

**Where:** Arrow after the layer crumb (e.g. "Use cases ▾")

**Before:** No way to switch layer from the breadcrumb.

**Now:** Click the arrow after the layer name: a menu lists every layer from the navigation, with the same icons and the same group headings (Review, Business domain, Integrations, Code, Cloud). The current layer is ticked. Picking one opens that layer.

**Design values**

- Menu 248px wide, padding 6px, radius 12px, floating card colour + shadow, max height min(460px, 100vh − 80px)
- Rows 32px, padding 6px 12px, radius 8px, icon 18px, gap 10px; hover = hover colour, current = raised colour (dark #202226, light #F4F4F4), semibold, check icon
- Opens with 160ms fade + 4px drop; arrow turns 180° while open; Esc closes, ↑/↓ move

**How the prototype does it**

- Arrow .v167-dd inserted after the crumb whose text matches a navigation label
- Menu .v167-menu; rows are real navigation rows (.row.fnv-i with data-nvp), so the normal navigation handler runs
- Layer list comes from the navigation model (same order and groups as the sidebar)

### 50. Item dropdown: jump to any item of the layer

**Where:** Arrow after the item crumb (e.g. "Complete Checkout ▾")

**Before:** The list arrow sat on the layer crumb.

**Now:** Click the arrow after the open item: a searchable list of every item in that layer (all use cases, all contexts…). The current item is highlighted. Pick one to switch.

**Design values**

- Popup 264px wide, max height 340px, padding 6px, radius 12px; search field 30px on top
- Rows: padding 6px 12px, min height 32px, radius 8px; selected = raised colour, no stroke, semibold; secondary text (group) right-aligned 12px
- Type to filter; ↑/↓ + Enter; Esc closes

**How the prototype does it**

- Button .pb-pick.ld-tree after the item crumb; popup .ld-pop with .ld-q (search) and .ld-ls (rows .ld-i, selected .on)
- Items come from the data (use cases, contexts, connections), not from what the sidebar happens to show

### 51. Level crumbs switch level and view

**Where:** Breadcrumb inside a level (L1–L4)

**Now:** Inside an implementation level the path shows "Level N · name"; its arrow lists the four levels. Level 2 and 4 views add one more crumb with their own view switcher.

**Design values**

- Same menu style as the other breadcrumb menus; current entry ticked

**How the prototype does it**

- Crumb kind "Implementation level" with sib:"lv"; sibMenu() builds the list; picking calls setLevel(n)

## Business system card

### 52. Business system card

**Where:** Top of the left column

**Before:** Name, repositories/packages line, rescan button and a square search field; 16px padding.

**Now:** Name + sync chip + settings on one row, the search bar under it, and the levels bar when a use case is open. Spacing follows Figma (Syntroper – Product 25615:710341 / 25615:710360).

**Design values**

- Width 340px, padding 8px, radius 24px
- Header row 32px: padding 4px top/bottom, 8px left/right; 8px between title group and settings; 6px between name and sync chip; name 16px/24px semibold
- 4px from header to search; 8px from search to levels bar
- Height: 84px without levels, 128px with levels (Figma 124 — levels bar is 36 here, see Levels)

**How the prototype does it**

- #cPanel > section.card.sys; header .sys-h (.tx > b name, .v162-sync chip, .bs-gear settings)

### 53. Sync chip

**Where:** Business system card, after the name

**Before:** "Synced 18 Oct · Sync #47" text line.

**Now:** A pill that says the sync state. Green "Sync: 18 Oct" when up to date; yellow "N new commits" when the repo has moved on. Click it to resync (green) or to see the new commits (yellow).

**Design values**

- Height 18–20px, padding 0 6px, radius 9999px, 12px text
- Green: bg rgba(52,199,89,.16), text dark #B3EFBD / light #00400B
- Yellow: bg rgba(255,204,77,.16), text dark #FFE299 / light #4A3500

**How the prototype does it**

- .v162-sync (.ok / .warn) inside .sys-h; state read from the rail sync tooltip

### 54. Search bar

**Where:** Business system card

**Before:** Square field with a "/" shortcut hint and a focus underline.

**Now:** A round pill on the canvas colour. No "/" hint, no underline when focused.

**Design values**

- Height 32px, radius 16px, padding 0 10px 0 11px, gap 8px, icon 16px
- Background: dark #000000, light #EEEEEE (= canvas); text 14px; placeholder tertiary text

**How the prototype does it**

- #cPanel .card.sys label.field > svg + #cqPins + input#cq (.kbd hidden)
- All inputs inside search fields: box-shadow, border-bottom and outline none in every state

### 55. Contextual search (pinned chip)

**Where:** Search bar, after you open a layer or item

**Before:** The search icon hid and blinked back on each redraw; the placeholder stayed.

**Now:** Opening a layer (e.g. Use cases) pins it in the search bar as a chip: search icon, then the chip (name + ×), then the caret. The placeholder hides, so typing searches inside that layer. Clicking anywhere in the bar puts the caret right after the chip. × clears the context.

**Design values**

- Chip 24px high, padding 0 4px 0 8px, radius 9999px, 14px text; background dark #2B2D33, light #FFFFFF (light adds 0 1px 3px rgba(0,0,0,.08))
- Gap 8px icon → chip → input; input min width 24px; chip max width = bar − 64px, long names end in "…"

**How the prototype does it**

- label.field.fb7-pinned; chip #cqPins .cq-pin.cur (.v162-t name, .v162-x clear); placeholder made transparent; mousedown on the bar focuses #cq and moves the caret to the end

### 56. Levels bar L0–L4

**Where:** Business system card, under the search

**Before:** A level slider floated on the canvas (right side, later in the left tool column).

**Now:** A segmented bar L0 L1 L2 L3 L4 inside the card. It only appears when a use case is selected or you are inside a level; the card grows to show it and shrinks when it goes.

**Design values**

- Bar 36px: 2px inset all round, 2px between segments, segments 32px, radius 9999px
- Dark: bar #202226, active #34373E with white text, others #B4B6BC
- Light: bar #EEEEEE, active #FFFFFF with #141414 text + card shadow, others #52525B
- Text 14px/20px medium, active semibold
- Appear/disappear: height 0 ↔ 36px and margin-top 0 ↔ 8px with opacity, 320ms cubic-bezier(.22,1,.36,1)

**How the prototype does it**

- .v162-lv (role=tablist) with buttons [data-v162l=0..4] → setLevel(n); ←/→ keys move
- Visible when S.side.v==="level" or (S.side.v==="item" && selection is a use case): card gets .v163-lv-on
- Animation runs from JS (Web Animations), with state kept outside the card element, because the sidebar redraw replaces the card; if it is replaced mid-way, the new bar continues from the same time

## Navigation

### 57. Navigation links

**Where:** Navigation card, left column

**Before:** Grouped list with folding headings, counts next to the name, purple selected bar, mixed icon set.

**Now:** Five fixed groups, no folding: Review (Questions) · Business domain (Galaxy, Stories, Channel apps, Use cases, Bounded contexts) · Integrations (Contracts, Consumers, Connections) · Code (Repositories, Packages, CI/CD and tests) · Cloud (Workloads, Sandboxes). Counts sit flush right. "Change specifications" is hidden; "Snapshots" is renamed "Sandboxes".

**Design values**

- Rows: 4px from the card edge, padding 6px 8px 6px 12px, min height 34px, radius 8px, icon 18px, gap 12px, 1px between rows
- Group headings: 12px semibold secondary text, padding-left 16px (lines up with the icons)
- Hover: dark #202226, light rgba(0,0,0,.04). Selected: dark #24262A, light rgba(0,0,0,.06). No side bar, no stroke
- Counts: pill 20px high, min width 22px, padding 0 7px, flush right

**How the prototype does it**

- Rows .row.fnv-i[data-nvp=key] (.fic icon, .nm name, .count); headings .fnv-sec; folding disabled (clicks on headings swallowed)

### 58. Icons: Untitled UI

**Where:** Navigation, card buttons, tools pill, menus

**Before:** Mixed hand-drawn icons.

**Now:** Every shell icon comes from the Untitled UI pack in Figma (stroke 2, 24 grid). Exceptions kept on purpose: the use case oval and the comments icon stay the original Codona ones; bounded contexts use a puzzle piece; repositories use a Git icon.

**Design values**

- Nav icons 18px; search icon 16px; tool icons 20px
- Map: Questions message-question-circle · Galaxy atom-01 · Stories play-square · Channel apps monitor-01 · Bounded contexts puzzle-piece-01 · Contracts brackets · Consumers log-in-04 · Connections link-03 · Repositories git-branch · Packages package · CI/CD refresh-cw-05 · Workloads cloud-01 · Sandboxes camera-01

**How the prototype does it**

- html.uui; icons swapped from window.UUI_ICONS (paths exported from Figma section 11004:158470); injected svgs carry class "uui"

### 59. Item detail opens in the left column

**Where:** Left column, after clicking an item

**Before:** Details opened in a panel on the right of the canvas.

**Now:** Clicking an item replaces the list with its detail in the same column, with "← Go back" on top. Back returns to the list where you were.

**Design values**

- Back row: 13px medium secondary text, arrow 16px, padding 12px 16px 4px

**How the prototype does it**

- body.ld-on: #cxItem positioned over #cBody (list hidden, not removed); .ld-bar .ld-back

### 60. Expand arrows on the left

**Where:** Every foldable group in lists (use cases by context, packages…)

**Before:** The fold arrow sat at the right end of the group row.

**Now:** The arrow sits on the left, before the name, on the same vertical line as the row dots below it.

**Design values**

- Arrow box 16×16px, gap 8px to the name, tertiary text colour

**How the prototype does it**

- :is(.cx-gh, .grp-tg) > .r gets order:-1; packages .pkv-tog .chev order:-1

### 61. Package versions without arrows, in a recessed box

**Where:** Packages list, open a package

**Before:** Each version row had its own arrow, and a full-height bar marked the open package.

**Now:** Version rows have no arrow (they open the version; they do not fold). The open package shows its versions in a recessed box inset from the card.

**Design values**

- Box: 8px in from the card left, right and bottom; radius 12px
- Dark box = canvas colour; light box #F4F4F4 with inset 0 2px 5px rgba(23,33,53,.063), inset 0 −1px 3px rgba(23,33,53,.035)
- Version rows padding 4px 6px 4px 32px; hover = surface colour; selected = selected colour

**How the prototype does it**

- #pkRows .pkv.open .pkv-box; .pkv-ver .chev hidden

## Canvas

### 62. Dot grid that loops when you zoom

**Where:** Every zoomable canvas (Galaxy, levels, flows, contract map, data store, org chart, workloads)

**Before:** Static dots: 2px every 18px, white 10%. The grid stayed fixed while the content zoomed and panned.

**Now:** The dots move with the canvas and loop like Miro: as you zoom in the gap grows from 32px to 64px; in the second half of that, new dots fade into the gaps (never on top of old ones); at 64px the grid is exactly 32px again, so it never resets visibly. Same in reverse when zooming out.

**Design values**

- Dot 2px (radius 1px), base gap 32px
- Colour: dark white 16% rgba(255,255,255,.16); light black 16% rgba(0,0,0,.16)
- Screen gap s = 32 × 2^frac(log2 zoom)  →  s ∈ [32, 64)
- In-between dots: three offset grids (s/2,0), (0,s/2), (s/2,s/2) with opacity t = smoothstep(.45, 1, frac(log2 zoom))
- Grid origin = the world origin of the canvas, so dots stick to the content while panning

**How the prototype does it**

- One background per canvas, four layers: radial-gradient(circle at 1px 1px, colour 1px, transparent 1.6px), background-size s×s, positions offset by the camera x/y mod s
- Camera read every frame from the zoom transform (d3.zoom __zoom; SVG via getScreenCTM) and only repainted when it changes
- Colour, size and base gap are read from the canvas CSS, so dark/light switch automatically
- Production: do this in the canvas renderer (draw dots in a canvas/WebGL layer under the graph) rather than CSS backgrounds

### 63. Syntroper chat: bar → card → side panel

**Where:** Bottom right of the canvas

**Before:** Chat opened as a panel that pushed the canvas.

**Now:** A slim "Ask Syntroper anything…" bar floats bottom right. Click it and the chat card grows out of the bar. "Open in side panel" turns the same card into a full-height panel on the right. Both float over the canvas; nothing is pushed or resized.

**Design values**

- Slim bar: pill, floating card colour + shadow (light uses the card shadow)
- Card and side panel: radius 20px, 12px from canvas edges
- Grow/shrink is a clip-path animation from the bar's rectangle to the card's

**How the prototype does it**

- #f4Bar (slim bar), #aiChat.aichat; body.aic-card / body.aic-side for the two modes
- Size set with !important; the motion animates clip-path (Web Animations), so layout never jumps
- Header: chat picker, new chat, more, side-panel toggle, minimise

## Colour and controls

### 64. Dark mode colours (Black Graphite)

**Where:** Everywhere in dark mode

**Before:** Navy dark theme with purple accent: canvas #060B15, cards #131620, surface #1D212D, border #1C202C, text #FFFFFF / #A3A7B5 / #778196, accent #624ED5.

**Now:** Neutral "Black Graphite" from the Figma gray ramp; white is the accent. Full before/after table in the spec.

**Design values**

- Frame + sidebar #131417 · canvas + breadcrumb #000000 · cards/menus #131417
- Input/raised #202226 · selected/hover #24262A · border #2B2D33 · strong border #41444C
- Text #F5F5F5 / #B4B6BC / #92959D
- Primary action #FFFFFF (hover #E4E4E7) with #000000 text
- Card shadow 0 8px 20px rgba(0,0,0,.33)

**How the prototype does it**

- All V2 colours are --v2-* tokens on html.cv2 body:not(.light); design-system variables (--canvas, --panel, --surface…) are mapped onto them

### 65. Light mode colours

**Where:** Everywhere in light mode

**Before:** Figma Mapped Light with purple accent: canvas #F5F5F5, cards #FFFFFF, border #E4E7F0, text #131620 / #3A3D46 / #60636B, accent #624ED5, drop shadows.

**Now:** Neutral light: white frame, light grey canvas, white floating cards with a soft layered shadow; #141414 is the accent.

**Design values**

- Frame + sidebar #FFFFFF · canvas + breadcrumb #EEEEEE · cards/menus #FFFFFF
- Input/raised #F4F4F4 · selected #F4F4F4 · nav hover rgba(0,0,0,.04) · nav selected rgba(0,0,0,.06) · border #E3E3E3
- Text #141414 / #52525B / #71717A
- Primary action #141414 (hover #1C1C1C, pressed #393939) with #FFFFFF text
- Card shadow inset 0 0 0 1px #F9F9F9, 0 2px 4px -1px rgba(37,37,37,.055), 0 12px 28px -9px rgba(37,37,37,.104)
- Menus/popovers shadow inset 0 0 0 1px #F9F9F9, 0 3px 8px -2px rgba(37,37,37,.072), 0 22px 45px -12px rgba(37,37,37,.159)
- Active business system in the rail: #141414 ring

**How the prototype does it**

- html.cv2 body.light tokens + the Light v3 layer (html.fv3)

### 66. Buttons are pills; primary is white / black

**Where:** All text buttons (Accept, Explore implementation, New use case…)

**Before:** 8px radius; primary button purple #624ED5.

**Now:** Every text button is fully rounded. Primary = white with black text in dark, #141414 with white text in light. Secondary = no fill + 1px border; tertiary = text only. Icon buttons keep their small radius.

**Design values**

- Button 32px high, padding 0 12px, gap 6px, 14px semibold, radius 9999px (Figma radius/full)
- Dark primary #FFFFFF / hover #E4E4E7 / pressed #B4B6BC, text #000000
- Light primary #141414 / hover #1C1C1C / pressed #393939, text #FFFFFF
- Icon buttons radius 6px

**How the prototype does it**

- .btn, .pk-btn, .nv-create, .selbtn, .wl-add, .cx-send → border-radius 9999px; .btn.primary colours from bg/primary-action tokens

### 67. Checkboxes, radios, toggles, selected tabs

**Where:** Filters, checklists, settings, tabs

**Before:** Checked/active state in purple #624ED5.

**Now:** Checked / on / selected uses the primary action colour: white in dark (with black tick), #141414 in light (with white tick). Focus ring stays purple.

**Design values**

- Checkbox checked = bg/inverse (dark #FFFFFF, light #000000/#141414); tick = text/on-primary-action
- Selected tab / toggle = same primary action colour; counts on selected chips inverted

**How the prototype does it**

- Figma components rebound to bg/primary-action / text/on-primary-action (Button, Split, Social radius, button-large, toggle, Radio, Checkbox, Icon button colours)

## Colour tables

### Dark mode — prototype before → now

| Role | Before (navy, purple accent) | Now (Black Graphite) | Figma token |
|---|---|---|---|
| App frame + business system rail | #060B15 | #131417 | color/gray/950 |
| Canvas + breadcrumb strip | #060B15 | #000000 | color/gray/975 · bg/canvas |
| Floating cards, menus, dock | #131620 | #131417 | color/gray/950 · bg/panel |
| Inputs / raised (search bars use canvas #000) | #1D212D | #202226 | color/gray/900 |
| Selected row / hover | rgba(98,78,213,.16) purple | #24262A | color/gray/850 |
| Navigation hover | #1D212D | #202226 | color/gray/900 |
| Border | #1C202C | #2B2D33 | color/gray/800 |
| Strong border | #2F3341 | #41444C | color/gray/650 |
| Text primary | #FFFFFF | #F5F5F5 | color/gray/50 |
| Text secondary | #A3A7B5 | #B4B6BC | color/gray/300 |
| Text tertiary | #778196 | #92959D | color/gray/400 |
| Accent / primary action | #624ED5 (hover #8673F2) | #FFFFFF (hover #E4E4E7, pressed #B4B6BC) | bg/primary-action |
| Text on primary action | #FFFFFF | #000000 | text/on-primary-action |
| Levels bar / active segment | — | #202226 / #34373E | gray/900 / gray/700 |
| Pinned chip | — | #2B2D33 | color/gray/800 |
| Canvas dots | white 10%, 2px every 18px | white 16%, 2px every 32px (looping) | raw |
| Card shadow | 8px 8px 16px rgba(0,0,0,.64) | 0 8px 20px rgba(0,0,0,.33) | — |

### Light mode — before → now

| Role | Before (Mapped Light, purple accent) | Now | Note |
|---|---|---|---|
| App frame + business system rail | #F5F5F5 | #FFFFFF |  |
| Canvas + breadcrumb strip | #F5F5F5 | #EEEEEE | search bars use the canvas colour |
| Floating cards, menus | #FFFFFF | #FFFFFF | new layered shadow, no border |
| Inputs / raised | #F5F5F5 | #F4F4F4 |  |
| Selected row | rgba(98,78,213,.16) purple | #F4F4F4 (lists) · rgba(0,0,0,.06) (navigation) |  |
| Navigation hover | #F5F5F5 | rgba(0,0,0,.04) |  |
| Border | #E4E7F0 | #E3E3E3 |  |
| Strong border | #C1BDDA | #E3E3E3 / card stroke #F9F9F9 |  |
| Text primary | #131620 | #141414 | Figma text/primary Light |
| Text secondary | #3A3D46 | #52525B |  |
| Text tertiary | #60636B | #71717A |  |
| Accent / primary action | #624ED5 | #141414 (hover #1C1C1C, pressed #393939) | color/gray-light/950 |
| Text on primary action | #FFFFFF | #FFFFFF |  |
| Levels bar / active segment | — | #EEEEEE / #FFFFFF + card shadow |  |
| Pinned chip | — | #FFFFFF + 0 1px 3px rgba(0,0,0,.08) |  |
| Active business system ring | purple | #141414 |  |
| Canvas dots | black 12% | black 16%, 2px every 32px (looping) |  |
| Card shadow | 3px 3px 0 rgba(20,24,33,.08), 0 2px 10px rgba(20,24,33,.06) | inset 0 0 0 1px #F9F9F9, 0 2px 4px -1px rgba(37,37,37,.055), 0 12px 28px -9px rgba(37,37,37,.104) |  |
| Menu / popover shadow | same as cards | inset 0 0 0 1px #F9F9F9, 0 3px 8px -2px rgba(37,37,37,.072), 0 22px 45px -12px rgba(37,37,37,.159) |  |

### Figma primitives — `color/gray` (used by Dark)

The gray ramp was changed in place to Black Graphite on 15 Dec. Light mode was frozen first: its old values were copied to `color/gray-light/*` and every Light alias repointed there, so Light did not move.

| Step | Previous value (now `color/gray-light`) | Now `color/gray` |
|---|---|---|
| 0 | #FFFFFF | #FFFFFF |
| 50 | #F5F5F5 | #F5F5F5 |
| 100 | #E4E7F0 | #E4E4E7 |
| 300 | #B5B5B5 | #B4B6BC |
| 400 | — | #92959D |
| 500 | #60636B | #686B73 |
| 600 | — | #50535B |
| 650 | #3A3D46 | #41444C |
| 700 | #393939 | #34373E |
| 800 | #1C1C1C | #2B2D33 |
| 850 | #292929 | #24262A |
| 900 | — | #202226 |
| 950 | #141414 | #131417 |
| 975 | #000000 | #000000 |

"—" = no frozen copy was needed because Light mode does not use that step.

### New Figma tokens

| Token | Dark | Light |
|---|---|---|
| bg/primary-action | gray/0 #FFFFFF | #141414 |
| bg/primary-action-hover | gray/100 #E4E4E7 | #1C1C1C |
| bg/primary-action-pressed | gray/300 #B4B6BC | #393939 |
| text/on-primary-action | gray/975 #000000 | #FFFFFF |
| bg/input | = bg/canvas (#000000) | = bg/raised (#FFFFFF) |

### CSS tokens used by the prototype (copy these names if useful)

```css
/* dark */
--v2-frame:#131417; --v2-canvas:#000000; --v2-float:#131417; --v2-input:#202226; --v2-pick:#24262A; --v2-hover:#24262A;
--v2-border:#2B2D33; --v2-border-strong:#41444C; --v2-text:#F5F5F5; --v2-text-2:#B4B6BC; --v2-text-3:#92959D;
--v2-on:#FFFFFF; --v2-on-hover:#E4E4E7; --v2-on-ink:#000000; --v2-nav-h:#202226; --v2-nav-on:#24262A;
--v2-dot:rgba(255,255,255,.16); --v2-dot-size:1px; --v2-dot-gap:32px; --v2-shadow:0 8px 20px rgba(0,0,0,.33);
/* light */
--v2-frame:#FFFFFF; --v2-canvas:#EEEEEE; --v2-float:#FFFFFF; --v2-input:#F4F4F4; --v2-pick:#F4F4F4; --v2-hover:#F4F4F4;
--v2-border:#E3E3E3; --v2-text:#141414; --v2-text-2:#52525B; --v2-text-3:#71717A; --v2-nav-h:rgba(0,0,0,.04); --v2-nav-on:rgba(0,0,0,.06);
--v2-dot:rgba(0,0,0,.16);
/* geometry */
--v2-rail-w:68px; --v2-gap:12px; --v2-radius:24px; --v2-crumb-h:50px; --v2-dur:340ms; --v2-ease:cubic-bezier(.25,.8,.25,1);
```

## Motion

| What | Duration | Easing | Notes |
|---|---|---|---|
| Rail collapse / expand, canvas inset + radius | 340ms | cubic-bezier(.25,.8,.25,1) | one animated number (open 1 → 0) drives all edges |
| Levels bar appear / disappear | 320ms | cubic-bezier(.22,1,.36,1) | height 0↔36, margin-top 0↔8, opacity |
| Comments arrow turn | 220ms | cubic-bezier(.22,1,.36,1) | 0° ↔ 180° |
| Comments menu in / out | 200ms / 150ms | cubic-bezier(.22,1,.36,1) / ease-in | opacity + 6px + scale .98 |
| Breadcrumb layer menu in | 160ms | cubic-bezier(.22,1,.36,1) | opacity + 4px + scale .98 |
| Account pill in (rail collapsed) | 260ms | --v2-ease | opacity + 4px |
| Chat bar → card → side panel | — | — | clip-path animation; size never animates |
| Dot grid | per frame | — | follows the zoom transform; no timer |

All motion is off when `prefers-reduced-motion: reduce`.

## Data model note

- **Organization = business system.** One record. Members, teams and roles hang off it. There is no organization that contains several business systems any more; the rail lists the business systems the user belongs to.
- Sync state per business system: last sync date, and the number of new commits since then (drives the green / yellow sync chip).
- Levels L0–L4 belong to a use case (L0 = the Galaxy view of it; L1–L4 = implementation levels).
