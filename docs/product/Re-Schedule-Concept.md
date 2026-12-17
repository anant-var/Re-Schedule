# Re-Schedule
## 1. Product concept
Choose what you want to do today. Decide when as the day unfolds.

Re-Schedule is a mobile habit planner for people whose days change after they have made a plan. A student can fit reading around classes, a caregiver can walk when someone else is home, and a shift worker can choose different routines for different weekdays. The central commitment is small and specific: do one version of a chosen habit once on its scheduled day.

### One Monday in practice
Maya chooses Monday, Wednesday and Friday for a walk. She prefers Afternoon. On Monday it rains until dinner. When the rain stops, she opens Today, walks around the block and taps Done. Monday shows a completed walk. Wednesday still lists the walk under Afternoon.

### What the first release should deliver
- Plan a week by choosing the days each habit belongs on. Open Today to see what is due.
- Give each habit a preferred part of the day, or leave it open. A window helps organize the list and never blocks completion.
- Let people scale the effort to their energy and see progress carry forward after missed days.

### How to use this brief
This is a proposed product specification for design, implementation and pilot testing. It builds on the project's existing day windows and Full, Mini and Micro habit sizes. The starting balance of 100 replaces the percentage-based Momentum calculation in this proposal. The examples below describe intended behavior.

## 2. Planning a day
### Create a habit
Give it an action name such as "Read a book." Choose a start date and repeat days: daily, selected weekdays, or a single date. Choose Anytime, Morning, Afternoon or Night. Save a Full version and optionally add smaller versions. Preview the next scheduled date before saving.

### Two ways to organize habits
The date decides whether a habit belongs in Today. The window decides where it appears on that date. An optional category such as Health, Learning or Home describes its purpose and can be used to filter the list. Changing a category has no effect on timing or points.

### Example day plan
- Morning / Home: Water the balcony plants. Monday and Thursday. Check in whenever watering is finished that day.
- Afternoon / Health: Take a walk. Monday, Wednesday and Friday. Move today's preference to Night if plans change.
- Anytime / Learning: Read a book. Daily. Open the book on the commute or before bed.
- Night: Leave this section empty when nothing is planned. An empty window creates no obligation.

### Complete, move or rest
Tap Done beside a habit to record today's result. Changing its window keeps the same daily entry. Editing the recurring schedule changes future dates. A planned rest day excuses unfinished habits for that date and preserves earlier completions. Returning tomorrow opens the next day's plan automatically.

## 3. How points work
Everyone starts with 100 points. The proposed pilot values are +2 for a completion and -1 for an unfinished scheduled habit. They are design choices to test. The balance has a floor of zero and can grow above 100.

### Counting rules
- A completed habit earns +2 once per scheduled date. Full, Mini and Micro receive equal credit. Changing size after completion adds no points.
- Pending habits carry no deduction while the day is open. After the local day ends, each unfinished eligible habit costs 1 point. A skip counts as unfinished at day close.
- A planned rest day, an unscheduled date or a date before the habit starts carries zero cost. Rest can be selected while the date is open. It does not erase an already closed day.
- Undoing Done on the same day reverses its +2 and reopens that entry. Duplicate taps and sync retries reuse the same habit-and-date result. Closing a day twice must produce the same balance.

### A week with one walking habit
Monday: Maya completes Mini. 100 + 2 = 102. Tuesday: no walk scheduled, still 102. Wednesday: the walk remains unfinished at day close. 102 - 1 = 101. Friday: she completes Micro. 101 + 2 = 103. If Wednesday had been a planned rest day, Friday's balance would be 104.

### What the number means
The balance records a person's own history. Adding habits creates more opportunities to earn and lose points, so comparisons across people would be misleading. Show the reason for each change in a short history, for example "Wednesday walk: unfinished, -1." Keep the next available action visible even when the balance reaches zero.

## 4. Screens and interactions
### Today
Lead with the local date and the first open habit. Group due habits by window and keep Anytime visible. Each row shows an action, its chosen size and a Done control. Put completed items in a compact section with an undo action. When the schedule is empty, offer Add a habit. On a rest day, show when the plan resumes.

### Week and habit editor
Show seven dates with their scheduled habits so someone can spot a crowded day. Selecting a date opens that day's list. In the editor, distinguish "Move today" from "Edit repeat days." Preview which dates a recurring edit affects and preserve completed history when a habit is archived.

### Progress
Show the current balance, recent point changes and a weekly completion summary. Pair any chart with text such as "You did 4 of 6 planned habits; 2 were Micro." A missed day should lead directly back to the next available habit.

### Small versions of a habit
For "Take a walk," Full might mean 30 minutes outdoors, Mini one trip around the block, and Micro a walk to the end of the street. Let the person write versions that count for them. Keep the last chosen size available and allow a different choice at check-in.

### Interaction requirements
Keep Done reachable in one tap from Today. Announce completion and balance changes to screen readers. Use text alongside color for every status, respect system text size and reduced motion, and preserve a pending check-in if connectivity drops. A failed save should retain the person's input and offer Retry.

## 5. Pilot and next steps
### First-release acceptance checks
- Schedule reading for Tuesdays and Thursdays starting next week. It appears only on those dates, with no score change beforehand.
- Complete a Morning habit at night. It earns +2 once, including after a second tap or an offline retry. Tomorrow's preference remains Morning.
- Simulate a day with two completed habits and one unfinished habit. Starting at 100 yields 104 before close and 103 after close. Reopening the app keeps 103.
- Enable rest after one completion. Its +2 remains, and remaining unfinished entries cost zero. At a balance of zero, an ordinary missed day also leaves zero.

### Two additions worth testing
One priority for today: let the person mark one due habit as the day's focus. Place it first, retain its normal points and clear the priority at day end. Test whether this helps someone get started on a crowded day.

Weekly timing review: when the same habit is repeatedly completed in another window, ask "You usually walk at night. Move future walks to Night?" Show the observed pattern, offer Keep current time, and change future plans only after acceptance.

### Pilot questions and release decision
Ask people with variable schedules to plan three habits and use them for two weeks. Observe whether they can check in within 30 seconds, explain their latest score change and resume after a missed day. Ask specifically whether deductions made them avoid opening the app. These are pilot questions, not established outcomes.

Start with planning, check-ins, rest and an explainable balance. If people struggle to return after deductions, test a smaller penalty before adding reminders or recommendations. For an existing account, preserve check-in history and label the date its new balance starts at 100. Avoid converting a historical percentage directly into points.

## 6. Planning a flexible week

### 01 / Flexible weekly targets
Choose Specific days or Any days this week. For three walks, show progress as 2 of 3 and offer the next walk on any open day. Each distinct day earns +2 until the goal is met. Extra walks can be logged for history. Only the remaining shortfall costs points, once at week close. [Streaks](https://apps.apple.com/us/app/streaks/id963034692)

### How weekly scoring works
Use Monday through Sunday for the pilot. Cap the target at the number of available days when a habit starts midweek or the person takes rest. A day already completed remains eligible. Example: two walks toward a target of three earn +4; one outstanding walk costs 1 at week close. A starting balance of 100 ends at 103. Daily deductions apply only to fixed-date habits.

### 02 / Habit stacking
Offer an optional reminder after another habit is completed. After breakfast, suggest a walk regardless of the hour. Dismissing the suggestion leaves the walk open. Fire at most once per day and suppress the prompt when its target is already complete. [Habitify](https://intercom.help/habitify-app/en/articles/6113696-how-to-set-a-habit-stacking-reminders)

### 03 / Workload estimates
Allow a duration estimate for each size. Show estimated remaining effort by window. If Afternoon totals 45 minutes, changing a Full walk from 30 minutes to a 10-minute Mini brings the total to 25 minutes. Show unestimated items separately so the total stays honest. [Amazing Marvin](https://help.amazingmarvin.com/amazing-marvin/planning-ahead)

## 7. Fitting the actual day

### 04 / Adaptive reminders
Let people opt into reminders near the time they usually finish a habit. Until there is sufficient history, use their chosen reminder preference. Offer Done, Do Micro and Later today. Do Micro selects the smaller version; confirmation earns credit. Rest days and completed habits suppress pending prompts. [Streaks](https://apps.apple.com/us/app/streaks/id963034692)

### 05 / One-off tasks
Add a dated task such as Collect my parcel beside recurring habits in Today. Show a Task label. Completing, deferring or missing a task has zero effect on habit points. Let people move an unfinished errand to another date. [Habitica](https://habitica.com/static/faq)

### 06 / Energy and patterns
Offer an optional Low, Steady or High energy check-in. Suggest Micro, Mini or Full accordingly and always allow a different choice. The weekly review can say, for example, that three Micro walks happened on low-energy days. Skipping the energy question leaves the whole planner available. [Daylio](https://daylio.net/)

### 07 / Personal day boundary
Default to local midnight and offer a setting such as 4 a.m. A Tuesday 1 a.m. entry then belongs to Monday. Use the same boundary for check-ins, daily and weekly settlement, and rest. Boundary changes take effect after the current habit day closes; preserve previously recorded dates. [Amazing Marvin](https://help.amazingmarvin.com/en/articles/3670563-rollover-scheduled-tasks)

## 8. Tracking and encouragement

### 08 / Timers and automatic check-ins
Offer a timer for activities such as reading or stretching. Add optional health-data check-ins for supported activities after the manual workflow is reliable. A synced workout and a manual entry for the same walking habit and habit day produce one result. Revoking permission keeps manual tracking available. [Streaks](https://apps.apple.com/us/app/streaks/id963034692)

### 09 / Stay within a limit
Support a goal such as At most two coffees today. Let the person tally cups and explicitly confirm the daily outcome. No entries alone provide no evidence of success. A confirmed success earns normal credit; an eligible unfinished or exceeded daily goal receives the usual single deduction at close. [Streaks](https://apps.apple.com/us/app/streaks/id963034692)

### 10 / Private accountability
Invite one friend to see one selected habit and its progress. They can send encouragement. Keep other habits, energy notes and the overall balance private. Sharing starts off and can be revoked for each friend and habit. [HabitShare](https://habitshareapp.com/)

### 11 / A lasting keepsake
Offer an optional garden that gains a leaf in each week with at least one completed habit. Previously earned leaves remain visible after rest or missed days. This gives the person a durable record alongside their fluctuating balance. [Finch](https://finchcare.com/about-finch)

### 12 / Calendar history and export
Show Full, Mini, Micro, Rest, Missed and Unscheduled in a monthly habit calendar using text or symbols alongside color. For flexible goals, show weekly shortfalls in the weekly summary, since no particular day was missed. Export a readable PDF summary or a CSV of dated records. [Daylio](https://daylio.net/)

## 9. Delivery and release checks

### First release
Ship features 01-05 with the existing daily planner, 100 starting points, rest and point history. Pilot the configurable day boundary (07) in this release when recruiting shift workers; otherwise deliver it in the following release. Keep Full, Mini and Micro equally valuable.

### After the core planner
Add energy and patterns (06), the personal boundary if deferred (07), timers and optional health sync (08), limit goals (09), private sharing (10), the keepsake (11), and calendar history with exports (12). Introduce health sync after timers and manual check-ins pass duplicate-credit tests.

### Verify the first-release journey
Create a three-day weekly goal, complete it twice, then reopen the app after week close. Confirm a net gain of three points and one shortfall entry. Dismiss a stacked reminder and finish later. Check that switching habit size updates estimated effort and completing a one-off task leaves the balance unchanged.

### Verify later releases
Test 1 a.m. check-ins with a 4 a.m. boundary at both day and week rollover. Replay a health import after a manual check-in. Leave a limit log empty. Revoke a friend's access. Compare a calendar and its exported records. In each case check the saved result, visible status and points. Confirm a missed week preserves previous leaves.

### Pilot decision
Ask participants to explain one daily and one weekly score change and to find an open habit after missing a day. Record where reminders are dismissed repeatedly or estimates make planning harder. Use those observations to adjust defaults before widening rollout.
