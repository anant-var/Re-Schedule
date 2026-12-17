# Re-Schedule interaction references

Reviewed 16 December 2026 · Applies to the [screen designs](../design/DESIGN.md) and [connected app proposal](backend/README.md).

**Start with one interaction.** Open a habit from Today, choose Micro, mark it done, then undo it. The row should stay recognizable throughout. The user should know immediately whether the action is pending, saved or reversed. A short animation can reinforce that change. The text and controls must still explain it when motion is off.

## What the six reels contribute

The links follow the original order. The observations below come from public captions and visible video frames. The applications and test values in this document are proposals for Re-Schedule. Treat them as implementation guidance pending device testing.

| Source | Observed in the reel | Where to try it |
| --- | --- | --- |
| [R1 · @uxui_shrut](https://www.instagram.com/reel/Dfrn-Wtoiri/) | A wearables page carries a two-color identity through type, product imagery and controls using deep burgundy and warm ivory. | Keep the planner anchored in forest green and paper. Reserve additional hues for information. |
| [R2 · @bendoescareer](https://www.instagram.com/reel/Df7ehKURrLy/) | The 19-principle caption connects movement to the touch point, allows interruption and recommends less motion for repeated actions. It also discusses keeping choices manageable. | Check-in, Undo, calendar view changes and effort selection. |
| [R3 · @ariakitjs](https://www.instagram.com/reel/DgVq7kDSK1N/) | A button inside a file card shows why equal corner radii can look uneven. The inset and border both affect the inner curve. | The selected calendar segment, inset buttons and sheet footers. |
| [R4 · @shiv.remastered](https://www.instagram.com/reel/DgsEoveSQFd/) | Two versions of the same dashboard compare a moving selection indicator, animated values, springs and expansion from the selected card. | Transfer the selection cue to the calendar. Be selective with points and chart motion. |
| [R5 · @charles.unemployed](https://www.instagram.com/reel/DfphRvFBx54/) | The examples use a clear focal point, extra space around touch targets, preparation before a movement and a small settling action after it. | A large Done target on Today and expressive pixel sprites during harvest. |
| [R6 · @theecommguy](https://www.instagram.com/reel/DgOXXIOtR2O/) | The examples include a confirmation pulse, expanding a selected item in place, an icon transition and immediate feedback during a server wait. The tenth item directs viewers to comment, so only the visible tips are considered. | Feedback on saving, opening details and waiting for sync. |

## Implementation order

| Priority | Flow and mockups | What the user sees | Acceptance check |
| --- | --- | --- | --- |
| First | [Today](../design/screens/09-Today.svg) → [Effort](../design/screens/11-Effort-&-check-in.svg) · R2, R5, R6 | Keep the selected size visible. Put Done within thumb reach. Show one clear state change in the tapped row. Keep Undo available during the transition. | Tap twice on a slow connection, then undo. No duplicate reward, lost focus or need to wait for animation. |
| First | [Week](../design/screens/02-Full-week.svg) → [Day](../design/screens/03-Day-timeline.svg) → [Agenda](../design/screens/04-Agenda.svg) · R1–R4 | Move one highlight to the chosen view. Keep the date, named sources and selected event. Preserve the time anchor where it exists. | Change views rapidly. The last selection wins and the highlight, heading and content agree. No full-grid entrance animation. |
| First | [Schedule conflict](../design/screens/08-Schedule-conflict.svg) · R2, R5 | Emphasize the two colliding items. Offer a short list of usable slots and an option to see more. Show which occurrence will move. | Selecting an alternative moves one local occurrence. The recurring plan and imported meeting stay unchanged. |
| Next | [Weekly review](../design/screens/18-Weekly-review.svg) and [point history](../design/screens/28-Point-history.svg) · R4, R6 | Highlight a confirmed change once. Show the final balance immediately and keep the explanation beside it. | Opening history, replaying a save or resuming the app never counts through intermediate scores or announces the reward again. |
| Next | [Harvest](../design/screens/32-Harvest.svg), [visitor](../design/screens/35-Friendly-visitor.svg) and [return](../design/screens/36-A-fresh-start.svg) · R2, R5, R6 | Let a ripe carrot lift, arc toward the basket and settle. A leaf can follow slightly later. Keep the other beds still during the reward. | The final inventory, journal entry and next action are identical after skipping motion, reopening or retrying. |

## Values to prototype

### Color and touch · R1, R2, R5

Use the [existing palette](../design/DESIGN.md#visual-foundations). Forest ink `#193B32` on paper `#FAFBF7` carries the content. Action green `#185A45` marks the primary action. A calendar source can carry its own tint next to a name or symbol. A selected date needs its own shape and a spoken selected state. Leave the garden illustration free to use its seasonal palette.

At the design width of 390, two 20-unit margins leave 350 units for seven day columns of 50. Make the whole day cell tappable. On narrow screens where seven 44-unit targets will no longer fit, provide the selected day’s events as large rows below the grid. Avoid overlapping invisible hit areas. Keep a text alternative to dragging an event.

### Nested corners · R3

For a close-fitting inset with uniform spacing, start with concentric curves. Count the outer border once. For a roomy gap, the reel shows a practical floor of half the outer radius. In the same layout units throughout, the example becomes **inner radius = max(outer radius ÷ 2, outer radius − border − padding)**.

| Example | Outer radius | Border | Padding | Inner radius |
| --- | ---: | ---: | ---: | ---: |
| Tight inset in the reel | 12 | 0 | 4 | 8 |
| Wide inset in the reel | 12 | 1 | 14 | 6 |
| Proposed grouped control | 16 | 1 | 3 | 12 |

Use this as a visual check when two curved edges visibly follow one another. Independent buttons can keep their own shape. Check unequal insets by eye. Avoid introducing another container just to use the formula.

### Motion and confirmation · R2, R4, R5, R6

| Interaction | Default prototype | Reduced motion |
| --- | --- | --- |
| Selection | Change the selected state immediately. Let the highlight travel for 150 ms, easing out. Change direction from its current position if interrupted. | Switch the fill and label instantly. |
| Open a habit | Use a 180–200 ms sheet transition connected to the selected row. Restore focus to the trigger on close. | Present the sheet immediately with the same heading and focus order. |
| Save a check-in | Acknowledge the tap immediately. Allow one 150 ms checkmark change on confirmation. Keep text and row height stable. | Replace the icon and state text in place. Announce the result once. |
| Garden event | Play the short sprite sequence once per new event key. Show the result and make the next action available immediately. | Show the final still and plain-language event summary. |

These values refine the project's 150–200 ms range. The reels' timing suggestions are heuristics. Never introduce an artificial wait to hit a duration. Keep repeated calendar actions quiet. Skip blur, bouncing numbers and replayed celebrations if they obscure state.

## Developer handoff

**Current web preview.** Start with the view switch and day buttons in [Calendar](../src/workbench/calendar.web.tsx) and [calendar styling](../src/workbench/calendar.css). Check the habit row and action dialog in [Workbench](../src/workbench/workbench.web.tsx) with [its styles](../src/workbench/workbench.css). Use the existing journal's save status and Momentum calculation here. The native [Workbench](../src/workbench/workbench.tsx) currently points users to the browser preview.

**Connected app.** Keep presentation separate from the [API contract](backend/functions.md#worked-contract) and [garden settlement rules](backend/README.md#garden-rules). Reuse the same operation ID when retrying. Only confirmed results change the displayed server balance. Derive animation from the committed change and keep it out of scoring logic.

| Scenario | Expected outcome in the connected app |
| --- | --- |
| Tap Micro while offline | Show “Pending sync” and retain the command. Leave the confirmed balance and stored water unchanged. |
| The server accepts a credited check-in but the reply is lost | Retry with the same key. Show a single +2 result and provisional water. A repeated receipt produces no second pulse or announcement. |
| Undo before day close | Reverse the credited change once and remove pending care. The user can act while the previous transition is settling. |
| A new offline action arrives after the day closes | Keep the draft visible with an explanation. Never silently transfer the action to today. |
| Return to Willowbrook after an absence | Read the saved visit outcome. Show the affected bed and recovery action first. Reopening cannot trigger another loss for that visit. |

**Before shipping.** Check the web build with keyboard input and large text. On iOS and Android, test the same interactions with the system motion setting enabled and disabled, a screen reader and a slow connection. The last selected date, announced balance and saved garden must agree across those runs. See the [garden motion notes](../design/garden/Design-notes.md#motion) for the sprite treatment.
