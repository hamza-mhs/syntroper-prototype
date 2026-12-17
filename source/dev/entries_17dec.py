# -*- coding: utf-8 -*-
"""17 Dec 2026 handoff items. Same fields as entries.py. Scope set by Hamza on 17 Dec: only these five things go in the guide
for this day: the moving nav bar in organization + account settings, the workload screens, the Integrate AWS flow from the empty
state, the repositories list sidebar (sidebar only, not the repository page), and the scrollbars. Values were read from the
built prototype (headless Chromium, 1440×900, dark) on 17 Dec."""
from entries import add

D = '17 Dec 2026'
def a17(**k):
    k['date'] = D
    add(**k)

# ================================================================ Codona V2 tab
G = 'Settings navigation'
a17(id='nav-spring-org', group=G, title='Active bar moves between links (organization settings)',
    where='Organization settings menu: Teams, Members, Billing, Activity, Sources',
    replaces='set-open',
    before='The active link had a 2px white inset line (16 Dec spec) that jumped from one link to the next.',
    now='The active bar is as tall as the active row (it touches the row\'s top and bottom edge). When you pick another link, the bar travels to it instead of jumping. Each end of the bar has its own spring: the end in the direction of travel leads and the other end follows, so the bar stretches a little on the way and settles on the new row with a small overshoot. One bar per menu; it starts from where it was last.',
    specs=['Bar: 3px wide, full row height (36px rows in settings), radius 0 3px 3px 0 (rounded right end only), colour = text primary (#F5F5F5 dark / #141414 light), sits on the left edge of the row',
           'Leading end spring: stiffness 640, damping 40. Trailing end spring: stiffness 330, damping 27 (moving down, the bottom end leads; moving up, the top end leads)',
           'The bar never gets shorter than 3px while moving',
           'Measured Members → Sources (3 rows down): height 36 → 56 → 45 → 37 → 36px, lands in ≈ 250ms',
           'Bar fades in 160ms ease the first time a menu shows an active row',
           'Reduced motion: no travel, the bar is placed on the new row at once'],
    tech=['source/fb202.patch.html, <script id="fb203">: the CSS still decides which row is active; the script draws one absolutely positioned <i class="v202-bar"> inside the menu and animates translateY + height with a per-frame spring',
          'The menus are re-rendered on every click, so the last position is kept per menu (key "set" for the settings menu, "side" for the business domain sidebar)',
          'A React version: keep one bar element outside the list, measure the active row (offsetTop, offsetHeight) on change, and run two springs (top, bottom) in requestAnimationFrame'],
    go="await DG.reset(); await DG.page('org','members'); await DG.wait(300); DG.click([...document.querySelectorAll('.p171side nav .it')].find(n=>/Sources/.test(n.textContent))); await DG.wait(700);",
    target='.p171side nav .it.on', anchor='l')

a17(id='nav-spring-me', group=G, title='Active bar moves between links (My account settings)',
    where='My account settings menu: My profile, Notifications, Hotkeys, Themes',
    before='Same jump as in organization settings.',
    now='Same moving bar as organization settings, on the My account menu (open it from the profile menu › My Account). Only the menu bar is in this handoff: the My account pages themselves are still not in scope.',
    specs=['Same values as the organization settings bar (3px, full 36px row height, two springs 640/40 and 330/27)'],
    tech=['Same script; the account menu is the same .p171side nav component, so nothing extra is needed'],
    go="await DG.reset(); await DG.page('me','profile'); await DG.wait(300); DG.click([...document.querySelectorAll('.p171side nav .it')].find(n=>/Themes/.test(n.textContent))); await DG.wait(700);",
    target='.p171side nav .it.on', anchor='l')

G = 'Workloads'
WL = "await DG.wl('%s');"
a17(id='wl-frame', group=G, title='Workloads sit inside the rounded canvas',
    where='Business domain sidebar › Workloads',
    before='Opening Workloads dropped the V2 frame: no rounded canvas, the sidebar moved.',
    now='Workloads use the same shell as the Galaxy: rail, breadcrumb strip ("Square / Workloads ▾ / Data Pipeline"), the 24px rounded canvas and the collapse button all stay. The workloads list sits where the Galaxy sidebar sits; the diagram fills the canvas above the workload panel. Collapsing the sidebar goes full bleed, like the Galaxy.',
    specs=['Canvas: 12px inset from the window on top/right/bottom, starts after the 68px rail, radius 24px (measured 68,12 → 1428,888 at 1440×900)',
           'Workloads list card: 340px wide, 12px inside the canvas, under the breadcrumb strip (same slot as the Galaxy sidebar)',
           'Workload panels (bottom panel and the other workload cards): no stroke in dark, fill #131417 + card shadow, radius 20px'],
    tech=['source/fb210.patch.html: keeps the V2 shell class on while the Workloads view is open'],
    go=WL % '', target='#vWl .wl-det', anchor='tr')

a17(id='wl-panel', group=G, title='Workload panel: header, tabs, resize',
    where='Workloads › a workload (Data Pipeline) › bottom panel',
    now='Header: workload name, state chip (Changed / Deployed), then Share, Edit Workload, Deploy and a ▾ on the right. Tabs as in the dev environment: Overview, Totems, History, Sync, Analytics, Cost, Pipeline, Deployments, Environments (Thresholds is removed). The panel opens on Overview. A grip at the top drags the panel height.',
    specs=['Panel default height 440px; drag range 240px to window height − 160px; grip 40×4px, radius 4px, colour border (#2B2D33), hover text tertiary',
           'Header padding 12px 12px 4px 18px; name 16px semibold; buttons 32px pills (Share, Edit Workload = secondary with 1px #2B2D33 ring; Deploy = white with black text; ▾ = white 32px icon button)',
           'Tabs: 14px/20px medium, 44px tall, text #F5F5F5; selected tab has a 2px #F5F5F5 underline',
           'Cards inside the panel: #1C1D21 dark / #F5F5F5 light, radius 14px, padding 12px 14px',
           'Chips 22px, radius 9999px, 12px/18px medium: neutral #202226 + #B4B6BC; ok rgba(52,199,89,.16) + #B3EFBD; warning rgba(247,144,9,.14) + #FEC84B; error rgba(240,68,56,.14) + #FDA29B'],
    tech=['source/fb207.src.html (built into fb207.patch.html); which tabs use the dev design vs the proposal design is the FIN map in body()'],
    go=WL % 'Overview', target='#vWl .wl-tabs', anchor='tr')

a17(id='wl-overview', group=G, title='Overview tab',
    where='Workload panel › Overview', status='Final',
    now='Four stat cards (Total instances, Deployed, Pending changes, Last deployment). Workload info (name, team, status chip, regions, owner, account). AZ distribution (empty state "No distribution data."). Instances (name, region, status, View All). Recent activity (title, sentence, person · day · time, View All).',
    specs=['Stat cards: 4 in a row, gap 10px; card #1C1D21, radius 12px, padding 10px 14px, 64px tall; label 12px/18px #92959D, value 18px/26px semibold #F5F5F5',
           'Key/value rows: 30px (padding 5px 0), gap 12px, 14px/20px; label #92959D left, value #F5F5F5 right'],
    go=WL % 'Overview', target='#vWl .wl-body', anchor='tl')

a17(id='wl-totems', group=G, title='Totems tab (totems + connections)',
    where='Workload panel › Totems', status='Final',
    now='Filters and a list / tree / grid toggle on top. Below, one card split into two equal halves with a thin line between them: Totems on the left (search, New Totem, table: service instance with AWS icon, environments, ↙ in / ↗ out connections, Deployed?) and Connections for the selected totem on the right (search, New Connection, table: service instance, environments, deployed, workload). Each totem row has a chevron: open = an edge-to-edge dark well under the row with Details (service, region, team, ARN), Settings by environment (Dev / Uat / Prod) and Edges (40px rows, actions on hover).',
    specs=['Halves: equal width, no gap, 1px divider #2B2D33 between them',
           'Totems table keeps a 660px minimum width and scrolls sideways inside its half',
           'Open row well: #0B0B0D dark / #FAFAFA light, full width of the half, same as the open sandbox card',
           'Environment chips: neutral chip; Deployed? = ok chip with 6px dot; Added = neutral'],
    go="await DG.wl('Totems'); DG.click('#vWl [data-w6=tx]'); await DG.wait(400);", target='#vWl [data-w6=tsel]', anchor='tl')

a17(id='wl-history', group=G, title='History tab',
    where='Workload panel › History', status='Final',
    now='Filters (Type, People, Environment) and Export on top. Changes grouped by day (Today, Yesterday, 15 Dec …). Each row: avatar, "person · what happened", a sentence with the time, and "N changes" that opens the before → after values inline.',
    specs=['Day heading 14px/20px semibold #F5F5F5, 24px row',
           'Avatar 28px round with initials (11px semibold white) and a 1.5px ring in the panel colour'],
    tech=['This tab uses the proposal design (picked 17 Dec), not the dev design'],
    go=WL % 'History', target='#vWl .wl-body', anchor='tl')

a17(id='wl-sync', group=G, title='Sync tab (empty)',
    where='Workload panel › Sync', status='Empty for now',
    now='The tab is there with no content. Do not build a sync screen for workloads yet.',
    go=WL % 'Sync', target='#vWl .wl-tabs', anchor='tr')

a17(id='wl-analytics', group=G, title='Analytics tab',
    where='Workload panel › Analytics', status='Final',
    now='One warning banner when an environment can\'t be read ("Prod metrics are missing. The read-only role can\'t read CloudWatch in account …" + Fix in Sources, which opens Sources › AWS › Permissions). Environment switch (dev / uat / prod) and a time range (Last 24 hours). Metrics table: totem (name + service), requests, errors (red when high), p95 latency, trend sparkline.',
    specs=['Banner: warning subtle rgba(247,144,9,.14), text #FEC84B, radius 12px, padding 12px',
           'Error cell over 1%: error chip colours'],
    tech=['This tab uses the proposal design (picked 17 Dec), not the dev design'],
    go=WL % 'Analytics', target='#vWl .wl-body', anchor='tl')

a17(id='wl-cost', group=G, title='Cost tab',
    where='Workload panel › Cost', status='Final',
    now='Actual / Estimated switch and a time range. Estimated monthly total with the pricing note and Reset to defaults. One expandable row per totem: name, service + size, $ / month; open = the inputs (requests / month, payload, caching…) and the line items. Totems without a price show Enter values.',
    go=WL % 'Cost', target='#vWl .wl-body', anchor='tl')

a17(id='wl-pipeline', group=G, title='Pipeline tab',
    where='Workload panel › Pipeline', status='Final',
    now='Callback webhook (unique URL your pipeline calls to report stages) with Manage token: a Deploy token dialog with Regenerate, and the new token is shown once. Payload to paste into the pipeline (supports {{versionId}}, {{ref}}, {{callbackUrl}}, {{deployToken}}). "Trigger this pipeline when I click Deploy": trigger URL, secret with show / hide (stored encrypted, never shown again after saving), Test connection, Save. Empty state: "No pipelines exist yet".',
    go=WL % 'Pipeline', target='#vWl .wl-body', anchor='tl')

a17(id='wl-deployments', group=G, title='Deployments tab',
    where='Workload panel › Deployments', status='Final',
    now='Table of versions (v12, v11, v10…): version, pipeline + branch, status chip, totems deployed (3/3), action. Each version expands to its stages. A running version shows In Progress with Cancel Deployment.',
    go=WL % 'Deployments', target='#vWl .wl-body', anchor='tl')

a17(id='wl-envs', group=G, title='Environments tab',
    where='Workload panel › Environments', status='Final',
    now='Two sub-tabs: Environments (table: environment, account, region, status "Tracked") and Detection Rules.',
    go=WL % 'Environments', target='#vWl .wl-body', anchor='tl')

a17(id='wl-share', group=G, title='Share and Embed',
    where='Workload panel header › Share',
    now='"Share this Workload" dialog: Copy Link, Who can view? (Only invited members / Only me / Anyone with the link), an info line ("Stories in this workload always follow these settings…"), People with access (N) with a role per person and Invite, then Embed: iframe code, Copy Iframe and a public-only warning. On a workload shared with you ("Shared by Steve") the dialog is the viewer version with Request edit access.',
    specs=['Dialog card: 520px wide, #131417, radius 20px, padding 20px, shadow 0 0 0 1px rgba(255,255,255,.07) + 0 16px 40px rgba(0,0,0,.45)',
           'Overlay rgba(0,0,0,.6)'],
    go="await DG.wl('Overview'); DG.click('#vWl [data-w6=share]'); await DG.wait(500);", target='.w6dlg.in', anchor='tr')

a17(id='wl-deploy', group=G, title='Deploy',
    where='Workload panel header › Deploy and ▾',
    now='Deploy opens "Deploy this workload": deploying freezes the current design as the next version (v13), calls the GitHub Actions workflow, and you can keep editing (that becomes v14). Cancel / Freeze & deploy v13. After it, v13 shows In Progress in Deployments. ▾ opens Preview changes (3 changes) and Deployment history.',
    go="await DG.wl('Overview'); DG.click('#vWl [data-w6=deploy]'); await DG.wait(500);", target='.w6dlg.in', anchor='tr')

G = 'Repositories'
a17(id='repo-side', group=G, title='Repositories list sidebar',
    where='Business domain sidebar › Repositories (the list on the left only, not the repository page)',
    before='Title, a subtitle "3 repositories make up Commerce platform.", an Add repository button at the bottom, and rows with branch · language · commit · CI.',
    now='Title row: "Repositories (3)" with the count in grey brackets, and Add repository with a plus icon on the right of the same row. No subtitle, no footer button. The first repository is selected when the list opens. Each row\'s second line says when the repository was last updated, GitHub style: "Updated 23 minutes ago", "Updated last week", "Updated on 13 Nov". The "2 new commits" chip stays next to the name.',
    specs=['Title 16px/20px semibold #F5F5F5; count "(3)" 16px regular #92959D, 4px after the title',
           'Add repository: 28px secondary pill, padding 0 10px 0 8px, 12px/18px semibold, 16px plus icon, 1px #2B2D33 ring',
           'Row: 56px, padding 7px 14px; 32px icon tile #202226 radius 8px with the 20px GitHub mark; name 14px semibold #F5F5F5; second line 12px/18px #B4B6BC',
           'Selected row: #24262A + 3px inset bar on the left (#E4E4E7)',
           '"2 new commits" chip: 20px, padding 0 7px, rgba(255,204,77,.16) with #FFE299 text',
           'Time wording follows GitHub\'s relative dates; the prototype shows three examples: "Updated 23 minutes ago", "Updated last week", "Updated on 13 Nov"'],
    tech=['source/Codona_Prototype_final.html: REPOS[].updated, reposHTML(), .rcount / .radd'],
    go="await DG.reset(); await DG.nav('repos'); await DG.wait(500);", target='#cPanel .rcount', anchor='r')

G = 'Whole app'
a17(id='scrollbars', group=G, title='One thin scrollbar everywhere',
    where='Every scrolling area in every screen (lists, pages, dialogs, tables, the AWS dialog)',
    before='Boxes that set scrollbar-width:thin drew the browser\'s own bar with arrow buttons and a grey gutter.',
    now='One scrollbar style for the whole product: a thin rounded thumb on a transparent track, no arrow buttons, no corner square. It shows only where content scrolls. Areas that hide their bar keep it hidden.',
    specs=['Gutter 10px; thumb 4px wide (10px with a 3px transparent border, background-clip: padding-box), radius 9999px, min height 32px',
           'Dark: thumb rgba(255,255,255,.16), hover .28, pressed .36',
           'Light: thumb rgba(0,0,0,.18), hover .32',
           'Track and corner transparent; no buttons',
           'Firefox: scrollbar-width: thin; scrollbar-color: rgba(255,255,255,.18) transparent (light rgba(0,0,0,.2))'],
    tech=['source/scrollbars.py adds one global <style id="fb204sb"> to every built page',
          'Chrome ignores ::-webkit-scrollbar styling on any element that sets the standard scrollbar-width (other than none) or scrollbar-color. Do not set those two properties anywhere except for hiding (scrollbar-width:none); put the Firefox fallback inside @supports not selector(::-webkit-scrollbar)'],
    go="await DG.reset(); await DG.nav('uc'); await DG.wait(400);", target=None)

# ================================================================ V2 · Empty cards tab
T = 'es'
G = 'Connect your cloud: AWS'
AWS = "await DG.aws(%d);"
a17(tab=T, id='aws-entry', group=G, title='Connect cloud → Amazon Web Services',
    where='Empty state › Connect your cloud environments › Connect cloud',
    before='Continue with AWS closed the dialog and showed a quick list of environments.',
    now='The "Connect your cloud" dialog lists Amazon Web Services and Microsoft Azure. With AWS picked it says "Connect your AWS Organization through its management account. Syntroper finds the member accounts for you." and "Read-only access to resource names, regions and tags.". Continue with AWS opens the Integrate AWS flow below. Azure is unchanged (UI only).',
    go="await DG.esReset(); await DG.es('cloud',600); DG.click('[data-es=prov][data-p=AWS]'); await DG.wait(400);", target='[data-es=cloudgo]', anchor='tr')

a17(tab=T, id='aws-dialog', group=G, title='Integrate AWS dialog (frame)',
    where='Opens from Continue with AWS',
    now='One dialog for the whole flow: AWS logo + "Integrate AWS" + close, a progress bar, "Step N of 7 · Organization", the step body (scrolls if needed) and the step\'s buttons at the bottom. Nothing is validated in the prototype; "Deploy in AWS" buttons only mark the step as opened.',
    specs=['Dialog 480px wide, 760px tall (capped at window height − 48px), radius 24px, #131417, shadow 0 24px 48px rgba(0,0,0,.4) + 1px ring #24262A; overlay rgba(0,0,0,.64)',
           'Header padding 20px 24px 0; title 18px/26px semibold; close 32px round icon button',
           'Progress: 4px track #24262A, fill #FFFFFF (no purple), width = step / 7, 450ms cubic-bezier(.65,0,.35,1); step label 12px/18px medium #92959D, 8px under it',
           'Body padding 20px 24px 24px; heading 14px/22px semibold; text 14px/22px #B4B6BC',
           'No divider line above the footer buttons',
           'Tallest step (Deploy CloudFormation · Auto) needs 746px, so no step scrolls on a normal window',
           'Light: panel #FFFFFF, ring #E4E7F0, primary button #000 with white text'],
    tech=['source/aws_connect.js: window.AwsConnect.open({onDone(result), onClose()}); result = {id, name, partition, mode, accounts}. The same file is used in onboarding'],
    go=AWS % 0, target='.awc-d', anchor='tr')

a17(tab=T, id='aws-1', group=G, title='Step 1 · Connect AWS account',
    where='Integrate AWS › Step 1 of 7',
    now='AWS account ID (hint: "For an organization, use the management account ID."). Account type as two option cards: Individual account / Organization (management account). Integration name. AWS partition (aws, aws-us-gov, aws-cn). Cancel / Next. Picking Individual and Next shows "Cannot continue · Account type mismatch" with Back / Start over.',
    specs=['Inputs: 32px, radius 8px, background = canvas #000000, 1px inset ring #24262A, hover #34373E, focus #8673F2',
           'Option cards: padding 12px, radius 12px, fill #1A1B1F (raised card colour), 1px inset ring #24262A, hover ring #34373E; selected = fill #24262A + 1.5px white ring; radio 16px, selected = 5px inset white',
           'Option title 14px/22px medium; description 12px/18px #B4B6BC'],
    go=AWS % 0, target='.awc-b', anchor='tr')

a17(tab=T, id='aws-2', group=G, title='Step 2 · Deploy CloudFormation stack',
    where='Integrate AWS › Step 2 of 7',
    now='Choose how to deploy: Auto deploy (Recommended chip, with the four things that happen) or Manual deploy (step-by-step StackSet instructions for the AWS admins). Auto: Deploy in AWS (white, full width, opens AWS; becomes "Opened in AWS"), "Already deployed?" and Verify connection (shows a spinner + "Verifying…"). Manual: Open StackSets in AWS + Verify connection.',
    specs=['Primary full-width button: 38px pill, padding 0 14px, white with black text, 14px/22px, ↗ icon after the label',
           '"Already deployed?" 14px/22px #92959D centred between two 1px #24262A lines, gap 12px',
           'Secondary full-width button: 38px pill, transparent, 1px inset #24262A ring, white text',
           'Footer buttons on the other steps: 32px pills, padding 0 14px, gap 6px (Next = white/black, Cancel / Back = 1px #24262A ring)'],
    go=AWS % 1, target='.awc-b', anchor='tr')

a17(tab=T, id='aws-3', group=G, title='Step 3 · Connection verified',
    where='Integrate AWS › Step 3 of 7',
    now='"The read-only SyntroperDiscovery role is in place in the management account." Key / value list: account (ID · management), organization ID, partition, status Active (green). Back / Next.',
    specs=['Key/value rows: 10px vertical padding, 1px #24262A line between rows, label #B4B6BC, value 500 weight right-aligned, Active in #34C759'],
    go=AWS % 2, target='.awc-b', anchor='tr')

a17(tab=T, id='aws-4', group=G, title='Step 4 · Deploy the SyntroperTemp stack',
    where='Integrate AWS › Step 4 of 7',
    now='Explains the temporary permission ("You delete it at the end."). Deploy in AWS (management account), "Already deployed?", Continue.',
    go=AWS % 3, target='.awc-b', anchor='tr')

a17(tab=T, id='aws-5', group=G, title='Step 5 · Deploy to member accounts',
    where='Integrate AWS › Step 5 of 7',
    now='"Found 4 member accounts in your organization." Table with a checkbox per account: account name + ID, resources, status "Discovered". Note "Syntroper deploys read-only roles to the accounts you select." and a full-width "Deploy to N accounts" (disabled with none selected). Then a "Deploying…" state.',
    specs=['Table: radius 12px, 1px inset ring #24262A; header row 36px #24262A, 12px/18px medium #B4B6BC; rows min 44px, padding 8px 12px, 1px line between',
           'Checkbox 16px radius 4px, ring #34373E; checked = white fill with a dark tick'],
    go=AWS % 4, target='.awc-b', anchor='tr')

a17(tab=T, id='aws-6', group=G, title='Step 6 · Accounts active',
    where='Integrate AWS › Step 6 of 7',
    now='Green banner "N of N accounts active · SyntroperDiscovery is reading these accounts." and one row per account with a green tick, name + ID and an Active chip. Final step (Finish in manual mode).',
    specs=['Success banner: rgba(52,199,89,.16), text #B3EFBD, icon #34C759, radius 12px, padding 12px',
           'Tick: 20px filled circle rgba(52,199,89,.16) with a #B3EFBD check (same as the process ticks elsewhere)'],
    go=AWS % 5, target='.awc-b', anchor='tr')

a17(tab=T, id='aws-7', group=G, title='Step 7 · Delete SyntroperTemp, then connected',
    where='Integrate AWS › Step 7 of 7 and the result',
    now='"Delete the SyntroperTemp stack · Last step." Warning banner: leaving it is a security risk (it lets Syntroper deploy any stack in your member accounts). Delete from AWS Console and Done. Done shows the result screen; closing it marks the cloud card as connected ("AWS connected") with the accounts.',
    specs=['Warning banner: rgba(245,184,61,.14), text #FFE1A3, icon #F5B83D, radius 12px, padding 12px'],
    go=AWS % 6, target='.awc-b', anchor='tr')
