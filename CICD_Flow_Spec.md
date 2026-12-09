# CI/CD page: end-to-end flow

Version 1 · 9 Dec 2026 · Syntroper prototype (Codona_Prototype_final.html)

This replaces the earlier CI/CD page design. It starts from the questions Hamza asked (what CI/CD is, where tests run, who writes them, what they look like, whether repositories belong on the page) and strips the page down to the jobs a user actually comes to do.

---

## 1. What this page is for, in one sentence

**Let Syntroper run your tests in your own CI, and show which use cases are tested and whether they work.**

Everything on the page should serve that sentence. Anything that doesn't is removed.

### Plain-language background

- **A test** is a short script that acts like a user and checks the result ("add a shirt, pay, expect an order of €25.00").
- **CI (Continuous Integration)** is the customer's robot that runs those tests on every change, for example GitHub Actions. It gives a green tick or a red cross.
- **CD (Continuous Delivery/Deployment)** ships a change after the tick. **Syntroper doesn't do CD.** Deployment is out of scope.
- **Syntroper doesn't run tests on its own servers.** It asks the customer's CI to run them and reads back the results.
- **Tests are found, not uploaded.** Syntroper reads test files in the repositories on every sync and links each test to the use case it checks.

---

## 2. Where I agree and where I disagree

| Topic | My position | Why |
|---|---|---|
| Strip the page to use cases and actions | **Agree** | The old page mixed workflows, files, counts and runs. Users ask four things: is it connected, what is tested, did it pass, what do I do next. |
| Organise tests by repository | **Disagree.** Organise by **use case** | People think "is Checkout tested?", not "what is in medusajs/medusa". Repositories stay only to explain setup. |
| Keep repositories on the page | **Agree, but demoted** | CI is set up per repository (its own file, CI tool and secrets), so the user must see which repository is blocking. Once everything is ready, the section shrinks to one line. |
| Tests in separate repositories | **Agree it must be covered** | Some teams keep end-to-end tests in their own repository. Add a test repository and link it to the business system. Each test then shows where it lives. |
| Write tests inside Syntroper | **Partly disagree** | The user describes *what to check* in plain words, the agent writes the code, and a person approves a pull request. **There's no code editor in Syntroper.** Developers edit code in their own tools and GitHub. |
| View tests inside Syntroper | **Agree** | Show each test as plain steps ("Shopper adds 1 shirt → pays → expect an order of €25.00"), with the code one click away, read-only. |
| Name "CI/CD" | **Suggest renaming to "Tests"** | There's no deployment here, and non-technical users understand "Tests". The prototype keeps "CI/CD" until Arsalan agrees. |
| Show unit-test counts (1,284 unit tests…) | **Disagree** | That's noise for the target user. Show only tests linked to a use case. Counts stay in the repository row. |
| Package-update test runs | **Keep them where they start** | Test first starts from the package. Its run also appears in Recent runs here, so this page is the single history. |

---

## 3. Who uses the page (roles)

Uses the temporary role model: Maintainer / Architect / Contributor / Viewer.

| Action | Viewer | Contributor | Architect | Maintainer |
|---|---|---|---|---|
| See connection, tests, results, runs | ✓ | ✓ | ✓ | ✓ |
| View a test (plain steps and code) | ✓ | ✓ | ✓ | ✓ |
| Run tests | – | ✓ | ✓ | ✓ |
| Ask the agent to write or fix a test | – | ✓ | ✓ | ✓ |
| Link or unlink a test to a use case | – | – | ✓ | ✓ |
| Connect, set up, add a test repository, disconnect | – | – | – | ✓ |

Someone without the right role sees the button disabled with "Ask a Maintainer". The GitHub side has its own permissions too (see edge case E2).

---

## 4. All user actions (use cases)

Grouped by the job the user is doing. Each one has an ID used in the flows and edge cases below.

### A. Connect
- **A1** Understand what connecting does, before connecting.
- **A2** Connect GitHub and choose which repositories Syntroper may use.
- **A3** Ask a GitHub admin to approve, when the user isn't an admin.
- **A4** Say "we use another CI tool" (CircleCI, GitLab CI, Jenkins, Buildkite) and get results-only mode.

### B. Set up
- **B1** See, per repository, what Syntroper found: CI tool, how tests run, which services they need.
- **B2** Preview the one file Syntroper adds (`syntroper-tests.yml`).
- **B3** Open the setup pull request, one per repository, or all at once.
- **B4** Track the setup pull request: waiting for review, merged, closed.
- **B5** Tell Syntroper the test command when it can't work it out.
- **B6** Skip a repository.
- **B7** See the first check run and its outcome (ready / missing secret / already failing on main).
- **B8** Add a separate test repository and say which business system it tests.

### C. See what is tested
- **C1** See how many use cases have a test.
- **C2** Filter tests: All · No test · Failing · Flaky · Can't run.
- **C3** Search use cases.
- **C4** See where each test lives (repository and file) and where it runs (CI tool).
- **C5** See tests that aren't linked to any use case, and link them.

### D. View a test
- **D1** Open a use case and read its tests as plain steps.
- **D2** See the code, read-only, with "Open in GitHub".
- **D3** See the last results for this use case.

### E. Write a test
- **E1** Start "Write a test" for a use case with no test.
- **E2** Review and edit *what to check*, prefilled from the use case steps. Add or remove checks in plain words.
- **E3** Watch the agent write and run the test.
- **E4** Review the result: the test passed, the test found a difference, or it couldn't run.
- **E5** When it found a difference: decide whether it's a bug in the app or the test should change.
- **E6** Open the pull request, then see it move to "Has test" once merged.
- **E7** Change what an existing test checks; it goes through the same steps.

### F. Run tests
- **F1** Run the tests of one use case.
- **F2** Run all failing tests again.
- **F3** Cancel a run.
- **F4** Leave the page while a run continues, and get a notice when it ends.

### G. Understand the outcome and act on it
- **G1** Passed.
- **G2** Failed: a plain reason, which step failed, the log, Ask the agent to fix, Run again.
- **G3** Couldn't run: a setup problem such as a missing secret, never shown as a code problem.
- **G4** Flaky: failed, then passed on retry.
- **G5** Already failing on main: not caused by your change.
- **G6** Couldn't start: GitHub Actions minutes used up, runner queue, GitHub down.
- **G7** Ask the agent to fix a failing test, then review its pull request.
- **G8** Open a past run: what ran, who started it, branch, duration, result per use case.

### H. Look after the connection
- **H1** See that everything is healthy at a glance.
- **H2** Reconnect when the GitHub connection breaks.
- **H3** Re-add `syntroper-tests.yml` when someone removes it.
- **H4** Add the missing secret, then check again.
- **H5** Disconnect, knowing what happens to results and files.

---

## 5. The page, state by state

The page is one column. It shows only what the current state needs.

### State 0 · Not connected
```
CI/CD
Let Syntroper run your tests in GitHub Actions and show which use cases are tested.

  1  Connect GitHub and pick repositories
  2  Approve one small setup pull request per repository
  3  Syntroper runs a first check to make sure it works

  [ Connect GitHub ]        We use another CI tool →

  You can already see which use cases have tests (39 of 44). Running them needs a connection.
```
- Nothing else shows. No tables before the connection.
- "We use another CI tool" opens a choice (CircleCI, GitLab CI, Jenkins, Buildkite). Result: **Results only**. Syntroper reads their checks on pull requests but can't start tests. [Use results only] [Tell me when it's supported].

### State 1 · Connecting (GitHub install dialog)
- Pick repositories. The ones Syntroper already syncs for this business system are preselected.
- Say what Syntroper gets: read code, start and read workflow runs, open pull requests. It never pushes to main.
- **If the user isn't a GitHub admin** (edge E2): "Only an admin of medusajs can approve this." [Ask an admin] leads to State 1b.

### State 1b · Waiting for a GitHub admin
"Waiting for Sam K. (GitHub admin) to approve. Requested 2 min ago." [Send a reminder] [Cancel request].

### State 2 · Setup (connected, not every repository is ready)
A **Finish setup** block sits on top, with one row per repository:

| Repository | What Syntroper found | Status | Action |
|---|---|---|---|
| medusajs/medusa | GitHub Actions · `yarn test:integration:http` · needs Postgres, Redis | Ready to add | See the file · Open setup pull request |
| medusajs/nextjs-starter-medusa | GitHub Actions · `npx playwright test` | Ready to add | See the file · Open setup pull request |
| acme/shipping-rates | CircleCI | Results only | Learn more |

Status moves through: **Ready to add → Waiting for review (PR #2479) → Checking (first run) → Ready**.

- [Set up all] opens one pull request per repository in one click.
- The tests list is already visible below, because it comes from the code. Run buttons say "Finish setup to run".

### State 3 · Ready (the everyday view)
```
CI/CD                                                  ⋯ (Add a test repository · Disconnect)
GitHub Actions · 2 repositories run tests · 1 results only

 39 of 44 use cases have a test     1 failing     Last run: passed 18 min ago

Needs attention (only when there is something)
  • 2 Payments tests can't run: STRIPE_WEBHOOK_SECRET isn't set in medusajs/medusa   [How to add] [Check again]
  • Cancel Order already fails on main                                                [Open]
  • 5 use cases have no test                                                          [Show them]
  • 3 tests aren't linked to a use case                                               [Link them]

Tests        All 44 · No test 5 · Failing 1 · Flaky 1 · Can't run 2        [search]
  Cart
    Complete Checkout      2 tests   ● Passed · 18 min ago                 [Run]
    Apply Promotion Code   No test                                         [Write a test]
  Orders
    Cancel Order           2 tests   ● Failed · 18 min ago                 [Open]
  …

Recent runs
  stripe 15.12.0 → 17.0.0 · Package update · 33 of 34 passed · today 14:02
  …

Repositories   2 ready · 1 results only                                    [Show]
```
- Clicking a use case row opens the **test panel** (right side).
- **Needs attention** disappears when it's empty. It's the only place warnings live.
- Each row has **one** main action.

### Test panel: a use case that has tests (D1–D3, F1, G1–G7)
- Header: use case name, bounded context, status chip.
- **Tests (2)**, one card per test:
  - Name ("End-to-end · Complete Checkout").
  - Where it lives: `medusajs/medusa · integration-tests/http/__tests__/cart/checkout.spec.ts` · runs in GitHub Actions.
  - **What it checks**, as plain numbered steps that end in "Expect …".
  - [See the code] shows the read-only code. [Open in GitHub].
- **Last result**, one of the outcomes in section 6, with its actions.
- **Recent runs** of this use case (3).
- Actions: **Run tests** (primary) · Change what it checks.

### Test panel: a use case with no test (E1–E6)
1. **What to check.** A checklist prefilled from the use case steps, for example:
   - ☑ Shopper adds a valid code → the cart total drops by the discount
   - ☑ Shopper adds an expired code → error "Code expired", total unchanged
   - ☑ Shopper adds the same code twice → applied once
   - [+ Add a check in your own words]

   [Write the test] · Cancel
2. **Writing.** Progress through: read the use case → find its code path → write the test → run it on branch `syntroper/test-apply-promo`.
3. **Result of the first run:**
   - **Passed**: shows the plain steps and the code. [Open pull request] · Change what it checks.
   - **Found a difference**: "Releasing the same reservation twice returns 500. Your use case says it should return 404." Is it a bug? [It's a bug: create a task and keep the test] · [The test is wrong: change it].
   - **Couldn't run**: the setup problem and how to fix it.
4. **In review**: "PR #2490 · waiting for review" [Review in GitHub]. Once merged, the use case shows **Has test**.

### Run panel (G8)
What ran, started by (person / package update / contract change / setup check), branch, duration, result per use case, [View in GitHub].

---

## 6. Outcomes: what each result says and what you can do

| Outcome | Shown as | Plain message (example) | Actions |
|---|---|---|---|
| Passed | Green | Passed on main · 18 min ago | Run again |
| Failed | Red | Step 3 of 4: expected a refund of €49.00, got €0.00 | Ask the agent to fix · View log · Run again |
| Couldn't run | Yellow, never red | STRIPE_WEBHOOK_SECRET isn't set in medusajs/medusa | How to add · Check again |
| Flaky | Yellow | Failed once on a timeout, passed on retry | Run again · Ask the agent to make it stable |
| Already failing on main | Grey with a note | This failed before your change too | Ask the agent to fix · Open |
| Results only | Grey | Runs in CircleCI. Syntroper shows the result but can't start it | – |
| Couldn't start | Yellow | GitHub Actions minutes are used up for this month | Open GitHub billing · Try again |
| Waiting | Neutral | Waiting for a GitHub runner… | Cancel |
| Running | Progress bar | Running in GitHub Actions · about 1 min left | Cancel |
| Cancelled | Grey | Cancelled by Hamza M. | Run again |

**Rule:** a setup problem is never shown as a failed test. Red means the app or the test is wrong. Yellow means something stopped the test from running properly.

---

## 7. End-to-end happy path (12 steps)

1. Maintainer opens **Repositories → CI/CD**. The page explains the three steps.
2. **Connect GitHub**, then pick 3 repositories and install.
3. Setup lists the 3 repositories. Two are GitHub Actions; acme/shipping-rates is CircleCI, results only.
4. **See the file** shows `syntroper-tests.yml`, which only runs when Syntroper starts it.
5. **Set up all** opens PR #2479 and PR #2480.
6. A developer merges them in GitHub.
7. Syntroper runs a first check in each repository.
8. Result: ready. It also raises two notes: a missing secret blocks 2 Payments tests, and Cancel Order already fails on main.
9. The user adds the secret in GitHub, then clicks **Check again**. The note goes away.
10. The user filters **No test**, opens Apply Promotion Code, reviews the 3 prefilled checks and clicks **Write the test**.
11. The test passes on a branch. **Open pull request** creates PR #2490; once it's merged, the use case shows **Has test**.
12. The user opens Cancel Order (failing) and clicks **Ask the agent to fix**. It opens PR #2491; after the merge, Run tests passes.

---

## 8. Edge cases and edge flows

| # | Edge case | What the user sees | Way out |
|---|---|---|---|
| E1 | Customer doesn't use GitHub Actions | "Results only" for that repository | Use results only · Tell me when supported |
| E2 | User isn't a GitHub admin | "Only an admin of medusajs can approve" | Ask an admin, then wait (State 1b) |
| E3 | Some repositories left out at install | They show "No access" in Repositories | Give access (opens the GitHub install settings) |
| E4 | Syntroper can't work out how to run tests | "We couldn't find how tests run here" | Type the test command · Skip |
| E5 | Repository has no tests | "No tests found in this repository" | Skip · Write tests for its use cases |
| E6 | Setup PR closed without merging | "PR #2480 was closed" | Open it again · Skip |
| E7 | Setup PR's own checks fail | "PR #2479 checks failed" | View the check · Ask the agent to fix |
| E8 | Missing secret | Yellow "Couldn't run" on affected tests, one attention row | How to add · Check again |
| E9 | Main already failing at setup | "Already failing on main", not blamed on new changes | Ask the agent to fix |
| E10 | Flaky test | Yellow "Flaky" | Run again · Ask the agent to make it stable |
| E11 | Tests in a separate repository | "Lives in acme/shop-e2e-tests" on the test card | Add a test repository |
| E12 | Test not linked to any use case | Attention: "3 tests aren't linked" | Link to a use case · Ignore |
| E13 | One test covers several use cases | Shows on each, marked "Also checks: View Order" | – |
| E14 | Use case renamed or removed | Its tests become unlinked (E12) | Link again |
| E15 | Agent's new test finds a real bug | "Found a difference" | It's a bug (task + keep the test) · The test is wrong |
| E16 | Agent can't write a test | "Couldn't write a test: no API route or workflow for this use case" | Add a check in your own words · Ask a developer |
| E17 | Run waits for a runner | "Waiting for a GitHub runner" | Cancel |
| E18 | GitHub Actions minutes used up | "Couldn't start" | Open GitHub billing · Try again |
| E19 | User leaves during a run | The run continues and a notice appears when it ends | Open result |
| E20 | User cancels a run | "Cancelled by …" | Run again |
| E21 | GitHub connection breaks (token revoked, app uninstalled) | Banner "GitHub connection stopped working". Run buttons disabled; results stay | Reconnect |
| E22 | Someone deletes `syntroper-tests.yml` | Repository row "Setup file removed in 7d1e0a2" | Add it again (new PR) |
| E23 | Viewer tries to run | Button disabled: "Ask a Maintainer" | – |
| E24 | Disconnect | Confirm: "Runs stop, results stay, the file stays unless you remove it" | Also open PRs to remove the file · Cancel |
| E25 | GitHub is down | "GitHub isn't responding. Results shown are from 14:02" | Try again |

---

## 9. What I removed from the old page, and why

- **"Runs started by Syntroper" as a big table.** It becomes **Recent runs** (5 rows) with a panel per run.
- **Workflow file lists per repository** (`test-unit.yml`, `lint.yml`…). Developers' detail, so it moves into the repository's row.
- **Unit and integration test counts.** Replaced by "use cases with a test".
- **Two models (A read checks, B start runs) explained on the page.** The user only sees "Runs tests" or "Results only".
- **Several warnings in different places.** There's now one **Needs attention** list.

## 10. Out of scope (for now)

Deployments (CD), a code editor in Syntroper, starting CircleCI or GitLab runs, scheduled test runs, and test analytics over time.

## 10b. v2 changes (9 Dec, Hamza's review)

- **Run all tests** button on the Tests header. It shows progress, can be cancelled, and adds one run to Recent runs.
- **New test** button: pick any use case, then say what to check. Inside a use case there's also **Add a test**.
- **"Change what it checks" is now "Edit checks".** It edits the checklist, the agent rewrites the test, and the change goes through a PR.
- **Opening a test no longer shows a file path or code.** It shows the result, then a facts line (checks passed · tests · duration · branch · who), then every step with what happened to it:
  - ✓ passed
  - ✕ failed (with the reason)
  - ↻ passed on retry
  - – not reached
- **Bounded context groups in the Tests list open and close**, with Expand all / Collapse all. A group shows "n failing · n without a test".
- **Skip removed** from setup.
- **acme/shipping-rates now says what it is:** the shipping rates service, written in Go, with tests in CircleCI.
- **The GitHub logo appears next to every repository name.**
- **Style:** Inter only, no bold inside sentences, no code chips, and one short line per item in Needs attention.

## 10c. v3 changes (9 Dec)

- **Full-width page.** The page and every card now use the full width.
- **Repositories card.** A fourth card at the top counts the repositories. It opens the list of repositories in this CI/CD, each with its GitHub logo, what it is, its CI tool, its test count and the use cases it covers. From there you can:
  - open the repository
  - run the first check again
  - stop running tests in it, or set it up again
  - add a test repository
  - give Syntroper access to more repositories
- **Old Repositories section removed** from the bottom of the page.

## 10d. v4 · the test model (9 Dec)

A test is shown the way a test runner sees it:

- **Test file** (for example *Complete Checkout* in medusajs/medusa)
  - **Scenarios**, one per `it(...)` block, for example "Places an order when the shopper pays" and "Refuses to complete the same cart twice"
    - **Steps**: what the scenario does, in plain words
    - **Checks**: each `expect(...)`, in plain words

How results show:

- **Results are per scenario**: passed, failed, flaky, or didn't run.
- **A failed scenario names its check** with the expected and actual values ("Expected a refund of €49.00, got €0.00"). Checks after it show as "Not checked", because the runner stops at the first failed check.
- **Steps never get a pass or fail mark.** A runner doesn't report them.

What you can do with a test:

- **Read the code.** Each test card has **Scenarios | Code** tabs. Code is the real test, read-only, with the failing check's line highlighted. It's visible to everyone.
- **Add a scenario** (one action that replaces New test, Add a test and Edit checks). Pick the test file, or a new file. Fill in **When** (the situation) and **Then** (what should happen; commas separate checks). Suggestions come from the use case and its API contract. The agent writes the code and runs it on a branch. You review the scenario and its code, then a pull request is opened.
- **Edit a scenario.** Each scenario has its own Edit, and it goes through the same flow.
- **When a new scenario finds a difference,** you choose: the app is wrong (create a task and keep the scenario as a known bug), or the scenario is wrong (edit it).

## 10e. v6 · adding tests (9 Dec)

Syntroper proposes the scenarios, the user picks, and the agent writes them. The user doesn't write line by line.

1. **Missing scenarios.** "Write a test", "Add a scenario" and "New test" all open the same view: the scenarios nothing tests yet, each tagged with where it came from (Main flow, Alternate flow 2, API contract · 400, Code · promotion.ts:88). They're all ticked by default, and each one can be edited.
2. **Ask Syntroper.** Describe a scenario, or paste acceptance criteria from Jira, ChatGPT or Claude, one per line. Syntroper turns them into draft cards marked "From your message".
3. **Write n scenarios.** The agent writes and runs them all in one go, with progress per scenario.
4. **Review.** Each scenario shows passed, found a difference, couldn't run or couldn't be written, with a Scenario | Code view.
   - A difference needs a decision: the app is wrong (task, kept as a known bug) or the scenario is wrong (edit and write again).
   - Any scenario can be left out of the pull request.
5. **One pull request** per batch.
6. **Find missing tests** on the Tests header lists every use case with untested scenarios. "Write n scenarios for k use cases" writes them all, opens one pull request with the ones that passed, and sends the rest back for review.

The When/Then fields now only appear when you edit a scenario.

The code view looks like an editor: file tab, language, Copy, line numbers, colours, and the failing line in red.

## 11. Open questions for Arsalan

1. Rename the page from "CI/CD" to "Tests"?
2. Should a Viewer be able to run tests, since runs cost the customer CI minutes?
3. When the agent finds a bug (E15), should the test go into the PR as "known failing", or wait until the bug is fixed?
4. Should tests that aren't linked to a use case show at all, or only as a count?
5. Should a Maintainer be able to choose which branch runs use (main vs a release branch)?
