from pathlib import Path
import json,re
def get(p):return Path(p).read_text(encoding='utf8')
def put(p,t):Path(p).write_text(t,encoding='utf8')
def move(x):return int(x)+2 if int(x)>10 else int(x)
def sprint(s):
    return re.sub(r'\bS(\d+)(?:–(\d+))?',lambda m:'S'+str(move(m[1]))+('–'+str(move(m[2])) if m[2] else ''),s)
def edit(s,p,v):
    return s.replace(next(x for x in s.splitlines() if x.startswith(p)),v)
root='tools/phase-plan/'
d=json.loads(get(root+'plan.json'))
for p in d['pp']:
 p[2],p[3]=str(move(p[2])),str(move(p[3]))
d['pp'][5][1]='Reminders, Clover and migration'
d['pp'][5][4]='Check consent, weather fallback, migration and restore.'
d['pp'][6][4]='Review two weeks of use by ten invited testers.'
d['sprints'][10:10]=['Clover and energy planning','Weather and opt-in nudges']
jobs=d['jobs']
for j in jobs:j[2]=move(j[2])
for i,work,check in [
 (1,'Confirm the free pilot stack and scoring rules','Record consent defaults, day cutoff and migration policy.'),
 (2,'Map 38 frames and four companion additions','Walk through sign-in, weather, sync and recovery states.'),
 (3,'Capture the preview and test Clover fixtures','Verify a journal round trip, missed day and rain scenario.'),
 (4,'Build the Expo shell and Pages export','Check navigation, offline shell updates and large text.'),
 (5,'Set up Supabase migrations, Edge API and Cron','Test a private planner schema on PostgreSQL 17.'),
 (7,'Connect Google sign-in via Supabase Auth','Restrict enrollment to invited users and isolate sessions.'),
 (33,'Prepare the Pages pilot and device builds','Test a daily encrypted backup and verify account mapping.'),
 (34,'Observe ten users for two weeks','Review check-in time, return, nudge fatigue and acceptance.'),
 (41,'Merge Notion, meetings and proposed moves','Stale or partial coverage prevents automatic gap selection.'),
 (46,'Add wildlife, recovery and Clover summaries','The pet reads saved outcomes without rerolling a visit.'),
 (56,'Rehearse recovery and test Supabase limits','Measure storage, jobs, cached reads and recovery time.')]:
 jobs[i-1][4:6]=[work,check]
jobs[30:30]=[
['T61','P5',11,'Client','Add Clover preferences and Today preview','Hiding Clover keeps the planner usable.','C1 C2'],
['T62','P5',11,'Backend','Rank open times and optional habit sizes','Preserve manual sizes, rest and the repeat schedule.','-'],
['T63','P5',11,'QA','Race preview acceptance with a calendar change','A stale move needs review and earns no points.','-'],
['T64','P5',12,'Backend','Cache MET Norway hourly data by selected city','Honor expiry and ignore unavailable forecasts.','-'],
['T65','P5',12,'Client','Add weather consent and quiet delivery','Explain the change and show a manual alternative.','C3 C4'],
['T66','P5',12,'QA','Test revocation, duplicates and offline fallback','No city access after opt-out or second prompt on retry.','-']]
put(root+'phase0.json',json.dumps(d))
f='docs/planning/delivery-backlog.md'
s=sprint(get(f)).replace('Re-Schedule-Tracker.xlsx','Pilot-Tracker.xlsx')
s=s.replace('## Database and service work','''## Companion additions

The original 38 frames stay unchanged. These are new flows to prototype and test within existing screens. See the [Phase 0 walkthrough](../phase-0/README.md).

| State | Parent frames | Ticket | Check |
| --- | --- | --- | --- |
| C1 · Meet Clover | 09, 24 | T61 | Rename or hide the pet and preserve the planner. |
| C2 · My day | 09, 11, 16 | T61–63 | Choose an effort and approve one move without changing tomorrow. |
| C3 · Weather | 08, 24 | T64–66 | Ask for a city, credit the forecast and handle expiry. |
| C4 · Quiet reminders | 20, 22, 38 | T65–66, T46 | Silence nudges. Add read-only garden memories in S18. |

## Database and service work''')
s=edit(s,'| P5 |','| P5 | `reminder`, `legacy_import`, `suggestion`, `companion`, `habit_context`, `forecast_cache`, `daily_proposal` | Schedule bounded jobs with Cron, recheck consent in Edge Functions and reject expired daily proposals. Preserve audit history on cutover. |')
s=s.replace('## Sprint work items','## Sprint work items').split('## Sprint work items')[0].replace('S8 ships the local week, S15 adds Google and S16 adds Notion','S8 ships the local week, S15 adds Google and S16 adds Notion')
s+='## Sprint work items\n'
for i,n in enumerate(d['sprints'],1):
 items=[j for j in jobs if j[2]==i]
 s+=f'\n### S{i} · {n} · {items[0][1]}\n\n| Item | Lead | Deliverable | Acceptance check |\n| --- | --- | --- | --- |\n'
 for key,p,sp,owner,task,check,ids in items:s+=f'| {key} | {owner} | {task} | {check} |\n'
put(f,s.replace('`',chr(96)))
f='docs/planning/development-plan.md'
s=sprint(get(f)).replace('Re-Schedule-Tracker.xlsx','Pilot-Tracker.xlsx')
s=s.replace('## Planning assumptions','''## Phase 0 is active

[Phase 0 decisions and fixtures](../phase-0/README.md) · [Final hosting choice](pilot-hosting.md) · [Clover scheduling contract](../backend/companion.md)

The first ten invited users get an Expo mobile web pilot on Cloudflare Pages, with native verification progressing separately. The connected stack is TypeScript, Expo Router, React Native, Supabase Auth with Google, Supabase PostgreSQL, Edge Functions and Cron. Keep the free hosting target and avoid paid AI. Lifestyle support starts with self-chosen movement, rest, social, outdoor and wind-down routines. Energy, weather and the pet are independently optional.

## Planning assumptions''')
s=s.replace('20 sprints cover 40','22 sprints cover 44').replace('29-table','33-table')
for i in [40,37,36,35,33,32,31,29,28,27,25,24,23,22]:
 s=re.sub(r'(?<=week )'+str(i)+r'\b',str(i+4),s)
s=re.sub(r'Weeks (\d+)–(\d+)',lambda m:'Weeks '+str(int(m[1])+(4 if int(m[1])>22 else 0))+'–'+str(int(m[2])+(4 if int(m[2])>=22 else 0)),s)
s=s.replace('20 sprints','22 sprints').replace('S10–13','S10–13')
s=s.replace('Usable planner with local calendar views, weekly goals, reminders, history, export, deletion and safe migration','Weekly goals, history, reminders, Clover previews, weather fallback and safe migration')
s=s.replace('Decide identity vendor, environment ownership, distribution accounts and supported OS/browser versions.', 'Record Supabase Auth and free-tier constraints. Assign environment ownership and review distribution accounts, supported devices and browsers.')
s=s.replace('Backend creates a separate connected entry and worker with one shared domain layer.', 'Backend scaffolds Supabase Edge Functions for the API and short jobs, with Cron scheduling SQL settlement. Use a private planner schema. Deploy only static web assets to Cloudflare Pages after approval.')
s=s.replace('Use managed OIDC with PKCE','Use Supabase Auth with Google, PKCE, invitation checks')
s=s.replace('### P5 · Reminders, migration and pilot readiness','### P5 · Reminders, Clover, migration and pilot readiness')
s=s.replace('- Persist elapsed timer state','''- S10 covers timer and reminders. S11 introduces C1 and C2. S12 adds city weather and quiet delivery in C3 and C4. S13 rehearses migration and release. Two additional sprints add four weeks to the previous estimate. Preserve existing ticket IDs and use T61–66 for the new work.
- Start with a user-controlled daily preview. Keep eligible routines inside known free time and never invent a size. Review one change at a time. Revalidate prior to writing and explain a stale proposal. Limit Clover to in-app delivery until push permission and device checks pass.
- Cache MET Norway forecasts by chosen city, with attribution. Apply only to opted-in outdoor routines. Test failure, cancellation, midnight and two devices racing. Rain cannot change points or garden water. Until the live garden ships, suppress any pet claims about plants.
- Persist elapsed timer state''')
s=s.replace('two signed test builds.', 'the Pages web pilot. Test signed native candidates separately before enabling native-only features.')
s=s.replace('Recruit during S10–13','Recruit during S12–13').replace('Use consenting participants with changing schedules.', 'Invite ten consenting participants with changing schedules. Check whether Clover helps, pressures or interrupts them. Record accepted and dismissed proposals only with consent.')
s=s.replace('Complete frames 01–04','Complete frames 01–04')
s=s.replace('Use the [connector specification]', 'Re-run Clover’s gap search with real visible sources, honoring stale coverage. Use the [connector specification]')
s=s.replace('- Name the garden,','- Link Clover to saved plot and visit summaries in S18. A pet message never creates an event.\n- Name the garden,')
s=s.replace('Rehearse recovery within four hours with a 15-minute recovery point objective.', 'For Free, test encrypted daily exports and account restoration. Explain up to a day of loss. Verify the future four-hour recovery and 15-minute recovery point separately before promising them.')
s=s.replace('## Scope after launch','## Scope after launch').replace('No existing account, design service or production environment changes are part of this plan.', 'Future automatic scheduling requires separate opt-in, per-habit limits, history and immediate reversal. No production service is provisioned in Phase 0.')
put(f,s)
p=root+'tracker.mjs'
s=get(p).replace('plan.json','phase0.json').replace('Re-Schedule-Tracker.xlsx','Pilot-Tracker.xlsx')
s=s.replace('66','72').replace('st[0],what','p==="P0"?"Active":st[0],what').replace("cell(b,'F7','Planned')","cell(b,'F7','Active')").replace('[60,','[66,').replace('[59,','[65,')
s=s.replace("sprints","sprints")
put(root+'pilot.mjs',s)
