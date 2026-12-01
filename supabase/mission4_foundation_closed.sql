-- Mission 4 foundation. No answer keys or student data in this migration.
-- The global release remains false until integration and isolated acceptance testing.
CREATE TABLE private.mission4_release_config (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 ready boolean NOT NULL DEFAULT false
);
INSERT INTO private.mission4_release_config(singleton,ready) VALUES(true,false);
CREATE TABLE private.mission4_class_release (
 class_id uuid PRIMARY KEY REFERENCES public.classes(id) ON DELETE CASCADE,
 is_open boolean NOT NULL DEFAULT false,
 changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE private.mission4_answer_keys (
 exercise integer PRIMARY KEY CHECK(exercise BETWEEN 1 AND 6),
 expected jsonb NOT NULL CHECK(jsonb_typeof(expected)='object' AND expected<>'{}'::jsonb AND octet_length(expected::text)<=32000)
);
CREATE TABLE public.mission4_team_drafts (
 team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
 exercise integer NOT NULL CHECK(exercise BETWEEN 1 AND 6),
 draft jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(draft)='object' AND octet_length(draft::text)<=32000),
 revision bigint NOT NULL DEFAULT 0 CHECK(revision>=0),
 updated_by uuid REFERENCES public.profiles(id),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(team_id,exercise)
);
CREATE TABLE public.mission4_exercise_completions (
 team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
 exercise integer NOT NULL CHECK(exercise BETWEEN 1 AND 6),
 completed_by uuid NOT NULL REFERENCES public.profiles(id),
 completed_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(team_id,exercise)
);
ALTER TABLE private.mission4_release_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.mission4_class_release ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.mission4_answer_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission4_team_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission4_exercise_completions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.mission4_release_config,private.mission4_class_release,private.mission4_answer_keys,public.mission4_team_drafts,public.mission4_exercise_completions FROM PUBLIC,anon,authenticated;
-- Read-only completion history for team and owning teacher. Drafts go through gated RPCs only.
GRANT SELECT ON public.mission4_exercise_completions TO authenticated;
CREATE POLICY mission4_completion_read ON public.mission4_exercise_completions FOR SELECT TO authenticated
 USING(team_id=(SELECT public.my_team()) OR public.teacher_owns_team(team_id));
CREATE INDEX mission4_drafts_updated_by_idx ON public.mission4_team_drafts(updated_by);
CREATE INDEX mission4_completion_by_idx ON public.mission4_exercise_completions(completed_by);

CREATE FUNCTION private.mission4_ready() RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path=''
 AS $fn$ SELECT coalesce((SELECT ready FROM private.mission4_release_config WHERE singleton),false)
 AND (SELECT count(*)=6 FROM private.mission4_answer_keys)
 AND EXISTS(SELECT 1 FROM public.missions WHERE id=4 AND active); $fn$;
REVOKE ALL ON FUNCTION private.mission4_ready() FROM PUBLIC,anon,authenticated;

CREATE FUNCTION private.mission4_require_team(p_exercise integer) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
DECLARE v_team uuid; v_class uuid; v_open boolean;
BEGIN
 IF p_exercise IS NULL OR p_exercise NOT BETWEEN 1 AND 6 THEN RAISE EXCEPTION 'Ariketa baliogabea' USING ERRCODE='22023'; END IF;
 IF (SELECT auth.uid()) IS NULL THEN RAISE EXCEPTION 'Saioa behar da' USING ERRCODE='42501'; END IF;
 SELECT p.team_id,t.class_id,c.access_open INTO v_team,v_class,v_open
 FROM public.profiles p JOIN public.teams t ON t.id=p.team_id JOIN public.classes c ON c.id=t.class_id
 WHERE p.id=(SELECT auth.uid()) AND p.role='student' FOR SHARE OF p,t,c;
 IF v_team IS NULL OR v_open IS DISTINCT FROM true THEN RAISE EXCEPTION 'Gela itxita dago' USING ERRCODE='42501'; END IF;
 -- Hold the global and per-class release rows until the write transaction ends.
 PERFORM 1 FROM private.mission4_release_config WHERE singleton FOR SHARE;
 SELECT is_open INTO v_open FROM private.mission4_class_release WHERE class_id=v_class FOR SHARE;
 IF v_open IS DISTINCT FROM true OR NOT private.mission4_ready() THEN RAISE EXCEPTION 'Laugarren misioa itxita dago' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.mission_completions WHERE team_id=v_team AND mission_id=3)
 OR (SELECT count(*) FROM public.mission3_exercise_completions WHERE team_id=v_team AND exercise BETWEEN 1 AND 6)<>6
 THEN RAISE EXCEPTION 'Hirugarren misioa amaitu behar da' USING ERRCODE='42501'; END IF;
 -- One lock for the team across the six rooms: saving and sealing cannot race.
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_team::text),31004);
 IF (SELECT count(*) FROM public.mission4_exercise_completions WHERE team_id=v_team AND exercise<p_exercise)<>p_exercise-1
 THEN RAISE EXCEPTION 'Aurreko ariketak amaitu behar dira' USING ERRCODE='42501'; END IF;
 RETURN v_team;
END;$fn$;
REVOKE ALL ON FUNCTION private.mission4_require_team(integer) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION classroom_progress_internal.mission4_access_status() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $fn$
 SELECT coalesce((SELECT CASE WHEN p.role='teacher' THEN true WHEN p.role='student' THEN
  c.access_open AND coalesce(r.is_open,false) AND private.mission4_ready()
  AND EXISTS(SELECT 1 FROM public.mission_completions WHERE team_id=p.team_id AND mission_id=3)
  AND (SELECT count(*) FROM public.mission3_exercise_completions WHERE team_id=p.team_id AND exercise BETWEEN 1 AND 6)=6
 ELSE false END
 FROM public.profiles p LEFT JOIN public.teams t ON t.id=p.team_id LEFT JOIN public.classes c ON c.id=t.class_id
 LEFT JOIN private.mission4_class_release r ON r.class_id=c.id WHERE p.id=(SELECT auth.uid())),false);
$fn$;
CREATE FUNCTION classroom_progress_internal.teacher_set_mission4_access(p_class_id uuid,p_open boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF p_open IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles p JOIN public.classes c ON c.teacher_id=p.id WHERE p.id=(SELECT auth.uid()) AND p.role='teacher' AND c.id=p_class_id)
 THEN RAISE EXCEPTION 'Gela ez dago baimenduta' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM private.mission4_release_config WHERE singleton FOR SHARE;
 IF p_open AND NOT private.mission4_ready() THEN RAISE EXCEPTION 'Misioa prestatzen ari da' USING ERRCODE='42501'; END IF;
 INSERT INTO private.mission4_class_release(class_id,is_open) VALUES(p_class_id,p_open)
 ON CONFLICT(class_id) DO UPDATE SET is_open=excluded.is_open,changed_at=now();
 RETURN p_open;
END;$fn$;

CREATE FUNCTION private.mission4_snapshot(p_team uuid,p_exercise integer,p_status text) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$
 SELECT jsonb_build_object('status',p_status,'draft',coalesce(d.draft,'{}'::jsonb),'revision',coalesce(d.revision,0),
 'completedAt',e.completed_at,'missionCompletedAt',m.completed_at)
 FROM (SELECT 1) x
 LEFT JOIN public.mission4_team_drafts d ON d.team_id=p_team AND d.exercise=p_exercise
 LEFT JOIN public.mission4_exercise_completions e ON e.team_id=p_team AND e.exercise=p_exercise
 LEFT JOIN public.mission_completions m ON m.team_id=p_team AND m.mission_id=4;
$fn$;
REVOKE ALL ON FUNCTION private.mission4_snapshot(uuid,integer,text) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION classroom_progress_internal.mission4_load_draft(p_exercise integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_team uuid;
BEGIN
 v_team:=private.mission4_require_team(p_exercise);
 RETURN private.mission4_snapshot(v_team,p_exercise,CASE WHEN EXISTS(SELECT 1 FROM public.mission4_exercise_completions WHERE team_id=v_team AND exercise=p_exercise) THEN 'completed' ELSE 'loaded' END);
END;$fn$;
CREATE FUNCTION classroom_progress_internal.mission4_save_draft(p_exercise integer,p_revision bigint,p_draft jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_team uuid; v_old jsonb; v_rev bigint;
BEGIN
 v_team:=private.mission4_require_team(p_exercise);
 IF p_revision IS NULL OR p_revision<0 OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 IF EXISTS(SELECT 1 FROM public.mission4_exercise_completions WHERE team_id=v_team AND exercise=p_exercise) THEN RETURN private.mission4_snapshot(v_team,p_exercise,'completed'); END IF;
 INSERT INTO public.mission4_team_drafts(team_id,exercise) VALUES(v_team,p_exercise) ON CONFLICT DO NOTHING;
 SELECT draft,revision INTO v_old,v_rev FROM public.mission4_team_drafts WHERE team_id=v_team AND exercise=p_exercise FOR UPDATE;
 IF p_revision<>v_rev THEN RETURN private.mission4_snapshot(v_team,p_exercise,'conflict'); END IF;
 IF p_draft<>v_old THEN
 UPDATE public.mission4_team_drafts SET draft=p_draft,revision=revision+1,updated_by=(SELECT auth.uid()),updated_at=now()
 WHERE team_id=v_team AND exercise=p_exercise;
 END IF;
 RETURN private.mission4_snapshot(v_team,p_exercise,'saved');
END;$fn$;
CREATE FUNCTION private.mission4_validate(p_exercise integer,p_draft jsonb,p_key jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SECURITY INVOKER SET search_path='' AS $fn$
DECLARE a jsonb:=p_draft->'answers'; i integer; v jsonb; k jsonb;
BEGIN
 IF jsonb_typeof(a) IS DISTINCT FROM 'object' OR p_key IS NULL THEN RETURN false; END IF;
 IF p_exercise=2 THEN
  IF a->'balances' IS DISTINCT FROM p_key->'balances' OR jsonb_typeof(a->'claims') IS DISTINCT FROM 'array' OR jsonb_array_length(a->'claims')<>3 THEN RETURN false; END IF;
  FOR i IN 0..2 LOOP
   v:=a->'claims'->i; k:=p_key->'claims'->i;
   IF jsonb_typeof(v) IS DISTINCT FROM 'object' OR v->'verdict' IS DISTINCT FROM k->'verdict' OR jsonb_typeof(v->'evidence') IS DISTINCT FROM 'array' OR jsonb_array_length(v->'evidence') NOT BETWEEN 1 AND 2 THEN RETURN false; END IF;
   IF NOT (k->'evidence' @> v->'evidence') OR (SELECT count(DISTINCT value) FROM jsonb_array_elements(v->'evidence'))<>jsonb_array_length(v->'evidence') THEN RETURN false; END IF;
  END LOOP;
  RETURN true;
 END IF;
 RETURN coalesce(a=p_key,false);
EXCEPTION WHEN OTHERS THEN RETURN false;
END;$fn$;
REVOKE ALL ON FUNCTION private.mission4_validate(integer,jsonb,jsonb) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION classroom_progress_internal.mission4_submit_exercise(p_exercise integer,p_revision bigint) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_team uuid; v_draft jsonb; v_rev bigint; v_key jsonb;
BEGIN
 v_team:=private.mission4_require_team(p_exercise);
 IF p_revision IS NULL OR p_revision<0 THEN RAISE EXCEPTION 'Berrikuspen baliogabea' USING ERRCODE='22023'; END IF;
 IF EXISTS(SELECT 1 FROM public.mission4_exercise_completions WHERE team_id=v_team AND exercise=p_exercise) THEN RETURN private.mission4_snapshot(v_team,p_exercise,'completed'); END IF;
 SELECT draft,revision INTO v_draft,v_rev FROM public.mission4_team_drafts WHERE team_id=v_team AND exercise=p_exercise FOR UPDATE;
 IF NOT FOUND THEN RETURN private.mission4_snapshot(v_team,p_exercise,'incomplete'); END IF;
 IF p_revision<>v_rev THEN RETURN private.mission4_snapshot(v_team,p_exercise,'conflict'); END IF;
 SELECT expected INTO v_key FROM private.mission4_answer_keys WHERE exercise=p_exercise FOR SHARE;
 IF v_key IS NULL THEN RAISE EXCEPTION 'Egiaztapena ez dago erabilgarri' USING ERRCODE='42501'; END IF;
 -- Exact canonical answers; no client-provided score, completion flag or timestamp is trusted.
 IF NOT private.mission4_validate(p_exercise,v_draft,v_key) THEN RETURN private.mission4_snapshot(v_team,p_exercise,'rejected'); END IF;
 INSERT INTO public.mission4_exercise_completions(team_id,exercise,completed_by) VALUES(v_team,p_exercise,(SELECT auth.uid())) ON CONFLICT DO NOTHING;
 IF (SELECT count(*) FROM public.mission4_exercise_completions WHERE team_id=v_team)=6 THEN
 INSERT INTO public.mission_completions(team_id,mission_id,completed_by,attempt_count)
 VALUES(v_team,4,(SELECT auth.uid()),1) ON CONFLICT DO NOTHING;
 END IF;
 RETURN private.mission4_snapshot(v_team,p_exercise,'completed');
END;$fn$;

CREATE FUNCTION classroom_progress_internal.mission4_class_progress_members()
 RETURNS TABLE(team_id uuid,class_id uuid,team_name text,exercise_1 boolean,exercise_2 boolean,exercise_3 boolean,exercise_4 boolean,exercise_5 boolean,exercise_6 boolean,mission_completed boolean,member_names text[])
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $fn$
 SELECT s.team_id,s.class_id,s.team_name,coalesce(m.e1,false),coalesce(m.e2,false),coalesce(m.e3,false),coalesce(m.e4,false),coalesce(m.e5,false),coalesce(m.e6,false),coalesce(m.n=6,false),s.member_names
 FROM public.mission2_class_progress_members() s
 LEFT JOIN LATERAL(SELECT bool_or(c.exercise=1) e1,bool_or(c.exercise=2) e2,bool_or(c.exercise=3) e3,bool_or(c.exercise=4) e4,bool_or(c.exercise=5) e5,bool_or(c.exercise=6) e6,count(*) n FROM public.mission4_exercise_completions c WHERE c.team_id=s.team_id)m ON true
 WHERE (SELECT auth.uid()) IS NOT NULL AND (public.teacher_owns_team(s.team_id) OR classroom_progress_internal.mission4_access_status())
 ORDER BY lower(s.team_name),s.team_id;
$fn$;

REVOKE ALL ON FUNCTION classroom_progress_internal.mission4_access_status() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission4_access_status() TO authenticated;
CREATE FUNCTION public.mission4_access_status() RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT classroom_progress_internal.mission4_access_status(); $fn$;
REVOKE ALL ON FUNCTION public.mission4_access_status() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission4_access_status() TO authenticated;

REVOKE ALL ON FUNCTION classroom_progress_internal.teacher_set_mission4_access(uuid,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.teacher_set_mission4_access(uuid,boolean) TO authenticated;
CREATE FUNCTION public.teacher_set_mission4_access(p_class_id uuid,p_open boolean) RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT classroom_progress_internal.teacher_set_mission4_access(p_class_id,p_open); $fn$;
REVOKE ALL ON FUNCTION public.teacher_set_mission4_access(uuid,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.teacher_set_mission4_access(uuid,boolean) TO authenticated;

REVOKE ALL ON FUNCTION classroom_progress_internal.mission4_load_draft(integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission4_load_draft(integer) TO authenticated;
CREATE FUNCTION public.mission4_load_draft(p_exercise integer) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT classroom_progress_internal.mission4_load_draft(p_exercise); $fn$;
REVOKE ALL ON FUNCTION public.mission4_load_draft(integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission4_load_draft(integer) TO authenticated;

REVOKE ALL ON FUNCTION classroom_progress_internal.mission4_save_draft(integer,bigint,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission4_save_draft(integer,bigint,jsonb) TO authenticated;
CREATE FUNCTION public.mission4_save_draft(p_exercise integer,p_revision bigint,p_draft jsonb) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT classroom_progress_internal.mission4_save_draft(p_exercise,p_revision,p_draft); $fn$;
REVOKE ALL ON FUNCTION public.mission4_save_draft(integer,bigint,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission4_save_draft(integer,bigint,jsonb) TO authenticated;

REVOKE ALL ON FUNCTION classroom_progress_internal.mission4_submit_exercise(integer,bigint) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission4_submit_exercise(integer,bigint) TO authenticated;
CREATE FUNCTION public.mission4_submit_exercise(p_exercise integer,p_revision bigint) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT classroom_progress_internal.mission4_submit_exercise(p_exercise,p_revision); $fn$;
REVOKE ALL ON FUNCTION public.mission4_submit_exercise(integer,bigint) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission4_submit_exercise(integer,bigint) TO authenticated;

REVOKE ALL ON FUNCTION classroom_progress_internal.mission4_class_progress_members() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission4_class_progress_members() TO authenticated;
CREATE FUNCTION public.mission4_class_progress_members() RETURNS TABLE(team_id uuid,class_id uuid,team_name text,exercise_1 boolean,exercise_2 boolean,exercise_3 boolean,exercise_4 boolean,exercise_5 boolean,exercise_6 boolean,mission_completed boolean,member_names text[]) LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT * FROM classroom_progress_internal.mission4_class_progress_members(); $fn$;
REVOKE ALL ON FUNCTION public.mission4_class_progress_members() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission4_class_progress_members() TO authenticated;

-- Close only the old generic route for room-based mission 4; leave the rest unchanged.
DO $block$
DECLARE d text;
BEGIN
 SELECT pg_get_functiondef('public.submit_mission(integer,jsonb)'::regprocedure) INTO d;
 IF position('p_mission_id in (1,2,3)' IN d)=0 THEN RAISE EXCEPTION 'Unexpected legacy submit_mission definition'; END IF;
 EXECUTE replace(d,'p_mission_id in (1,2,3)','p_mission_id in (1,2,3,4)');
END;$block$;
CREATE FUNCTION classroom_progress_internal.teacher_mission4_release_status() RETURNS TABLE(class_id uuid,is_open boolean,ready boolean) LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $fn$
 SELECT c.id,coalesce(r.is_open,false),private.mission4_ready()
 FROM public.classes c JOIN public.profiles p ON p.id=c.teacher_id
 LEFT JOIN private.mission4_class_release r ON r.class_id=c.id
 WHERE p.id=(SELECT auth.uid()) AND p.role='teacher' ORDER BY c.id;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.teacher_mission4_release_status() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.teacher_mission4_release_status() TO authenticated;
CREATE FUNCTION public.teacher_mission4_release_status() RETURNS TABLE(class_id uuid,is_open boolean,ready boolean) LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT * FROM classroom_progress_internal.teacher_mission4_release_status(); $fn$;
REVOKE ALL ON FUNCTION public.teacher_mission4_release_status() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.teacher_mission4_release_status() TO authenticated;

INSERT INTO private.mission4_answer_keys(exercise,expected) VALUES(1,'{"cases":[{"method":"K","values":["D","M","M","U","U"]},{"method":"C","values":["I","U","L","U","Y"]},{"method":"P","values":["U","L","M","M","U"]},{"method":"K","values":["D","U","U","M","N"]},{"method":"P","values":["U","L","M","M","Y"]},{"method":"C","values":["I","L","U","U","Y"]},{"method":"P","values":["U","L","M","M","U"]},{"method":"C","values":["I","U","U","U","Y"]},{"method":"K","values":["D","U","U","U","U"]},{"method":"P","values":["U","L","M","M","U"]},{"method":"C","values":["I","U","U","U","Y"]},{"method":"K","values":["D","U","U","U","U"]}]}'::jsonb);
INSERT INTO private.mission4_answer_keys(exercise,expected) VALUES(2,'{"balances":[["left","left","left","left","left","left","left"],["left","right","left","right","right","right"]],"claims":[{"verdict":false,"evidence":[2,3]},{"verdict":false,"evidence":[4,5]},{"verdict":true,"evidence":[2,3]}]}'::jsonb);
INSERT INTO private.mission4_answer_keys(exercise,expected) VALUES(3,'{"found":["a","b","c","d"],"links":{"a":"k1","b":"k2","c":"k3","d":"k4"},"claim":"b","evidence":["e1","e2","e3"]}'::jsonb);
INSERT INTO private.mission4_answer_keys(exercise,expected) VALUES(4,'{"seen":["a","b","original"],"marks":{"a":{"A":["join","split"],"B":["join"],"C":["join"]},"b":{"A":["same"],"B":["join"],"C":["join"]}},"cause":["border","forced","risk"],"cases":["Liberia","Ruanda"],"diplomacy":["rivalry","tension","factor"]}'::jsonb);
INSERT INTO private.mission4_answer_keys(exercise,expected) VALUES(5,'{"choices":{"a":["mono","wood"],"b":["mining","waste","mercury"],"c":["culture","hunters"]},"final":"b"}'::jsonb);
INSERT INTO private.mission4_answer_keys(exercise,expected) VALUES(6,'{"wheels":[[2,1,1,1,2],[2,1,2,1,1]],"slots":[["expel","pekin","year"],["organise","resist"],["coalition","land","result"]]}'::jsonb);
NOTIFY pgrst,'reload schema';
