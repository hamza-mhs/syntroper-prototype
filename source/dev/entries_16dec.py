# -*- coding: utf-8 -*-
"""16 Dec 2026 handoff items. Same fields as entries.py. Values were read from the built prototype
(headless Chromium, 1440×900, dark) on 16 Dec, not copied from old comments."""
from entries import add

D = '16 Dec 2026'
def a16(**k):
    k['date'] = D
    add(**k)

# ================================================================ Codona V2 tab
G = 'Organization settings'
a16(id='set-open', group=G, title='Settings open from the business system card',
    where='Gear on the business system card; profile menu → Organization',
    before='The gear opened an old General / Sharing overlay that covered the card.',
    now='The gear opens organization settings on the canvas. The business system card stays on top with its search. The navigation card below turns into the settings menu: "Back to Galaxy", a divider, then Organization › Teams, Members, Billing, Activity, Sources. The page body opens to the right. The General and Sharing pages are gone. Esc, "Back to Galaxy" or "Square" in the breadcrumb close settings.',
    specs=['Menu card: 340px wide, same slot and style as the navigation card (radius 24px, #131417, card shadow)',
           'Rows 36px, padding 6px 12px 6px 16px, gap 12px, icon 18px, 14px/22px medium, text #B4B6BC',
           'Active row: background #2B2D33, text #F5F5F5, 2px inset bar on the left in #F5F5F5 (box-shadow inset 2px 0 0 #F5F5F5)',
           'Group heading "Organization": 12px/18px semibold #B4B6BC, padding 12px 16px 4px',
           '"Back to Galaxy" row = normal row with arrow-left icon; 1px divider #2B2D33 under it, margin 6px 12px 2px',
           'Menu order: Teams, Members, Billing, Activity, Sources (Teams is not in this handoff, see the bottom of the list)'],
    tech=['P171.open("org", page) / P171.close() in source/fb171_pages.js; menu = aside.p171side, body = section.p171',
          'A closed page must not catch clicks: closed state = pointer-events:none + visibility:hidden (an invisible card over the canvas broke zoom and clicks before 16 Dec)',
          'In the prototype the gear lands on Teams'],
    go="await DG.reset(); await DG.page('org','members');", target='.p171side', anchor='tr')

a16(id='set-body', group=G, title='Settings page body (layout A)',
    where='Right of the settings menu, on every settings page',
    before='Pages sat in a full-height card on the right with a 1px border and dots around it.',
    now='Each page sits in one rounded panel that starts 40px right of the menu, with its top level with the menu top. Title and subtitle on the left, the page actions (search, primary button) on the right. Data pages have no dot grid (only Teams keeps dots).',
    specs=['Panel: #131417 dark / #FFFFFF light, radius 24px, padding 28px 32px 32px, up to 1200px wide, 40px gap to the menu, top = menu top',
           'Cards inside the panel step up one level: #1C1D21 dark / #F5F5F5 light; inputs and chips #26282D dark; selected segment #34373E',
           'Title 20px/28px semibold #F5F5F5; subtitle 14px/22px #B4B6BC, 4px under the title',
           'Page search: 240×32px, radius 9999px, padding 0 10px, gap 8px, fill #26282D, no stroke, 16px icon',
           'Primary button: 32px pill, padding 0 12px, 12px/18px semibold, white with black text (light: #141414 with white text)',
           'No dots on Members, Billing, Activity, Sources, Stories, Sandboxes and account pages'],
    tech=['.p171 .p-wrap (panel), .p-head h1 / p, .p-acts; body[data-p171page] drives the no-dots rule (body.nodots)'],
    go="await DG.reset(); await DG.page('org','members');", target='.p171 .p-wrap', anchor='tr')

a16(id='set-crumbs', group=G, title='Breadcrumbs for pages',
    where='Breadcrumb strip while a page is open',
    before='Pages had no breadcrumb of their own; Contracts and Consumers both read "Integration points".',
    now='Organization pages read "Square / Settings / Members". Account pages read "Square / My account / …". Business system pages read "Square / Stories" and "Square / Sandboxes". Contracts and Consumers now read "Square / Contracts" and "Square / Consumers". Clicking "Square" goes back to the Galaxy. In light mode the crumb logo has no tile behind it.',
    specs=['Same breadcrumb style as 15 Dec: 13px, current step semibold #F5F5F5, "/" separators in tertiary text'],
    tech=['fb183js in source/fb171.src.html sets the trail from the open page heading'],
    go="await DG.reset(); await DG.page('org','members');", target='#pbA', anchor='l')

a16(id='set-tables', group=G, title='Tables, chips, checkboxes and pager on pages',
    where='Members, Billing (seats, invoices), Sources',
    before='Tables sat in a box with a radius and side strokes.',
    now='Tables have no box: only a divider between rows. The same table, chip, checkbox and pager are used on every page.',
    specs=['Header cells 40px high, padding 0 12px 0 8px, 12px/18px medium #92959D',
           'Body cells padding 8px 12px 8px 8px, 14px/22px #B4B6BC; primary text in a cell 14px/22px medium #F5F5F5, secondary 12px/18px #92959D; avatar 32px',
           'Row divider 1px #2B2D33 (light #E3E3E3); no outer border, no radius',
           'Checkbox 16px, radius 4px, unchecked = inset 1px #41444C; checked = primary action colour',
           'Chip 22px high, padding 0 8px, radius 9999px, 12px/18px medium, fill #26282D, text #B4B6BC; green chip rgba(52,199,89,.16) with #B3EFBD text (+ 6px dot or 12px check)',
           'Pager row 49px, padding 10px 12px: rows-per-page select · "Rows per page" · spacer · "Page 1 of 1" · 28px previous / next (secondary icon buttons, radius 8px)'],
    tech=['.p-tbl, .p-chip(.ok), .p-ck, .p-foot'],
    go="await DG.reset(); await DG.page('org','members');", target='.p171 .p-tbl th', anchor='tl')

a16(id='set-menus', group=G, title='Row menus, filters and search on pages work',
    where='Every ⋮ button, Filters / All time / Status buttons, every page search, select-all',
    before='Most of these buttons did nothing.',
    now='Every ⋮ opens a menu: Members (change role, add to team or resend invite, remove), Sources (sync now, settings, disconnect), Sandbox files (download, open in Galaxy, remove). Filters, All time and Status open their menus. Every page search filters its rows. Select-all ticks every row. Menus open inside the page, so clicking in them never closes the page.',
    specs=['Menu: padding 4px, radius 12px, #131417, shadow 0 12px 32px rgba(0,0,0,.4) + 1px ring #2B2D33',
           'Items 34px, padding 0 10px, radius 8px, gap 8px, 14px/20px; hover #24262A; destructive items in red (#F97066 dark / #D92D20 light)'],
    tech=['source/fb190.patch.html, menus .p190m (role=menu, items role=menuitem)'],
    go="await DG.reset(); await DG.page('org','members'); DG.click('.p171 .p-tbl td.r button'); await DG.wait(300);", target='.p190m', anchor='tl')

a16(id='members', group=G, title='Members page',
    where='Settings › Members',
    before='A plain table with search and Invite member.',
    now='Title "Members", subtitle "N people in Square.". Search members + Invite member on the right. Table: select, Member (avatar, name, email), Role, Teams, Last active (or an "Invited" chip), ⋮. Pager under the table.',
    specs=['Uses the page body, table, chip and menu values above',
           'Invite member = primary button with user-plus icon 16px'],
    tech=['PAGES.members() in source/fb171_pages.js'],
    status='Possibly in this round',
    go="await DG.reset(); await DG.page('org','members');", target='.p171 .p-head h1', anchor='r')

a16(id='bill-overview', group=G, title='Billing · Overview',
    where='Settings › Billing (first tab)',
    before='Plans, Invoices and Seats from Arcus; wider than other pages; no overview.',
    now='Tabs Overview · Plans · Seats · Invoices. Overview: current plan card (plan name + Monthly/Yearly chip, one-line description, price, renews on, next invoice, seats used with a bar, Cancel plan / Compare plans / Upgrade plan); two cards side by side for AI credits (credits left, usage bar, Auto-reload switch, Buy credits) and Payment method (card, Update, billing email, billing address + VAT); then the full invoices table. On Overview and Invoices the panel fills the window height and only the table scrolls.',
    specs=['Tabs: underline style, 36px high, gap 20px, 14px/22px medium; active #F5F5F5, others #B4B6BC; 1px #2B2D33 line under the row; 24px under the tabs',
           'Cards: padding 20px, radius 20px, fill #1C1D21, 12px apart; 32px between sections',
           'Label "Current plan" 12px/18px medium #92959D; plan name 20px/28px semibold; price 32px/40px semibold in Geist Mono ("Custom" stays Inter)',
           'Meta row 14px/22px #B4B6BC, gap 8px 24px, 16px icons; usage bar 6px, radius 9999px, track #26282D, fill #F5F5F5 (warning colour from 90%)',
           'Cancel plan: ghost button in red #F97066 (light #D92D20), red tint on hover',
           'Credits number 24px/32px semibold; switch 36×20px, on = white',
           'Invoices block: filter row 32px (title "Invoices", search, All time, Status, Download all), 24px above, 8px below; table area never below 220px; header row sticks, pager pinned under the table'],
    tech=['PAGES.billing() tab "overview"; card fill/hug set by data-btab on .p171',
          'Geist Mono is loaded from Google Fonts for prices only'],
    go="await DG.reset(); await DG.page('org','billing');", target='.p171 .b-plan', anchor='tr')

a16(id='bill-plans', group=G, title='Billing · Plans',
    where='Settings › Billing › Plans',
    now='A Monthly / Yearly switch (Yearly · save 20%), then four plan cards: Free, Founding Live Context (current, outlined), MSP Pilot, Enterprise (Custom). Each card: name, one line, price per month, a full-width button (Current plan / Downgrade / Upgrade / Contact sales) and a feature list with checks. Below, "Need more?" with AI credits and Extra seats rows.',
    specs=['Segmented switch 32px, padding 2px, gap 2px, radius 9999px, fill #26282D; selected #34373E, 12px/18px medium',
           'Plan cards: padding 16px, radius 20px, fill #1C1D21, gap 12px; current = 1.5px inset ring #F5F5F5 + green "Current" chip',
           'Price 24px/32px semibold (Geist Mono) + "/ month" in secondary text',
           'Section heading "Need more?" 14px/22px semibold, 32px above, 10px below'],
    tech=['PAGES.billing() tab "plans"; .b-plans .b-pc(.cur), .b-seg'],
    go="await DG.reset(); await DG.page('org','billing','plans');", target='.p171 .b-pc.cur', anchor='tr')

a16(id='bill-seats', group=G, title='Billing · Seats',
    where='Settings › Billing › Seats',
    now='Four stat tiles (Total seats, Assigned, Available, Pending invites) and a usage bar, then Members with search and Buy seats. Each row shows the seat state (Assigned / No seat / Invited) and one action: Remove seat, Assign seat, or Revoke invite. Your own row says "You". Assigning when no seats are free opens Buy seats.',
    specs=['Stat tiles: padding 16px, radius 16px, fill #1C1D21, gap 12px; label 14px secondary, number 24px/32px semibold, 4px apart'],
    tech=['PAGES.billing() tab "seats"; billAct("bseat")'],
    go="await DG.reset(); await DG.page('org','billing','seats');", target='.p171 .b-stats', anchor='tr')

a16(id='bill-inv', group=G, title='Billing · Invoices and billing dialogs',
    where='Settings › Billing › Invoices; buttons on Overview, Plans and Seats',
    now='Invoices: the same invoices block as Overview (search, All time, Status, Download all, table with Invoice / Date / Amount / Status / View + Download, pager). Dialogs: Buy AI credits (three packs, one marked Best value, total, Buy), Buy seats (stepper, prorated total), Update payment method (card number, expiry, CVC, name, default checkbox), Cancel plan (end date, Keep my plan / red Cancel plan).',
    specs=['Dialog: scrim rgba(0,0,0,.64); panel #131417, radius 24px, padding 28px, shadow 0 16px 40px rgba(0,0,0,.45)',
           'Dialog title 18px/26px semibold; actions right-aligned, Cancel = ghost, confirm = primary'],
    tech=['billDlg(kind) in source/fb171_pages.js; .p171dlg.b-dlg'],
    go="await DG.reset(); await DG.page('org','billing','invoices');", target='.p171 .b-invs', anchor='tr')

a16(id='activity', group=G, title='Activity page',
    where='Settings › Activity',
    before='Feed from Arcus with source badges.',
    now='Title "Activity", subtitle "Everything that changed in Square.", Mark all as read on the right. One row per event: avatar with a small source badge (GitHub, team, scan, comment, story…), "Name did something" with the object in bold, time under it, and a dot on the right while unread. Mark all as read clears the dots.',
    specs=['Row: padding 14px 4px, gap 12px, 14px/22px; divider between rows',
           'Avatar 32px; source badge 18px circle, #000000 fill, 12px icon, sits on the avatar bottom right',
           'Time 12px/18px #92959D; unread dot 8px #F5F5F5, 8px from the top of the text'],
    tech=['PAGES.activity(); .p-feed .p-ev(.read) .src .tm .un'],
    go="await DG.reset(); await DG.page('org','activity');", target='.p171 .p-feed', anchor='tr')

a16(id='sources', group=G, title='Sources page',
    where='Settings › Sources (was "Apps" / "Integrations")',
    before='Called Apps / Integrations, with an Arcus integrations table.',
    now='Title "Sources", subtitle "The tools Syntroper reads to map Square.". All time, Filters, search and Add source on the right. Table: select, Source (logo, name, account line), Status (green Connected), Type, Last activity, ⋮. Before anything is connected the table shows an empty state with Add source.',
    specs=['Logo tile in rows: 32px, radius 8px, #FFFFFF with 1px inset #2B2D33',
           'Connected chip: green chip with a 6px dot'],
    tech=['PAGES.apps() (the page key is still "apps"); empty state when body.es-nocode'],
    go="await DG.reset(); await DG.page('org','apps');", target='.p171 .p-box', anchor='tr')

a16(id='add-source', group=G, title='Add a source dialog',
    where='Sources › Add source',
    before='A 640px dialog with small logos.',
    now='An 820px dialog grouped by Source code (GitHub), Cloud (AWS, Azure) and Docs (Confluence). Each source is a tile: logo, name, one line, and Connect or a green Connected chip, all top-aligned. Search filters the tiles and hides empty groups. Connect shows "Connecting…", then Connected, and the source appears in the table.',
    specs=['Panel 820px, padding 28px, radius 24px, #131417, shadow 0 16px 40px rgba(0,0,0,.45); title 18px/26px semibold',
           'Group label 12px/18px medium #92959D, margin 14px 0 8px',
           'Tile: two per row, padding 16px, radius 16px, fill #202226, gap 16px; logo 48px tile radius 12px with a 28px mark'],
    tech=['dlgOpen() in source/fb171_pages.js, upgraded by source/fb190.patch.html; .p171dlg .p-ig'],
    status='Connect flows behind each tile not final',
    go="await DG.reset(); await DG.page('org','apps'); DG.click('.p171 [data-p171=\"addint\"]'); await DG.wait(400);", target='.p171dlg .pn', anchor='tr')

G = 'Business system pages'
a16(id='sandboxes', group=G, title='Sandboxes page (final open sandbox)',
    where='Navigation › Cloud › Sandboxes',
    before='Expandable rows with a Details column and a box inside a box; numbers that did not agree.',
    now='Search and Filters, then one row per sandbox. Closed row: chevron, name, "Payments team · 26 Aug 2026", and "6 files · 214 items · 16 workloads" on the right. Open row: Completed chip after the name; Open in Workload (primary), Add files and ⋮ on the right (these never fold the row); subtitle gains " · 16 workloads · 214 items"; the files sit in an edge-to-edge dark area with "Files 6", Download all, and one line per file with items · size and a ⋮ on hover. All numbers agree.',
    specs=['Row header: padding 14px 16px, gap 12px; name 14px/22px medium; subtitle 12px/18px #92959D, 2px under, 16px avatar',
           'Actions: 28px buttons, gap 4px, top-right of the open row; Download all and ⋮ both end 16px from the right',
           'Files area: no radius, full row width, #0B0B0D dark / #FAFAFA light, padding 12px 16px 8px 44px (content lines up with the title)',
           'File line 40px, padding 0 8px, radius 8px, gap 10px, 16px file icon; size text secondary; menu shows on hover'],
    tech=['PAGES.snap() in source/fb171_pages.js; .p-sbx.p196(.open) .hd .acts .p-well .p-file; header button and action buttons are siblings'],
    go="await DG.reset(); await DG.nav('snap'); await DG.wait(400);", target='.p171 .p-sbx', anchor='tr')

a16(id='pkg-box16', group=G, title='Package versions run edge to edge',
    where='Packages list, open a package',
    replaces='pkg-versions',
    before='15 Dec: versions in a recessed box inset 8px from the card, radius 12px.',
    now='An open package\'s version list looks like the sandbox files area: full card width, no inset, no radius, darker fill. The version chips stay in line with the rows above.',
    specs=['Fill #0B0B0D dark / #FAFAFA light, radius 0, no shadow, padding 4px 0',
           'Version rows padding 4px 14px 4px 40px; hover #1C1D21 dark / #F0F0F0 light'],
    tech=['source/fb199.patch.html (#pkRows .pkv-box)'],
    go="await DG.reset(); await DG.nav('pkgs'); await DG.wait(300); DG.click('#pkRows .pkv-h');", target='#pkRows .pkv-box,#pkRows .pkv', anchor='r')

a16(id='workloads-card', group=G, title='Workloads uses the V2 business system card',
    where='Navigation › Cloud › Workloads',
    before='Workloads had its own older card: repositories/packages line, second sync date, refresh icon.',
    now='The same business system card as everywhere else: name, sync chip, gear, search. No levels bar here. The gear goes back to the Galaxy and opens settings.',
    specs=['Same values as "Business system card" (15 Dec): 340px, padding 8px, radius 24px, 84px high without levels'],
    tech=['Prototype copies every #cPanel business-card rule onto #fnav .wl-sys at load; in production use one component'],
    go="await DG.reset(); await DG.nav('work'); await DG.wait(800);", target='#fnav .wl-sys', anchor='tr')

a16(id='cicd-frame', group=G, title='CI/CD and tests uses the page frame',
    where='Navigation › Code › CI/CD and tests',
    now='The body sits in the same panel as Stories and Sandboxes: 40px right of the sidebar, 44px from the right, up to 1200px wide and centred, radius 24px, padding 28px 32px 32px.',
    specs=['At 1600px wide: left 460, top 62, width 1084 (same as Sandboxes)'],
    tech=['source/fb190.patch.html'],
    go="await DG.reset(); await DG.nav('cicd'); await DG.wait(600);", target=None)

G = 'Shell updates'
a16(id='pills-bar', group=G, title='Tools pill and account pill sit in the breadcrumb bar',
    where='Top right, inside the breadcrumb strip',
    replaces='tools',
    before='15 Dec: tools pill 40px high floating under the strip.',
    now='The comments + zoom pill (and, with the rail collapsed, the notifications + profile pill) are 36px high and sit inside the breadcrumb strip, 12px below the frame edge and 12px from the right edge. They float above the strip.',
    specs=['Pill 36px, padding 2px, gap 2px, radius 9999px, #131417, shadow 0 8px 20px rgba(0,0,0,.33)',
           'Right edge = frame inset + 12px (24px from the window with the rail open)'],
    tech=['#cDock; #vCodona z-index 61 so the pill can sit over the strip; rail 62, menus and floating setup cards above'],
    go="await DG.reset();", target='#cDock', anchor='l')

a16(id='rail-switch', group=G, title='Switching business systems animates',
    where='Business systems rail',
    now='Picking another business system grows the new one\'s selected pip and fades its ring in, while the old one shrinks out. The profile avatar gets a fully round ring that fades in while its menu is open.',
    specs=['Selected tile 40px, radius 12px, ring drawn outside the tile', 'Ring in 340ms cubic-bezier(.22,1,.36,1); old ring out 260ms ease'],
    tech=['Ring is a ::after so it can animate (the old box-shadow ring was !important)'],
    go="await DG.reset(); await DG.rail(true);", target='#rail .nvp-t.on', anchor='r')

a16(id='nav-order', group=G, title='Navigation: Review group moves to the bottom; row colours',
    where='Navigation card',
    replaces='nav-list',
    now='Group order is Business domain, Integrations, Code, Cloud, Review. The breadcrumb layer menu and the collapsed toolbar use the same order. Inactive rows (title, icon, lock) use secondary text #B4B6BC; only the active row is white, with a 2px white bar on its left.',
    specs=['Inactive text/icon #B4B6BC (light #52525B); active #F5F5F5 + inset 2px bar', 'New icon colours are NOT part of this handoff (see bottom of the list)'],
    tech=['sysMenu() groups in source/Codona_Prototype_final.html; HEADS in source/fb167.patch.html'],
    go="await DG.reset(); await DG.home();", target='#cPanel .row.fnv-i', anchor='r')

a16(id='collapse-icon', group=G, title='Collapse button icon',
    where='Top of the business systems rail',
    now='With the sidebar open, the collapse button shows the expand icon mirrored, so the two buttons read as a pair.',
    tech=['#v2Hide gets the mirrored expand svg (HIDE in source/fb173.patch.html)'],
    go="await DG.reset();", target='#v2Hide', anchor='r')

# ================================================================ V2 · Empty cards tab
T = 'es'
G = 'Empty state (nothing connected yet)'
a16(tab=T, id='es-shell', group=G, title='The empty workspace',
    where='Whole screen before GitHub or a cloud is connected',
    now='The business system card shows a grey "Not synced" chip and a disabled search that says "Search opens after the first sync". Every navigation row except Galaxy is locked: a 16px lock on the right, no count. Clicking a locked row shows a toast ("Use case specs opens after you connect GitHub") and pulses the card that unlocks it. No row is selected. The Review group (Questions) is hidden. No Galaxy is drawn; the dot grid stays.',
    specs=['Locked row = normal row, text #B4B6BC, lock icon 16px on the right',
           'Toast: bottom centre, 8px from the window edge, 36px high, padding 8px 16px, radius 9999px, #131417 + card shadow, 13px/20px medium',
           'Not synced chip: same shape as the sync chip, in neutral grey'],
    tech=['body.es-on.es-empty.es-nocode; locked rows .row.fnv-i.es-lock; #esToast'],
    go="await DG.esReset();", target='#cPanel .row.fnv-i.es-lock', anchor='r')

a16(tab=T, id='es-cards', group=G, title='Three setup cards',
    where='Centre of the canvas',
    now='Heading "Finish setting up Square" and "1 of 7 steps complete · Only the code setup is needed for your first Galaxy.", then three cards in a row: Connect your codebases (Connect GitHub, primary), Connect your cloud environments (Connect cloud), Bring your team in (Create team). Each card: picture, title, one or two lines, full-width button. A finished card shows a green "Complete" pill in the top-right corner and a disabled "Done" button. Cards are top-aligned and the buttons share one baseline.',
    specs=['Heading 32px/40px semibold #F5F5F5; lead 14px/22px #B4B6BC, max 440px, 8px under; 32px to the cards',
           'Card 300px wide, gap 12px, padding 20px, radius 24px, #131417, shadow 0 8px 20px rgba(0,0,0,.33)',
           'Picture 260×168px (Figma Syntroper – Product 25625:731982), margin 4px 0 12px',
           'Title 18px/26px semibold; text 14px/22px #B4B6BC, margin 6px 0 20px',
           'Button 32px full width, radius 9999px, 12px/18px semibold; first primary (white / black text), others secondary (no fill, inset 1px #41444C)',
           'Light (Figma 25645:70588): card #FFFFFF, primary #141414 with white text, black icons'],
    tech=['cardsHTML() in source/fb163_es.src.html; .es-cards .es-gc, art from source/fb170_card_art/'],
    go="await DG.esReset();", target='#esgc-code', anchor='tr')

a16(tab=T, id='es-hover', group=G, title='Card hover',
    where='Each setup card',
    now='On hover the card goes one step lighter and its icon tile lifts with a darker shadow. On the cloud card the AWS tile moves first and Azure follows.',
    specs=['Card #131417 → #1A1B1F (light #FFFFFF → #FAFAFA)',
           'Icon tile lifts 6px; one CSS shadow in both states so it never drops out; hover = darker shadow',
           'Light tile: #FFFFFF → #EAEAEA (#DADADA on hover), edge black 4%, shadow 0 1px 2px + 0 16px 24px black 12% (20% on hover)',
           'Azure follows AWS after 0.3s'],
    tech=['.es-gc:hover rules in source/fb163_es.src.html (FB179 tile shadow block)'],
    go="await DG.esReset();", target='#esgc-cloud', anchor='tr')

G = 'Connect your codebases (GitHub)'
a16(tab=T, id='gh-dialog', group=G, title='Connect GitHub dialog',
    where='Connect GitHub button on the first card',
    status='Close to final · GitHub\'s own screens missing',
    now='Dialog "Connect GitHub": "Install the Syntroper GitHub App on your organization.", a tile with the GitHub logo, "GitHub App" and "square-dev · organization repositories", and a note with a lock: "Read-only access. You choose which repositories to scan." Cancel and Authorize GitHub. Authorize GitHub sends the user to GitHub; they authorize there and come back to the repository list. The screens on GitHub (sign in, install the app, pick the organization, grant access, redirect back) happen outside Syntroper and are not designed here. The prototype fakes the round trip with "Authorizing…" for 0.9s.',
    specs=['Scrim rgba(0,0,0,.64); dialog 440px, padding 24px, radius 24px, #131417, shadow 0 24px 48px rgba(0,0,0,.32)',
           'Title 20px/28px semibold; text 14px/22px #B4B6BC, 6px under',
           'Tile: 62px high, padding 12px, radius 16px, fill #202226, gap 12px, 28px logo; 16px above',
           'Note 12px/18px #92959D with a 14px lock, 12px above',
           'Actions right-aligned, 8px apart: Cancel (secondary 32px pill), Authorize GitHub (primary 32px pill); busy state = spinner + "Authorizing…"'],
    tech=['ghDlg() → data-es="ghgo" in source/fb163_es.src.html; #esDlg .es-dp'],
    go="await DG.esReset(); await DG.es('gh',400);", target='#esDlg .es-dp', anchor='tr')

a16(tab=T, id='gh-repos', group=G, title='Select repositories',
    where='After GitHub authorizes',
    status='Final',
    now='Dialog "Select repositories": "Pick the repositories that belong to Square." and a list of the organization\'s repositories, all ticked by default, each with its default branch on the right. Select all on the left; Cancel and Start first sync on the right. With nothing ticked: "Pick at least one repository."',
    specs=['List box: radius 16px, 1px inset #2B2D33, max height then scroll; rows 38px, padding 8px 12px, gap 10px',
           'Branch name 12px #92959D, right-aligned',
           'Select all = ghost button; error text in red under the list'],
    tech=['reposDlg("scan") → data-es="repogo"'],
    go="await DG.esReset(); await DG.es('gh',400); await DG.es('ghgo',1300);", target='#esDlg .es-list', anchor='tr')

a16(tab=T, id='first-sync', group=G, title='First sync progress card',
    where='Business system card, right after Start first sync',
    status='Final',
    now='The dialog closes and the business system card turns into a progress card: a ring with the GitHub logo that fills from 0 to 100%, "Mapping Square" and "Step 3 of 6 · 35%", then six steps that check off one by one, joined by a thin line: Read repositories (3 repositories · 6 packages) → Find bounded contexts → Trace contracts (contracts · consumers) → Map use cases → Group channel apps → Check connections (connections · health checked). The current step shows its live count; upcoming steps show what they will do. It keeps running if the user opens another page.',
    specs=['Card padding 16px; header: 40px ring + 12px gap; title 14px/20px semibold, sub 12px/18px #92959D',
           'Steps: 53px rows, padding 6px 0 6px 6px, gap 18px, radius 12px; circle 28px',
           'Done circle: rgba(31,242,160,.14) fill + #1FF2A0 check (light #00A86B); current: #FFFFFF with black number; upcoming: outlined, number in tertiary text',
           'Connector line 1px (border colour) from circle to circle, 19.5px from the step left; circle centre sits under the ring centre, step text lines up with the title',
           'Prototype timing per step (ms): 2400, 2600, 3600, 3400, 2200, 2800 (≈17s). The real product shows real progress'],
    tech=['startSync() / syHTML() / SY_STEPS in source/fb163_es.src.html; .es-sync .es-sy-h .es-sy-steps'],
    go="await DG.esReset(); await DG.es('gh',400); await DG.es('ghgo',1300); await DG.es('repogo',400); await DG.wait(5500);", target='#cPanel .es-sync', anchor='tr')

a16(tab=T, id='sync-rows', group=G, title='Navigation during the first sync',
    where='Navigation card while syncing',
    now='When a step starts, its rows lose the lock and show a count that ticks up (Repositories, Packages, Bounded contexts, Contracts, Consumers, Use case specs, Channel apps, Connections). They stay closed until the sync finishes; clicking one says "Contracts opens when the first sync finishes".',
    specs=['Live count: 18px high, padding 0 5px, radius 999px, fill #24262A, 12px/18px medium #F5F5F5'],
    tech=['syRows(): .row.fnv-i.es-live > .es-cnt'],
    go="await DG.esReset(); await DG.es('gh',400); await DG.es('ghgo',1300); await DG.es('repogo',400); await DG.wait(6500);", target='#cPanel .row.fnv-i.es-live', anchor='r')

a16(tab=T, id='sync-done', group=G, title='When the first sync finishes',
    where='Business system card and canvas',
    now='"Square is mapped · All 6 steps complete" shows for about a second, then the card goes back to the normal card with "Sync: today" and the search. Rows open with their counts, the Galaxy shows, and a toast says "Galaxy drawn · 3 repositories · cloud is still locked". The remaining setup moves to the cards top right.',
    specs=['Sync chip "Sync: today" = green chip from 15 Dec', 'Cloud rows (Workloads, Sandboxes) stay locked until a cloud is connected'],
    tech=['syEnd() → finishCode()', 'The Galaxy drawing itself step by step is not part of this handoff'],
    go="await DG.ghSynced();", target='#cPanel > .card.sys', anchor='tr')

G = 'After GitHub is connected (setup cards top right)'
a16(tab=T, id='float-cards', group=G, title='Setup cards top right',
    where='Top right of the canvas, under the breadcrumb strip',
    now='The steps still open float top right as folding cards: "Connect your cloud environments" (0 of 1 complete · Optional, step "Connect AWS or Azure", Connect cloud) and "Bring your team in" (0 of 2 complete · Optional, steps Create a team and Invite teammates, Create a team). The first card is open, the others folded; each folds on its own with the chevron.',
    specs=['Column 300px wide, 12px from the right, top = left column top, gap 12px',
           'Card padding 16px, radius 24px, #131417 + card shadow; folded height 72px',
           'Header: 40px ring with icon (progress), title 14px/20px semibold, "N of M complete · Optional" 12px/18px #92959D, 16px chevron (turns when open)',
           'Steps: same 28px circles and line as the sync card; current = white circle',
           'Button full width 32px, secondary',
           'Fold/unfold animates height; the live element is toggled so it animates'],
    tech=['floatHTML() in source/fb163_es.src.html; #esFloat .es-card.es-ff(.shut)'],
    go="await DG.ghSynced();", target='#esFloat .es-card', anchor='l')

a16(tab=T, id='float-skip', group=G, title='Don\'t show me again · Skip',
    where='Pill under the setup cards',
    now='A pill under the cards: a "Don\'t show me again" checkbox and Skip. Skip hides the cards for this visit. With the box ticked they are gone for good and a toast says where to find the steps later (Integrations for cloud, Teams for people).',
    specs=['Pill 40px, padding 4px 4px 4px 14px, radius 9999px, #131417 + card shadow, gap 8px; label 12px/18px medium #B4B6BC; Skip = ghost button'],
    tech=['data-es="fskip", #esNoMore'],
    go="await DG.ghSynced();", target='#esFloat .es-skip', anchor='l')

a16(tab=T, id='cloud-ui', group=G, title='Connect your cloud environments (card + dialog UI)',
    where='Middle setup card; cloud card top right',
    status='UI only · flow not final',
    now='Build the card and its button as shown. The flow behind it is not final. The prototype shows a placeholder dialog: pick Amazon Web Services or Microsoft Azure, tick the environments, a read-only note, Connect. Treat the dialog as a placeholder and wait for the final flow.',
    specs=['Placeholder dialog = same dialog shell as Connect GitHub; provider tiles 192×76px, radius 16px, fill #202226, selected = 2px inset ring #F5F5F5'],
    tech=['cloudDlg() in source/fb163_es.src.html'],
    go="await DG.esReset();", target='#esgc-cloud', anchor='tl')

a16(tab=T, id='team-ui', group=G, title='Bring your team in (card UI)',
    where='Third setup card; team card top right',
    status='UI only · flow not final',
    now='Build the card and its button as shown. Inviting members is not final. The prototype has placeholder "Create a team" (team name) and "Invite teammates" (email + role) dialogs; do not build them as final.',
    specs=['Placeholder input: 32px, padding 0 12px, radius 8px, fill #202226, label 14px medium 6px above'],
    tech=['teamDlg() / inviteDlg() in source/fb163_es.src.html'],
    go="await DG.esReset();", target='#esgc-team', anchor='tl')

G = 'Walkthrough'
a16(tab=T, id='tour', group=G, title='Walkthrough (steps, highlight, Next / Back)',
    where='Opens over the empty workspace (TEST pill → Walkthrough in the prototype)',
    status='Films will change',
    now='Seven steps: switch business systems (rail), the sidebar, your profile, connect your codebases, connect your cloud environments, bring your team in, your business system bar. Each step rings what it talks about and dims the rest; a card next to it has a picture area, title, text, "N of 7" dots, Skip, Back and Next ("Got it" on the last). No step is skipped: a step whose target is not on screen shows centred with no ring. Next and Back always move by one. The short films in the picture area are placeholders and will be replaced; build a media slot.',
    specs=['Card 320px wide, radius 20px, #131417, shadow 0 24px 48px rgba(0,0,0,.35)',
           'Media slot 320×200px at the top of the card',
           'Highlight ring: radius 20px, 2px #FFFFFF + 6px rgba(255,255,255,.18) halo; dim mask around it',
           'Buttons 32px pills: Skip (ghost), Back (secondary), Next (primary)'],
    tech=['STEPS / tour() / place() in source/fb163_es.src.html; #esTour .dim .ring .pop'],
    go="await DG.tour(0);", target='#esTour .pop', anchor='tr')

# ================================================================ Not in this handoff (both tabs)
G = 'Not in this handoff'
OUT = [
    ('out-icons', 'Icon changes', 'New neon icon colours in the navigation and any icon-set changes. Keep the 15 Dec icons for now.'),
    ('out-stories', 'Stories page', 'Not part of this round.'),
    ('out-teams', 'Teams page (Organization › Teams)', 'There is no final Teams screen yet. The map in the prototype is a work in progress.'),
    ('out-account', 'My account pages', 'My profile, Notifications, Hotkeys and Themes exist in the prototype but have not been reviewed for development. Only the moving bar in the My account menu is in (17 Dec).'),
    ('out-films', 'Walkthrough films', 'The walkthrough stays; these films will be replaced.'),
    ('out-onb', 'Onboarding journey', 'Sign-up, organization, invite, sources, review, scan and explore steps are not part of this handoff.'),
    ('out-galaxy', 'Galaxy diagram', 'The Galaxy chart (V5 Slim, canvas version), its build-in animation during the first sync, the Galaxy Explorer and the radial studies are not part of this handoff.'),
    ('out-cloud', 'Connecting Azure', 'The Azure flow after Connect cloud is not final (only the card UI is in scope). The AWS flow is in since 17 Dec (V2 · Empty cards › 17 Dec).'),
    ('out-invite', 'Inviting members / creating teams', 'The flow after Create team / Invite teammates is not final (only the card UI is in scope).'),
    ('out-github', 'GitHub\'s own screens', 'Sign-in, app install and access screens that happen on github.com are outside the product and not designed here.'),
    ('out-test', 'TEST pill', 'The yellow TEST pill (Walkthrough / Motion / Reset) is a prototype control. Do not build it.'),
    ('out-other', 'Other studies', 'Design system docs page, sandbox option studies, setup isometrics, guided empty state. The AWS diagram kit is handed over separately as a package (17 Dec), not through this guide.'),
]
for tab in ('v2', 'es'):
    for i, t, n in OUT:
        a16(tab=tab, id=i + '-' + tab, group=G, scope='out', title=t, where='—', now=n)
