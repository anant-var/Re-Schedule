-- Re-Schedule connected target, PostgreSQL 17+. Design baseline, separate from public.journal.
-- Install once on a disposable database via psql -v ON_ERROR_STOP=1 -1 -f schema.sql.
-- No credentials, seed accounts, app roles or grants are created.
CREATE SCHEMA planner;
REVOKE ALL ON SCHEMA planner FROM PUBLIC;
SET LOCAL search_path = planner, pg_catalog;

CREATE TABLE account (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issuer text NOT NULL, subject text NOT NULL,
  state text NOT NULL DEFAULT 'active' CHECK (state IN ('active','deleting')),
  scoring_from date NOT NULL,
  next_close_at timestamptz NOT NULL,
  sync_version bigint NOT NULL DEFAULT 0 CHECK (sync_version >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (issuer,subject)
);
CREATE INDEX account_close_due ON account(next_close_at) WHERE state='active';

-- Latest effective row wins. Day snapshots preserve past boundaries.
CREATE TABLE day_policy (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  effective_from date NOT NULL, zone text NOT NULL CHECK (btrim(zone)<>''),
  boundary_minutes smallint NOT NULL DEFAULT 0 CHECK (boundary_minutes BETWEEN 0 AND 1439),
  PRIMARY KEY(account_id,effective_from)
);
CREATE TABLE device (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  platform text NOT NULL CHECK (platform IN ('ios','android','web')),
  push_secret_ref text UNIQUE, revoked_at timestamptz,
  PRIMARY KEY(account_id,id)
);
CREATE TABLE operation (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  id uuid NOT NULL, request_digest text NOT NULL, kind text NOT NULL,
  receipt jsonb NOT NULL, committed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(account_id,id)
);
-- Each committed account version contains one complete list of changed keys.
CREATE TABLE change_batch (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  version bigint NOT NULL CHECK (version>0),
  changes jsonb NOT NULL CHECK (jsonb_typeof(changes)='array'),
  committed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(account_id,version)
);
CREATE TABLE job (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(), kind text NOT NULL, dedupe_key text NOT NULL,
  args jsonb NOT NULL DEFAULT '{}', run_at timestamptz NOT NULL,
  state text NOT NULL DEFAULT 'ready' CHECK (state IN ('ready','leased','done','dead','cancelled')),
  lease_until timestamptz, lease_id uuid, attempts integer NOT NULL DEFAULT 0 CHECK(attempts>=0),
  last_error_code text,
  CHECK ((state='leased') = (lease_until IS NOT NULL AND lease_id IS NOT NULL)),
  PRIMARY KEY(account_id,id), UNIQUE(account_id,kind,dedupe_key)
);
CREATE INDEX job_ready ON job(run_at,id) WHERE state='ready';
CREATE INDEX job_expired ON job(lease_until) WHERE state='leased';
CREATE TABLE legacy_import (
  account_id uuid PRIMARY KEY REFERENCES account ON DELETE CASCADE,
  digest text NOT NULL, revision integer NOT NULL CHECK(revision>=0),
  id_map jsonb NOT NULL, pause_intervals jsonb NOT NULL,
  imported_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE habit (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('habit','limit')),
  starts_on date NOT NULL, archived_on date,
  revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
  last_size text CHECK(last_size IN ('Full','Mini','Micro')),
  CHECK(archived_on IS NULL OR archived_on>=starts_on),
  PRIMARY KEY(account_id,id)
);
CREATE TABLE habit_rule (
  account_id uuid NOT NULL, habit_id uuid NOT NULL, effective_from date NOT NULL,
  name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 80), category text,
  cadence text NOT NULL CHECK(cadence IN ('daily','weekdays','once','flex')),
  iso_mask smallint, weekly_target smallint,
  preferred_window text NOT NULL CHECK(preferred_window IN ('Morning','Afternoon','Night','Anytime')),
  preferred_time time, limit_max integer CHECK(limit_max>=0), unit text,
  CHECK ((cadence='weekdays')=(iso_mask IS NOT NULL)),
  CHECK (iso_mask BETWEEN 1 AND 127),
  CHECK ((cadence='flex')=(weekly_target IS NOT NULL)),
  CHECK (weekly_target BETWEEN 1 AND 7),
  CHECK ((limit_max IS NULL)=(unit IS NULL)),
  PRIMARY KEY(account_id,habit_id,effective_from),
  FOREIGN KEY(account_id,habit_id) REFERENCES habit ON DELETE CASCADE
);
CREATE TABLE habit_size (
  account_id uuid NOT NULL, habit_id uuid NOT NULL, effective_from date NOT NULL,
  size text NOT NULL CHECK(size IN ('Full','Mini','Micro')),
  description text NOT NULL CHECK(length(btrim(description)) BETWEEN 1 AND 180),
  minutes smallint CHECK(minutes BETWEEN 1 AND 1440),
  PRIMARY KEY(account_id,habit_id,effective_from,size),
  FOREIGN KEY(account_id,habit_id,effective_from) REFERENCES habit_rule ON DELETE CASCADE
);
CREATE TABLE habit_day (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  day date NOT NULL, zone text NOT NULL, boundary_minutes smallint NOT NULL CHECK(boundary_minutes BETWEEN 0 AND 1439),
  opens_at timestamptz NOT NULL, closes_at timestamptz NOT NULL, settled_at timestamptz,
  resting boolean NOT NULL DEFAULT false, energy text CHECK(energy IN ('Low','Steady','High')),
  revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
  CHECK(closes_at>opens_at AND (settled_at IS NULL OR settled_at>=closes_at)),
  PRIMARY KEY(account_id,day)
);
-- Materialize only opened days. Future calendar cells are projections.
CREATE TABLE occurrence (
  account_id uuid NOT NULL, habit_id uuid NOT NULL, day date NOT NULL, rule_from date NOT NULL,
  chosen_size text, day_window text NOT NULL CHECK(day_window IN ('Morning','Afternoon','Night','Anytime')),
  planned_at timestamptz, focus boolean NOT NULL DEFAULT false,
  tally integer CHECK(tally>=0), revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
  CHECK(rule_from<=day),
  PRIMARY KEY(account_id,habit_id,day),
  FOREIGN KEY(account_id,day) REFERENCES habit_day ON DELETE CASCADE,
  FOREIGN KEY(account_id,habit_id,rule_from) REFERENCES habit_rule ON DELETE CASCADE,
  FOREIGN KEY(account_id,habit_id,rule_from,chosen_size) REFERENCES habit_size ON DELETE CASCADE
);
CREATE UNIQUE INDEX one_daily_focus ON occurrence(account_id,day) WHERE focus;
CREATE INDEX occurrence_by_day ON occurrence(account_id,day,habit_id);
CREATE TABLE checkin (
  account_id uuid NOT NULL, habit_id uuid NOT NULL, day date NOT NULL,
  action_id uuid NOT NULL, result text NOT NULL CHECK(result IN ('done','skipped','exceeded')),
  source text NOT NULL CHECK(source IN ('manual','timer','push','health','legacy')),
  source_key text, reason text, logged_at timestamptz NOT NULL, undone_at timestamptz,
  detail jsonb NOT NULL DEFAULT '{}',
  CHECK(source<>'health' OR source_key IS NOT NULL),
  PRIMARY KEY(account_id,action_id), UNIQUE(account_id,action_id,habit_id,day),
  FOREIGN KEY(account_id,habit_id,day) REFERENCES occurrence ON DELETE CASCADE
);
CREATE UNIQUE INDEX one_live_result ON checkin(account_id,habit_id,day) WHERE undone_at IS NULL;
CREATE UNIQUE INDEX one_health_sample ON checkin(account_id,source_key) WHERE source='health';
CREATE TABLE week_result (
  account_id uuid NOT NULL, habit_id uuid NOT NULL, monday date NOT NULL CHECK(extract(isodow FROM monday)=1),
  target smallint NOT NULL CHECK(target BETWEEN 1 AND 7),
  available smallint NOT NULL CHECK(available BETWEEN 0 AND 7),
  completed smallint NOT NULL CHECK(completed BETWEEN 0 AND available),
  shortfall smallint GENERATED ALWAYS AS (greatest(0,least(target,available)-completed)) STORED,
  settled_at timestamptz NOT NULL,
  PRIMARY KEY(account_id,habit_id,monday),
  FOREIGN KEY(account_id,habit_id) REFERENCES habit ON DELETE CASCADE
);
-- Append-only under the service role. The requested delta may be clipped at zero balance.
CREATE TABLE point_entry (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  seq bigint GENERATED ALWAYS AS IDENTITY,
  day date NOT NULL, habit_id uuid, action_id uuid, monday date,
  reason text NOT NULL CHECK(reason IN ('opening','done','undo','miss','shortfall')),
  delta integer NOT NULL, balance_after bigint NOT NULL CHECK(balance_after>=0),
  posted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(account_id,seq),
  FOREIGN KEY(account_id,habit_id) REFERENCES habit ON DELETE CASCADE,
  FOREIGN KEY(account_id,action_id,habit_id,day) REFERENCES checkin(account_id,action_id,habit_id,day) ON DELETE CASCADE,
  FOREIGN KEY(account_id,habit_id,monday) REFERENCES week_result ON DELETE CASCADE,
  CHECK ((habit_id IS NULL)=(reason='opening')),
  CHECK ((action_id IS NOT NULL)=(reason IN ('done','undo'))),
  CHECK ((monday IS NOT NULL)=(reason='shortfall')),
  CHECK ((reason='opening' AND delta=100 AND balance_after=100) OR
         (reason='done' AND delta=2) OR (reason='undo' AND delta=-2) OR
         (reason='miss' AND delta IN (-1,0)) OR (reason='shortfall' AND delta BETWEEN -7 AND 0))
);
CREATE UNIQUE INDEX single_opening ON point_entry(account_id) WHERE reason='opening';
CREATE UNIQUE INDEX action_credit ON point_entry(account_id,action_id,reason) WHERE action_id IS NOT NULL;
CREATE UNIQUE INDEX daily_penalty ON point_entry(account_id,habit_id,day) WHERE reason='miss';
CREATE UNIQUE INDEX weekly_penalty ON point_entry(account_id,habit_id,monday) WHERE reason='shortfall';
CREATE TABLE task (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 160), category text,
  due_on date NOT NULL, day_window text NOT NULL CHECK(day_window IN ('Morning','Afternoon','Night','Anytime')),
  planned_at timestamptz, remind_at timestamptz, minutes smallint CHECK(minutes BETWEEN 1 AND 1440),
  done_at timestamptz, revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
  PRIMARY KEY(account_id,id)
);
CREATE INDEX task_plan ON task(account_id,due_on);

CREATE TABLE reminder (
  account_id uuid NOT NULL, habit_id uuid NOT NULL,
  enabled boolean NOT NULL DEFAULT false, preferred_time time, adaptive boolean NOT NULL DEFAULT false,
  after_habit_id uuid, revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
  CHECK(after_habit_id<>habit_id),
  CHECK(NOT enabled OR preferred_time IS NOT NULL OR after_habit_id IS NOT NULL),
  PRIMARY KEY(account_id,habit_id),
  FOREIGN KEY(account_id,habit_id) REFERENCES habit ON DELETE CASCADE,
  FOREIGN KEY(account_id,after_habit_id) REFERENCES habit ON DELETE CASCADE
);
CREATE TABLE health_link (
  account_id uuid NOT NULL, habit_id uuid NOT NULL, provider text NOT NULL,
  granted_at timestamptz NOT NULL, revoked_at timestamptz,
  PRIMARY KEY(account_id,habit_id,provider),
  FOREIGN KEY(account_id,habit_id) REFERENCES habit ON DELETE CASCADE
);
CREATE TABLE suggestion (
  account_id uuid NOT NULL, habit_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(),
  monday date NOT NULL, kind text NOT NULL, proposal jsonb NOT NULL, evidence jsonb NOT NULL,
  habit_revision bigint NOT NULL, state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','accepted','dismissed','stale')),
  PRIMARY KEY(account_id,id), UNIQUE(account_id,habit_id,monday,kind),
  FOREIGN KEY(account_id,habit_id) REFERENCES habit ON DELETE CASCADE
);
CREATE TABLE share_grant (
  account_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), habit_id uuid NOT NULL,
  viewer_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  state text NOT NULL CHECK(state IN ('invited','active','revoked')), expires_at timestamptz,
  revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
  CHECK(account_id<>viewer_id),
  PRIMARY KEY(account_id,id), UNIQUE(account_id,habit_id,viewer_id),
  FOREIGN KEY(account_id,habit_id) REFERENCES habit ON DELETE CASCADE
);
CREATE INDEX share_view ON share_grant(viewer_id,state);
CREATE TABLE encouragement (
  account_id uuid NOT NULL, grant_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(),
  phrase text NOT NULL CHECK(phrase IN ('cheer','well_done','with_you')), sent_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(account_id,id),
  FOREIGN KEY(account_id,grant_id) REFERENCES share_grant ON DELETE CASCADE
);

CREATE TABLE connection (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE, id uuid NOT NULL DEFAULT gen_random_uuid(),
  provider text NOT NULL CHECK(provider IN ('google','notion')),
  external_account text NOT NULL, secret_ref text UNIQUE,
  state text NOT NULL CHECK(state IN ('active','reconnect','revoked')),
  generation bigint NOT NULL DEFAULT 1 CHECK(generation>0),
  PRIMARY KEY(account_id,id), UNIQUE(account_id,provider,external_account)
);
CREATE TABLE calendar_source (
  account_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), connection_id uuid NOT NULL,
  external_key text NOT NULL, name text NOT NULL, date_property text, visible boolean NOT NULL DEFAULT true,
  synced_at timestamptz, covered_from date, covered_until date,
  revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
  CHECK((covered_from IS NULL)=(covered_until IS NULL) AND (covered_from IS NULL OR covered_until>covered_from)),
  PRIMARY KEY(account_id,id), UNIQUE(account_id,connection_id,external_key),
  FOREIGN KEY(account_id,connection_id) REFERENCES connection ON DELETE CASCADE
);
CREATE TABLE calendar_item (
  account_id uuid NOT NULL, source_id uuid NOT NULL, external_key text NOT NULL,
  title text NOT NULL, starts_at timestamptz, ends_at timestamptz, start_date date, end_date date,
  busy boolean NOT NULL DEFAULT true, url text, metadata jsonb NOT NULL DEFAULT '{}',
  CHECK ((starts_at IS NOT NULL AND ends_at IS NOT NULL AND ends_at>starts_at AND start_date IS NULL AND end_date IS NULL)
      OR (start_date IS NOT NULL AND end_date IS NOT NULL AND end_date>start_date AND starts_at IS NULL AND ends_at IS NULL)),
  PRIMARY KEY(account_id,source_id,external_key),
  FOREIGN KEY(account_id,source_id) REFERENCES calendar_source ON DELETE CASCADE
);
CREATE INDEX timed_items ON calendar_item(account_id,starts_at,ends_at) WHERE starts_at IS NOT NULL;
CREATE INDEX dated_items ON calendar_item(account_id,start_date,end_date) WHERE start_date IS NOT NULL;

CREATE TABLE garden (
  account_id uuid PRIMARY KEY REFERENCES account ON DELETE CASCADE,
  name text NOT NULL, gentle boolean NOT NULL DEFAULT false, wildlife boolean NOT NULL DEFAULT true,
  protected boolean NOT NULL DEFAULT false, barrel smallint NOT NULL DEFAULT 0 CHECK(barrel BETWEEN 0 AND 3),
  dry_days smallint NOT NULL DEFAULT 0 CHECK(dry_days BETWEEN 0 AND 4),
  loss_since_visit boolean NOT NULL DEFAULT false, last_visit date,
  active_weeks integer NOT NULL DEFAULT 0 CHECK(active_weeks>=0), revision bigint NOT NULL DEFAULT 1 CHECK(revision>0)
);
CREATE TABLE plot (
  account_id uuid NOT NULL REFERENCES garden ON DELETE CASCADE, slot smallint NOT NULL CHECK(slot>=0),
  species text NOT NULL, stage text NOT NULL CHECK(stage IN ('seed','sprout','ripe','sapling','leaves','blossom','fruit','empty')),
  condition text NOT NULL CHECK(condition IN ('healthy','dry','wilted','dead')),
  advanced_on date, fenced boolean NOT NULL DEFAULT false,
  PRIMARY KEY(account_id,slot)
);
CREATE TABLE inventory (
  account_id uuid NOT NULL REFERENCES garden ON DELETE CASCADE, item text NOT NULL,
  quantity integer NOT NULL CHECK(quantity>=0), PRIMARY KEY(account_id,item)
);
CREATE TABLE visitor (
  account_id uuid NOT NULL REFERENCES garden ON DELETE CASCADE, species text NOT NULL,
  nickname text NOT NULL, visits integer NOT NULL DEFAULT 0 CHECK(visits>=0), fed_until date,
  PRIMARY KEY(account_id,species)
);
CREATE TABLE garden_event (
  account_id uuid NOT NULL REFERENCES garden ON DELETE CASCADE, event_key text NOT NULL,
  kind text NOT NULL, day date NOT NULL, action_id uuid, payload jsonb NOT NULL DEFAULT '{}',
  memorable boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(),
  CHECK(kind<>'water' OR action_id IS NOT NULL),
  PRIMARY KEY(account_id,event_key),
  FOREIGN KEY(account_id,action_id) REFERENCES checkin ON DELETE CASCADE
);
CREATE INDEX garden_journal ON garden_event(account_id,day DESC) WHERE memorable;
CREATE UNIQUE INDEX water_once ON garden_event(account_id,action_id) WHERE kind='water';

-- Optional companion. No row means disabled. Local quiet hours may wrap midnight.
CREATE TABLE companion (
  account_id uuid PRIMARY KEY REFERENCES account ON DELETE CASCADE,
  nickname text NOT NULL DEFAULT 'Clover' CHECK(length(btrim(nickname)) BETWEEN 1 AND 32),
  enabled boolean NOT NULL DEFAULT false, nudges boolean NOT NULL DEFAULT false,
  daily_cap smallint NOT NULL DEFAULT 1 CHECK(daily_cap BETWEEN 0 AND 2),
  quiet_start time NOT NULL DEFAULT '21:00', quiet_end time NOT NULL DEFAULT '08:00',
  weather_opt_in boolean NOT NULL DEFAULT false, city_key text,
  revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
  CHECK(quiet_start<>quiet_end),
  CHECK(enabled OR NOT (nudges OR weather_opt_in)),
  CHECK(weather_opt_in=(city_key IS NOT NULL)),
  CHECK(city_key ~ '^[a-z0-9_-]{1,48}$')
);
CREATE TABLE habit_context (
  account_id uuid NOT NULL, habit_id uuid NOT NULL,
  allow_suggestions boolean NOT NULL DEFAULT false, outdoor boolean NOT NULL DEFAULT false,
  revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
  PRIMARY KEY(account_id,habit_id),
  FOREIGN KEY(account_id,habit_id) REFERENCES habit ON DELETE CASCADE
);
-- Shared public city data only. No link to a person or a device.
CREATE TABLE forecast_cache (
  city_key text PRIMARY KEY CHECK(city_key ~ '^[a-z0-9_-]{1,48}$'),
  fetched_at timestamptz NOT NULL, expires_at timestamptz NOT NULL,
  last_modified text, hours jsonb NOT NULL CHECK(jsonb_typeof(hours)='array'),
  CHECK(expires_at>fetched_at)
);
CREATE TABLE daily_proposal (
  account_id uuid NOT NULL REFERENCES companion ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(), habit_id uuid NOT NULL, day date NOT NULL,
  occurrence_revision bigint NOT NULL CHECK(occurrence_revision>0),
  inputs_digest text NOT NULL, suggested_at timestamptz NOT NULL,
  size text NOT NULL CHECK(size IN ('Full','Mini','Micro')),
  reasons jsonb NOT NULL CHECK(jsonb_typeof(reasons)='array'),
  expires_at timestamptz NOT NULL, nudged_at timestamptz,
  state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','accepted','dismissed','stale')),
  PRIMARY KEY(account_id,id), UNIQUE(account_id,habit_id,day,inputs_digest),
  FOREIGN KEY(account_id,habit_id,day) REFERENCES occurrence ON DELETE CASCADE,
  CHECK(expires_at<=suggested_at)
);
CREATE UNIQUE INDEX one_suggestion_per_day ON daily_proposal(account_id,habit_id,day) WHERE state='pending';
CREATE UNIQUE INDEX one_pet_prompt_per_habit ON daily_proposal(account_id,habit_id,day) WHERE nudged_at IS NOT NULL;

