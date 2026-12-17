# Re-Schedule · Wix app preview

Re-Schedule is a pocket planner for people whose days change. A student, shift worker or caregiver should be able to find the next useful action, choose how much effort to spend and check in quickly. Keep copy direct and kind. Praise showing up, treat rest neutrally and explain every point change.

## Creative direction

Use a field journal as the visual reference. A sprouting leaf identifies the app. The sun, warm hills and winding path in `valley.svg` set the scene for the day. The garden tree gains a leaf for each week with a completed habit. Previously earned leaves stay visible. Keep the art clear of controls and text. Give the task list priority in the first viewport.

### Reference studies

| Product | What informs this design |
| --- | --- |
| [Structured](https://structured.app/) | A compact week selector above a chronological list makes it easy to move between days. Group by flexible day windows here. |
| [Habitify](https://habitify.me/) | Separate checking in from analyzing history. Give each time window a clear heading and keep secondary counts quiet. |
| [Daylio](https://daylio.net/) | Give each energy choice a distinct expression, text label and equally sized tap area. Make the check-in optional. |
| [Streaks](https://streaks.app/) | Strong icon silhouettes and a clear change on completion make a quick tap legible. Preserve the ledger even after missed days. |
| [Finch](https://finchcare.com/) | Connect the illustrated scene to progress. Reserve the most expressive artwork for the garden and retain a simple daily checklist. |

## Foundations

| Semantic role | Value | Use |
| --- | --- | --- |
| Page | `#f9faf5` | Warm paper canvas |
| Surface | `#ffffff` | Lists, editing surfaces and navigation |
| Ink | `#183b30` | Titles and primary text |
| Action | `#175542` | Primary controls, focus and selected states |
| Muted | `#5b6c62` | Dates, estimates and explanatory text |
| Line | `#dce4db` | Dividers and decorative boundaries |

- Set editorial headings in Georgia, 32–48 px with a tight line height. Use Segoe UI and system sans-serif fallbacks at 14–18 px for controls, lists and copy. Use semibold action names, regular metadata and tabular figures for changing counts. Let names wrap.
- Space in steps of 4, 8, 12, 16, 20, 24 and 32 px. Reserve smaller steps for related labels, medium steps for row padding and larger steps for sections. Align the leading edge of headings, lists and artwork.
- Use 12 px corners on controls, 18 px on panels and 22 px on the main illustrated panel. Keep rows flat with light dividers. Use a faint shadow only for raised controls.
- Draw colored pictograms for habits and consistent line icons for interface actions. Pair them with text or accessible names. Keep decorative artwork out of the accessibility tree.

## Layout and interactions

Below 960 px use one column capped at 760 px. Keep labeled tabs fixed at the bottom with safe-area padding and enough trailing content space for the final action. From 960 px use horizontal header navigation, a flexible main column and a 320 px summary rail. Check 390, 768, 1440 and 1920 px widths and narrow layouts with larger text.

Show the date and first open habit early. Keep **Done** in the same position on each eligible row. Offer Full, Mini and Micro as equally valuable choices. Keep completed entries compact with visible undo. Separate a move for today from an edit to future repeats. Pair charts with plain-language totals. Provide a next action for empty, rest, offline and error states. Retain input when a save needs a retry.

Use 150–220 ms ease-out feedback for direct actions. Avoid delaying check-ins. Under reduced motion, update states immediately and omit decorative movement.

Target WCAG 2.2 AA. Use semantic buttons, labeled fields, visible keyboard focus, logical reading order and touch targets of at least 44 × 44 px where practical. Maintain 4.5:1 contrast for body text, 3:1 for large text and meaningful control boundaries. Accompany color with words or symbols. Announce completion and balance changes politely. Return focus to the triggering control after dialogs close.
