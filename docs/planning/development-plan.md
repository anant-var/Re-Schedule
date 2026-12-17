# Re-Schedule development plan

16 December 2026 · Proposed delivery sequence for iOS, Android and responsive web

**Build one complete habit loop first.** A user schedules a walk for Monday, Wednesday and Friday, picks Micro after a long day, taps Done on a phone and sees the same result on another device. Undo, a lost network response and the end of the day must each leave a balance the user can explain. Use this flow as the first internal release. Open the private pilot once weekly goals, calendar planning, reminders and account recovery also work.

[Editable delivery tracker](../trackers/Pilot-Tracker.xlsx) · [Sprint backlog](delivery-backlog.md) · [Figma screen map](delivery-backlog.md#screen-map) · [API catalog](../backend/functions.md) · [UML and ER diagrams](../backend/diagrams.md) · [Interaction guide](../interaction-references.md)

## Phase 0 is active

[Phase 0 decisions and fixtures](../phase-0/README.md) · [Final hosting choice](pilot-hosting.md) · [Clover scheduling contract](../backend/companion.md)

The first ten invited users get an Expo mobile web pilot on Cloudflare Pages, with native verification progressing separately. The connected stack is TypeScript, Expo Router, React Native, Supabase Auth with Google, Supabase PostgreSQL, Edge Functions and Cron. Keep the free hosting target and avoid paid AI. Lifestyle support starts with self-chosen movement, rest, social, outdoor and wind-down routines. Energy, weather and the pet are independently optional.

## Planning assumptions

The estimates assume one full-time client engineer, one full-time backend engineer and part-time design, product and QA support. Each sprint lasts two weeks. Lead labels describe responsibilities within that team. The same team supports all platforms, with mobile taking priority. The 22 sprints cover 44 working weeks from kickoff. Allow a further 4–8 weeks for device or provider issues and review delays if planning an external date. This is an initial capacity estimate. Reforecast after the first connected check-in and again after the pilot. A solo developer should re-estimate the two engineering tracks sequentially.

| Milestone | Target from kickoff | Demonstrable result |
| --- | --- | --- |
| Internal build | End of week 10 | A real account, weekday habit, check-in, replay, rest, undo and ledger on two devices |
| Pilot candidate | End of week 26 | Weekly goals, history, reminders, Clover previews, weather fallback and safe migration |
| Private pilot decision | End of week 28 | Two weeks of observed use and a decision on scoring and return behavior |
| Connected calendar beta | End of week 32 | Read-only Google Calendar and Notion, freshness and local conflict resolution |
| Garden beta | End of week 36 | Persistent multi-bed pixel garden, protected recovery, wildlife and a memory journal |
| Full feature candidate | End of week 40 | Weekly coaching, private encouragement and optional workout matching |
| Staged release | Weeks 41–44 | Real-device evidence, rollback rehearsal, distribution and monitored rollout subject to approvals |

The pilot is intentionally usable without third-party calendars or garden access. Start calendar fixture work and a garden interaction prototype in the first three sprints. The pilot can then evaluate the core routine independently, and the later garden beta can test whether people enjoy returning. If an external review slips, keep the affected connector off and continue testing the rest.

## Current baseline and decisions

The [browser preview](../../README.md) has a local Week and Month calendar, daily habits, a 14-day Momentum percentage, browser storage and an optional local Node service with a single revisioned JSONB journal. [Native Workbench](../../src/workbench/workbench.tsx) is a placeholder. The [33-table schema](../backend/schema.sql) and [backend architecture](../backend/README.md) are design inputs. The connected API, worker, real providers, native app and game persistence still need implementation.

Use the [local Figma export](../../design/exports/Re-Schedule.fig), its [38 editable frame definitions](../../design/figma-import/code.js) and [design guidance](../../design/DESIGN.md) for layout. Use the [concept](../product/Re-Schedule-Concept.md) and [Willowbrook notes](../../design/garden/Design-notes.md) for intended behavior. The [earlier acceptance rules](../product/product-and-rules.md) remain regression tests for preview mode. Use the following proposed decisions to resolve differences before coding.

| Question | Working decision | Verify by |
| --- | --- | --- |
| Home and sign-in | Keep the local preview available. Open Today after connected onboarding, with Calendar one tap away. Restore selection after navigation. | S1 prototype |
| Sizes and windows | Require Full for ordinary habits. Mini and Micro are optional. Map legacy Evening to Night. A preferred window never prevents completion. | S4 fixtures |
| Score and undo | Start connected scoring at 100. Earn +2 once for an eligible completion, deduct 1 for a fixed miss at close and floor at zero. Keep Undo in Completed until close even after transient feedback ends. | S5 ledger tests |
| Offline conflict | An already accepted command replays after close. A new late command stays visible as a draft with an explanation. Review this policy with shift workers. | S5 tests and S14 interviews |
| Calendar edits | Google events and dated Notion pages are read-only. Local occurrences can move. Calendar time and the habit-day boundary serve different purposes. | S16 fixtures |
| Garden reward | Give instant provisional feedback. Bank or apply water at settlement so Undo cannot duplicate supplies. Only credited dates qualify. Explain pending care in frames 31, 33 and 38. | S17 prototype |
| Other screens | Design sign-in, recovery, first-use, destructive confirmations, connection errors, sync conflicts, export and empty states as companion views. The 38 supplied frames are the main journeys. | S1 inventory and each feature review |

## How the phases depend on each other

```mermaid
flowchart LR
  A["P0  Decisions"] --> B["P1  Accounts"]
  B --> C["P2  Check-in"]
  C --> D["P3  Weekly plan"]
  D --> E["P4  Calendar"]
  E --> F["P5  Pilot build"]
  F --> G["P6  Pilot review"]
  G --> H["P7  Connectors"]
  G --> I["P8  Garden"]
  G --> J["P9  Coaching and opt-ins"]
  H --> K["P10  Release"]
  I --> K
  J --> K
```

The arrows show prerequisites. The baseline schedules P7–P9 in sequence because the same engineers deliver them. With more capacity, the three features can proceed independently against the stable planner. Keep separate release switches for Google, Notion, garden losses, wildlife, suggestions, sharing and health. Account isolation, recovery and correct scoring are mandatory for every release.

## Phase specifications

### P0 · Scope and design · S1 · Weeks 1–2

**Deliver** an agreed journey map, test data and decisions for the first build. Product and design own the walkthrough. Engineering owns the baseline.

- Inspect the 11 local boards with the [screen map](delivery-backlog.md#screen-map). Mark each frame as a route, sheet, alternate layout or state. Map the central Add control to habit, weekly target, task and limit creation. Cover back navigation, focus return and deep links from notifications.
- Freeze sample accounts and clocks for a weekday walker, a shift worker using a 4 am boundary and a returning gardener. Include an empty account, a crowded week, a stale calendar, low energy and a partially completed week. Save a disposable preview export and record baseline tests.
- Record Supabase Auth and free-tier constraints. Assign environment ownership and review distribution accounts, supported devices and browsers. Assess availability of native devices, provider consent flows and review lead times. Start access requests early under project approval. Use synthetic fixtures until those approvals arrive.

**Exit** when each frame has a delivery ticket, unresolved companion designs have an owner and one sample week can be scored by hand. Retain the old journal for migration rehearsals.

### P1 · Connected foundation · S2–3 · Weeks 3–6

**Requires P0.** Replace the native placeholder with a navigable app shell. Keep the current Expo Router structure in [src/app](../../src/app) and shared domain rules outside routes. Confirm the installed SDK version against the matching Expo docs before implementation.

- Client builds navigation, form fields, day cells, habit rows, sheets, source labels, state text and accessible errors. Adopt forest and paper colors, DM Sans controls, serif headings and the 4-unit rhythm. Prototype a dense calendar and a 192 × 208 pixel garden at phone scale. Settings handles sign-in, expired sessions and sign-out.
- Backend scaffolds Supabase Edge Functions for the API and short jobs, with Cron scheduling SQL settlement. Use a private planner schema. Deploy only static web assets to Cloudflare Pages after approval. Put migrations, fixture clocks, readiness, job leasing, redacted diagnostics and role separation in CI. Run the [schema checks](../backend/verify.sql) on disposable PostgreSQL 17. The prior reference run used 18.
- Bind a verified issuer and subject to an account. Use Supabase Auth with Google, PKCE, invitation checks, account-scoped caches, device registration, command receipts, versions and a bootstrap snapshot. Keep credentials in protected storage and provider secrets server-side. Test simultaneous devices and sign-out with unsent work.

**Exit** when two test accounts cannot read each other’s records, a second device sees the chosen account, a duplicate command returns its receipt and a crashed worker can recover a lease. Run the shell on iOS and Android development builds.

### P2 · Daily habits · S4–5 · Weeks 7–10

**Requires P1.** Deliver frames 09–12 and 28 as one complete journey.

- Preview upcoming dates for daily, selected weekdays and one-time habits. Persist the habit, dated rule and available sizes together. Materialize only opened days. Keep Move today separate from Edit repeat days. Support one focus choice and group remaining work by window.
- Provide one-tap Done, optional skip reasons, size selection, rest and same-day undo. In one transaction validate ownership and revision, check the operation key, lock the account, record the result and points, publish changes and save the receipt. Make a second device converge on the same result.
- Persist pending commands per account in SQLite on mobile and IndexedDB on web. Recover them after restart. Keep a failed form editable. Replay the original key on a timeout. Preserve the draft on a competing edit, account change or closed day. Settle overdue days in order on worker restart or first request.

**Exit** when the internal demo survives airplane mode, a killed app and a lost acknowledgement. Two completions take 100 to 104. One fixed miss closes at 103 even on a retry. In a separate case, rest after one completion preserves 102. An undo before close reverses only the original credit.

### P3 · Flexible planning · S6–7 · Weeks 11–14

**Requires P2.** Add frames 13–16, 25 and 26. Test the calendar math before adding calendar layouts.

- Add flexible weekly targets, archive, dated schedule edits and local day policies. Count distinct completed dates up to the target. Preserve extra walks in history. At Monday rollover charge the previous week once using `max(0, min(target, available) − completed)`. Exclude unscheduled and rest-excused dates. Preserve days completed before rest.
- Default to local midnight. Store the account zone and actual open and close instants. Apply policy changes prospectively. Cover daylight-saving gaps and repeats, a partial week, a changed time zone and the Sunday-to-Monday boundary.
- Add dated tasks with deferral, explicitly confirmed daily limits, per-size minutes and opt-in energy suggestions. Show unestimated work separately. Manual size choices win and missing sizes stay unavailable. Keep tasks out of points and garden care.

**Exit** when two walks against a goal of three leave 103, a Saturday start caps that target at two, an unconfirmed tally earns nothing, and changing a 30-minute walk to 10 minutes takes a 45-minute window to 25. Tuesday at 1 am belongs to Monday under a 4 am cutoff.

### P4 · Calendar and history · S8–9 · Weeks 15–18

**Requires P3.** Complete frames 01–04, 17, 19 and 29–30 with local data. Use labeled provider fixtures in test builds only.

- Build one range projection for Month with selected-day agenda, Week, Day, Agenda and both desktop layouts. Preserve the selected date, time anchor and filters. Keep Anytime visible. Cover all-day spans, coincident events, long labels, six-row months, Today and adding from a slot.
- On a 390-unit phone use 20-unit margins and seven 50-unit tracks. Switch to counts and a readable agenda at large text sizes. Use a side agenda when both panes fit. At 1100 and above add the source rail and a keyboard path equivalent to dragging.
- Build weekly progress, point explanations, monthly size and rest history, and CSV export. Include a plain-language chart summary. Show a weekly shortfall separately. Distinguish zero results from an empty plan. Preserve historic names and sizes after edits.

**Exit** when all layouts return the same eligible items for a given day and zone, totals reconcile to the ledger and CSV, and repeated quick view changes preserve the last choice. A calendar view must never create a future missed habit.

### P5 · Reminders, Clover, migration and pilot readiness · S10–13 · Weeks 19–26

**Requires P4.** Deliver frames 21 and 22 and complete the account lifecycle in 24. Protect the pilot from accidental imports and duplicate notifications.

- S10 covers timer and reminders. S11 introduces C1 and C2. S12 adds city weather and quiet delivery in C3 and C4. S13 rehearses migration and release. Two additional sprints add four weeks to the previous estimate. Preserve existing ticket IDs and use T61–66 for the new work.
- Start with a user-controlled daily preview. Keep eligible routines inside known free time and never invent a size. Review one change at a time. Revalidate prior to writing and explain a stale proposal. Limit Clover to in-app delivery until push permission and device checks pass.
- Cache MET Norway forecasts by chosen city, with attribution. Apply only to opted-in outdoor routines. Test failure, cancellation, midnight and two devices racing. Rain cannot change points or garden water. Until the live garden ships, suppress any pet claims about plants.
- Persist elapsed timer state across suspension. Expiry invites explicit confirmation. Push actions use the standard check-in path. Do Micro selects a size, Later reschedules within the open day, and dismissing a stacked reminder leaves the habit open. Reject stacking cycles. Recheck day, permission, rest, revision and completion immediately before dispatch.
- Start with the preferred time. With consent, after five relevant completions propose the median local minute of up to seven recent completions. Suppress repeat stacked prompts. Test inactivity suppression after three days and a gentle single-habit return suggestion. Flag both as pilot policies.
- Require explicit legacy selection and a preview of counts and exceptions. Pin the revision and digest, map IDs and sizes, preserve historic actions, energy and rest, and open the balance once at the next boundary. Exclude imported history from retroactive penalties and watering. A changed source cancels the cutover. Keep the old snapshot read-only through acceptance.
- Build authenticated account export, sign-out with pending changes, session renewal and deletion. Invalidate stale sessions, queued writes, credentials and device caches. Exercise backup restoration and reapply erasures before reopening access. Collect only operational measurements with redacted logs.

**Exit** when the team restores a backup in isolation, verifies export parity, rejects stale writes after deletion and finishes on the Pages web pilot. Test signed native candidates separately before enabling native-only features. A notification replay and concurrent manual check-in must yield a single credit. Follow the [migration sequence](../backend/README.md#migration-and-implementation-order) before any real import.

### P6 · Private pilot · S14 · Weeks 27–28

**Requires P5.** Recruit during S12–13 so the full fortnight is available for observation. Invite ten consenting participants with changing schedules. Check whether Clover helps, pressures or interrupts them. Record accepted and dismissed proposals only with consent. Aim for three habits per person. Include a shift worker, one flexible goal and at least one day with a planned change.

- On day one observe creation and time an ordinary check-in after setup. At the first week boundary ask participants to explain a daily credit and a weekly deduction. During week two observe return after a miss, rescheduling, notification usefulness and whether scoring discouraged another visit.
- Record task counts, elapsed time, assistance, observed failures and the participant’s own explanation with consent. Keep a denominator for every result. Separate genuine inactivity from failed sync. Avoid collecting habit names, calendars, free-text reasons or health details in telemetry.
- Proposed expansion threshold is at least 80% of tested users completing an unassisted routine check-in in 30 seconds and at least 80% explaining both changes. Review every avoidance report qualitatively. A small cohort gives directional evidence. Any unresolved data loss, account exposure or duplicate credit blocks expansion.

**Exit** with a written expand, revise or pause decision, pilot issue owners and a revised delivery estimate. If deductions deter return, test gentler penalties with a versioned future policy. Preserve settled history.

### P7 · Google Calendar and Notion · S15–16 · Weeks 29–32

**Requires P4 and pilot approval.** Deliver 05–08 and update all six calendar layouts. Re-run Clover’s gap search with real visible sources, honoring stale coverage. Use the [connector specification](../backend/calendar.md) and its provider references.

- First connect one selected Google calendar with read-only consent. Resolve recurring instances, exceptions, cancellations, all-day exclusive ends and free versus busy. Then allow a selected Notion data source and stable date property. Treat date-only ranges as inclusive when shown and deadlines without an end as nonblocking.
- Put credential references on the server. The worker stages every page before replacing a source snapshot. Reject incomplete runs and late writes after revocation. Serve cached events with a last-success time, Retry and a coverage warning. Recheck bounded range coverage and merged busy intervals before suggesting a gap.
- A user can hide, reconnect or disconnect a source. A move changes only the local occurrence. Imported meetings and holidays earn no points or water. The app must remain useful with both providers disconnected.

**Exit** after a moved recurring meeting, overlapping events, an interrupted last page, a renamed Notion column and a disconnect during refresh all pass. Compare the same day in every layout. Never advertise uncovered time as free.

### P8 · Willowbrook · S17–18 · Weeks 33–36

**Requires P2 settlement, P3 weekly rules and pilot approval.** Use 20 and 31–38, the [phone storyboard](../../design/garden/Willowbrook.gif), [garden notes](../../design/garden/Design-notes.md) and [garden commands](../backend/functions.md#willowbrook-commands).

- Link Clover to saved plot and visit summaries in S18. A pet message never creates an event.
- Name the garden, choose a sapling and plant vegetables in separate beds. Start care only after opt-in. At close apply one water per credited action. The first tends all beds once per date and extras fill a barrel capped at three. Harvest returns produce and seed. Spending saved water, tending and harvesting must each survive retries.
- Advance seed, sprout and ripe stages at most once per day. Give the orchard one permanent ring per active week and milestones at weeks 1, 4 and 8. Simulate eight weeks with a test clock. Show the first bloom, returning visitors and a replacement shoot in the journal.
- Count dry days only on eligible fixed obligations without care. Dry at two, wilt at three and lose at most one plant at four until return. Preserve trees and memories, award compost and a free seed, and let Gentle mode stop at wilt. Rest, no scheduled obligation and protection prevent drying.
- Save each visitor outcome before display. Pip may eat one ripe carrot, never the last. Respect fences, feeder and wildlife settings. Prevent combined wilt and wildlife losses on return. Show one recovery action first. Play local pixel animation once per new event, with an equally useful still and text alternative.

**Exit** after an offline retry, repeated harvest, long absence, last-carrot visit, undo and interrupted animation produce the same final state on two devices. Ask the beta group whether the garden feels welcoming after a missed week. Keep damage disabled if recovery feels punitive.

### P9 · Weekly review, private sharing and health · S19–20 · Weeks 37–40

**Requires stable history, consent controls and pilot approval.** Complete 18, 23 and 27. Enable the three features independently.

- Use deterministic evidence for weekly patterns. Suggest an alternate window after three matching alternatives in seven relevant completions. For repeated skips offer a smaller version when available. Allow accept, keep current or dismiss. Invalidate stale suggestions after edits. Make lasting changes prospective and explicit.
- Issue an expiring friend code. The owner chooses one habit and the designated viewer accepts. Restrict progress to the name and weekly counts, with preset encouragement only. Check permission online for each read and send. Revoke immediately, including outstanding actions.
- Ask for permission when connecting a supported workout source. Match by stable origin and habit day, retaining a deduplication digest. Test a workout racing manual, timer and notification actions. Denial and revocation must preserve ordinary tracking and prior check-ins. Keep raw workout streams out of the backend.

**Exit** after revocation, wrong-viewer, replay, stale approval and two-device tests. Demonstrate that health matching yields at most one credit and one water for the same eligible habit day. Verify the two native platforms separately before enabling each integration.

### P10 · Release, distribution and support · S21–22 · Weeks 41–44

**Requires P6 approval and passing evidence for every enabled feature.** Reconcile all 38 frames against the approved scope, including responsive variants, disabled features, onboarding and failure states.

- S21 runs regression, accessibility, migration, signed upgrade and recovery rehearsals. Freeze the candidate. Prepare app identifiers, icons, screenshots, permission explanations, privacy disclosures, review access, support contact and versioned release notes. Validate distribution configuration and current submission requirements before using an approved release account.
- S22 tests a fresh install, an upgrade with pending commands, a stale web cache and an interrupted provider refresh. Prepare signed iOS and Android builds via the project’s EAS workflow and a versioned web export. Roll out internally, then to a limited cohort, then widen after monitoring. Store review timing remains external.
- For a regression, pause expansion, disable the affected integration and stop faulty workers. Keep safe reads available. Roll back compatible services and web assets. Use a forward repair for committed migrations and a corrected signed build when native code changes. Reconcile receipts, ledger, care and deleted accounts before resuming.

**Exit** with a named support owner, monitoring access, incident checklist, known issues, launch decision and reviews at 24 hours, seven days and 30 days. Revisit activation, return after a miss, time to check in, reminder dismissals, provider freshness and garden recovery.

## Engineering release checklist

| Evidence | Required checks | Owner |
| --- | --- | --- |
| Every change | Lint, typecheck, unit tests, API tests and relevant contract fixtures. Record regression cases for fixed bugs. | Implementing engineer |
| Shared data changes | Versioned migrations, disposable PostgreSQL 17 tests, two-account authorization, two-client races and a restore exercise before rollout. Keep editable UML, ER and routes aligned. | Backend |
| Each user journey | Empty, loading, offline, permission denied, save failure, retry and success where applicable. Resume after process termination. Show a text alternative and keep focus predictable. | Client and QA |
| Web candidate | Export and run the browser walkthrough against disposable data. Test keyboard, large text, contrast, responsive views at 390, 768, 1440 and 1920 px, supported browsers and stale-cache upgrades. | Client and QA |
| Native candidate | Verify on iOS and Android devices with safe areas, screen readers, large text, reduced motion, backgrounding, deep links, denied permissions, unreliable networks and an older build upgrade. | Client and QA |
| Operations | Measure cached reads at p95 under 500 ms and day closure within five minutes. For Free, test encrypted daily exports and account restoration. Explain up to a day of loss. Verify the future four-hour recovery and 15-minute recovery point separately before promising them. These are proposed targets to prove. | Backend and release |
| Stop conditions | Halt for cross-account exposure, missing history, a duplicate point entry, recurring crashes in the primary flow or unrecoverable sync. Require evidence of the fix before expanding. | Release lead |

## Scope after launch

Review two-way calendar edits only after defining conflict ownership and obtaining new permissions. Reconsider optional sleep-based energy input, busy-day protection after six hours of meetings, expanded offline editing and PDF history summaries after observing demand. Keep manual energy, CSV history and explicit rescheduling available first. The full garden supersedes the single-pot keepsake. Future automatic scheduling requires separate opt-in, per-habit limits, history and immediate reversal. No production service is provisioned in Phase 0.
