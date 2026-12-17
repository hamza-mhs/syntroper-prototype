# Codona V2 — handoff for development · 16 Dec 2026

_Generated 17 Dec 2026 from the prototype (`source/dev/entries_16dec.py`). These items sit at the top of the review guide in `Codona_V2_Dev.html`, under "16 Dec 2026", in two tabs: **Codona V2** and **V2 · Empty cards**. The 15 Dec items are in `CODONA_V2_HANDOFF.md`._

## How to read this

- **Open the design:** the `development` branch deploy (Vercel). Pick a tab at the top (Codona V2 or V2 · Empty cards), then click **Review guide** (top right). Newest day on top; pink numbers mark each item on the design; click a row or a number and the prototype goes to that state for you (it opens the page, the dialog, or runs the GitHub flow). Dark / Light switch at the top of the guide.
- **What to build from today:** organization settings (menu, page body, Members, Billing, Activity, Sources, Add a source), the Sandboxes page, small shell updates, and the empty state: the three setup cards, the full GitHub flow up to and including the first sync, the setup cards top right after GitHub is connected, and the walkthrough frame.
- **Status chips:** "Final" = build as shown. "Close to final" = build it; the missing screens are named. "UI only · flow not final" = build the card and button, treat any dialog behind it as a placeholder. "Films will change" = build the frame, not the films.
- **Not in this handoff:** listed at the end of this file and at the bottom of each tab in the guide.
- **Values were read from the built prototype** (headless Chromium, 1440×900, dark) on 16 Dec. Light values are given where they differ and were designed; anything not listed follows the 15 Dec colour tables.

## Contents

1. **Codona V2**
   - [Organization settings](#codona-v2-organization-settings)
   - [Business system pages](#codona-v2-business-system-pages)
   - [Shell updates](#codona-v2-shell-updates)
2. **V2 · Empty cards**
   - [Empty state (nothing connected yet)](#v2--empty-cards-empty-state-nothing-connected-yet)
   - [Connect your codebases (GitHub)](#v2--empty-cards-connect-your-codebases-github)
   - [After GitHub is connected (setup cards top right)](#v2--empty-cards-after-github-is-connected-setup-cards-top-right)
   - [Walkthrough](#v2--empty-cards-walkthrough)
3. [Not in this handoff](#not-in-this-handoff)
4. [Motion added today](#motion-added-today)

## Codona V2 · Organization settings

### 18. Settings open from the business system card

**Where:** Gear on the business system card; profile menu → Organization

**Before:** The gear opened an old General / Sharing overlay that covered the card.

**Now:** The gear opens organization settings on the canvas. The business system card stays on top with its search. The navigation card below turns into the settings menu: "Back to Galaxy", a divider, then Organization › Teams, Members, Billing, Activity, Sources. The page body opens to the right. The General and Sharing pages are gone. Esc, "Back to Galaxy" or "Square" in the breadcrumb close settings.

**Design values**

- Menu card: 340px wide, same slot and style as the navigation card (radius 24px, #131417, card shadow)
- Rows 36px, padding 6px 12px 6px 16px, gap 12px, icon 18px, 14px/22px medium, text #B4B6BC
- Active row: background #2B2D33, text #F5F5F5, 2px inset bar on the left in #F5F5F5 (box-shadow inset 2px 0 0 #F5F5F5)
- Group heading "Organization": 12px/18px semibold #B4B6BC, padding 12px 16px 4px
- "Back to Galaxy" row = normal row with arrow-left icon; 1px divider #2B2D33 under it, margin 6px 12px 2px
- Menu order: Teams, Members, Billing, Activity, Sources (Teams is not in this handoff, see the bottom of the list)

**How the prototype does it**

- P171.open("org", page) / P171.close() in source/fb171_pages.js; menu = aside.p171side, body = section.p171
- A closed page must not catch clicks: closed state = pointer-events:none + visibility:hidden (an invisible card over the canvas broke zoom and clicks before 16 Dec)
- In the prototype the gear lands on Teams

### 19. Settings page body (layout A)

**Where:** Right of the settings menu, on every settings page

**Before:** Pages sat in a full-height card on the right with a 1px border and dots around it.

**Now:** Each page sits in one rounded panel that starts 40px right of the menu, with its top level with the menu top. Title and subtitle on the left, the page actions (search, primary button) on the right. Data pages have no dot grid (only Teams keeps dots).

**Design values**

- Panel: #131417 dark / #FFFFFF light, radius 24px, padding 28px 32px 32px, up to 1200px wide, 40px gap to the menu, top = menu top
- Cards inside the panel step up one level: #1C1D21 dark / #F5F5F5 light; inputs and chips #26282D dark; selected segment #34373E
- Title 20px/28px semibold #F5F5F5; subtitle 14px/22px #B4B6BC, 4px under the title
- Page search: 240×32px, radius 9999px, padding 0 10px, gap 8px, fill #26282D, no stroke, 16px icon
- Primary button: 32px pill, padding 0 12px, 12px/18px semibold, white with black text (light: #141414 with white text)
- No dots on Members, Billing, Activity, Sources, Stories, Sandboxes and account pages

**How the prototype does it**

- .p171 .p-wrap (panel), .p-head h1 / p, .p-acts; body[data-p171page] drives the no-dots rule (body.nodots)

### 20. Breadcrumbs for pages

**Where:** Breadcrumb strip while a page is open

**Before:** Pages had no breadcrumb of their own; Contracts and Consumers both read "Integration points".

**Now:** Organization pages read "Square / Settings / Members". Account pages read "Square / My account / …". Business system pages read "Square / Stories" and "Square / Sandboxes". Contracts and Consumers now read "Square / Contracts" and "Square / Consumers". Clicking "Square" goes back to the Galaxy. In light mode the crumb logo has no tile behind it.

**Design values**

- Same breadcrumb style as 15 Dec: 13px, current step semibold #F5F5F5, "/" separators in tertiary text

**How the prototype does it**

- fb183js in source/fb171.src.html sets the trail from the open page heading

### 21. Tables, chips, checkboxes and pager on pages

**Where:** Members, Billing (seats, invoices), Sources

**Before:** Tables sat in a box with a radius and side strokes.

**Now:** Tables have no box: only a divider between rows. The same table, chip, checkbox and pager are used on every page.

**Design values**

- Header cells 40px high, padding 0 12px 0 8px, 12px/18px medium #92959D
- Body cells padding 8px 12px 8px 8px, 14px/22px #B4B6BC; primary text in a cell 14px/22px medium #F5F5F5, secondary 12px/18px #92959D; avatar 32px
- Row divider 1px #2B2D33 (light #E3E3E3); no outer border, no radius
- Checkbox 16px, radius 4px, unchecked = inset 1px #41444C; checked = primary action colour
- Chip 22px high, padding 0 8px, radius 9999px, 12px/18px medium, fill #26282D, text #B4B6BC; green chip rgba(52,199,89,.16) with #B3EFBD text (+ 6px dot or 12px check)
- Pager row 49px, padding 10px 12px: rows-per-page select · "Rows per page" · spacer · "Page 1 of 1" · 28px previous / next (secondary icon buttons, radius 8px)

**How the prototype does it**

- .p-tbl, .p-chip(.ok), .p-ck, .p-foot

### 22. Row menus, filters and search on pages work

**Where:** Every ⋮ button, Filters / All time / Status buttons, every page search, select-all

**Before:** Most of these buttons did nothing.

**Now:** Every ⋮ opens a menu: Members (change role, add to team or resend invite, remove), Sources (sync now, settings, disconnect), Sandbox files (download, open in Galaxy, remove). Filters, All time and Status open their menus. Every page search filters its rows. Select-all ticks every row. Menus open inside the page, so clicking in them never closes the page.

**Design values**

- Menu: padding 4px, radius 12px, #131417, shadow 0 12px 32px rgba(0,0,0,.4) + 1px ring #2B2D33
- Items 34px, padding 0 10px, radius 8px, gap 8px, 14px/20px; hover #24262A; destructive items in red (#F97066 dark / #D92D20 light)

**How the prototype does it**

- source/fb190.patch.html, menus .p190m (role=menu, items role=menuitem)

### 23. Members page

> **Status:** Possibly in this round

**Where:** Settings › Members

**Before:** A plain table with search and Invite member.

**Now:** Title "Members", subtitle "N people in Square.". Search members + Invite member on the right. Table: select, Member (avatar, name, email), Role, Teams, Last active (or an "Invited" chip), ⋮. Pager under the table.

**Design values**

- Uses the page body, table, chip and menu values above
- Invite member = primary button with user-plus icon 16px

**How the prototype does it**

- PAGES.members() in source/fb171_pages.js

### 24. Billing · Overview

**Where:** Settings › Billing (first tab)

**Before:** Plans, Invoices and Seats from Arcus; wider than other pages; no overview.

**Now:** Tabs Overview · Plans · Seats · Invoices. Overview: current plan card (plan name + Monthly/Yearly chip, one-line description, price, renews on, next invoice, seats used with a bar, Cancel plan / Compare plans / Upgrade plan); two cards side by side for AI credits (credits left, usage bar, Auto-reload switch, Buy credits) and Payment method (card, Update, billing email, billing address + VAT); then the full invoices table. On Overview and Invoices the panel fills the window height and only the table scrolls.

**Design values**

- Tabs: underline style, 36px high, gap 20px, 14px/22px medium; active #F5F5F5, others #B4B6BC; 1px #2B2D33 line under the row; 24px under the tabs
- Cards: padding 20px, radius 20px, fill #1C1D21, 12px apart; 32px between sections
- Label "Current plan" 12px/18px medium #92959D; plan name 20px/28px semibold; price 32px/40px semibold in Geist Mono ("Custom" stays Inter)
- Meta row 14px/22px #B4B6BC, gap 8px 24px, 16px icons; usage bar 6px, radius 9999px, track #26282D, fill #F5F5F5 (warning colour from 90%)
- Cancel plan: ghost button in red #F97066 (light #D92D20), red tint on hover
- Credits number 24px/32px semibold; switch 36×20px, on = white
- Invoices block: filter row 32px (title "Invoices", search, All time, Status, Download all), 24px above, 8px below; table area never below 220px; header row sticks, pager pinned under the table

**How the prototype does it**

- PAGES.billing() tab "overview"; card fill/hug set by data-btab on .p171
- Geist Mono is loaded from Google Fonts for prices only

### 25. Billing · Plans

**Where:** Settings › Billing › Plans

**Now:** A Monthly / Yearly switch (Yearly · save 20%), then four plan cards: Free, Founding Live Context (current, outlined), MSP Pilot, Enterprise (Custom). Each card: name, one line, price per month, a full-width button (Current plan / Downgrade / Upgrade / Contact sales) and a feature list with checks. Below, "Need more?" with AI credits and Extra seats rows.

**Design values**

- Segmented switch 32px, padding 2px, gap 2px, radius 9999px, fill #26282D; selected #34373E, 12px/18px medium
- Plan cards: padding 16px, radius 20px, fill #1C1D21, gap 12px; current = 1.5px inset ring #F5F5F5 + green "Current" chip
- Price 24px/32px semibold (Geist Mono) + "/ month" in secondary text
- Section heading "Need more?" 14px/22px semibold, 32px above, 10px below

**How the prototype does it**

- PAGES.billing() tab "plans"; .b-plans .b-pc(.cur), .b-seg

### 26. Billing · Seats

**Where:** Settings › Billing › Seats

**Now:** Four stat tiles (Total seats, Assigned, Available, Pending invites) and a usage bar, then Members with search and Buy seats. Each row shows the seat state (Assigned / No seat / Invited) and one action: Remove seat, Assign seat, or Revoke invite. Your own row says "You". Assigning when no seats are free opens Buy seats.

**Design values**

- Stat tiles: padding 16px, radius 16px, fill #1C1D21, gap 12px; label 14px secondary, number 24px/32px semibold, 4px apart

**How the prototype does it**

- PAGES.billing() tab "seats"; billAct("bseat")

### 27. Billing · Invoices and billing dialogs

**Where:** Settings › Billing › Invoices; buttons on Overview, Plans and Seats

**Now:** Invoices: the same invoices block as Overview (search, All time, Status, Download all, table with Invoice / Date / Amount / Status / View + Download, pager). Dialogs: Buy AI credits (three packs, one marked Best value, total, Buy), Buy seats (stepper, prorated total), Update payment method (card number, expiry, CVC, name, default checkbox), Cancel plan (end date, Keep my plan / red Cancel plan).

**Design values**

- Dialog: scrim rgba(0,0,0,.64); panel #131417, radius 24px, padding 28px, shadow 0 16px 40px rgba(0,0,0,.45)
- Dialog title 18px/26px semibold; actions right-aligned, Cancel = ghost, confirm = primary

**How the prototype does it**

- billDlg(kind) in source/fb171_pages.js; .p171dlg.b-dlg

### 28. Activity page

**Where:** Settings › Activity

**Before:** Feed from Arcus with source badges.

**Now:** Title "Activity", subtitle "Everything that changed in Square.", Mark all as read on the right. One row per event: avatar with a small source badge (GitHub, team, scan, comment, story…), "Name did something" with the object in bold, time under it, and a dot on the right while unread. Mark all as read clears the dots.

**Design values**

- Row: padding 14px 4px, gap 12px, 14px/22px; divider between rows
- Avatar 32px; source badge 18px circle, #000000 fill, 12px icon, sits on the avatar bottom right
- Time 12px/18px #92959D; unread dot 8px #F5F5F5, 8px from the top of the text

**How the prototype does it**

- PAGES.activity(); .p-feed .p-ev(.read) .src .tm .un

### 29. Sources page

**Where:** Settings › Sources (was "Apps" / "Integrations")

**Before:** Called Apps / Integrations, with an Arcus integrations table.

**Now:** Title "Sources", subtitle "The tools Syntroper reads to map Square.". All time, Filters, search and Add source on the right. Table: select, Source (logo, name, account line), Status (green Connected), Type, Last activity, ⋮. Before anything is connected the table shows an empty state with Add source.

**Design values**

- Logo tile in rows: 32px, radius 8px, #FFFFFF with 1px inset #2B2D33
- Connected chip: green chip with a 6px dot

**How the prototype does it**

- PAGES.apps() (the page key is still "apps"); empty state when body.es-nocode

### 30. Add a source dialog

> **Status:** Connect flows behind each tile not final

**Where:** Sources › Add source

**Before:** A 640px dialog with small logos.

**Now:** An 820px dialog grouped by Source code (GitHub), Cloud (AWS, Azure) and Docs (Confluence). Each source is a tile: logo, name, one line, and Connect or a green Connected chip, all top-aligned. Search filters the tiles and hides empty groups. Connect shows "Connecting…", then Connected, and the source appears in the table.

**Design values**

- Panel 820px, padding 28px, radius 24px, #131417, shadow 0 16px 40px rgba(0,0,0,.45); title 18px/26px semibold
- Group label 12px/18px medium #92959D, margin 14px 0 8px
- Tile: two per row, padding 16px, radius 16px, fill #202226, gap 16px; logo 48px tile radius 12px with a 28px mark

**How the prototype does it**

- dlgOpen() in source/fb171_pages.js, upgraded by source/fb190.patch.html; .p171dlg .p-ig

## Codona V2 · Business system pages

### 31. Sandboxes page (final open sandbox)

**Where:** Navigation › Cloud › Sandboxes

**Before:** Expandable rows with a Details column and a box inside a box; numbers that did not agree.

**Now:** Search and Filters, then one row per sandbox. Closed row: chevron, name, "Payments team · 26 Aug 2026", and "6 files · 214 items · 16 workloads" on the right. Open row: Completed chip after the name; Open in Workload (primary), Add files and ⋮ on the right (these never fold the row); subtitle gains " · 16 workloads · 214 items"; the files sit in an edge-to-edge dark area with "Files 6", Download all, and one line per file with items · size and a ⋮ on hover. All numbers agree.

**Design values**

- Row header: padding 14px 16px, gap 12px; name 14px/22px medium; subtitle 12px/18px #92959D, 2px under, 16px avatar
- Actions: 28px buttons, gap 4px, top-right of the open row; Download all and ⋮ both end 16px from the right
- Files area: no radius, full row width, #0B0B0D dark / #FAFAFA light, padding 12px 16px 8px 44px (content lines up with the title)
- File line 40px, padding 0 8px, radius 8px, gap 10px, 16px file icon; size text secondary; menu shows on hover

**How the prototype does it**

- PAGES.snap() in source/fb171_pages.js; .p-sbx.p196(.open) .hd .acts .p-well .p-file; header button and action buttons are siblings

### 32. Package versions run edge to edge

**Where:** Packages list, open a package

**Updates:** 61. Package versions without arrows, in a recessed box (15 Dec 2026)

**Before:** 15 Dec: versions in a recessed box inset 8px from the card, radius 12px.

**Now:** An open package's version list looks like the sandbox files area: full card width, no inset, no radius, darker fill. The version chips stay in line with the rows above.

**Design values**

- Fill #0B0B0D dark / #FAFAFA light, radius 0, no shadow, padding 4px 0
- Version rows padding 4px 14px 4px 40px; hover #1C1D21 dark / #F0F0F0 light

**How the prototype does it**

- source/fb199.patch.html (#pkRows .pkv-box)

### 33. Workloads uses the V2 business system card

**Where:** Navigation › Cloud › Workloads

**Before:** Workloads had its own older card: repositories/packages line, second sync date, refresh icon.

**Now:** The same business system card as everywhere else: name, sync chip, gear, search. No levels bar here. The gear goes back to the Galaxy and opens settings.

**Design values**

- Same values as "Business system card" (15 Dec): 340px, padding 8px, radius 24px, 84px high without levels

**How the prototype does it**

- Prototype copies every #cPanel business-card rule onto #fnav .wl-sys at load; in production use one component

### 34. CI/CD and tests uses the page frame

**Where:** Navigation › Code › CI/CD and tests

**Now:** The body sits in the same panel as Stories and Sandboxes: 40px right of the sidebar, 44px from the right, up to 1200px wide and centred, radius 24px, padding 28px 32px 32px.

**Design values**

- At 1600px wide: left 460, top 62, width 1084 (same as Sandboxes)

**How the prototype does it**

- source/fb190.patch.html

## Codona V2 · Shell updates

### 35. Tools pill and account pill sit in the breadcrumb bar

**Where:** Top right, inside the breadcrumb strip

**Updates:** 46. Tools pill top right: comments + zoom (15 Dec 2026)

**Before:** 15 Dec: tools pill 40px high floating under the strip.

**Now:** The comments + zoom pill (and, with the rail collapsed, the notifications + profile pill) are 36px high and sit inside the breadcrumb strip, 12px below the frame edge and 12px from the right edge. They float above the strip.

**Design values**

- Pill 36px, padding 2px, gap 2px, radius 9999px, #131417, shadow 0 8px 20px rgba(0,0,0,.33)
- Right edge = frame inset + 12px (24px from the window with the rail open)

**How the prototype does it**

- #cDock; #vCodona z-index 61 so the pill can sit over the strip; rail 62, menus and floating setup cards above

### 36. Switching business systems animates

**Where:** Business systems rail

**Now:** Picking another business system grows the new one's selected pip and fades its ring in, while the old one shrinks out. The profile avatar gets a fully round ring that fades in while its menu is open.

**Design values**

- Selected tile 40px, radius 12px, ring drawn outside the tile
- Ring in 340ms cubic-bezier(.22,1,.36,1); old ring out 260ms ease

**How the prototype does it**

- Ring is a ::after so it can animate (the old box-shadow ring was !important)

### 37. Navigation: Review group moves to the bottom; row colours

**Where:** Navigation card

**Updates:** 57. Navigation links (15 Dec 2026)

**Now:** Group order is Business domain, Integrations, Code, Cloud, Review. The breadcrumb layer menu and the collapsed toolbar use the same order. Inactive rows (title, icon, lock) use secondary text #B4B6BC; only the active row is white, with a 2px white bar on its left.

**Design values**

- Inactive text/icon #B4B6BC (light #52525B); active #F5F5F5 + inset 2px bar
- New icon colours are NOT part of this handoff (see bottom of the list)

**How the prototype does it**

- sysMenu() groups in source/Codona_Prototype_final.html; HEADS in source/fb167.patch.html

### 38. Collapse button icon

**Where:** Top of the business systems rail

**Now:** With the sidebar open, the collapse button shows the expand icon mirrored, so the two buttons read as a pair.

**How the prototype does it**

- #v2Hide gets the mirrored expand svg (HIDE in source/fb173.patch.html)

## V2 · Empty cards · Empty state (nothing connected yet)

### 10. The empty workspace

**Where:** Whole screen before GitHub or a cloud is connected

**Now:** The business system card shows a grey "Not synced" chip and a disabled search that says "Search opens after the first sync". Every navigation row except Galaxy is locked: a 16px lock on the right, no count. Clicking a locked row shows a toast ("Use case specs opens after you connect GitHub") and pulses the card that unlocks it. No row is selected. The Review group (Questions) is hidden. No Galaxy is drawn; the dot grid stays.

**Design values**

- Locked row = normal row, text #B4B6BC, lock icon 16px on the right
- Toast: bottom centre, 8px from the window edge, 36px high, padding 8px 16px, radius 9999px, #131417 + card shadow, 13px/20px medium
- Not synced chip: same shape as the sync chip, in neutral grey

**How the prototype does it**

- body.es-on.es-empty.es-nocode; locked rows .row.fnv-i.es-lock; #esToast

### 11. Three setup cards

**Where:** Centre of the canvas

**Now:** Heading "Finish setting up Square" and "1 of 7 steps complete · Only the code setup is needed for your first Galaxy.", then three cards in a row: Connect your codebases (Connect GitHub, primary), Connect your cloud environments (Connect cloud), Bring your team in (Create team). Each card: picture, title, one or two lines, full-width button. A finished card shows a green "Complete" pill in the top-right corner and a disabled "Done" button. Cards are top-aligned and the buttons share one baseline.

**Design values**

- Heading 32px/40px semibold #F5F5F5; lead 14px/22px #B4B6BC, max 440px, 8px under; 32px to the cards
- Card 300px wide, gap 12px, padding 20px, radius 24px, #131417, shadow 0 8px 20px rgba(0,0,0,.33)
- Picture 260×168px (Figma Syntroper – Product 25625:731982), margin 4px 0 12px
- Title 18px/26px semibold; text 14px/22px #B4B6BC, margin 6px 0 20px
- Button 32px full width, radius 9999px, 12px/18px semibold; first primary (white / black text), others secondary (no fill, inset 1px #41444C)
- Light (Figma 25645:70588): card #FFFFFF, primary #141414 with white text, black icons

**How the prototype does it**

- cardsHTML() in source/fb163_es.src.html; .es-cards .es-gc, art from source/fb170_card_art/

### 12. Card hover

**Where:** Each setup card

**Now:** On hover the card goes one step lighter and its icon tile lifts with a darker shadow. On the cloud card the AWS tile moves first and Azure follows.

**Design values**

- Card #131417 → #1A1B1F (light #FFFFFF → #FAFAFA)
- Icon tile lifts 6px; one CSS shadow in both states so it never drops out; hover = darker shadow
- Light tile: #FFFFFF → #EAEAEA (#DADADA on hover), edge black 4%, shadow 0 1px 2px + 0 16px 24px black 12% (20% on hover)
- Azure follows AWS after 0.3s

**How the prototype does it**

- .es-gc:hover rules in source/fb163_es.src.html (FB179 tile shadow block)

## V2 · Empty cards · Connect your codebases (GitHub)

### 13. Connect GitHub dialog

> **Status:** Close to final · GitHub's own screens missing

**Where:** Connect GitHub button on the first card

**Now:** Dialog "Connect GitHub": "Install the Syntroper GitHub App on your organization.", a tile with the GitHub logo, "GitHub App" and "square-dev · organization repositories", and a note with a lock: "Read-only access. You choose which repositories to scan." Cancel and Authorize GitHub. Authorize GitHub sends the user to GitHub; they authorize there and come back to the repository list. The screens on GitHub (sign in, install the app, pick the organization, grant access, redirect back) happen outside Syntroper and are not designed here. The prototype fakes the round trip with "Authorizing…" for 0.9s.

**Design values**

- Scrim rgba(0,0,0,.64); dialog 440px, padding 24px, radius 24px, #131417, shadow 0 24px 48px rgba(0,0,0,.32)
- Title 20px/28px semibold; text 14px/22px #B4B6BC, 6px under
- Tile: 62px high, padding 12px, radius 16px, fill #202226, gap 12px, 28px logo; 16px above
- Note 12px/18px #92959D with a 14px lock, 12px above
- Actions right-aligned, 8px apart: Cancel (secondary 32px pill), Authorize GitHub (primary 32px pill); busy state = spinner + "Authorizing…"

**How the prototype does it**

- ghDlg() → data-es="ghgo" in source/fb163_es.src.html; #esDlg .es-dp

### 14. Select repositories

> **Status:** Final

**Where:** After GitHub authorizes

**Now:** Dialog "Select repositories": "Pick the repositories that belong to Square." and a list of the organization's repositories, all ticked by default, each with its default branch on the right. Select all on the left; Cancel and Start first sync on the right. With nothing ticked: "Pick at least one repository."

**Design values**

- List box: radius 16px, 1px inset #2B2D33, max height then scroll; rows 38px, padding 8px 12px, gap 10px
- Branch name 12px #92959D, right-aligned
- Select all = ghost button; error text in red under the list

**How the prototype does it**

- reposDlg("scan") → data-es="repogo"

### 15. First sync progress card

> **Status:** Final

**Where:** Business system card, right after Start first sync

**Now:** The dialog closes and the business system card turns into a progress card: a ring with the GitHub logo that fills from 0 to 100%, "Mapping Square" and "Step 3 of 6 · 35%", then six steps that check off one by one, joined by a thin line: Read repositories (3 repositories · 6 packages) → Find bounded contexts → Trace contracts (contracts · consumers) → Map use cases → Group channel apps → Check connections (connections · health checked). The current step shows its live count; upcoming steps show what they will do. It keeps running if the user opens another page.

**Design values**

- Card padding 16px; header: 40px ring + 12px gap; title 14px/20px semibold, sub 12px/18px #92959D
- Steps: 53px rows, padding 6px 0 6px 6px, gap 18px, radius 12px; circle 28px
- Done circle: rgba(31,242,160,.14) fill + #1FF2A0 check (light #00A86B); current: #FFFFFF with black number; upcoming: outlined, number in tertiary text
- Connector line 1px (border colour) from circle to circle, 19.5px from the step left; circle centre sits under the ring centre, step text lines up with the title
- Prototype timing per step (ms): 2400, 2600, 3600, 3400, 2200, 2800 (≈17s). The real product shows real progress

**How the prototype does it**

- startSync() / syHTML() / SY_STEPS in source/fb163_es.src.html; .es-sync .es-sy-h .es-sy-steps

### 16. Navigation during the first sync

**Where:** Navigation card while syncing

**Now:** When a step starts, its rows lose the lock and show a count that ticks up (Repositories, Packages, Bounded contexts, Contracts, Consumers, Use case specs, Channel apps, Connections). They stay closed until the sync finishes; clicking one says "Contracts opens when the first sync finishes".

**Design values**

- Live count: 18px high, padding 0 5px, radius 999px, fill #24262A, 12px/18px medium #F5F5F5

**How the prototype does it**

- syRows(): .row.fnv-i.es-live > .es-cnt

### 17. When the first sync finishes

**Where:** Business system card and canvas

**Now:** "Square is mapped · All 6 steps complete" shows for about a second, then the card goes back to the normal card with "Sync: today" and the search. Rows open with their counts, the Galaxy shows, and a toast says "Galaxy drawn · 3 repositories · cloud is still locked". The remaining setup moves to the cards top right.

**Design values**

- Sync chip "Sync: today" = green chip from 15 Dec
- Cloud rows (Workloads, Sandboxes) stay locked until a cloud is connected

**How the prototype does it**

- syEnd() → finishCode()
- The Galaxy drawing itself step by step is not part of this handoff

## V2 · Empty cards · After GitHub is connected (setup cards top right)

### 18. Setup cards top right

**Where:** Top right of the canvas, under the breadcrumb strip

**Now:** The steps still open float top right as folding cards: "Connect your cloud environments" (0 of 1 complete · Optional, step "Connect AWS or Azure", Connect cloud) and "Bring your team in" (0 of 2 complete · Optional, steps Create a team and Invite teammates, Create a team). The first card is open, the others folded; each folds on its own with the chevron.

**Design values**

- Column 300px wide, 12px from the right, top = left column top, gap 12px
- Card padding 16px, radius 24px, #131417 + card shadow; folded height 72px
- Header: 40px ring with icon (progress), title 14px/20px semibold, "N of M complete · Optional" 12px/18px #92959D, 16px chevron (turns when open)
- Steps: same 28px circles and line as the sync card; current = white circle
- Button full width 32px, secondary
- Fold/unfold animates height; the live element is toggled so it animates

**How the prototype does it**

- floatHTML() in source/fb163_es.src.html; #esFloat .es-card.es-ff(.shut)

### 19. Don't show me again · Skip

**Where:** Pill under the setup cards

**Now:** A pill under the cards: a "Don't show me again" checkbox and Skip. Skip hides the cards for this visit. With the box ticked they are gone for good and a toast says where to find the steps later (Integrations for cloud, Teams for people).

**Design values**

- Pill 40px, padding 4px 4px 4px 14px, radius 9999px, #131417 + card shadow, gap 8px; label 12px/18px medium #B4B6BC; Skip = ghost button

**How the prototype does it**

- data-es="fskip", #esNoMore

### 20. Connect your cloud environments (card + dialog UI)

> **Status:** UI only · flow not final

**Where:** Middle setup card; cloud card top right

**Now:** Build the card and its button as shown. The flow behind it is not final. The prototype shows a placeholder dialog: pick Amazon Web Services or Microsoft Azure, tick the environments, a read-only note, Connect. Treat the dialog as a placeholder and wait for the final flow.

**Design values**

- Placeholder dialog = same dialog shell as Connect GitHub; provider tiles 192×76px, radius 16px, fill #202226, selected = 2px inset ring #F5F5F5

**How the prototype does it**

- cloudDlg() in source/fb163_es.src.html

### 21. Bring your team in (card UI)

> **Status:** UI only · flow not final

**Where:** Third setup card; team card top right

**Now:** Build the card and its button as shown. Inviting members is not final. The prototype has placeholder "Create a team" (team name) and "Invite teammates" (email + role) dialogs; do not build them as final.

**Design values**

- Placeholder input: 32px, padding 0 12px, radius 8px, fill #202226, label 14px medium 6px above

**How the prototype does it**

- teamDlg() / inviteDlg() in source/fb163_es.src.html

## V2 · Empty cards · Walkthrough

### 22. Walkthrough (steps, highlight, Next / Back)

> **Status:** Films will change

**Where:** Opens over the empty workspace (TEST pill → Walkthrough in the prototype)

**Now:** Seven steps: switch business systems (rail), the sidebar, your profile, connect your codebases, connect your cloud environments, bring your team in, your business system bar. Each step rings what it talks about and dims the rest; a card next to it has a picture area, title, text, "N of 7" dots, Skip, Back and Next ("Got it" on the last). No step is skipped: a step whose target is not on screen shows centred with no ring. Next and Back always move by one. The short films in the picture area are placeholders and will be replaced; build a media slot.

**Design values**

- Card 320px wide, radius 20px, #131417, shadow 0 24px 48px rgba(0,0,0,.35)
- Media slot 320×200px at the top of the card
- Highlight ring: radius 20px, 2px #FFFFFF + 6px rgba(255,255,255,.18) halo; dim mask around it
- Buttons 32px pills: Skip (ghost), Back (secondary), Next (primary)

**How the prototype does it**

- STEPS / tour() / place() in source/fb163_es.src.html; #esTour .dim .ring .pop

## Not in this handoff

Nothing to build for these yet. They are in the prototype for review only.

| Item | Why |
|---|---|
| Icon changes | New neon icon colours in the navigation and any icon-set changes. Keep the 15 Dec icons for now. |
| Stories page | Not part of this round. |
| Teams page (Organization › Teams) | There is no final Teams screen yet. The map in the prototype is a work in progress. |
| My account pages | My profile, Notifications, Hotkeys and Themes exist in the prototype but have not been reviewed for development. Only the moving bar in the My account menu is in (17 Dec). |
| Walkthrough films | The walkthrough stays; these films will be replaced. |
| Onboarding journey | Sign-up, organization, invite, sources, review, scan and explore steps are not part of this handoff. |
| Galaxy diagram | The Galaxy chart (V5 Slim, canvas version), its build-in animation during the first sync, the Galaxy Explorer and the radial studies are not part of this handoff. |
| Connecting Azure | The Azure flow after Connect cloud is not final (only the card UI is in scope). The AWS flow is in since 17 Dec (V2 · Empty cards › 17 Dec). |
| Inviting members / creating teams | The flow after Create team / Invite teammates is not final (only the card UI is in scope). |
| GitHub's own screens | Sign-in, app install and access screens that happen on github.com are outside the product and not designed here. |
| TEST pill | The yellow TEST pill (Walkthrough / Motion / Reset) is a prototype control. Do not build it. |
| Other studies | Design system docs page, sandbox option studies, setup isometrics, guided empty state. The AWS diagram kit is handed over separately as a package (17 Dec), not through this guide. |

## Motion added today

| What | Duration | Easing | Notes |
|---|---|---|---|
| Business system ring in (rail) | 340ms | cubic-bezier(.22,1,.36,1) | ring is a ::after; old ring out 260ms ease |
| Setup card hover | — | — | card one step lighter; icon tile lifts 6px; Azure follows AWS after 0.3s |
| Setup cards top right fold | — | — | height animates, chevron turns |
| First sync | ≈17s in the prototype | — | ring fills 0→100%; steps check off; real product = real progress |

All motion is off when `prefers-reduced-motion: reduce`.
