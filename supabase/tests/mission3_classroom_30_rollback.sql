-- Phase 5: 30 fictional students, ten teams, six exercises.
-- Actual RPCs and actual answer keys; all changes are rolled back.
-- One database connection: verifies invariants, NOT parallel production throughput.
BEGIN;
SET LOCAL lock_timeout='2s';
SET LOCAL statement_timeout='25s';
DO $guard$ BEGIN
 IF EXISTS(SELECT 1 FROM private.mission3_release_config WHERE ready) THEN RAISE EXCEPTION 'Requires globally closed mission'; END IF;
 IF (SELECT count(*) FROM private.mission3_answer_keys)<>6 THEN RAISE EXCEPTION 'Missing real keys'; END IF;
END;$guard$;
CREATE TEMP TABLE m3_stress_expected ON COMMIT DROP AS SELECT exercise,expected FROM private.mission3_answer_keys;
-- This session-local table is only visible inside this rollback transaction.
GRANT SELECT ON m3_stress_expected TO authenticated;
CREATE TEMP TABLE m3_stress_result(team_id uuid,stamp timestamptz) ON COMMIT DROP;
GRANT SELECT,INSERT ON m3_stress_result TO authenticated;
INSERT INTO auth.users(id) SELECT ('ae350000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid FROM generate_series(1,33)n;
INSERT INTO public.profiles(id,display_name,role) VALUES
 ('ae350000-0000-4000-8000-000000000031','QA teacher A','teacher'),
 ('ae350000-0000-4000-8000-000000000032','QA teacher B','teacher');
INSERT INTO public.classes(id,name,teacher_id,access_open) VALUES
 ('ae350000-0000-4000-8000-000000000041','QA class A','ae350000-0000-4000-8000-000000000031',true),
 ('ae350000-0000-4000-8000-000000000042','QA class B','ae350000-0000-4000-8000-000000000032',true);
INSERT INTO public.teams(id,name,class_id)
 SELECT ('ae350000-0000-4000-8000-'||lpad((100+n)::text,12,'0'))::uuid,'QA team '||n,'ae350000-0000-4000-8000-000000000041'::uuid FROM generate_series(1,10)n;
INSERT INTO public.teams(id,name,class_id) VALUES('ae350000-0000-4000-8000-000000000111','QA foreign','ae350000-0000-4000-8000-000000000042');
INSERT INTO public.profiles(id,display_name,role,team_id)
 SELECT ('ae350000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'QA student '||n,'student',('ae350000-0000-4000-8000-'||lpad((101+(n-1)/3)::text,12,'0'))::uuid FROM generate_series(1,30)n;
INSERT INTO public.profiles(id,display_name,role,team_id) VALUES('ae350000-0000-4000-8000-000000000033','QA foreign','student','ae350000-0000-4000-8000-000000000111');
INSERT INTO public.mission2_exercise_completions(team_id,exercise,completed_by)
 SELECT ('ae350000-0000-4000-8000-'||lpad((100+t)::text,12,'0'))::uuid,e,('ae350000-0000-4000-8000-'||lpad((3*t-2)::text,12,'0'))::uuid FROM generate_series(1,10)t CROSS JOIN generate_series(1,5)e;
INSERT INTO public.mission_completions(team_id,mission_id,completed_by)
 SELECT ('ae350000-0000-4000-8000-'||lpad((100+t)::text,12,'0'))::uuid,2,('ae350000-0000-4000-8000-'||lpad((3*t-2)::text,12,'0'))::uuid FROM generate_series(1,10)t;
UPDATE private.mission3_release_config SET ready=true WHERE singleton;
SET LOCAL ROLE authenticated;
DO $test$
DECLARE t integer;e integer;n integer;a jsonb;b jsonb;k jsonb;team uuid;uid text;original timestamptz;calls integer:=0;
BEGIN
 PERFORM set_config('request.jwt.claim.sub','ae350000-0000-4000-8000-000000000031',true);
 IF NOT public.teacher_set_mission3_access('ae350000-0000-4000-8000-000000000041',true) THEN RAISE EXCEPTION 'Open failed'; END IF;
 FOR e IN 1..6 LOOP
  SELECT expected INTO k FROM pg_temp.m3_stress_expected WHERE exercise=e;
  FOR t IN 1..10 LOOP
   team:=('ae350000-0000-4000-8000-'||lpad((100+t)::text,12,'0'))::uuid;
   PERFORM set_config('request.jwt.claim.sub','ae350000-0000-4000-8000-'||lpad((3*t-2)::text,12,'0'),true);
   IF NOT public.mission3_access_status() THEN RAISE EXCEPTION 'Authorized student blocked'; END IF;
   a:=public.mission3_load_draft(e);
   IF a->>'revision'<>'0' OR a->'draft'<>'{}'::jsonb THEN RAISE EXCEPTION 'Other team draft or unexpected revision'; END IF;
   a:=public.mission3_save_draft(e,0,jsonb_build_object('fixture_wrong_team',t));
   IF a->>'status'<>'saved' THEN RAISE EXCEPTION 'Initial save failed'; END IF;
   PERFORM set_config('request.jwt.claim.sub','ae350000-0000-4000-8000-'||lpad((3*t-1)::text,12,'0'),true);
   b:=public.mission3_save_draft(e,0,k);
   IF b->>'status'<>'conflict' OR b->'draft'<>a->'draft' THEN RAISE EXCEPTION 'Stale overwrite'; END IF;
   b:=public.mission3_submit_exercise(e,1);
   IF b->>'status'<>'rejected' OR b->>'completedAt' IS NOT NULL OR b->>'missionCompletedAt' IS NOT NULL THEN RAISE EXCEPTION 'False award'; END IF;
   a:=public.mission3_save_draft(e,1,k);
   IF a->>'revision'<>'2' THEN RAISE EXCEPTION 'Correct draft revision'; END IF;
   PERFORM set_config('request.jwt.claim.sub','ae350000-0000-4000-8000-'||lpad((3*t)::text,12,'0'),true);
   b:=public.mission3_load_draft(e);
   IF b->'draft'<>k THEN RAISE EXCEPTION 'Third teammate cannot recover draft'; END IF;
   b:=public.mission3_submit_exercise(e,2);
   IF b->>'status'<>'completed' OR b->>'completedAt' IS NULL THEN RAISE EXCEPTION 'Correct real key rejected: team %, room %',t,e; END IF;
   IF e<6 AND b->>'missionCompletedAt' IS NOT NULL THEN RAISE EXCEPTION 'Premature award'; END IF;
   IF e=6 THEN
    original:=(b->>'missionCompletedAt')::timestamptz;
    IF original IS NULL THEN RAISE EXCEPTION 'Missing mission seal'; END IF;
    INSERT INTO pg_temp.m3_stress_result VALUES(team,original);
   END IF;
   FOR n IN (3*t-2)..(3*t) LOOP
    PERFORM set_config('request.jwt.claim.sub','ae350000-0000-4000-8000-'||lpad(n::text,12,'0'),true);
    a:=public.mission3_submit_exercise(e,2);calls:=calls+1;
    IF a->>'completedAt' IS DISTINCT FROM b->>'completedAt' OR a->>'missionCompletedAt' IS DISTINCT FROM b->>'missionCompletedAt' THEN RAISE EXCEPTION 'Duplicate changed timestamp'; END IF;
    IF e=6 AND NOT EXISTS(SELECT 1 FROM public.museum_own_mission_dates() WHERE mission_id=3 AND completed_at=original) THEN RAISE EXCEPTION 'Passport mismatch'; END IF;
   END LOOP;
   IF (public.mission3_save_draft(e,2,'{}')->>'status')<>'completed' THEN RAISE EXCEPTION 'Completed room mutable'; END IF;
  END LOOP;
 END LOOP;
 IF calls<>180 THEN RAISE EXCEPTION 'Missing repeat requests'; END IF;
 IF (SELECT count(*) FROM public.mission3_class_progress_members() WHERE mission_completed AND exercise_6)<>10 THEN RAISE EXCEPTION 'Class board mismatch'; END IF;
 IF (SELECT count(*) FROM public.mission3_exercise_completions)<>6 THEN RAISE EXCEPTION 'Student read other teams'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae350000-0000-4000-8000-000000000033',true);
 IF public.mission3_access_status() OR EXISTS(SELECT 1 FROM public.museum_own_mission_dates()) OR EXISTS(SELECT 1 FROM public.mission3_class_progress_members()) THEN RAISE EXCEPTION 'Other class leaked'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae350000-0000-4000-8000-000000000031',true);
 IF (SELECT count(*) FROM public.mission3_class_progress_members() WHERE mission_completed)<>10 THEN RAISE EXCEPTION 'Teacher board mismatch'; END IF;
 PERFORM public.teacher_set_mission3_access('ae350000-0000-4000-8000-000000000041',false);
 PERFORM set_config('request.jwt.claim.sub','ae350000-0000-4000-8000-000000000001',true);
 IF public.mission3_access_status() OR NOT EXISTS(SELECT 1 FROM public.museum_own_mission_dates() WHERE mission_id=3) THEN RAISE EXCEPTION 'Closed mission lost passport or stayed open'; END IF;
END;$test$;
RESET ROLE;
DO $audit$ BEGIN
 IF (SELECT count(*) FROM public.mission3_exercise_completions WHERE team_id::text LIKE 'ae350000-%')<>60 OR
 (SELECT count(*) FROM public.mission_completions WHERE mission_id=3 AND team_id::text LIKE 'ae350000-%')<>10 OR
 (SELECT count(*) FROM public.mission_badges WHERE mission_id=3 AND team_id::text LIKE 'ae350000-%')<>10 THEN RAISE EXCEPTION 'Wrong seal counts'; END IF;
END;$audit$;
ROLLBACK;
SELECT '30 learners, 10 teams, 60 exercise seals, 10 mission seals, 180 repeated submissions; rolled back' AS verified;
