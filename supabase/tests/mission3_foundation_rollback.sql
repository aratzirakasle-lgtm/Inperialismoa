-- Transactional acceptance test. Synthetic IDs, no real pupil records.
-- Never run without the final ROLLBACK. The temporary release and keys are not committed.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL statement_timeout='25s';
DO $closed$ BEGIN IF EXISTS(SELECT 1 FROM private.mission3_release_config WHERE ready) THEN RAISE EXCEPTION 'Test requires globally closed mission'; END IF; END;$closed$;
INSERT INTO auth.users(id) VALUES
 ('ae300000-0000-4000-8000-000000000001'),('ae300000-0000-4000-8000-000000000002'),
 ('ae300000-0000-4000-8000-000000000003'),('ae300000-0000-4000-8000-000000000004'),('ae300000-0000-4000-8000-000000000005'),('ae300000-0000-4000-8000-000000000006');
INSERT INTO public.profiles(id,display_name,role) VALUES
 ('ae300000-0000-4000-8000-000000000001','M3 Test teacher 1','teacher'),
 ('ae300000-0000-4000-8000-000000000002','M3 Test teacher 2','teacher');
INSERT INTO public.classes(id,name,teacher_id,access_open) VALUES
 ('ae300000-0000-4000-8000-000000000011','M3 Test class A','ae300000-0000-4000-8000-000000000001',true),
 ('ae300000-0000-4000-8000-000000000012','M3 Test class B','ae300000-0000-4000-8000-000000000002',true);
INSERT INTO public.teams(id,name,class_id) VALUES
 ('ae300000-0000-4000-8000-000000000021','M3 audit temporary A','ae300000-0000-4000-8000-000000000011'),
 ('ae300000-0000-4000-8000-000000000022','M3 audit temporary B','ae300000-0000-4000-8000-000000000012'),
 ('ae300000-0000-4000-8000-000000000023','M3 audit temporary C','ae300000-0000-4000-8000-000000000011');
INSERT INTO public.profiles(id,display_name,role,team_id) VALUES
 ('ae300000-0000-4000-8000-000000000003','Test A','student','ae300000-0000-4000-8000-000000000021'),
 ('ae300000-0000-4000-8000-000000000004','Test B','student','ae300000-0000-4000-8000-000000000021'),
 ('ae300000-0000-4000-8000-000000000005','Test C','student','ae300000-0000-4000-8000-000000000022'),
 ('ae300000-0000-4000-8000-000000000006','Test D','student','ae300000-0000-4000-8000-000000000023');
INSERT INTO public.mission2_exercise_completions(team_id,exercise,completed_by)
 SELECT 'ae300000-0000-4000-8000-000000000021'::uuid,g,'ae300000-0000-4000-8000-000000000003'::uuid FROM generate_series(1,5) g;
INSERT INTO public.mission_completions(team_id,mission_id,completed_by)
 VALUES('ae300000-0000-4000-8000-000000000021',2,'ae300000-0000-4000-8000-000000000003');

SET LOCAL ROLE authenticated;
DO $test$
BEGIN
 PERFORM set_config('request.jwt.claim.sub','ae300000-0000-4000-8000-000000000003',true);
 IF public.mission3_access_status() THEN RAISE EXCEPTION 'Closed mission allowed'; END IF;
 BEGIN PERFORM public.mission3_save_draft(1,0,'{"test":"x"}'); RAISE EXCEPTION 'Closed write allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.submit_mission(3,'{}'); RAISE EXCEPTION 'Legacy route allowed'; EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE '%interaktiboetan%' THEN RAISE; END IF; END;
 PERFORM set_config('request.jwt.claim.sub','ae300000-0000-4000-8000-000000000001',true);
 BEGIN PERFORM public.teacher_set_mission3_access('ae300000-0000-4000-8000-000000000011',true); RAISE EXCEPTION 'Unready mission opened'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END;$test$;
RESET ROLE;
INSERT INTO private.mission3_answer_keys(exercise,expected) SELECT g,jsonb_build_object('test','fixture-correct') FROM generate_series(1,6)g ON CONFLICT(exercise) DO UPDATE SET expected=excluded.expected;
UPDATE private.mission3_answer_keys SET expected='{"red_axis":{"points":["N","S"],"country":"fixture-a"},"blue_axis":{"points":["E","W"],"country":"fixture-b"},"test":"fixture-correct"}'::jsonb WHERE exercise=2;
UPDATE private.mission3_release_config SET ready=true WHERE singleton;
SET LOCAL ROLE authenticated;
DO $test$
DECLARE a jsonb; b jsonb; stamp text; e integer;
BEGIN
 PERFORM set_config('request.jwt.claim.sub','ae300000-0000-4000-8000-000000000001',true);
 BEGIN PERFORM public.teacher_set_mission3_access('ae300000-0000-4000-8000-000000000012',true); RAISE EXCEPTION 'Other class opened'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF NOT public.teacher_set_mission3_access('ae300000-0000-4000-8000-000000000011',true) THEN RAISE EXCEPTION 'Owned release failed'; END IF;
 BEGIN PERFORM public.mission3_save_draft(1,0,'{}'); RAISE EXCEPTION 'Teacher wrote pupil draft'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claim.sub','ae300000-0000-4000-8000-000000000006',true);
 IF public.mission3_access_status() THEN RAISE EXCEPTION 'Prerequisite bypass'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae300000-0000-4000-8000-000000000003',true);
 IF NOT public.mission3_access_status() THEN RAISE EXCEPTION 'Authorized learner blocked'; END IF;
 BEGIN PERFORM public.mission3_load_draft(2); RAISE EXCEPTION 'Sequential lock bypass'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 a:=public.mission3_load_draft(1);
 IF a->>'revision'<>'0' OR a->>'status'<>'loaded' THEN RAISE EXCEPTION 'Load invalid: %',a; END IF;
 a:=public.mission3_save_draft(1,0,'{"test":"wrong"}');
 IF a->>'revision'<>'1' OR a->>'status'<>'saved' THEN RAISE EXCEPTION 'Save failed: %',a; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae300000-0000-4000-8000-000000000004',true);
 b:=public.mission3_load_draft(1);
 IF b->'draft'<>a->'draft' THEN RAISE EXCEPTION 'Shared draft not visible'; END IF;
 b:=public.mission3_save_draft(1,0,'{"test":"stale"}');
 IF b->>'status'<>'conflict' OR b->'draft'<>a->'draft' THEN RAISE EXCEPTION 'Stale write not rejected: %',b; END IF;
 b:=public.mission3_submit_exercise(1,0);
 IF b->>'status'<>'conflict' THEN RAISE EXCEPTION 'Stale submit not rejected: %',b; END IF;
 b:=public.mission3_submit_exercise(1,1);
 IF b->>'status'<>'rejected' OR b->>'completedAt' IS NOT NULL THEN RAISE EXCEPTION 'Wrong answer awarded: %',b; END IF;
 a:=public.mission3_save_draft(1,1,'{"test":"fixture-correct"}');
 IF a->>'revision'<>'2' THEN RAISE EXCEPTION 'Retry revision invalid: %',a; END IF;
 b:=public.mission3_submit_exercise(1,2);
 IF b->>'status'<>'completed' OR b->>'completedAt' IS NULL OR b->>'missionCompletedAt' IS NOT NULL THEN RAISE EXCEPTION 'Exercise seal invalid: %',b; END IF;
 FOR e IN 2..6 LOOP
  IF e=2 THEN
   a:=public.mission3_save_draft(e,0,'{"red_axis":{"points":["E","W"],"country":"fixture-b"},"blue_axis":{"points":["N","S"],"country":"fixture-a"},"test":"wrong"}');
   b:=public.mission3_submit_exercise(e,(a->>'revision')::bigint);
   IF b->>'status'<>'rejected' THEN RAISE EXCEPTION 'Swapped axes accepted with wrong remaining answer'; END IF;
   a:=public.mission3_save_draft(e,(a->>'revision')::bigint,'{"red_axis":{"points":["E","W"],"country":"fixture-b"},"blue_axis":{"points":["N","S"],"country":"fixture-a"},"test":"fixture-correct"}');
  ELSE
   a:=public.mission3_save_draft(e,0,'{"test":"fixture-correct"}');
  END IF;
  b:=public.mission3_submit_exercise(e,(a->>'revision')::bigint);
  IF b->>'status'<>'completed' THEN RAISE EXCEPTION 'Exercise % failed: %',e,b; END IF;
  IF e<6 AND b->>'missionCompletedAt' IS NOT NULL THEN RAISE EXCEPTION 'Premature mission award'; END IF;
 END LOOP;
 stamp:=b->>'missionCompletedAt';
 IF stamp IS NULL THEN RAISE EXCEPTION 'Missing final timestamp: %',b; END IF;
 IF (public.mission3_submit_exercise(6,1)->>'missionCompletedAt') IS DISTINCT FROM stamp THEN RAISE EXCEPTION 'Repeated submission altered stamp'; END IF;
 IF (public.mission3_save_draft(6,1,'{}')->>'status')<>'completed' THEN RAISE EXCEPTION 'Completed draft mutable'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.mission_badges WHERE team_id='ae300000-0000-4000-8000-000000000021' AND mission_id=3) THEN RAISE EXCEPTION 'No badge'; END IF;
 IF (SELECT count(*) FROM public.mission3_class_progress_members())<>2 OR NOT EXISTS(SELECT 1 FROM public.mission3_class_progress_members() WHERE team_id='ae300000-0000-4000-8000-000000000021' AND mission_completed AND exercise_6) THEN RAISE EXCEPTION 'Class marker not filtered or final flag missing'; END IF;
 PERFORM set_config('request.jwt.claim.sub','ae300000-0000-4000-8000-000000000005',true);
 IF public.mission3_access_status() OR EXISTS(SELECT 1 FROM public.mission3_exercise_completions WHERE team_id='ae300000-0000-4000-8000-000000000021') THEN RAISE EXCEPTION 'Cross-class leak'; END IF;
 BEGIN PERFORM public.mission3_load_draft(1); RAISE EXCEPTION 'Other class read'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claim.sub','ae300000-0000-4000-8000-000000000001',true);
 PERFORM public.teacher_set_mission3_access('ae300000-0000-4000-8000-000000000011',false);
 PERFORM set_config('request.jwt.claim.sub','ae300000-0000-4000-8000-000000000003',true);
 IF public.mission3_access_status() THEN RAISE EXCEPTION 'Closed class still allowed'; END IF;
END;$test$;
RESET ROLE;
ROLLBACK;
SELECT 'm3_foundation_transaction_passed_and_rolled_back' AS result;