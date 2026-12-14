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
