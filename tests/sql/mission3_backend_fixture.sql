-- Disposable PostgreSQL database only. Never point this at a real Supabase instance.
\set ON_ERROR_STOP on
DO $$ BEGIN
 IF current_database()<>'mission3_ci' OR to_regclass('public.classes') IS NOT NULL THEN
   RAISE EXCEPTION 'Use a new disposable mission3_ci database only';
 END IF;
END $$;
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
GRANT USAGE ON SCHEMA auth TO anon,authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon,authenticated;
CREATE TABLE public.classes(id uuid PRIMARY KEY,teacher_id uuid,access_open boolean NOT NULL DEFAULT false);
CREATE TABLE public.teams(id uuid PRIMARY KEY,class_id uuid NOT NULL REFERENCES public.classes(id),name text NOT NULL);
CREATE TABLE public.profiles(id uuid PRIMARY KEY,role text NOT NULL,team_id uuid REFERENCES public.teams(id));
CREATE TABLE public.mission2_exercise_completions(team_id uuid REFERENCES public.teams(id),exercise integer,PRIMARY KEY(team_id,exercise));
CREATE TABLE public.mission_completions(team_id uuid REFERENCES public.teams(id),mission_id integer,completed_by uuid REFERENCES public.profiles(id),attempt_count integer,completed_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(team_id,mission_id));
CREATE TABLE public.mission_badges(team_id uuid,mission_id integer,PRIMARY KEY(team_id,mission_id));
CREATE FUNCTION public.test_badge() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN INSERT INTO public.mission_badges VALUES(NEW.team_id,NEW.mission_id) ON CONFLICT DO NOTHING; RETURN NEW; END;
$$;
CREATE TRIGGER test_badge AFTER INSERT ON public.mission_completions FOR EACH ROW EXECUTE FUNCTION public.test_badge();
-- Only the legacy guard marker is modeled here; this is not a copy of the production RPC.
CREATE FUNCTION public.submit_mission(p_mission_id integer,p_answers jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
BEGIN
 IF p_mission_id IN (1,2) THEN
   RAISE EXCEPTION 'Not generic';
 END IF;
 RETURN jsonb_build_object('legacy',true);
END;
$$;
INSERT INTO public.classes VALUES
 ('10000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001',true),
 ('10000000-0000-0000-0000-000000000002','40000000-0000-0000-0000-000000000002',true);
INSERT INTO public.teams VALUES
 ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Test A'),
 ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','Test B'),
 ('20000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000002','Test C');
INSERT INTO public.profiles VALUES
 ('40000000-0000-0000-0000-000000000001','teacher',NULL),
 ('40000000-0000-0000-0000-000000000002','teacher',NULL),
 ('30000000-0000-0000-0000-000000000001','student','20000000-0000-0000-0000-000000000001'),
 ('30000000-0000-0000-0000-000000000002','student','20000000-0000-0000-0000-000000000001'),
 ('30000000-0000-0000-0000-000000000003','student','20000000-0000-0000-0000-000000000002'),
 ('30000000-0000-0000-0000-000000000004','student','20000000-0000-0000-0000-000000000003'),
 ('30000000-0000-0000-0000-000000000005','student',NULL);
INSERT INTO public.mission2_exercise_completions VALUES
 ('20000000-0000-0000-0000-000000000001',5),
 ('20000000-0000-0000-0000-000000000003',5);
INSERT INTO public.mission_completions(team_id,mission_id,completed_by,attempt_count) VALUES
 ('20000000-0000-0000-0000-000000000001',2,'30000000-0000-0000-0000-000000000001',1),
 ('20000000-0000-0000-0000-000000000003',2,'30000000-0000-0000-0000-000000000004',1);

\ir ../../supabase/proposals/mission3_backend_review.sql

-- Synthetic catalogs, not historical answer keys.
INSERT INTO mission3_internal.catalog(room,fields,expected,version,stages)
SELECT n,'{"a":{"choices":["x","y"]},"b":{"choices":["x","y"]}}','{"a":"x","b":"x"}','synthetic',
 '[{"id":"first","fields":["a"],"requires":[]},{"id":"second","fields":["b"],"requires":["first"]}]'
 FROM generate_series(1,5) n;
WITH entries AS (
 SELECT 'j'||n||'_'||kind AS k,
 CASE kind WHEN 'evidence' THEN '{"choices":["a","b","c"],"count":2}'::jsonb ELSE '{"choices":["a","b"]}'::jsonb END AS spec,
 CASE kind WHEN 'evidence' THEN '["a","b"]'::jsonb ELSE '"a"'::jsonb END AS val
 FROM generate_series(1,6) n CROSS JOIN unnest(ARRAY['verdict','evidence','argument']) kind
)
INSERT INTO mission3_internal.catalog(room,fields,expected,version,stages)
SELECT 6,jsonb_object_agg(k,spec),jsonb_object_agg(k,val),'synthetic',
 jsonb_build_array(jsonb_build_object('id','jury','fields',jsonb_agg(k ORDER BY k),'requires','[]'::jsonb)) FROM entries;

CREATE SCHEMA test_m3;
CREATE FUNCTION test_m3.full_answer(p_reverse boolean DEFAULT false) RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
 SELECT jsonb_object_agg('j'||n||'_'||kind,
 CASE kind WHEN 'evidence' THEN CASE WHEN p_reverse THEN '["b","a"]'::jsonb ELSE '["a","b"]'::jsonb END ELSE '"a"'::jsonb END)
 FROM generate_series(1,6) n CROSS JOIN unnest(ARRAY['verdict','evidence','argument']) kind;
$$;
GRANT USAGE ON SCHEMA test_m3 TO authenticated;
GRANT EXECUTE ON FUNCTION test_m3.full_answer(boolean) TO authenticated;

SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','40000000-0000-0000-0000-000000000001',false);
DO $$ BEGIN
 BEGIN PERFORM public.teacher_set_mission3_access('10000000-0000-0000-0000-000000000001',true); RAISE EXCEPTION 'Released before readiness'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
UPDATE mission3_internal.runtime SET ready=true WHERE singleton;
SET ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.teacher_set_mission3_access('10000000-0000-0000-0000-000000000002',true); RAISE EXCEPTION 'Teacher opened foreign class'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF NOT public.teacher_set_mission3_access('10000000-0000-0000-0000-000000000001',true) THEN RAISE EXCEPTION 'Own class not opened'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',false);
DO $$ DECLARE r jsonb; BEGIN
 BEGIN PERFORM public.mission3_room(2,'load'); RAISE EXCEPTION 'Skipped room'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM expected FROM mission3_internal.catalog; RAISE EXCEPTION 'Keys readable'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.teacher_set_mission3_access('10000000-0000-0000-0000-000000000001',false); RAISE EXCEPTION 'Student controlled class'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.submit_mission(3,'{}'); RAISE EXCEPTION 'Generic M3 allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.submit_mission(4,'{}'); RAISE EXCEPTION 'Generic M4 allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 r:=public.mission3_room(1,'load');
 IF r->>'status' IS DISTINCT FROM 'loaded' OR r->>'revision' IS DISTINCT FROM '0' THEN RAISE EXCEPTION 'Load mismatch: %',r; END IF;
 BEGIN PERFORM public.mission3_room(1,'save',0,'{"unknown":"x"}'); RAISE EXCEPTION 'Unknown field accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 r:=public.mission3_room(1,'save',0,'{"a":"y","b":"x"}');
 IF r->>'status' IS DISTINCT FROM 'saved' OR r->>'revision' IS DISTINCT FROM '1' THEN RAISE EXCEPTION 'Save mismatch: %',r; END IF;
 r:=public.mission3_room(1,'verify',1,'{"a":"y","b":"x"}');
 IF r IS DISTINCT FROM '{"status":"rejected"}'::jsonb THEN RAISE EXCEPTION 'Wrong answer leaked details: %',r; END IF;
END $$;
-- Second member sees the same revision; a stale write conflicts rather than overwrites.
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000002',false);
DO $$ DECLARE r jsonb; BEGIN
 r:=public.mission3_room(1,'load');
 IF r->'draft' IS DISTINCT FROM '{"a":"y","b":"x"}'::jsonb THEN RAISE EXCEPTION 'Shared draft missing'; END IF;
 r:=public.mission3_room(1,'save',0,'{"a":"x"}');
 IF r->>'status' IS DISTINCT FROM 'conflict' OR r->'draft' IS DISTINCT FROM '{"a":"y","b":"x"}'::jsonb THEN RAISE EXCEPTION 'Stale write lost draft'; END IF;
 r:=public.mission3_room(1,'save',1,'{"a":"x","b":"x"}');
 IF r->>'revision' IS DISTINCT FROM '2' THEN RAISE EXCEPTION 'Revision not incremented'; END IF;
 r:=public.mission3_room(1,'verify',1,'{"a":"x","b":"x"}');
 IF r->>'status' IS DISTINCT FROM 'conflict' THEN RAISE EXCEPTION 'Stale verify accepted'; END IF;
 BEGIN PERFORM public.mission3_stage(1,'second',2); RAISE EXCEPTION 'Stage dependency skipped'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 r:=public.mission3_room(1,'verify',2,'{"a":"x","b":"x"}');
 IF r IS DISTINCT FROM '{"status":"rejected"}'::jsonb THEN RAISE EXCEPTION 'Unsealed room credited'; END IF;
 r:=public.mission3_stage(1,'first',2);
 IF r->>'status' IS DISTINCT FROM 'stage-approved' THEN RAISE EXCEPTION 'Stage not credited'; END IF;
 r:=public.mission3_stage(1,'second',2);
 IF r->'stages' IS DISTINCT FROM '["first","second"]'::jsonb THEN RAISE EXCEPTION 'Stage chain not sealed'; END IF;
 r:=public.mission3_room(1,'save',2,'{"a":"y","b":"x"}');
 IF r->'stages' IS DISTINCT FROM '[]'::jsonb THEN RAISE EXCEPTION 'Dependent seals not invalidated'; END IF;
 r:=public.mission3_stage(1,'first',3);
 IF r IS DISTINCT FROM '{"status":"stage-rejected"}'::jsonb THEN RAISE EXCEPTION 'Stage rejection leaked or accepted'; END IF;
 PERFORM public.mission3_room(1,'save',3,'{"a":"x","b":"x"}');
 PERFORM public.mission3_stage(1,'first',4);
 PERFORM public.mission3_stage(1,'second',4);
 r:=public.mission3_room(1,'verify',4,'{"a":"x","b":"x"}');
 IF r->>'status' IS DISTINCT FROM 'approved' OR r#>>'{receipt,scope}' IS DISTINCT FROM 'room' THEN RAISE EXCEPTION 'Room not credited'; END IF;
END $$;
-- Same class, different team without M2; other class is closed.
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000003',false);
DO $$ BEGIN
 BEGIN PERFORM public.mission3_room(1,'load'); RAISE EXCEPTION 'Missing M2 accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF jsonb_array_length(public.mission3_progress())<>2 THEN RAISE EXCEPTION 'Cross-class progress exposure'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000004',false);
DO $$ BEGIN
 BEGIN PERFORM public.mission3_room(1,'load'); RAISE EXCEPTION 'Closed class accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000005',false);
DO $$ BEGIN
 BEGIN PERFORM public.mission3_room(1,'load'); RAISE EXCEPTION 'No team accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',false);
DO $$ DECLARE r jsonb; n int; rec jsonb; BEGIN
 FOR n IN 2..5 LOOP
   PERFORM public.mission3_room(n,'save',0,'{"a":"x","b":"x"}');
   PERFORM public.mission3_stage(n,'first',1);
   PERFORM public.mission3_stage(n,'second',1);
   r:=public.mission3_room(n,'verify',1,'{"a":"x","b":"x"}');
   IF r->>'status' IS DISTINCT FROM 'approved' THEN RAISE EXCEPTION 'Room % failed',n; END IF;
 END LOOP;
 BEGIN PERFORM public.mission3_room(6,'save',0,'{"j1_evidence":["a","a"]}'); RAISE EXCEPTION 'Duplicate set accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 BEGIN PERFORM public.mission3_stage(6,'jury',0); RAISE EXCEPTION 'Jury stage grading exposed'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 r:=public.mission3_room(6,'save',0,test_m3.full_answer(true));
 IF r->'draft' IS DISTINCT FROM test_m3.full_answer(false) THEN RAISE EXCEPTION 'Set not canonicalized'; END IF;
 r:=public.mission3_room(6,'verify',1,test_m3.full_answer(true));
 IF r#>>'{receipt,scope}' IS DISTINCT FROM 'mission' OR r#>'{receipt,rooms}' IS DISTINCT FROM '[1,2,3,4,5,6]'::jsonb THEN RAISE EXCEPTION 'Mission receipt missing: %',r; END IF;
 rec:=r->'receipt';
 r:=public.mission3_room(6,'verify',1,test_m3.full_answer(false));
 IF r->'receipt' IS DISTINCT FROM rec THEN RAISE EXCEPTION 'Receipt not idempotent'; END IF;
END $$;
RESET ROLE;
DO $$ BEGIN
 IF (SELECT count(*) FROM mission3_internal.completions WHERE team_id='20000000-0000-0000-0000-000000000001')<>6
 OR (SELECT count(*) FROM public.mission_completions WHERE mission_id=3)<>1
 OR (SELECT count(*) FROM public.mission_badges WHERE mission_id=3)<>1 THEN RAISE EXCEPTION 'Completion or badge duplicated/missing'; END IF;
 BEGIN INSERT INTO public.mission_completions(team_id,mission_id,completed_by,attempt_count) VALUES('20000000-0000-0000-0000-000000000003',3,'30000000-0000-0000-0000-000000000004',1); RAISE EXCEPTION 'Direct M3 award allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN INSERT INTO public.mission_completions(team_id,mission_id,completed_by,attempt_count) VALUES('20000000-0000-0000-0000-000000000001',4,'30000000-0000-0000-0000-000000000001',1); RAISE EXCEPTION 'Direct M4 award allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SET ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM public.mission3_room(1,'load'); RAISE EXCEPTION 'Anonymous load accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT 'Mission 3 isolated SQL fixture completed' AS result;
