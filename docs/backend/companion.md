# Clover and everyday routines

Clover is the working name for a renameable pixel dormouse who lives by the potting bench. Pip remains a garden visitor. Clover can appear in Today before the user creates a garden. Hiding the pet leaves the standard planner, opted-in habit reminders and all saved plants usable. There is no feeding obligation for the companion.

## One day in the product

1. On Today, choose Low, Steady, High or skip. Low suggests the user's Micro version when defined. If the walk is normally 30 minutes, a five-minute Micro walk earns the same eligible credit. A manual choice wins.
2. The 5 pm walk has rain forecast. A meeting covers 6–6:15 pm. Clover offers “Rain is forecast at five. Your five-minute walk fits at 6:15. Move just today’s walk?” Show **Move today**, **Pick another time** and **Keep my plan**. Explain the forecast source and last update. Leave tomorrow unchanged.
3. A reminder can say “Clover has a suggestion for today” on the lock screen. Show the reason only inside the app. A completed walk gets one normal receipt. “Your carrots will get water when your day closes” describes pending care. Reversal cancels it.
4. On return, Clover reads the saved garden result. “Pip stopped by. One carrot went missing, and the apple tree is in bloom.” Provide a journal link and a feeder action. A garden message cannot spend water or trigger a new visit.

Use ordinary optional routines for movement, meals, getting outside, a wind-down routine, taking breaks and social connection. Let someone choose one to start. Use self-reported energy and personally chosen activity versions. No diagnosis, sleep inference, calorie targets, medical alerts or weather safety claims. Never assign points to energy, animal care, opening notifications or accepting advice. Declining a proposal leaves the original habit’s ordinary rules intact. Always offer rest.

## Deployment and contracts

Authenticated calls use the logical `/v1` routes in [functions.md](functions.md). Map them through the Supabase Edge Function for the planner. Keep the private planner schema behind server-side role checks. The [Phase 0 policy](../../src/shared/companion.ts) is pure TypeScript with synthetic inputs. Live handlers, queues and the companion UI follow in later sprints.

| Endpoint | Request and result |
| --- | --- |
| GET or PUT /me/companion | Enable, rename, opt into nudges and weather separately, choose a city from a curated list and set local quiet hours. Never send a city when consent is off. |
| PUT /habits/{id}/context | Allow daily suggestions for this habit and mark outdoor exposure. Only open, opted-in habits participate. |
| GET /days/{day}/companion | Return saved proposals, freshness, the relevant confirmed garden snapshot and pending care. Reading has no reward, scheduling or wildlife side effects. |
| POST /days/{day}/proposals | Build candidates from the account’s active day. Return zero or more proposals with reason codes, occurrence revision, proposed size, instant and expiry. Return review reasons for unresolved habits. |
| POST /proposals/{id}/decision | Accept or dismiss under a new operation key and expected revision. One acceptance can change only one open occurrence and its future prompts. Same operation replays the receipt. A stale one requires a fresh preview. |
| Scheduled jobs | Cron handles due work. Edge handlers fetch city weather or dispatch a reminder outside database locks. Verify service credentials and lease ownership. No client-callable send endpoint. |

### Decision and failure rules

- Convert instants to elapsed minutes on a shared timeline using the stored day boundary and zone. Respect the personal activity window, current time, close, completed items, manual locks, busy intervals and previously reserved slots. Validate bounded durations. Process focus first, then earlier preferred times, then stable IDs. The prototype expects this ordering. Remove each proposed habit’s own old interval from busy time while retaining other commitments. Recheck conflicts on acceptance.
- Prefer the manual size, then the available energy-mapped size, then the existing preferred size. Ask if duration is unknown. Preserve a feasible planned time. Otherwise try the first gap. If rain is forecast over that candidate and the habit is outdoor, prefer a fully covered rain-free gap. Rain is a convenience preference. If there is no better slot, retain the candidate and offer manual editing. No free slot or incomplete connected calendar coverage means review only. Never describe an unknown slot as free. Suppress unchanged proposals.
- Keep the editable preview separate from the recurring rule. No automatic writes in the pilot. If requested later, trial per-habit automatic moves only with explicit limits, an audit entry and immediate reversal. No provider writes, health imports from weather or automatic completions.
- Persist one active `daily_proposal` per occurrence, distinct from weekly `suggestion`. Under the account lock, compare day, state, account, revision and digest of energy, profile, habit context, busy snapshot and weather version. Expire by proposed start, day close, weather expiry or the preview time limit, whichever comes first. Recheck all before acceptance and dispatch. Return STALE_PROPOSAL if changed. Apply using the same one-day move transaction as the planner. Revoke outstanding jobs and clear weather-derived suggestions on opt-out. Preserve manual edits.
- Default nudges off, one per habit day when enabled, hard cap two per account across devices. Quiet period defaults to 21:00–08:00 local. Skip rest, inactivity suppression, dismissed, completed, revoked and archived items. A pet prompt replaces a matching ordinary prompt, with one logical delivery key across channels. Reserve the daily budget under the account lock via `nudged_at` and a unique job. Retry delivery against the same reservation and recheck consent. Suppress cross-device duplicates where possible. Use in-app messages first. On [iOS and iPadOS web](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) offer push only from a supported Home Screen installation after a user gesture. Use generic text outside the app. Denial leaves an in-app suggestion.
- The garden summary reads existing plots, dry days, stored water, visitors and memories. Send no separate loss warning. Keep visual rain cosmetic. Real rain never changes virtual water, dryness, points or the right to rest. Use one short sprite cue with readable text and an equivalent reduced-motion still.

### Weather adapter for the free pilot

Use [MET Norway Locationforecast 2.0](https://api.met.no/weatherapi/locationforecast/2.0/documentation) with the compact forecast. Use an allowlisted city’s fixed center rounded to two decimals. Keep the pilot to a small curated set selected by testers. Do not request GPS, background location or a home address. An Edge Function sends only city-center coordinates and a real, identifying application User-Agent with a support contact. No device identifiers, personal data or habit details go to the provider. Set the contact before enabling live requests.

Cache one normalized hourly series per city in `forecast_cache`. Interpret timestamped `next_1_hours.details.precipitation_amount` in mm, treating absent data as unknown. Coalesce refresh jobs per opted-in city. Observe [provider terms](https://api.met.no/doc/TermsOfService) and [cache headers](https://api.met.no/doc/GettingStarted). Never refresh before Expires. Revalidate using Last-Modified and If-Modified-Since, extend freshness on a valid 304, and back off with jitter on failures. Do not use stale forecast data for decisions. Drop unused city caches after expiry and delete the account-to-city link on opt-out. Forecast accuracy varies within a city.

Display “Hourly forecast adapted from [MET Norway](https://api.met.no/weatherapi/locationforecast/2.0/documentation), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Re-Schedule selects time windows.” Follow [credit requirements](https://api.met.no/doc/License). No paid AI service or paid weather subscription is planned. Availability is best effort. If the service is down, retain energy-only planning and ordinary reminders.

### Rollout evidence

Test consent off, city removal while fetching, partial coverage, DST and boundary changes, overlapping events, two-device acceptance, dismissed and duplicate reminders, revoked push access, stale forecasts and returning after a long absence. Review adoption, dismissals and unwanted nudges with consenting testers. Avoid storing personal forecast histories, private event titles or raw energy text in analytics. Disable weather or pet delivery independently if reliability or comfort suffers.
