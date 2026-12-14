-- Test fixture ONLY. Run exclusively on the disposable PostgreSQL service in CI.
\set ON_ERROR_STOP on
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN;
CREATE SCHEMA auth;
CREATE SCHEMA ww1_private;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT nullif(current_setting('test.uid',true),'')::uuid
$$;
GRANT USAGE ON SCHEMA auth TO authenticated,anon;
CREATE TABLE public.teams(id uuid PRIMARY KEY);
CREATE TABLE public.profiles(id uuid PRIMARY KEY,team_id uuid REFERENCES public.teams(id),role text NOT NULL);
INSERT INTO public.teams VALUES('10000000-0000-4000-8000-000000000001'),('10000000-0000-4000-8000-000000000002');
INSERT INTO public.profiles VALUES('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','student'),('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','student'),('20000000-0000-4000-8000-000000000003',null,'teacher');
CREATE FUNCTION public.my_team() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT team_id FROM public.profiles WHERE id=auth.uid() AND role='student'
$$;
CREATE FUNCTION public.teacher_owns_team(p_team uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT auth.uid()='20000000-0000-4000-8000-000000000003'::uuid AND p_team='10000000-0000-4000-8000-000000000001'::uuid
$$;
CREATE FUNCTION public.class_access_status() RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT coalesce(current_setting('test.class_open',true),'yes')='yes'
$$;
\ir ../supabase/ww1_mission_completions.sql
\ir ../supabase/ww1_mission2_drafts_proposal.sql
\ir ../supabase/ww1_mission2_grading_proposal.sql
-- The fixture mirrors the contracts of auth and class ownership, not the real project.
CREATE FUNCTION public.test_assert(p_ok boolean,p_label text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF p_ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAILED: %',p_label; END IF; RAISE NOTICE 'PASS: %',p_label; END;
$$;
SELECT public.test_assert(NOT has_table_privilege('authenticated','public.ww1_mission2_team_drafts','INSERT'),'no direct draft insertion');
SELECT public.test_assert(NOT has_table_privilege('authenticated','public.ww1_mission2_exercise_progress','UPDATE'),'no direct grading update');
SELECT public.test_assert(NOT has_function_privilege('anon','public.ww1_m2_confirm_seal(uuid)','EXECUTE'),'anonymous seal denied');
SELECT public.test_assert(NOT has_function_privilege('authenticated','ww1_private.m2_grade_valid(integer,jsonb)','EXECUTE'),'private validator denied');
SET ROLE authenticated;
SELECT set_config('test.uid','20000000-0000-4000-8000-000000000001',false);
SELECT public.test_assert((public.ww1_m2_save_draft('10000000-0000-4000-8000-000000000001',1,1,'{"step":0,"a":[[null,null,null],[null,null,null,null],[null,null,null,null],[null,null,null,null]],"passed":[false,false,false,false],"causalPassed":false,"review":[[null,null],[null,null],[null,null]]}'::jsonb,0)->>'revision')='1','first draft saved');
SELECT public.test_assert((public.ww1_m2_save_draft('10000000-0000-4000-8000-000000000001',1,1,'{"step":0,"a":[[null,null,null],[null,null,null,null],[null,null,null,null],[null,null,null,null]],"passed":[false,false,false,false],"causalPassed":false,"review":[[null,null],[null,null],[null,null]]}'::jsonb,0)->>'status')='conflict','stale revision rejected');
SELECT public.test_assert((public.ww1_m2_save_draft('10000000-0000-4000-8000-000000000001',1,1,'{"step":1,"a":[[null,null,null],[null,null,null,null],[null,null,null,null],[null,null,null,null]],"passed":[false,false,false,false],"causalPassed":false,"review":[[null,null],[null,null],[null,null]]}'::jsonb,1)->>'revision')='2','new revision accepted');
DO $$ BEGIN
 PERFORM public.ww1_m2_save_draft('10000000-0000-4000-8000-000000000002',1,1,'{"step":0,"a":[[null,null,null],[null,null,null,null],[null,null,null,null],[null,null,null,null]],"passed":[false,false,false,false],"causalPassed":false,"review":[[null,null],[null,null],[null,null]]}'::jsonb,0);
 RAISE EXCEPTION 'foreign team write allowed';
EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: foreign team write denied'; END $$;
DO $$ BEGIN
 PERFORM public.ww1_m2_save_draft('10000000-0000-4000-8000-000000000001',1,1,'{"step":0,"a":[[null,null,null],[null,null,null,null],[null,null,null,null],[null,null,null,null]],"passed":[false,false,false,false],"causalPassed":false,"review":[[null,null],[null,null],[null,null]],"note":"private"}'::jsonb,2);
 RAISE EXCEPTION 'private note accepted';
EXCEPTION WHEN invalid_parameter_value THEN RAISE NOTICE 'PASS: private note rejected'; END $$;
SELECT set_config('test.class_open','no',false);
DO $$ BEGIN
 PERFORM public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',1,'{"a":[["bel","fra","rus"],["bel-res","delay","marne","stop"],["taxi","troops","map","report"],["40","belg","mar","tax"]],"review":[[0,"A"],[1,"B"],[2,"C"]]}'::jsonb);
 RAISE EXCEPTION 'closed class allowed';
EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: closed class denied'; END $$;
SELECT set_config('test.class_open','yes',false);
SELECT public.test_assert(public.ww1_m2_confirm_seal('10000000-0000-4000-8000-000000000001') IS NULL,'no early stamp');
SELECT public.test_assert(public.ww1_complete_mission2('[]') IS NULL,'legacy endpoint cannot bypass');
SELECT public.test_assert((public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',2,'{"map":["west","east","tannenberg","masurian"],"order":["fr","ru","de","loss"],"links":{"fr":"fr","ru":"ru","de":"de","loss":"loss"},"report":1}'::jsonb)->>'status')='locked','out of sequence locked');
SELECT public.test_assert((public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',1,'{}')->>'status')='rejected','wrong answer rejected');
SELECT public.test_assert((public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',1,'{"a":[["bel","fra","rus"],["bel-res","delay","marne","stop"],["taxi","troops","map","report"],["40","belg","mar","tax"]],"review":[[0,"A"],[1,"B"],[2,"C"]]}'::jsonb)->>'status')='completed','exercise 1 accepted');
SELECT public.test_assert((public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',2,'{"map":["west","east","tannenberg","masurian"],"order":["fr","ru","de","loss"],"links":{"fr":"fr","ru":"ru","de":"de","loss":"loss"},"report":1}'::jsonb)->>'status')='completed','exercise 2 accepted');
SELECT public.test_assert((public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',3,'[[2,1,3,0],[1,0,1,0],[0,1,0,1]]'::jsonb)->>'status')='completed','exercise 3 accepted');
SELECT public.test_assert((public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',4,'[[3,1,4,2,0],[1,1,0,1],[1,0,1,0]]'::jsonb)->>'status')='completed','exercise 4 accepted');
SELECT public.test_assert((public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',5,'[[1,0,1,0,1],[1,0,1,0],[2,1,0]]'::jsonb)->>'status')='completed','exercise 5 accepted');
SELECT public.test_assert((public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',6,'[[2,0,1,0,1],[0,0,1,0],[0,0,0,1]]'::jsonb)->>'status')='completed','exercise 6 accepted');
SELECT public.test_assert((public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',1,'{"a":[["bel","fra","rus"],["bel-res","delay","marne","stop"],["taxi","troops","map","report"],["40","belg","mar","tax"]],"review":[[0,"A"],[1,"B"],[2,"C"]]}'::jsonb)->>'attempt_count')='2','repeated completion not counted');
SELECT public.test_assert(public.ww1_m2_confirm_seal('10000000-0000-4000-8000-000000000001') IS NOT NULL,'seal after six records');
SELECT public.test_assert(public.ww1_m2_confirm_seal('10000000-0000-4000-8000-000000000001')=(SELECT completed_at FROM public.ww1_mission_completions WHERE team_id='10000000-0000-4000-8000-000000000001' AND mission_id=2),'stable seal date');
SELECT public.test_assert((public.ww1_m2_save_draft('10000000-0000-4000-8000-000000000001',1,1,'{"step":0,"a":[[null,null,null],[null,null,null,null],[null,null,null,null],[null,null,null,null]],"passed":[false,false,false,false],"causalPassed":false,"review":[[null,null],[null,null],[null,null]]}'::jsonb,2)->>'status')='completed','completed mission frozen');
SELECT set_config('test.uid','20000000-0000-4000-8000-000000000002',false);
SELECT public.test_assert((SELECT count(*) FROM public.ww1_mission2_team_drafts)=0,'foreign drafts invisible');
SELECT public.test_assert((SELECT count(*) FROM public.ww1_mission2_exercise_progress)=0,'foreign progress invisible');
SELECT public.test_assert((SELECT count(*) FROM public.ww1_mission_completions)=0,'foreign stamp invisible');
SELECT set_config('test.uid','20000000-0000-4000-8000-000000000003',false);
SELECT public.test_assert((SELECT count(*) FROM public.ww1_mission2_exercise_progress)=6,'teacher reads owned team');
DO $$ BEGIN
 PERFORM public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',1,'{"a":[["bel","fra","rus"],["bel-res","delay","marne","stop"],["taxi","troops","map","report"],["40","belg","mar","tax"]],"review":[[0,"A"],[1,"B"],[2,"C"]]}'::jsonb);
 RAISE EXCEPTION 'teacher submission allowed';
EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: teacher cannot submit'; END $$;
RESET ROLE;
SELECT public.test_assert((SELECT count(*) FROM public.ww1_mission_completions)=1,'no duplicate stamps');

-- Phase 7.3: disposable fixture only.
\ir ../supabase/ww1_mission2_formative_proposal.sql
SELECT public.test_assert(NOT has_table_privilege('authenticated','ww1_private.m2_formative_events','SELECT'),'formative raw events private');
SELECT public.test_assert(NOT has_function_privilege('anon','public.ww1_m2_record_formative(uuid,uuid,integer,integer,text)','EXECUTE'),'anonymous formative write denied');
SELECT public.test_assert(NOT has_function_privilege('anon','public.ww1_m2_teacher_formative(uuid)','EXECUTE'),'anonymous formative read denied');
SET ROLE authenticated;
SELECT set_config('test.uid','20000000-0000-4000-8000-000000000001',false);
SELECT public.test_assert(public.ww1_m2_record_formative('10000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001',1,1,'incorrect')='accepted','formative incorrect accepted');
SELECT public.test_assert(public.ww1_m2_record_formative('10000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001',1,1,'incorrect')='duplicate','formative retry idempotent');
SELECT public.test_assert(public.ww1_m2_record_formative('10000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000002',1,1,'passed')='accepted','formative correct accepted');
SELECT public.test_assert(public.ww1_m2_record_formative('10000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000003',1,0,'technical')='accepted','technical separate');
DO $$ BEGIN PERFORM public.ww1_m2_record_formative('10000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001',1,1,'passed'); RAISE EXCEPTION 'changed UUID accepted'; EXCEPTION WHEN invalid_parameter_value THEN RAISE NOTICE 'PASS: changed UUID rejected'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_record_formative('10000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000004',3,5,'incorrect'); RAISE EXCEPTION 'invalid phase accepted'; EXCEPTION WHEN invalid_parameter_value THEN RAISE NOTICE 'PASS: invalid phase rejected'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_record_formative('10000000-0000-4000-8000-000000000002','30000000-0000-4000-8000-000000000005',1,1,'incorrect'); RAISE EXCEPTION 'foreign formative write'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: foreign formative write denied'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_teacher_formative('10000000-0000-4000-8000-000000000001'); RAISE EXCEPTION 'student read aggregate'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: student cannot read teacher aggregate'; END $$;
SELECT set_config('test.class_open','no',false);
DO $$ BEGIN PERFORM public.ww1_m2_record_formative('10000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000006',1,1,'incorrect'); RAISE EXCEPTION 'closed class accepted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: closed class formative denied'; END $$;
SELECT set_config('test.class_open','yes',false);
SELECT set_config('test.uid','20000000-0000-4000-8000-000000000003',false);
SELECT public.test_assert((SELECT checks=2 AND incorrect=1 AND technical=0 FROM public.ww1_m2_teacher_formative('10000000-0000-4000-8000-000000000001') WHERE exercise=1 AND phase=1),'teacher sees two checks one incorrect, deduplicated');
SELECT public.test_assert((SELECT checks=0 AND incorrect=0 AND technical=1 FROM public.ww1_m2_teacher_formative('10000000-0000-4000-8000-000000000001') WHERE exercise=1 AND phase=0),'technical not a pedagogical error');
DO $$ BEGIN PERFORM public.ww1_m2_teacher_formative('10000000-0000-4000-8000-000000000002'); RAISE EXCEPTION 'foreign read allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: foreign teacher aggregate denied'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_record_formative('10000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000007',1,1,'incorrect'); RAISE EXCEPTION 'teacher write accepted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: teacher cannot generate formative events'; END $$;
RESET ROLE;
SELECT public.test_assert((SELECT count(*) FROM public.ww1_mission2_exercise_progress)=6 AND (SELECT count(*) FROM public.ww1_mission_completions)=1,'formative events do not change official progress or seals');

-- Phase 7.5, disposable fixture only. Extend class/ownership contract.
CREATE TABLE public.classes(id uuid PRIMARY KEY,teacher_id uuid NOT NULL REFERENCES public.profiles(id),access_open boolean NOT NULL DEFAULT true);
INSERT INTO public.profiles VALUES('20000000-0000-4000-8000-000000000004',null,'teacher');
INSERT INTO public.classes VALUES('40000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000003',true),('40000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000004',true);
ALTER TABLE public.teams ADD COLUMN class_id uuid REFERENCES public.classes(id);
UPDATE public.teams SET class_id='40000000-0000-4000-8000-000000000001' WHERE id='10000000-0000-4000-8000-000000000001';
UPDATE public.teams SET class_id='40000000-0000-4000-8000-000000000002' WHERE id='10000000-0000-4000-8000-000000000002';
\ir ../supabase/ww1_mission2_teacher_proposal.sql
SELECT public.test_assert(NOT has_table_privilege('authenticated','ww1_private.m2_teacher_rubric','SELECT'),'rubric raw table private');
SELECT public.test_assert(NOT has_function_privilege('anon','public.ww1_m2_teacher_save_rubric(uuid,integer,text,bigint)','EXECUTE'),'anonymous rubric write denied');
SELECT public.test_assert(NOT has_function_privilege('anon','public.ww1_m2_teacher_set_access(uuid,boolean)','EXECUTE'),'anonymous release denied');
SET ROLE authenticated;
SELECT set_config('test.uid','20000000-0000-4000-8000-000000000001',false);
SELECT public.test_assert(public.ww1_m2_access_status()=false,'mission defaults closed');
DO $$ BEGIN PERFORM public.ww1_m2_confirm_seal('10000000-0000-4000-8000-000000000001'); RAISE EXCEPTION 'closed seal allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: closed mission seal denied'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_submit_exercise('10000000-0000-4000-8000-000000000001',1,'{}'); RAISE EXCEPTION 'closed submission allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: closed mission submission denied'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_save_draft('10000000-0000-4000-8000-000000000001',1,1,'{"step":0,"a":[[null,null,null],[null,null,null,null],[null,null,null,null],[null,null,null,null]],"passed":[false,false,false,false],"causalPassed":false,"review":[[null,null],[null,null],[null,null]]}',2); RAISE EXCEPTION 'closed draft allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: closed mission draft denied'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_record_formative('10000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000008',1,1,'incorrect'); RAISE EXCEPTION 'closed formative allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: closed mission formative denied'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_teacher_set_access('40000000-0000-4000-8000-000000000001',true); RAISE EXCEPTION 'student release allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: student release denied'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_teacher_rubric('10000000-0000-4000-8000-000000000001'); RAISE EXCEPTION 'student rubric read allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: student rubric read denied'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_teacher_save_rubric('10000000-0000-4000-8000-000000000001',1,'advanced',0); RAISE EXCEPTION 'student rubric write allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: student rubric write denied'; END $$;
SELECT set_config('test.uid','20000000-0000-4000-8000-000000000003',false);
SELECT public.test_assert(public.ww1_m2_teacher_set_access('40000000-0000-4000-8000-000000000001',true),'owner opens own class');
DO $$ BEGIN PERFORM public.ww1_m2_teacher_set_access('40000000-0000-4000-8000-000000000002',true); RAISE EXCEPTION 'foreign release allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: foreign release denied'; END $$;
SELECT public.test_assert((public.ww1_m2_teacher_save_rubric('10000000-0000-4000-8000-000000000001',1,'developing',0)->>'revision')='1','manual rubric saved');
SELECT public.test_assert((public.ww1_m2_teacher_save_rubric('10000000-0000-4000-8000-000000000001',1,'advanced',0)->>'status')='conflict','stale rubric write denied');
SELECT public.test_assert((SELECT level='developing' FROM public.ww1_m2_teacher_rubric('10000000-0000-4000-8000-000000000001') WHERE exercise=1),'manual rubric read own');
DO $$ BEGIN PERFORM public.ww1_m2_teacher_rubric('10000000-0000-4000-8000-000000000002'); RAISE EXCEPTION 'foreign rubric read allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: foreign rubric read denied'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_teacher_save_rubric('10000000-0000-4000-8000-000000000002',1,'advanced',0); RAISE EXCEPTION 'foreign rubric write allowed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: foreign rubric write denied'; END $$;
DO $$ BEGIN PERFORM public.ww1_m2_teacher_save_rubric('10000000-0000-4000-8000-000000000001',7,'advanced',0); RAISE EXCEPTION 'invalid rubric allowed'; EXCEPTION WHEN invalid_parameter_value THEN RAISE NOTICE 'PASS: invalid rubric denied'; END $$;
SELECT set_config('test.uid','20000000-0000-4000-8000-000000000001',false);
SELECT public.test_assert(public.ww1_m2_access_status(),'own class open');
SELECT public.test_assert(public.ww1_m2_confirm_seal('10000000-0000-4000-8000-000000000001') IS NOT NULL,'existing seal preserved on opening');
SELECT set_config('test.uid','20000000-0000-4000-8000-000000000002',false);
SELECT public.test_assert(NOT public.ww1_m2_access_status(),'other class remains closed');
SELECT set_config('test.uid','20000000-0000-4000-8000-000000000003',false);
SELECT public.test_assert(public.ww1_m2_teacher_set_access('40000000-0000-4000-8000-000000000001',false)=false,'owner closes own class');
SELECT public.test_assert((SELECT level='developing' FROM public.ww1_m2_teacher_rubric('10000000-0000-4000-8000-000000000001') WHERE exercise=1),'rubric preserved on close');
SELECT public.test_assert((public.ww1_m2_teacher_save_rubric('10000000-0000-4000-8000-000000000001',1,'unobserved',1)->>'revision')='2','rubric reset retains revision');
RESET ROLE;
SELECT public.test_assert((SELECT count(*) FROM public.ww1_mission2_exercise_progress)=6 AND (SELECT count(*) FROM public.ww1_mission_completions)=1 AND (SELECT count(*) FROM public.ww1_mission2_team_drafts)=1,'release and rubric preserve official results and drafts');
