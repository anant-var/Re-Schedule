# Re-Schedule sprint backlog

[Phase plan](development-plan.md) · [Screen map](#screen-map) · [Database and service work](#database-and-service-work) · [Reference decisions](#reference-decisions) · [Editable status tracker](../trackers/Pilot-Tracker.xlsx)

Use the work IDs to trace each feature from a design to a test. The tracker owns live status. A work item can contain several pull requests. Complete it after a demonstration and the relevant [release checks](development-plan.md#engineering-release-checklist). Attach evidence to the matching work item in the team’s issue tracker when available.

## First ten working days

| Days | Product and design | Engineering and QA |
| --- | --- | --- |
| 1–2 | Walk through 09, 10, 11, 12 and 28. Agree on the first signed-in screen and the two-device demo. | Run the preview, capture a disposable export, record baseline tests and confirm the database target. |
| 3–4 | Sketch sign-in, first use, account recovery, empty Today and a failed save. | Define account boundaries, request identifiers, scheduling fixtures and mock responses for the first demo. |
| 5–6 | Validate one-tap Done, effort changes and Undo with large text and reduced motion. | Work the 100 → 104 → 103 example by hand and as test cases. Include rest, a lost reply and a late request. |
| 7–8 | Review the calendar rail, source colors, harvest and return states. Resolve pending care copy. | Assess native device access, provider prerequisites, build environments and migration risks. |
| 9–10 | Review remaining gaps, name owners and approve a baseline for S2. | Split T04–T06 into small pull requests. Confirm demo data and assign tests to each change. |

## Screen map

Frame numbers link to the local exports of the Figma designs. The owner ticket delivers the primary behavior. Later phases enrich the same screen. For instance S8 ships the local week, S15 adds Google and S16 adds Notion. R1–R6 refer to the [six interaction studies](../interaction-references.md).

| Figma frame | Phase | Sprint | Item | What to demonstrate | Studies |
| --- | --- | --- | --- | --- | --- |
| [01 Month & selected day](../../design/screens/01-Month-&-selected-day.svg) | P4 | S8 | T22 | Keep the selected day and list its events below a six-row month. | R1, R3, R4 |
| [02 Full week](../../design/screens/02-Full-week.svg) | P4 | S8 | T22 | Place concurrent appointments side by side and pin Anytime. | R1, R2, R4 |
| [03 Day timeline](../../design/screens/03-Day-timeline.svg) | P4 | S8 | T22 | Keep the time anchor across view changes. Offer add from a free slot. | R2, R4 |
| [04 Agenda](../../design/screens/04-Agenda.svg) | P4 | S8 | T22 | Group events by local date and provide accessible full titles. | R1, R5 |
| [05 Calendar sources](../../design/screens/05-Calendar-sources.svg) | P7 | S15 | T37 | Hide a source from the grid and from gap detection. | R1, R6 |
| [06 Connect a calendar](../../design/screens/06-Connect-a-calendar.svg) | P7 | S15 | T37 | Let users decline read-only consent and continue planning. | R2, R6 |
| [07 Imported event](../../design/screens/07-Imported-event.svg) | P7 | S15 | T37 | Show source, freshness and available time with no provider edits. | R1, R5 |
| [08 Schedule conflict](../../design/screens/08-Schedule-conflict.svg) | P7 | S16 | T40 | Recheck the selected gap and move only today’s occurrence. | R2, R5 |
| [09 Today](../../design/screens/09-Today.svg) | P2 | S4 | T10 | Keep Done reachable and focus first. Preserve a pending action. | R2, R5, R6 |
| [10 Create habit](../../design/screens/10-Create-habit.svg) | P2 | S4 | T10 | Preview the next dates and allow Full as the sole ordinary size. | R2, R5 |
| [11 Effort & check-in](../../design/screens/11-Effort-&-check-in.svg) | P2 | S4 | T10 | Resize and undo without granting a second credit. | R2, R6 |
| [12 Planned rest](../../design/screens/12-Planned-rest.svg) | P2 | S5 | T14 | Excuse unfinished entries and keep the morning credit. | R1, R6 |
| [13 Weekly target](../../design/screens/13-Weekly-target.svg) | P3 | S6 | T16 | Count distinct dates and label extra walks as history only. | R2, R4 |
| [14 One-off task](../../design/screens/14-One-off-task.svg) | P3 | S7 | T19 | Defer a task without changing the balance. | R2, R6 |
| [15 Daily limit](../../design/screens/15-Daily-limit.svg) | P3 | S7 | T19 | Require a confirmed tally. An empty log gives no credit. | R2, R6 |
| [16 Energy](../../design/screens/16-Energy.svg) | P3 | S7 | T19 | Allow manual override and keep tomorrow’s preference. | R2, R5 |
| [17 Progress](../../design/screens/17-Progress.svg) | P4 | S9 | T25 | Pair every chart with readable counts and distinguish an empty plan. | R1, R4 |
| [18 Weekly review](../../design/screens/18-Weekly-review.svg) | P9 | S19 | T49 | Explain a suggestion with recent evidence and require approval. | R4, R5 |
| [19 Habit history](../../design/screens/19-Habit-history.svg) | P4 | S9 | T25 | Match symbols and monthly CSV rows including unscheduled dates. | R1, R5 |
| [20 Willowbrook garden](../../design/screens/20-Willowbrook-garden.svg) | P8 | S17 | T43 | Save a named garden, tree and beds across devices. | R2, R5 |
| [21 Focus timer](../../design/screens/21-Focus-timer.svg) | P5 | S10 | T28 | Restore the timer and wait for confirmation to award points. | R2, R6 |
| [22 Reminders](../../design/screens/22-Reminders.svg) | P5 | S10 | T28 | Dismiss a stacked reminder without closing the habit. | R2, R6 |
| [23 Private sharing](../../design/screens/23-Private-sharing.svg) | P9 | S19 | T49 | Show one habit to the invited viewer until access ends. | R1, R5 |
| [24 Preferences](../../design/screens/24-Preferences.svg) | P1 | S3 | T07 | Show account and session controls. Complete export and erasure in S13. | R3, R6 |
| [25 My habits](../../design/screens/25-My-habits.svg) | P3 | S6 | T16 | Archive an item without losing earlier completions. | R2, R5 |
| [26 Day boundary](../../design/screens/26-Day-boundary.svg) | P3 | S6 | T16 | Preview the effective boundary and retain previous dates. | R2, R5 |
| [27 Health permissions](../../design/screens/27-Health-permissions.svg) | P9 | S20 | T52 | Revoke workout access and preserve manual check-ins. | R2, R5 |
| [28 Point history](../../design/screens/28-Point-history.svg) | P2 | S5 | T13 | Explain the opening 100 and every applied credit or reversal. | R4, R6 |
| [29 Desktop week](../../design/screens/29-Desktop-week.svg) | P4 | S9 | T25 | Keep the source rail and weekday headings reachable by keyboard. | R1, R3, R4 |
| [30 Desktop month](../../design/screens/30-Desktop-month.svg) | P4 | S9 | T25 | Preserve the selected date when resizing and switching modes. | R1, R3, R4 |
| [31 Planting](../../design/screens/31-Planting.svg) | P8 | S17 | T43 | Advance at most once on the same date across all beds. | R2, R5 |
| [32 Harvest](../../design/screens/32-Harvest.svg) | P8 | S17 | T43 | Retry a harvest without adding produce twice. | R5, R6 |
| [33 Wilting](../../design/screens/33-Wilting.svg) | P8 | S18 | T46 | Restore a wilted bed with saved water. Keep rest days neutral. | R1, R5 |
| [34 Replanting](../../design/screens/34-Replanting.svg) | P8 | S18 | T46 | Return a seed and compost on loss and preserve orchard trees. | R2, R5 |
| [35 Friendly visitor](../../design/screens/35-Friendly-visitor.svg) | P8 | S18 | T46 | Save Pip’s visit once. Respect fences, feeder and the last carrot. | R5, R6 |
| [36 A fresh start](../../design/screens/36-A-fresh-start.svg) | P8 | S18 | T46 | Show a manageable recovery action before any new damage. | R2, R5 |
| [37 Garden journal](../../design/screens/37-Garden-journal.svg) | P8 | S18 | T46 | Keep permanent memories and stable names across devices. | R1, R5 |
| [38 Garden care](../../design/screens/38-Garden-care.svg) | P8 | S18 | T46 | Explain gentle mode, protection, pending water and wildlife controls. | R2, R5 |

## Companion additions

The original 38 frames stay unchanged. These are new flows to prototype and test within existing screens. See the [Phase 0 walkthrough](../phase-0/README.md).

| State | Parent frames | Ticket | Check |
| --- | --- | --- | --- |
| C1 · Meet Clover | 09, 24 | T61 | Rename or hide the pet and preserve the planner. |
| C2 · My day | 09, 11, 16 | T61–63 | Choose an effort and approve one move without changing tomorrow. |
| C3 · Weather | 08, 24 | T64–66 | Ask for a city, credit the forecast and handle expiry. |
| C4 · Quiet reminders | 20, 22, 38 | T65–66, T46 | Silence nudges. Add read-only garden memories in S18. |

## Database and service work

The [schema](../backend/schema.sql) is a dependency model. Introduce each table through tested migrations before its first consumer. The table below assigns one initial delivery group per table. Further changes belong to the module that owns it. Use the [route catalog](../backend/functions.md) for full paths and payloads.

| Phase | New tables | Service boundary and proof |
| --- | --- | --- |
| P1 | `account`, `day_policy`, `device`, `operation`, `change_batch`, `job` | Enrollment, initial policy, device registration, bootstrap, ordered changes and worker leases. Use synthetic identities in development. Add the opening ledger transaction in P2 before enabling scored accounts. |
| P2 | `habit`, `habit_rule`, `habit_size`, `habit_day`, `occurrence`, `checkin`, `point_entry` | Habit preview and creation, dated actions, rest, undo, close and ledger. Retry the same request, then retry with a different payload under the same key. Reject the second payload. |
| P3 | `week_result`, `task` | Weekly settlement, task commands, limit confirmation, energy and day policy. Test a Monday crossing a personal cutoff. |
| P4 | None | Read projections for calendar, free slots, progress and history. Check indexes on realistic date ranges before adding more storage. |
| P5 | `reminder`, `legacy_import`, `suggestion`, `companion`, `habit_context`, `forecast_cache`, `daily_proposal` | Schedule bounded jobs with Cron, recheck consent in Edge Functions and reject expired daily proposals. Preserve audit history on cutover. |
| P7 | `connection`, `calendar_source`, `calendar_item` | Grant generation, source revision and cached span. Disconnect during fetch and reject stale writes. |
| P8 | `garden`, `plot`, `inventory`, `visitor`, `garden_event` | Garden revision, stable event keys and per-action watering. Simulate eight active weeks with a controlled clock. |
| P9 | `health_link`, `share_grant`, `encouragement` | Health consent and private projections. Reuse suggestions for coaching. Verify both sides of every grant and stale viewer requests. |

P0, P6 and P10 own planning, validation and release decisions. They add no domain tables. Keep the legacy local journal isolated from all connected tables.

## Reference decisions

| Collected reference | Implementation decision | Review point |
| --- | --- | --- |
| [Notion Calendar, Google Calendar, Apple Calendar, Fantastical and Timepage](../../design/DESIGN.md#reference-studies) | Shared selection, visible source list, aligned time grid and readable agenda. | S8–9, S15–16 |
| [Structured, Daylio and Finch](../../design/DESIGN.md#reference-studies) | Use window groups, optional energy input and an emotionally safe garden return. | S4, S7, S18 |
| [Streaks, Habitify and Amazing Marvin studies](../product/Re-Schedule-Concept.md#6-planning-a-flexible-week) | Distinct-day targets, habit stacking and honest workload estimates. | S6–7, S10 |
| [Task, timer, limit and private accountability studies](../product/Re-Schedule-Concept.md#7-fitting-the-actual-day) | Separate tasks from obligations. Verify an outcome before credit and share only one habit. | S7, S10, S19–20 |
| [R1 and R3](../interaction-references.md) | Forest on paper, restrained source tint, border-aware nested corners. Check a 16-unit outer radius with a 1-unit border and 3-unit inset gives 12. | S2, S8 |
| [R2 and R4](../interaction-references.md) | Immediate state, interruptible 150 ms view highlight and 180–200 ms detail transition. Keep the final confirmed balance readable. | S4–5, S8–9 |
| [R5 and R6](../interaction-references.md) | Aim for full-row targets of at least 44 units. Stage one focal action and give an equivalent still, plain text and immediate control. | S4, S17–18, S21 |
| [Provider and failure cases](../backend/calendar.md) | Keep time spans and date spans distinct. Flag stale or incomplete data. | S15–16 |
| [Willowbrook story](../../design/garden/Design-notes.md) | Protect the orchard, recover a lost crop and keep a journal of significant visits. | S2 prototype, S17–18 delivery |

## Sprint work items

### S1 · Decisions and prototypes · P0

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T01 | Product | Confirm the free pilot stack and scoring rules | Record consent defaults, day cutoff and migration policy. |
| T02 | Design | Map 38 frames and four companion additions | Walk through sign-in, weather, sync and recovery states. |
| T03 | QA | Capture the preview and test Clover fixtures | Verify a journal round trip, missed day and rain scenario. |

### S2 · App shell and database · P1

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T04 | Client | Build the Expo shell and Pages export | Check navigation, offline shell updates and large text. |
| T05 | Backend | Set up Supabase migrations, Edge API and Cron | Test a private planner schema on PostgreSQL 17. |
| T06 | Design | Prototype the garden and calendar controls | Check pixel scale, reduced motion, large targets and color labels. |

### S3 · Account isolation · P1

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T07 | Client | Connect Google sign-in via Supabase Auth | Restrict enrollment to invited users and isolate sessions. |
| T08 | Backend | Bind account, device and change history | Reject forged ownership and replay an identical receipt. |
| T09 | QA | Exercise sessions and worker retries | Reject stale sessions and let a crashed job resume once. |

### S4 · First habit · P2

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T10 | Client | Build Today, habit creation and size selection | Show upcoming dates and keep Done available in one tap. |
| T11 | Backend | Store rules, occurrences and check-ins | A repeat edit leaves yesterday intact. Double taps earn two points total. |
| T12 | QA | Test the first connected journey | Make a weekday walk on one device and finish on another. |

### S5 · Offline replay · P2

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T13 | Client | Queue offline writes and show the point history | Restart offline and show a late draft with recovery options. |
| T14 | Backend | Implement day close, rest, undo and points | Two completions and one miss finish at 103 after two closes. |
| T15 | QA | Race check-ins across devices | Lose a response, repeat it after close and verify one credit. |

### S6 · Flexible weeks · P3

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T16 | Client | Add habit management, flex targets and day settings | Show the next effective date and preserve archived history. |
| T17 | Backend | Settle local days and Monday-based weeks | Two walks toward three finish at 103. Cap a partial week. |
| T18 | QA | Check time zones, travel and rest | A 1 am check-in with a 4 am cutoff belongs to the prior day. |

### S7 · Daily planning tools · P3

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T19 | Client | Add tasks, limits, energy and effort totals | Changing from 30 to 10 minutes reduces 45 to 25. |
| T20 | Backend | Implement task deferral and limit confirmation | Keep task points at zero. An empty tally never earns credit. |
| T21 | QA | Check size and energy precedence | A manual selection wins and an undefined size is never offered. |

### S8 · Mobile calendar · P4

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T22 | Client | Build four mobile calendar modes | Keep the date through all views and show six-row months. |
| T23 | Backend | Project scheduled items and free time | Handle adjacent intervals and separate Anytime from busy time. |
| T24 | QA | Check calendar accessibility and density | Large text switches to readable day details with named sources. |

### S9 · Desktop and history · P4

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T25 | Client | Complete desktop layouts and progress views | Keyboard users can select a date and read a chart as text. |
| T26 | Backend | Add progress, history and CSV export | Reconcile every date and keep weekly shortfalls off daily rows. |
| T27 | QA | Compare web, mobile and downloaded history | Verify filter, source, date and total parity for the same account. |

### S10 · Reminders and timer · P5

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T28 | Client | Build focus timer and reminder actions | A timer survives backgrounding. Do Micro only selects a size. |
| T29 | Backend | Schedule reminders and adaptive suggestions | Suppress duplicate, archived, rested and completed prompts. |
| T30 | QA | Test device permissions and notification retries | Deny push, dismiss a prompt and finish manually for one credit. |

### S11 · Clover and energy planning · P5

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T61 | Client | Add Clover preferences and Today preview | Hiding Clover keeps the planner usable. |
| T62 | Backend | Rank open times and optional habit sizes | Preserve manual sizes, rest and the repeat schedule. |
| T63 | QA | Race preview acceptance with a calendar change | A stale move needs review and earns no points. |

### S12 · Weather and opt-in nudges · P5

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T64 | Backend | Cache MET Norway hourly data by selected city | Honor expiry and ignore unavailable forecasts. |
| T65 | Client | Add weather consent and quiet delivery | Explain the change and show a manual alternative. |
| T66 | QA | Test revocation, duplicates and offline fallback | No city access after opt-out or second prompt on retry. |

### S13 · Migration and readiness · P5

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T31 | Client | Add journal import, export and erasure flows | Preview import errors and handle unsent edits at sign-out. |
| T32 | Backend | Rehearse cutover, deletion and restore | Keep history, open at 100 once and reject a deleted account. |
| T33 | Release | Prepare the Pages pilot and device builds | Test a daily encrypted backup and verify account mapping. |

### S14 · Private pilot · P6

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T34 | Product | Observe ten users for two weeks | Review check-in time, return, nudge fatigue and acceptance. |
| T35 | QA | Triage pilot issues and retest fixes | Resolve all data loss, isolation and scoring defects. |
| T36 | Release | Decide whether to expand the pilot | Document the decision, remaining risks and revised estimates. |

### S15 · Google Calendar · P7

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T37 | Client | Build source controls and read-only event details | Hide a calendar and display the last successful refresh. |
| T38 | Backend | Import a selected Google calendar | Handle recurrence exceptions, cancellations and pagination. |
| T39 | QA | Test calendar grant revocation | Disconnect during a retry. No deleted item reappears. |

### S16 · Notion and conflicts · P7

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T40 | Client | Offer conflict resolution and Notion selection | Change one local occurrence without modifying a meeting. |
| T41 | Backend | Merge Notion, meetings and proposed moves | Stale or partial coverage prevents automatic gap selection. |
| T42 | QA | Test time zones, coverage and provider outages | Keep cached events with a warning and avoid unsafe free slots. |

### S17 · Grow and harvest · P8

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T43 | Client | Build garden setup, planting and harvest | Show provisional care and keep saved inventory readable. |
| T44 | Backend | Settle care, orchard growth and inventory | Undo yields no water. One day advances each eligible bed once. |
| T45 | QA | Replay growth and harvest commands | Cap stored water at three and prevent double harvest. |

### S18 · Wildlife and recovery · P8

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T46 | Client | Add wildlife, recovery and Clover summaries | The pet reads saved outcomes without rerolling a visit. |
| T47 | Backend | Persist loss, visitors and garden settings | Protect the last carrot, stop after one loss and keep trees. |
| T48 | QA | Simulate a long absence and a repeated visit | Confirm no reroll, stacked loss or repeated memory on return. |

### S19 · Review and sharing · P9

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T49 | Client | Build weekly coaching and one-habit sharing | Show evidence and preview exactly what a friend can see. |
| T50 | Backend | Authorize grants and revision-bound suggestions | Deny access after revocation and reject a stale change. |
| T51 | QA | Test both sides of a private invitation | Hide totals, calendars and other habits from the viewer. |

### S20 · Optional health access · P9

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T52 | Client | Add opt-in walking workout matching | Explain permissions and preserve manual completion on denial. |
| T53 | Backend | Match workout origins to active occurrences | Reject duplicates and avoid storing raw health streams. |
| T54 | QA | Race manual, timer, push and health actions | One eligible result gives one credit and one pending watering. |

### S21 · Release rehearsal · P10

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T55 | Client | Polish all screens and missing states | Record native and web evidence for every numbered frame. |
| T56 | Backend | Rehearse recovery and test Supabase limits | Measure storage, jobs, cached reads and recovery time. |
| T57 | Release | Prepare distribution and support materials | Check permissions, store copy, test accounts and support contacts. |

### S22 · Rollout and support · P10

| Item | Lead | Deliverable | Acceptance check |
| --- | --- | --- | --- |
| T58 | QA | Test signed release candidates and upgrades | Upgrade from the pilot with pending work and verify the outcome. |
| T59 | Release | Stage rollout and rehearse rollback | Pause expansion on a critical fault and verify the fallback. |
| T60 | Product | Review launch signals and schedule follow-up | Assign incident owners and record decisions for the next release. |
