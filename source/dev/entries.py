# -*- coding: utf-8 -*-
"""Codona V2 · ready for development — the single source for the review guide (Codona_V2_Dev.html) and CODONA_V2_HANDOFF.md.
Each entry = one thing a developer must build. Fields:
  id      short key (also the pink number order)
  group   section in the guide and the spec
  title   what it is
  where   where it lives on screen
  before  how it was before the V2 rounds (13–15 Dec 2026)
  now     how it is now, in plain words
  specs   exact design values
  tech    how the prototype does it (class names, variables, behaviour) — reference, not production code
  go      JS run inside the prototype when the row is clicked (helpers: DG.reset, DG.home, DG.nav, DG.uc, DG.rail, DG.click, DG.wait, DG.theme)
  target  CSS selector the pink number sits on (first visible match); None = no number on the design
  anchor  corner of the target for the number: tl, tr, bl, br, l, r
Added 16 Dec 2026:
  date    the day the item was handed off ('15 Dec 2026' = the first 29 items). The guide shows the newest day on top.
  tab     'v2' = Codona V2 tab, 'es' = V2 · Empty cards tab
  status  optional chip, e.g. 'UI only · flow not final'
  replaces optional id of an older item this one updates
  scope   'out' = listed under "Not in this handoff" (no number, nothing to build)
"""

E = []
def add(**k):
    k.setdefault('date', '15 Dec 2026'); k.setdefault('tab', 'v2'); k.setdefault('status', None); k.setdefault('replaces', None); k.setdefault('scope', 'in')
    k.setdefault('specs', []); k.setdefault('tech', []); k.setdefault('before', '—'); k.setdefault('go', 'await DG.reset();'); k.setdefault('target', None); k.setdefault('anchor', 'tr')
    E.append(k)

# ---------------------------------------------------------------- 1 · shell and layout
G = 'Shell and layout'
add(id='org-bs', group=G, title='The organization is the business system',
    where='Left rail (business system logos) and the profile menu',
    before='An organization held several business systems. The rail showed the org, and a separate business system picker sat in the top navigation bar.',
    now='One organization = one business system. They are the same object in the data and in the UI. The left rail lists business systems (Square, Zapier, Linear, Notion, Vercel) with their real logos; picking one switches the whole workspace. The profile menu no longer lists organizations.',
    specs=['Rail width 68px, background = frame colour (dark #131417, light #FFFFFF)',
           'Each system = 40px logo tile, radius 10px; the active one has a 2px ring (white in dark, #141414 in light)',
           'Breadcrumb root = the business system name with its logo (no separate org crumb)'],
    tech=['Rail: #rail > .nvp-rail; system tiles .nvp-t (active .on), logo .nvp-av.v2l (svg logo inside, background --v2l-bg per system)',
          'Profile menu: .fnr-menu .tb-ph, .tb-org hidden in V2 (fb156 §5)',
          'Data rule for the real product: an organization record and a business system record are one entity; there is no org→systems one-to-many'],
    go="await DG.reset(); await DG.rail(true);", target='#rail .nvp-t', anchor='r')

add(id='no-topnav', group=G, title='No top navigation bar',
    where='Whole app',
    before='A full-width top bar held the product nav, business system picker, search and account controls.',
    now='The top bar is gone. Navigation lives in the left column (business system card + navigation card); the only bar on top is the breadcrumb strip, which is part of the canvas.',
    specs=['Breadcrumb strip height 50px, same colour as the canvas (dark #000000, light #EEEEEE), no dots on it'],
    tech=['Top bar markup not rendered in V2; #pbA is the breadcrumb strip (see Breadcrumbs)'],
    go="await DG.reset();", target='#pbA', anchor='l')

add(id='rail-collapse', group=G, title='Business systems rail collapses and expands',
    where='Collapse button at the top of the rail; expand button at the left end of the breadcrumb strip',
    before='The rail was always visible.',
    now='Click the collapse button: the rail slides out to the left and the canvas grows into the space. The expand button fades in at the start of the breadcrumb strip; click it to bring the rail back.',
    specs=['Duration 340ms, easing cubic-bezier(.25,.8,.25,1); no animation when prefers-reduced-motion',
           'Rail slides by its full width (68px)',
           'Expand button fades in (opacity = 1 − open) and the breadcrumb trail shifts right by 30px to make room'],
    tech=['One registered CSS number drives everything: @property --v2-open {syntax:"<number>"; initial-value:1}. 1 = rail out, 0 = rail in. body.v2-closed sets it to 0 and the transition animates it.',
          '--v2-left = 68px × open, --v2-inset = 12px × open. Rail left, canvas left/right/bottom, breadcrumb left/right and the rim radius are all calc() on these, so they move in one motion.',
          'The rail moves with `left`, not transform: a transform would trap position:fixed children (account card, menus).',
          'Buttons: #v2Hide (in the rail, first child) and #v2Show (in #pbA). One click handler toggles body.v2-closed and moves focus to the other button.'],
    go="await DG.reset(); await DG.rail(true); DG.flash('#v2Hide');", target='#v2Hide', anchor='r')

add(id='rim', group=G, title='Rounded canvas becomes full-bleed on collapse',
    where='The canvas edge',
    before='Square canvas edge, flush with the rail.',
    now='With the rail open, the canvas is a card inside the app frame: 12px from the right and bottom, 24px rounded corners. When the rail collapses, the inset and the radius shrink to 0 at the same time, so the canvas ends up full width, full height, square corners.',
    specs=['Inset 12px → 0, radius 24px → 0, both driven by --v2-open (340ms)',
           'Frame colour around it: dark #131417, light #FFFFFF'],
    tech=['#v2Rim: a fixed, pointer-events:none div with inset = canvas edges and border-radius = 24px × open; box-shadow: 0 0 0 200px var(--v2-frame) paints the frame colour outside the rounded corner.',
          'Light mode needs an explicit rule for the rim shadow (a light-mode reset kills box-shadows otherwise).'],
    go="await DG.reset(); await DG.rail(false);", target='#pbA', anchor='tl')

add(id='acct-pill', group=G, title='Notifications + profile pill when the rail is collapsed',
    where='Top right of the canvas (only while the rail is collapsed)',
    before='Notifications and profile were at the bottom of the rail, so they disappeared with it.',
    now='When the rail collapses, notifications and the profile avatar move into a small floating pill at the top right, level with the business system card.',
    specs=['Pill 40px high, padding 4px, gap 2px, radius 999px, background = floating card colour, card shadow',
           'Buttons 32–36px circles; hover = nav hover colour',
           'Appears with a 260ms fade + 4px slide down'],
    tech=['#rail .nvp-rail .bot becomes position:fixed (top: var(--v2-acct-t), measured from the business system card), only .pk-bell and .me stay visible',
          '#rail z-index raised to 180 while collapsed so the pill sits above canvas panels'],
    go="await DG.reset(); await DG.rail(false);", target='#rail .nvp-rail .bot', anchor='l')

add(id='left-col', group=G, title='Left column: business system card + navigation card',
    where='Left side of the canvas',
    before='Navigation was a full-height sidebar attached to the app edge.',
    now='Two floating cards on the canvas: the business system card on top, the navigation card below. Item details open inside this column too (see Navigation). Width 340px.',
    specs=['Column 340px wide, 12px from the canvas edge, 12px between the cards',
           'Cards: radius 24px; dark #131417 with shadow 0 8px 20px rgba(0,0,0,.33); light #FFFFFF with shadow inset 0 0 0 1px #F9F9F9, 0 2px 4px -1px rgba(37,37,37,.055), 0 12px 28px -9px rgba(37,37,37,.104)'],
    tech=['#cPanel holds the cards: #cPanel > section.card.sys (business system) and the navigation card (.fnv-card with .fnv-sc rows)'],
    go="await DG.reset();", target='#cPanel', anchor='tr')

add(id='chart', group=G, title='The Galaxy chart sits in the free space on the right',
    where='Canvas centre-right',
    before='The chart centred on the whole window, partly under the sidebar.',
    now='The chart fits into the free area: right of the left column, below the breadcrumb strip, clear of the tools pill and chat. Zoom and pan stay free.',
    specs=['Fit padding 16px around the free area', 'Zoom range 0.2× – 12×'],
    tech=['Galaxy = d3.zoom on svg#gxC; fitT() reads opts.reserve() (left = column right edge) before computing the fit transform'],
    go="await DG.reset(); await DG.home();", target='#gxC', anchor='tr')

add(id='tools', group=G, title='Tools pill top right: comments + zoom',
    where='Top right of the canvas',
    before='A dock at the bottom of the canvas (later a vertical tool column on the left) held Syntroper, stories, comments, zoom and a level slider.',
    now='One horizontal pill at the top right: comments (with an options arrow), zoom out, zoom %, zoom in, fit. The level slider and the Syntroper/stories buttons are gone from the canvas (levels moved into the business system card).',
    specs=['Height 40px, radius 999px, floating card colour + shadow',
           'Moves 82px left when the rail is collapsed so it never sits under the account pill'],
    tech=['#cDock (class .dock) re-laid out horizontally; #lvSl hidden; .ai-db and .st-dc hidden'],
    go="await DG.reset();", target='#cDock', anchor='l')

add(id='comments-arrow', group=G, title='Comments options arrow',
    where='Tools pill, next to the comments button',
    before='A right-pointing chevron that did not match where the menu opened.',
    now='A chevron that points down and turns up while the comments menu is open. The menu drops in and fades out smoothly.',
    specs=['Arrow turn 220ms cubic-bezier(.22,1,.36,1)', 'Menu in: 200ms, from opacity 0 / translateY(−6px) / scale .98', 'Menu out: 150ms ease-in'],
    tech=['#cDock .cx-dm (own chevron-down svg); class .on rotates 180°; menu .cx-dmenu gets .v163-in on open; close is intercepted to play the fade first'],
    go="await DG.reset();", target='#cDock .cx-dm', anchor='br')

# ---------------------------------------------------------------- 2 · breadcrumbs
G = 'Breadcrumbs'
add(id='crumbs', group=G, title='Breadcrumb strip',
    where='Top of the canvas',
    before='A path bar at the bottom of the canvas, starting with the organization.',
    now='The path runs along the top of the canvas: business system (with logo) / layer / item / level. Slashes separate steps; chevrons only appear where a step has a dropdown. If the path is too long the middle folds into "…".',
    specs=['Height 50px, background = canvas colour, no dots', 'Text 14px; current step semibold; separators "/" in tertiary text colour'],
    tech=['#pbA > .pb-trail, items .pb-i, separators .pb-sep, folded steps .pb-more (menu .pb-menu)'],
    go="await DG.reset(); await DG.uc('Complete Checkout');", target='#pbA .pb-trail', anchor='bl')

add(id='crumb-layer', group=G, title='Layer dropdown: jump to any layer',
    where='Arrow after the layer crumb (e.g. "Use cases ▾")',
    before='No way to switch layer from the breadcrumb.',
    now='Click the arrow after the layer name: a menu lists every layer from the navigation, with the same icons and the same group headings (Review, Business domain, Integrations, Code, Cloud). The current layer is ticked. Picking one opens that layer.',
    specs=['Menu 248px wide, padding 6px, radius 12px, floating card colour + shadow, max height min(460px, 100vh − 80px)',
           'Rows 32px, padding 6px 12px, radius 8px, icon 18px, gap 10px; hover = hover colour, current = raised colour (dark #202226, light #F4F4F4), semibold, check icon',
           'Opens with 160ms fade + 4px drop; arrow turns 180° while open; Esc closes, ↑/↓ move'],
    tech=['Arrow .v167-dd inserted after the crumb whose text matches a navigation label',
          'Menu .v167-menu; rows are real navigation rows (.row.fnv-i with data-nvp), so the normal navigation handler runs',
          'Layer list comes from the navigation model (same order and groups as the sidebar)'],
    go="await DG.reset(); await DG.uc('Complete Checkout'); await DG.wait(200); DG.click('#pbA .v167-dd');", target='#pbA .v167-dd', anchor='br')

add(id='crumb-item', group=G, title='Item dropdown: jump to any item of the layer',
    where='Arrow after the item crumb (e.g. "Complete Checkout ▾")',
    before='The list arrow sat on the layer crumb.',
    now='Click the arrow after the open item: a searchable list of every item in that layer (all use cases, all contexts…). The current item is highlighted. Pick one to switch.',
    specs=['Popup 264px wide, max height 340px, padding 6px, radius 12px; search field 30px on top',
           'Rows: padding 6px 12px, min height 32px, radius 8px; selected = raised colour, no stroke, semibold; secondary text (group) right-aligned 12px',
           'Type to filter; ↑/↓ + Enter; Esc closes'],
    tech=['Button .pb-pick.ld-tree after the item crumb; popup .ld-pop with .ld-q (search) and .ld-ls (rows .ld-i, selected .on)',
          'Items come from the data (use cases, contexts, connections), not from what the sidebar happens to show'],
    go="await DG.reset(); await DG.uc('Complete Checkout'); await DG.wait(200); DG.click('#pbA .pb-pick');", target='#pbA .pb-pick', anchor='br')

add(id='crumb-level', group=G, title='Level crumbs switch level and view',
    where='Breadcrumb inside a level (L1–L4)',
    before='—',
    now='Inside an implementation level the path shows "Level N · name"; its arrow lists the four levels. Level 2 and 4 views add one more crumb with their own view switcher.',
    specs=['Same menu style as the other breadcrumb menus; current entry ticked'],
    tech=['Crumb kind "Implementation level" with sib:"lv"; sibMenu() builds the list; picking calls setLevel(n)'],
    go="await DG.reset(); await DG.uc('Complete Checkout'); await DG.level(1);", target='#pbA [data-pbsib]', anchor='br')

# ---------------------------------------------------------------- 3 · business system card
G = 'Business system card'
add(id='bs-card', group=G, title='Business system card',
    where='Top of the left column',
    before='Name, repositories/packages line, rescan button and a square search field; 16px padding.',
    now='Name + sync chip + settings on one row, the search bar under it, and the levels bar when a use case is open. Spacing follows Figma (Syntroper – Product 25615:710341 / 25615:710360).',
    specs=['Width 340px, padding 8px, radius 24px',
           'Header row 32px: padding 4px top/bottom, 8px left/right; 8px between title group and settings; 6px between name and sync chip; name 16px/24px semibold',
           '4px from header to search; 8px from search to levels bar',
           'Height: 84px without levels, 128px with levels (Figma 124 — levels bar is 36 here, see Levels)'],
    tech=['#cPanel > section.card.sys; header .sys-h (.tx > b name, .v162-sync chip, .bs-gear settings)'],
    go="await DG.reset();", target='#cPanel > .card.sys', anchor='tr')

add(id='sync-chip', group=G, title='Sync chip',
    where='Business system card, after the name',
    before='"Synced 18 Oct · Sync #47" text line.',
    now='A pill that says the sync state. Green "Sync: 18 Oct" when up to date; yellow "N new commits" when the repo has moved on. Click it to resync (green) or to see the new commits (yellow).',
    specs=['Height 18–20px, padding 0 6px, radius 9999px, 12px text',
           'Green: bg rgba(52,199,89,.16), text dark #B3EFBD / light #00400B',
           'Yellow: bg rgba(255,204,77,.16), text dark #FFE299 / light #4A3500'],
    tech=['.v162-sync (.ok / .warn) inside .sys-h; state read from the rail sync tooltip'],
    go="await DG.reset();", target='#cPanel .card.sys .v162-sync', anchor='tr')

add(id='search', group=G, title='Search bar',
    where='Business system card',
    before='Square field with a "/" shortcut hint and a focus underline.',
    now='A round pill on the canvas colour. No "/" hint, no underline when focused.',
    specs=['Height 32px, radius 16px, padding 0 10px 0 11px, gap 8px, icon 16px',
           'Background: dark #000000, light #EEEEEE (= canvas); text 14px; placeholder tertiary text'],
    tech=['#cPanel .card.sys label.field > svg + #cqPins + input#cq (.kbd hidden)',
          'All inputs inside search fields: box-shadow, border-bottom and outline none in every state'],
    go="await DG.reset();", target='#cPanel .card.sys label.field', anchor='r')

add(id='search-chip', group=G, title='Contextual search (pinned chip)',
    where='Search bar, after you open a layer or item',
    before='The search icon hid and blinked back on each redraw; the placeholder stayed.',
    now='Opening a layer (e.g. Use cases) pins it in the search bar as a chip: search icon, then the chip (name + ×), then the caret. The placeholder hides, so typing searches inside that layer. Clicking anywhere in the bar puts the caret right after the chip. × clears the context.',
    specs=['Chip 24px high, padding 0 4px 0 8px, radius 9999px, 14px text; background dark #2B2D33, light #FFFFFF (light adds 0 1px 3px rgba(0,0,0,.08))',
           'Gap 8px icon → chip → input; input min width 24px; chip max width = bar − 64px, long names end in "…"'],
    tech=['label.field.fb7-pinned; chip #cqPins .cq-pin.cur (.v162-t name, .v162-x clear); placeholder made transparent; mousedown on the bar focuses #cq and moves the caret to the end'],
    go="await DG.reset(); await DG.nav('uc');", target='#cPanel .card.sys #cqPins', anchor='br')

add(id='levels', group=G, title='Levels bar L0–L4',
    where='Business system card, under the search',
    before='A level slider floated on the canvas (right side, later in the left tool column).',
    now='A segmented bar L0 L1 L2 L3 L4 inside the card. It only appears when a use case is selected or you are inside a level; the card grows to show it and shrinks when it goes.',
    specs=['Bar 36px: 2px inset all round, 2px between segments, segments 32px, radius 9999px',
           'Dark: bar #202226, active #34373E with white text, others #B4B6BC',
           'Light: bar #EEEEEE, active #FFFFFF with #141414 text + card shadow, others #52525B',
           'Text 14px/20px medium, active semibold',
           'Appear/disappear: height 0 ↔ 36px and margin-top 0 ↔ 8px with opacity, 320ms cubic-bezier(.22,1,.36,1)'],
    tech=['.v162-lv (role=tablist) with buttons [data-v162l=0..4] → setLevel(n); ←/→ keys move',
          'Visible when S.side.v==="level" or (S.side.v==="item" && selection is a use case): card gets .v163-lv-on',
          'Animation runs from JS (Web Animations), with state kept outside the card element, because the sidebar redraw replaces the card; if it is replaced mid-way, the new bar continues from the same time'],
    go="await DG.reset(); await DG.uc('Complete Checkout');", target='#cPanel .card.sys .v162-lv', anchor='r')

# ---------------------------------------------------------------- 4 · navigation
G = 'Navigation'
add(id='nav-list', group=G, title='Navigation links',
    where='Navigation card, left column',
    before='Grouped list with folding headings, counts next to the name, purple selected bar, mixed icon set.',
    now='Five fixed groups, no folding: Review (Questions) · Business domain (Galaxy, Stories, Channel apps, Use cases, Bounded contexts) · Integrations (Contracts, Consumers, Connections) · Code (Repositories, Packages, CI/CD and tests) · Cloud (Workloads, Sandboxes). Counts sit flush right. "Change specifications" is hidden; "Snapshots" is renamed "Sandboxes".',
    specs=['Rows: 4px from the card edge, padding 6px 8px 6px 12px, min height 34px, radius 8px, icon 18px, gap 12px, 1px between rows',
           'Group headings: 12px semibold secondary text, padding-left 16px (lines up with the icons)',
           'Hover: dark #202226, light rgba(0,0,0,.04). Selected: dark #24262A, light rgba(0,0,0,.06). No side bar, no stroke',
           'Counts: pill 20px high, min width 22px, padding 0 7px, flush right'],
    tech=['Rows .row.fnv-i[data-nvp=key] (.fic icon, .nm name, .count); headings .fnv-sec; folding disabled (clicks on headings swallowed)'],
    go="await DG.reset(); await DG.home();", target='#cPanel .row.fnv-i', anchor='r')

add(id='icons', group=G, title='Icons: Untitled UI',
    where='Navigation, card buttons, tools pill, menus',
    before='Mixed hand-drawn icons.',
    now='Every shell icon comes from the Untitled UI pack in Figma (stroke 2, 24 grid). Exceptions kept on purpose: the use case oval and the comments icon stay the original Codona ones; bounded contexts use a puzzle piece; repositories use a Git icon.',
    specs=['Nav icons 18px; search icon 16px; tool icons 20px',
           'Map: Questions message-question-circle · Galaxy atom-01 · Stories play-square · Channel apps monitor-01 · Bounded contexts puzzle-piece-01 · Contracts brackets · Consumers log-in-04 · Connections link-03 · Repositories git-branch · Packages package · CI/CD refresh-cw-05 · Workloads cloud-01 · Sandboxes camera-01'],
    tech=['html.uui; icons swapped from window.UUI_ICONS (paths exported from Figma section 11004:158470); injected svgs carry class "uui"'],
    go="await DG.reset();", target='#cPanel .row.fnv-i .fic', anchor='l')

add(id='detail-left', group=G, title='Item detail opens in the left column',
    where='Left column, after clicking an item',
    before='Details opened in a panel on the right of the canvas.',
    now='Clicking an item replaces the list with its detail in the same column, with "← Go back" on top. Back returns to the list where you were.',
    specs=['Back row: 13px medium secondary text, arrow 16px, padding 12px 16px 4px'],
    tech=['body.ld-on: #cxItem positioned over #cBody (list hidden, not removed); .ld-bar .ld-back'],
    go="await DG.reset(); await DG.uc('Complete Checkout');", target='.ld-bar .ld-back', anchor='r')

add(id='arrows-left', group=G, title='Expand arrows on the left',
    where='Every foldable group in lists (use cases by context, packages…)',
    before='The fold arrow sat at the right end of the group row.',
    now='The arrow sits on the left, before the name, on the same vertical line as the row dots below it.',
    specs=['Arrow box 16×16px, gap 8px to the name, tertiary text colour'],
    tech=[':is(.cx-gh, .grp-tg) > .r gets order:-1; packages .pkv-tog .chev order:-1'],
    go="await DG.reset(); await DG.nav('uc');", target='#cBody :is(.cx-gh,.grp-tg)', anchor='l')

add(id='pkg-versions', group=G, title='Package versions without arrows, in a recessed box',
    where='Packages list, open a package',
    before='Each version row had its own arrow, and a full-height bar marked the open package.',
    now='Version rows have no arrow (they open the version; they do not fold). The open package shows its versions in a recessed box inset from the card.',
    specs=['Box: 8px in from the card left, right and bottom; radius 12px',
           'Dark box = canvas colour; light box #F4F4F4 with inset 0 2px 5px rgba(23,33,53,.063), inset 0 −1px 3px rgba(23,33,53,.035)',
           'Version rows padding 4px 6px 4px 32px; hover = surface colour; selected = selected colour'],
    tech=['#pkRows .pkv.open .pkv-box; .pkv-ver .chev hidden'],
    go="await DG.reset(); await DG.nav('pkgs'); await DG.wait(300); DG.click('#pkRows .pkv-h');", target='#pkRows .pkv-box,#pkRows .pkv', anchor='r')

# ---------------------------------------------------------------- 5 · canvas
G = 'Canvas'
add(id='dots', group=G, title='Dot grid that loops when you zoom',
    where='Every zoomable canvas (Galaxy, levels, flows, contract map, data store, org chart, workloads)',
    before='Static dots: 2px every 18px, white 10%. The grid stayed fixed while the content zoomed and panned.',
    now='The dots move with the canvas and loop like Miro: as you zoom in the gap grows from 32px to 64px; in the second half of that, new dots fade into the gaps (never on top of old ones); at 64px the grid is exactly 32px again, so it never resets visibly. Same in reverse when zooming out.',
    specs=['Dot 2px (radius 1px), base gap 32px',
           'Colour: dark white 16% rgba(255,255,255,.16); light black 16% rgba(0,0,0,.16)',
           'Screen gap s = 32 × 2^frac(log2 zoom)  →  s ∈ [32, 64)',
           'In-between dots: three offset grids (s/2,0), (0,s/2), (s/2,s/2) with opacity t = smoothstep(.45, 1, frac(log2 zoom))',
           'Grid origin = the world origin of the canvas, so dots stick to the content while panning'],
    tech=['One background per canvas, four layers: radial-gradient(circle at 1px 1px, colour 1px, transparent 1.6px), background-size s×s, positions offset by the camera x/y mod s',
          'Camera read every frame from the zoom transform (d3.zoom __zoom; SVG via getScreenCTM) and only repainted when it changes',
          'Colour, size and base gap are read from the canvas CSS, so dark/light switch automatically',
          'Production: do this in the canvas renderer (draw dots in a canvas/WebGL layer under the graph) rather than CSS backgrounds'],
    go="await DG.reset(); await DG.home();", target='#cStage', anchor='tl')

add(id='chat', group=G, title='Syntroper chat: bar → card → side panel',
    where='Bottom right of the canvas',
    before='Chat opened as a panel that pushed the canvas.',
    now='A slim "Ask Syntroper anything…" bar floats bottom right. Click it and the chat card grows out of the bar. "Open in side panel" turns the same card into a full-height panel on the right. Both float over the canvas; nothing is pushed or resized.',
    specs=['Slim bar: pill, floating card colour + shadow (light uses the card shadow)',
           'Card and side panel: radius 20px, 12px from canvas edges',
           'Grow/shrink is a clip-path animation from the bar\'s rectangle to the card\'s'],
    tech=['#f4Bar (slim bar), #aiChat.aichat; body.aic-card / body.aic-side for the two modes',
          'Size set with !important; the motion animates clip-path (Web Animations), so layout never jumps',
          'Header: chat picker, new chat, more, side-panel toggle, minimise'],
    go="await DG.reset();", target='#f4Bar', anchor='l')

# ---------------------------------------------------------------- 6 · colour and controls
G = 'Colour and controls'
add(id='dark', group=G, title='Dark mode colours (Black Graphite)',
    where='Everywhere in dark mode',
    before='Navy dark theme with purple accent: canvas #060B15, cards #131620, surface #1D212D, border #1C202C, text #FFFFFF / #A3A7B5 / #778196, accent #624ED5.',
    now='Neutral "Black Graphite" from the Figma gray ramp; white is the accent. Full before/after table in the spec.',
    specs=['Frame + sidebar #131417 · canvas + breadcrumb #000000 · cards/menus #131417',
           'Input/raised #202226 · selected/hover #24262A · border #2B2D33 · strong border #41444C',
           'Text #F5F5F5 / #B4B6BC / #92959D',
           'Primary action #FFFFFF (hover #E4E4E7) with #000000 text',
           'Card shadow 0 8px 20px rgba(0,0,0,.33)'],
    tech=['All V2 colours are --v2-* tokens on html.cv2 body:not(.light); design-system variables (--canvas, --panel, --surface…) are mapped onto them'],
    go="await DG.reset(); await DG.theme('dark');", target=None, anchor='tl')

add(id='light', group=G, title='Light mode colours',
    where='Everywhere in light mode',
    before='Figma Mapped Light with purple accent: canvas #F5F5F5, cards #FFFFFF, border #E4E7F0, text #131620 / #3A3D46 / #60636B, accent #624ED5, drop shadows.',
    now='Neutral light: white frame, light grey canvas, white floating cards with a soft layered shadow; #141414 is the accent.',
    specs=['Frame + sidebar #FFFFFF · canvas + breadcrumb #EEEEEE · cards/menus #FFFFFF',
           'Input/raised #F4F4F4 · selected #F4F4F4 · nav hover rgba(0,0,0,.04) · nav selected rgba(0,0,0,.06) · border #E3E3E3',
           'Text #141414 / #52525B / #71717A',
           'Primary action #141414 (hover #1C1C1C, pressed #393939) with #FFFFFF text',
           'Card shadow inset 0 0 0 1px #F9F9F9, 0 2px 4px -1px rgba(37,37,37,.055), 0 12px 28px -9px rgba(37,37,37,.104)',
           'Menus/popovers shadow inset 0 0 0 1px #F9F9F9, 0 3px 8px -2px rgba(37,37,37,.072), 0 22px 45px -12px rgba(37,37,37,.159)',
           'Active business system in the rail: #141414 ring'],
    tech=['html.cv2 body.light tokens + the Light v3 layer (html.fv3)'],
    go="await DG.reset(); await DG.theme('light');", target=None, anchor='tl')

add(id='buttons', group=G, title='Buttons are pills; primary is white / black',
    where='All text buttons (Accept, Explore implementation, New use case…)',
    before='8px radius; primary button purple #624ED5.',
    now='Every text button is fully rounded. Primary = white with black text in dark, #141414 with white text in light. Secondary = no fill + 1px border; tertiary = text only. Icon buttons keep their small radius.',
    specs=['Button 32px high, padding 0 12px, gap 6px, 14px semibold, radius 9999px (Figma radius/full)',
           'Dark primary #FFFFFF / hover #E4E4E7 / pressed #B4B6BC, text #000000',
           'Light primary #141414 / hover #1C1C1C / pressed #393939, text #FFFFFF',
           'Icon buttons radius 6px'],
    tech=['.btn, .pk-btn, .nv-create, .selbtn, .wl-add, .cx-send → border-radius 9999px; .btn.primary colours from bg/primary-action tokens'],
    go="await DG.reset(); await DG.uc('Complete Checkout');", target='#cxItem .btn.primary,.btn.primary', anchor='tr')

add(id='controls', group=G, title='Checkboxes, radios, toggles, selected tabs',
    where='Filters, checklists, settings, tabs',
    before='Checked/active state in purple #624ED5.',
    now='Checked / on / selected uses the primary action colour: white in dark (with black tick), #141414 in light (with white tick). Focus ring stays purple.',
    specs=['Checkbox checked = bg/inverse (dark #FFFFFF, light #000000/#141414); tick = text/on-primary-action',
           'Selected tab / toggle = same primary action colour; counts on selected chips inverted'],
    tech=['Figma components rebound to bg/primary-action / text/on-primary-action (Button, Split, Social radius, button-large, toggle, Radio, Checkbox, Icon button colours)'],
    go="await DG.reset(); await DG.uc('Complete Checkout'); await DG.level(1);", target=None, anchor='l')
