# Syntroper · Accounts, hierarchy and sign-in journeys

Version JR2 · 10 Dec 2026 · Owner: Hamza

> **JR2 (same day):** Hamza rejected the rebuilt sidebar in JR1. The journey tabs now run on the real Codona prototype: the rail, business system tiles, profile button, profile popup and business system sidebar card are Codona's own. The journeys layer only adds the sign-in screens, org setup, the empty state, the New business system modal, the tours, and the context icon at the top of the rail.
Prototype: `Syntroper_Prototypes_All.html` › tabs **Journey · Free**, **Journey · Paid**, **Journey · Invited**, **Which team am I in**, **Decisions**

Status: decisions marked **Decided** are agreed in review. Items marked **Proposal** are what the prototype does today and still need a yes or no. Numbers marked **Open** are placeholders.

---

## 1. What changed in this round

| # | Change | Where |
|---|---|---|
| 1 | **Top bar removed.** No 52px bar, no S logo, no org name strip. The left rail runs the full height of the screen. | All journey tabs |
| 2 | **Context icon at the top of the rail.** It shows where you are: the free workspace icon or the organization logo. Click it to switch. Hover shows the name and the plan or team. | Rail |
| 3 | **Full journeys from "You're signed in as john@syntroper.ai"** for a free user, a paid user (with and without creating the org), and an invited user. | Journey tabs |
| 4 | **Guided tour tooltips** on first arrival in a workspace, an organization, an invited organization, and the first opened business system. Replay from the pink prototype bar. | All journey tabs |
| 5 | **Create business system** built from Figma *Codona Desktop Dark › 04 Business systems* (04.01 empty state, 04.02 connect GitHub, 04.03 select repositories, 04.04 scanning, 04.05 ready). | Journey tabs |
| 6 | **After creation the rail shows one tile** (Commerce platform). Opening it shows the real Codona business system: its sidebar card, menu and Galaxy. Other demo business systems are hidden. | Journey tabs |
| 7 | **Paid-feature popup** when a free user tries to create an organization, add a second business system, or share. | Journey · Free |
| 8 | **Team in the profile menu.** Owners and admins see the plan name under the org. Members see their team name (teal). | Which team am I in, all tabs |
| 9 | **More spacing between business system avatars** on the Codona rail (gap 6–8px → 12px). Tagged FB141. | Codona tab |
| 10 | Old **Onboarding** and **Empty state · Paid / Free** tabs retired. They were built on the top bar, which is gone. | Shell |

---

## 2. Hierarchy

```
Email (one person, one login)
├── Free workspace            exactly 1, always there, only you
│   └── Business system       max 1
├── Organizations you own     0..n, each pays for its own plan
│   ├── Business systems      per plan (Open)
│   └── Teams
│       └── Members (with a team role)
└── Organizations you're in   0..n, invited; the org pays, you don't
    └── Only the business systems shared with your team(s)
```

**Decided**

- One email can hold one free workspace, any number of organizations it created, and any number of organizations it was invited to.
- Every business system belongs to exactly one place: the free workspace or one organization.
- A plan belongs to an organization, not to a person. Each org you create has its own plan and its own bill.
- People who are invited never pay. That includes MSPs and consultants working in several client orgs.
- Invites go **organization › business system › team**, with a role on that team.

**Proposal**

- A free business system can be moved into an organization when the org is created (checkbox on setup step 1). If it isn't moved, it stays in the free workspace.

---

## 3. Roles and authority

The role model is temporary and matches the Teams prototype.

### Organization roles

| Role | Who | Can do |
|---|---|---|
| **Super admin** | Whoever created and paid for the org | Everything: plan and billing, delete org, all admin rights |
| **Admin** | Promoted by a Super admin | Add business systems, create teams, invite people, share business systems with teams |
| **Member** | Everyone invited | Opens only what their teams can see. Cannot add business systems, cannot invite |

### Team roles (on a team, inside an org)

| Role | Can do |
|---|---|
| **Team admin** | Manage the team's members |
| **Architect** | Review and approve changes to specs, use cases and contracts |
| **Contributor** | Edit and propose changes |
| **Viewer** | Read only |

### What the UI shows

| You are | Profile menu row under the org name | Context icon tooltip | `+` tile on the rail |
|---|---|---|---|
| In your free workspace | Free plan | John's workspace · Free plan | Yes (only until you have 1) |
| Super admin | `<Plan> plan` (e.g. Business plan) | Org · Business plan | Yes |
| Admin | `<Plan> plan` | Org · Business plan | Yes |
| Member | **Team name** (e.g. Payments team), in teal | Org · Payments team | No |

If a member is on two teams in the same org, the row shows the first team and "+1". **Proposal**, not built.

---

## 4. Limits

| | Free workspace | Organization you own | Organization you're invited to |
|---|---|---|---|
| How many | 1 per email | No limit; each one is a separate paid plan | No limit |
| Business systems | **1** | Per plan, **Open** (prototype doesn't cap) | Only those shared with your team |
| Repositories per business system | **Open** | **Open** | n/a |
| People | Only you | Invite by plan, **Open** | n/a |
| Teams | None | Yes | You're on one or more |
| Who pays | Nobody | The org (its Super admin) | The org |

Plans shown in the prototype: Founding Live Context $249/mo, Business $89/mo, Enterprise (talk to us). Prices and copy are placeholders.

---

## 5. Journeys

All journeys start on **"You're signed in as john@syntroper.ai"** (Figma Existing Orgs, 9002:107853 and 8991:140115).

### 5.1 New user, free, no org (tab: Journey · Free)

1. Signed-in screen: "This email has no pending invitations from any organization." Buttons: **Continue to Free Workspace** (primary), **+ Create new Organization**, OR, **Sign in with another email**.
2. **Continue to Free Workspace** → full-height rail with the workspace icon at the top, the dashed `+` tile, the bell and the profile. Canvas: 04.01 "Create your first business system".
3. Tour (4 steps): context icon, the Create button, the `+` tile, the profile.
4. **Create business system** → 04.02 Install the Syntroper GitHub App → 04.03 pick repos (3 suggested), name "Commerce platform" → **Import 3 repositories** → 04.04 scanning timeline → 04.05 "Commerce platform is ready".
   - **Run in background** closes the modal. The rail tile shows a spinner. When it's done there's a toast and the tile turns ready.
5. **Open Galaxy** → the rail now has one tile, Commerce platform, and the canvas is the real Codona business system (sidebar card, menu, Galaxy). Tour (3 steps).
6. **Paid walls** open the paid-feature popup:
   - **+ Create new Organization** (signed-in screen, context switcher or profile) → "Organizations are a paid feature".
   - `+` when the workspace already has 1 business system → "Your free workspace holds one business system".
   - **Share** on the business system card → "Sharing needs an organization".
   - Popup buttons: **Not now** / **See plans** or **Create organization** → the org setup.

### 5.2 Upgrade (free → organization)

Upgrading means **creating an organization**. The free workspace is never converted and stays free.

1. Setup step 1, **Organization**: logo, name, URL. **Proposal:** a checkbox to move the free business system into the new org.
2. Step 2, **Plan**: choose a plan. The plan belongs to the org.
3. Step 3, **Payment**: pay and create. Enterprise creates the org and flags it for sales.
4. You land in the new org as **Super admin**. The context icon shows its logo, and the profile shows "Business plan". Tour (3 steps).
5. The free workspace is still in the switcher.

### 5.3 Paid user who has not created an org (tab: Journey · Paid, then Continue to Free Workspace)

This is a person who picked a plan on syntroper.ai/pricing and then signed up.

1. Signed-in screen shows a note: "**Business plan** picked on syntroper.ai/pricing · not charged yet". Primary action is **Set up your organization**; secondary is **Continue to Free Workspace**.
2. If they skip, they get the free workspace with a banner: "Your Business plan is waiting for an organization · You skipped setup. Nothing is charged until you create it." It has a **Set up organization** button.
3. The profile and the context switcher show a dashed row: "Set up your organization · Business plan · not paid yet".
4. Until the org exists, they are a free user with the same limits and popups. The only difference is that their plan is pre-selected in setup.

**Decided:** nothing is charged before the organization exists.

### 5.4 Paid user who created an org (tab: Journey · Paid, then Set up your organization)

1. Setup opens with their plan pre-selected and the note "You picked Business on syntroper.ai".
2. Pay → they land in Acme as Super admin, on the empty state, with a tour.
3. They create Commerce platform the same way as in 5.1.
4. **Skip to ready** on the pink bar jumps straight to a scanned business system.

### 5.5 Invited to one or more orgs, including MSPs (tab: Journey · Invited)

1. Invite email (Figma Join Organization 8911:165051): "Sarah invited you to join Notion's Organization", naming the team and role and "This invite expires in 48 hours" → **Accept Invite**.
2. Signed-in screen: "These organizations are linked to this email. Select one to continue." It lists Notion (Payments team) and Square (Platform team), plus **John's workspace · Free plan**. Below: **+ Create new Organization** and "Looking for a different org? Sign in with another email".
3. Picking Notion opens the business system shared with the Payments team straight away. The rail shows the Notion logo at the top and only that tile, with **no** `+` because members can't add business systems. Tour (3 steps): which org, what your team can open, all your orgs.
4. Share or Organization settings say that only admins can do this.
5. An invited person can still create their own org. That's their own paid plan and doesn't affect Notion or Square.

**MSPs:** an MSP is just one email invited to many client orgs, often with a different team and role in each. They don't pay; every client org pays for its own plan. Use the context icon or the profile to move between clients. Each row shows the team in that client.

### 5.6 Which team am I in (tab: Which team am I in)

The tab opens John in Notion with the profile menu open and pink notes:

- Syntroper's Org → "Business plan" (he owns it).
- Notion → "Payments team" (member). Square → "Platform team".
- When the menu is closed, a note points at the context icon at the top of the rail.

---

## 6. Rail and navigation rules

- No top bar anywhere.
- The rail is Codona's own (`railMine`). Rail from top to bottom: **context icon** (in place of the Syntroper logo), a divider, **business system tiles**, **`+`** (admins and the workspace owner only), a spacer, **bell**, **profile**.
- The active business system has a white indicator on the left and an accent ring, as in the Codona rail.
- A scanning business system shows a spinner ring on its tile. Clicking the tile reopens the progress modal.
- Tile spacing is **12px**, the same in the journeys and the Codona tab (FB141).
- **Where you are, on your avatar (JR3, 13 Dec):** the profile avatar at the bottom of the rail carries a small badge on its bottom-right corner: the workspace icon in the free workspace, or the organization's logo in an organization. Its tooltip reads "In ‹place› · profile and organizations". The Codona tab does the same with its current organization (FB142).
- Context switcher (from the icon) lists the free workspace and every org, each with its plan or team, plus **Create organization** (with a Paid badge for free users).
- The profile button and popup are Codona's own (`meMenu`, opening above the profile at the bottom of the rail): who, Organizations list, Organization / Apps / My Account, Dark Mode, Sign out. Only the organization rows are swapped for the journey's workspace and orgs (plan or team). In the free workspace, "Organization" reads "Create organization · Paid".
- Codona's pink review-guide button is hidden in the journey tabs.

---

## 7. Earlier decisions this builds on

- Arcus and Codona as separate products are retired on the website: there is one product, "Syntroper" (3 Dec).
- Onboarding paths: free / org / invited, with the plan per org (10 Dec, the old Onboarding tab now replaced).
- Teams prototype role model: Maintainer/Architect/Contributor/Viewer and Owner/Admin/Member, a temporary model. Here it's named Super admin/Admin/Member and Team admin/Architect/Contributor/Viewer.
- Only Teams goes to development for now; business systems are API-first (23 Nov).

---

## 8. Open questions

1. Business system, repository and seat limits per plan.
2. Final pricing and plan copy (the prototype numbers are placeholders).
3. Moving a free business system into an org: automatic, optional (the current proposal) or not allowed?
4. Can a free workspace owner share **read-only** with one person, or is all sharing org-only?
5. Onboarding questionnaire (role, team size) before or after the first business system?
6. A member on several teams in one org: what does the profile row show?
7. Can an Admin change the plan, or only the Super admin?
8. What happens to an org's business systems when its plan lapses: read-only, or moved?

---

## 9. Files

| File | What |
|---|---|
| `Syntroper_Prototypes_All.html` | The shell. Tabs: Codona (with FB141), Website, Journey · Free, Journey · Paid, Journey · Invited, Which team am I in, Decisions |
| `Syntroper_Account_Hierarchy_and_Journeys.md` | This document (also shown in the Decisions tab) |

Figma references: Existing Orgs 9002:107853 (free) and 8991:140115 (invited); Join Organization 8911:165051; 04 Business systems 24707:55715; 05.01 Commerce platform Galaxy 11259:81643.
