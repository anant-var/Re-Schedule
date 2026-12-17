from pathlib import Path
import re, json, zipfile
def get(path): return Path(path).read_text(encoding='utf8')
def put(path,s): Path(path).write_text(s,encoding='utf8')
def sub(s,a,b):
    assert a in s, a
    return s.replace(a,b)
def line(s,prefix,new):
    return sub(s,next(t for t in s.splitlines() if t.startswith(prefix)),new)
a='docs/backend/'
p=a+'README.md'
s=get(p)
s=line(s,'**Decision','**Final pilot stack** — Expo SDK 58, React Native, TypeScript and Expo Router. Cloudflare Pages serves the static web app. Supabase Auth, Edge Functions, PostgreSQL and Cron run the connected pilot. Node remains the local preview and test runtime. Target ten invited users on free plans. Hosting decisions are final for the pilot. Deployment and live provider tests remain ahead.')
s=s.replace('[Visual architecture and UML]', '[Clover, energy and weather](companion.md) · [Visual architecture and UML]')
s=line(s,'| Managed identity','| Supabase Auth | Google sign-in with PKCE and session renewal. Require an invited account before provisioning. | Granting calendar access or planning permissions |')
s=line(s,'| Node API','| Supabase Edge Functions | Authenticate, authorize, validate, call one transaction per command and serve projections. Verify caller scopes separately for jobs and users. | Reserving persistent connections or polling in the read path |')
s=line(s,'| Node worker','| Supabase Cron and bounded jobs | Scheduled SQL closes days and leases due jobs. Short Edge handlers dispatch prompts and fetch calendar and city forecasts. | Duplicate domain rules or unlimited execution time |')
s=s.replace('| PostgreSQL | Ownership','| Supabase PostgreSQL | Ownership')
s=s.replace('Use a stateless API behind TLS, a private database with connection limits and a separately scaled worker.', 'Use a private planner schema, restricted pooled connections, TLS and server-only SQL access. Disable the Data API when unused. In this guide “worker” means a bounded scheduled invocation. Use one shared due-work schedule with an indexed scan and per-account catch-up on use.')
s=line(s,'Keep the local entry','Keep the localhost server isolated. Place the pilot HTTP and job adapters under `supabase/functions/`, migrations under `supabase/migrations/` and portable TypeScript policies outside the Expo route tree. The static app uses the authenticated function URL for logical /v1 routes. Never fall back from connected mode to the local journal. Keep sprites and timer ticks on the device. Consider a persistent Node consumer only if measured queue lag or runtime limits require it.')
s=s.replace('| Infrastructure |','| Companion | propose, accept, dismiss, canNudge, refreshCity, gardenMessage | companion, habit_context, forecast_cache, daily_proposal |\n| Infrastructure |')
s=s.replace('Begin a transaction with one checked-out pg client.', 'Begin one SQL transaction on a single checked-out pooled connection or call one transactional database function.')
s=s.replace('Keep web sessions in secure HttpOnly cookies with CSRF checks for cookie writes.', 'For the static web pilot keep short-lived bearer credentials in memory, require reauthentication after session loss and restrict allowed origins. Keep pending edits account-scoped through sign-in. Never cache authenticated HTTP responses in the public web shell.')
s=s.replace('Proposed beta objectives are p95 under 500 ms for cached range reads, closure within five minutes, 15-minute recovery point and four-hour restore time. Confirm by load and restore tests before launch. Encrypt transport and storage, keep point-in-time backups and rehearse isolated restores.', 'Pilot targets are cached p95 below 500 ms and closure within five minutes. Require daily encrypted off-site exports and isolated restoration tests, including identity mapping. Disclose up to one day of potential data loss with successful daily backups. A 15-minute recovery point and four-hour restore are future targets requiring separately verified infrastructure.')
s=s.replace('Add a separate connected server entry','Add the authenticated Edge entry')
s=s.replace('3. **Connect external calendars.**','Introduce Clover with manual energy, optional city forecasts and local schedule coverage before the ten-person pilot. After connectors launch, include their coverage in the same policy.\n\n3. **Connect external calendars.**')
s=s.replace('the five physical','the six physical')
put(p,s)
p=a+'calendar.md'
s=get(p).replace('The Node API reads PostgreSQL. A worker in the same codebase fetches provider data outside database transactions.', 'An authenticated Supabase Edge Function reads private PostgreSQL projections. Supabase Cron dispatches bounded Edge jobs for external reads outside database transactions. A worker here is one invocation. Cap pagination below runtime limits and request a smaller source on overflow.')
put(p,s)
p=a+'functions.md'
s=get(p).replace('on mobile. Set','on mobile and the static web client. Set')
s=s.replace('## Resource definitions','## Companion extensions\n\nSee [Clover contracts](companion.md) for C1–C4 additions to 09, 16, 20, 22, 24 and 38. Proposal decisions are owner-only daily actions, separate from weekly coaching.\n\n## Resource definitions')
put(p,s)
p=a+'diagrams.md'
s=get(p).replace('  subgraph Client','  Pages[Cloudflare Pages] -->|static PWA| App\n  subgraph Client').replace('OIDC[Identity provider]','OIDC[Supabase Auth with Google]').replace('API[Node HTTP API]','API[Supabase Edge API]').replace('Worker[Node worker]','Cron[Supabase Cron] --> Worker[Bounded Edge jobs]').replace('DB[(PostgreSQL)]','DB[(Supabase PostgreSQL)]').replace('  Worker --> Push','  Worker -->|city center only| MET[MET Norway]\n  Cron -->|settle in SQL| DB\n  Worker --> Push').replace('Encrypted recovery copies','Daily encrypted exports').replace('as Node API','as Edge API')
s=s.replace('## Physical ER diagram','''## UML sequence • Clover proposes a change

```mermaid
sequenceDiagram
  actor Person
  participant Today
  participant Edge
  participant DB as Supabase PostgreSQL
  Person->>Today: Low energy, opted into outdoor planning
  Today->>Edge: Request today's preview
  Edge->>DB: Read permissions, open slots, cached weather and garden
  Edge->>Edge: Rank eligible sizes and times, ignore stale weather
  Edge->>DB: Save a pending proposal with revisions
  Edge-->>Today: Reason, proposed time, expiry and options
  alt Keep plan
    Today->>Edge: Dismiss and silence this prompt
  else Accept
    Today->>Edge: Accept with operation key
    Edge->>DB: Lock, recheck and change this occurrence only
    DB-->>Today: Via Edge, receipt or stale preview
  end
```

## Physical ER diagram'''.replace('DB-->>Today: Via Edge, receipt or stale preview','DB-->>Edge: Receipt or stale preview\n    Edge-->>Today: Show the verified outcome'))
put(p,s)
p='docs/planning/pilot-hosting.md'
s=get(p).replace('**Recommendation for a private pilot,','**Approved stack for a private pilot,').replace('This is a proposed deployment choice.', 'This is the selected architecture.').replace('### Change from the original architecture','### Runtime decision').replace('The [backend proposal](../backend/README.md) assumes a persistent Node API and worker.', 'The [connected architecture](../backend/README.md) replaces the original persistent Node API and worker.').replace('## Deployment order','Clover uses deterministic local rules and the [MET Norway adapter](../backend/companion.md). Cache once per city and refresh only when due. Reminders use the shared jobs budget. No paid model or continuous location service is required.\n\n## Deployment order')
put(p,s)
p=a+'render.py'
s=get(p).replace('    /    10\'','    /    11\'').replace('One backend for 38 screens','The ten-person pilot').replace('Keep the current stack.','Serve the Expo web app on Cloudflare Pages.').replace('Node API + worker','Supabase Edge + Cron').replace('Two processes share application logic.', 'Short invocations share one database.').replace('PRIVATE APPLICATION','SUPABASE').replace('Node HTTP API','Edge Functions').replace('Node worker','Cron + Edge jobs').replace('Identity provider','Supabase Auth').replace('Sign-in, token issuance and rotating verification keys.','Google sign-in and token verification.').replace('Google, Notion, push delivery and a credential vault.','MET Norway, Google, Notion, push and a secret store.').replace('Scale the API and workers independently. Keep the database private, encrypted and recoverable from point-in-time backups.','Cloudflare Pages serves the web shell. Test daily encrypted off-site backups before allowing real journals.').replace('Snapshot worker','Snapshot job').replace("('Worker',1053)","('Cron job',1053)").replace("('API',443)","('Edge API',443)")
s=s.replace('c.save()', '''page(11,'11     /     Companion','Clover plans one day at a time','The pet reads saved garden memories. Only a confirmed action can change the plan. Weather has no effect on scoring.')
flow(55,203,275,'Personal context','Low energy, a five-minute Micro walk and a meeting from 6 to 6:15 pm.',1,110)
flow(55,403,275,'City forecast','MET Norway predicts rain at 5 pm. Use a fresh, shared forecast only with consent.',1,124)
flow(458,291,284,'Proposal policy','Find one open gap. Keep manual choices. Never edit the recurring schedule.',0,122)
flow(874,199,270,'Move today','At 6:15 pm the walk fits. Confirm and recheck before updating this occurrence.',0,118)
flow(874,408,270,'Keep my plan','Dismiss the suggestion. Leave the habit, points and watering unchanged.',2,118)
link([(330,258),(393,258),(393,320),(458,320)])
link([(330,463),(393,463),(393,384),(458,384)])
link([(742,320),(811,320),(811,258),(874,258)])
link([(742,384),(811,384),(811,467),(874,467)])
text(55,602,'Private settings and proposals   /   companion, habit_context, daily_proposal        Shared city data   /   forecast_cache',16,'b',green)
note('Quiet by default','One opt-in nudge per day by default. Pause on rest, honor quiet hours and keep manual planning available offline.')
c.save()''')
put(p,s)
