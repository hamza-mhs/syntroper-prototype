"""FB191: "How to read this" cards for every Galaxy study (16 Dec 2026, Arsalan review #2).
Each row = small sample + what it means + a tag: Meaning, Guide (layout only) or Decoration.
Wording is plain language on purpose: Arsalan asked for the rule behind every line, dot, ring and length.
Used by build_galaxy_radial.py (V1, V2) and build_galaxy_explorer.py (V3-V6)."""
import json

W = '#f2f2f3'
CY, PK, AM = '#71deff', '#ff778d', '#ffce73'


def sv(body):
    return f'<svg viewBox="0 0 40 24" aria-hidden="true">{body}</svg>'


def row(svg, title, text, tag='Meaning'):
    cls = '' if tag == 'Meaning' else ' g'
    return f'<div class="lg">{sv(svg)}<div><b>{title}<span class="tag{cls}">{tag}</span></b><p>{text}</p></div></div>'


def card(title, sub, rows, removed=''):
    h = f'<div class="lgh">{title}</div><p class="lgs">{sub}</p>' + ''.join(rows)
    if removed:
        h += f'<div class="lgr"><b style="color:#cfcfd3;font-weight:550">Removed this round, because it meant nothing:</b> {removed}</div>'
    return h


DEGREES = row(f'<circle cx="8" cy="12" r="4" fill="{W}"/><circle cx="20" cy="12" r="4" fill="{W}" opacity=".5"/><circle cx="32" cy="12" r="4" fill="{W}" opacity=".22"/>',
              'Click to see three degrees',
              'Bright = direct: its own use cases, personas, apps and context. Half = reached through an integration. Faint = the next integration hop after that. Everything else fades.')
COLOURS = row(f'<circle cx="8" cy="12" r="4" fill="{CY}"/><circle cx="20" cy="12" r="4" fill="{PK}"/><circle cx="32" cy="12" r="4" fill="{AM}"/>',
              'Colour = connection type',
              'Cyan = API call, pink = event, amber = partner (third-party) API. Switch to Health and colour means green healthy, amber slow, red failing. Health is simulated until observability is connected.')

# ---------- V5 Slim (and V4 Dense, same engine) ----------
V5_ROWS = [
    row('<path d="M3 16 A26 26 0 0 1 37 16" fill="none" stroke="#c2c2c6" stroke-width="2.4" opacity=".7"/>',
        'Actor personas (outer band)',
        'Who performs the use cases under it. Every use case belongs to exactly one persona, so use cases are grouped by persona inside each context. The same persona appears in many contexts.'),
    row('<path d="M2 8h36M2 13h36M2 18h36" stroke="#fff" stroke-opacity=".25" stroke-width=".6"/><circle cx="10" cy="8" r="1.6" fill="#d8d8dc"/><circle cx="10" cy="13" r="1.6" fill="#d8d8dc"/><circle cx="24" cy="18" r="1.6" fill="#d8d8dc"/>',
        'Channel apps (six thin rings)',
        'Names sit at 12 o’clock. A dot means the use case under it is available in that app. One use case can have dots on several rings, and one app reaches across many contexts.'),
    row('<path d="M3 12h6" stroke="#aaa"/><text x="12" y="15" font-size="8" fill="#eee">Aa</text>',
        'Use cases',
        'Labels keep their natural length. The short tick before a label grows with the number of integrations that use case triggers: no tick = it calls nothing else.'),
    row(f'<path d="M20 6v12" stroke="#fff" stroke-width="1.4"/>', 'APIs (white ticks)',
        'One tick per API that serves a use case. In this demo every use case has one API, so the ticks line up with the use cases.'),
    row('<path d="M3 18 A24 24 0 0 1 37 18" fill="none" stroke="#777" stroke-width="1"/><path d="M6 4v14" stroke="#ccc" stroke-width=".8"/>',
        'Bounded contexts',
        'Grey arc with the context name. The line crossing the API band marks where one context ends and the next begins.'),
    row(f'<path d="M4 12h26" stroke="#ddd" stroke-width=".8" opacity=".7"/><path d="M24 12h8" stroke="{CY}" stroke-width="1.6"/><circle cx="33" cy="12" r="2" fill="{CY}"/>',
        'Integration points (spokes)',
        'One spoke per connection leaving or entering a context. Length = traffic in the last 15 minutes on a log scale: short is about 100 calls, long is about 4,900. The coloured tip is the connection type.'),
    row(f'<circle cx="12" cy="12" r="3.5" fill="{CY}"/><circle cx="28" cy="12" r="3.2" fill="#030304" stroke="{CY}" stroke-width="1.2"/>',
        'Filled or hollow end',
        'Filled = this context sends (outgoing, brighter spoke). Hollow = this context receives (incoming, fainter spoke).'),
    row(f'<circle cx="20" cy="26" r="8" fill="none" stroke="#fff" stroke-opacity=".3"/><circle cx="20" cy="26" r="13" fill="none" stroke="#fff" stroke-opacity=".3"/><circle cx="20" cy="26" r="18" fill="none" stroke="#fff" stroke-opacity=".3"/>',
        'Three inner rings',
        'Inside to outside: API call, Event, Partner API. When you select something, each route travels along the ring of its type from sender to receiver.'),
    COLOURS,
    DEGREES,
    row('<path d="M8 4 L20 20 L32 4" fill="none" stroke="#fff" stroke-opacity=".25" stroke-dasharray="2 2"/>',
        'Gap at 12 o’clock', 'Leaves room for the channel app names. No meaning.', 'Guide'),
    row('<text x="4" y="15" font-size="8" fill="#aaa">Codona</text>', 'Centre word', 'Product label only.', 'Guide'),
]
V5_REMOVED = ('the 360-tick watch dial; the empty innermost ring; the two rings framing the API ticks; '
              'the second tick after each label (it repeated the connection count); random spoke lengths '
              '(they were a spacing formula, which is why some lines looked longer); and the channel app arcs, '
              'which wrongly implied each use case lives in only one app.')
V5 = card('How to read V5 Slim', 'Outside to inside: personas, channel apps, use cases, APIs, contexts, integration points, connection rings. Every mark below carries data unless tagged otherwise.', V5_ROWS, V5_REMOVED)
V4 = card('How to read V4 Dense', 'Same rules as V5 Slim. Dense only changes the drawing: brighter, thicker strokes and the earlier colour set.', V5_ROWS, V5_REMOVED)

V6_ROWS = V5_ROWS[:7] + [
    row(f'<path d="M3 4 C14 22 26 22 37 4" fill="none" stroke="{CY}" stroke-width="1"/><path d="M3 8 C14 22 26 22 37 8" fill="none" stroke="{CY}" stroke-width="1"/><path d="M3 12 C14 22 26 22 37 12" fill="none" stroke="{CY}" stroke-width="1"/>',
        'Bundled routes (hierarchical edge bundling)',
        'Every route curves in towards a band near the centre before going back out to its receiver, so routes of the same kind are tied together like hair in a band. Calls bundle outermost, events in the middle, partner APIs nearest the centre. A thick strand = many routes taking the same path.'),
    row('<circle cx="20" cy="26" r="10" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="1 3"/><circle cx="20" cy="26" r="16" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="1 3"/>',
        'Dotted rings near the centre', 'The three bundling bands. They show where routes are tied together.', 'Guide'),
    row('<path d="M4 12h32" stroke="#555" stroke-width="2"/><circle cx="29" cy="12" r="4" fill="#fff"/>',
        'Bundling slider', '0 = straight lines between sender and receiver. 1 = fully tied into the bands. 0.85 is the usual setting.', 'Guide'),
] + V5_ROWS[7:]
V6 = card('How to read V6 Bundled', 'V5 Slim with hierarchical edge bundling: all routes are drawn at once and bundled by connection type.', V6_ROWS, V5_REMOVED)

# ---------- V3 Classic (team page, unchanged) ----------
V3 = card('How to read V3 Classic', 'The team’s first Galaxy Explorer, kept as it was for comparison. V5 replaces it.', [
    row('<path d="M3 16 A26 26 0 0 1 37 16" fill="none" stroke="#eee" stroke-width="2"/><circle cx="4" cy="15" r="2" fill="#fff"/>',
        'Channel app arcs (outer)', 'Each arc groups the contexts used by one app. This assumes each use case lives in only one app, which is not true. V5 fixes it.'),
    row('<circle cx="6" cy="12" r="1.7" fill="#aaa"/><text x="11" y="15" font-size="8" fill="#d6d6da">Aa</text>',
        'Use cases', 'One label per use case, with a dot at its root.'),
    row('<path d="M10 12 A12 12 0 0 1 30 12" fill="none" stroke="#eee" stroke-width="3"/>', 'APIs', 'One short white arc per API.'),
    row('<path d="M3 18 A24 24 0 0 1 37 18" fill="none" stroke="#aaa" stroke-width="1.5"/>', 'Bounded contexts', 'Grey arc with the context name; the line marks its boundary.'),
    row(f'<path d="M4 12h26" stroke="{CY}"/><circle cx="31" cy="12" r="2.5" fill="{CY}"/>', 'Integration points',
        'Coloured spoke from its type ring. Filled end = sends, hollow = receives. Spoke length is a random spacing formula: no meaning.'),
    row('<circle cx="20" cy="26" r="13" fill="none" stroke="#fff" stroke-opacity=".3"/>', 'Rings',
        'Rings 2, 3 and 4 from the centre are the API call, Event and Partner API rings. The innermost ring and the rings around the API band are decoration.'),
    row('<path d="M4 18v-6M8 18v-4M12 18v-4M16 18v-4M20 18v-6M24 18v-4M28 18v-4M32 18v-4M36 18v-6" stroke="#aaa" stroke-width=".8"/>',
        'Watch dial', 'One tick per degree, longer every 5°. No meaning.', 'Decoration'),
    COLOURS,
])

# ---------- V1 Rings and V2 Orbits (our engine) ----------
V1 = card('How to read V1 Rings', 'Outside to inside: use cases, channel apps, APIs, contexts, integration points, then the Calls, Events and External rings.', [
    row('<text x="3" y="15" font-size="8" fill="#eee">Aa</text>', 'Use cases (outer labels)',
        'One label per use case, reading outwards. The thin line in front of it is a leader that ties the label to its channel marks.'),
    row(f'<rect x="6" y="8" width="7" height="7" fill="{W}"/><path d="M20 15l4-7 4 7z" fill="{W}"/><path d="M33 8l4 4-4 4-4-4z" fill="{W}"/>',
        'Channel apps (shapes)', 'Shape = the app that exposes the use case. Two shapes side by side = the use case is in both apps.'),
    row('<path d="M12 18v-6" stroke="#7d7d84"/><path d="M20 18v-12" stroke="#f2f2f3"/><text x="27" y="15" font-size="7" fill="#8b8b91">03</text>',
        'APIs (ticks and count)', 'One tick per API. Short grey = read (GET). Long white = write. The number is how many APIs the use case has.'),
    row('<rect x="3" y="8" width="34" height="5" fill="#f2f2f3"/><rect x="3" y="15" width="16" height="2" fill="#3FE4FF"/><rect x="19" y="15" width="10" height="2" fill="#FF4FD8"/><rect x="29" y="15" width="8" height="2" fill="#FFC53D"/>',
        'Context band and strip', 'Solid band = reviewed by a person; faint dashed band = suggested by Syntroper. The strip under it shows the mix of that context’s integration points by type (or health).'),
    row(f'<path d="M4 12h30" stroke="{CY}"/><circle cx="34" cy="12" r="3" fill="{CY}"/>', 'Integration points (spokes and dots)',
        'Spoke from the context to the ring of its kind. Filled dot = this context provides, hollow = consumes. Dashed = suggested, dotted = needs clarification.'),
    row('<circle cx="20" cy="26" r="9" fill="none" stroke="#fff" stroke-opacity=".3"/><circle cx="20" cy="26" r="14" fill="none" stroke="#fff" stroke-opacity=".3"/><circle cx="20" cy="26" r="19" fill="none" stroke="#fff" stroke-opacity=".3"/>',
        'Calls, Events, External rings', 'Outer = calls, middle = events, inner = external partners (diamonds). Straight chords between dots on a ring are the actual links, shown on focus or with Show all links.'),
    row('<path d="M3 12h34" stroke="#3c3c42"/>', 'Base circle under the ticks', 'Baseline for the API ticks.', 'Guide'),
    row('<circle cx="20" cy="12" r="9" fill="#0b0b0c" stroke="#fff" stroke-opacity=".55"/>', 'Core', 'System name and totals. Its inner decorative ring was removed.', 'Guide'),
    row(f'<circle cx="8" cy="12" r="4" fill="#3FE4FF"/><circle cx="20" cy="12" r="4" fill="#FF4FD8"/><circle cx="32" cy="12" r="4" fill="#FFC53D"/>', 'Colour',
        'Type mode: one colour per integration type (see the key). Health mode: green ok, amber slow, red failing, grey unknown. Health is illustrative.'),
    DEGREES,
], 'the decorative inner ring inside the core.')
V2 = card('How to read V2 Orbits', 'Each bounded context is a planet. Routes between planets are integrations.', [
    row('<circle cx="20" cy="12" r="9" fill="#0b0b0c" stroke="#f2f2f3"/><text x="20" y="15" font-size="8" fill="#fff" text-anchor="middle">12</text>',
        'Planets = bounded contexts', 'Size grows with the number of use cases (the number inside). Faint outline = suggested, not yet reviewed.'),
    row('<path d="M10 4v5M16 3v6M22 4v5M28 3v6" stroke="#d9d9dc"/>', 'Ticks around a planet', 'One tick per API. Long = write, short = read.'),
    row(f'<rect x="10" y="9" width="5" height="5" fill="{W}"/><path d="M22 14l3-5 3 5z" fill="{W}"/>', 'Shapes inside a planet', 'One mark per use case. Shape = its first channel app.'),
    row('<path d="M3 16 Q20 2 37 16" fill="none" stroke="#cfcfd3" stroke-width="3" opacity=".6"/>', 'Routes',
        'One route per integration. Width = traffic. Faint = suggested. Colour = health or type. The bow towards the centre only keeps routes apart.'),
    row('<path d="M20 6l5 6-5 6-5-6z" fill="#FFC53D"/>', 'Diamonds on the outer orbit', 'External partners, placed next to the context that calls them.'),
    row('<path d="M2 18 A30 30 0 0 1 38 18" fill="none" stroke="#fff" stroke-opacity=".2"/>', 'Orbit lines', 'Where planets and partners sit.', 'Guide'),
    DEGREES,
])


# ---------- V7 Lenses (FB215, 17 Dec 2026, Arsalan review #3) ----------
PU, OK, WA, BD = '#8673F2', '#3FD68A', '#FFA53D', '#FF5A5F'
V7_ROWS = [
    row(f'<circle cx="8" cy="12" r="4" fill="{PU}"/><circle cx="20" cy="12" r="4" fill="{W}"/><circle cx="32" cy="12" r="4" fill="{W}" opacity=".5"/>',
        'Purple = selected, nothing else',
        'Whatever you select turns purple: a persona’s whole arc, an app’s whole orbit line, a use case’s label and tick. Direct links stay white, links through an integration are lighter, and everything unrelated drops to one quiet grey.'),
    row(f'<circle cx="8" cy="12" r="4" fill="{OK}"/><circle cx="20" cy="12" r="4" fill="{WA}"/><circle cx="32" cy="12" r="4" fill="{BD}"/>',
        'Green, orange, red = health. The lens says which health',
        'Structure: green = modern and on the golden path, orange = obsolete technology or off company standards, red = critical risk (unpatched vulnerability or out of support, e.g. WCF on .NET Framework 4.5). Performance: green = running / within SLA, orange = degraded / near SLA, red = down / breaching SLA.'),
    row('<path d="M4 8h14M22 8h14" stroke="#555" stroke-width="5" stroke-linecap="round"/><path d="M4 8h14" stroke="#f2f2f3" stroke-width="5" stroke-linecap="round"/><path d="M4 18h32" stroke="#555"/>',
        'Two lenses: Structure and Performance',
        'Structure is for architects: the three integration rings get the room so the bundled curves are readable, and spokes shrink to a stub. Performance is for DevOps, SRE and production support: spokes come back, length = traffic, colour = SLA.'),
    row(f'<path d="M3 18 A24 24 0 0 1 37 18" fill="none" stroke="{BD}" stroke-width="1.6"/>',
        'Bounded context arc colour',
        'Structure: strategic health of its stack (the sidebar names the stack and the reason). Performance: running, degraded or down, from the worst reply it gave as a receiver.'),
    row(f'<path d="M3 12h8" stroke="{WA}" stroke-width="1.6"/><text x="14" y="15" font-size="8" fill="#eee">Aa</text>',
        'Tick before each use case',
        'Colour = the use case’s health in the current lens. Length still grows with the number of integrations it triggers.'),
    row(f'<path d="M4 12h26" stroke="{OK}" stroke-width=".8" opacity=".7"/><path d="M24 12h8" stroke="{OK}" stroke-width="1.6"/><circle cx="33" cy="12" r="2" fill="{OK}"/>',
        'Spokes (Performance lens)',
        'One per connection end. Length = traffic in the last 15 minutes on a log scale. Colour = SLA. Filled end = this context sends, hollow = it receives.'),
    row(f'<path d="M4 12h22" stroke="#9a9aa0" stroke-width=".6" opacity=".5"/><circle cx="6" cy="12" r="2.5" fill="{CY}"/><circle cx="30" cy="12" r="2.3" fill="#030304" stroke="{CY}"/>',
        'Stubs (Structure lens)',
        'Short grey line from the context to its type ring. The dot on the ring is the connection type: cyan API call, pink event, silver partner API. Filled = sends, hollow = receives.'),
    row(f'<path d="M3 4 C14 22 26 22 37 4" fill="none" stroke="{CY}"/><path d="M3 9 C14 22 26 22 37 9" fill="none" stroke="{CY}"/>',
        'Bundled routes',
        'Every route dips to its type’s dotted band and back, near neighbours included (in V6 they cut across, which is why some skipped the band). Slider at 1 = fully bundled, 0 = straight.'),
    row('<path d="M2 8h36M2 13h36" stroke="#fff" stroke-opacity=".25"/><circle cx="12" cy="8" r="1.6" fill="#d8d8dc"/><circle cx="26" cy="13" r="2" fill="#8673F2"/>',
        'Channel app orbits',
        'Click the line = select the app (the whole line turns purple; its white dots are the use cases it handles). Click a dot = select that use case. The selected use case’s dots turn purple on every app line.'),
    row(f'<path d="M20 22s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z" fill="{PU}"/>',
        'Pin',
        'Selecting from the sidebar or search flies the map to it. The pin button in the card does it again if you’ve moved away, and the purple pin on the map marks where it is.', 'Guide'),
    row('<rect x="3" y="7" width="14" height="10" rx="2" fill="#1f1f21"/><text x="10" y="14.5" font-size="5" fill="#aaa" text-anchor="middle">Shift</text>',
        'Shift, Esc, Ctrl + scroll',
        'While something is selected, hover does nothing. Hold Shift to peek at other items; let go to return. Esc clears. Scroll zooms; Ctrl + scroll steps one level in or out (whole system, personas and apps, contexts and use cases, integration points) and keeps the selection.', 'Guide'),
    row('<text x="4" y="15" font-size="7" fill="#8b8b91">APIs</text>', 'Orbit names and centre',
        'Every orbit is named in the 12 o’clock gap, the three inner rings included (API calls, Events, Partner APIs). The centre shows the system name.', 'Guide'),
    row('<circle cx="10" cy="12" r="4" fill="#3FD68A"/><circle cx="20" cy="12" r="4" fill="#FFA53D"/><circle cx="30" cy="12" r="4" fill="#8673F2"/>', 'Colours button',
        'Next to zoom. Change any hex and see it straight away. Kept until you reload.', 'Guide'),
]
V7 = card('How to read V7 Lenses', 'V6 Bundled after Arsalan’s 17 Dec review. One colour job each: purple = selected, green/orange/red = health in the current lens. All data is simulated.', V7_ROWS)

def js(name, html):
    return f'const {name}={json.dumps(html, ensure_ascii=False)};'
