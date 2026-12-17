-- Run from psql in a fresh disposable database. All DDL and fixtures roll back.
\set ON_ERROR_STOP on
BEGIN;
\ir schema.sql

-- Catch only the expected SQLSTATE, so bad test setup cannot mask the failure.
CREATE FUNCTION pg_temp.reject(statement text, expected text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN
    EXECUTE statement;
  EXCEPTION WHEN others THEN
    IF SQLSTATE=expected THEN RETURN; END IF;
    RAISE;
  END;
  RAISE EXCEPTION 'Expected SQLSTATE % from %',expected,statement;
END $$;

DO $test$
DECLARE
  a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); h uuid:=gen_random_uuid();
  op uuid:=gen_random_uuid(); act uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); s uuid:=gen_random_uuid();
  d date:=date '2026-12-16';
BEGIN
  INSERT INTO account(id,issuer,subject,scoring_from,next_close_at)
    VALUES (a,'local','a',d,now()),(b,'local','b',d,now());
  INSERT INTO day_policy VALUES(a,d,'Asia/Kolkata',240);
  INSERT INTO habit(account_id,id,kind,starts_on) VALUES(a,h,'habit',d);
  INSERT INTO habit_rule(account_id,habit_id,effective_from,name,cadence,weekly_target,preferred_window)
    VALUES(a,h,d,'Walk','flex',3,'Morning');
  INSERT INTO habit_size VALUES(a,h,d,'Full','Walk outside',30),(a,h,d,'Micro','Walk to the gate',2);
  PERFORM pg_temp.reject(format('INSERT INTO habit_rule(account_id,habit_id,effective_from,name,cadence,preferred_window) VALUES(%L,%L,%L,''X'',''weekdays'',''Night'')',a,h,d+1),'23514');
  INSERT INTO habit_day(account_id,day,zone,boundary_minutes,opens_at,closes_at)
    VALUES(a,d,'Asia/Kolkata',240,'2026-12-16 04:00+05:30','2026-12-17 04:00+05:30');
  INSERT INTO occurrence(account_id,habit_id,day,rule_from,chosen_size,day_window)
    VALUES(a,h,d,d,'Micro','Night');
  PERFORM pg_temp.reject('INSERT INTO occurrence SELECT * FROM occurrence','23505');
  INSERT INTO companion(account_id,enabled) VALUES(a,true);
  PERFORM pg_temp.reject('UPDATE companion SET city_key=''mumbai''','23514');
  PERFORM pg_temp.reject('UPDATE companion SET daily_cap=3','23514');
  INSERT INTO habit_context VALUES(a,h,true,true,1);
  PERFORM pg_temp.reject(format('UPDATE habit_context SET account_id=%L',b),'23503');
  INSERT INTO daily_proposal(account_id,habit_id,day,occurrence_revision,inputs_digest,suggested_at,size,reasons,expires_at)
    VALUES(a,h,d,1,'p1',now()+interval '2 hours','Micro','["energy"]',now()+interval '5 minutes');
  PERFORM pg_temp.reject('UPDATE daily_proposal SET state=''done''','23514');
  PERFORM pg_temp.reject('INSERT INTO daily_proposal(account_id,habit_id,day,occurrence_revision,inputs_digest,suggested_at,size,reasons,expires_at) SELECT account_id,habit_id,day,1,''p2'',suggested_at,size,reasons,expires_at FROM daily_proposal','23505');
  PERFORM pg_temp.reject('INSERT INTO forecast_cache VALUES(''mumbai'',now(),now(),NULL,''[]'')','23514');
  PERFORM pg_temp.reject('UPDATE occurrence SET chosen_size=''Mini''','23503');
  PERFORM pg_temp.reject(format('INSERT INTO reminder(account_id,habit_id) VALUES(%L,%L)',b,h),'23503');
  INSERT INTO operation(account_id,id,request_digest,kind,receipt) VALUES(a,op,'example','complete','{}');
  PERFORM pg_temp.reject('INSERT INTO operation SELECT * FROM operation','23505');
  INSERT INTO checkin(account_id,habit_id,day,action_id,result,source,logged_at)
    VALUES(a,h,d,act,'done','manual',now());
  PERFORM pg_temp.reject('INSERT INTO checkin SELECT account_id,habit_id,day,gen_random_uuid(),result,''health'',''workout-1'',NULL,now(),NULL,''{}'' FROM checkin','23505');
  INSERT INTO point_entry(account_id,day,reason,delta,balance_after) VALUES(a,d,'opening',100,100);
  INSERT INTO point_entry(account_id,day,habit_id,action_id,reason,delta,balance_after)
    VALUES(a,d,h,act,'done',2,102);
  PERFORM pg_temp.reject('INSERT INTO point_entry(account_id,day,habit_id,action_id,reason,delta,balance_after) SELECT account_id,day,habit_id,action_id,reason,delta,balance_after FROM point_entry WHERE reason=''done''','23505');
  PERFORM pg_temp.reject('UPDATE point_entry SET balance_after=-1 WHERE reason=''done''','23514');
  UPDATE checkin SET undone_at=now() WHERE action_id=act;
  INSERT INTO point_entry(account_id,day,habit_id,action_id,reason,delta,balance_after) VALUES(a,d,h,act,'undo',-2,100);
  act:=gen_random_uuid();
  INSERT INTO checkin(account_id,habit_id,day,action_id,result,source,source_key,logged_at)
    VALUES(a,h,d,act,'done','health','workout-1',now());
  INSERT INTO point_entry(account_id,day,habit_id,action_id,reason,delta,balance_after) VALUES(a,d,h,act,'done',2,102);
  IF (SELECT sum(delta) FROM point_entry)<>102 THEN RAISE EXCEPTION 'undo / redo'; END IF;
  INSERT INTO week_result(account_id,habit_id,monday,target,available,completed,settled_at)
    VALUES(a,h,d-2,3,5,2,now()),(a,h,d+5,5,2,2,now());
  IF (SELECT shortfall FROM week_result WHERE monday=d-2)<>1 OR
     (SELECT shortfall FROM week_result WHERE monday=d+5)<>0 THEN RAISE EXCEPTION 'weekly cap'; END IF;
  INSERT INTO point_entry(account_id,day,habit_id,monday,reason,delta,balance_after) VALUES(a,d+4,h,d-2,'shortfall',-1,101);
  PERFORM pg_temp.reject('INSERT INTO point_entry(account_id,day,habit_id,monday,reason,delta,balance_after) SELECT account_id,day,habit_id,monday,reason,delta,balance_after FROM point_entry WHERE reason=''shortfall''','23505');
  INSERT INTO garden(account_id,name) VALUES(a,'Willowbrook');
  INSERT INTO garden_event(account_id,event_key,kind,day,action_id) VALUES(a,'water-A','water',d,act);
  PERFORM pg_temp.reject('INSERT INTO garden_event SELECT account_id,''water-B'',kind,day,action_id,payload,memorable,created_at FROM garden_event','23505');
  PERFORM pg_temp.reject('UPDATE garden SET barrel=4','23514');
  INSERT INTO connection(account_id,id,provider,external_account,state) VALUES(a,c,'google','test','active');
  INSERT INTO calendar_source(account_id,id,connection_id,external_key,name) VALUES(a,s,c,'work','Work');
  INSERT INTO calendar_item(account_id,source_id,external_key,title,start_date,end_date) VALUES(a,s,'1','Holiday',d,d+1);
  PERFORM pg_temp.reject('UPDATE calendar_item SET end_date=start_date','23514');
  PERFORM pg_temp.reject('UPDATE calendar_item SET starts_at=now()','23514');
  PERFORM pg_temp.reject(format('UPDATE calendar_item SET account_id=%L',b),'23503');
  INSERT INTO share_grant(account_id,habit_id,viewer_id,state) VALUES(a,h,b,'active');
  PERFORM pg_temp.reject('UPDATE share_grant SET viewer_id=account_id','23514');
  INSERT INTO job(account_id,kind,dedupe_key,run_at) VALUES(a,'close','2026-12-16',now());
  PERFORM pg_temp.reject('INSERT INTO job(account_id,kind,dedupe_key,run_at) SELECT account_id,kind,dedupe_key,run_at FROM job','23505');
  DELETE FROM account WHERE id=a;
  IF EXISTS(SELECT FROM daily_proposal) OR EXISTS(SELECT FROM companion) OR EXISTS(SELECT FROM habit_context)
    THEN RAISE EXCEPTION 'companion cascade'; END IF;
  IF EXISTS(SELECT FROM habit) OR EXISTS(SELECT FROM point_entry) OR EXISTS(SELECT FROM calendar_item)
    OR EXISTS(SELECT FROM garden_event) OR EXISTS(SELECT FROM share_grant) OR NOT EXISTS (SELECT FROM account WHERE id=b)
    THEN RAISE EXCEPTION 'owner cascade'; END IF;
END $test$;
ROLLBACK;
\echo Re-Schedule target schema checks passed. All fixtures and DDL rolled back.

