# Product requirements and habit rules

Re-Schedule is for people whose energy and schedule vary. The core measure is whether participants can set up one habit, choose a workable version, and check it in within 30 seconds once set up. Review completion time and retention in a private beta before broad rollout.

| Capability | Delivery | Acceptance criteria |
| --- | --- | --- |
| Full, Mini, Micro and focus | Browser preview | Three nonblank descriptions per habit. One to three encouraged. Every completed version earns equal credit. |
| Daily plan and windows | Browser preview | Morning, Afternoon, Evening, and Anytime are labels that guide the day. Users can check in in any window. |
| Calendar and start dates | Local scheduler | Switch between Week and Month, navigate dates, open each day's schedule, and add a daily habit starting on a chosen date. Future starts do not affect Momentum until the first scheduled day. |
| Energy and tier switching | Browser preview | Low selects Micro, Steady Mini, and High Full. Mini is the default before input. A manual size choice wins for that habit on that date. |
| Skips and undo | Browser preview | Optional Too tired, No time, Forgot, Wrong time, and Not feeling it reasons. Undo restores the preceding entry for five seconds. One current result per habit and date. |
| Progress and rest | Browser preview | Display the four Momentum bands, recent check-ins, and a manual pause. Keep history when a habit is archived. |
| Privacy and reliability | Local scheduler, then connected MVP | Docker PostgreSQL stores the local schedule when the API is available. The browser-only preview keeps a local journal. Both support export and clear. The connected release adds account export and deletion, cross-device isolation, and retryable offline sync. |
| Native reminders and rest | Phase 2 | Done, Do Micro Instead, and Bump to Later on supported phone notifications. Three days of inactivity suppress reminders. On return, offer one Micro goal. |
| Learning and weekly review | Phase 2 | Suggest Micro for five days after repeated skips or fatigue, suggest another time after recurring mistiming, and offer an optional level-up after sustained success. Sunday summarizes wins and offers one or two changes. |
| Calendar and sleep | Phase 3 | Over six hours of calendar busy time can enable Micro and suppress nonurgent nudges with opt-in. Offer open slots for rescheduling. Optional mobile sleep data can prefill the manual energy choice. |
| Insights and broader offline access | Phase 3 | Show completion mix and recurring skip tags. Expand offline support to habit edits and reconcile competing versions. |

## Momentum examples

Momentum is rounded completed opportunities divided by eligible opportunities, times 100. The four bands are In Flow (80–100), Building (55–79), Rebuilding (30–54), and Needs Lightening (0–29). Before there is an eligible result, show Getting started. Needs Lightening uses gentle language and links to habit adjustments.

- A habit made today starts with no score. A Micro completion today counts as one result and one opportunity. An explicit skip adds an opportunity with no completion. An opportunity still open today is not yet scored.
- In a full 14-day window with 11 completions, one skip, and two missing results, Momentum is 79. The sizes completed do not change it.
- The preview uses browser-local calendar dates. Advancing past midnight counts unfinished prior days. An unfinished opportunity on a paused day is excluded. Check-ins already made on the pause start date retain their credit, and the resume date is available for new check-ins.
- Moving a habit in a later release retains its occurrence ID. A completed occurrence cannot earn another point when a date changes. Keep the original recorded date and timezone for completed history.

## Consent and adaptation

Temporary daily protection requires opt-in. Permanent shifts to size or time window require explicit acceptance, with an explanation and a dismiss action. Manual size choices take precedence. Start with deterministic rules. Three consecutive skips are the first lightening trigger. Tune additional thresholds in the private beta using test cases that distinguish missed actions, opt-in protection, and explicit skips.
