-- Add private, server-authoritative exercise counters; no student data is changed.
CREATE TABLE private.mission4_attempt_counters (
 team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
 exercise integer NOT NULL CHECK(exercise BETWEEN 1 AND 6),
 attempts integer NOT NULL DEFAULT 0 CHECK(attempts>=0),
 rejected integer NOT NULL DEFAULT 0 CHECK(rejected>=0 AND rejected<=attempts),
 last_attempt_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(team_id,exercise)
);
ALTER TABLE private.mission4_attempt_counters ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.mission4_attempt_counters FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION classroom_progress_internal.mission4_submit_exercise(p_exercise integer,p_revision bigint) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_team uuid; v_draft jsonb; v_rev bigint; v_key jsonb; v_ok boolean;
BEGIN
 v_team:=private.mission4_require_team(p_exercise);
 IF p_revision IS NULL OR p_revision<0 THEN RAISE EXCEPTION 'Berrikuspen baliogabea' USING ERRCODE='22023'; END IF;
 IF EXISTS(SELECT 1 FROM public.mission4_exercise_completions WHERE team_id=v_team AND exercise=p_exercise) THEN RETURN private.mission4_snapshot(v_team,p_exercise,'completed'); END IF;
 SELECT draft,revision INTO v_draft,v_rev FROM public.mission4_team_drafts WHERE team_id=v_team AND exercise=p_exercise FOR UPDATE;
 IF NOT FOUND THEN RETURN private.mission4_snapshot(v_team,p_exercise,'incomplete'); END IF;
 IF p_revision<>v_rev THEN RETURN private.mission4_snapshot(v_team,p_exercise,'conflict'); END IF;
 SELECT expected INTO v_key FROM private.mission4_answer_keys WHERE exercise=p_exercise FOR SHARE;
 IF v_key IS NULL THEN RAISE EXCEPTION 'Egiaztapena ez dago erabilgarri' USING ERRCODE='42501'; END IF;
 v_ok:=private.mission4_validate(p_exercise,v_draft,v_key);
 INSERT INTO private.mission4_attempt_counters(team_id,exercise,attempts,rejected,last_attempt_at)
 VALUES(v_team,p_exercise,1,CASE WHEN v_ok THEN 0 ELSE 1 END,now())
 ON CONFLICT(team_id,exercise) DO UPDATE SET attempts=mission4_attempt_counters.attempts+1,rejected=mission4_attempt_counters.rejected+excluded.rejected,last_attempt_at=excluded.last_attempt_at;
 IF NOT v_ok THEN RETURN private.mission4_snapshot(v_team,p_exercise,'rejected'); END IF;
 INSERT INTO public.mission4_exercise_completions(team_id,exercise,completed_by) VALUES(v_team,p_exercise,(SELECT auth.uid())) ON CONFLICT DO NOTHING;
 IF (SELECT count(*) FROM public.mission4_exercise_completions WHERE team_id=v_team)=6 THEN
  INSERT INTO public.mission_completions(team_id,mission_id,completed_by,attempt_count)
  VALUES(v_team,4,(SELECT auth.uid()),greatest(1,(SELECT coalesce(sum(attempts),0)::integer FROM private.mission4_attempt_counters WHERE team_id=v_team))) ON CONFLICT DO NOTHING;
 END IF;
 RETURN private.mission4_snapshot(v_team,p_exercise,'completed');
END;$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.mission4_submit_exercise(integer,bigint) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission4_submit_exercise(integer,bigint) TO authenticated;

CREATE FUNCTION classroom_progress_internal.teacher_mission4_observations(p_class_id uuid DEFAULT NULL)
RETURNS TABLE(team_id uuid,class_id uuid,exercise integer,attempts integer,rejected integer,last_activity timestamptz,completed_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $fn$
 SELECT t.id,t.class_id,e.n,coalesce(a.attempts,0),coalesce(a.rejected,0),greatest(a.last_attempt_at,d.updated_at,c.completed_at),c.completed_at
 FROM public.teams t JOIN public.classes cl ON cl.id=t.class_id
 JOIN public.profiles p ON p.id=cl.teacher_id AND p.id=(SELECT auth.uid()) AND p.role='teacher'
 CROSS JOIN generate_series(1,6) e(n)
 LEFT JOIN private.mission4_attempt_counters a ON a.team_id=t.id AND a.exercise=e.n
 LEFT JOIN public.mission4_team_drafts d ON d.team_id=t.id AND d.exercise=e.n
 LEFT JOIN public.mission4_exercise_completions c ON c.team_id=t.id AND c.exercise=e.n
 WHERE p_class_id IS NULL OR t.class_id=p_class_id
 ORDER BY t.id,e.n;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.teacher_mission4_observations(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.teacher_mission4_observations(uuid) TO authenticated;
CREATE FUNCTION public.teacher_mission4_observations(p_class_id uuid DEFAULT NULL)
RETURNS TABLE(team_id uuid,class_id uuid,exercise integer,attempts integer,rejected integer,last_activity timestamptz,completed_at timestamptz)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$
 SELECT * FROM classroom_progress_internal.teacher_mission4_observations(p_class_id);
$fn$;
REVOKE ALL ON FUNCTION public.teacher_mission4_observations(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.teacher_mission4_observations(uuid) TO authenticated;

DO $test$
BEGIN
 IF private.mission4_ready() OR EXISTS(SELECT 1 FROM private.mission4_class_release WHERE is_open) THEN RAISE EXCEPTION 'Keep mission 4 closed'; END IF;
 IF EXISTS(SELECT 1 FROM public.teacher_mission4_observations(NULL)) THEN RAISE EXCEPTION 'Unauthenticated observation leak'; END IF;
 IF has_table_privilege('authenticated','private.mission4_attempt_counters','SELECT') OR has_table_privilege('authenticated','private.mission4_attempt_counters','INSERT') THEN RAISE EXCEPTION 'Counter access leak'; END IF;
END;$test$;
