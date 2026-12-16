# Syntroper prototype · changelog

A running log of what changed, newest first. Each entry lists what changed, where it lives in the source, and what was or wasn't verified.

Build chain after any source change:

```
cd source
python3 build_v2.py && python3 build_onboarding.py && python3 build_index.py
```

---

## 16 Dec 2026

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
