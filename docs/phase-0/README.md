# Phase 0 · Pilot kickoff

**In progress · Sprint 1 · 16 December 2026**  
The first walkthrough starts with a person who has had a tiring day, still wants to take a walk and needs to fit it around an appointment. Test whether they can choose a smaller version, understand the suggestion, decline it or rest, and find the outcome later.

[Roadmap](../planning/development-plan.md) · [Frame assignments](../planning/delivery-backlog.md#screen-map) · [Hosting](../planning/pilot-hosting.md) · [Companion rules](../backend/companion.md) · [Synthetic journal](sample-journal.json)

| Active item | Evidence now | Still required |
| --- | --- | --- |
| T01 · Product | Pilot stack chosen. Scoring examples, defaults and migration assumptions below. | Review day close, rest, first use and the late offline draft with users. Record decisions before S2. |
| T02 · Design | 38 existing frames assigned to tickets. Four proposed additions C1–C4 have owners. | Walk through the route map, sketch missing states and validate large text, screen reader focus and reduced motion. |
| T03 · QA | Chromium walkthrough, validated browser export, synthetic journal round trip, energy and rain fixtures, reminder rules and local SQL checks. | Rehearse restore separately and confirm supported test devices. Run SQL on PostgreSQL 17. |

## Decisions for the first ten users

- Start with an invite-only, installable Expo web build on Cloudflare Pages. Keep TypeScript, React Native and Expo Router for Android and iOS. Persist the connected account in Supabase PostgreSQL behind Edge Functions. Use Supabase Auth with Google for sign-in, Cron for due work and separate consent for calendars. Target ₹0 monthly hosting on free plans. No subscriptions or cloud setup in this sprint.
- Client engineering owns the export, local IndexedDB and future native SQLite queue. Backend engineering owns schema changes, server secrets, invitations and restore drills. QA owns synthetic accounts and test devices. Product owns consent copy, support contact and approval for external access.
- Start with optional self-reported energy, user-defined durations and local appointments. Keep the pet, reminders, weather and each provider independently controllable. Require confirmation for each proposed move. The pet name, appearance, reminder frequency and scoring rules are working product choices for review.

## Walkthrough for product and design

Start with an empty account. Show the invitation, sign-in, first habit, recovery and disconnected states before entering Today. Leave the existing local demo on Calendar.

| Surface | Proposed behavior and review |
| --- | --- |
| Today 09 → create 10 → effort 11 → rest 12 → history 28 | Open Today after onboarding. The central Add control offers a habit, weekly target 13, task 14 or limit 15. Close the sheet back to the trigger. Try a Full-only habit, a duplicate tap and a failed save with a visible retry. Check that Undo remains reachable. |
| Calendar 01–08, 29–30 | Retain the date across views and desktop layouts. Walk through a crowded day, stale source, revoked grant and conflicting edits. Unknown availability blocks a move. A notification opens the relevant date or history if closed. |
| Personal settings and progress 16–19, 21–27 | Check the energy sheet, timer interruption, pending changes, account recovery, data export, deletion confirmation and permission refusal. Test a signed-out deep link. Keep the manual path working without GPS, camera, health, calendar or notification access. |
| Willowbrook 20, 31–38 | Visit after time away. Show at most one recovery action first. Distinguish pending water from settled water. Read the same visit twice. Pip remains a visitor and Clover is the companion. |

### Four new states to sketch

These are additions to the screen map. The original Figma frames are unchanged.

| State and owner | Draft copy or behavior | Acceptance |
| --- | --- | --- |
| C1 · Design · Today and Preferences | “I’m Clover. Want a hand planning today?” Offer rename, try and hide. | Hiding the pet keeps habits, ordinary reminders and the garden. |
| C2 · Client · Energy and Today | “Rain is forecast at five. Your five-minute walk fits at 6:15. Move just today’s walk?” | Move today, pick another time or keep the plan. Read back the selected time and size. No points for accepting. |
| C3 · Backend and design · Weather | “Choose a city to check rain before outdoor plans.” Off initially. Show source, forecast time and [attribution](../backend/companion.md#weather-adapter-for-the-free-pilot). | No GPS. Remove the saved city on opt-out. Keep manual planning available on outage. |
| C4 · Client and QA · Quiet reminders and garden | “Clover has a suggestion for today.” In the app, show a saved garden memory when available. | Off initially. Default one reminder per day once enabled, maximum two. Quiet from 21:00 to 08:00. Rest and dismissal suppress nudges. Reading never changes a plant. |

## Repeatable scenarios

Use local time in Asia/Kolkata for these examples. Each row is independent. The connected ledger is a specification for implementation in P2–P3.

| Person and clock | Actions | Expected result |
| --- | --- | --- |
| Weekday walker · 14–20 Dec 2026 | Start at 100. Finish Monday Full and Wednesday Micro. Miss Friday at close. | 100 → 102 → 104 → 103. A duplicate receipt adds zero. Rest after a completion preserves that credit and excuses unfinished items. |
| Shift worker · Tuesday 15 Dec, 01:00 | Use a 04:00 day boundary. Submit a Monday action and lose the reply. Retry after 04:00. | Original receipt belongs to Monday. A new Monday action after close returns `DAY_CLOSED` and stays visible as a draft. |
| Weekly goal · Sunday close | Goal of three distinct days, five available, two completed. Try the same completed date twice. | Two credits, one unit short at close. If only two days were available and both were completed, no deduction. |
| Low energy · Wednesday 16 Dec, 16:40 | Walk planned at 17:00. Micro lasts five minutes. Rain until 18:00, meeting from 18:00 to 18:15, dry until 19:00. | Preview 18:15–18:20. Without usable weather keep 17:00. If Micro is missing use the preferred size. With incomplete calendar coverage offer no move. |
| Returning gardener · saved visit | Reopen the same journal twice with a saved Pip visit and a blooming tree. | One memory. No extra wildlife, water, penalty or prompt. Use a still image with the same text when motion is reduced. |

## Evidence and handoff

On 16 December the local Chromium walkthrough passed calendar navigation, keyboard use, timed and flexible scheduling, effort selection, undo, reload, pause, export and clearing in a disposable profile. The [captured browser export](browser-export.json) passed snapshot validation. It contains three fictional habits and one Micro completion. Keep it for the S13 migration rehearsal. This run covers the existing web preview only.

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:api` from the repository root. The [policy tests](../../tests/companion.test.mjs) use synthetic data. The [policy prototype](../../src/shared/companion.ts) returns candidates for review. A future handler must suppress unchanged candidates, recheck revisions and persist an approved move. No live weather, push or calendar connection is involved.

The sample v1 journal has one Evening walk, a Monday Mini completion, a Tuesday miss and a Wednesday Low check-in. Validation and JSON round trip preserve **50% preview Momentum** on 16 December. For migration, keep an export, map Evening to Night and open the new ledger at 100. A database restore remains a separate exercise. The [rollback suite](../backend/verify.sql) passed locally on PostgreSQL 18. Verify the target version before adopting migrations.

For the sprint review, record platform, build, observer, outcome and follow-up for each walkthrough. Leave tickets active until reviewed. Hand S2 the approved flows, missing-state sketches, test-device list, synthetic fixtures and a decision on the late draft. T04 owns the client shell, T05 the private schema and T06 the calendar and garden prototypes. Before inviting real people, demonstrate account isolation, cross-device replay, recovery, erasure and a restored backup.
