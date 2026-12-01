-- Transactional acceptance test. Synthetic IDs, no real pupil records.
-- Never run without the final ROLLBACK. The temporary release and synthetic records are never committed.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL statement_timeout='25s';
DO $closed$ BEGIN IF EXISTS(SELECT 1 FROM private.mission4_release_config WHERE ready) THEN RAISE EXCEPTION 'Test requires globally closed mission'; END IF; END;$closed$;
INSERT INTO auth.users(id) VALUES
 ('ae400000-0000-4000-8000-000000000001'),('ae400000-0000-4000-8000-000000000002'),
 ('ae400000-0000-4000-8000-000000000003'),('ae400000-0000-4000-8000-000000000004'),('ae400000-0000-4000-8000-000000000005'),('ae400000-0000-4000-8000-000000000006');
INSERT INTO public.profiles(id,display_name,role) VALUES
 ('ae400000-0000-4000-8000-000000000001','M4 Test teacher 1','teacher'),
 ('ae400000-0000-4000-8000-000000000002','M4 Test teacher 2','teacher');
INSERT INTO public.classes(id,name,teacher_id,access_open) VALUES
 ('ae400000-0000-4000-8000-000000000011','M4 Test class A','ae400000-0000-4000-8000-000000000001',true),
 ('ae400000-0000-4000-8000-000000000012','M4 Test class B','ae400000-0000-4000-8000-000000000002',true);
INSERT INTO public.teams(id,name,class_id) VALUES
 ('ae400000-0000-4000-8000-000000000021','M4 audit temporary A','ae400000-0000-4000-8000-000000000011'),
 ('ae400000-0000-4000-8000-000000000022','M4 audit temporary B','ae400000-0000-4000-8000-000000000012'),
 ('ae400000-0000-4000-8000-000000000023','M4 audit temporary C','ae400000-0000-4000-8000-000000000011');
INSERT INTO public.profiles(id,display_name,role,team_id) VALUES
 ('ae400000-0000-4000-8000-000000000003','Test A','student','ae400000-0000-4000-8000-000000000021'),
 ('ae400000-0000-4000-8000-000000000004','Test B','student','ae400000-0000-4000-8000-000000000021'),
 ('ae400000-0000-4000-8000-000000000005','Test C','student','ae400000-0000-4000-8000-000000000022'),
 ('ae400000-0000-4000-8000-000000000006','Test D','student','ae400000-0000-4000-8000-000000000023');
INSERT INTO public.mission3_exercise_completions(team_id,exercise,completed_by)
 SELECT 'ae400000-0000-4000-8000-000000000021'::uuid,g,'ae400000-0000-4000-8000-000000000003'::uuid FROM generate_series(1,6) g;
INSERT INTO public.mission_completions(team_id,mission_id,completed_by)
 VALUES('ae400000-0000-4000-8000-000000000021',3,'ae400000-0000-4000-8000-000000000003');


SET LOCAL ROLE authenticated;
DO $test$
BEGIN
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000003',true);
 IF public.mission4_access_status() THEN RAISE EXCEPTION 'Closed mission allowed'; END IF;
 BEGIN PERFORM public.mission4_load_draft(1); RAISE EXCEPTION 'Closed read allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF EXISTS(SELECT 1 FROM public.teacher_mission4_observations(NULL)) THEN RAISE EXCEPTION 'Student observations visible'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000001',true);
 BEGIN PERFORM public.teacher_set_mission4_access('ae400000-0000-4000-8000-000000000011',true); RAISE EXCEPTION 'Unready mission opened'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END;$test$;
RESET ROLE;
DO $keys$ BEGIN PERFORM set_config('test.m4.fixtures',(SELECT jsonb_object_agg(exercise,expected)::text FROM private.mission4_answer_keys),true); END;$keys$;
UPDATE public.missions SET active=true WHERE id=4;
UPDATE private.mission4_release_config SET ready=true WHERE singleton;
SET LOCAL ROLE authenticated;
DO $test$
DECLARE a jsonb; b jsonb; stamp text; e integer; keys jsonb:=current_setting('test.m4.fixtures')::jsonb;
BEGIN
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000001',true);
 BEGIN PERFORM public.teacher_set_mission4_access('ae400000-0000-4000-8000-000000000012',true); RAISE EXCEPTION 'Other class opened'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF NOT public.teacher_set_mission4_access('ae400000-0000-4000-8000-000000000011',true) THEN RAISE EXCEPTION 'Owned release failed'; END IF;
 BEGIN PERFORM public.mission4_save_draft(1,0,'{}'); RAISE EXCEPTION 'Teacher wrote pupil draft'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000006',true);
 IF public.mission4_access_status() THEN RAISE EXCEPTION 'Prerequisite bypass'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000003',true);
 IF NOT public.mission4_access_status() THEN RAISE EXCEPTION 'Authorized learner blocked'; END IF;
 BEGIN PERFORM public.mission4_load_draft(2); RAISE EXCEPTION 'Sequential lock bypass'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 a:=public.mission4_save_draft(1,0,'{"answers":{}}');
 IF a->>'revision'<>'1' OR a->>'status'<>'saved' THEN RAISE EXCEPTION 'Save failed'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000004',true);
 b:=public.mission4_load_draft(1);
 IF (b->'draft') IS DISTINCT FROM (a->'draft') THEN RAISE EXCEPTION 'Shared draft not visible'; END IF;
 IF public.mission4_save_draft(1,0,'{"answers":{"stale":true}}')->>'status'<>'conflict' THEN RAISE EXCEPTION 'Stale write accepted'; END IF;
 IF public.mission4_submit_exercise(1,0)->>'status'<>'conflict' THEN RAISE EXCEPTION 'Stale submit accepted'; END IF;
 IF public.mission4_submit_exercise(1,1)->>'status'<>'rejected' THEN RAISE EXCEPTION 'Wrong answer awarded'; END IF;
 FOR e IN 1..6 LOOP
  a:=public.mission4_load_draft(e);
  a:=public.mission4_save_draft(e,(a->>'revision')::bigint,jsonb_build_object('answers',keys->(e::text)));
  b:=public.mission4_submit_exercise(e,(a->>'revision')::bigint);
  IF b->>'status'<>'completed' OR b->>'completedAt' IS NULL THEN RAISE EXCEPTION 'Exercise % failed',e; END IF;
  IF e<6 AND b->>'missionCompletedAt' IS NOT NULL THEN RAISE EXCEPTION 'Premature mission award'; END IF;
 END LOOP;
 stamp:=b->>'missionCompletedAt';
 IF stamp IS NULL THEN RAISE EXCEPTION 'Missing final timestamp'; END IF;
 IF (public.mission4_submit_exercise(6,1)->>'missionCompletedAt') IS DISTINCT FROM stamp THEN RAISE EXCEPTION 'Repeated submission changed stamp'; END IF;
 IF public.mission4_save_draft(6,1,'{}')->>'status'<>'completed' THEN RAISE EXCEPTION 'Completed draft mutable'; END IF;
 IF (SELECT count(*) FROM public.mission4_class_progress_members())<>2 OR NOT EXISTS(SELECT 1 FROM public.mission4_class_progress_members() WHERE team_id='ae400000-0000-4000-8000-000000000021' AND mission_completed AND exercise_6) THEN RAISE EXCEPTION 'Class progress incorrect'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000005',true);
 IF public.mission4_access_status() OR EXISTS(SELECT 1 FROM public.mission4_exercise_completions WHERE team_id='ae400000-0000-4000-8000-000000000021') THEN RAISE EXCEPTION 'Cross-class leak'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000001',true);
 IF NOT EXISTS(SELECT 1 FROM public.mission_completions WHERE team_id='ae400000-0000-4000-8000-000000000021' AND mission_id=4 AND attempt_count=7) THEN RAISE EXCEPTION 'Official mission attempts incorrect'; END IF;
 IF EXISTS(SELECT 1 FROM public.teacher_mission4_observations(NULL) WHERE class_id='ae400000-0000-4000-8000-000000000012') THEN RAISE EXCEPTION 'Cross-teacher observation leak'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.teacher_mission4_observations('ae400000-0000-4000-8000-000000000011') WHERE team_id='ae400000-0000-4000-8000-000000000021' AND exercise=1 AND attempts=2 AND rejected=1 AND completed_at IS NOT NULL) THEN RAISE EXCEPTION 'Attempt counters incorrect'; END IF;
 PERFORM public.teacher_set_mission4_access('ae400000-0000-4000-8000-000000000011',false);
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000003',true);
 IF public.mission4_access_status() THEN RAISE EXCEPTION 'Closed class still allowed'; END IF;
END;$test$;

DO $exception_test$
DECLARE a jsonb; b jsonb; e integer; keys jsonb:=current_setting('test.m4.fixtures')::jsonb;
BEGIN
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000001',true);
 IF EXISTS(SELECT 1 FROM public.teacher_mission4_exception_status() WHERE allow_without_m3) THEN RAISE EXCEPTION 'Exception enabled by default'; END IF;
 BEGIN PERFORM public.teacher_set_mission4_exception('ae400000-0000-4000-8000-000000000012',true); RAISE EXCEPTION 'Foreign teacher change'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF NOT public.teacher_set_mission4_exception('ae400000-0000-4000-8000-000000000011',true) THEN RAISE EXCEPTION 'Enable exception failed'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000006',true);
 IF public.mission4_access_status() THEN RAISE EXCEPTION 'Exception opened closed class'; END IF;
 BEGIN PERFORM public.teacher_set_mission4_exception('ae400000-0000-4000-8000-000000000011',false); RAISE EXCEPTION 'Student changed exception'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF EXISTS(SELECT 1 FROM public.teacher_mission4_exception_status()) THEN RAISE EXCEPTION 'Student sees teacher config'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000001',true);
 PERFORM public.teacher_set_mission4_access('ae400000-0000-4000-8000-000000000011',true);
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000006',true);
 IF NOT public.mission4_access_status() THEN RAISE EXCEPTION 'Exception did not authorize learner'; END IF;
 BEGIN PERFORM public.mission4_load_draft(2); RAISE EXCEPTION 'Exception bypassed internal sequence'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 a:=public.mission4_save_draft(1,0,'{"answers":{}}');
 IF a->>'status'<>'saved' THEN RAISE EXCEPTION 'Exceptional save failed'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000005',true);
 IF public.mission4_access_status() THEN RAISE EXCEPTION 'Other class inherited exception'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000001',true);
 PERFORM public.teacher_set_mission4_exception('ae400000-0000-4000-8000-000000000011',false);
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000006',true);
 IF public.mission4_access_status() THEN RAISE EXCEPTION 'Revoked exception allowed access'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000001',true);
 PERFORM public.teacher_set_mission4_exception('ae400000-0000-4000-8000-000000000011',true);
 PERFORM set_config('request.jwt.claim.sub','ae400000-0000-4000-8000-000000000006',true);
 FOR e IN 1..6 LOOP
  a:=public.mission4_load_draft(e);
  a:=public.mission4_save_draft(e,(a->>'revision')::bigint,jsonb_build_object('answers',keys->(e::text)));
  b:=public.mission4_submit_exercise(e,(a->>'revision')::bigint);
  IF b->>'status'<>'completed' THEN RAISE EXCEPTION 'Exceptional exercise failed: %',e; END IF;
 END LOOP;
 IF (SELECT count(*) FROM public.museum_own_mission_dates())<>1 OR NOT EXISTS(SELECT 1 FROM public.museum_own_mission_dates() WHERE mission_id=4) THEN RAISE EXCEPTION 'Fake previous awards'; END IF;
END;$exception_test$;
RESET ROLE;
DO $audit$ BEGIN
 IF EXISTS(SELECT 1 FROM public.mission_badges WHERE team_id='ae400000-0000-4000-8000-000000000023' AND mission_id<4) THEN RAISE EXCEPTION 'Fake previous badge'; END IF;
END;$audit$;
ROLLBACK;
SELECT 'mission4_exception_permissions_and_no_fake_awards_passed_and_rolled_back' AS result;