# Codona — Functional Specification

**Product:** Syntroper Code · Codona (code understanding for business systems)
**Document status:** Draft for client review and sign-off
**Version:** 0.3 · 12 Dec 2026 (0.2 · 9 Dec, 0.1 · 27 Nov 2026)
**Prepared by:** Hamza (Syntroper design)
**Based on:** the Codona prototype (`Codona_Prototype_final.html`, patches up to FB141 plus the CI/CD rebuild of 9 Dec and the JR2 journeys of 10 Dec), the internal use-case docs (`snt-internal-docs`, pages last updated 5–20 Nov 2026), the design decisions agreed with Arsalan on 20, 23 and 26 Nov and 7 Dec, and the reviews of 4, 8 and 9 Dec.

**New in 0.3:** Navigation — the rail, the floating menu, Workloads docking and the directional push (§20); Accounts, sign-in and first run, including roles and the plan-vs-team rule (§21); Prototype files and where the code lives, with the patch log FB122–FB141 (§22). §17.3, §18 and the appendices are updated.

**New in 0.2:** External packages (§14), Integration points, Exposed APIs and Schemas as contracts (§15), CI/CD and tests (§16), the review guide and notes (§17), and changes to the Galaxy home, search and layers (§2).

---

## How to read this document

Every capability is described in the same four parts:

- **Current behaviour** — what the prototype does today, written as rules a developer can build from.
- **Criteria** — the data or rule that decides what the user sees.
- **Edge cases** — situations that need a defined outcome, with how the prototype handles them today.
- **Open questions** — decisions the client needs to make before development starts. Each has an ID (for example `CR-03`) so it can be answered in one place (see [§19 Decisions needed](#19-decisions-needed)).

Status tags used throughout:

| Tag | Meaning |
|---|---|
| **Built** | Works end to end in the prototype |
| **Partial** | Works, but only for sample data or one use case |
| **Placeholder** | The control exists but only shows a message such as "not part of this prototype" |
| **On hold** | Designed, intentionally not going to development yet |
| **Proposed** | Not built; recommended for sign-off |

> **Prototype data.** Everything runs on one hard-coded sample business system, *Commerce platform* (three Medusa repositories). State resets when the page reloads. Where behaviour exists only for one sample item (for example Levels 1–4 exist only for *Complete Checkout*), this is called out.

> **Wording.** The interface says **Sync** (Sync history, Resync) where the code and older docs say *scan*. This document uses *sync* for what the user sees.

---

## Contents

1. [Concepts and terms](#1-concepts-and-terms)
2. [The Galaxy (Level 0)](#2-the-galaxy-level-0)
3. [Use case sidebar](#3-use-case-sidebar)
4. [Use case chat room](#4-use-case-chat-room)
5. [Steps summary](#5-steps-summary)
6. [Use case diagrams: Sequence, Flowchart, Swim lane](#6-use-case-diagrams-sequence-flowchart-swim-lane)
7. [Implementation levels (Level 1 to Level 4)](#7-implementation-levels-level-1-to-level-4)
8. [Syntroper chat (bottom dock)](#8-syntroper-chat-bottom-dock)
9. [New use case](#9-new-use-case)
10. [New bounded context and moving use cases](#10-new-bounded-context-and-moving-use-cases)
11. [Change specifications](#11-change-specifications)
12. [Open questions (questions Syntroper asks about the code)](#12-open-questions-questions-syntroper-asks-about-the-code)
13. [Supporting capabilities](#13-supporting-capabilities)
14. [External packages](#14-external-packages)
15. [Integration points, Exposed APIs and Schemas (contracts)](#15-integration-points-exposed-apis-and-schemas-contracts)
16. [CI/CD and tests](#16-cicd-and-tests)
17. [Review guide and notes](#17-review-guide-and-notes)
18. [Known prototype limitations and bugs](#18-known-prototype-limitations-and-bugs)
19. [Decisions needed](#19-decisions-needed)
20. [Navigation: the rail and the floating menu](#20-navigation-the-rail-and-the-floating-menu)
21. [Accounts, sign-in and first run](#21-accounts-sign-in-and-first-run)
22. [Prototype files and where the code lives](#22-prototype-files-and-where-the-code-lives)

---

## 1. Concepts and terms

| Term | Meaning |
|---|---|
| **Business system** | A product made of one or more repositories (for example *Commerce platform*). Everything in Codona is scoped to one business system. |
| **Sync** | Syntroper reads the repositories and rebuilds the model. Each sync is numbered (#40 … #47). |
| **Galaxy** | Level 0: a radial map of the whole business system in six layers. |
| **Layer** | One ring of the Galaxy: Channel apps, Use cases, Exposed APIs (was APIs), Bounded contexts, Integration points, Integrations. |
| **Use case** | One user goal the system supports ("Complete Checkout"), found in the code by Syntroper or proposed by a person. Has one persona, steps, the APIs it calls and the contexts it runs through. |
| **Persona** | Who performs the use case (Shopper, Store admin…). |
| **Bounded context** | A business area that owns use cases and APIs (Cart, Orders, Payments…). Can be *suggested* (by Syntroper) or *confirmed*. |
| **Integration point** | One end of a connection that crosses a context boundary: a REST call made or received, an event published or subscribed, a GraphQL field, a gRPC method or a module call. |
| **Exposed API** | An API the business system offers to channel apps or outside callers (the APIs layer, renamed 7 Dec). |
| **Contract** | The agreement an integration follows (OpenAPI path, AsyncAPI channel, GraphQL field, .proto method), with a version and an owner. |
| **Schema** | The shape of the data a contract carries, with versions. |
| **External package** | A third-party package the code installs (npm, Go). Shown per **version**, because one package can run on several versions in different codebases. |
| **CI/CD** | The customer's CI (GitHub Actions) that Syntroper uses to run tests. Syntroper never deploys. |
| **Test file · Scenario · Check** | A test file holds scenarios (each `it` block); each scenario has steps and checks (each `expect`). Results are reported per scenario. |
| **Integration** | A connection to an external system (payment provider, notification service). |
| **Implementation levels** | Level 1 Context, Level 2 Containers, Level 3 Components, Level 4 Code: views of *one* use case, from business context down to source lines. |
| **Syntroper** | The AI agent. It appears in three places: the Syntroper chat in the dock, inside each use case's chat room (when @mentioned), and as the author of found use cases and open questions. |
| **Chat room** | A private discussion per use case, for the people involved in it. |
| **Ask / proposed action** | A message in a chat room that requests a change to the use case. Listed under *Proposed actions*. |
| **Open question** | Something Syntroper could not resolve from the code and needs a person to answer. |
| **Change specification** | A saved, reviewable document describing a proposed change (a new use case, or moving APIs into a new or existing context). |

---

## 2. The Galaxy (Level 0)

**What it is.** The home of a business system in Codona: one map of everything Syntroper found in its code, drawn as six rings — the channel apps people use, the use cases they perform, the APIs those use cases call, the bounded contexts that own them, the integration points where contexts talk to each other, and the outside systems they depend on. The left panel lists and filters what is on the map; the right sidebar opens whatever you select.

**Who uses it.** Everyone with access to the business system: architects and tech leads to understand the shape of the system, engineers to find where something lives, product and business owners to see which user goals the system supports.

**Why it exists.** Code is spread over many repositories and nobody holds the whole picture in their head. The Galaxy gives one shared view of what the system does and how its parts depend on each other, and it is the starting point for every other feature: you select something here to review it, discuss it, explore its implementation or plan a change.

### 2.1 Layout · Built

The screen has a **left panel**, the **canvas** (the Galaxy) and a **dock** at the bottom of the canvas. Selecting an item opens a **right sidebar** for it; the left panel keeps showing the list it was picked from.

Left panel, top to bottom:

1. **System card** — business system name (click returns to the business system home) with "Last sync 18 Oct" next to it as a hint, then "3 repositories · 217 packages" as plain text links (repositories open Repositories, packages open External packages, §14). The "3 new commits" chip is removed (FB107, FB109). A round back button on the card's left edge returns to the business systems list (FB115). A background test run shows a progress widget in the card.
2. **Search business system** — see 2.3.
3. ~~Target architecture~~ — the row is hidden from the home (FB113); see `GX-02`.
4. **Galaxy layers** — the six layers with their icon, colour and live count. Clicking a layer opens its list.
5. **Use cases to review** — one line with the count "(n)"; "for you" and "in review" were removed (FB113, FB114). Card icons are unboxed and buttons hug their label.
6. **Change specifications** — drafts and in-review counts (*On hold*, see `CS-01`).
7. **Open questions** — "N to answer" or "All answered".

Visual rules since 8 Dec: every floating card on the canvas uses a 20px radius (FB117); the canvas dot grid is denser and quieter (FB116); no animated dotted lines anywhere (FB115).

### 2.2 The six layers

| Layer | Drawn as | Notes |
|---|---|---|
| Channel apps | Spoke chips on the outer ring | Storefront, Admin dashboard, Background jobs |
| Use cases | Spokes grouped by context | Dashed = suggested / to review |
| Exposed APIs | Inner chips | Method colour (GET, POST…). Renamed from APIs; only what the system exposes. Schemas is the first row of its list (§15.4) |
| Bounded contexts | Arcs; arc length = share of use cases | Dashed outline = suggested context |
| Integration points | Dots on the inner rim | Filled = provides, hollow = consumes. Now also event publishers and subscribers, GraphQL and gRPC; holds the former Integrations Registry (§15.2) |
| Integrations | Curves between contexts | Width = calls per day; dashed = suggested; dotted amber = destination unresolved |

### 2.3 Search · Built (renamed FB107)

- Called **Search business system** (not "Search the Galaxy"). It is the **only** search: layer lists, packages and registry rows have no search of their own, just a filter (FB105).
- **Where you are** is pinned inside the search field as a breadcrumb, like a place in Google Maps (for example "Exposed APIs › Schemas"). While something is pinned there is no placeholder; × on the right returns to the business system home. Only the hovered pin is highlighted. The separate breadcrumb bar on the canvas is removed.
- Typing **2 or more characters** opens results grouped as Use cases, APIs (first 12), Bounded contexts, Integrations, Levels and Questions. The Galaxy highlights the matches at the same time.
- `/` focuses the field; Esc or *Clear search* returns to the previous view.

### 2.4 Layer lists · Built

- Each layer has its own search and filters:

| Layer | Filters |
|---|---|
| Use cases | Persona, channel app, bounded context, assigned to (Anyone / Me / My teams / Nobody), source (Found by Syntroper / Proposed by people) |
| Exposed APIs | Method, status. Group by bounded context or by use case |
| Integration points | Type (REST, Events, GraphQL, gRPC, module), Status, Role (provides, calls, publishes, subscribes), Source |
| Integrations | Callee, direction, kind, status |
| Channel apps, Bounded contexts | Status |

- The filter is a button in the title row, beside the collapse arrows (FB105).
- Active filters show as removable chips; the header reads "N of M" while filtering. Empty result: "Nothing matches" with a clear button.
- **Use cases only:** tabs **All / To review / Accepted**, and **Group by** Bounded context, Persona, Channel app, Assignee or None. Groups collapse one at a time or all at once. A collapsed group header has equal, tighter spacing (10px above and below).
- A use case filter also narrows the Galaxy highlight to the filtered set.

### 2.5 Selection and hover rules · Built

| Selected item | Also highlighted |
|---|---|
| Use case | Its context and the integrations it uses |
| API | The use cases that call it |
| Channel app | The use cases it triggers |
| Integration / integration point | Both contexts and the use cases using it |
| External system | The integrations into it |
| Layer | The whole ring |

- Selected = solid purple; related = highlighted; everything else dims to ~28%.
- Clicking the selected item again, or empty canvas, clears the selection.
- **Hover** shows a tooltip and previews related items. With something already selected, hover only "peeks".
- Labels on integration curves show only when 7 or fewer integrations are highlighted. Direction arrows on points show above 160% zoom.
- **Zoom on select:** a use case zooms to 1.6×, a context to 1.4×; a channel with one use case zooms to it.

### 2.6 Bounded context focus · Built

Selecting a context focuses the Galaxy on it: the picked context is filled purple, contexts it calls or is called by are shown, only their use cases that depend on the picked one stay normal, and unrelated contexts are hidden. The breadcrumb adds "connected to A, B and N more".

The context's panel shows **Owns** (its use cases), **Calls / Called by**, **Depended on by**, who added it (for person-created contexts), **Move use cases here** and, in the layer header, **New context** (§10).

### 2.7 Dock and the level switch · Built (FB102)

- The dock holds zoom out / % / zoom in / fit (zoom 40%–1000% of fit), comments and the Syntroper chat button.
- **Rule (agreed 26 Nov):** implementation levels belong to a use case. On the Galaxy with **no use case selected**, the level switch is **hidden**. When a use case is selected, the dock grows and the switch slides in; it folds away again when the selection is cleared.
- Trying to open a level without a use case shows "Select a use case to open its levels" and stays on Level 0.
- Selecting an API, channel, context or integration does **not** show the switch.
- Source: docs 9.18 rule 1 ("A level without a use case falls back to L0").
- **Contracts have levels too (FB111, FB113):** opening an API, event or schema shows the switch with **Galaxy · Contract map · Code** (§15.6). It sits right after the fit button.
- Solution / Security / Network tabs show only at Level 2; the Diagram settings button is hidden from the dock (FB107).

### 2.8 Open questions for the Galaxy

| ID | Question |
|---|---|
| `GX-01` | Which use case *serves* an integration is guessed from words in the names. What is the real source of this link? |
| `GX-02` | **Set target** only opens the library. What should setting a target architecture store and compare? |
| `GX-03` | The docs allow Level 1 for a **focused bounded context** with no use case (the context's own map; 9.24 rule 7). Should the level switch appear in that case, showing only Level 1? |
| `GX-04` | Search still lists "Levels · Complete Checkout" results and some questions open Level 2 directly. Should these first select the use case, to respect the level rule? |
| `GX-05` | Switch business system and New business system are placeholders. Are they in the first release? |

---

## 3. Use case sidebar

**What it is.** The detail panel of one use case. It shows what the use case is (goal, persona, source), where it stands in review, who is working on it, its discussion, a summary of its steps, and everything it is connected to on the Galaxy.

**Who uses it.** The person assigned to review or revise the use case, reviewers and business owners who accept or reject it, and anyone who wants to understand one user goal in depth.

**Why it exists.** Use cases found in code are a guess until a person confirms them. The sidebar is where that confirmation happens: a use case is checked, discussed and either accepted, sent back for changes or rejected. It is also the doorway into the use case's diagrams, implementation levels and evidence in the code.

Opens on the right when a use case is selected (from the Galaxy, a list, search or a link). The list it came from stays on the left.

### 3.1 Structure · Built

Top to bottom:

1. **Title** and goal, with a close ×.
2. **Review box** — Review, Personas, Source, Assigned to, History (3.2).
3. **Chat room card** — "‹Use case› · chat", up to 3 avatars, "N people", and "N new messages" when there are unread messages (§4).
4. **Explore implementation** and **Show evidence** — two outlined buttons (3.4).
5. **Steps summary** (§5).
6. **Connected with N layers** — tabs per connected layer (Channel apps, APIs, Bounded contexts, Integration points, Integrations) with a search inside the active tab.
7. **Footer** pinned to the bottom: **Accept · Propose changes · Reject** (only while the review is open).

**Sticky header:** once the chat room card scrolls out of view, a compact bar fades in at the top with the title, the chat room card and the two buttons. It floats over the content, so nothing below it moves.

### 3.2 Review box · Built

| Field | Current behaviour |
|---|---|
| **Review** | One of *To review*, *Changes requested*, *Accepted*, *Rejected* |
| **Personas** | Chips. One persona is agreed for new use cases; found use cases can show several (see `UC-05`) |
| **Source** | "Found by Syntroper · N% sure" or "Proposed by ‹person› · when" |
| **Assigned to** | Person or team, with the role **to review** or **to revise**; or an **Assign** button |
| **History** | "N updates · last ‹time›"; opens the history one level down with filters All / Changes / Reviews / People / Syncs |

**Assign:** the picker has a Review / Revise switch and suggests the context owner and owning team first. Assigning writes "Assigned X to review/revise" to the history.

**Accept** — sets *Accepted*, records who and when, the Galaxy item stops showing as suggested. Undo toast. The box then shows "Accepted by X · when" with **Reopen** (back to *To review*).

**Propose changes** — opens the use case's chat room with the message marked as an *ask* (see 4.4). There is no separate form.

**Reject** — opens a small form:

| Reason | Extra input |
|---|---|
| Not a real user goal | Note optional |
| Part of another use case | Pick the target use case (required) |
| Duplicate of another use case | Pick the target use case (required) |
| Other | Note **required** |

The target list shows up to 6 suggestions: the hinted one first, then use cases in the same context, then search. Reject is enabled only when the required inputs are filled.

**After a rejection** the use case is removed from the Galaxy, the lists and API usage; APIs left with no use case are removed too; the sidebar closes back to the list. Undo is available from the toast.

**Syntroper hint:** for some use cases Syntroper suggests "Reject as part of ‹X›" or "Reject as not a user goal". The button opens Reject with the reason and target filled in.

### 3.3 Edge cases

| Situation | Today | Decision needed |
|---|---|---|
| Rejecting a use case | It disappears everywhere; restore only through the undo toast | `UC-01` |
| Accepting while asks are still open in the chat room | Allowed, no warning | `UC-02` |
| Status *Changes requested* | Chip only, no reason or count shown in the box | `UC-03` |
| Someone without rights accepts or rejects | No permission checks in the prototype | `UC-04` |
| Applying a Syntroper change to an *Accepted* use case | Goes back to *To review* | Confirm |
| Opening an API from the sidebar ("one level down", with Back) | Exists but has no visible entry point | `UC-06` |

### 3.4 Explore implementation and Show evidence · Partial

- **Explore implementation** opens the implementation levels (§7) for the use case. Only *Complete Checkout* has levels in the prototype; for other use cases it opens the use case diagrams instead.
- **Show evidence** opens the source file behind the use case in the code view. For *Complete Checkout* it opens `complete-cart.ts`; for others the first file in its code blocks, or "No code evidence for this use case yet".

### 3.5 Open questions for the sidebar

| ID | Question |
|---|---|
| `UC-01` | Where do people find and restore rejected use cases? (Proposed: a *Rejected* tab in the Use cases list, with Restore.) |
| `UC-02` | Should Accept be blocked, or ask for confirmation, while asks are still open in the chat room? |
| `UC-03` | Should *Changes requested* show what was asked and by whom in the review box? |
| `UC-04` | Who can Accept, Reject, Assign and Reopen? Map to the roles in §13.5. |
| `UC-05` | One persona per use case was agreed for use case specifications (20 Nov), but found use cases still show several. Does the rule apply to found use cases too? Should channel apps also appear in the review box? |
| `UC-06` | Should an API open inside the use case sidebar (with Back), and from which element? |
| `UC-07` | What counts as a History event (review decisions, assignments, flow edits, syncs, chat asks)? Today most entries are sample data. |
| `UC-08` | The rejection text says "the next sync won't suggest it again". Is that a product rule? |

---

## 4. Use case chat room

**What it is.** A private conversation attached to one use case, like a Slack channel per use case. Only the people involved in that use case are in it. Syntroper joins the conversation when someone writes @Syntroper.

**Who uses it.** The people working on that use case: the assignee, the context owner, the person who proposed it, reviewers and anyone invited.

**Why it exists.** Questions and change requests about a use case used to be scattered across comments, cards and chat tools. The room keeps the whole discussion next to the use case it is about, turns requests into a visible list of **Proposed actions**, and lets Syntroper turn those requests into a proposed change that a person approves.

> **Chat room or Syntroper chat?** The chat room is **people talking about one use case**, with Syntroper as an optional helper inside it. The Syntroper chat in the dock (§8) is **one person talking to Syntroper about the whole business system**. A question asked in the Syntroper chat about a specific use case (with `/`) is also posted in that use case's room, so the people in the room see it.

### 4.1 Who is in the room · Built

A person is in the room if they are any of:

- invited (directly, or through a team that was invited);
- the assignee (a team assignee brings its members);
- the context owner;
- the person who proposed the use case;
- anyone who has written in the room;
- the current user.

The header shows the members; **+N ›** opens the member list with names, emails and **Invite people**.

**Invite:** pick people and teams. Teams already invited are disabled and people already in the room are hidden. The room shows "X invited Y" and the history logs it. Invited people can see the use case and its room; **assigning** is what gives someone the review.

### 4.2 Writing messages · Built

- Composer: the standard Syntroper chat composer (field on top; attach on the left; voice and send on the right; gradient border while typing). Enter sends, Shift+Enter adds a line.
- Attach and voice are *Placeholder*.
- @names of known people and teams, and **@Syntroper**, are highlighted in messages.
- The card shows "N new messages" until the room is opened.

### 4.3 What happens when you @mention someone · Partial

Today a mention of a person or team **only highlights the name**. It does not notify them, assign them or add them to the room. See `CR-01`.

### 4.4 Asks and Proposed actions · Built

- A message becomes an **ask** (a requested change) when it is written through **Propose changes** in the review box. The composer then reads "What should change?".
- Posting an ask:
  - writes "Asked for a change in the room" to the history;
  - sets the review to **Changes requested** (unless the use case is already Accepted or Rejected);
  - if the use case was proposed by someone else, reassigns it to that person **to revise**.
- **Proposed actions** is a collapsible bar above the composer: "N proposed" or "All done". It lists open asks first, then done ones, with who asked and "N agree".
- Each ask has a checkbox to mark it **done** or reopen it. When no asks are open, the review returns to *To review*.

### 4.5 What happens when you @Syntroper · Partial

About half a second after a message that mentions @Syntroper, Syntroper replies **in the room** with a summary:

- With open asks: "N open asks: "…" (Ana), "…" (Ben) and N more. I can draft them as a change to the flow." For use cases **found by Syntroper**, the reply has a **Draft the changes** button.
- With no open asks: "No open asks. Everything requested here is done."

Syntroper **never changes the use case directly from the room**. It always produces a **proposal** that a person previews and applies (4.6).

### 4.6 What happens when you press Go ahead · Partial

**Go ahead** shows when Proposed actions is expanded and at least one ask is open.

| Use case source | What Go ahead does today |
|---|---|
| **Found by Syntroper** | Syntroper drafts **one** proposal covering all open asks. The flowchart opens on a preview: new parts highlighted, removed parts struck through, with **Apply** and **Discard**. |
| **Proposed by a person** | All open asks are marked done and a toast says "Syntroper is on it: N proposed actions". Nothing else changes. See `CR-03`. |

**Apply** a proposal:

1. The use case flow is updated (steps renumbered, branches re-linked; a split creates a new use case).
2. If the use case was *Accepted* or *Changes requested*, it goes back to **To review**.
3. The history logs the change; an undo toast appears.
4. The asks it came from are marked done, and Syntroper posts in the room: "Applied '…'. I marked N asks as done. Check the flowchart and reopen anything that isn't right."

**Discard** drops the proposal; the asks stay open.

### 4.7 Edge cases

| Situation | Today | Decision needed |
|---|---|---|
| Several unrelated asks are open | One combined proposal | `CR-04` |
| A proposal is discarded, then another is applied later | The earlier asks can still be marked done (bug) | Fix |
| Undoing an applied proposal | The asks stay done | `CR-05` |
| A normal message that clearly asks for a change | Not detected as an ask | `CR-02` |
| Ask written by mistake | Can be unticked, not converted back to a message | `CR-02` |
| @mention of someone not in the room | Only highlighted | `CR-01` |
| Use case is Rejected | Room still exists | `CR-07` |

### 4.8 Open questions for the chat room

| ID | Question |
|---|---|
| `CR-01` | What should an @mention do: notify the person (in app, email, Slack), add them to the room, or both? |
| `CR-02` | Should Syntroper detect asks from normal messages ("Syntroper reads the chat"), and can people mark or unmark a message as an ask after posting? |
| `CR-03` | What should Go ahead do for a **person-proposed** use case — draft a proposal like for found use cases, or notify the proposer to revise? |
| `CR-04` | With several different asks, should Syntroper make one proposal per ask, so each can be applied or discarded on its own? |
| `CR-05` | When an applied change is undone, should its asks reopen? |
| `CR-06` | Can Syntroper ever apply a change without preview (for example small renames)? Proposed: **no — always preview and apply by a person**. |
| `CR-07` | Who can press Go ahead and Apply (anyone in the room, the assignee, reviewers only)? |
| `CR-08` | Is the Slack mirror ("replies there show up here") in scope? It exists only as a message today. |
| `CR-09` | Are attachments and voice messages in scope? |

---

## 5. Steps summary

**What it is.** A short written description of how the use case runs — how many steps, where it starts and ends, which APIs it calls, which other contexts it reaches and which other paths (errors, cancellations) it can take — with a button that opens its diagrams.

**Who uses it.** Reviewers and anyone reading the use case for the first time.

**Why it exists.** Before deciding whether a found use case is right, a reviewer needs to know what it actually does without reading code or opening a diagram. The summary gives that in one paragraph, and its chips jump straight to the relevant code.

A card in the use case sidebar that explains the use case in one paragraph and is the entry point to its diagrams.

### 5.1 Current behaviour · Built

- Heading "Steps summary" with the Syntroper sparkle and a soft pink-to-purple tint.
- Button **Open sequence steps** / **Close sequence steps** opens or closes the use case diagrams (§6) on the canvas.
- A paragraph built from the use case's flow:
  - the goal, then "N steps, from '‹first step›' to '‹last step›'";
  - "Calls" with the first 2 API chips, then "and N more";
  - "and reaches" with the first 2 integration-point chips;
  - "One other path / N other paths:" with the first 2 alternative flows.
- Chips are clickable: a file or API chip opens the **Flowchart** with that step's code expanded; an integration-point chip does the same for that point.

### 5.2 Criteria

| Part | Comes from |
|---|---|
| Steps | The use case's flow (hand-written for 8 sample use cases; generated for the rest: one step per API) |
| APIs | The routes each step calls |
| Integration points | The integration points owned by the use case, reached through its APIs |
| Other paths | Alternative flows (errors, validation failures, cancellations) and where they branch |
| System replies | The step's response text, else the API's response, else "Shows the next screen" |

The paragraph is written from a template, not by a language model.

### 5.3 Open questions

| ID | Question |
|---|---|
| `SS-01` | Should the summary be written by Syntroper (LLM) rather than a template? |
| `SS-02` | The counts row (steps · decisions · other paths) and "Ask Syntroper to change this" were removed from the card. Confirm both are final. |
| `SS-03` | When there are no APIs or integration points, the sentence drops those parts. Is a "No APIs found" line wanted instead? |

---

## 6. Use case diagrams: Sequence, Flowchart, Swim lane

**What it is.** Three ways to draw the steps of one use case: a **sequence diagram** (who calls whom, at system, bounded-context or code level), a **flowchart** (the steps and decisions, with the code files and APIs behind each step) and a **swim lane** (what the person does versus what the system does).

**Who uses it.** Reviewers checking that the steps are right, engineers looking for the code behind a step, and business owners who want the user's view of the flow.

**Why it exists.** Different people read a process differently. Business owners think in swim lanes, engineers in sequence diagrams, reviewers in flowcharts. All three are drawn from the same steps, so they always agree with each other and with the code.

Opened with **Open sequence steps**. The diagram replaces the Galaxy on the canvas for the selected use case (Level 0 only).

### 6.1 Switching and closing · Built

- A switch under the breadcrumb: **Sequence · Flowchart · Swim lane**. Default: **Sequence**, at the **System** level.
- The choice is remembered when moving to another use case, and kept in the URL.
- Close with *Close diagram*, *Close sequence steps* in the card, or the breadcrumb. Selecting another use case closes it and collapses everything.

### 6.2 Sequence diagram · Built

A second switch (Sequence only) picks one of three levels:

| Level | Lifelines | Arrows |
|---|---|---|
| **1 · System** | The persona; the business system | One user action per step; the system's reply back |
| **2 · Bounded contexts** | Persona; the channel app; one lifeline per context that owns an API; outside systems | App → context call per API; context → context or outside call/event per integration point; replies |
| **3 · Code** | Persona; Screens; API routes per context; one lifeline per file | Route → file arrows labelled with the function (cut to 34 characters); calls vs events |

Rules:

- Each step starts with a numbered row.
- **One arrow selected at a time.** Arrows in the same step show as related; the rest dim. The selected arrow opens a code pop-up and the view zooms to it.
- **Decisions:** a diamond on the lifeline with the options "If works as expected" and "Else if ‹alternative›", each ending "Back to step N" or "Ends · …". Picking an alternative draws its steps as dashed warning arrows and stops the main flow there.
- Alternatives that start before step 1 (for example "Shopper leaves checkout") are not drawn (`DG-03`).

### 6.3 Flowchart · Built

- Start (persona · channel), the steps as cards, a decision card after any step with alternatives ("Is it valid?", "Did it work?", "Carry on?"), then End. Alternatives branch to the right ("Not valid", "Fails", "Leaves"); dashed curves return to a step.
- **Steps start collapsed.** Each shows "N files · N APIs · N integration points". Expanding a step shows, under headings:
  - **Code files** (first 5, then "+N more", with *Open in editor*);
  - **APIs** (first 4) with their integration-point chips;
  - "Shared with N other use cases";
  - "Show all N code blocks".
- Clicking a file, API or point opens a code panel inside the card, with **file tabs** when the step uses more than one file, *Open ‹file› in the editor*, and 10-line code blocks with "Show all N lines".
- A legend shows Start/end, Step, Decision, Other path, Hover, Selected, Related. Shape colours (start/end green, step blue, decision orange, other path violet) are used only in the flowchart.

### 6.4 Swim lane · Built

- Two lanes: the **persona** and the **system**.
- Each step becomes a persona box followed by a system box with the system's reply. Decisions read "Does it work?" with Yes and the alternative titles. Loop-backs run between the lanes; endings go to "End: …" boxes.
- Clicking a shape selects it and highlights its neighbours. Swim lane has no code access.

### 6.5 Open questions

| ID | Question |
|---|---|
| `DG-01` | Is Sequence (System level) the right default, and should the last choice be remembered across use cases? |
| `DG-02` | Should the Swim lane's system lane be named after the business system, and should it open code like the other two? |
| `DG-03` | Should alternatives that happen before step 1 appear in the sequence diagram? |
| `DG-04` | Decision labels are generic ("Is it valid?", "Does it work?"). Should Syntroper name each decision from the code? |
| `DG-05` | The breadcrumb says "Flowchart" while Swim lane is open (bug). Confirm the breadcrumb should name the open diagram. |

---

## 7. Implementation levels (Level 1 to Level 4)

**What it is.** A drill-down from one use case into how it is built, in four levels: **1 Context** (which bounded contexts it runs through), **2 Containers** (which apps, services and data stores; with security and network views), **3 Components** (the process step by step, and what happens if a step fails) and **4 Code** (the actual files and lines).

**Who uses it.** Architects and engineers who need to understand, change or review the implementation of a use case; security reviewers on Level 2.

**Why it exists.** The Galaxy shows *what* the system does; the levels show *how* one use case is implemented, from the business view down to the source line, with evidence from the code at every level. Because levels always belong to one use case, they only open once a use case is selected.

### 7.1 Rules agreed 26 Nov · Built (FB102, FB103)

1. **Levels need a use case.** With no use case selected, the dock's level switch is hidden and the Galaxy stays on Level 0.
2. **Levels open on the right.** The level's panel replaces the use case sidebar on the right; the **use cases list stays on the left**, with the use case highlighted. The level diagram fits in the space between the two panels.
3. **One step back.** The panel header reads **← ‹Use case›** with a close ×. Back (or Esc) returns to the use case from any level in one step — not L4 → L3 → L2 → L1. × closes the levels and returns to the Galaxy list.
4. **Changing use case leaves the levels.** Picking another use case in the left list opens that use case.
5. **View tabs** for a level sit in the canvas, left of the right panel.

### 7.2 What each level shows · Partial (Complete Checkout only)

| Level | Shows | Tabs |
|---|---|---|
| **1 · Context** | A context map: the context that owns the use case is the hub ("Owns ‹use case›"); the actor and channels on the left; the contexts it calls, in call order, on the right; outside systems beyond | — |
| **2 · Containers** | The deployables, channels, data stores (with what they hold) and outside systems behind the use case | **Solution** (containers) · **Security** (trust boundaries; findings as Gaps / Unknown / Protected) · **Network** (zones Internet → Edge → Runtime → Data → Egress; each connection marked Found in config / Inferred / Not scanned) |
| **3 · Components** | The use case as a BPMN process: a lane per context, numbered steps, compensation ("undo") and outside pools | **Components** · **If a step fails** (each step's undo, read from the code) |
| **4 · Code** | The code behind each step | **Steps** (by context) · **Sequence** · **Schema** (tables per context) · **Code** (editor with file tree, tabs and evidence lines) |

Across levels:

- Selecting a card highlights its neighbours; selecting an arrow shows kind, caller → callee, evidence and calls per day.
- Evidence links open the file in the Level 4 code view with the lines highlighted.
- Each level has a drill-down link to the next one, pinned under the focus card (for example "See the components (Level 3) ›").

### 7.3 Edge cases

| Situation | Today | Decision needed |
|---|---|---|
| A use case other than Complete Checkout | Levels 1–4 greyed out with a note | `LV-01` |
| Arriving at Level 4 from an evidence link in another use case's flowchart | Opens Complete Checkout's Level 4 | `LV-02` |
| A bounded context in focus, no use case | Level switch hidden | `GX-03` |
| Mobile portrait | One bottom sheet; levels open in the sheet | `LV-04` |

### 7.4 Open questions

| ID | Question |
|---|---|
| `LV-01` | For use cases whose levels can't be built, what should show — a "Not available yet" state, or generated levels? |
| `LV-02` | When Level 4 is reached from an evidence link, should Back return to where the user came from (the flowchart) rather than the use case? |
| `LV-03` | The docs say levels keep following the **last explored** use case after it is deselected (9.24 rule 7). The agreed design hides levels until a use case is selected. Confirm the agreed rule replaces the docs. |
| `LV-04` | On mobile portrait, should levels open as a full-screen sheet with the same one-step Back? |
| `LV-05` | Should "If a step fails" live only in Level 3 (it moved there from Level 2)? |

---

## 8. Syntroper chat (bottom dock)

**What it is.** Codona's AI assistant. It has the context of the **entire business system** — every use case, API, bounded context, integration and open question — and you can ask it anything about the system or ask it to propose a change.

**Who uses it.** Anyone working in the business system, at any time, from any screen (it opens from the dock).

**Why it exists.** People need answers faster than they can find them on the map: "which use cases are mine to review?", "what does step 3 call?", "which of these look like steps rather than goals?". The Syntroper chat answers those, and it can draft changes (rename a use case, add a step or an alternative path, split a use case) that are always previewed and applied by a person.

> **Syntroper chat or chat room?** The Syntroper chat is a **private conversation between one person and Syntroper**, about **anything in the business system**. A use case chat room (§4) is a **shared conversation between people** about **one use case**. When a Syntroper chat question is about a use case (picked with `/`), it is answered in that use case's thread and also posted to its chat room and history, so the conversation is not lost to the team. Both lead to the same kind of proposal (preview → Apply or Discard).

### 8.1 Current behaviour · Partial

- Opens from the **S** button in the dock as a full-height side panel (left or right). Only one right-hand panel is open at a time: opening comments closes it.
- **Context:** the use case selected in the sidebar, otherwise the whole business system. The header shows the context and the hint "Type / to ask about any use case".
- **Threads:** one per use case plus one general thread, kept for the session.
- **The `/` menu** lists up to 8 use cases (filter by name or #slug; arrows, Enter or Tab to pick). The pick shows as a removable chip. A use case named in the message is also detected. The question is answered in that use case's thread, copied back with "About ‹use case›", and posted to the use case's chat room and history.
- **What it answers:** explains a step (files and APIs), summarises steps and alternatives; in the general thread, "which are mine to review", "which look like steps", "propose a use case" (with a New use case button). Each answer is labelled with the agent that produced it (Use case agent, Review agent, Code agent or Syntroper).
- **What it can change** (as a proposal, never directly): rename the use case, add a step, remove step N, add an alternative flow, split into a new use case.
- **Proposals** appear as a "Proposed change" card with + / − lines and **Discard / Apply**. The flowchart opens on the preview. Apply works as in 4.6, with undo.
- Suggestion chips: Add an alternate flow, Rename it as a user goal, Split it into two, Explain step N, Add a missing step.
- Rules: one pending proposal per use case (a new one discards the old); rename is refused if the name is already a goal; split needs at least 3 steps; "remove step N" checks the step exists.

### 8.2 Open questions

| ID | Question |
|---|---|
| `AI-01` | Today answers come from rules and sample data. Confirm the release uses a language model with the business system as context. |
| `AI-02` | Should threads be listed and switchable, kept between sessions, and shared with teammates? |
| `AI-03` | Can the chat propose changes to bounded contexts and APIs, or only to use case flows? |
| `AI-04` | Should questions asked about a use case through `/` always be posted into that use case's chat room? |
| `AI-05` | Attachments and voice: in scope? |

---

## 9. New use case

**What it is.** A guided form for writing a use case that does not exist in the code yet: who it is for, which channel apps, who owns it, and its steps and decisions — with a live diagram drawn as you type. The result is saved as a draft use case specification.

**Who uses it.** Product owners, business analysts and architects planning new functionality.

**Why it exists.** New work usually starts as a loose description. This captures it in the same shape as the use cases Syntroper finds in the code (persona, steps, decisions), so it can be reviewed, compared with the existing system and handed to development. APIs and code are deliberately left out; they belong to the later solution design.

> **Design only (23 Nov):** held from development for now, like New bounded context and Change specifications.

### 9.1 Flow · Built

Entry: **New use case** in the Use cases list, **Start a use case from this API** on an API, or the Syntroper chat. Opens full screen with a form on the left and a live diagram on the right.

**Step 1 · Details**

| Field | Rule |
|---|---|
| Name | Required |
| Persona | Required, **one** persona. Can create a new persona (name required, description optional) |
| Channel apps | Optional, several allowed (Storefront, Admin dashboard). Default: Storefront, or Admin if started from an admin API |
| Business owner | Optional; a team or a person |

**Step 2 · Steps**

- Each step has **Who** (the persona or System), a **Type** (Action or Decision) and the text. Steps reorder by dragging.
- Add: "‹Persona› step", "System step", "Decision".
- A decision has *If / Else if* options, each with **Then go to**: next step, any step, or End.
- **Designer** mode (manual) or **Generate with AI** (describe it in words; each sentence becomes a step, "The system…" becomes a system step, "If…" becomes a decision). Generating replaces the current steps.
- The right side draws the use case live as **Sequence, Flowchart or Swim lane**.

**Step 3 · Review** — persona, channel apps and business owner (missing ones in warning colour), numbered steps with branches, endings, and the note "APIs and code are picked later, in the solution design".

**Save as draft** — creates a **draft use case specification** (§11) and shows a toast with **View spec**.

### 9.2 Validation and edge cases

| Situation | Today |
|---|---|
| Next from Details without Name or Persona | Blocked |
| Review with no step text | Blocked |
| Deleting a step that a decision points to | The option is redirected to "next" |
| Empty steps | Dropped on save |
| Closing (×, Esc, backdrop) with unsaved work | Closes with no warning (`NU-02`) |

### 9.3 Open questions

| ID | Question |
|---|---|
| `NU-01` | Saving creates only a specification; the use case does not appear on the Galaxy. Should a draft use case show on the Galaxy (for example, dashed, "Proposed")? |
| `NU-02` | Should closing with unsaved work ask "Discard this use case?" |
| `NU-03` | Arsalan will add fields to the Review step (23 Nov): business rules, frequency, performance / peak load. Confirm the final list and which are required. |
| `NU-04` | Should Business owner and Channel apps be required? |
| `NU-05` | Should **Generate with AI** use a language model (today it is a local sentence parser)? |
| `NU-06` | How is a saved draft edited (new revision of the spec, or reopen the form)? |

---

## 10. New bounded context and moving use cases

**What it is.** A planning board for changing how the system is divided: pick APIs from existing bounded contexts to move into a new or another context, and see everything the move would affect before anything changes.

**Who uses it.** Architects and tech leads planning a restructuring.

**Why it exists.** Moving functionality between contexts is risky because the dependencies are hidden in the code. The board makes them visible — which use cases depend on the moved APIs, which channel apps need re-testing, which integration points change and which code files are involved — and saves the plan as a reviewable specification instead of changing anything.

Plan a new context, or move APIs into an existing one, and see the impact **before** anything changes. Agreed 23 Nov: **API-first** — you pick APIs, and the use cases follow. Agreed 20 Nov: it shows **impact only** (the word is *impact*), with no resolution actions.

> **Design only (23 Nov):** held from development for now.

### 10.1 Flow · Built

Entry: **New context** in the Bounded contexts layer, or **Move use cases here** on a context. Opens a full-screen board.

- **Left — pick APIs:** APIs grouped by their current context, with select-all per context and a checkbox per API. Each API expands to the use cases that call it (with channel app and team). Search covers APIs and use cases. "N selected · Clear all". When moving into a context, its own APIs are excluded.
- **Middle — impact graph:** the affected part of the Galaxy. Hover shows a tooltip; click selects; zoom.
- **Right — Impact** (four sections, read-only):

| Section | What it lists |
|---|---|
| **Impacted use cases** | Use cases that stay where they are but depend on the APIs being moved, with the reason and the APIs. Empty: "Nothing else depends on these APIs". |
| **Channel apps to re-test** | Each app that calls a moved API, its owning team, and which use cases to re-test in it. |
| **Integration points** | Each crossing affected: from → to, a status (*Impacted*, *Event · impacted*, *Becomes internal*, *Moves with it*), the use cases using it and the owner. |
| **Code references** | The source files that will change if these APIs move (see below). |

**What a code reference is.** A file in the scanned code that belongs to the move: the route handlers of the selected APIs, plus the screens and server actions in the steps that call them, across every use case that calls a selected API. Each row shows the kind (Route, Screen, Server action…) and how many use cases use the file. Clicking opens the file in the code editor with the lines highlighted and the note "Changes if these APIs move. Used by N use cases"; a **Back to New bounded context** pill returns to the board.

**Save as draft** creates a **bounded context specification** (§11): "New context: X" or "Move into X", storing the API selection, target, impact counts and the moved use cases. Footer: "Nothing changes in the code or the current architecture."

### 10.2 Validation

- Save needs at least one API.
- A new context needs a unique name ("A context called 'X' already exists").

### 10.3 Merge duplicate contexts · Built

On a suggested context: step 1 picks the duplicate (most overlap preselected); step 2 picks which name to keep and reviews what moves. Merge **changes the model immediately**, with Undo.

### 10.4 Open questions

| ID | Question |
|---|---|
| `BC-01` | Decisions per API (call the other context / move / copy the endpoint) and a refactoring plan are designed but hidden (impact-only, 20 Nov). Should they return in the specification? |
| `BC-02` | A planned move never takes effect. What approves it, and what happens after approval? |
| `BC-03` | Merge applies immediately but a move only creates a draft. Should merge also go through a specification? |
| `BC-04` | Should code references go down to functions and lines, and include files outside the callers' code (tests, config)? |
| `BC-05` | Agreed 20 Nov: while planning, recolour the existing integration lines red on the Galaxy (never draw new lines to the new context). Not designed yet. Is it part of the first release? |

---

## 11. Change specifications

**What it is.** The saved, reviewable documents that come out of New use case and New bounded context: what is proposed, its impact, the decisions still needed, who reviewed it and its history, with options to share it and publish it to Jira, ClickUp or Notion.

**Who uses it.** Architects, product owners and reviewers who agree a change before development, and the delivery team who receive it in their tracker.

**Why it exists.** A planned change needs one agreed record that developers can build from. Specifications turn a plan made in Codona into that record and connect it to the tools teams already use for delivery.

**Status: On hold** (Arsalan, 23 Nov). Included here so the scope is visible and agreed; not for development until released from hold.

A change specification is the reviewable record of a proposed change. Two types exist today:

| Type | Created by |
|---|---|
| **Use case** | Saving a New use case (§9) |
| **Bounded context** | Saving a New bounded context or a move (§10) |

### 11.1 List · Built

- Opened from the **Change specifications** card on the business system home (the navigation item was removed).
- Search across title, scope and author. Filters: **Status** (Draft, In review, Approved, In progress, Done) and **Type** (Use case, Bounded context), with counts and Clear filters.
- Cards grouped by status; the first match opens.

### 11.2 The specification document · Built

**Bounded context specification**

- Header: number, revision, status, author, owning team ("To confirm"), and why.
- Stats: APIs, whole / partial / impacted use cases.
- Sections:
  - **Saved selection** — by source context; each use case marked Whole or Partial, with what stays behind;
  - **Impacted use cases** — "From the code";
  - **Boundary** — a small diagram;
  - **Decisions needed** — generated from partial use cases, shared routes, a missing owner and reviewer questions; answer by option and/or note, reopen later. Answering the owner question sets the owner;
  - **Alternatives** and **Delivery plan** — sample data only.

**Use case specification**

- **Proposed flow** with the real Flowchart, Sequence or Swim lane embedded; branch targets jump to the step; rules and open questions pinned to steps.
- Outcomes, Open questions, and Solution design (*Placeholder*).

**Side panel** (folding cards): Details (use case only), Review, History, Publish.

- **Review:** add reviewers from the directory; **Request review** needs at least one reviewer and works only on drafts; it moves the spec to *In review*.
- **History:** generated from the spec's data.

### 11.3 Share and publish · Partial

- **Share:** access Only me / Specific people / Organization / Anyone with the link; invite by email or name with a role (Editor, Commenter, Viewer), with a duplicate check. **Embed** gives iframe code (needs "Anyone with the link").
- **Publish** to **Jira, ClickUp or Notion** (only Jira is connected at first): fixed destination, a preview of what will be sent, "Create a child ticket per delivery step". Publishing creates an item key (ENG-…); publishing again updates the same item.
- *Placeholder:* Copy link, Copy iframe, Connect (no real sign-in), the child-ticket option, new revisions.

### 11.4 Open questions

| ID | Question |
|---|---|
| `CS-01` | While specifications are on hold, should the home card be hidden? |
| `CS-02` | What is the status workflow after *In review* (Approved → In progress → Done), and who moves it? |
| `CS-03` | How does a reviewer approve or request changes? (No control exists yet.) |
| `CS-04` | What creates a new revision — editing the selection, the steps, or answering decisions? |
| `CS-05` | Which fields go to Jira / ClickUp / Notion, and how do they map (summary, description, acceptance criteria, child tickets)? |
| `CS-06` | Arsalan is exploring IDC / RDC chains (independently deployable changes) and the name "Requirements specification" (23 Nov). Confirm the name and whether a change is split into a chain before publishing. |

---

## 12. Open questions (questions Syntroper asks about the code)

**What it is.** Questions Syntroper raises when the code alone cannot settle something — for example which deployment is used in production, or where a setting points. Each question shows where in the code it was seen, offers answers to pick from, and can be assigned to a person or team.

**Who uses it.** The people who know the answer: usually code owners, the context owner or the team that last changed the file.

**Why it exists.** Some facts are not in the code (they live in configuration, infrastructure or people's heads). Without them the map has unknown boxes and unresolved arrows. Answering a question fills the gap, and the Galaxy updates to match.

### 12.1 Current behaviour · Built

- 12 sample questions in 5 types: **Connections, Environment, Business structure, Data, Risk**; grouped by impact: *Settles many at once*, *Changes the map's arrows*, *Ownership, exposure and risk*, *How the work is divided*.
- **List:** progress ring (answered / total), type menu, tabs **All / Mine / My teams / Unassigned**, rows with comment count and assignee.
- **Question** (opens on the right, list stays on the left), with **Question** and **Discussion** tabs and "N of M" stepping:
  - title and why it matters;
  - Assigned to … · *Waiting on you / Waiting on them / Resolved*;
  - **Where we saw it** — files; *View* opens the code with the evidence lines in purple;
  - answer options.
- **Actions:** *Save answer* (enabled once an option is picked), *I don't know* (keeps it open), *Skip* / *Next* (next unanswered), *Change answer* (reopens).
- The canvas moves to what the question is about and previews the picked option before saving.
- **Assign** to a suggested person (CODEOWNERS, last changed), a team or a person; the toast says who was notified.
- **Discussion:** @mentions, and *Who probably knows* (context owner and owning team).
- Saving an answer while assigned resolves the question. When the last open question is answered: "Every question has an answer."

### 12.2 Open questions

| ID | Question |
|---|---|
| `OQ-01` | Does a saved answer change the model (and the Galaxy) straight away, or at the next sync? |
| `OQ-02` | Can someone other than the assignee answer? |
| `OQ-03` | How are questions created — only by a sync, or can people ask them too? |
| `OQ-04` | Can an open question, or a change predicted since the last sync, be assigned (docs 9.26)? Confirm both are in scope. |

---

## 13. Supporting capabilities

### 13.1 Comments on the Galaxy · Built

Comments pinned to things on the map (a use case, a context, an arrow), for discussion that isn't about one use case — for example "why do these two contexts call each other?". Unlike a chat room, comments are visible to the whole organization and are resolved when the point is settled.

- From the dock: **Add comment** (⌘C), **Show sidebar**, **Show inline** (⌘I toggles pins).
- Panel: "Comments (N) · Visible to ‹Org› only", tabs **Open / Mentions me / Resolved**, and an "On ‹item›" filter when opened from a pin.
- New comment: click or lasso elements to mark them (removable chips); Post needs text; the comment pins to the first marked item.
- @mention people or teams (toast lists who was notified, including a team's head count). Replies, **Resolve** (removes the pin) and **Reopen**.
- Pins are bubbles with a count; red only when you or your team are mentioned. A thread notes "1 open question here" when relevant.
- Cancelling with text asks "Discard this comment?". Esc closes step by step.

Questions: `CM-01` Is comment visibility always the whole organization? `CM-02` Edit, delete and reactions — in scope? `CM-03` ⌘S and ⌘C override browser shortcuts — acceptable?

### 13.2 Sync history and repositories · Built

Every time Syntroper re-reads the code it creates a numbered sync. Sync history shows what each sync found, what changed since the previous one, and the changes waiting for a person to confirm. It is how teams keep the map in step with the code.

- **Sync history:** "Since #47 · 3 commits, not synced yet", then syncs #47 to #40 (completed or failed).
- **Sync detail:** tabs *Changes*, *History*, *Compare*. A failed sync opens on History with "Galaxy kept sync #N".
- **Changes to review** (since the last sync): each shows before → after with commit and file; actions *Looks right*, an alternative (for example *Not a use case*), Undo, *Mark reviews done*, Comment, *Show in Galaxy*.
- **Compare** with any earlier completed sync: + / ~ / − per layer, before/after rows.
- **Resync:** a five-step progress modal, one repository at a time; *Run in background* shows progress on the system card; Cancel keeps the current Galaxy.

- **Repositories sidebar** starts with a **CI/CD** row (status of the connection), and each repository page has a **Tests and CI** section (§16).

Questions: `SY-01` What changes on screen after a resync (a new sync number, a changes-to-review list)? `SY-02` What is the failure path? `SY-03` Add repository, View diff and Request review are placeholders — in scope?

### 13.3 Business system settings · Built

The name, owner team, sync schedule and sharing of a business system — who can see it and how often it is refreshed.

- **General:** name, owner team (a system is always owned by a team), sync schedule (Daily / On every push / Manual), Archive (with Undo), Delete (*Placeholder*).
- **Sharing:** Everyone in the org / Teams with access / Owner team only; Copy link.

Question: `ST-01` Where should settings open from (the gear was removed; today only from Sync history)?

### 13.4 Teams and organization · Built (temporary role model)

Teams own business systems, bounded contexts and use cases, and are used for assigning reviews and questions. The org chart shows the team structure for technical ownership (not reporting lines).

- **Org chart:** teams and sub-teams, add, rename, drag to move (not into itself), archive (sub-teams move up or are archived too, with Undo).
- **Members:** add from the organization (as Contributor); change role or remove.
- **Roles (temporary):** organization — Owner / Admin / Member; team — Maintainer / Architect / Contributor / Viewer. Roles carry down to sub-teams; the higher role wins. The older Settings › Organization pages still show Super admin / Admin / Member and a Team admin role.

Questions: `TM-01` The role model is marked temporary. Confirm the final set and how it maps to business system access (Admin / Editor / Viewer). `TM-02` Two Teams designs exist (org chart and the older Settings pages). Confirm the org chart is the one to build.

### 13.5 Architecture library and target · Partial

A library of industry reference architectures (such as BIAN for banking) that a business system can be compared with, and the place to set a target architecture.

- Only **BIAN v14** is explorable; other standards say "isn't modelled". Library comments are public.
- Follow, Request a standard, search and the Industry filter are placeholders. See `GX-02` for Set target.

### 13.6 Architecture stories · Partial

Narrated walkthroughs of an architecture diagram, listed across all workloads, so a design can be presented or shared as a short guided story.

- A page listing every story across workloads: name and workload, owner, access, last updated; search, select and delete (with Undo), share (Only me / Your team / Anyone in the org).
- The story player and Rename are placeholders.

Question: `SR-01` How are stories created from Codona, and is "workload" the right grouping here?

### 13.7 Light and dark mode · Built

Codona works in both themes; the choice is per person.

Account menu › Dark mode. Questions: `TH-01` Should the choice be saved and follow the system setting?

---

## 14. External packages

**What it is.** Every third-party package the business system's code installs (npm, Go modules), shown **per version**. The same package often runs on several versions in different codebases, and each version has its own update path, impact and risk.

**Who uses it.** Tech leads and engineers who keep dependencies current; architects who need to know which use cases an update can break; security owners handling advisories.

**Why it exists.** Package updates are where small changes quietly break use cases. Codona connects each version to the code that calls it, so an update can be judged, tested and shipped from one place, with one pull request.

### 14.1 Where it opens · Built (FB107)

- Packages are **not** an integration. They sit next to repositories on the business system card: "3 repositories · 217 packages" are plain text links under the system name (FB109). Clicking packages opens the list in the left panel.
- The **Updates inbox** (bell in the top bar) collects package alerts (for example stripe 17.0.0, the lodash advisory) and contract changes. A test run in the background shows a pulsing dot on the bell and a "Testing … 4 of 10" item.
- **Slack:** one message per release, edited in place as tests run (*Placeholder*: shown as a sample).

### 14.2 Package list · Built (FB107, FB114, FB121)

- One **card per package**: status icon, name, an "Update available" chip (outlined light purple), "n versions in use", and a link to the official page (npm or pkg.go.dev).
- Clicking a card **expands** it to its versions. Only **one package is open at a time**, with a smooth open and close. Any card can be expanded, including while a version of another package is selected (bug fixed FB116).
- Each **version row**: version number, how many codebases use it, and a chip with its update path, for example "Update → 17.0.0" or "Breaking → 17.0.0". express 4.21.2 → 5.1.0, but 4.19.2 → 4.21.2: an old version can be aligned without a major upgrade.
- Up-to-date packages are listed after the ones with updates, with "+n more up to date".
- The list has **no search of its own**: the business system search is the only search (FB105). A **filter** button in the title row filters by Status (Needs attention, Breaking, Security, Major, Minor, Up to date), Repository and Ecosystem. Active filters show as removable chips.
- The **Alert settings** icon in the title row opens what alerts you and where (in-app, Slack, email or digest), who is alerted, the digest day and time, and automation. Save stays disabled until something changes.
- The "n need attention · n on more than one version" line under the title was removed (FB116).

### 14.3 Version detail · Built (FB114)

The list stays on the left; the selected version opens in the **right panel**.

| Section | Shows |
|---|---|
| Header | Package and version, "Installed 15.12.0, latest 17.0.0" (and versions it skips), official page link. Security: CVE and severity. |
| Why update now | An AI summary (gradient card) written from the release notes and the code that calls the package. |
| Codebases that change | Repository, path, package.json and lockfile for each codebase on this version. |
| Breaking change for you | **Yes / No**, and which changes reach code you call. "All n changes and where you call them" opens the full list on the right, split into "Affect code you call" and "Don't affect you". |
| Affected | Use cases, APIs, integration points, bounded contexts and channel apps, each "(n)" and opening its list on the right. Use cases that call a changed method come first; expanding one shows its path (use case → API → integration point → package method) and whether it has a test. |
| Downstream subscribers | Events published by affected use cases and every subscriber, with its contract test state. |
| Tests worth running | End-to-end tests per affected use case, unit tests in the codebases that change and downstream contract tests. How many affected use cases have no test. |
| Other versions in use | The package's other versions, each opening its own detail (with Back to the version you came from). |
| Owners | Owner teams and people. |

- **Criteria:** a version is marked **Breaking** only when a change reaches a use case on that version (FB114). A version used only by tests or build tooling shows "No use case runs this version" instead of an empty impact.
- On the Galaxy, affected contexts get a band on their outer edge (orange where a use case calls a changed method, purple where it is only affected) with an "n/total" badge.

### 14.4 Actions on a version · Built (FB114, FB118)

- **Update to X** (primary, the only main action): the coding agent branches, updates the package in every codebase, changes the code only where it breaks, writes missing tests and opens **one pull request**. Its steps show inline. The update can be **cancelled**. When the PR is open, the version shows PR #2481 with its CI checks (unit, integration, lint) and Review in GitHub.
- **Test first** — shown **only when the version reaches a use case**. Opens the test plan: what runs (end-to-end, unit, contract), the scope (all affected, or only use cases that call a changed method), tests that will be written first, and the estimated time. Needs CI/CD (§16); without it the button becomes "Connect GitHub Actions to run tests".
- **Test one use case** — inside an affected use case row: "Test on 17.0.0", or "Write a test and run it" when it has none. The result shows in the row.
- **Running** — progress in the right panel; **Continue in the background** keeps the package open and shows progress in the business system card and the inbox.
- **Results** — grouped as Needs a change, Couldn't run, Flaky, Passed. Each says what to do next; a needed code change goes into the update PR ("Update to X with the fix").
- **Snooze or ignore** — snooze for 1 week, until the next release, ignore this version, or stay on the current version, with a reason shown to the team. The list chip shows "Snoozed to 11 Dec".
- **Security advisory** (lodash) — "Is it reachable?" in place of "What changes for you"; **Accept risk** keeps the version with an expiry and a reason.
- **Version drift** — when versions differ across repositories, "Versions in use" shows them, with Align all.

### 14.5 Edge cases

| Situation | Behaviour |
|---|---|
| Version used only by tests or build tooling | No Test first; summary explains why it still matters. |
| CI/CD not connected | Test buttons turn into "Connect GitHub Actions"; Update still opens a PR (your CI runs on it). |
| A use case has no test | Counted under Tests worth running; Test first writes it first. |
| Run moved to the background | Progress stays in the business system card and the inbox. |

### 14.6 Open questions

| ID | Question |
|---|---|
| `PK-01` | One PR per codebase, or one PR across all codebases of a version? The prototype opens one. |
| `PK-02` | When stripe runs on 15.12.0 in code and 14.25.0 in tests, should one update move both by default? |
| `PK-03` | Should a package with only one version open its version directly instead of expanding? |
| `PK-04` | Which alerts go to Slack and email by default, and who receives them? |
| `PK-05` | Is "Why update now" generated by a language model from release notes, and how is it kept accurate? |

---

## 15. Integration points, Exposed APIs and Schemas (contracts)

**What it is.** Everything the business system exposes or exchanges: the APIs it exposes, every integration point (REST calls, events published and subscribed, GraphQL fields, gRPC methods, module calls) and the schemas that carry the data. Each can be opened as a **contract**, compared across versions and drawn as a contract map.

**Who uses it.** Architects and API owners who manage contracts and versions; engineers who need to know who calls what and what a change breaks; platform teams importing specs.

**Why it exists.** Breaking changes travel through contracts. Codona shows each contract with both ends, how we know each connection exists, who is on which version, and what a change breaks, before anyone ships it.

### 15.1 Vocabulary · Proposal (7 Dec)

| Word | Meaning |
|---|---|
| Exposed API | An API the business system offers to channel apps or outside callers. |
| Integration point | One end of a connection: a call made or received, an event published or subscribed, a module call. |
| Integration | A link between two integration points. Always has two ends, a type, a contract, a version and an owner. |
| Contract | The agreement an integration follows (an OpenAPI path, an AsyncAPI channel, a GraphQL field, a .proto method). |
| Schema | The shape of the data a contract carries. |

The separate **Integrations Registry** was merged into the Integration points layer (FB111).

### 15.2 Integration points layer · Built (FB107, FB111)

- One catalog of every REST API, event (publish and subscribe), GraphQL field, gRPC method and module call, grouped by bounded context.
- Each row has **one protocol icon** and **one status dot** (no method chips, no check marks), a direction arrow, and its finding (for example Spec mismatch, No owner).
- **Filter** (title row): Type, Status (Change proposed, Spec mismatch, Not in spec, Deprecated, Old version in use, No subscriber, No owner, In sync), Role (provides, calls, publishes, subscribes) and Source (code only, code and spec).
- **Import** (title row): OpenAPI, AsyncAPI, GraphQL and .proto files found in the repositories are listed and ticked; Swagger Studio, Solace or a schema registry can be connected. After import, **To resolve** lists missing owners, spec items with no code, events with no subscriber and consumers seen only in traffic, each with one action and Ignore.
- **New event** as a draft (name, publisher, channel, subscribers, schema), shown with dashed lines.

### 15.3 Event and integration detail · Built

- **Event** (order.placed): publisher, channel, schema, use cases, business flow and every subscriber.
- **Subscribers:** each with its version, contract test (verified, failing, unknown) and **how we know**: found in code (file and line), in a spec, configured on the broker, seen in traffic. Line style on the map follows it: solid, dashed, dotted.
- **Connection evidence:** environment (Production, Staging) and time window (last hour, 24 h, 7 days). A subscriber seen only in traffic is flagged with **Add to catalog**; one declared in the spec but not configured in staging is flagged too.
- **Business flow:** the documented steps (Storefront calls, Cart creates the order, Orders publishes, subscribers react, the failure path); each step opens its contract.
- **Integration:** both integration points (who calls, who provides, with file and line), plus the contract: type, where it is defined, version and owner.
- **Change impact** (order.placed 1.0 → 2.0 draft): what changed, the compatibility check, affected subscribers with their version and contract test; actions Test affected use cases, Notify teams, Open pull request.
- **Copy link** reopens the same item, panel and Galaxy scope.

### 15.4 Exposed APIs layer · Built (FB107, FB108)

- The APIs layer is renamed **Exposed APIs**: only what the system exposes. **Schemas** is the first row inside it.
- Opening an API shows owner, version, lifecycle state and source, with rows for Use cases, Consumers, Bounded contexts and Business flow. The Galaxy lights what calls it.
- **Open contract** (Swagger-style): Parameters, Request, Responses (pick a status, then Example or Schema) and **Try it** (sandbox or staging, path parameters, send, response with status and time).
- **Spec vs code** (shown only when they disagree): each difference with Update the spec or Create a task.
- **Not in any spec:** "Add to the spec" drafts it.
- **Compare versions** (FB116; disabled when there is only one version):

| Part | Shows |
|---|---|
| From / To | The two versions and their state (Released · previous, Released · current, Draft). |
| Verdict | Backward compatible, Mostly compatible with a behaviour change, or Breaking change, with one sentence why. |
| Counts | n added · n changed · n removed · n problems. |
| What is different | Added, Changed and Removed, each item with the old value next to the new one and where it is in the code. |
| What is wrong | Problems with one action each (for example "Add 409 to the spec", "Create a task for Mobile app team"). |
| Who is on which version | Each consumer, its version, its test state and what the change means for it. |
| Contract diff | The changed contract lines with + and −. |

  For events the comparison is worked out from the schema fields (order.placed 1.0 → 2.0: `email` removed, `customer_email` added, Notification reads `email` and breaks).
- **Deprecate** (owners only, a link): replacement, sunset date, who still uses it and Notify owners. Retire stays disabled while anyone still calls it.

### 15.5 Schemas · Built (FB108)

- Schemas list under Exposed APIs; back from a schema returns to Exposed APIs (pins show "Exposed APIs › Schemas").
- A schema shows its versions, its fields (type, required), what uses it and a side-by-side **comparison** (removed in orange, added in green).
- **Old version in use:** for example Inventory still reads order.canceled 1.0 while 1.1 is the latest.

### 15.6 Contract diagrams as levels · Built (FB111, FB113)

- Opening a contract switches the canvas to its map. The level switch (after the fit button) has **Galaxy · Contract map · Code**.
- **Contract map:** read left to right: what triggers it, who publishes or exposes it, the channel and payload, every subscriber or consumer, and what each does next. Hover lights a card's full path; click selects it and opens its evidence. The canvas dot pattern shows through; there is no header or legend on the canvas.
- **Fields in place:** clicking the payload or schema card expands its fields, with a line from each field to the subscriber that reads it. A version switch (v1.0, v2.0, Compare) and a **Change impact** toggle sit on the cards they change; with impact on, a breaking reader's line turns red.
- **Code:** both ends in the code (the emit line on the left, each handler on the right, joined line to line) with the tests on each end; with impact on, the line that breaks is red.
- Rule: no animated dotted lines anywhere (FB115).

### 15.7 Open questions

| ID | Question |
|---|---|
| `IP-01` | Agree the five words (integration point, integration, contract, schema, exposed API). Is "Data shape" better than "Schemas"? |
| `IP-02` | Is a contract its own object (drafts, imports), or only a property of an integration point? |
| `IP-03` | Which sources count as proof of a connection, and how long is traffic kept? |
| `IP-04` | Who can deprecate, retire and import contracts? |
| `IP-05` | Should Compare versions be generated from specs only, or also from the code? |

---

## 16. CI/CD and tests

**What it is.** The page where Syntroper connects to the customer's CI (GitHub Actions) to run their tests, shows which use cases are tested and whether they work, and helps add the tests that are missing. Opens from **Repositories → CI/CD**. Syntroper does **not** deploy anything (no CD); it only runs and reads tests.

**Who uses it.** Engineers and tech leads (connect, run, fix), architects and product owners (see which use cases are tested and add scenarios in plain words), reviewers (approve the test pull requests).

**Why it exists.** Codona says what a change affects. CI/CD proves whether those use cases still work, and it closes the gap where use cases have no test.

Full flow and edge cases: `CICD_Flow_Spec.md` in the repository.

### 16.1 Concepts

| Term | Meaning |
|---|---|
| Test file | One file of tests, in a code repository or a separate test repository. |
| Scenario | One `it(...)` block: a situation and what should happen. Results are reported **per scenario**. |
| Steps | What a scenario does, in plain words. Never marked passed or failed. |
| Checks | Each `expect(...)` in plain words. A failed scenario names the failed check with expected and actual values; later checks show "Not checked". |
| Setup pull request | Adds `syntroper-tests.yml`, the one workflow file that lets Syntroper start chosen tests. |
| Results only | CI tools Syntroper can read but not start (CircleCI, GitLab CI, Jenkins, Buildkite). |

### 16.2 Connect · Built

- **Not connected:** one card: what it does, three steps (connect GitHub, approve one setup PR per repository, first check), **Connect GitHub**, and "We use another CI tool" (results only, or Tell me when it's supported). It also says how many use cases already have a test.
- **Install dialog:** pick repositories (already-synced ones preselected, each with the GitHub logo and what it is) and what Syntroper may do (read code, start and read runs, open PRs, never push to main).
- **Not a GitHub admin:** the request goes to the admin; the page waits with Send a reminder and Cancel request.

### 16.3 Set up · Built

- **Finish setup:** one row per repository (GitHub logo, what it is, CI tool, tests found), its status and one action:

| Status | Action |
|---|---|
| Ready to add | See the file · Open setup pull request (or **Set up all**) |
| Waiting for review · PR #n | Review in GitHub |
| PR was closed | Open it again |
| Running a first check | — |
| Ready | — |
| Results only (CircleCI) | Learn more |
| Test command not found | Type the command · Save |
| No access | Give access |
| Setup file was removed | Add it again |

- The first check reports what it found: a missing secret, a test already failing on main.

### 16.4 The page · Built

- **Full-width page.** Header: CI/CD, "GitHub Actions · n repositories", menu (Add a test repository, Give access to more repositories, Disconnect).
- **Four numbers:** use cases with a test (n of total), use cases failing, last run, and **repositories** (opens the repository list: open each repository, run its first check again, stop running tests in it, add a test repository).
- **Needs attention** (only when not empty), one line each: a missing GitHub secret, a failing use case, a flaky one, use cases with no test, tests not linked to a use case.
- **Tests**, grouped by bounded context: groups open and close (Expand all / Collapse all) and show "n failing · n without a test". Filters All, No test, Failing, Flaky, Can't run, and search. Each row: use case, number of tests, last result, one action (Run, Fix, Write a test, How to fix).
- **Run all tests** with progress and Cancel; **Find missing tests**; **New test**.
- **Recent runs:** what ran, who or what started it (person, package update, contract change, setup), result, when. Opening one shows each use case in the run.

### 16.5 A use case's tests · Built (v4–v5, 9 Dec)

- **Summary:** result, "n of n scenarios passed", tests, duration, branch, who started it.
- **One card per test file:** name, repository (GitHub logo), type, "n of n scenarios passed", and **Scenarios | Code** tabs.
- **Scenarios:** each with ✓ passed, ✕ failed ("Expected a refund of €49.00, got €0.00"), ↻ passed on retry, or – didn't run. Expanding one shows Steps and Checks, Edit scenario and See it in the code.
- **Code:** the real test, read-only, in an editor view (file tab, language, Copy, line numbers, colours) with the failing check's line in red. Visible to everyone.
- **Actions:** Run tests, Add a scenario, and on a result: Ask the agent to fix (review its PR), View log, Run again, Ask the agent to make it stable, How to fix a missing secret.

### 16.6 Adding tests · Built (v6, 9 Dec)

Syntroper proposes; the user picks; the agent writes. The user never writes a test line by line.

1. **Missing scenarios.** Write a test, Add a scenario and New test open the same panel: the scenarios nothing tests yet, each tagged with where it came from (Main flow, Alternate flow n, API contract · 400, Code · file:line). All ticked by default; each can be edited.
2. **Ask Syntroper.** Describe a scenario or paste acceptance criteria (Jira, ChatGPT, Claude), one per line; they become draft cards marked "From your message".
3. **Write n scenarios.** The agent writes and runs them, with progress per scenario, into the chosen test file or a new one.
4. **Review.** Each scenario: Passed, Found a difference, Couldn't run, or Couldn't be written, with Scenario | Code. A difference needs a decision: the app is wrong (task created, kept as a known bug) or the scenario is wrong (edit and write again). Any scenario can be left out.
5. **One pull request** per batch, approved by a developer.

- **Find missing tests** (page level): every use case with missing scenarios; review one, or write them all and open **one pull request** with those that passed. The rest come back for review.
- **Edit scenario** uses When and Then fields, prefilled.

### 16.7 Outcomes

| Outcome | Shown as | Actions |
|---|---|---|
| Passed | Green | Run again |
| Failed | Red, the check that failed | Ask the agent to fix · View log · Run again |
| Flaky | Yellow, passed on retry | Make it stable · Run again |
| Couldn't run | Yellow, never red (setup problem) | How to fix · Check again |
| Couldn't start | Yellow (no CI minutes) | Open billing · Try again |
| Waiting / Running | Progress | Cancel · View in GitHub |
| Cancelled | Grey | Run again |
| Results only | Grey (CircleCI) | — |

### 16.8 Elsewhere

- The **use case sidebar** has a short Tests block (number of tests, last result, View tests or Write a test) that opens this page.
- **Package versions** use it for Test first and PR checks (§14.4).
- The **repository page** has a "Tests and CI" section.

### 16.9 Edge cases

Not a GitHub admin; another CI tool; a repository left out at install; test command not found; setup PR closed; missing secret; a test already failing on main; flaky test; no CI minutes; run cancelled; user leaves during a run (notice when it ends); connection broken (Reconnect, results stay); setup file removed; tests in a separate repository (Add a test repository); tests not linked to a use case (link them); a new scenario finds a bug; the agent can't write a scenario (no API route or workflow); disconnect (runs stop, results stay, option to remove the file).

### 16.10 Open questions

| ID | Question |
|---|---|
| `CI-01` | Rename the page from "CI/CD" to "Tests", since nothing is deployed? |
| `CI-02` | Should a Viewer be able to run tests, since runs use the customer's CI minutes? |
| `CI-03` | When a new scenario finds a bug, keep it in the PR as a known bug, or wait for the fix? |
| `CI-04` | Show tests that aren't linked to a use case, or only their count? |
| `CI-05` | Should the Code tab be limited to developer roles? (Today visible to everyone.) |
| `CI-06` | Which CI tools after GitHub Actions can start runs (GitLab CI, CircleCI)? |
| `CI-07` | Should a new alternate flow on a use case automatically suggest the scenario for it? |

---

## 17. Review guide and notes

**What it is.** Two aids built into the prototype for reviewing it with the client.

### 17.1 Review guide · Built (9 Dec)

- Pink panel docked on the left, titled "Review guide · 9 Dec".
- One line per user action, written as "As a user, I can …", each with **Show me**, which opens the prototype in that state.
- Tabs: All, Packages, CI/CD, Integration points, Exposed APIs, Schemas.

### 17.2 Notes 7–9 Dec · Built

- Pink "Notes 7–9 Dec" button in the top bar. Tabs: 7 Dec (what changed in that round), 8–9 Dec (what changed each day), Package spec, CI/CD, Vocabulary, Navigation, Diagrams, Open questions.

### 17.3 Navigation · Built (merged 9–10 Dec)

The navigation proposal (FB122–FB123) is merged, and the floating menu replaced its layout (FB124–FB140). See §20.

---

## 18. Known prototype limitations and bugs

These are prototype issues, listed so they are not mistaken for intended behaviour.

| Area | Issue |
|---|---|
| Data | One sample business system; other systems open the same data. State resets on reload. |
| Levels | Levels 1–4 exist only for *Complete Checkout*. |
| Evidence | Code for most use cases is illustrative, Medusa-shaped sample code. |
| History | Mostly sample entries; one entry appears on every use case. |
| Reject hint | Rejecting with the "not a user goal" hint logs "Marked … as a duplicate" on another use case. |
| Chat room | Unread counts are seeded and never increase; only four use cases have sample conversations. |
| Chat room | A discarded proposal can still mark its asks done if another proposal is applied later. |
| Diagrams | Breadcrumb says "Flowchart" while Swim lane is open. |
| Connected layers | The active tab is remembered by use case name, so renamed use cases lose it. |
| Syntroper chat | Answers come from keyword rules and sample data, not a language model. |
| New use case | Closing discards work without asking. |
| URL | New context and New use case don't reopen from a link. |
| Packages | Only stripe, lodash, express, zod and a few others have full version data; the rest are listed as up to date. |
| Contracts | Contract maps and Code levels exist for order.placed, POST /store/carts/:id/complete and a few schemas only. |
| CI/CD | No real GitHub connection: setup, runs, agent fixes and PRs are simulated with timers and "Mark as merged (demo)" buttons. Scenarios and code are sample data; generated code is illustrative. |
| CI/CD | "Ask Syntroper" turns a message into scenarios with simple text rules, not a language model. |
| Navigation | Only *Commerce platform* opens real data; the other rail tiles open the same sample. Workloads and Snapshots are sample pages. The Workloads diagram (FB143) is one hand-made sample, *Data Pipeline*; every workload in the list opens it, the service tiles are AWS-style glyphs rather than the official AWS Architecture Icons, and the Terraform file references are illustrative. |
| Accounts | Sign-in, payment, the GitHub App install and the scan are simulated. State resets on reload. The journey tabs show only one business system per workspace or organization. |


---

## 19. Decisions needed

All open questions in one place, for the client to answer. **High** marks decisions that block development of the chat room, levels, review and permissions.

| ID | Area | Question | Priority | Decision |
|---|---|---|---|---|
| `GX-01` | The Galaxy (Level 0) | Which use case *serves* an integration is guessed from words in the names. What is the real source of this link? |  | |
| `GX-02` | The Galaxy (Level 0) | **Set target** only opens the library. What should setting a target architecture store and compare? |  | |
| `GX-03` | The Galaxy (Level 0) | The docs allow Level 1 for a **focused bounded context** with no use case (the context's own map; 9.24 rule 7). Should the level switch appear in that case, showing only Level 1? |  | |
| `GX-04` | The Galaxy (Level 0) | Search still lists "Levels · Complete Checkout" results and some questions open Level 2 directly. Should these first select the use case, to respect the level rule? |  | |
| `GX-05` | The Galaxy (Level 0) | Switch business system and New business system are placeholders. Are they in the first release? |  | |
| `UC-01` | Use case sidebar | Where do people find and restore rejected use cases? (Proposed: a *Rejected* tab in the Use cases list, with Restore.) | **High** | |
| `UC-02` | Use case sidebar | Should Accept be blocked, or ask for confirmation, while asks are still open in the chat room? | **High** | |
| `UC-03` | Use case sidebar | Should *Changes requested* show what was asked and by whom in the review box? |  | |
| `UC-04` | Use case sidebar | Who can Accept, Reject, Assign and Reopen? Map to the roles in §13.5. | **High** | |
| `UC-05` | Use case sidebar | One persona per use case was agreed for use case specifications (20 Nov), but found use cases still show several. Does the rule apply to found use cases too? Should channel apps also appear in the review box? |  | |
| `UC-06` | Use case sidebar | Should an API open inside the use case sidebar (with Back), and from which element? |  | |
| `UC-07` | Use case sidebar | What counts as a History event (review decisions, assignments, flow edits, syncs, chat asks)? Today most entries are sample data. |  | |
| `UC-08` | Use case sidebar | The rejection text says "the next sync won't suggest it again". Is that a product rule? |  | |
| `CR-01` | Use case chat room | What should an @mention do: notify the person (in app, email, Slack), add them to the room, or both? | **High** | |
| `CR-02` | Use case chat room | Should Syntroper detect asks from normal messages ("Syntroper reads the chat"), and can people mark or unmark a message as an ask after posting? | **High** | |
| `CR-03` | Use case chat room | What should Go ahead do for a **person-proposed** use case — draft a proposal like for found use cases, or notify the proposer to revise? | **High** | |
| `CR-04` | Use case chat room | With several different asks, should Syntroper make one proposal per ask, so each can be applied or discarded on its own? | **High** | |
| `CR-05` | Use case chat room | When an applied change is undone, should its asks reopen? |  | |
| `CR-06` | Use case chat room | Can Syntroper ever apply a change without preview (for example small renames)? Proposed: **no — always preview and apply by a person**. | **High** | |
| `CR-07` | Use case chat room | Who can press Go ahead and Apply (anyone in the room, the assignee, reviewers only)? | **High** | |
| `CR-08` | Use case chat room | Is the Slack mirror ("replies there show up here") in scope? It exists only as a message today. |  | |
| `CR-09` | Use case chat room | Are attachments and voice messages in scope? |  | |
| `SS-01` | Steps summary | Should the summary be written by Syntroper (LLM) rather than a template? |  | |
| `SS-02` | Steps summary | The counts row (steps · decisions · other paths) and "Ask Syntroper to change this" were removed from the card. Confirm both are final. |  | |
| `SS-03` | Steps summary | When there are no APIs or integration points, the sentence drops those parts. Is a "No APIs found" line wanted instead? |  | |
| `DG-01` | Use case diagrams: Sequence, Flowchart, Swim lane | Is Sequence (System level) the right default, and should the last choice be remembered across use cases? |  | |
| `DG-02` | Use case diagrams: Sequence, Flowchart, Swim lane | Should the Swim lane's system lane be named after the business system, and should it open code like the other two? |  | |
| `DG-03` | Use case diagrams: Sequence, Flowchart, Swim lane | Should alternatives that happen before step 1 appear in the sequence diagram? |  | |
| `DG-04` | Use case diagrams: Sequence, Flowchart, Swim lane | Decision labels are generic ("Is it valid?", "Does it work?"). Should Syntroper name each decision from the code? |  | |
| `DG-05` | Use case diagrams: Sequence, Flowchart, Swim lane | The breadcrumb says "Flowchart" while Swim lane is open (bug). Confirm the breadcrumb should name the open diagram. |  | |
| `LV-01` | Implementation levels (Level 1 to Level 4) | For use cases whose levels can't be built, what should show — a "Not available yet" state, or generated levels? | **High** | |
| `LV-02` | Implementation levels (Level 1 to Level 4) | When Level 4 is reached from an evidence link, should Back return to where the user came from (the flowchart) rather than the use case? |  | |
| `LV-03` | Implementation levels (Level 1 to Level 4) | The docs say levels keep following the **last explored** use case after it is deselected (9.24 rule 7). The agreed design hides levels until a use case is selected. Confirm the agreed rule replaces the docs. | **High** | |
| `LV-04` | Implementation levels (Level 1 to Level 4) | On mobile portrait, should levels open as a full-screen sheet with the same one-step Back? |  | |
| `LV-05` | Implementation levels (Level 1 to Level 4) | Should "If a step fails" live only in Level 3 (it moved there from Level 2)? |  | |
| `AI-01` | Syntroper chat (bottom dock) | Today answers come from rules and sample data. Confirm the release uses a language model with the business system as context. | **High** | |
| `AI-02` | Syntroper chat (bottom dock) | Should threads be listed and switchable, kept between sessions, and shared with teammates? |  | |
| `AI-03` | Syntroper chat (bottom dock) | Can the chat propose changes to bounded contexts and APIs, or only to use case flows? |  | |
| `AI-04` | Syntroper chat (bottom dock) | Should questions asked about a use case through `/` always be posted into that use case's chat room? |  | |
| `AI-05` | Syntroper chat (bottom dock) | Attachments and voice: in scope? |  | |
| `NU-01` | New use case | Saving creates only a specification; the use case does not appear on the Galaxy. Should a draft use case show on the Galaxy (for example, dashed, "Proposed")? | **High** | |
| `NU-02` | New use case | Should closing with unsaved work ask "Discard this use case?" |  | |
| `NU-03` | New use case | Arsalan will add fields to the Review step (23 Nov): business rules, frequency, performance / peak load. Confirm the final list and which are required. |  | |
| `NU-04` | New use case | Should Business owner and Channel apps be required? |  | |
| `NU-05` | New use case | Should **Generate with AI** use a language model (today it is a local sentence parser)? |  | |
| `NU-06` | New use case | How is a saved draft edited (new revision of the spec, or reopen the form)? |  | |
| `BC-01` | New bounded context and moving use cases | Decisions per API (call the other context / move / copy the endpoint) and a refactoring plan are designed but hidden (impact-only, 20 Nov). Should they return in the specification? |  | |
| `BC-02` | New bounded context and moving use cases | A planned move never takes effect. What approves it, and what happens after approval? | **High** | |
| `BC-03` | New bounded context and moving use cases | Merge applies immediately but a move only creates a draft. Should merge also go through a specification? |  | |
| `BC-04` | New bounded context and moving use cases | Should code references go down to functions and lines, and include files outside the callers' code (tests, config)? |  | |
| `BC-05` | New bounded context and moving use cases | Agreed 20 Nov: while planning, recolour the existing integration lines red on the Galaxy (never draw new lines to the new context). Not designed yet. Is it part of the first release? |  | |
| `CS-01` | Change specifications | While specifications are on hold, should the home card be hidden? |  | |
| `CS-02` | Change specifications | What is the status workflow after *In review* (Approved → In progress → Done), and who moves it? | **High** | |
| `CS-03` | Change specifications | How does a reviewer approve or request changes? (No control exists yet.) |  | |
| `CS-04` | Change specifications | What creates a new revision — editing the selection, the steps, or answering decisions? |  | |
| `CS-05` | Change specifications | Which fields go to Jira / ClickUp / Notion, and how do they map (summary, description, acceptance criteria, child tickets)? |  | |
| `CS-06` | Change specifications | Arsalan is exploring IDC / RDC chains (independently deployable changes) and the name "Requirements specification" (23 Nov). Confirm the name and whether a change is split into a chain before publishing. |  | |
| `OQ-01` | Open questions (questions Syntroper asks about the code) | Does a saved answer change the model (and the Galaxy) straight away, or at the next sync? | **High** | |
| `OQ-02` | Open questions (questions Syntroper asks about the code) | Can someone other than the assignee answer? |  | |
| `OQ-03` | Open questions (questions Syntroper asks about the code) | How are questions created — only by a sync, or can people ask them too? |  | |
| `OQ-04` | Open questions (questions Syntroper asks about the code) | Can an open question, or a change predicted since the last sync, be assigned (docs 9.26)? Confirm both are in scope. |  | |
| `CM-01` | Supporting capabilities | Is comment visibility always the whole organization? |  | |
| `CM-02` | Supporting capabilities | Edit, delete and reactions — in scope? |  | |
| `CM-03` | Supporting capabilities | ⌘S and ⌘C override browser shortcuts — acceptable? |  | |
| `SY-01` | Supporting capabilities | What changes on screen after a resync (a new sync number, a changes-to-review list)? |  | |
| `SY-02` | Supporting capabilities | What is the failure path? |  | |
| `SY-03` | Supporting capabilities | Add repository, View diff and Request review are placeholders — in scope? |  | |
| `ST-01` | Supporting capabilities | Where should settings open from (the gear was removed; today only from Sync history)? |  | |
| `SR-01` | Supporting capabilities | How are stories created from Codona, and is "workload" the right grouping here? |  | |
| `TH-01` | Supporting capabilities | Should the choice be saved and follow the system setting? |  | |
| `PK-01` | External packages | One PR per codebase, or one PR across all codebases of a version? The prototype opens one. |  | |
| `PK-02` | External packages | When a package runs on one version in code and another in tests, should one update move both by default? |  | |
| `PK-03` | External packages | Should a package with only one version open its version directly instead of expanding? |  | |
| `PK-04` | External packages | Which alerts go to Slack and email by default, and who receives them? |  | |
| `PK-05` | External packages | Is "Why update now" generated by a language model from release notes, and how is it kept accurate? |  | |
| `IP-01` | Integration points and contracts | Agree the five words (integration point, integration, contract, schema, exposed API). Is "Data shape" better than "Schemas"? | **High** | |
| `IP-02` | Integration points and contracts | Is a contract its own object (drafts, imports), or only a property of an integration point? | **High** | |
| `IP-03` | Integration points and contracts | Which sources count as proof of a connection, and how long is traffic kept? |  | |
| `IP-04` | Integration points and contracts | Who can deprecate, retire and import contracts? |  | |
| `IP-05` | Integration points and contracts | Should Compare versions be generated from specs only, or also from the code? |  | |
| `CI-01` | CI/CD and tests | Rename the page from "CI/CD" to "Tests", since nothing is deployed? |  | |
| `CI-02` | CI/CD and tests | Should a Viewer be able to run tests, since runs use the customer's CI minutes? | **High** | |
| `CI-03` | CI/CD and tests | When a new scenario finds a bug, keep it in the PR as a known bug, or wait for the fix? |  | |
| `CI-04` | CI/CD and tests | Show tests that aren't linked to a use case, or only their count? |  | |
| `CI-05` | CI/CD and tests | Should the Code tab be limited to developer roles? (Today visible to everyone.) |  | |
| `CI-06` | CI/CD and tests | Which CI tools after GitHub Actions can start runs (GitLab CI, CircleCI)? | **High** | |
| `CI-07` | CI/CD and tests | Should a new alternate flow on a use case automatically suggest the scenario for it? |  | |
| `NV-01` | Navigation | Should the collapsed toolbar remember its state per person? |  | |
| `NV-02` | Navigation | Docked (B) or floating (A) as the final layout for full-page views like Workloads? |  | **Floating** (Hamza, 13 Dec; FB143) |
| `NV-04` | Navigation | Where does the breadcrumb live: a full-width path bar at the bottom (FB144 A) or a path menu beside the business system card (FB144 B)? Either way it leaves the search field (reverses the FB107 pin). |  | |
| `ES-07` | Accounts | New organization empty state: Guide (floating cards) or Map (node map)? Could the Map become the organization Home later? |  | |
| `NV-03` | Navigation | Is Cloud (Workloads, Snapshots) part of Codona's first release, or Syntroper Infra? |  | |
| `AC-01` | Accounts | Business system, repository and seat limits per plan. | **High** | |
| `AC-02` | Accounts | Final prices and plan copy. |  | |
| `AC-03` | Accounts | Moving a free business system into an organization: automatic, optional (proposed) or not allowed? |  | |
| `AC-04` | Accounts | What does a member on two teams in one organization see in the profile row? |  | |
| `AC-05` | Accounts | Can an Admin change the plan, or only the Super admin? |  | |
| `AC-06` | Accounts | What happens to an organization's business systems when its plan lapses? | **High** | |

---

## 20. Navigation: the rail and the floating menu

**What it is.** The way you move between business systems and around one business system. There is no top bar any more: a thin rail on the far left lists your business systems, and the business system's menu floats on the canvas as cards, like the panels in Google Maps.

**Who uses it.** Everyone.

**Why it exists.** Arsalan's design jam (9 Dec) asked for floating, map-style bars instead of a fixed SaaS sidebar and top bar. The menu belongs to the business system you're in, and switching business systems works like switching Slack workspaces.

### 20.1 The rail · Built (FB122, FB124, FB126, FB141)

- 64px wide, full height, dark (`#06070b`).
- Top to bottom:
  - the Syntroper logo (in the Codona tab), or the **context icon** for your workspace or organization (in the journey tabs, §21)
  - a divider
  - one tile per business system, with initials on a coloured square, a red count badge for open questions, and a tooltip with name, sync state and questions
  - **+ Add business system**
  - a spacer
  - the pink **Review guide** button (prototype only), notifications (the package and contract updates inbox) and the profile avatar
- The active tile has a white bar on its left and an accent ring.
- **FB141 (10 Dec):** the gap between tiles is 12px, up from 6–8px.
- **FB142 (13 Dec):** the profile avatar carries the current workspace or organization as a small badge on its bottom-right corner; the tooltip reads "In ‹organization› · profile and organizations".
- Removed in FB126: the rail search, Notes and Nav proposal buttons.

### 20.2 Profile menu · Built (FB124, FB128)

- Opens beside the rail, anchored to the bottom, 300px wide.
- Contents:
  - your name and email
  - **Organizations**: each organization with its logo and a line under it, and a check on the current one
  - Organization, Apps and My Account (moved here from the workspace menu in FB128)
  - Dark Mode toggle
  - Sign out
- **Rule (10 Dec):** the line under an organization shows the **plan name** if you own or administer it, and your **team name** if you are a member (§21.4).

### 20.3 The floating menu · Built (FB124, FB125 option B, FB127–FB129)

- **The business system card** stays on the canvas at all times. It shows the name, sync date ("Sync: 18 Oct"), the Repositories and Packages links, search, and the single collapse / expand toggle.
- **The menu card**, under it:
  - **Review**: Questions and Change specifications, with counts
  - **Business domain**: Galaxy, Stories, Channel apps, Use cases, Bounded contexts
  - **Integrations**: Contracts (the registry, grouped REST / Events / GraphQL / gRPC with sticky jump tabs), Consumers, Connections
  - **Code**: Repositories, Packages, CI/CD
  - **Cloud**: Workloads, Snapshots
- The menu card hugs its content.
- **Collapsed:** a 52px toolbar of icons, with tooltips and the same count badges. Search opens as a popover beside it.
- The review guide marks what changed with numbered range badges on the menu entries (FB126), not dots.
- **Width:** 340px (FB140; was 380).

### 20.4 Stories from the dock · Built (FB129, FB130)

- The dock has a **Stories** button (an iconsax video reel icon, from Figma) before Comments. It opens a popup of stories right on the Galaxy.
- "View all stories" opens the Stories page: a full-bleed dotted canvas with the list as a floating card.
- The Syntroper AI icon in the dock uses the Figma gradient.

### 20.5 Workloads page · Built (FB130–FB133, FB136, FB143)

- Cloud › **Workloads** opens the Workloads list under the business system card, the workload's architecture diagram on the canvas, and a bottom panel with the title row, Edit Workload, Deploy and the tabs (Overview … Thresholds; Deployments is the built tab).
- **Floating, like the rest of Codona (FB143, 13 Dec, decides `NV-02`):** every card keeps its 20px radius, shadow and 12px gap. The business system card stays at the top of the left column (FB138 had hidden it). There is no docking and no dock or undock animation; Go back returns to the Galaxy without a transition. The directional push between menu and list (§20.6) stays.
- **The diagram is an AWS architecture canvas** (FB143), drawn in the AWS diagram conventions: AWS Cloud, Region (dashed), VPC, Availability Zones (dashed), private and public subnets, and services as tiles in the AWS category colours (compute orange, networking purple, application integration pink, storage green). The sample is *Data Pipeline*: Storefront → API Gateway → `ingest-orders` (Lambda in both AZs) → S3 `orders-raw` and SQS `shipments` → `dispatch-shipments` (Lambda) → NAT gateways → internet gateway → the 3rd-party Logistics API, with CloudWatch.
  - **Canvas:** drag to pan; a mouse wheel or a pinch zooms at the pointer; a two-finger trackpad scroll pans; double-click zooms in. The dock gains zoom out, %, zoom in and fit (25%–400%); the % resets to 100%. Keys: + and − zoom, Shift+1 fits, Esc clears the selection. The view fits the free part of the canvas on open and on resize until you move it.
  - **Hover and select** follow the Galaxy rules (§2.5): the selected resource gets a purple ring, connected resources and their arrows light up with labels (invoke, PutObject, SendMessage, trigger, HTTPS), everything else dims. CloudWatch shows its log and metric links only while it is in focus.
  - **Resource card** (top right): service, where it runs, the Terraform file and line it was found in, facts, and what changed in the latest version (the purple dot on `dispatch-shipments`: timeout 15 s → 60 s in v12).
- Option B (docked) is kept only as a record in `Codona_Workloads_Option_B.html`.

### 20.6 Directional push · Built (FB135, FB137, FB139, FB140)

- Opening a row in the left card slides the new card in from the right (+42px, 225ms) while the old one slips left and fades. **Go back** reverses it (165ms).
- With reduced motion, it becomes an 85ms dissolve. Kill switch: `window.FX_PUSH=false`.
- No push when the view doesn't change, for example:
  - package version rows or tabs
  - menu to menu
  - the same heading at the same depth
- Package accordions animate to their real heights.
- The CI/CD page keeps the menu on the left; only the right page changes.
- **FB137** fixed Go back not animating: an older back-stack listener was swallowing the click.
- **FB134** (a ripple on menu rows) was tried and **reverted**.

### 20.7 Navigation proposal (FB122) · Superseded

- FB122 was a sidebar scoped to the business system, with a Current / Proposed toggle and a pink proposal document.
- It is merged, but the floating menu (§20.3) replaced its layout.
- Its link targets (`data-nvp`) are still the ones the floating menu uses.

### 20.8 Open questions

`NV-01` Should the collapsed toolbar remember its state per person?
`NV-02` ~~Docked (B) or floating (A) as the final layout for full-page views like Workloads?~~ Decided 13 Dec: floating, like the rest of Codona (FB143).
`NV-03` Is Cloud (Workloads, Snapshots) part of Codona's first release, or Syntroper Infra?

---

## 21. Accounts, sign-in and first run

**What it is.** What happens from "You're signed in as john@syntroper.ai" until you're inside your first business system. Covers free users, paid users with and without an organization, and people invited to other organizations (including MSPs).

**Why it exists.** Developers need the account hierarchy, the roles and the first-run flows before building sign-up. The full decision record is in `Syntroper_Account_Hierarchy_and_Journeys.md`, which also appears as the Decisions tab on Vercel.

**Where it is.** The Vercel site has four journey tabs: **Journey · Free**, **Journey · Paid**, **Journey · Invited** and **Which team am I in**. Each one is the real Codona prototype with a journeys layer on top (JR2, 10 Dec).

### 21.1 Hierarchy · Decided (10 Dec)

- One email holds:
  - one **free workspace**, which is just you and holds one business system
  - any number of **organizations you created**, each with its own plan and bill
  - any number of **organizations you were invited to**, where the organization pays and you don't
- Every business system belongs to exactly one workspace or organization.
- The **plan belongs to the organization**, not the person. It is picked and paid when the organization is created, after setup. Nothing is charged before the organization exists.
- Invites go **organization › business system › team**, with a role.

### 21.2 Roles · Temporary

| Level | Roles |
|---|---|
| Organization | **Super admin**: created and paid for it; owns the plan and billing. **Admin**: adds business systems, teams and people, and shares. **Member**: opens only what their teams can see. |
| Team | Team admin · Architect · Contributor · Viewer |

Members get no **+** tile on the rail, and can't share or open Organization settings.

### 21.3 Journeys · Built (JR2)

- **Free:**
  - On the sign-in screen: Continue to Free Workspace, or + Create new Organization.
  - In the workspace you get a tour and the empty state, "Create your first business system".
  - **New business system** follows Figma 04.02–04.05: install the GitHub App, pick repositories and a name, watch the scan, then "is ready".
  - **Run in background** leaves a spinner on the rail tile.
  - **Open Galaxy** gives a rail with that one tile and the real Codona Galaxy.
- **Paid-feature popups:** shown for creating an organization, a second business system in the free workspace, and Share.
- **Upgrade:** means creating an organization, in three steps: name / logo / URL, then plan, then payment. A proposed checkbox moves the free business system into it. You land as Super admin.
- **Paid, organization not created yet:**
  - The sign-in screen shows "Business plan picked · not charged yet", with Set up your organization or Continue to Free Workspace.
  - If you skip, a banner and a "Set up your organization · not paid yet" row in the profile and switcher keep reminding you.
- **Invited / MSP:**
  - The invite email leads to "These organizations are linked to this email".
  - Picking Notion opens straight into the business system shared with your team.
  - There is no + tile; Share and Organization settings say they are for admins.
  - Every client organization pays for itself.

### 21.4 Where you are · Built (JR2)

- **Context icon:** in the journey tabs, the top of the rail shows the free workspace icon or the organization's logo. Its tooltip gives the name and the plan or team. Clicking it opens a switcher with every workspace and organization, plus Create organization (with a Paid badge for free users).
- **Profile popup:** owners and admins see the **plan name** under an organization; members see the **team name**, in teal.
- **Avatar badge (JR3, 13 Dec):** the profile avatar shows the workspace icon or the organization's logo on its bottom-right corner, so you can see where you are without opening anything.
- **JR3 fix:** until 13 Dec the journey tabs never rewrote Codona's rail. Codona declares its state with `const S`, so it is not on `window`, and JR2 read `window.S`. The context icon, the filtered tiles, John's avatar and the plan-or-team rows only appear from JR3. A second bug in the `index.html` shell put the journeys layer about 40 characters too early, inside Codona's last patch; the shell now finds `</body>` after adding `JR_MODE`.
- The **Which team am I in** tab opens with the profile popup open and pink notes explaining this rule.

### 21.5 Open questions

`AC-01` Business system, repository and seat limits per plan.
`AC-02` Final prices and plan copy.
`AC-03` Moving a free business system into an organization: automatic, optional (current proposal) or not allowed?
`AC-04` What does a member on two teams in one organization see in the profile row?
`AC-05` Can an Admin change the plan, or only the Super admin?
`AC-06` What happens to an organization's business systems when its plan lapses?

---

## 22. Prototype files and where the code lives

The Vercel site (`syntroper-prototype.vercel.app`) is built from the GitHub repository `hamza-mhs/syntroper-prototype`. `vercel.json` sends `/` to `index.html`.

| File | What it is |
|---|---|
| `index.html` | **What Vercel serves.** One self-contained file (≈5.3 MB) with tabs: Codona, Website, Journey · Free / Paid / Invited, Which team am I in, Breadcrumbs · A / · B, Empty state · Guide / · Map, Decisions. Each tab's page is stored inside it as a JSON string and loaded into an iframe. |
| `source/` (in the zip) | The pages extracted from `index.html`: `Codona_Prototype_final.html` (with FB145), `fb144_breadcrumb_options.patch.html`, `Syntroper_Org_Empty_States.html`, `Syntroper_Website.html`, `journeys_layer.html` (JR2), `Decisions.html`. `build_index.py` puts them back together into `index.html`. |
| `Codona_Prototype_final.html` | Codona master (FB1–FB145), the same as `source/Codona_Prototype_final.html`. |
| `Codona_Breadcrumbs_Option_A.html` / `_B.html` | The same breadcrumb options as standalone files; the index tabs Breadcrumbs · A / · B are the ones to review. |
| `source/Syntroper_Org_Empty_States.html` | Empty state for a paid owner of a new organization (Square), as the index tabs Empty state · Guide and · Map. |
| `Syntroper_Empty_State_Options.html` | Empty-state options (13 Dec) for free, paid without an organization, a new organization and invited members, with notes and a Decisions tab. Not in `index.html` until options are picked. |
| `Codona_Workloads_Option_A.html` / `_B.html` | The two docking options of 10 Dec, kept as a record. Superseded by FB143 (floating). |
| `index_multifile_backup.html` | The older shell, which loads the separate files instead of inlining them. |
| `Syntroper_Website.html` | The marketing site. |
| `Syntroper_Account_Hierarchy_and_Journeys.md` | Accounts, roles and journeys (§21). |
| `CICD_Flow_Spec.md` | CI/CD and tests (§16). |
| Older references | `Teams_Hierarchy_Prototype.html` and `Teams_Handoff_for_Murtaza.md`, `Galaxy_Layer_Matrix.html`, `Package_Registry_UX_Plan.html`, `Integrations_Registry_Plan.html`, `Syntroper_Use_Case_Map.html`, `Syntroper_Interaction_Rules`, `Codona_Diagram_Colors.html` / `_States.html`, `Codona_Empty_State.html` and `Syntroper_Onboarding.html` (both replaced by the journey tabs). |

**How patches are added.** Each round is a self-contained `<style>` + `<script>` pair appended before the last `</body>` of the Codona file and tagged FBnnn. Later patches wrap earlier functions, for example `railHTML`, `render` and `renderShell`. Global click logic must be registered early, on a window capture listener, or an earlier listener can swallow it (the FB137 lesson).

**Patch log since 0.2:**

| Patch | Date | What |
|---|---|---|
| FB122–FB123 | 9 Dec | Navigation proposal; the sidebar keeps its scroll position |
| FB124 | 9 Dec | Rail plus floating menu; no top bar |
| FB125 (B) | 10 Dec | One toggle; collapsed toolbar (option B chosen) |
| FB126 | 10 Dec | Rail logo; numbered review guide badges; search beside the toolbar |
| FB127 | 10 Dec | Business system card always on the canvas; Contracts registry grouped by kind |
| FB128–FB129 | 10 Dec | Review group (Questions, Change specs); Organization / Apps / My Account in the profile; Stories popup in the dock |
| FB130–FB133 | 10 Dec | Figma AI and Stories icons; Workloads page; docking options A/B; Go back animation |
| FB134 | 10 Dec | Ripple experiment, reverted |
| FB135–FB140 | 10 Dec | Directional push; Go back fix; same-view rule; 340px sidebar; CI/CD keeps the menu |
| FB141 | 10 Dec | 12px gap between business system tiles on the rail |
| JR2 | 10 Dec | Journey tabs on the real Codona rail and profile; context icon; plan-vs-team rule; Decisions tab |
| FB142 | 13 Dec | The profile avatar carries the current organization's logo on its bottom-right corner; the rail is drawn again once the patch loads |
| FB144 v2 (options, tabs only) | 13 Dec | Breadcrumb options as tabs in `index.html` (Breadcrumbs · A and · B), from `source/fb144_breadcrumb_options.patch.html`. The path is the route you took, read from Codona's state: business system › each list or item you opened (Use cases › Complete Checkout) › Level N · name › the view. Picking another item from the same list replaces it. Level and view steps switch between siblings (Level 1–4; Solution, Security, Network, Saga; Steps, Sequence, Schema, Code). … lists only the folded steps, numbered in order, and says which step comes next. A: a 30px bar at the bottom in 13px type. B: chips beside the business system card. Both: no clipping on the left column, rail and canvas #060B15, the path leaves the search field. |
| FB144 merged · FB146 | 13 Dec | The bottom path bar (option A) is now part of Codona, so the Codona tab, the Flat version and the journeys all have it (it hides on the journeys' sign-in, setup and empty-workspace screens). The path menu (B) stays as the tab Breadcrumbs · B. FB146: the use case's sticky bar only appears once the chat room card has scrolled out of view, as an overlay (FB101's rules had landed inside the embedded Teams page and never reached Codona). The Light flat tab is renamed Flat version. |
| Light flat · search bar | 13 Dec | In Codona · Light flat, search bars are #F4F4F4 (other inputs stay #E9E9E9). Set in `source/build_flat_light.py`. |
| FB144 v3 · FB145 fix · Map v2 | 13 Dec | Breadcrumb steps are separated by slashes (chevrons are kept for dropdowns). The organization icon at the top of the rail no longer shows its tooltip text all the time. Empty state · Map: cards with a header and rows, smooth curved connectors with a dot at each end, and the level-diagram interaction (hover = dashed purple outline and lit wires; click = purple ring, neighbours stay, the rest fades; a wire can be selected too; Esc clears). |
| FB145 | 13 Dec | Organization view in the floating layout: Profile › Organization, and the organization icon now at the top of the rail, open Teams with Go back and Teams · Users · Billing · Activity in the floating menu card; the Teams page's own sidebar and header are gone; the teams map fills a dotted #060B15 canvas (drag to pan, pinch or ⌘/Ctrl+wheel to zoom, zoom buttons in a floating dock); the page title row floats as a card |
| FB143 | 13 Dec | Workloads floats like the rest of Codona (no docking, no dock/undock animation, business system card stays); the Figma image is replaced by an AWS architecture canvas with pan, zoom, fit, hover, select and a resource card |
| JR3 | 13 Dec | Journey rail fix (`S` and `ACT` are read directly, not from `window`); the `index.html` shell now finds `</body>` after adding `JR_MODE`, so the journeys layer no longer lands inside Codona's last patch; workspace icon or organization logo on the avatar; the two pink notes in Which team am I in no longer overlap |

---

## Appendix A · Decision log (already agreed)

| Date | Decision |
|---|---|
| 20 Nov | New bounded context shows impact only, with no resolution actions; impacted lines are recoloured red, never new lines. Teams use an org chart only. Use case specifications: one persona, user or system steps, action or decision, no APIs. Swim lane is the third diagram. Chat room: "Open asks" became **Proposed actions** with **Go ahead**; connected layers as sticky tabs with search. Every view and selection is in the URL. |
| 23 Nov | Only Teams goes to development for now; New use case, New bounded context and Change specifications are design-only. New bounded context is API-first. New use case: Reviewer → Business owner, no context field, Channel apps (multi), Designer and Prompt modes. Change specifications on hold (candidate name "Requirements specification"). |
| 25 Nov | The chat room composer uses the Syntroper chat composer; the "Change request" chip is removed — *Propose changes* marks the message as an ask. |
| 26 Nov | Levels need a selected use case; the level switch is hidden until then. Level panels open on the right with one-step Back; the use cases list stays on the left. Explore implementation and Show evidence sit under the chat room card. |
| 4 Dec | Package dependency management and an integrations registry designed: Updates inbox in the top bar, filter in the title row, alert settings, package detail with impact bands, test plan, one PR; API contract, Try it, spec vs code, events with how-we-know evidence, change impact, import. |
| 7 Dec | Call with Arsalan: a package is not an integration, so packages sit beside repositories on the business system card; packages are managed **per version**. "Search business system" with the breadcrumb inside the search bar. APIs layer becomes **Exposed APIs**; events are integration points; an integration has two ends, a contract, a version and an owner. Agree the vocabulary before more integration UX. |
| 8 Dec | Schemas back under Exposed APIs. The Integrations Registry merges into the Integration points layer. Contracts get levels (Galaxy, Contract map, Code). Packages: list on the left, version on the right, one "Update to X" action, Test first only when use cases run the version, "Breaking" only when a change reaches a use case. Compare versions shows added, changed, removed, what is wrong and who is affected. No animated dotted lines. |
| 10 Dec | **Navigation:** no top bar; a rail of business systems plus a floating menu with one collapse toggle (option B); the business system card always stays on the canvas. Workloads docking: B chosen, A kept as a draft. A directional push between menu and list. **Accounts:** the plan is per organization and paid at creation; the free workspace has 1 business system and only you; invited people and MSPs never pay; invites go org › business system › team. The profile shows the plan for owners and admins and the team for members. A context icon sits at the top of the rail. Free users see a paid-feature popup for organizations, a 2nd business system and sharing. 12px gap between rail tiles. |
| 13 Dec | **Organization view** uses the floating layout: one floating menu (Teams, Users, Billing, Activity), the teams map on the dotted canvas; the rail's top icon is the organization and opens it. **Breadcrumbs** become the route you took (options A and B in tabs). **Empty state for a new paid organization:** set up name, logo and URL in onboarding (teams later), then two cards: create your first business system (Connect GitHub, Select repositories, Connect your cloud · optional, Sync; leaving keeps progress and the button says Resume) and finish setting up the organization (collapsible). Two variations in tabs: Guide (floating cards) and Map (nodes like Teams). |
| 13 Dec | **Workloads floats** like the rest of Codona; docking (option B) and its animation are dropped (`NV-02`). The Workloads diagram becomes a real AWS architecture canvas with pan and zoom. |
| 13 Dec | The profile avatar shows where you are: the workspace icon or the organization's logo on its bottom-right corner, in every tab. Empty-state options for free, paid, new organization and invited users are in `Syntroper_Empty_State_Options.html`, waiting for a pick. |
| 9 Dec | CI/CD rebuilt around use cases: connect, set up per repository, tests grouped by bounded context, run all, repositories card. Tests are shown as test file → scenarios → steps and checks, with the real code; results per scenario only. Adding tests: Syntroper proposes missing scenarios, the user picks or asks Syntroper, the agent writes them in one batch and one PR. Review guide written as one-line user actions. |

## Appendix B · Sources

- Prototype: `index.html` on Vercel (Codona with FB1–FB141 plus the JR2 journeys layer). The Codona master is `Codona_Prototype_final.html` in the `syntroper-prototype` repository; see §22.
- `Syntroper_Account_Hierarchy_and_Journeys.md` (accounts, roles, journeys).
- `CICD_Flow_Spec.md` (CI/CD flow, use cases, edge cases) and the in-prototype **Notes 7–9 Dec** (package spec, vocabulary, navigation, open questions).
- Internal use-case docs: `snt-internal-docs`, journey 9 (Codona), use cases 9.1–9.29, pages updated 5–20 Nov 2026. Referenced: 9.18 (levels led by the use case), 9.24 (bounded context focus), 9.26 (assigning questions).
- Use-case map: `Syntroper_Use_Case_Map.html` (174 documented use cases).
