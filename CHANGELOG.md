# Syntroper prototype · changelog

A running log of what changed, newest first. Each entry lists what changed, where it lives in the source, and what was or wasn't verified.

Build chain after any source change:

```
cd source
python3 build_flat_light.py && python3 build_v2.py && python3 build_onboarding.py && python3 build_index.py
```

FB226 adds a step before that chain when the Galaxy engine changes: `python3 build_galaxy_explorer.py` (it writes `source/fb226_galaxy.page.html`, which `build_v2.py` packs).

---

### FB233 · Settings clean-up, black pill toggles + sliding tabs, Galaxy chat room row + checkbox filters, forgot password + strength meter (18 Dec, Hamza)

- **Pill toggles on #131417** (levels bar, Billing › Plans Monthly/Yearly, workload environment switch): track #000, active chip #34373E. Dark only.
- **Sliding indicator** on every pill toggle (levels bar, Billing, Workloads) and every underline tab row in settings (Activity, Billing, Sources detail): one fill or underline slides 280 ms, the same as Choose your plan. It remembers its last spot when a page redraws the group. Reduced motion turns it off.
- **Settings inputs:** every field inside org/account settings and their dialogs is #000 with a #24262A stroke (#34373E on hover).
- **Teams:** Expand all is gone. Search teams sits in the header before Invite members, and it now filters the table (it didn't before). It's hidden in Canvas view.
- **Activity:** search on the left, All time / Type / People / Team (and Clear all) on the far right.
- **My account:**
  - No Verified chip, no "Owner in Square · member of 3 organizations · joined Oct 2026" line.
  - The "One profile, every organization" note has a Got it button. It hides the note for the rest of the visit.
  - Full name · Job title · Email in one row. Display name removed. Time zone · Language in one row. "Activity, sync times and digests use this." removed.
  - Organizations: "3 organizations associated with this email", no row lines in the table.
- **Security › Delete account:** one full-width card with the red chip fill (rgba(240,68,56,.14)). The button is live and explains that ownership must be transferred first.
- **Themes:** the galaxy is gone from the three previews, and they're black, white and grey only.
- **Galaxy use case detail** (fork): a "Chat room" fact row with 4 avatars and a "+3 new messages" DS tag that opens the room. The "Browse catalog · chat" card is removed. The tag wraps under the avatars when the column is narrow.
- **Galaxy Connections / Related:** no purple line on the left of rows.
- **Galaxy list filters** (fork): per-list filter sets rebuilt from Codona V2 old, with square checkboxes. OR within a section, AND across sections, with counts, Clear all and Done. Two bugs fixed: FB162 rounded every `.ck` (so they looked like radios), and the menu closed after each tick.
- **How to read the galaxy:** no bold, 12 px between items, smooth open/close (~320 ms).
- **Onboarding** (fork):
  - Forms are 460 px wide (was 500).
  - The divider reads "OR".
  - Choose your plan has a Back button under "Billed securely through Stripe".
  - Forgot password: with an email typed it goes straight to "Check your email". Empty, it asks for the email first. "Open reset link" stands in for the email and leads to Set a new password, which returns to Log in with a toast.
  - Password strength bar (red / orange / green) plus 5 ✓/✕ criteria under the password on Create account and Set a new password.
- **Edge cases:** content is one centred column, max 1160 px with 64 px side padding. That's the narrowest width that fits the 1040 px app mockups inside a stage.
- **Tabs:** Codona V2 old is hidden (`Codona_V2_Old.html` stays in the repo). Codona V2 · Free stays.
- Source: new `source/fb233.patch.html` (CSS + indicator script, appended in `build_v2.py`, `src-fb233` block + loader in `build_index.py`), `source/fb205_pages.js` (profile, security, themes `skel`, teams, activity, `note233`), `source/galaxy_g8embed.js` + `source/fb226.src.html` (`roomFact`, `FX`/`FSETS`, `.g8cb`, `keep()`), `source/onboarding_journey.src.html` (`forgotView`/`sentView`/`newpwView`, `pwMeter`, `.pback`), `source/edge_cases.src.html`. Built: full chain plus `build_galaxy_explorer.py`.

**Verified (headless Chromium 1440×900, no page errors):**
- Settings fields compute rgb(0,0,0) with a 1 px #24262A inset stroke on Teams, Activity and My account.
- The Activity underline slid from x 114 to 125 mid-transition. The levels bar track is #000, its chip is #34373E, and it slid on L0→L2.
- The Plans toggle track is #000 and its fill #34373E.
- Got it removes the note. "pay" in Search teams leaves 1 row.
- Galaxy filters: 240 → 38 → 80 → 46 use cases.
- Onboarding: meter Very weak → Weak → Strong, and both forgot-password paths work.
- Screenshots looked at: My account, Teams, Security, Themes, Activity, Edge cases at 2000 px, use case sidebar.

**Not checked:** light mode for any of this, the workload environment switch slide, plan Back from setup, reduced motion.

---

### FB234 · Edge cases 92–182, collapsible index, no meter icon; plan cards without stroke (18 Dec, Hamza)

- **91 new edge cases (92–182)** in the Edge cases tab, in 11 new categories. Loading (skeletons, staged heavy-diagram load, slow load, one card failing, button busy, load more, image fallback, empty filters). Connectivity (slow, queued send, reconnecting, offline first load). Errors ours vs third party (Stripe down, email down, save timeout, rate limit, server field errors, one error layout). Duplicates (name taken, pending invite, bulk invite summary, same service from two sources, shared repo, saved card). Success (saved + Undo, delete Undo, invites sent, source connected, partial bulk, copied). Permissions + plan (member paywall "Ask an owner", role check before plan, viewer tooltip, hide vs disable rule). Billing plan moves (free → paid success, prorated upgrade, choose who keeps access on Free, monthly ↔ yearly, resubscribe, seat floor, only card, bounced billing email, abandoned checkout). Forms and auth (email format, existing account, work email, password checklist, mismatch, wrong password, lockout, forgot password, expired link, link Google account, required fields + summary, character limit, taken address, upload errors). Connecting and importing (AWS stack stuck, partial AWS Organizations, partial permissions, Azure Reader role, disabled subscription, GitHub SAML, GHES unreachable, huge repo/submodules, blocked pop-up, cancel import, second AWS account on Free, no use cases found). Chat (no sources, suggestions, interrupted, stopped, not sent, too long, locked/deleted citations, clarify, out of scope, stale data, feedback, history error, attachments, delete, share). Chat actions / MCP, marked Later (confirm card, typed confirm for destructive, blocked by role, progress + Undo, other org).
- **Left index:** every category collapses and expands, with Collapse all / Expand all and a count per category. Rows and headers are pills.
- **Meter icon removed** from the page (seat and sandbox chips are plain text, the usage card has a progress bar). Every button is a pill, including the Stripe-side ones. Captioned items line up with uncaptioned neighbours.
- **Onboarding › Choose your plan:** no stroke on Free, MSP Pilot and Enterprise (selected included). Only the popular card keeps its moving gradient stroke. Source: `source/onboarding_journey.src.html` (FB234 rule after FB227's).
- Source: `source/edge_cases.src.html` (S3 array + CSS). `index.html`: only the `src-edge` and `src-onboarding` blocks were swapped.

**Verified (headless Chromium 1440×900):** 182 items, no page errors, no square buttons, collapse all → expand one works. Screenshots: 93, 128, 164, 181, index. The onboarding plan cards compute `box-shadow: none` on all four, with the popular card's stroke drawn by `.spl-glow::before`. **Not checked:** light theme for 92–182.

---

### FB232 · Galaxy breadcrumb keeps every step; DS tag chip for "Update available" (18 Dec, Hamza)

- **Breadcrumb** (both crumb bars in Codona V2): it now reads Square / Galaxy / list / every item you followed / current item, e.g. "Square / Galaxy / API calls / Browse catalog / Catalog". Following a link no longer replaces the last crumb. Galaxy, the list and each earlier item are clickable. Clicking an earlier item goes back to it and drops the crumbs after it.
- **External packages "Update available":** now the DS tag. That's bg/accent-subtle (#624ED5) at 32%, text/on-accent-subtle, 18 px high, 6 px side padding, full radius, medium 12/18. The text hex is #D3CCFF, read by eye from the Figma tag. Swap it if the token says otherwise. Light: #624ED5 at 16% with #3B2D99.
- Source: `source/galaxy_g8embed.js` (`crumbs`, `toTrail`), `source/fb226.src.html` (crumb `data-i`, `[data-g8c=trail]`, `.pkg-update-badge`). Built: `build_galaxy_explorer.py`, `build_v2.py`, `build_index.py`.

**Verified (headless Chromium):**
- The crumb grows API calls → Browse catalog → Catalog → Browse catalog.
- Clicking the first Browse catalog crumb goes back to it, and Galaxy goes home.
- The chip computes rgba(98,78,213,.32) / rgb(211,204,255), 18 px.
- No page errors.

**Not checked:** a very long trail overflowing the crumb bar.

---

### FB231 · Galaxy use cases: chat room, Explore implementation / Show evidence, Steps summary, levels; sliding tabs (18 Dec, Hamza)

- **Use case detail** (Codona V2 Galaxy sidebar): under the facts, it now has the extras Codona V2 old had.
  - **Chat room card:** "‹use case› · chat", 4 people.
  - **Buttons:** **Explore implementation** (primary, opens Level 1) and **Show evidence** (opens the code evidence file).
  - **Steps summary card:** sparkle and gradient, with an "Open sequence steps" button that opens Level 4. The text is built from the galaxy data: persona, apps, context, an API chip, the reached-context chips and the integration counts.
- **Test data:** Complete Checkout is the only use case with modelled levels, room and evidence, so every use case opens those.
  - **Levels bar:** L0–L4 shows in the business-system card for every use case or API picked in the galaxy. Going back to L0 returns to the same galaxy use case.
  - **Room:** opens Complete Checkout's room in the sidebar. Its back button returns to the galaxy use case.
- **Tabs** in galaxy details: one underline that slides to the picked tab (280 ms) instead of jumping.
- Source: `source/galaxy_g8embed.js` (`ucExtras`, `stepsSummary`, `isUc`), `source/fb226.src.html` (`G8_UC`, `paint.lv`/`paint.room`, `[data-g8room]`, `[data-g8lv]`, `.g8ind`), `source/fb163.patch.html` (`ucSelected` also true for `window.G8_UC`). Built: full chain plus `build_galaxy_explorer.py`.

**Verified (headless Chromium 1440×900):**
- Browse catalog shows the levels bar and all three extras.
- L1 opens the Complete Checkout context map, and L0 returns to the Browse catalog detail.
- The room opens and its back button returns to the galaxy detail.
- The tab underline slides.
- No page errors. All index tabs load.

**Not checked:** light mode, Show evidence's file panel visually.

---

### FB230 · Onboarding: wider forms, multi-email invite, green finish; sliding plan toggle; walkthrough card (18 Dec, Hamza)

- **Onboarding forms:** every screen is 500 px wide (was 400), from sign up through to the Ready step, so the buttons always sit in the same place. "Your business system is ready" fits on one line. The "Choose your plan" lead is one line at 1440.
- **Invite by email:** the field takes several addresses.
  - Comma, space, semicolon or Enter turns what you typed into a chip with ×. Pasting a list does the same.
  - Backspace on an empty field removes the last chip. There's no validation (FB170).
  - The field grows down as chips wrap, while Role and Invite stay top right.
  - Invite (or Continue) adds every chip in one go, up to the seat limit. On Free, past the limit the upgrade gate opens and the extra chips are dropped.
  - 32 px of space before "Invited members".
- **Scan finish:** when mapping completes, the ring around the source icon turns the same green as the done ticks (text/success) for the ~0.9 s before Ready.
- **Monthly / Yearly** (`plans.js`, so onboarding, Codona V2 Billing › Plans and Edge cases): one fill that slides between the two (280 ms) instead of jumping. "Save 20%" stays inside Yearly. Reduced motion switches the slide off.
- **V2 walkthrough card:**
  - Step dots replace "N of 7", and the dots row at the bottom is gone.
  - "Skip all" sits on the left, with Back and Next on the right.
  - The highlight ring no longer travels between targets. It appears at the new one with a fade and slight settle (260 ms).
- Source: `source/onboarding_journey.src.html` (`mchips`/`chipIn`/`paintChips`/`invite`, FB230 CSS), `source/plans.js` (`spl-ind`, `placeSeg`, `SEGFROM`), `source/fb163_es.src.html` (`tour()`, `.ring.f230`). Built: `build_onboarding.py`, `build_v2.py`, `build_index.py`.

**Verified (headless Chromium 1440×900):**
- The plan lead is one line, and the toggle fill moves across over ~250 ms.
- 5 chips made the field grow, with Role and Invite still top-aligned. Backspace removed the last chip.
- Invite added 4 members at once.
- The scan ring turns green, and the Ready title is on one line.
- Walkthrough: 7 dots on top, none at the bottom, Skip all on the left, the ring fades in.
- No page errors.

**Not checked:** light mode; the toggle in V2 Billing and Edge cases (bundled, not opened); the Free seat limit with chips; reduced motion.

---

### FB229 · Secondary buttons filled with #131417 (18 Dec, Hamza)

- Outlined (secondary) buttons in dark mode now have a bg/panel fill (#131417) behind their stroke, so they no longer look like input fields. Hover and press are unchanged: #2B2D33 in onboarding, and V2's own hover. Light mode is unchanged: white in onboarding, V2 as before.
- Where:
  - Onboarding `.btn.secondary` (Skip for now, Connect, Upgrade, Upload logo …).
  - Every Codona V2 tab: outlined `.btn` that isn't primary, ghost, danger or link.
  - Codona V2 old is frozen and keeps the old look.
- Source: `source/onboarding_journey.src.html` (`--sbtn`), `source/fb161_buttons.patch.html`. Built: `build_v2.py`, `build_onboarding.py`, `build_index.py`.

**Verified (headless Chromium):** Skip for now reads rgb(19,20,23) normally and rgb(43,45,51) on hover. V2 `.btn` / `.btn.sm` read rgb(19,20,23), and primary is still white. **Not checked:** every dialog one by one. Inside cards that are already #131417 the fill is invisible, which is expected.

---

### FB228 · Onboarding: de-blur between pages, Invite members to your org (18 Dec, Hamza)

- **Page transitions:** a change of screen type now blurs and fades the whole page out (320 ms, blur 10 px, scale .985), and the new page comes into focus (560 ms, from blur 14 px, scale 1.015). This covers sign up → Check your email → Choose your plan → Set up your organization, and Back along the same path. It uses View Transitions, with a CSS fallback on `#app` where the browser lacks them. Steps inside setup keep the FB227 lift-and-rise. Reduced motion switches both off.
- **Invite step:**
  - The title is "Invite members to your org".
  - The seat count starts at "0 of 5 seats used" (or 0 of 20), counting invites only.
  - There's more room under the paragraph.
  - The invite row (email · role · Invite) comes first. The seats row (ring · "N of 5 seats used" · Need more seats?) sits under it.
- Source: `source/onboarding_journey.src.html` (`render` → `paintNow`, `lastView`, FB228 CSS, `seats`/`invite`). Built: `build_onboarding.py`, `build_index.py`.

**Verified (headless Chromium 1440×900, Paid + Free):**
- The view transition runs 4 times on the way to setup, and the mid-transition frame is blurred.
- The invite screen reads 0 of 5 / 0 of 20, and 1 of 5 after one invite.
- No page errors.

**Not checked:** the CSS fallback path (the test browser has View Transitions), light theme.

---

### FB226 · Codona V2 Galaxy = V8 Sidebar diagram, V8 data in the V2 sidebar, legend card, Codona V2 old tab (18 Dec, Hamza)

- **Backup:** new tab **Codona V2 old** (`Codona_V2_Old.html`, `#v2-old`). It's a frozen copy of Codona V2 from before this change, a static file that no build rewrites.
- **Galaxy:** the V2 canvas now shows the V8 Sidebar diagram (V7 engine, Structure lens only). It runs in an iframe on the canvas, so its CSS and globals can't clash with V2. It's transparent over the V2 dots, and the dots follow its camera. It's centred in the free canvas to the right of the sidebar, the zoom pill drives it, and the centre reads the business system name (Square).
  - Hover shows a one-line name chip.
  - Click selects and opens the detail in the sidebar. Esc steps back.
  - Leaving a detail or opening a list flies back to the whole map.
- **Nav (merged):**
  - **Business domain:** Galaxy, Actor personas, Channel apps, Use cases, Bounded contexts. Stories is hidden.
  - **Integrations:** Integrations, Integration points, APIs, API calls, Events, Partner APIs.
  - **Health:** Modern, Obsolete and Critical risk contexts.
  - **Code**, **Cloud** and **Review** are unchanged, except that Review shows only Questions.
  - Counts come from the galaxy, groups collapse as before, and V2 icons are reused (Actor personas uses the Untitled UI user icon). Rows with no icon show a coloured dot.
  - The Structure / Performance toggle, bundling slider, Colours and the keyboard hints are gone.
- **Lists:**
  - Layout is V2's own: Go back, "Title (n)", and a filter button with Health, Type (integration lists) and "Group by bounded context". Groups collapse, and there's a Collapse all button. There's no search field.
  - **Rows:** dot first, then the name, then one useful fact on the right ("110 use cases", "2 connections"). Integration rows show "Sender ▸ Receivers" on the far right, with a small filled triangle with rounded corners. The repeated type text ("API call", "Event") is gone.
  - **Bounded contexts** and the three Health lists use one card per context: name, DS chip on the right, and one line ("10 use cases · 26 connections").
  - Personas no longer list their apps.
- **Detail:**
  - The type label above the title is gone. The title has a DS chip with no dot (success, warning or danger subtle).
  - Below it: the sentence, then a plain facts list (grey label, white value). Use cases, Connections and Bounded contexts are rows in that list, not metric cards.
  - Tabs are underline only, with no side padding and no fill on the active tab.
  - The pin button flies to the item. The back button names where you came from.
  - Both breadcrumbs read "Square / Actor personas / Shopper", and the list segment is clickable. The search-bar chip × steps up one level.
- **Legend card:** "How to read the galaxy" floats bottom left, just right of the sidebar. It has 10 one-liners: purple = selected, white/lighter/grey = degree, green/orange/red = health, arcs, ticks, dotted orbits, cyan/pink/silver = type, filled/hollow = sends/receives, bundled curves, pin. The chevron collapses it.
- **External packages:** "Update available" is the DS purple chip (bg/tag-violet-subtle #19004A, text #D3BDFF; reversed in light).
- **Not in this change:**
  - **Empty-state files:** the layer turns itself off there (`window.V2_ES`), because their first-sync build-in animates the FB178 galaxy.
  - **Light mode:** the new galaxy is dark only.
  - **Collapsed toolbar:** it still shows the old Business domain and Integrations icons.
  - **Top search:** "Search business system" still searches the Square (Medusa) data, not the galaxy.
- **Gotchas:**
  - FB172 rewrites every "Use cases" in the sidebar to "Use case specs", so the galaxy's labels use a no-break space ("Use\u00a0cases").
  - V7's `show` is a `const`, so `galaxy_fast.js` can't wrap its hover. I tried exposing it: the overlay lost the dim and the purple selection, and the pointer got no faster, so that is left off.
- Source:
  - `source/galaxy_g8embed.js` (new; runs after `galaxy_v7.js`, no chrome, builds the sidebar HTML, `window.G8` API)
  - `source/fb226.src.html` (new; iframe, nav merge, list/detail card, crumbs, filter menu, legend, zoom pill, package chip)
  - `source/build_fb226.py` (new)
  - `build_galaxy_explorer.py` (writes `fb226_galaxy.page.html`)
  - `build_v2.py` (appends fb226 after fb210)
  - `build_index.py` (fb226 loader for V2 tabs, plus the Codona V2 old tab)
- The Explorer file is byte-identical.

**Verified (headless Chromium 1440×900):**
- Codona V2 and Codona V2 · Free standalone and in `index.html`: every nav list opens. Each list's first row opens its detail. Back, crumbs, the chip ×, Esc, the filter menu (Critical risk → 30 of 240), tabs, following a row inside a detail, canvas hover chip, canvas click → detail, zoom pill in/out/fit, legend collapse, purple package chips. No page errors.
- Codona V2 old and V2 · Empty cards load without the layer.

**Speed:** pan and zoom are fine, through galaxy_fast's compositor camera. Hover is the weak spot. In headless software rendering a hover costs about 50 ms against about 17 ms for the old canvas galaxy (the cost is SVG paint, not JS). Hover is now limited to one highlight per frame. If it feels slow on a real machine, the fix is a canvas port of V7, as FB182 did for V5. That is not done.

---

### FB227 · Onboarding: invite teammates with seats, smoother steps, land on V2 · Empty cards (18 Dec, Hamza)

- **Hand-off:** "Open Galaxy" now lands on **V2 · Empty cards** (index tab `#v2-empty-cards`, or `Codona_V2_Empty_Cards.html` on its own), for both Paid and Free. The walkthrough opens by default there, about 0.9 s after load. Untick Walkthrough in the TEST bar to hide it. It doesn't run in the onboarding Galaxy embed.
- **Choose your plan:** no white stroke round the picked card. The button already says which plan you're on.
- **Set up your organization:** the plan badge ("Founding Live Context · Paid monthly via Stripe · Change" and "Free · Free plan · Upgrade") is gone.
- **Payment successful:** the gradient tile is replaced by a 48 px green round check (bg/success-subtle + text/success, the same as done steps and success chips). This comes from `plans.js`, so Billing checkout in Codona V2 gets it too.
- **Connect your source of truth:** the heading breaks after "Connect your".
- **Invite teammates, redesigned:**
  - A seats row: a small ring that fills as you invite, "N of 5 seats used" (Free) or "N of 20" (Founding Live Context), with you counted as one seat. "Need more seats?" on the right opens the upgrade popup on Free, or an add-seats note on paid.
  - One invite row: a long email field, a short role select (Member, Admin, Viewer) and an Invite button. Enter also invites.
  - "Invited members" below: avatar initials, a name taken from the email, the email in grey, a role chip on the right and a ⋯ menu with "Cancel invitation". There are no dividers between people.
  - When every seat is used, the row is disabled and a hint explains how to get more.
- **Ready step:** "Your business system is ready". The Commerce platform card shows the Square mark (the same drawing as the V2 business-system logo, in text colour) with no tile or border.
- **Motion:**
  - Moving between screens: the old screen lifts and fades out (160 ms), then the new one rises in (360 ms). Redraws on the same screen, like inviting or connecting, don't animate.
  - Starting the scan: the Milky Way fades out while the dot grid and the Galaxy build-in fade in (700 ms), instead of a hard cut.
  - Reduced motion switches all of it off.
- Source: `source/onboarding_journey.src.html` (FB227 CSS block, `stepFx`, `seats`/`invite`/`memMenu`, `SQ_MARK`), `source/fb163_es.src.html` (`boot`), `source/plans.js` (`.co-ok`), `source/onb_uui_icons.js` (+chevron-down, +dots-horizontal). Built: `build_v2.py`, `build_onboarding.py`, `build_index.py`.

**Verified (headless Chromium 1440×900, Paid + Free):** each changed screen was screenshotted, including mid-transition frames. Seat limit on Free: 5 of 5 disables the invite. The hand-off opens Empty cards with the walkthrough open. No page errors. **Not checked:** light theme, the index-hub hash hand-off (standalone file only), the "Need more seats?" upgrade popup and paid seats dialog, keyboard use of the ⋯ menu, reduced motion.

---

### FB225 · Workloads test tab: 10 more sample workloads (18 Dec, Hamza)

- **Galaxy Explorer → Test · Workloads** now has 16 valid workloads plus the 3 broken ones. New: patient records (HIPAA, private-only FHIR), platform CI/CD across 3 accounts to a 3-zone EKS, multiplayer game backend (GameLift fleets in 3 regions), equities trading (MSK across 3 zones, FSx Lustre backtests), Windows ERP lift and shift (4 subnets per zone, Managed AD trust), warm standby DR (two mirrored regions, Route 53 ARC), lakehouse + Redshift with Oracle CDC, AI contact centre (Connect, Lex, Transcribe), event-driven microservices (4 bounded contexts, VPC Lattice, saga), smart factory (Snowball Edge, Panorama, Outposts, Wavelength). These use gaps of 96 px, per the prompt rule from FB217.
- Source: `source/workloads_lab/samples_more.mjs` (new), imported by `samples.mjs`. Run `node samples.mjs`, then `python3 build_galaxy_explorer.py`.

**Results (Test all):** 16 of 16 drew. 2 clean (DR, contact centre), 2 with 1 issue, the rest 2 to 13. Kit findings beyond label space: "no clean route" fallbacks in the HIPAA sample (Transit Gateway to a left-docked NLB), and "nodes overlap: igw × alb" in microservices, where the docked internet gateway lands on the ALB. The kit doesn't add padding for docks, so 48 px left padding is too little.

**Verified (headless Chromium 1440×900):** Test all, plus DR, microservices, factory and trading drawn and screenshotted. No page errors.

---

### FB222 · Galaxy colours panel shows where each colour is used (18 Dec, Hamza)

(FB221 was taken by another chat.)

- In the V7 Lenses and V8 Sidebar colours panels, hovering a colour row, focusing its picker or dragging it now sets the map to show where that colour is used the most, and the map changes live as you drag:
  - **API call / Event / Partner API:** switches to the Structure lens (type colours only show there), shows only that type's routes and zooms on the integration rings.
  - **Good / Warning / Critical:** shows only items at that health in the current lens and flies to the longest run of contexts with it. If more than half the contexts have it (Good, usually), it shows the whole map instead.
  - **Selected:** draws the item you had selected before opening the panel as selected, or Shopper if nothing was selected.
  - **Unrelated text:** selects that same item (or Support) and zooms in, so the dimmed names fill the screen.
- A "Showing: …" line under the swatches says what is on the map. Recolouring is throttled to one frame, and the camera only moves when you switch to another colour, not on every drag step.
- **Fix:** hex codes are shown in lower case. The Inter sentence-case rewriter was turning "#FFA53D" into "#Ffa53d".
- V8: the colours view no longer redraws itself while you drag, which used to close the picker.
- Source: `source/galaxy_v7.js` (`colourContext`, `wireColours`, `quietLens`, `healthSpot`), `source/galaxy_v8.js` (`coloursView`, recolour wrapper). Built: `build_galaxy_explorer.py`, then `build_galaxy_v7_guide.py` so the guide page gets the same engine.

**Verified (headless Chromium):** in V7 and V8, hovering Event, then Warning, then a changed Warning value, then Selected gives the expected map each time, with no page errors. The V7 Cards tab still loads. **Not checked:** the native colour picker itself, which headless can't open (tested with input events).

---

### FB221 · Bring your team in: one dialog with a team name + searchable member picker (18 Dec, Hamza)

- **V2 · Empty cards** (and the guide/floating checklists that use the same flow): "Create team" and "Invite teammates" now open one dialog. It has a **Team name** input, a **Members** heading with an "N selected" count, a round search ("Search people in Square") and a checkbox list of 12 people in the organization (avatar, name, email). The search filters by name or email and keeps what you ticked. If nothing matches, it says "No one in Square matches that search". The list has a fixed height, so the dialog doesn't jump while you filter. There are no dividers between the people.
- The button reads "Create team · N members" (or "Add N members" when the team already exists). The only check is that the team has a name. You can create it with nobody ticked, and the card then offers "Invite teammates", which reopens the same dialog with the name and your picks filled in.
- The card reads "Checkout · 2 members added." once done. Checklist hint: "Pick people in Square". The old email + role invite form is no longer used (`inviteDlg` is left in place but has no callers).
- Source: `source/fb163_es.src.html` (teamDlg, ORGM, memCount, CSS `.es-mem/.es-ms/.es-av`), `source/build_v2.py` (`search-sm` added to ES_NAMES). Full chain built.

**Verified (headless Chromium 1440×900):** dialog renders, ticking updates the count and the button, search "ma" leaves Maya Chen + Omar Haddad, and Create completes the card. No page errors. **Not checked:** light theme, keyboard-only use of the list. The checkboxes are round because of a global Codona rule, the same as in the Select repositories dialog.

---

### FB220 · Galaxy Explorer: "V7 Cards" catalogue tab + "V8 Sidebar" tab (18 Dec, Hamza)

(FB218 and FB219 were taken by other chats today.)

- **V7 Cards** (`/galaxy-explorer#v7cards`): a gallery of every card V7 draws: 10 hover cards (persona, app, context, use case, API, integration point × API call / Event / Partner API, integration, Shift peek), 11 right-panel states (legend, each selected layer, panel after following a link, health list, colours), plus search results, the level toast and the lens key. Each card is shown in Structure and Performance, with where it appears and its format. The cards are made by V7's own `summary()` / `select()` at load time, so they follow any change to `galaxy_v7.js` after a rebuild. They're snapshots, so their buttons don't work.
- **V8 Sidebar** (`/galaxy-explorer#v8`): the V7 engine inside the Codona V2 frame (rail, crumb bar, zoom pill, chat bar). The floating aside, right panel and hover card are gone. The left sidebar has three states, like Codona: **nav** (lens toggle + key, Business domain / Integrations / Health / Map groups with counts, bundling slider, legend, colours) → **list** (rows of one layer, with a filter; the map dims to that layer, type or health) → **detail** (type, state chip, sentence, facts, metrics, degree key, tabs: Use cases / Connections, Connections / Related, or Route / Triggered by). Back walks the trail, and the pin flies to the item. Hovering a sidebar row lights it on the map. Hovering the map shows a one-line name chip only. The top search lists results in the sidebar, grouped by layer. Esc steps back.
- Source: `source/galaxy_v7_cards.js`, `source/galaxy_v8.js` (new; both run after `galaxy_v7.js` in the same page and replace its global functions `select/preview/locate/update/setLens/recolour`, so `galaxy_v7.js` is untouched), `source/build_galaxy_explorer.py` (`after_v7()`, 2 tabs after V7). Build: `cd source; python3 build_galaxy_explorer.py`. V1–V7 and Test Workloads pages are byte-identical to before.

**Verified (headless Chromium 1440×900):** both tabs load with no page errors. The catalogue renders all 24 entries with nothing empty. V8: nav → Bounded contexts list → Catalog detail → Connections tab → integration detail → Esc back to nav; Performance lens → Near SLA list; search "pay"; the canvas hover chip. **Not checked:** light theme, mobile width (V8 hides its sidebar under 950px and has no fallback), and the real Inter font (the sandbox falls back).

---

### FB217 · Galaxy Explorer "Test · Workloads" tab: live test bench for the AWS diagram kit (18 Dec, Hamza)

- **New last tab in `Codona_Galaxy_Explorer.html`** (`#workloads`). Canvas on the left, panel on the right with three tabs. Runs `packages/diagram-kit/dist/diagram-kit.iife.js` 0.1.0 exactly as shipped (the kit is not changed). Other tabs are untouched.
- **Sample workloads (9):** global storefront (2 regions × 2 AZs, EKS, Aurora Global, DynamoDB global tables), bank hybrid hub and spoke (on-prem over DX/VPN, Transit Gateway, 3 VPCs), wind farm IoT (no VPC, groups only), GenAI RAG (Bedrock as a glyph, no icon exists), live sport streaming (AZs without a VPC), multi-tenant SaaS. Plus 3 broken on purpose: invalid JSON, GPT mistakes, a different format. Each has Generate, Copy, Download, Edit. "Test all" builds every one and gives a report.
- **Your JSON:** paste, upload or drop a .json file. Live mode regenerates 0.7 s after typing, Ctrl + Enter generates. Code fences are stripped.
- **Format:** the spec explained, plus a "Copy GPT prompt" button (rules, all 307 icon keys, glyphs, a clean minimal example), icon keys, JSON Schema download.
- **Errors on the canvas:** JSON syntax (line, column, excerpt with a caret, hints), `validateAwsSpec` problems (each with a "did you mean" hint), crashes in validate, build, render or attach (with stack), a 20 s timeout (build runs in a Web Worker), page errors. "Copy for GPT" copies the errors as a fix-it message. **Auto-fix** repairs the usual GPT mistakes (icon aliases like s3/alb/sqs, made-up kinds and directions, unplaced or duplicate nodes, dangling edges, services+connections format) and lists every change. Layout issues (`world.issues`) show in a collapsible list where clicking one selects the line.
- Source: `source/workloads_lab/lab.src.html`, `source/workloads_lab/samples.mjs` → `samples.json` (`node samples.mjs`), `workloads_lab()` in `source/build_galaxy_explorer.py`.

**Found in the kit:** every valid sample draws, but all six have layout issues (2 to 17, mostly "label could not find free space" when cards are 32 to 56 px apart, plus a few "no clean route" fallbacks in the bank). `validateAwsSpec` throws a TypeError on a `null` node instead of returning a message.

**Verified (headless Chromium 1440×900, file://):** all 9 samples, auto-fix on both broken specs, Test all, the validator crash path, live editing, minimal example (0 issues), light theme. No page errors. **Not checked:** clipboard and download in a real browser, drag and drop, the Vercel deploy.

---

### FB219 · Settings clean-up: custom sync schedule, My account + Security, plan screen, paywall, focus and hover states (18 Dec, Hamza)

(FB217 and FB218 were already used by the Galaxy chats today.)

- **Sources detail:**
  - Sync (GitHub) and Scan (AWS) get a fourth option, **Custom**. You set a start date and time, and a repeat: Does not repeat, Hourly, Daily, Weekly or Monthly, every N hours/days/weeks/months. Weekly adds Mo–Su day buttons. You can also set an end: Never, On a date, or After N runs. A "Next runs" line under it shows the next 3 times in Karachi time and updates as you type. Switching the repeat resets N (6 for hourly, 1 for everything else).
  - Changing any of these enables Save and keeps your scroll position. Region add/remove and the External ID eye don't jump to the top any more either.
  - The GitHub and AWS logos are centred in their tiles. The page title no longer wraps under the logo.
  - The bodies (Overview, Permissions, Sync history) use the full page width; the 760px cap is gone.
  - No strokes between the Connection rows, the settings fields or the permission toggles, only spacing. The divider between Connection and Settings stays.
  - The branch selects (the "main ▾" pill in Repositories and Default branch) hide the native arrow and have an even 12/8px padding with a chevron.
- **Teams:** a checkbox column on every team row, plus select-all in the header (it goes indeterminate when only some are picked). Every person in an expanded team also gets a checkbox. Clicking the row still opens the member list. The row no longer uses `data-p171`, because fb171's handler would cancel the checkbox click.
- **My account:** "My profile" is now **My account** in the menu, the page title and the breadcrumb. A new **Security** item lists, in one column: Sign-in and security, Connected accounts, Where you're signed in, Recent sign-ins and Delete account. No dividers between the sign-in rows or the connected accounts. No rounded blocks around any section on My account or Security (the hero card too); sections are separated by space.
- **Choose your plan** (onboarding paid + free):
  - The screen is centred vertically.
  - The subtitle ("Context snapshot", "For small teams"…) sits 2px under the plan name.
  - The Popular pill is gone.
  - The footer reads only "Billed securely through Stripe".
- **No Geist Mono anywhere:** prices, plan cards, checkout, the paywall, IDs on Sources, workload code blocks and the Edge cases tab all use Inter (prices with tabular figures). The Geist font links are removed.
- **Paywall:** no "2 of 2" meter or lock tile. The hero is blank with a quiet indigo/orange wash. "Paid feature" is a pill with the upgrade card's moving gradient stroke (`.spl-glow`) and the filled bolt.
- **Focus + hover, Codona-wide:**
  - FB156 drew a 2px light underline under every focused input. It's gone. Fields now show one quiet 1px ring (#4A4D55 dark, #C9CBD1 light).
  - Codona's list-row hover (`.row:hover`) also hit the button rows in dialogs and workload panels (AWS Back/Next, Deploy, Share), which gave the grey strip. Those rows no longer highlight.
  - Light theme: inputs inside grey fields were painted white by FB162. They're transparent now.
- **Workloads › Totems:** the Totems and Connections headers each hold the title, a black round search and the New button on one row. The separate search row is gone.
- Source: `source/fb205_pages.js` (custom5/runs5/keep5, team checkboxes, PAGES.security), `source/fb205.patch.html` (FB219 block at the end), `source/fb171_pages.js` (nav + titles), `source/plans.js`, `source/onboarding_journey.src.html`, `source/fb207.src.html`, `source/fb171.src.html` + `source/edge_cases.src.html` (fonts). Full chain built.

**Verified (headless Chromium 1440×900):**

- GitHub and AWS Custom (daily, weekly + end date): next runs are correct.
- Logo tile 48px, mark centred (11px inset each side).
- Teams: row, person and header checkboxes work, and a row click still expands.
- My account and Security render.
- Plan screen is centred (content 141→759 of 900), the subtitle gap is 2px on all 4 cards, and no element uses Geist.
- Paywall for members and Azure.
- Team dialog input: 1px ring, no underline.
- AWS footer: no hover background.
- Totems headers stay on one row.
- Light theme of Sources custom.
- No page errors.

**Not checked:** light theme of Security / paywall / plan screen, the Edge cases tab visually, narrow widths. The Totems search placeholder truncates in the narrow Connections pane at 1440px.

---

### FB218 · Galaxy V7 guide: "Why it looks like this" + "Change colour" (18 Dec, Hamza)

- **New standalone page `Codona_Galaxy_V7_Guide.html`**, the V7 Lenses study with a pill bar at the bottom centre of the canvas. It isn't a tab in the Explorer yet, because another chat was editing the Explorer at the time (FB217 Workloads tab). It links back to `Codona_Galaxy_Explorer.html#v7`.
- **Why it looks like this:** a collapsible card with 10 expandable sections, outermost ring first: persona arcs (why Shopper is 17 arcs), app-orbit dots (dot = the app offers that use case), tick length (1/2/3 integrations) and colour per lens, short white API lines vs long context borders, context arc colour, the three inner rings (filled = sends, hollow = receives, empty stretch = no connection of that type), bundled routes + dotted bands, selection degrees, Performance spokes, the 12 o'clock gap. Numbers are live from the engine data. Each section has a "Show me" button that selects a real example. The card closes so the map is visible, and reopening it returns to the same section.
- **Change colour:** a live picker for the selection colour (`--sel`). Opening it selects Storefront. Chips switch the example between an app, a context, a use case and a persona. It has a hex field, 6 presets, contrast on the canvas, and a warning when the colour gets close to a health, type or white colour. Kept until reload.
- Moves `#v7toast` up to 84px so it clears the bar (on this page only).
- Source: `source/galaxy_v7_guide.js` (new, reads the engine globals and doesn't change the engine), `source/build_galaxy_v7_guide.py` (new: takes tab v7 out of the built Explorer and injects the guide). `galaxy_v7.js`, `build_galaxy_explorer.py` and the Explorer were not touched. Re-run `python3 build_galaxy_v7_guide.py` after every Explorer rebuild.

**Verified (headless Chromium 1600×1000):** every Show me button selects its example. Changing the hex recolours the Storefront orbit, the pin and the legend dot right away. All 10 sections render in both lenses. No page or console errors. **Not verified:** mobile layout, and whether the explanations read well to Arsalan.

---

### FB216 · Review guide 17 Dec handoff: settings nav bar, workloads, Integrate AWS, repositories sidebar, scrollbars (17 Dec, Hamza)

- **Development branch:** the review guide (`Codona_V2_Dev.html`, served as `index.html` on `development`) gets a "17 Dec 2026" day on top. Hamza set the scope, and only these items are in it: Codona V2 tab (17): the active bar moving between links in the organization settings and My account menus (FB203), workloads (frame FB210, panel, all 9 tabs, Share/Embed and Deploy, FB207/207b), the repositories list sidebar only (FB208), and scrollbars (FB204). V2 · Empty cards tab (9): Connect cloud → AWS and the Integrate AWS flow, step by step (FB202/204).
- **Not in the guide** (even though the build is the full 17 Dec version): Free plan, plan cards, Sources/Activity/profile/Themes/Teams, popups, status icons, Edge cases, Galaxy lenses. In the 16 Dec "Not in this handoff" list: "Connecting a cloud" is now "Connecting Azure", My account notes that the menu bar is in, and "Other studies" says the diagram kit is handed over separately.
- **New spec:** `CODONA_V2_HANDOFF_17_DEC.md`. The 15/16 Dec specs were regenerated, so their numbers follow the guide (the newer day sits on top).
- **New guide helpers** in `source/dev/dev_inner.html`: `DG.wl(tab)` opens Workloads on a tab, and `DG.aws(n)` walks the AWS flow n steps from the empty state.
- **Diagram kit hand-off:** `handoff/Syntroper_AWS_Diagram_Kit_0.1.0.zip` (source, tarball, demo, START_HERE.md). It is not committed.
- Source: `source/dev/entries_17dec.py` (new), `source/dev/entries_16dec.py` (OUT texts), `source/dev/build_dev.py`, `source/dev/dev_inner.html`. Built with `DEV_SRC` = the committed Codona_V2.html / Codona_V2_Empty_Cards.html from main f80998c, so other chats' uncommitted work (FB213 sources) is not in it.

**Verified (headless Chromium 1440×900):** all 26 new rows clicked from the guide. Every one finishes, and its target is on screen (the AWS steps land on Step 1 to Step 7 of 7). No page errors. **Not checked:** light theme of the new items, and the Vercel deploy itself.

---

### FB215 · Galaxy V7 Lenses tab, from Arsalan's 17 Dec review (17 Dec, Hamza)

- **New Explorer tab "V7 Lenses"** (`/galaxy-explorer#v7`), built on V6 Bundled. V1–V6 are byte-identical to before.
- **Purple (#8673F2, DS accent) = selected, nothing else.** A selected persona's whole arc, an app's whole orbit line, a context's arc and name, or a use case's label + tick + its dots on every app line all turn purple. First degree white, second 55%, third 30%. Unrelated items are 16% with grey regular-weight text, so contexts no longer outshine the use cases. The old white selection circle is gone.
- **Lenses replace "Connection type / Health":** Structure / Performance, with a three-line colour key under the toggle.
  - **Structure:** the integration rings move out to r150/196/242 (were 96/118/140), spokes become short stubs, and the bundled routes get the room. Context arcs + use-case ticks = strategic health (green modern/golden path · orange obsolete or off-standard · red critical risk). Dummy stacks: Ledger WCF/.NET 4.5, Shipping BizTalk 2013, Payments unpatched token library = red; Search, Loyalty, Tax, Analytics, Gift cards = orange.
  - **Performance:** V6's spokes come back (length = traffic on a log scale). Spokes, context arcs (running/degraded/down) and use-case ticks use SLA colours. The bundled background is off.
- **Interaction:** while something is selected, hover does nothing. Hold Shift to peek (the card says "let go of Shift to return to …"). Esc clears. Ctrl+scroll steps through 4 zoom levels around the selection and keeps it selected, with a toast (wheel throttled to 1 step / 420 ms). Selecting from search, the sidebar or Back flies the map there; canvas clicks don't move it. A pin button replaces "Locate ↗", and a purple map pin (constant ~17px) marks the selection. Click an app line = the app; click a dot on it = that use case.
- **Sidebar:** Owned by (team), Stack, Strategic + reason, Runtime, Personas, Channel apps for contexts. Persona, Channel apps, Context, Team, API for use cases. Owner team for apps, sender/receiver teams for connections.
- **Map:** the centre shows the system name, every orbit is named in the 12 o'clock gap (inner rings included: API calls / Events / Partner APIs), and the gap widens to 12°. Every bundled route now dips to its type's band; in V6 near neighbours bundled shallow, which is why some skipped the dotted ring.
- **Colours button** (next to ◐): live hex inputs for selected, the three health colours, the three types and the unrelated text. Kept until reload.
- **Type colours changed** so they don't read as health: event pink #FF86C8 (was #FF778D, too close to red), partner silver #D6DAE0 (was amber, the same as orange).

Source: `source/galaxy_v7.js` (new engine; doesn't define `window.show`, so `galaxy_fast.js` keeps the camera speed-up but leaves hover alone), `source/galaxy_legends.py` (V7 card), `source/build_galaxy_explorer.py` (v7js + tab; `engine()` takes `src`). Build: `cd source; python3 build_galaxy_explorer.py`.

**Verified (headless Chromium 1440×900, dark):** both lenses, persona/app/use-case/context selection, the Shift peek changes the view and releasing it restores the selection exactly, plain hover doesn't change anything while selected, the selection survives a lens switch, Ctrl+wheel goes 2.7 → 4.4 with the selection kept, Esc clears, clicking an app dot selects its use case, colours panel and legend render, no page errors. **Not checked:** light mode (the Explorer is dark only), narrow widths, real trackpad pinch.
**Heads-up:** trackpad pinch sends Ctrl+wheel, so in V7 pinching steps levels instead of zooming smoothly. Use the scroll wheel or the +/− buttons to zoom.

---

### FB215 · Teams table: no sub-teams, Owner column, expandable member list (17 Dec, Hamza)

- **No sub-teams in the table.** Every team is now a flat row: no indent, no "in Checkout / Top-level team" line, and no Sub-teams column. This follows Arsalan's rule from 15/16/17 Dec that a team never owns a team; a *person* owns a team.
- **Columns:** Team · Owner · Members · Owns. "Lead" is renamed Owner. Members shows a user-group icon and "N members" only (the avatar stack and "x direct" are gone).
- **Click a row to expand** its member list inline (the chevron rotates, and you can open more than one). Each person shows an avatar, name and email, plus status chips: **Owner** (outlined, star) or **Member**, and an **Owns X** chip with the team colour square when they own other teams (e.g. Priya Nair in Checkout: Member · Owns Payments). Expand all / Collapse all opens or closes every row.
- **Data:** the former parent→child links are now people. Each former sub-team's owner is a member of the former parent team. Fulfilment went from 3 to 4 members so all three owners fit. Other members are unique generated names.
- **Copy:** the row menu's "Add a sub-team" is now "Change owner". Archive says "Its members stay in the organization." Create team says "Name the new team and pick its owner."
- Source: `source/fb205_pages.js` (Teams section, `tmx`/`tmall` actions, team menu), `source/fb205.patch.html` (FB215 CSS after `.st5k em`). Full chain built.

**Verified (headless Chromium 1440×900):** headers read Team|Owner|Members|Owns, 23 rows, 2 rows expanded on click, no page errors. Screenshots taken dark and light. **Not changed:** the Canvas view map (`Syntroper_Org_Empty_States.html`) still draws sub-teams. The Owner chip's outline doesn't show in light (star + no fill still tell it apart).

---

### FB214 · Edge cases tab complete: all 91 (17 Dec, Hamza)

- **Batches 2–4 added to the Edge cases tab** (`Codona_V2_Edge_Cases.html`), so every item from the 17 Dec list now has a UI, in number order: Integrations and sources 34–44 (reconnect, lowered permissions, rate limit/outage, duplicate account, disconnect impact + type to confirm, greyed stale data, failing webhook, stuck sync, renamed/moved/archived/deleted repo, branch gone). Workloads, sandboxes, packages, code 55–64 (partly deployed, sandbox AWS limit + plan quota, expiry, restore failure, yanked/deprecated versions, publish rejected, revoked share link, embed without access, file too big, branch not found). Teams, roles and access 65–74 (no-access page + request, role changed, last owner, removed member, duplicate/bounced invites, SSO enforced/broken, 2FA recovery, delete team with reassign). Account, org and general 75–91 (session expired, signed out elsewhere, offline, 500, 404, maintenance, unsaved changes, edit conflict, delete org + billing, pending deletion, export, switching orgs, no org, deleted notification target, chat failure, long names, phone).
- The "Next batches" list is gone. The header reads "All 91 edge cases". Demo person = John Smith across the page (FB213 rule), and the visible text says "check"/"sync", not "scan".
- Source: `source/edge_cases.src.html` only (new `S2` sections + CSS for the code view, phone and truncation). `index.html`: only the `src-edge` block was swapped, not a full rebuild, so other chats' uncommitted source changes aren't pulled into it.

**Verified (headless Chromium 1440×900):** 91 items render, no page errors, nothing overflows its stage, the tab loads in index.html. Spot screenshots dark (34, 38, 39, 55, 63, 65, 75, 90, 91) and light (73, 84). **Not checked:** light theme for the rest.

---

### FB213 · Sources detail, disconnect flow and Activity cleaned up, no shadow on the Founding plan card (17 Dec, Hamza)

- **Source detail · Overview (GitHub + AWS):** the four metric cards are gone. Connection and Settings are stacked in one column (max 760px), with no fill and one divider between them. The "no tokens stored" callout is now a plain row (Access tokens / Access keys · None stored). AWS gets a Member accounts row. "Receiving" on Webhooks no longer wraps.
- **Save only when something changed:** Save on Settings and Permissions starts disabled. Any edit turns it on: a segment, a toggle, the branch select, typing in Ignore paths, adding or removing a region, or a permission toggle. Saving turns it off again.
- **Permissions:** the table is gone. Each row has a long name that explains itself, with a toggle on the right. GitHub has 5 rows (Actions runs is off) and AWS has 5 (Config history is off). The CloudWatch row shows "Denied in Production" under its name, and the fix note stays.
- **Sync history:** now uses the Activity feed. Rows are grouped by day, with an avatar and badge, a sentence, then the time, "Took …" and a Needs attention tag. Rows don't open.
- **AWS:** the Accounts tab is removed (Overview · Permissions · Sync history).
- **John Smith** replaces Hamza Mamba as the installer/connector and in the Activity events.
- **Header logos:** a 48px quiet tile (text at 6%) holds the GitHub mark at 26px and the AWS wordmark in currentColor. The white box and the 1.25 scale are gone.
- **Disconnect:** step 1 is a plain list with dividers and bare icons. In step 2 both options have a raised fill and the selected one gets a 1px ring; the radio is drawn with borders, so it shows in light theme too. Step 4 shows a short "When you disconnect" icon list instead of the boxed key/value table.
- **Activity:** the "28 events · 9 people · 5 teams / Times in Karachi" row is removed. The meta line is just the time plus the Mentions you / Needs attention tags (no type, team or "Square"). Events no longer expand, and there's no chevron and no hover fill.
- **Plans:** `.spl-glow` has no shadow in dark or light, so the Founding Live Context card and the Free upgrade card match.

Source: `source/fb205_pages.js` (SRCH5/PERM5 rewritten, PAGES.srcd, hist5, dirty5/saveB, evRow, step 1/4 markup, new actions s5perm/s5save), `source/fb205.patch.html` (FB213 block at the end), `source/plans.js`. Full chain built.

**Verified (headless Chromium 1440×900):** screenshots of the GitHub overview, AWS permissions, AWS history, disconnect steps 1/2/4, Activity and Plans in dark, plus the AWS overview and disconnect step 2 in light. Save is disabled → enabled by a toggle → disabled after Save → enabled by typing. No page errors. **Not checked:** the GitHub Repositories tab (unchanged) and narrow widths.
**Heads-up:** the FB211 upgrade-card values (#000 bg, #3C3E43 chip, 64% stroke) are not in `source/fb206.patch.html` / `plans.js` any more. The card is #131417 again, so a parallel edit probably overwrote them. Only the shadow was fixed here.

---

### FB212 · Edge cases tab, batch 1: billing, onboarding, Galaxy (17 Dec, Hamza)

- **New tab "Edge cases"** (after Onboarding · Free) = `Codona_V2_Edge_Cases.html`. Each item has its name from the 17 Dec list (same numbers), the pattern tags, a one-line behaviour note for devs, and the UI on a dotted canvas stage. There's a left index, a Dark/Light switch and a "Next batches" list.
- **Batch 1 = 43 of 91:** Billing 1–20 (declined card, past-due banner, grace countdown, read-only lock, expiring card, 3D Secure, cancel, cancelled-but-active, blocked downgrade checklist, pending downgrade, seat limit on invite, 80%/100% usage, trial ending/ended/converted, promo errors, VAT states, invoice generating/failed, refunds, non-owner billing, contact sales sent, late webhook). Onboarding 21–33 (resume, GitHub cancelled/denied, zero repos, admin approval, AWS role + CloudFormation errors, no resources, Azure consent, partial first sync, long sync + notify, unsupported/empty repo, wrong-account/expired invites, unverified email). Galaxy 45–54 (load failure, simplified view, deleted deep link, no results, locked results, stale map, source conflict, deleted under you, empty level, lens without metrics).
- **One escalation rule for payments:** toast → banner (owners only) → read-only workspace. Canvas problems stay on the canvas (centred state, crumb chip or left detail card).
- **Aligned with the product:** plans.js is bundled in, so buttons, the paywall dialog values (#131417, r20), Stripe checkout boxes, the gradient meter and the moving `.spl-glow` stroke are the same code. Tokens = Mapped Dark/Light. Icons = Untitled UI via plans_build.
- Source: `source/edge_cases.src.html` (content + CSS), `source/build_edge_cases.py` (writes the root file). `build_index.py` calls it, adds `src-edge` and the tab, so the normal chain covers it.

**Verified (headless Chromium 1440×900):** all 43 render with no page errors, no element overflows its stage, the tab loads inside index.html, spot screenshots dark (1, 2, 4, 7, 9, 12, 13, 21, 25, 28, 46, 48, 50) and light (7, 54). **Not checked:** light theme for the rest, narrow widths (index hides under 1100px).

---

### FB210 · Workloads inside the rounded canvas, no stroke on the workload panels (17 Dec, Hamza)

- **Same shell as the Galaxy:** opening Workloads no longer drops the V2 frame. Rail, crumb bar, the 24px rounded canvas (#v2Rim) and the collapse button all stay; the workloads sidebar sits 12px inside the canvas under the crumb bar, exactly where the Galaxy sidebar sits (80,62 → 420,876 at 1440×900). Collapsing the sidebar goes full bleed as on the Galaxy.
- **Why it broke:** the V2 shell is keyed on `body.fn-cv`, which the legacy code only sets on the Codona tab; Workloads (#vWl, FB130) is its own tab. FB210 keeps `fn-cv` on while `wl-on` is set and places #vWl / #fnav on the V2 frame variables.
- **No stroke:** the Data Pipeline bottom panel (and the other `.wl-c` workload panels) lose their 1px #2B2D33 border in dark; fill + shadow only, like the rest of V2.

Source: `source/fb210.patch.html` (new), appended in `source/build_v2.py` after FB207. Full chain built.

**Fix (same day):** the first build only reached `Codona_V2.html`. The index's Codona V2 tabs put the prototype together from their own patch blocks, so FB210 was missing there. `source/build_index.py` now has a `src-fb210` block and an "FB210 loader" (t.v2). Checked in index.html › Codona V2 › Workloads: rounded canvas, panel border transparent.

**Verified (headless Chromium 1440×900):** Galaxy and Workloads frame edges match (rim 68,12 → 1428,888; sidebar 80,62); bottom panel border transparent; collapse goes full bleed; Workloads → Go back → Galaxy restores the Galaxy shell; no page errors. **Not checked:** light theme (stroke rule is dark only), Workloads proposals file visually.

---

### FB209 · Process and success icons use the chip colours (17 Dec, Hamza)

- **One look for status icons in processes:** green check = bg/success-subtle (#34C759 at 16%) with text/success #B3EFBD; red cross = bg/danger-subtle (#EA4D44 at 16%) with text/danger #FFAFA3. Filled circle, plain check or x glyph, no outline ring. Light theme uses #00400B / #4D0A00 on the same backgrounds.
- **Where:** sync log on the repository page and the History tab of a sync (`tlIcon`, check-circle/x-circle → filled circle); Sync history sidebar rows (both `scansHTML` versions + `scanIcon`); the orchestration replay step numbers (`.sn.ok/.bad`); onboarding mapping steps (`.sy-st.ok .n`, the tick was #34C759, now #B3EFBD); V2 first-sync and checklist steps + scan phases (`.es-st.ok .n`, `.es-ph.ok b`, were mint #1FF2A0); AWS deploy ticks (`.awc-ok-i`); Sources › test connection results and stepper (`.tci5.ok`, `.sp5 li.dn`).
- **Not touched:** menu/popup ticks (`.ck`, checkboxes `.cx-cb`), plan feature lists, buttons, chips, callout banners, the yellow "Since #47" row and grey skipped steps.

Source: `source/Codona_Prototype_final.html` (`<style id="fb209">` before `</body>`, `tlIcon`, `scanIcon`, `stIc`, FB scansHTML row), `source/onboarding_journey.src.html`, `source/fb163_es.src.html`, `source/aws_connect.js`, `source/fb205.patch.html`, `source/fb205_pages.js`. Full chain built.

**Verified (headless Chromium, computed styles + screenshots):** Codona V2 repository sync log, Sync #45 History and Sync history list (green #B3EFBD on 16% green, red #FFAFA3 on 16% red); `.es-st.ok`, `.es-ph.ok`, `.sy-st.ok` computed colours. **Not checked visually:** AWS deploy list, Sources test connection, light theme.

---

### FB208 · Repositories sidebar: count, Add repository in the title row, "Updated …" lines (17 Dec, Hamza)

- **Title row:** "Repositories (3)" with the count in brackets (grey), and **Add repository** with a plus icon on the right of the same row. The "3 repositories make up Commerce platform." subtitle and the footer Add repository button are gone.
- **First repository selected by default:** opening Repositories selects medusajs/medusa and shows its page on the right.
- **Row second line:** replaced "branch, language, commit · CI" with when the repository was last updated, GitHub style: "Updated 23 minutes ago", "Updated last week", "Updated on 13 Nov". The FB139 wrapper no longer appends the CI label. "2 new commits" chip kept.

Source: `source/Codona_Prototype_final.html` (`REPOS` gets `updated`, `reposHTML()`, `ACT.repos`, CI wrapper, `.rcount` / `.radd` CSS). Full chain built.

**Verified (headless Chromium):** Codona V2 › Repositories: title row, first row selected, three update lines, no page errors. **Not checked:** light theme, other Codona tabs.

---

### FB206b · Upgrade card + plan cards restyled, moving gradient stroke, Save 20% chip (17 Dec, Hamza)

- **Moving gradient stroke** (`.spl-glow` in `source/plans.js`): 1px conic stroke, mostly #4345CC with one lilac highlight (#8673F2 → #E7D1FA → #C58BE6) that travels round the card once every 6 s, plus Hamza's glow (`0 0 32px 4px rgba(231,209,250,.12), 0 12px 32px 4px rgba(98,78,213,.18)`). Used on the suggested plan (Founding Live Context) in onboarding and Billing › Plans, and on the sidebar upgrade card. Stops for reduced motion.
- **Sidebar upgrade card** (Hamza's spec): #131417, 16 radius, 16 padding, 12 gap; "Upgrade to Founding" + $249 chip, "Connect Azure, create unlimited workloads and invite up to 20 people with unlimited teams.", white 38px Upgrade plan with the filled bolt he sent. The chevron still collapses it to the title row for the rest of the visit.
- **Plan cards:** background #131417 with a 1px border/default stroke (so they stay visible on the #131417 billing panel), radius 16, more padding (24/20) and row gap. Price in Geist Mono 400 at 28px with "/ month", "Free forever" or "Talk to us" next to it on the same line. Only the suggested plan's button is white; every other card has a secondary button. Plan name and chip wrap instead of squeezing the name into three lines.
- **Yearly · Save 20%:** "Save 20%" is a green success chip inside the Yearly option.
- **Choose your plan is centred** without the two-column grid (flex column, auto margins).

Source: `source/plans.js`, `source/fb206.patch.html`, `source/onboarding_journey.src.html`. Full chain built.

**Verified (headless Chromium):** onboarding plan view at 1384×1172 (centred, 132px each side); Billing › Plans on Free; sidebar card expanded + collapsed; stroke angle advances 90° in 1.5 s. **Not checked:** light theme.

---

### FB207b · Workload tabs: final picks (17 Dec, Hamza)

- Codona V2 › Workloads now uses: **Overview, Cost, Pipeline, Deployments, Environments = dev design**; **History + Analytics = the proposal design**; **Sync = empty** (no content).
- **Totems (dev design, changed):** Totems and Connections are two equal halves of one card, no gap, a thin line between them. Each totem row has a chevron: open = an edge-to-edge dark well like the open sandbox card (#0B0B0D, light #FAFAFA) with Details (service, region, team, ARN), Settings by environment (Dev / Uat / Prod) and Edges (40px rows, actions on hover). The left table keeps a 660px minimum and scrolls sideways in its half.
- `Codona_V2_Workloads_Proposals.html` is unchanged in behaviour (pill still compares Proposal and Dev today; Dev today has the new Totems).

Source: `source/fb207.src.html` (FIN map in `body()`). Built `build_v2.py` + `build_index.py`.

**Verified (headless Chromium):** Totems equal halves, a row opened, History, empty Sync, Analytics + drawer on dev, Cost.

---

### FB207 · Workload tabs as in dev, Deploy / Share / Embed, and a proposals file (17 Dec, Hamza)

- **Numbering:** started as FB206, renumbered to FB207 because FB206 is the Free plan layer from a parallel chat. My first build overwrote that chat's `source/fb206.patch.html`; it was restored from the built Codona_V2.html straight away (same 7,862 characters, untracked file, worth a glance from that chat).
- **Codona V2 › Workloads** (`source/fb207.src.html` → `fb207.patch.html`): every tab of the workload panel now has content, laid out like the dev environment screenshots (Figma *Arcus Desktop Dark › Workloads (Core / New Features)* used for the dialogs and wording), on the V2 tokens. Tabs = dev's: Overview, Totems, History, Sync, Analytics, Cost, Pipeline, Deployments, Environments (Thresholds removed). Opens on Overview.
  - Overview: 4 stats, workload info, AZ distribution, instances + recent activity with View All. Totems: totem table (service, name, connections, envs, ↙in ↗out, Deployed?) + connections pane for the selected totem, Filters + list/tree/grid toggle. History: timeline with Show N changes (before → after). Sync: last sync + scan history (Clean / Needs review). Analytics: env filter, service cards → right drawer per env, Prod = “We can’t read metrics for this account” → Review integration opens Sources › AWS › Permissions. Cost: Actual / Estimated, monthly total, expandable rows with inputs and line items, Enter values. Pipeline: callback webhook + Manage token (Deploy token dialog → Regenerate → token shown once), payload, trigger URL, secret with show/hide, Test connection, Save; empty state “No pipelines exist yet”. Deployments: expandable versions with stages, In Progress + Cancel Deployment. Environments: Environments / Detection Rules.
  - Title row: **Share** (Share this Workload: who can view = only invited / only me / anyone with link, info banner, people with roles, invite; Embed → iframe code, Copy Iframe, public-only warning; on “Shared by Steve” workloads the viewer version with Request edit access). **Deploy** → “Deploy this workload · Freeze & deploy v13” → v13 In Progress in Deployments; ▾ = Preview changes (3 changes) / Deployment history. Panel has a drag grip to resize (240px to window − 160).
- **New file `Codona_V2_Workloads_Proposals.html`** (same build, `window.W6_PROP=1`, opens on Workloads; pink pill top centre switches Proposal ↔ Dev today):
  - Overview: health strip, Needs attention queue (drift, undeployed changes, CloudWatch), service × environment matrix, real AZ split.
  - Totems: one table grouped by service with cost and state, env chips, bulk-action bar on selection.
  - History: grouped by day, filters, inline diffs. Sync: a drift review queue with Accept into design / Ignore.
  - Analytics: one missing-permission banner instead of per drawer, metrics table with sparklines.
  - Cost: 6-month actual vs estimate, budget bar, biggest costs.
  - **Pipeline = validated setup**: 1 trigger (Validate → reachable, token accepted, workflow_dispatch), 2 callback (snippet for the workflow; validated when the first stage event arrives, Send a test event), 3 per-environment branch + approval; status Not validated → Waiting for first callback → Ready to deploy.
  - **Deployments**: the current version as stage cards (Triggered → Build → dev → uat → Approve prod → prod) with live log lines, Cancel / Redeploy / Roll back, and a version × environment grid.
  - Environments: env cards (account, regions, totems, drift), new-environment banner, live “how resources are matched” preview.

Source: `source/fb207.src.html` (new; icons from the Untitled UI set + `diagram-kit/assets/aws_icons.json`), `source/build_v2.py` (writes fb207.patch.html + the proposals file), `source/build_index.py` (FB207 loader). Full chain built.

**Verified (headless Chromium):** every tab dev + proposal, light mode Totems/Deployments, Deploy → v13 in progress, Preview changes, Share (all three who-can-view), Embed, viewer share, analytics drawer, Deploy token; index.html V2 tab carries fb206 + fb207. **Not checked:** Cancel/rollback edge states in light mode, narrow windows.

---

### FB206 · Free plan: Choose your plan, Stripe checkout, one plan component, upgrade card, paid-feature modal (17 Dec, Hamza)

- **Choose your plan** (onboarding): after *Check your email* and before *Set up your organization*, one centred full-screen view (no form side, no art side, no step dots). Monthly / Yearly switch and the four plans. Free → *Set up your organization*. Founding Live Context / MSP Pilot → Stripe checkout → back on *Set up your organization*. Enterprise → "Talk to our team" with Continue with Free. Social sign-up and "Create a new workspace" also land here. *Set up your organization* shows the picked plan in a row on top (Upgrade / Change goes back to the plan view).
- **Stripe checkout look-alike** (hosted Checkout with Syntroper branding): `checkout.stripe.com` address pill, dark brand side (logo, "Subscribe to …", amount, line item, subtotal, promotion code, tax, total due today, Powered by stripe), white Stripe payment side (email, card, expiry, CVC, name, country + ZIP, Subscribe, legal line). Subscribe → Processing → Paid → "Payment successful · Returning to Syntroper…". Nothing is validated; the back arrow is the cancel URL.
- **One plan component** (`source/plans.js`, `window.SyntroperPlans`): data, cards, checkout and the paid-feature modal. Billing › Plans now draws the same cards as onboarding (it had its own copy). Card rows line up across cards (CSS subgrid), so a two-line plan name no longer pushes its price down. Labels: Continue with Free / Choose plan in onboarding; Current plan / Upgrade / Downgrade / Contact sales in Billing.
- **Free plan limits** (changed from 1 user / 1 workload): up to 5 members (you included), 2 workloads with up to 3 environments each, 1 AWS account snapshot, no Azure, 50 agent calls a month. Founding Live Context now says "AWS + Azure, up to 3 accounts"; MSP Pilot "2–5 AWS or Azure accounts per client".
- **Paid-feature modal** (one for the whole product): gradient hero (count limits show the 12-bar meter + "5 of 5 · members on the Free plan"; Azure shows a gradient lock tile), "Paid feature" label, title, why, the plan that unlocks it with price and 3 features, Compare all plans / Not now / Upgrade. Upgrade → Stripe checkout. Shown at: inviting a 6th member (onboarding invite step + Invite member/members in V2), New workload, Azure (onboarding Sources card says Upgrade with a lock; V2 Add a source › Azure the same).
- **The gradient** (Hamza's reference, grey → indigo → violet → rose → orange) is used in: the modal hero meter and lock tile, the upgrade card's mini meter + soft glow, the Popular chip on Founding Live Context, the checkout line-item icon, the Free usage bar on Billing › Overview.
- **Codona V2 · Free:** upgrade card at the bottom of the left navigation (Free chip, "Connect Azure, create unlimited workloads and invite up to 20 people.", white Upgrade plan pill → Billing › Plans). The chevron collapses it to one row; it stays collapsed for the rest of the visit (sessionStorage) and is expanded again in a new tab or visit. Billing › Overview shows the Free plan (5 of 5 members, 2 of 2 workloads, AWS only). After paying, the card goes away, the plan changes and a toast confirms.
- **Tabs:** *Onboarding journey* is now *Onboarding · Paid* (Founding pre-selected, ends in Codona V2). New *Onboarding · Free* (same page, Free pre-selected, ends in Codona V2 · Free) and *Codona V2 · Free*. Whichever plan you actually pick decides where *Open Galaxy* goes. Standalone files: `Syntroper_Onboarding_Journey.html?plan=free`, `Codona_V2.html?free`.

Source: `source/plans.js` (new), `source/plans_build.py` (new, fills its Untitled UI icons), `source/fb206.patch.html` (new, Free layer, appended by `build_v2.py`, "FB206 loader" in `build_index.py`), `source/fb171_pages.js` (billing plan/overview, `bupg`, `P171.openTab/bill/repaint`), `source/onboarding_journey.src.html`, `source/build_onboarding.py`, `source/build_v2.py`, `source/build_index.py`. Full chain built.

**Verified (headless Chromium, 1440×900):** plan view monthly/yearly, paid path through checkout to setup, free path with the 5-member gate and the Azure Upgrade card; V2 ?free upgrade card expanded/collapsed, modal from New workload / Invite member / Add a source › Azure, checkout → paid → card gone; Billing Plans/Overview in paid and free; index tabs Onboarding · Free → Codona V2 · Free and Codona V2 billing. **Not checked:** light theme of the plan cards, modal and checkout; windows under 1100px (cards go 2 × 2); Teams map "Invite people" inside the map iframe is not gated.

---

### Figma · V2 layer matrix, 6 layers × list / detail / L1–L4 (17 Dec, Hamza)

- **Figma only, no prototype source changed.** New section *V2 Layer Matrix · lists, details & levels · 17 Dec* on page **SYNTROPER V2** (section 25665:203860, below the onboarding work at y 8800). It replaces the old 3 Dec matrix on Codona Desktop Dark as the current version; the old one was left where it was.
- **Rows** (sidebar order): Channel apps (Admin dashboard), Use case specs (Complete Checkout), Bounded contexts (Cart), Contracts (Apply promotion code · POST /store/carts/:id/promotions), Consumers (/store/payment-providers; the list is Integration points with the Outbound filter), Connections (payment.captured event). **Columns:** List · Detail · L0 Galaxy · L1 Context · L2 Containers · L3 Components · L4 Code. 36 full 1440×980 dark screens.
- **How:** each screen is a `figma_import_html` of the pushed Codona_V2.html (FB204) through a loader that clicks to the state, turns canvases and the dot grid into images and nudges translucent colours so the importer keeps their alpha. Then a Figma pass strips the importer's Light-mode colour bindings and sets the frames to Mapped Dark, scales text inside zoomed diagrams, un-truncates titles, and fixes method badges, the active filter button, the L3 lane bands and a hidden list peeking under the L1/L2/L4 cards. Helpers are in figma.root pluginData `v2mxPlace`, `v2mxScale`, `v2mxDo`, `v2mxFix`, with state in `v2mx`.
- **Known, from the prototype itself:** levels L1–L4 only exist for Complete Checkout, so every row's L1–L4 shows Complete Checkout and only the breadcrumb changes. On Contracts L4 the breadcrumb doesn't show "Level 4 · Code". The Galaxy is an image layer, not vectors.

**Verified:** whole matrix screenshot plus close checks of 1.0, 1.2, 1.4, 4.1, 6.0, 6.5 and the agent's checks of every List and Detail cell. **Not checked one by one:** the 9 middle level cells of rows 4–6, which were checked only from the import text.

---

### FB205 · One popup component, Sources detail + disconnect, Activity filters, My profile, Themes, Teams table + canvas (17 Dec, Hamza)

- **One popup component.** Account menu, breadcrumb layer and item menus, Level 4 views, implementation levels, row ··· menus, filter menus and the new date picker share one look: 1px stroke at 7 % white (7 % black in light), the same soft shadow, 12px radius, 6px padding, 32px rows with 6/12 padding, 14/20 text, one heading style. Rows are sidebar grey (`--v2-text-2`), hover = `--v2-hover` + white, selected = `--v2-input` + white + 600 with a white check: the layer switcher's colours. No purple selection anywhere; divider lines are now a 4px gap.
- **Account menu:** no avatar/email header, no dividers. Order: My Account, Organization, Sources, Dark Mode, Sign out (Sign out is grey like the rest).
- **Sources:** each row opens a detail page (also via ··· › View details / Edit settings). GitHub: GitHub App on square-dev, installation ID, webhooks, sync (push / daily / manual), default branch, open PRs, ignore paths; tabs Repositories, Permissions, Sync history. AWS: Organization via the Syntroper Integration StackSet, role ARN, External ID (reveal, copy, rotate), regions, scan schedule, auto-add accounts; tabs Accounts, Permissions (CloudWatch missing in Production with the fix), Scan history. No API keys are shown because none are stored (GitHub = hourly installation token, AWS = read-only role + External ID), said on the page.
- **Test connection:** checks run one by one (AWS ends with the CloudWatch warning and a link to the fix).
- **Disconnect** (4 steps + result): what stops → keep the last snapshot (recommended) or delete what was read → remove access on the provider side (GitHub: Syntroper uninstalls the app for you, or the 3 steps on GitHub; AWS: Syntroper can't delete its own role, so the StackSet steps + "I'll do it later") → type `square-dev` / the account ID → result checklist. The row then shows Disconnected with Reconnect, the detail page explains what's left, and Activity gets an entry.
- **Activity:** tabs All / Mentions / Needs attention; search; Date (presets, calendar range, from/to times), Type, People, Team menus with counts; removable filter chips + Clear all; summary line; events grouped by day with type badge, team, business system, time, Mentions you / Needs attention tags; events with changes expand to a before → after table with Open in… / View on GitHub; Export CSV. 28 events across code, cloud, Galaxy, comments, people, access, sources, billing.
- **My profile:** hero (photo, verified email, role, number of orgs), "one profile, every organization" note, personal details (name, display name, job title, email, time zone, language/date format), organizations (role, your teams, sign-in incl. SSO, joined, Switch/Leave), sign-in and security (method, password, two-step, passkeys, recovery codes), connected accounts (Google, GitHub, Slack, Microsoft), sessions with sign out, recent sign-ins (one blocked), delete account (blocked while you own the org).
- **Themes:** three equal full-width cards, each with a Codona skeleton (rail, business system card, navigation rows, crumbs, Galaxy rings + cards on dots, chat bar); System is split dark/light; radio + description.
- **Teams:** opens as a table (tree with expand/collapse, lead, member stack + totals, sub-teams, owns, ··· menu, search, Collapse all) in the same panel as Members. **Canvas view** switch: the table row collapses (grid 1fr → 0fr, 0.5 s), the panel keeps only the title, text and buttons, and the team map fades in across the whole canvas, behind the settings menu and the panel; switching off expands the table back. The map fits into the free area below the panel (`window.ES_ROOM` + `__es.fit` added to the map).

Source: `source/fb205_pages.js` (new, injected into `fb171_pages.js` at `/*@P205@*/` by `build_v2.py`), `source/fb205.patch.html` (new, appended by `build_v2.py`, "FB205 loader" in `build_index.py`), `source/fb171_pages.js` (EXT hooks), `source/Codona_Prototype_final.html` (account menu), `source/Syntroper_Org_Empty_States.html` (ES_ROOM, fit), `source/build_v2.py` (also reads extra Untitled UI icons from `ds_docs/figma/icon_library.json`), `source/build_index.py`. Full chain built.

**Verified (headless Chromium, 1440×900):** account menu dark + light; Level 4 views + implementation levels menus; Sources list → GitHub/AWS detail, every tab; test connection; whole AWS disconnect to Disconnected row; GitHub steps 1–3; Activity date range + type filter + Mentions; profile at 3 scroll points; themes; Teams table → canvas → table; V2 · Empty cards Sources empty state; index.html V2 tab carries fb205. **Not checked:** Firefox; narrow windows under 1100px; every other filter/menu popup in the app for the new padding (only the shell is applied to those).

---

### FB204 · Integrate AWS dialog height, raised option cards, sleek scrollbars everywhere (17 Dec, Hamza)

- **Integrate AWS dialog** is 760px tall (was 680), capped at window height − 48px. Measured every step: the tallest (Deploy CloudFormation · Auto) needs 746px, so no step scrolls on a normal window.
- **Radio option cards** (Individual / Organization, Auto / Manual deploy) sit on the raised card colour `#1A1B1F` (the V2 card hover colour, e.g. *Bring your team in*) instead of black. Selected = `#24262A` + white ring as before. Light: `#F5F5F5`, selected white + ring.
- **Footer:** the line above Cancel / Back / Next is gone.
- **Scrollbars, all files:** new `source/scrollbars.py`. One rule draws every scrollbar: 4px rounded thumb (white 16 %, 28 % on hover; black 18 % in light), transparent track, no arrow buttons, no corner. Chrome skips `::-webkit-scrollbar` styling on anything with `scrollbar-width:thin` or `scrollbar-color`, which is why those boxes still drew the native bar with arrows, so the build turns `thin` into `auto` and drops `scrollbar-color`. Hidden bars (`scrollbar-width:none` / `display:none`) stay hidden. Firefox gets thin + the same colours. The AWS dialog carries the same rule in its own CSS.

Source: `source/aws_connect.js`, `source/scrollbars.py` (new), `source/build_v2.py`, `source/build_onboarding.py`, `source/build_index.py`. Full chain built.

**Verified (headless Chromium, real scrollbars on):** dialog 760px, no step scrolls at a 1000px window; at 720px the body scrolls with the 4px thumb, no arrows; option card colours; no hidden bar became visible on boot in Codona V2, V2 · Empty cards, Onboarding. **Not checked:** light theme of the dialog; Firefox.

---

### FB203 · Active nav bar full height + springs between links (17 Dec, Hamza)

- The active nav bar (Business domain sidebar, Stories/Sandboxes, org/account settings menu) is now full row height: it touches the top and bottom edge of the active row. Still 3px wide with a rounded right end.
- Moving from one link to another, the bar travels to the new row instead of jumping. Each end has its own spring: the end in the direction of travel leads and the other follows, so the bar stretches on the way and settles with a small overshoot. Damping tuned so long jumps (Galaxy ↔ Sandboxes) don't bounce far. Reduced motion = no travel.
- The CSS rules still decide which row is active; a small script (`<script id="fb203">` in `source/fb202.patch.html`) draws one moving bar per menu and remembers its last position, because the menus are redrawn on each click.
- The rail tile pill is unchanged (3px, short).

Source: `source/fb202.patch.html`. Built `build_v2.py` + `build_index.py`.

**Verified (headless Chromium):** bar height = row height (34px sidebar, 36px settings); mid-travel frames show the stretch (e.g. 125 → 72 → 37 → 34px from Galaxy to Sandboxes); settings menu Billing → Teams travels and lands on the row.

---

### FB202 · Integrate AWS (organization), Galaxy build-in in onboarding, nav pill, onboarding fixes (17 Dec, Hamza)

- **Integrate AWS · Organization.** New shared flow `source/aws_connect.js` (`window.AwsConnect.open({onDone,onClose})`), read from Figma *Syntroper - Product › Arcus Desktop Dark › AWS Integration › AWS Organizationl Account > Auto / > Manual* (7583:62842, 7583:63265) and redrawn on the V2 design system (panel #131417, inputs on canvas + border/input, white pill primary, monochrome progress, success/warning/danger subtle banners). Steps: connect account → deploy CloudFormation (Auto recommended / Manual StackSet instructions) → connection verified → deploy SyntroperTemp → pick member accounts (Dev, UAT, Prod, Security) → deploying → N of N active → delete SyntroperTemp → connected. Choosing "Individual" shows the Figma account-type-mismatch error with Start over. Nothing is validated; "Deploy in AWS" buttons only mark the step as opened.
  - Onboarding: *Connect your source of truth › Amazon Web Services › Connect* opens it; the accounts it returns become the AWS list (Manage, Review).
  - V2 · Empty cards: *Connect your cloud environments › AWS › Continue with AWS* opens it; Azure keeps the quick environment list.
- **Onboarding scan = the V2 first-sync Galaxy.** The right side of *Mapping your system* loads `Codona_V2_Empty_Cards.html?onb-galaxy` in an iframe (loaded from the Sources step on, never `[hidden]`), and the onboarding progress drives the same build-in as V2 · Empty cards (skeleton → contexts → contracts → use cases → channel apps → integrations, colour last). *Your Galaxy is ready* keeps the finished Galaxy, no Milky Way. If the V2 file can't load, the old V4 radial stays as the fallback. Embed mode lives in `fb163_es.src.html` (only the Galaxy canvas is visible, everything else transparent).
- **Onboarding:** "Didn't get a code? Resend code" now sits right under the code boxes. It used to sit under the buttons, which pushed them up on Check your email only; buttons now sit at the same height on every screen (measured 687px on verify, setup steps and ready). Step dots: skipped steps are filled like completed ones (no outlined dots).
- **Codona V2 nav:** the active nav link (Business domain rows, Stories/Sandboxes pages, org/account settings menu) has the same short half-pill as the active business system tile instead of the full-height line; both pills are 3px wide (`source/fb202.patch.html`, new, appended by `build_v2.py`, "FB202 loader" in `build_index.py`).
- **Sandboxes icon** = Untitled UI code-01 bracket (`source/fb172.patch.html`).
- **Walkthrough step 3 (Your profile)** re-places itself when the film/image makes the card taller, and the card is never taller than the window, so its buttons stay on screen.

Source: `source/aws_connect.js` (new), `source/fb202.patch.html` (new), `source/onboarding_journey.src.html`, `source/build_onboarding.py`, `source/fb163_es.src.html`, `source/build_v2.py`, `source/build_index.py`, `source/fb172.patch.html`. Full chain built.

**Verified (headless Chromium):** whole AWS flow in onboarding and in V2 · Empty cards (ends with "AWS connected"); onboarding button heights; Galaxy building layer by layer at 13/51/89 % and staying on the ready step; nav pills on Galaxy, Sandboxes and Activity; walkthrough step 3 inside a 760px window. **Not checked:** light theme of the AWS dialog and the onboarding Galaxy; the onboarding tab inside `index.html` on Vercel (the iframe path resolves to `/Codona_V2_Empty_Cards.html`).

---

### FB201 · Dots behind every org, account, story and sandbox page (17 Dec, Hamza)

- The Org on dots variation is approved and is now the default. FB177 "plain pages" is retired: `plain()` in `source/fb173.patch.html` never adds `v176-plain` / `nodots` now, so Teams, Members, Billing, Activity, Sources, My account, Stories and Sandboxes all sit on the dotted canvas.
- `source/build_v2.py` no longer writes `Codona_V2_Org_Dots.html`. The file is removed from the repo.
- Not changed: the Galaxy diagram still shows behind a selected repository (Hamza said to leave it for now).

Source: `source/fb173.patch.html`, `source/build_v2.py`. Full chain built.

**Verified:** headless Chromium on `Codona_V2.html` — Activity, Billing, Sandboxes, Stories and My profile open with no `nodots` class and the dots visible behind the cards. The change is in `index.html` too.

---

## 17 Dec 2026

### @syntroper/diagram-kit 0.1.0 · the AWS diagram as a reusable package (`packages/diagram-kit/`, new)

Build: `cd packages/diagram-kit && npm run build && npm test`. Hand-off: `handoff/syntroper-diagram-kit-0.1.0.tgz` (`npm install ./syntroper-diagram-kit-0.1.0.tgz`). Demo: `Syntroper_AWS_Diagram_Package.html` (single file).

- **What's in it:** the AWS infrastructure diagram from the diagram kit preview, ported to TypeScript with the same layout, routing, cards, colours and interaction. The styling is unchanged.
- **API:**
  - `renderAwsDiagram(spec)` → SVG string. Pure, so it runs on a server (Next.js Server Components, route handlers, Node).
  - `buildAwsDiagram` / `renderDiagramSvg` are the two steps separately.
  - `validateAwsSpec` returns fix-it messages.
  - `attachDiagram(el)` adds pan, zoom, hover and select in the browser. The `/client` entry has no icons and no layout engine.
  - `createDiagramComponent(React)` is the React adapter (React is injected, not a dependency).
  - `describeSelection` feeds a detail panel, and `computeStates` holds the 5 states as a pure function.
- **Spec:** documented TypeScript types (`src/types.ts`), a JSON Schema (`schema/aws-diagram.schema.json`) and the reference spec `dataPipelineSample`.
- **Output:** self-contained SVG, with styles embedded and no CSS variables, so it renders the same in `<img>`, PDFs and Figma. Dark and light are switchable with `data-theme`.
- **Icons:** all 307 official AWS service icons are bundled (`AWS_ICON_NAMES`).
- **Docs:** `README.md` for developers (Next.js, vanilla, Node examples) and `CLAUDE.md` for AI assistants (how to write a spec, rules, fixing layout issues).

Verified:
- 15 tests pass, covering: zero layout issues, deterministic output, everything on the 8 px grid, both AZs aligned, validation, the states, `attachDiagram` in a stub DOM, and the vanilla example.
- The tarball installs into a fresh project and its types check.
- librsvg renders of dark, light and the selected state match the approved preview.

Not seen in a real browser yet.

## 16 Dec 2026

### Design system docs · components sit inside their cells, subtle stroke on every cell

Source: `source/ds_docs/app.js`, `source/ds_docs/style.css`. Build: `python3 source/ds_docs/build_ds_docs.py`.

- Variant cells were `<button>`s, so any component that is itself a button (Button, tabs, chips…) broke out of its cell: browsers don't allow a button inside a button. Cells are now `<div role="button" tabindex="0">`. Enter / Space still select them, and so does a click.
- Every cell now has a 1px stroke at all times (text-primary at 7%, follows the preview's light/dark theme). Hover, selected and keyboard focus raise it to 14%. The purple hover/selected stroke and the purple selected fill are gone.
- Verified: playwright screenshots of Button and Tabs, plus a click test that selects one cell on each.

### FB200 · Review guide for developers: two tabs, newest day on top, 16 Dec handoff

Source: `source/dev/entries.py` (15 Dec items, now with `date` / `tab` / `status` / `replaces` / `scope`), new `source/dev/entries_16dec.py` (today's items), `source/dev/build_dev.py` (rewritten), `source/dev/dev_inner.html` (new helpers). Build: `cd source && python3 dev/build_dev.py` after the chain.

- `Codona_V2_Dev.html` now has a top bar with two tabs, **Codona V2** (50 items) and **V2 · Empty cards** (13 items). Each tab has its own review guide and pink numbers. The guide lists the newest day first ("16 Dec 2026 · latest", then "15 Dec 2026" with yesterday's 29 items), and "Not in this handoff" at the bottom of each tab (12 rows, no numbers).
- New 16 Dec items: organization settings (menu, page body, breadcrumbs, tables, ⋮ menus, Members, Billing overview / plans / seats / invoices + dialogs, Activity, Sources, Add a source), Sandboxes, package versions edge to edge (FB199), Workloads card, CI/CD frame, tools pill in the crumb bar, rail ring animation, nav order + row colours, collapse icon. Empty cards: empty workspace, three setup cards, hover, Connect GitHub, Select repositories, first sync card, nav during sync, sync done, setup cards top right, Don't show again / Skip, cloud card (UI only), team card (UI only), walkthrough frame.
- Status chips on items: Final, Close to final · GitHub's own screens missing, UI only · flow not final, Films will change, Possibly in this round.
- Not in this handoff: icon changes, Stories, Teams (no final screen), My account pages, walkthrough films, onboarding journey, Galaxy diagram, cloud flow, invite flow, GitHub's own screens, TEST pill, other studies.
- Clicking an item puts the prototype in that state: opens the settings page or billing tab, opens the dialog, or runs Connect GitHub → Authorize → Start first sync (the clock is moved forward so the sync ends in 2 s).
- New spec `CODONA_V2_HANDOFF_16_DEC.md`. `CODONA_V2_HANDOFF.md` is now titled 15 Dec; its numbers follow the guide.
- Fixes in the guide: `?guide` / `#…&guide` really opens it; "reset" also leaves the packages list, closes pages, dialogs and the tour; Escape is sent to the body (no more `e.target.matches` errors).
- The `development` branch gets the same file as `index.html`.

**Verified (headless Chromium 1600×1000, dark):** every item in both tabs clicked in order; all 59 items with a mark find their target on screen; no page errors. Screenshots checked: settings menu, billing overview, sandboxes, Connect GitHub, first sync at step 3, setup cards top right, walkthrough. Script: `outputs/qa/verify_dev.py`. **Not seen:** light mode for the 16 Dec items, the deployed Vercel URL.

### FB199 · First-sync Galaxy builds in again, package versions edge to edge, sandbox buttons, organization on dots

Source: `source/build_fb182.py` + `source/fb178_galaxy.patch.html` (fade), new `source/fb199.patch.html` (wired into `build_v2.py` and `build_index.py`), `source/fb171_pages.js` + `source/fb171.src.html` (sandbox), `source/fb173.patch.html` (`V199_DOTS` flag). Full chain built, plus `build_fb195.py`.

- **First sync (V2 · Empty cards):** the Galaxy appeared complete at once and stayed there. The canvas fade ended on its first frame: when that frame's time came out at 0 ms, every item was still at full opacity, so the fade thought it was finished (`if(all) alpha=null`). It only happened some of the time, and every time in the index tab. Now the fade only stops once it has reached its targets. A new build-in also starts from its targets, so hidden items are hidden straight away and there's no flash of the full Galaxy.
- **Packages:** an open package's version list now runs edge to edge like the sandbox files. There's no 8px grey inset, no radius, and it uses #0B0B0D dark / #FAFAFA light. The chips stay in line with the rows above.
- **Sandboxes:** Download all now has its right edge 16px in, under the more button. "Open in Galaxy" is now "Open in Workload" (toast: "Opening … in Workloads.").
- **Settings pages:** there's no focus ring on the page title when a page opens (the title still takes focus for screen readers).
- **New variation `Codona_V2_Org_Dots.html`:** Codona V2 with the canvas dots kept behind the organization pages. It opens on Billing. Codona V2 itself stays plain.

**Verified (headless Chromium 1440×900):** index tab V2 · Empty cards and Codona_V2_Empty_Cards.html, at 3/6.5/10/14/19 s: skeleton, then contexts, then contracts, then use cases, then apps, then colour. Package versions in dark and light. The sandbox more button and Download all are both 16px from the right. The dots variation in dark and light. No page errors. **Not seen:** narrow widths, Empty · Guided sync.

### FB198 · Walkthrough: all 7 steps, Back works

Source: `source/fb163_es.src.html` (`STEPS`, `tour()`, `place()`). Full chain built, plus `build_fb195.py`.

- The tour used to skip any step whose target wasn't on screen, and it only skipped forward. The sidebar step never matched (the sidebar is now `#cPanel .fnv-card` inside a `display:contents` div, not `#cPanel > section`). The code, cloud and team steps disappeared once setup was done, because the setup cards are gone. Back landed on a skipped step and jumped forward again, so it looked dead.
- Now no step is skipped. The sidebar step points at `#cPanel .fnv-card`. A step with nothing on screen shows centred with no highlight and keeps its film. Next and Back always move by one, and "N of 7" and the dots match what you see.

**Verified (headless, 1440×900, dark):** Empty · Cards and Empty · Guided, both empty and with the setup cards hidden (setup done). Next goes 1 → 7 in order with a film on every step, Back goes 6 → 1, no page errors. Screenshots checked for the sidebar highlight and a centred step.

### FB196 · Sandboxes page in Codona V2 = the final open sandbox (FB185–186)

Source: `source/fb171_pages.js` (`snap()`), `source/fb171.src.html` (new `.p-sbx.p196` rules after the `.p-sbxs` block). Full chain built.

- An open row shows the Completed chip after the name, and Open in Galaxy / Add files / more on the right. These buttons sit beside the header button, not inside it, so clicking one doesn't collapse the row.
- Subtitle: "Payments team · 26 Aug 2026", plus "· 16 workloads · 214 items" while open. The time is gone. Closed rows keep the counts on the right.
- The Details column and its box are gone. Files sit in an edge-to-edge dark area (#0B0B0D dark / #FAFAFA light, no radius), with "Files 6", Download all, items · size per file, and a menu on hover.
- Sandbox numbers now agree (header, subtitle, per-file sums). The old "9 files · 1,206 items · 1 workload" is gone.
- New icon in the page set: `arrow-up-right`.

**Verified** (headless Chromium 1440×900): Sandboxes opened from the sidebar in Codona_V2.html, dark + light screenshots, Open in Galaxy shows its toast and the row stays open, header click closes and reopens, no page errors. **Not seen:** index.html tab, narrow widths.

### FB197 · Walkthrough motion in Codona V2 (empty states + index tab)

- The FB195 walkthrough films are now in the chain. `build_v2.py` imports `motion_patch()` from `build_fb195.py` and adds it to the empty-state layer (`fb163_es.patch.html`), so the films appear in Codona V2 · Empty · Cards, Empty · Guided and the V2 · Empty cards tab in `index.html`. `Codona_V2.html` itself is unchanged, because the tour only exists in the empty states.
- `build_fb195.py` on its own still refreshes `Codona_V2_Walkthrough_Motion.html`, which opens the walkthrough on load.
- `.gitignore` was saved as UTF-16 by PowerShell, so git ignored nothing in it. It is now plain `__pycache__/`.
- Numbered FB197 because another chat used FB196 for the sandbox page in `fb171_pages.js`.

**Verified:** headless Chromium 1440×900, dark. Codona V2, Empty · Cards, Empty · Guided and Walkthrough Motion all load with no page errors, and every tour step plays its film (Cards 6 steps, Guided 5). This was checked after the other chat's FB196 rebuild.

### FB195 · Walkthrough motion (`Codona_V2_Walkthrough_Motion.html`)

Standalone file, not in the chain. It is Codona V2 · Empty · Cards plus `source/fb195_tour_motion.src.html`. The walkthrough opens on load. Rebuild with `cd source && python3 build_fb195.py` after the chain.

- Each tour step's picture is now a short looping film (320×200) with a drawn cursor and a camera that zooms and pans.
- Switch business systems: the camera zooms into the rail, then the cursor clicks Zapier, Linear, Notion and Square. The tooltip, selected bar, sidebar name and status change on each click. Then it hovers +.
- Your profile: the cursor opens the avatar menu and hovers Organization, Sources, My Account and Dark Mode, then closes the menu.
- Connect your codebases: the cursor clicks Connect GitHub, a dotted line draws from GitHub to Syntroper, then commerce-api, storefront-web and shipping-rates travel along it. The film ends on "3 repositories mapped".
- Connect your cloud environments: Syntroper sits in the middle with AWS on the left and Azure on the right. Two dotted lines join it, and EKS, Lambda, AKS and Functions flow in.
- Bring your team in: the real Teams map runs inside the film, and the film clicks the map's own buttons. It invites sarah@ and omar@ from the People card, creates Payments from the organization card's +, then adds both people to the team.
- Your business system bar: the camera stays close while the cursor goes over the status, search, settings and sync.
- How it reuses the code: shell steps clone the live DOM into a shadow root with the page's own CSS. `:hover` is rewritten to a class so the film can hover. The source steps reuse the setup cards' Figma tiles and the onboarding Syntroper mark. The team step loads the same srcdoc as the Teams page, without the stress data, with its state reset and its focus disabled.
- The TEST pill's "Images" toggle is now called "Motion".

**Seen in a headless browser:** every step at several timestamps, dark mode in full; light mode for profile, codebases and team.
**Not seen:** guided mode; light mode for switch, cloud and bar.
**Found:** the live Teams map in V2 dark shows primary buttons (Create team, Invite) as white text on white, and still uses purple for selection. The film overrides both, but `fb171` doesn't yet.

### FB191 · Galaxy review #2: every mark explained, personas + many-to-many apps, three degrees, bundled tab; teams owned by a member; empty-card fixes

From Arsalan's 16 Dec review. Galaxy Explorer only for the Galaxy work: **Codona V2's own Galaxy is untouched** (`build_fb178.py` still reads the team's original V5 in `ref_Galaxy-Explorer_V3-V5.html`).

**Galaxy Explorer** (`Codona_Galaxy_Explorer.html`, now 6 tabs)
- New `source/galaxy_v5.js`: rewrite of the V5 engine. `build_galaxy_explorer.py` drops it into the team's V5 page shell for V4 (`GX_DENSE`), V5, and the new V6 (`GX_BUNDLE`). Demo data (groups, roles, details) is still pulled from the ref page.
- Model: use case → one bounded context + one actor persona; use case ↔ channel app and persona ↔ app are many-to-many. 8 personas, 6 apps, rules in `CTX_PERSONA` / `UC_PERSONA` / `ONLY` / `appsOf()`.
- New outer **persona band** (use cases grouped by persona inside each context) and **six channel-app tracks** (dot = use case is in that app; names in a 10° gap at 12 o'clock). The channel-app arcs are gone (they implied 1:1).
- Removed decoration: 360-tick dial, empty inner ring, rings framing the API ticks, the duplicate tick after each label. Spoke length was a hash (`154+((i*37+j*53+j*j*11)%88)`); it's now traffic, log scale (`spoke()`).
- **Three degrees on click** (`degrees()`): 1 direct = 100%, 2 through integrations = 50%, 3 next hop = 22%, rest 6%. Routes for degree 1–2 drawn. Key shown in the detail card.
- **V6 Bundled**: hierarchical edge bundling (`bundle()`, Holten beta straightening). Bands at r 78/56/34 for calls/events/partners; depth grows with angular distance. Bundling slider.
- **How to read this** card in every tab, auto-open on load. Wording in `source/galaxy_legends.py` (V1–V6), tags Meaning / Guide / Decoration plus a "removed this round" list.
- V1/V2 (`galaxy_radial.src.html`): `related()` now returns key → degree; `applyFocus` sets `.on/.d2/.d3`. Core's inner decorative ring removed. V3 unchanged apart from the legend.
- Answers for Arsalan: `Galaxy_Visual_Rules.md`.

**Teams map: a member owns a sub-team, not the whole team** (`source/apply_fb191_teams.py` → `Syntroper_Org_Empty_States.html`, `fb171_pages.js`)
- Team field `own` = person id in the parent team (default: parent's Team admin). Seed: Payments owned by Sarah Reed (Checkout architect). Stress data rotates owners through each parent's first three members.
- The wire starts at the owner's row in the parent's people card, rises in the gap, runs along a bus above the row and drops into the sub-team. Owner row reads "Owns Payments"; sub-team card reads "Owned by <avatar> Sarah Reed · Checkout".

**V2 empty cards** (`source/apply_fb191_es.py` → `fb163_es.src.html`)
- Floating setup cards: "Don't show me again" checkbox + Skip in a pill under them. Skip hides for this visit; ticked = gone for good, toast points to Integrations and Teams.
- Copy: "Connect your codebases" and "Connect your cloud environments" (cards, floating cards, and the walkthrough, which now has a separate cloud step instead of "Connect your source of truth").
- Neon green: `--es-ok` #1FF2A0 dark / #00A86B light (same neon as FB187 sidebar).
- Cards top-aligned: Complete pill sits in the corner, buttons share one baseline.

**Verified** (headless Chromium 1600×1000 / 1440×900, dark): all 6 Explorer tabs load with no page errors; selections on app, persona, use case, context, integration point give degree counts and screenshots checked (V4, V5, V6, V1, V2); V6 bundled default + selected; teams map seed + stress screenshots; empty cards view, floating cards via the cloud flow, Skip with the box ticked hides them and shows the toast. Full chain built. **Not seen:** light mode of any of this; walkthrough tour step for cloud on screen; Teams map inside Codona V2 (tested the map page standalone with the same stress script).

### FB190 · Settings clean-up: no General/Sharing, roomier Add a source, every click does something, V2 card on Workloads, CI/CD frame, crumbs

Source: `source/fb190.patch.html` (new; build_v2 appends it after fb178, index block `src-fb190` + "FB190 loader"), `source/fb171_pages.js`, `source/Syntroper_Org_Empty_States.html`.

- Organization settings menu: the "Business system" group (General, Sharing) is gone. The menu is Teams, Members, Billing, Activity, Sources. The gear still opens Teams.
- Add a source: the card is 820px wide (was 640). Logos are 48px tiles with 28px marks. Logo, text and the Connect/Connected action are top aligned. Search filters the cards and hides empty groups. Connect shows "Connecting…", then Connected, and the source is added to the Sources table.
- Clicks that did nothing now work: every ⋮ menu (Members: change role / add to team or resend invite / remove; Sources: sync, settings, disconnect; Stories: open, rename, duplicate, delete; Sandbox files: download, open in Galaxy, remove), Filters / All time / Status menus (Sources, Invoices, Sandboxes), every search box on settings pages, select-all checkboxes, clicking a story card. Menus live inside the page card, so the outside-click closers don't close the page.
- Workloads: the business system card is now the V2 one (name, sync chip, gear, search). No levels, no repositories/packages line, no second sync date, no refresh icon. Done by copying every V2 `#cPanel` business-system-card rule onto `#fnav .wl-sys` at load, so the two cards stay in step. The gear on Workloads goes back to the Galaxy and opens organization settings.
- CI/CD and tests: the body panel uses the same frame as Stories and Sandboxes: starts 40px right of the sidebar, 44px from the right, up to 1200px wide and centred, 24px radius, 28/32/32 padding. Same top and left as Sandboxes at 1600px (460, 62, 1084 wide).
- Breadcrumbs: Contracts and Consumers both said "Integration points". Now they say "Square / Contracts" and "Square / Consumers".
- Teams map stress test (FB177) never ran: its script used `ST` / `COLORS`, which sit inside the empty-state map's closure. The map now exposes `window.__es` and the stress script reads from it. Teams now shows the large hierarchy.

**Seen in a headless browser (1600×960):** settings menu, Add a source dark + light, connect + search, ⋮ menus on Sources and Stories, Filters menu, member search + select all, Workloads dark + light, gear from Workloads → Teams, CI/CD dark + light, crumbs for Settings/Teams → Billing → Galaxy → CI/CD → Sandboxes → Contracts → Consumers, Teams stress map. **Not seen:** narrow windows, CI/CD with the sidebar collapsed, index.html tab (block present, not opened).

### FB190 · Fast Galaxy everywhere: Codona V2 (main + empty states + index tab) and every Galaxy Explorer tab

**Codona V2.** The FB182 canvas Galaxy is now the shipped Galaxy, not a separate file.
- `source/build_fb178.py` writes the SVG version to `fb178_galaxy_svg.patch.html` (kept as the reference) and then runs `build_fb182.py`, which writes the fast canvas version into `fb178_galaxy.patch.html`. `build_v2.py` and `build_index.py` didn't change; they pick it up as before.
- The first-sync build-in in the empty states works on the canvas. The Galaxy has 1,413 empty stand-ins `#fb178map > g[data-l]`; `fb163_es` adds and removes `.es-hid` on them, and the canvas fades each item over 0.5 s. The Galaxy still fires `fb178:render` after every redraw.
- I checked that only the Galaxy block changed in `Codona_V2.html`, `_Empty_Cards`, `_Empty_Guided` and `index.html`.
- `Codona_V2_Galaxy_Fast.html` is now the same as Codona V2 and can be deleted.

**Galaxy Explorer.** New `source/galaxy_fast.js`, which `build_galaxy_explorer.py` adds to all 6 tabs. The tabs' own code isn't edited.
- *Pan and zoom:* writes to the camera (`#pan` transform, or the `svg#g` viewBox) are caught. The diagram moves as a CSS transform on its own layer, and the real camera is written 140 ms after the gesture stops, or straight away when the move gets bigger than 2× zoom or 40% of the screen.
- *Hover:* runs the tab's own highlight code, reads what it changed, and puts the big diagram back in the same task, so nothing is painted. The diagram then fades with one opacity and the changed items are copied onto an overlay. This works for any highlight rule (one hop, the FB185 three degrees, filters). If the result isn't a "fade the rest" hover, it falls back to the tab's own way.
- *Self-check per tab:* the first ~12 frames are timed both ways, and the faster way is kept with a 10% bias to the new one. In headless Chromium, V2 Orbits keeps its own hover and V6 its own camera.

**Headless Chromium, software rendering, input → next frame median (p90):**

| Tab | Pan | Wheel | Hover |
|---|---|---|---|
| V1 | 10.7 → 9.9 | 13.8 → 15.4 | 25.8 (42) → 20.4 (24) |
| V3 | 3.5 → 1.7 | 7.1 → 2.5 | ≈ same |
| V4 | 6.4 → 2.1 | 17.5 → 10.6 | 12.7 → 11.2 |
| V5 | 5.5 → 2.2 | 14.5 → 9.6 | 14.6 → 11.7 |

- *Hover cards:* the same card and the same faded/not-faded state as without the layer at every test point. The one exception is the first point on V3–V6, where the tab's own 0.1 s fade hadn't finished when it was read.
- *Known cost:* a long wheel zoom past 2× has one heavier frame, up to ~45–80 ms, when the real camera is written.

**Seen in a headless browser:** Codona V2 hover, first sync at 3 s / 6 s / 10.5 s / done, all 6 Explorer tabs load with no errors (with and without the layer), hover after zoom on V1. **Not seen:** a real GPU (the CSS path should do better there than in these numbers).

### FB189 · V2 empty states: checklist cards' icon and step numbers on one axis (`source/fb163_es.src.html`)

- FB188 lined up the first-sync card only. The same fix now covers every checklist card: the floating cards top right once GitHub is connected ("Add cloud resources", "Bring your team in", "Map your code") and the guided setup column.
- Step circles move 6px right so their centre sits under the 40px header ring's centre. The connector line moves with them (left 19.5px), and step text starts in line with the card title (gap 18px).
- Rules: `.es-card .es-steps .es-st` and its `::after`, under the FB188 block.

**Verified:** full chain built. Headless browser, dark, 1440×900: guided column measured ring centre = circle centre and title x = step text x on all 7 rows; floating cards checked by putting copies of the column cards into `#esFloat`, same result, screenshot checked. **Not seen:** light mode, and the floating cards reached through the real GitHub flow.

### FB188 · Onboarding: #131417 cards, scan uses the V2 sync component; ring and steps on one axis

- Onboarding source cards (GitHub, AWS, Azure) and the "Your Galaxy is ready" card now use bg/panel #131417 in dark (`--src-bg`, was #202226). Light unchanged.
- Onboarding scan: the % / progress bar / 4 phases are replaced by the same component as the V2 empty-state first sync (ring with the source logo, "Mapping Square · Step N of 6 · %", six numbered steps with live counts), without the card. Same six steps and pacing weights as `fb163_es` SY_STEPS. Ring shows GitHub, or the first connected cloud if GitHub isn't connected.
- Alignment, both places: ring centre and step-circle centre now sit on the same vertical line (steps shifted 6px right), and the step text starts where the title text starts.
- Ready card counts now match the scan (selected repositories, 2 packages each) instead of a fixed "3 repositories · 217 packages".
- Source: `source/onboarding_journey.src.html` (scan CSS, `syHTML()` / `paintScan()`), `source/fb163_es.src.html` (FB188 alignment rules).

**Seen in a headless browser:** onboarding sources hub, scan at 32%, Galaxy ready (dark); V2 empty cards sync card. Measured: ring centre = circle centre and title x = step text x in both. **Not seen:** light mode of the new scan, the done state on screen (built, not screenshotted).

### FB188 · Tabs removed: V2 · Empty guided, Empty state · Guide, Empty state · Map, Decisions (`source/build_index.py`, `index.html`)

- These four tabs are gone from the top bar. V2 · Empty cards stays. Tabs now: Codona V2, V2 · Empty cards, Onboarding journey, Dashboard, Website.
- Only the `TABS` entries were removed. The embedded page blocks (`src-es`, `src-decisions`) and the `Codona_V2_Empty_Guided.html` file are left in place, so `build_index.py` still finds every block it expects and nothing else moves.
- `build_index.py` has a FB188 step that drops the four entries on every rebuild (it can run more than once safely). `index.html` was patched directly with the same step, not rebuilt, so in-progress source work elsewhere wasn't pulled in.
- Old links like `#decisions` or `#empty-map` now open Codona V2 (the default tab).
- Verified: the diff is just those tab lines, the tab script passes `node --check`, and the build step leaves the file unchanged when run twice. Not checked in a browser, because Playwright isn't installed in the sandbox right now.

### FB187 · Billing: full invoices table on Overview, full-height card on Overview + Invoices (`source/fb171_pages.js`, `source/fb171.src.html`)

- Overview's "Recent invoices" (3 rows + View all) is replaced by the same invoices block as the Invoices tab: search, All time, Status, Download all, every invoice, pager. On Overview the "Invoices" title sits in the filter row to save a line.
- On Overview and Invoices the billing body card is locked to the window height. Only the table scrolls; its header sticks and the pager stays pinned under it. Plans and Seats still hug their content (FB183).
- Invoice history extended to 12 rows (May–Dec 2026) so the scroll shows.
- The table area never goes below 220px. On windows shorter than ~1080px the Overview content above it is taller than the space left, so the page scrolls as before.
- Card fill/hug is set with `data-btab` on `.p171` (set in `paint()`).

**Seen in a headless browser:** dark, 1440×1080 and 1440×900, both tabs. Light mode not checked.

### FB187 · Sidebar: neon layer colours, Review moves to the bottom (all Codona tabs + V2)

- Brighter, neon-like icon colours (dark / light): Channel apps #2FA8FF / #0077E6, Use case specs #B15CFF / #8B2CF5, Bounded contexts #FF3DC8 / #E6009E, Contracts #1FF2A0 / #00A86B, Consumers #FF8A1A / #F06A00. Connections stays grey.
- Group order is now Business domain, Integrations, Code, Cloud, Review. The collapsed toolbar and the breadcrumb layer menu (FB167) follow the same order.
- Source: `source/Codona_Prototype_final.html` (`sysMenu()` groups, `<style id="fb149">`), `source/fb167.patch.html` (HEADS). The Galaxy's own layer colours are unchanged.

**Verified:** full chain built (build_flat_light → build_v2 → build_onboarding → build_index), new values and order present in Codona_Prototype_final.html, Codona_V2.html and index.html. **Not yet seen in a browser.**

### FB186 · Open sandbox: files area edge to edge, counts in the subtitle (`Sandbox_Snapshot_Final.html`)

- The dark files area has no side margins and no radius. It fills the row from edge to edge, and its content still lines up with the title (44px).
- The "16 workloads · 214 items classified" line and "Created by … · Syntroper Cloud, encrypted" are gone.
- Subtitle now reads "Payments team · 26 Aug 2026 · 16 workloads · 214 items" when open. The time is gone on every row. Closed rows keep the counts on the right as before.

**Seen in a headless browser:** dark + light, first row open.

### FB185 · Open sandbox, final (`Sandbox_Snapshot_Final.html`)

Standalone, not in the chain. Picked from the FB184 options.

- Open header from C: status chip next to the name, Open in Galaxy (primary), Add files, more. The closed-row numbers hide while open.
- Body sits in a dark well (#0B0B0D dark / #F5F5F5 light) on the normal panel, like today.
- Inside the well: one summary line (16 workloads · 214 items classified, with who made it and storage in grey on the right), then the line-free files list from B ("Files 6", Download all, items · size per file, menu on hover). The file count isn't repeated in the summary because the Files heading shows it.
- Sandboxes in Codona V2 (`source/fb171_pages.js`) are not updated yet.

**Seen in a headless browser:** full page dark + light, first row open.

### FB184 · Open sandbox, round 2: four hierarchy options (`Sandbox_Snapshot_Details_Options_v2.html`)

Standalone study, not in the chain. Round 1 (FB180) stays in `Sandbox_Snapshot_Details_Options.html`.

- Fixes the current layout's problems: three boxes inside each other, seven facts at the same weight, status hidden in that list, the open header repeating the body's numbers (with different values), a menu button on every file.
- A · Numbers first (recommended): status + workloads/items/files strip, files table with an items column, who/when/storage as one grey footer line, Open in Galaxy.
- B · Files first: files take the wide column with a drop zone; status, two big numbers and small facts in a right rail split by one divider.
- C · Actions in the header: the open header shows status next to the name plus Open in Galaxy, Add files and more; body is one summary sentence and file tiles.
- D · Quiet table: one facts line, table with items/workloads/size per file, actions at the foot with Delete in red.
- All options: no inner box, file menus show on hover, header numbers hide while open (A, B, D) or turn into actions (C). Numbers agree everywhere (per-file items add up to the total).

**Seen in a headless browser:** all four open, dark; C in light. **Not seen:** narrow widths (B's rail and C's 3 tiles will need to wrap under ~640px).

### FB183 · Settings layout A is final, in Codona V2

Source: `source/fb171.src.html` (FB181 panel CSS without dots, FB182 A CSS, `fb183js` breadcrumbs), `source/fb171_pages.js` (layout hooks default to A), `source/build_v2.py` (variation files no longer built).

- Codona V2 and both empty-state files now have layout A: a #131417 body panel up to 1200px wide; no Square card on organization and account pages; Back to Galaxy above Organization; the menu sits where the card was.
- The body panel's top lines up with the menu's top on every page (stories, sandboxes, organization, account), so it sits the same distance under the breadcrumbs as the menu. The old 48px top padding is gone.
- Breadcrumbs: "Square / Settings / page" for organization pages, "Square / My account / page" for account pages, "Square / Stories" and "Square / Sandboxes" for business system pages. In light mode the crumb logo has no tile behind it.
- `Codona_V2_Org_Panel.html`, `_Org_Settings_A.html` and `_Org_Settings_B.html` are no longer built; the files on disk are out of date.

**Seen in a headless browser:** Members, Stories, Sandboxes (dark), Billing (light) at 1920px.

### FB182 · Variation: fast Galaxy (`Codona_V2_Galaxy_Fast.html`)

Source: `source/build_fb182.py` (new) → `source/fb182_galaxy_fast.patch.html`. It reads `Codona_V2.html` and swaps the FB178 block for FB182. Codona V2 itself doesn't change. Rerun `python3 build_fb182.py` after `build_v2.py`.

- Same Galaxy (V5 Slim), with the same data, colours, hover cards, route arcs, zoom pill, light mode and dots. It's drawn on a canvas instead of ~7,000 SVG nodes, so the Galaxy is now 4 elements.
- Hover dims the whole diagram with one opacity and redraws only the related items on a small top canvas. The hover hit is worked out from the pointer's angle and distance from the centre, with no DOM lookup. It picks the same item as the SVG at 200 of 202 test points (the other 2 are neighbouring hairline spokes). Thin spokes now also catch the pointer within 3px.
- Pan redraws once per frame. While the wheel is turning, the last image is scaled and goes sharp 140 ms after it stops. Labels are set in screen pixels. Nothing runs while idle.
- Headless Chromium, software rendering, input → next frame (median / p90): hover 18.2 / 24.2 → 4.3 / 5.0 ms, pan 12.1 / 13.5 → 7.2 / 9.7 ms (worst case 146 → 19 ms), wheel 20.0 / 22.6 → 3.3 / 4.0 ms.
- `FB182.exportSVG()` in the console rebuilds the SVG markup, for Figma import.
- Not wired: the FB179 first-sync build-in (empty-state files). It hides SVG groups, and there are none here.

**Seen in a headless browser:** default view, hover card + route arc, zoom 383%, light mode + hover. **Not seen:** on a real GPU or a HiDPI screen, the pages layer over the Galaxy.

### FB182 · Two org settings layouts (`Codona_V2_Org_Settings_A.html`, `_B.html`)

Source: `source/fb182_org_layouts.patch.html` (new), hooks in `source/fb171_pages.js` (`window.P171_LAYOUT`, `window.P171_BACK`; nothing changes when they aren't set), `source/build_v2.py`.

Both are built on the FB181 #131417 panel without dots:

- No Square card on settings pages. A "Back to Galaxy" row with an arrow sits above Organization, with a divider under it.
- Breadcrumbs change to "Square / Settings / Members" (the current page name, from the page heading). "Square" goes back to the Galaxy. Account pages read "Square / My account / …".
- Body up to 1200px wide.
- **A:** the menu moves up into the card's old spot, top left; the body is centred in the space to its right.
- **B:** the menu (280px) sits 12px left of the body, level with the panel top, and the two are centred together in the frame.
- Both open on Members.

**Seen in a headless browser:** A and B at 1920px, dark. **Not seen:** light, narrow windows.

### FB181 · Variation: org settings body in a #131417 panel (`Codona_V2_Org_Panel.html`)

Source: `source/fb181_org_panel.patch.html` (new), `source/build_v2.py` writes the variation file. Codona V2 itself doesn't change.

- Every settings page except Teams puts its body in a #131417 panel with a 24px radius on the black canvas, 48px from the top, 880px wide, like the Figma "12 · Codona V2 · Galaxy (main screen)" frame.
- Inside the panel, cards step up one level (#1C1D21, inputs #26282D, selected toggle #34373E) so they still separate. Sandbox details and source tiles drop to #0B0B0D. Light: white panel, #F5F5F5 cards.
- Opens straight on Billing.
- Dots behind the panel: a still V2 grid (2px dots, 32px apart) across the whole frame, under the menu too. It's pinned to the window so the page card and the frame line up. Light uses black dots.

**Seen in a headless browser:** Billing overview + seats, dark + light.

### FB180 · Settings from the business system card, pill spacing, sandbox details options

Source: `source/fb171_pages.js`, `source/fb171.src.html`; new study `Sandbox_Snapshot_Details_Options.html` (standalone, not in the chain).

- The gear on the Square card now opens settings in the pages layer, not the old General/Sharing overlay. The Square card stays with its search, the gear turns into an X that closes settings, and only the menu card below switches to the settings menu, placed under the card (it used to sit on top of it). "Back to Galaxy" is gone because the X does that job. This also applies when settings open from the profile menu.
- The settings menu adds a Business system group: General (name + Save, owner team, sync schedule, Archive, red Delete) and Sharing (everyone in the organization switch, copy link, people with access).
- The comments + zoom pill sits 12px below the frame edge, matching its 12px right gap. The breadcrumbs don't move (`--v173-pill-t`). The collapsed-rail button that lines up with it moves too.
- `Sandbox_Snapshot_Details_Options.html`: three ways to show a snapshot's details and files, dark + light: A summary strip + one files list (recommended), B facts column + drop zone, C tabs (Files / Workloads / Details).

**Seen in a headless browser:** gear open → Teams, General page, X closes, pill position, options page dark + light. **Not seen:** settings with the sidebar collapsed.

### FB179 · First sync builds the Galaxy, empty-state fixes, billing and sandbox polish

Source: `source/fb163_es.src.html`, `source/build_fb178.py` (→ `fb178_galaxy.patch.html`), `source/fb171.src.html`, `source/fb171_pages.js`, `source/onboarding_journey.src.html`.

**Onboarding**

- The form side is #000000, the same black as the right side (inputs too). Dialogs keep a #141414 surface.

**V2 empty cards + guided**

- No Galaxy behind the empty state in either file.
- The setup ring around the business system tile on the rail is gone; the tile keeps the normal selected ring.
- Steps are joined by a light line, number circle to number circle (left checklist, floating cards, progress card). The old rule never matched.
- Icon tiles: one CSS shadow in both themes, so the resting shadow no longer drops out on hover (that was why Azure lost its shadow). Hover = darker shadow, AWS lifts first, Azure 0.3 s later.
- Light tile shadow = Hamza's Figma values (25645:70611): 0 1px 2px + 0 16px 24px, black 12%, 20% on hover; tile #FFF→#EAEAEA (#DADADA on hover), edge black 4%. Figma bridge was offline, so the values came from Hamza, not a live read.

**First sync (cards)**

- Connect GitHub → Authorize → Start first sync now closes the dialog and turns the business system card into a progress card: GitHub logo in a ring that fills 0 → 100%, "Step n of 6 · %", six steps that check off one by one.
- Steps and what draws on the Galaxy: Read repositories (rings + ticks) → Find bounded contexts (inner arcs) → Trace contracts (API ticks + integration-point spokes) → Map use cases (labels, context by context) → Group channel apps (outer arcs) → Check connections (integrations; colour arrives, grey until then). About 17 s.
- Sidebar rows of started steps lose their lock and count up live; they open once the sync finishes. When it finishes the card returns to search with "Sync: today" and the full Galaxy.
- Keeps running if another page is opened; theme changes re-apply the build state. Reset stops it. Guided keeps its own hero scan (no search card there).
- `build_fb178.py`: every Galaxy part carries `data-l` (layer) and the diagram fires `fb178:render` after drawing.

**Billing**

- The base prototype's global `.gh` (32px square) was sizing every ghost page button: Cancel plan, View all, Edit, Add files. Ghost buttons hug their label again, text centred.
- Cancel plan is red (#F97066 dark / #D92D20 light, red tint on hover).
- Prices in Geist Mono (Google Fonts): current plan, plan cards, credit packs, totals. "Custom" stays Inter.
- Spacing: 24px under the tabs, 32px between sections (cards → Recent invoices, plan cards → Need more?, stats → Members), 24px under the Monthly/Yearly toggle.

**Sandboxes**

- No padding in the list box; rows run edge to edge. Chevron sits on the title line. Add files stays inside its column. The inner details card uses the canvas colour.

**Seen in a headless browser:** cards flow dark + light (steps 1–6, finish), tile hover dark + light, guided empty, onboarding sign-up, billing overview + plans, sandboxes dark + light. **Not seen:** real mouse hover on Cancel plan, mid-sync theme switch.

### FB177–178 · Billing redesign, plain pages, Teams stress test, onboarding layout, V5 Slim Galaxy

Source: `source/fb171_pages.js`, `source/fb171.src.html`, `source/fb173.patch.html`, `source/fb163_es.src.html`, `source/onboarding_journey.src.html`, `source/fb178_galaxy.patch.html` (new, generated by `source/build_fb178.py` from `source/ref_Galaxy-Explorer_V3-V5.html`), `source/build_v2.py`, `source/build_index.py`.

**Organization / pages**

- Every organization tab is the same width (880px; Billing was wider).
- Dots only on Teams. Members, Billing, Activity, Sources, Stories, Sandboxes and the account pages switch them off (`body.nodots` + cleared stage backgrounds, driven by `data-p171page`). The FB176 Org Plain variation is now the default; its file is no longer built.
- The Square business system card stays at the top in organization settings. The old "Square · Organization · 261 members" card is gone. The menu sits in the business system menu's slot, with the same width, row padding (6/12/6/16, 36px), headings (600 12/18) and a "Back to Galaxy" row.
- No strokes on pop-up cards, inputs or page search bars (search uses the input fill). Secondary buttons keep their stroke.
- Tables have no box, radius or side strokes, only dividers between rows.
- Teams: a stress-test hierarchy of 64 people across 22 teams. 6 top teams: Commerce, Fulfilment, Platform, Finance systems, Customer, Security. Sub-teams go two levels deep: Commerce › Checkout › Payments, and Fraud and risk.

**Billing redesign** (refs: Claude, FireBoard, Untitled UI). Tabs: Overview · Plans · Seats · Invoices.

- Overview: current plan card (plan, Monthly/Yearly chip, price, renewal date, next invoice, seat usage bar, Cancel / Compare / Upgrade); AI credits (left, usage bar, auto-reload switch, Buy credits); payment method (Visa •••• 4759, Update, billing email, billing address + VAT); recent invoices.
- Plans: Monthly / Yearly toggle (save 20%), 4 plan cards with features (current outlined), plus "Need more?" with AI credits and extra seats.
- Seats: total / assigned / available / pending stats + bar; members table with Assign seat, Remove seat, Revoke invite (Assign opens Buy seats when there are no free seats).
- Invoices: search, date, status, Download all; invoice table with View + Download.
- Dialogs (working): Buy AI credits (3 packs), Buy seats (stepper, prorated total), Update payment method (card form), Cancel plan.

**Onboarding**

- Every step's heading starts at the same height (12vh). Back / Skip / Continue sit on the same line at the bottom (the form is a flex column; the action row is pushed to the bottom).
- Source cards (GitHub / AWS / Azure) are one step darker: #202226 (V2 input fill), light #F5F5F5.

**V2 empty cards**

- Light mode from Figma 25645:70588 (no more invert): black icons, white→#EAEAEA tiles (#DADADA on hover), rings black 6%, black 12% shadows, card white → #F5F5F5 on hover.
- Add cloud resources hover: both tile colours change together; Azure lifts 0.5 s after AWS.

**Index**

- The old Codona tab is removed; Codona V2 is the first tab and old `#/codona` links open it.

**Galaxy (FB178)**

- Codona V2's Galaxy is now the V5 Slim radial from the team's Galaxy Explorer: the diagram, its hover highlight (unlinked parts dim to 13%, routes drawn) and its hover cards only; no toolbar, search, legend or side panel.
- Own pan + wheel zoom, fits the free area right of the sidebar, works with the zoom pill.
- New light mode: black and white, colour only on integration types and health, no shadows or glows. Hover card white with a 1px #E3E3E3 border.
- The old Galaxy stays in the DOM, hidden, so other features keep working. Comment pins on the old Galaxy are hidden while it shows.

**Not done:** notifications pop-up (frame still not found in Figma). **Not yet seen in a browser:** all of the above. Harness: `outputs/pr/t177.html`.

### Design system docs · round 2: every requested Figma component + all icons (`Syntroper_Design_System.html`)

Source: `source/ds_docs/` — new `catalog.js` (what goes on which page), `figma_render.js` (renders Figma layer trees with --sy-* tokens + generates HTML/CSS/React/TS/Next code), `ingest.py`, `figma/*.json` (85 exported sets, `icons.json`, `icon_library.json`). Rebuild: `python3 source/ds_docs/build_ds_docs.py`.

- New pages (17): Tabs (rounded large/small, inverse, underline, capsule, capsule full width, navigation rail, page tabs, settings tabs), Breadcrumbs, Chips, Avatar, Icon buttons (+ close, back, expand, kbd), Labelled controls, Menus (+ 7 assembled action menus), Filters, Date picker, Table atoms / cells / structure / examples, Chat messages, Composer and voice (all voice states), Sharing, Voice mode flow (6 steps + spec sheet), Icons.
- Icons page: 1,174 Untitled UI + 106 legacy icons, search, set and category filters, 16–32 size; SVG / React / TS / Next / JSON per icon; SVG sprite download.
- Every variant is clickable → code panel shows token list (dark + light swatches) and code generated from the Figma layers. Per-page Spec .md / .json covers every variant with resolved tokens; "Everything .json" now includes these and the icons.
- Figma side: read only. Helper `dsTree` (+ id list `dsIds`) stored in the file's root pluginData; icons are built from vector geometry because `exportAsync` took ~50s per masked iconsax icon.
- Rules: mode=dark/light variants always render in their own theme; frames named "· Light"/"· Dark" too. Bound colour variables with alpha are not double-applied.
- Gaps seen: chips only have mode=dark variants; composer focus/typing border is a raw gradient (#816cf8 → #ca6eff), not tokens; ~60 layers use raw hex paints; inverse rounded tab's inactive label is near-invisible on dark.
- Verified: headless Chromium screenshots of chips (dark/light), tabs, menus, avatar, table cells (both), table examples, composer + voice composer, icons; jsdom smoke over all 28 pages and every code tab, no errors. Not checked: every one of the 85 sets by eye, light mode of chat and tables.

### FB176 · Variation: organization settings with dots only on Teams; full-height body container fix

Source: `source/fb173.patch.html`, `source/fb171.src.html`, `source/fb171_pages.js`, `source/build_v2.py`.

- New file `Codona_V2_Org_Plain.html` (opens on Members). Teams keeps the dot canvas. Members, Billing, Activity and Sources switch the dots off: `body.nodots` stops the FB164 painter and the stage backgrounds are cleared. The body records the open page as `data-p171page`.
- Fix (in Codona V2 too): the data-page body container stopped at its content instead of running full height (`min-height:100%` doesn't resolve inside the scroller). The scroller is now a flex column and the container grows to fill it.

**Not yet seen in a browser.**

### FB175 · Fix: business systems rail hidden; right padding on the top pills

Source: `source/fb173.patch.html`.

- The business systems rail (Square, Zapier, Linear) disappeared while the sidebar was open. FB173 had set the rail to z-index 62 so it stayed above the canvas, but FB156 already had it at 80, above the frame rim (70). At 62 the rim's frame-coloured edge painted over it. That override is removed; the rail is back at 80, still above the canvas (61).
- Tools pill in the breadcrumb bar: right edge now `frame inset + 12px` (24px with the sidebar open, unchanged when collapsed), so it no longer touches the frame edge.

**Not yet seen in a browser** (preview panel not open). Harness: `outputs/pr/t175.html`.

### Design system docs · new page (`Syntroper_Design_System.html`, `/design-system`)

Source: `source/ds_docs/` (`tokens.js`, `components.js`, `app.js`, `style.css`, `shell.html`). Rebuild: `python3 source/ds_docs/build_ds_docs.py`. Not part of the main build chain.

- Docs layout: left sidebar (search, Foundations, Actions, Selection, Inputs, plus "Not imported yet" links to Figma), centre (playground, states grid, anatomy, tokens, Figma notes), right code panel (HTML, CSS, React, TypeScript, Next.js, JSON; copy + download per file).
- Dark by default. Docs chrome light/dark toggle, and a separate preview switch: Dark / Light / Both.
- Read live from Figma: Brand collection (core colours, 55), Mapped (dark/light aliases), 40 text styles, size scale; component sets Button 11003:96434, Checkbox 353:314775, Radio 929:33694, Toggle 399:11312, Input/Field 11003:158135, Input/Hint 11003:157948.
- CSS is generated from the Figma token tables, so preview, code and spec downloads match.
- Downloads: per page `.md` / `.json` spec (every variant, token names, resolved dark + light hex, layout, notes, CSS), `tokens.css`, everything `.json`.
- Core colours edit mode: change a colour and the live kit (dark + light) and every page update; alpha variants follow their base; export changes as JSON, reset.
- Figma gaps flagged on the pages: destructive hover/pressed = default; checkbox/radio unchecked dark border is raw #353b50; checkbox/radio use mode variants; toggle has no light variant and ignores bg/toggle-* tokens.
- Code panel uses JetBrains Mono (the DS `code/*` style); everything else is Inter.
- Verified: scripts parse; jsdom smoke test opens all 10 pages, every tab and file, picks a state, edit mode override + alpha follow. Not yet seen in a browser.

### Galaxy Explorer · stress test by default, live URL

- V1 Rings and V2 Orbits now open on the **Stress test** dataset (it's the first button). `#medusa` opens the real Medusa scan instead.
- `vercel.json`: `/codona/galaxy-explorer` and `/galaxy-explorer` both serve `Codona_Galaxy_Explorer.html`.
- Verified: all scripts in the shell and its 5 pages parse; V1/V2 pages contain the stress default.

### Galaxy studies cleanup · no animated dots, Inter only, no all caps (`Codona_Galaxy_Radial.html`, `Codona_Galaxy_Explorer.html`)

Source: `source/galaxy_radial.src.html`, `source/build_galaxy_explorer.py`. Rebuild: `python3 build_galaxy_radial.py && python3 build_galaxy_explorer.py`.

- **V2 Orbits:**
  - Removed the moving dots, the pulsing red ✕ markers, the route-end dots and the dashed health arcs.
  - Every line is solid now: colour = health (or type), width = traffic, faint = suggested. Failing routes are solid red and a little thicker.
  - A context with problems is filled with its health colour (16% tint plus a solid outline) instead of a pulsing arc.
  - Use-case markers are neutral white shapes, and the orbits and the core ring are solid hairlines.
  - Layer 5 shows "route ends" because there are no point dots in this view any more.
- **Both views and cards:**
  - Mono is gone: every font, including request/response blocks, API lists and counts, is Inter, with tabular numbers.
  - No all caps or letter-spaced labels: context names, ring labels, card headings and section titles are in sentence case.
  - No animation: the intro grow, pulses and the status-pill glow are removed. The status pill is a filled tint with text, and swatches are small filled squares or bars instead of dots.
- **V3–V5 (team pages):** an injected style forces Inter with no letter-spacing, and a small script rewrites all-caps text to sentence case as the page draws it. Real acronyms are kept (API, APIs, AWS, KYC, AML, FX, gRPC, S3 and others).
- Explorer header: Inter and sentence case.

Verified headless: V2 output has 0 dasharray, 0 flow and 0 pulse elements, and no all-caps text in V1/V2. The card and focus test passes and every script parses. Not checked by eye: the preview panel was closed.

### Diagram kit preview · every diagram from one engine, AWS diagram v2 (`Syntroper_Diagram_Kit_Preview.html`, new)

Source: `diagram-kit/preview/src/*.js` + `page.css`. Build: `cd diagram-kit/preview && python3 tools/build_preview.py`. Docs: `diagram-kit/README.md`.

- **One engine:** spec → layout → orthogonal router → SVG. Layouts: layered (context maps, code cards), nested flex (AWS containers), lanes × columns (BPMN, swim lane), grid (flowchart), tidy tree (org), column maths (sequence). Every line is routed by A* around nodes, with port sliding, bus connectors for fan-out/fan-in and label placement. Nothing is hand-placed.
- **AWS infrastructure v2:** official AWS service icons (uploaded set → `diagram-kit/assets/aws_icons.json`, 307 icons). Card nodes. Containers sized from their contents (Cloud › Region › VPC › AZ › subnet). Both AZs line up. VPC endpoints for S3/SQS and the internet gateway sit on the VPC border. CloudFront + WAF added in front of the API, and a DLQ and KMS key added. "Show logs and keys" reveals implicit lines. "Follow an order" steps through the 9 hops one at a time (selection only, no animation).
- **Other diagrams rebuilt in the kit:** L1 Context and L2 Containers (bus connectors, boundary that never wrongly contains a node), L3 BPMN (lanes grow to fit, boundary events, compensation, collapsed pools that span what they talk to), L4 code cards (calls leave from the exact line; open a card and the others slide), Sequence at System / Bounded contexts / Code (column gaps solved from the labels), Flowchart and Swim lane (restored, from FLOW.checkout), Organization (team opens in place).
- **Same interaction everywhere:** one pure `DK.states()` and one CSS rule set per state, from `Syntroper_Interaction_Rules.html`. Selection is white/charcoal, not purple. Layer colours only on kind icons. No animated or moving dashes.

Verified: `node tools/qa.js` reports 0 issues on all 9 samples (no overlaps, no lines through nodes, no labels on nodes or each other, no lines on top of lines). `node tools/smoke.js` runs the built page in a stub DOM and clicks every tab, level, view and action with 0 errors. Static renders of each diagram (with hover, selection and light mode) were checked by eye. **Not seen in a real browser:** the preview panel was closed, so fonts, the fade after a re-layout, and the camera haven't been checked live.

### Flowchart and swim lane in Codona V2: still there, switch hidden

The code is in `Codona_V2.html` (`#dgTog`: Sequence / Flowchart / Swim lane, `data-act="ucfv"`). The top-bar copy of the switch (`.fvt`) has been hidden by `#cTop .fvt{display:none}` since e8cf407 (18 Nov). Not fixed yet.

### Galaxy Explorer · all five galaxy studies in one file, with V2 infinite dots (`Codona_Galaxy_Explorer.html`, new)

Build: `cd source && python3 build_galaxy_radial.py && python3 build_galaxy_explorer.py`

- **Tabs:** V1 Rings · V2 Orbits (ours, from `Codona_Galaxy_Radial.html`) · V3 Classic · V4 Dense · V5 Slim (the team's Galaxy Explorer, kept as-is in `source/ref_Galaxy-Explorer_V3-V5.html`). Arrow keys move between tabs and the URL hash remembers the tab (`#v1`…`#v5`).
- **No conflicts:** each study is a full page in its own iframe (srcdoc, loaded the first time its tab opens), so CSS, globals and handlers can't touch each other. In the shell, our page hides its own V1/V2 switch (`window.GX_EMBED` / `GX_VIEW`).
- **Infinite dots:** new `source/galaxy_dots.js` is a standalone copy of FB164 "B · Calm" using the Codona V2 dark values (rgba(255,255,255,.12), 1px dot, 32px gap). It follows each diagram's camera: the svg viewBox in V1/V2, `#pan` in V3–V5. Dots pan with the diagram, and new dots fade in between the old ones as you zoom, looping with no reset. `Codona_Galaxy_Radial.html` gets the same dots when opened on its own.

Verified: every script in all 5 pages parses; the headless card/focus test still passes (0 errors). Not checked by eye: the preview panel was closed, so the dots and tab switching haven't been seen rendered.

### FB174 · Variations approved and merged into Codona V2

Source: `source/fb171.src.html`, `source/fb171_pages.js`, `source/fb163_es.src.html`, `source/build_v2.py`, `source/build_index.py`.

- Data pages (Stories, Sandboxes, Billing, Sources, Members, Activity) use the Sandboxes backdrop style: a full-height body container in the canvas colour, no stroke, dots only either side. No gap above it. Wider (880px, Billing 1120px) with 40px inside left/right and bottom.
- Stories are cards by default (All / Codebase / Cloud tabs kept). Card covers have no dot pattern.
- Empty cards: the Azure tile now follows AWS after 0.4 s (was 1 s on the lift and on the colour).
- `Codona_V2_Sandboxes_Backdrop.html` / `Codona_V2_Stories_Cards.html` and their index tabs are removed; everything is in Codona V2.

**Not yet seen in a browser.**

### Galaxy studies round 2 · version tabs, health, plain-language hover cards (`Codona_Galaxy_Radial.html`)

Source unchanged in place: `source/galaxy_radial.src.html` → `python3 build_galaxy_radial.py`.

- **Tabs** at the top centre switch versions: **V1 Rings** (the radial diagram) and **V2 Orbits** (new). Any future variant gets added as another tab.
- **V2 Orbits:** each bounded context is a planet. The number inside is its use-case count, the tick ring round it shows its APIs, and the dots inside are its use cases (shape = channel, colour = health). Integrations are curved routes bowed towards the core, so each route has room. Line width = calls per day. Moving dots show live calls in the direction they travel; nothing moves on data links, unknowns or failures, and failures get a red ✕. External services sit on the outer orbit next to the context that calls them.
- **Colour by Health | Type** switch, for both views. Health: lime = healthy, amber = degraded, red = failing (pulses), grey = unknown. In V2, healthy routes stay grey with lime moving dots, so only problems stand out. Type keeps the neon type palette; Workflow step moved to indigo so it isn't confused with healthy lime. In V1, a status dot appears only on use cases at risk.
- **Hover cards** follow the cursor, with every element explained in plain words:
  - **Integration:** a sentence on how the two parts connect, by type (direct request / workflow step / data link / broadcast event / outside call / gRPC), status with last call, what's wrong, the request and response, calls per day, p95, error %, a 24 h sparkline, the use cases that rely on it, and the source file.
  - **Bounded context:** what it handles, its partner contexts, the data it owns, a health bar of its connections, and its use cases at risk.
  - **Use case:** who uses it, what's behind it, a verdict ("At risk: payment.captured event is failing…"), its APIs and dependencies.
  - Externals, channels, the core and legend rows also have cards.
  - Click pins a card bottom-right; hovering other things still previews them.
- **Medusa telemetry** is illustrative: payment.captured is failing, inventory adjust and SendGrid are degraded, PAYMENT_SERVICE_ADDR is unknown. Requests and responses were written from the workflow code. The stress set is seeded at random.
- Share links: `#v2`, `#type`, `#stress`, `#links`, `#focus=ctx:payments`.

Verified: V2 default render in preview. Every card and focus (534 keys × both views × both modes × both datasets) was rendered headless with no errors, NaN or undefined. Not checked by eye: hover-card placement, V1 in Health mode, V2 stress test.

### Galaxy radial study · `Codona_Galaxy_Radial.html` (new, standalone, not in the build chain)

Source: `source/galaxy_radial.src.html` + `source/build_galaxy_radial.py` (copies SNAP…EXTS verbatim from `Codona_V2.html`, so it shows the same Medusa scan). Rebuild: `cd source && python3 build_galaxy_radial.py`.

A clean black-and-white redraw of the 6-layer Galaxy from the 15 Dec Arsalan review and the mapping-studies references. Colour is used only for integration type.

- **Layers, outside → in:** 2 use cases (plain radial text, no chips, spread round the full circle) · 1 channel apps (glyph ring: ■ Storefront, ▲ Admin, ○ Background) · 3 APIs (one tick per operation; long = write, short = GET; 2-digit count) · 4 bounded contexts (solid band = reviewed, dashed = suggested, plus a neon strip showing the mix of integration types) · 5 integration points (dots on 3 platform rings: Calls, Events, External; filled = provides, hollow = consumes) · 6 integrations (straight colour-coded spokes; straight chords appear between both ends on hover).
- Text never reads upside down: radial labels flip on the left half, context names run clockwise on the upper arc and anticlockwise on the lower arc.
- Hover traces, click pins. The pinned item shows as a chip in the search bar with × (Google Maps behaviour). An event shows all of its subscribers. Clicking a type in the legend shows every integration of that type.
- Layer toggles 1–6, "Show all links", zoom with the scroll wheel, drag to pan, double-click to reset.
- **Stress test** switch: a seeded synthetic bank (20 contexts, ~258 use cases, ~800 APIs, ~230 integrations) for checking density.
- Built as a small vanilla-JS engine (`render(data)` plus adapters `fromCodona()` / `stress()`). No layout library, because the radial layout is plain trigonometry.
- Share links: `#stress`, `#focus=uc:checkout`, `#links`.

Verified in preview: default Medusa render, Complete Checkout pinned (chords, chip, info card), stress render. Not verified: dragging and zooming by hand, light mode (it has none).

### FB173 · Pages on the canvas, rail motion, empty-state polish, two bug fixes

Source: `source/fb173.patch.html` (new, after FB172 in `build_v2.py`; index block `src-fb173` + "FB173 loader"), `source/fb171.src.html` + `source/fb171_pages.js` (pages), `source/fb163_es.src.html` (empty states). New variation files: `Codona_V2_Sandboxes_Backdrop.html`, `Codona_V2_Stories_Cards.html` (index tabs "V2 · Sandboxes backdrop" and "V2 · Stories cards").

**Bugs**

- Clicks and zoom stopped working after opening any settings / Stories / Sandboxes page once. Cause: the closed page card stayed over the canvas at opacity 0 and caught every click and wheel. A closed card now has `pointer-events:none` + `visibility:hidden`.
- Old Codona screens flashed before V2 on load. The V2 builds now hide the page in `<head>` (`html.v173-boot`) and fade it in after `load` + 160 ms, once every layer has run (5 s fallback).

**Pages (Organization, Account, Stories, Sandboxes, Sources)**

- No card fill, stroke or radius: pages sit on the dot canvas. Galaxy content under an open page is hidden; the dots stay.
- Content column max 760px, centred (Billing 1080px).
- Organization / account menu hugs its items (no full-height card), no strokes, white 2px bar on the active row.
- Teams: the map is the canvas (no frame, no "Square's map" card, no Open Galaxy button, transparent so the V2 dots show). Title + Invite members / Create team float on top.
- Page search bars: one colour (business system search colour), the second dark box inside is gone.
- Stories: All stories / Codebase / Cloud underline tabs with counts; two cloud stories added.

**Variations to approve**

- Sandboxes backdrop: narrow column keeps the canvas colour behind it (no stroke), dots visible only outside it.
- Stories cards: the same data as cards (thumbnail, title, workload chip, owner, access, updated; share + more on hover).

**Shell**

- Sidebar active row: white 2px bar on the left again (not in Empty cards, where nothing is active).
- Use case specs icon: ellipse without the inner line.
- Rail: switching business systems grows the new pip and fades in its ring; the old one shrinks out. The ring is now a `::after` (the old box-shadow ring was `!important` and couldn't animate).
- Profile (HM): fully round ring that fades in when the menu opens.
- Collapse button (sidebar open) = the expand icon mirrored.
- Tools pill (comments, zoom) and the notifications + profile pill sit in the breadcrumb bar (36px, centred in the bar). `#vCodona` z-index 61 so the pill can float above the bar; rail 62, menus and `#esFloat` raised to stay above it.

**Empty states**

- Questions (and the Review heading) hidden while no source is connected.
- Empty cards: no 01/02/03 or Start here / Optional chips (a Complete chip still shows when done); no progress line under the lead.
- Icon tile on card hover: gradient #37393F → #1E1E22 (cloud's second tile 1 s later).
- After the first scan, the open setup steps float top right as accordion cards (Map your code / Add cloud resources / Bring your team in), each folds on its own; folding toggles the live element so it animates. Guided checklist folding uses the same fix.
- Walkthrough (both modes): 1 switch business systems (rail), 2 the sidebar, 3 profile (notifications + settings), 4 connect your source of truth (code + cloud cards together), 5 bring your team in, 6 the business system bar (sync, settings, search). Steps can now highlight several elements at once.

**Not done:** notifications pop-up from Arcus Desktop Dark — not found by name in Figma; waiting for Hamza to select it.

**Verified:** syntax of every changed script, build chain, index loader. **Not yet seen in a browser:** all of the above (the preview panel wasn't open). Harness: `outputs/pr/t173.html` cycles 12 states every 6 s.

### FB171 · Codona V2 pages layer (organization, account, stories, sandboxes)

Source: `source/fb171.src.html` (CSS and map holder), `source/fb171_pages.js` (controller and pages), `source/fb171_uui_icons.json` (28 Untitled UI icons exported from the Figma Design System). `build_v2.py` combines these into `source/fb171.patch.html`, which goes into Codona V2, both empty states and `index.html` (block `src-fb171`).

**Layout**

- Organization, Apps, My Account, Stories and Sandboxes open in one full-height card on the right. The card uses the canvas colour with a 1px border, and the V2 dots show around it. The Galaxy tools hide while a page is open. Esc or the back arrow closes it.
- Organization and My Account put their menus in the floating left sidebar, which is the only sidebar. Organization has Teams, Members, Billing, Activity and Apps; My Account has My profile, Notifications, Hotkeys and Themes.
- Stories and Sandboxes keep the business system sidebar and show their row as active.
- Other "Organization settings" links in Codona open the same page.

**Pages** (from Arcus Desktop Dark › Section 26, rebuilt with the DS: 32px pill buttons, 32px inputs, V2 tokens, light and dark)

| Page | Figma source | Contents |
|---|---|---|
| Teams | Teams - Admin View 9279:126536 | The empty-state map (`Syntroper_Org_Empty_States.html`, map mode) inside the card, with V2 colours |
| Members | — | Table with search and Invite member |
| Billing · Plans | 8930:84727 | 4-plan comparison, current plan highlighted |
| Billing · Invoices | 8955:85414 | Payment card, billing alert and recipient emails, invoice table with pagination |
| Billing · Seats | 8955:85864 | 4 seat counts, members table with Assign/Remove seat, Buy seats |
| Activity | 9317:128218 | Feed with source badges, unread dots, Mark all as read |
| Apps (Integrations) | 7583:62160 / 7583:62246 | Integrations table (empty state before code is connected) and an "Available integrations" dialog for GitHub, AWS, Azure and Confluence |
| My profile | 8752:159074 | Photo, name, email, auth provider, account ID, Save changes |
| Notifications | 8752:161124 | Five switch rows |
| Hotkeys | — | Shortcut list |
| Themes | — | Dark / Light / System; switches the real theme |
| Stories | 11094:108090 | Story table: thumbnail, workload chip, owner, access, updated, share/more |
| Sandboxes | 9389:128538 | Expandable rows with details and files |

**Where the content differs from Arcus**

- Current plan is Founding Live Context ($249/mo). The Figma frame contradicted itself: it said "Sensible" and a $359 invoice while showing the Free plan as current.
- Notification rows have distinct copy. Figma repeated "Allow team notifications" three times.
- Integration descriptions are real. Figma used "Backstage is an open-source developer portal" as placeholder text.
- The bell on the rail is unchanged. Notifications is a My Account tab, as in Figma.

**Also in FB171**

- Sidebar colours (Codona V2 and both empty states): every inactive row's title, icon and lock use text/secondary (`--v2-text-2`). Only the active row is white. Category icons (channel apps, use cases, bounded contexts, contracts, consumers, connections) keep their colours. In Empty cards no row is active, so Galaxy is grey too.
- Empty cards: on hover a card's background turns one step lighter (#131417 → #1A1B1F in dark, white → #FAFAFA in light). On the cloud card, AWS lifts first and Azure lifts 1 second later.

**Verified:** sidebar colours in Empty cards, and light-mode Teams at a narrow width. That check showed missing menu icons and a squeezed header, and both are fixed. **Not yet seen:** the other pages, dark mode, and the map inside the iframe. Test harness: `outputs/pr/t_cycle.html` steps through 16 page and theme states every 7 seconds.

### FB170 · Onboarding journey + empty cards art

Source: `source/onboarding_journey.src.html`, `source/fb163_es.src.html`, `source/fb170_card_art/`.

**Onboarding (`Syntroper_Onboarding_Journey.html`)**

- No validation anywhere. Empty fields, empty codes and no selected repositories all still let you continue.
- The form side and the inputs are #141414.
- Microsoft and LinkedIn sign-in sit next to Google and GitHub, in a 2×2 grid.
- New step after Invite teammates: **Connect your source of truth**, with three cards (GitHub, Amazon Web Services, Microsoft Azure). Connect → allow access → you land back on the same cards with a green **Connected** pill and a Manage button (pick repositories or accounts, then Done). Connect another or continue. "Skip for now" shows only while nothing is connected.
- Setup is now 6 steps (Organization, Invite, Sources, Review, Scan, Explore). Review lists each source.
- Progress dots are left-aligned and built once, so the current dot expands and the previous one collapses smoothly. The skipped step is a hollow ring; it used to be a striped dot that looked broken.

**V2 · Empty cards**

- No sidebar row is selected, Galaxy included.
- Card art is Hamza's Figma frames (Syntroper - Product 25625:731982): GitHub tile on Map your code, AWS + Azure tiles on Add cloud resources, user-plus on Bring your team in. The glass effect was removed in Figma, so the tiles end in solid #131317.
- On card hover the icon tile lifts 6px and its shadow gets darker. The glow line tried earlier was removed.

**Verified:** onboarding flow logic (script test of every step), sign-up screen in the preview, the card art in the preview. Hover motion not seen.

---

<!-- Add new entries above this line, newest first. -->
