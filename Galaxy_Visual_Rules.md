# Galaxy · what every mark means

Answers to Arsalan's questions from the 16 Dec review: line length, hollow vs solid, rings, colours, and the "lines in between". Each tab in the Galaxy Explorer (`/codona/galaxy-explorer`) now opens with a **How to read this** card that says the same thing.

## The short answers (V5 Slim as you saw it)

| What you asked | Answer |
|---|---|
| Why are some spokes longer than others? | **No reason.** The length came from a spacing formula that only stopped dots overlapping. Now length = traffic in the last 15 minutes (log scale). |
| Hollow vs solid dots | Solid = this bounded context **sends** the connection. Hollow = it **receives** it. |
| What does each ring represent? | The three inner rings are **API call**, **Event** and **Partner API**. A selected route travels along the ring of its type. The innermost empty ring and the two rings framing the API ticks were decoration. |
| The dial ticks like a watch | Decoration: one tick per degree, a longer one every 5°. Removed. |
| The white lines between labels and channel arcs | Each was a second copy of the use case's connection count. Removed; the tick before the label keeps it. |
| Blue / orange / red | Cyan = API call, amber = partner (third-party) API, pink-red = event. In Health mode: green healthy, amber slow, red failing (simulated). |
| Channel app arcs | They grouped whole contexts under one app, which wrongly says a use case lives in only one app. Replaced. |

## What changed in V5 (also drives V4 Dense and the new V6 Bundled)

Outside to inside:

1. **Actor personas**: an outer band. A use case belongs to exactly one persona; inside each context its use cases are grouped by persona. One persona appears across many contexts.
2. **Channel apps**: six thin rings, names at 12 o'clock. A dot = the use case is available in that app. Use case ↔ app and persona ↔ app are many-to-many.
3. **Use cases**: natural-length labels. The tick before a label = how many integrations it triggers.
4. **APIs**: one white tick per API.
5. **Bounded contexts**: grey arc + name; a divider line marks each boundary. (Label lives in one constant, so renaming to "business capability" is one line.)
6. **Integration points**: spoke length = traffic, coloured tip = type, solid/hollow = sends/receives.
7. **Connection rings**: API call, Event, Partner API.

**Three degrees on click.** Bright = direct (for an app: its use cases, their personas and contexts). Half = reached through an integration. Faint = the next integration hop. Everything else fades. Same rule in V1 and V2.

**V6 Bundled** = V5 with hierarchical edge bundling. Every route curves in towards a band near the centre and back out: calls bundle outermost, events in the middle, partners nearest the centre. Neighbours bundle shallow, far routes dive deep. A slider sets tightness (0 = straight, 0.85 default).

## Demo data, not real

Personas, app assignments, traffic and health are simulated so the rules can be judged. The real scan (V1/V2 "Medusa scan") has no personas yet.
