-- PROPOSAL 4.4 · WW1 M2 · NOT APPLIED. Requires ww1_mission_completions and draft proposal 4.2.
-- The six exercises are independent official records. No free text or submitted answers retained.
BEGIN;

CREATE TABLE IF NOT EXISTS public.ww1_mission2_exercise_progress (
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  exercise smallint NOT NULL CHECK(exercise BETWEEN 1 AND 6),
  attempt_count bigint NOT NULL CHECK(attempt_count > 0),
  last_attempt_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  completed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  PRIMARY KEY(team_id,exercise)
);
ALTER TABLE public.ww1_mission2_exercise_progress ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ww1_mission2_exercise_progress FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.ww1_mission2_exercise_progress TO authenticated;
DROP POLICY IF EXISTS ww1_m2_progress_read ON public.ww1_mission2_exercise_progress;
CREATE POLICY ww1_m2_progress_read ON public.ww1_mission2_exercise_progress FOR SELECT TO authenticated
  USING(team_id=(SELECT public.my_team()) OR public.teacher_owns_team(team_id));

-- Same authorization pattern as the existing museum RPCs. Team from the session,
-- checked against the expected team so a stale tab cannot write to another team.
CREATE OR REPLACE FUNCTION ww1_private.m2_grade_team(p_team_id uuid)
RETURNS uuid LANGUAGE plpgsql STABLE SET search_path = '' AS $fn$
DECLARE
 v_uid uuid := (SELECT auth.uid());
 v_team uuid := (SELECT public.my_team());
BEGIN
 IF v_uid IS NULL OR v_team IS NULL OR p_team_id IS DISTINCT FROM v_team
    OR public.class_access_status() IS NOT TRUE
    OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_uid AND team_id=v_team AND role='student')
 THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 RETURN v_team;
END;
$fn$;
REVOKE ALL ON FUNCTION ww1_private.m2_grade_team(uuid) FROM PUBLIC,anon,authenticated;

-- Exact keys from the existing 26-screen mission, unchanged. No per-field hints.
CREATE OR REPLACE FUNCTION ww1_private.m2_grade_valid(p_exercise integer,p_answers jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $fn$
DECLARE
 v_expected constant jsonb := '[{"a":[["bel","fra","rus"],["bel-res","delay","marne","stop"],["taxi","troops","map","report"],["40","belg","mar","tax"]],"review":[[0,"A"],[1,"B"],[2,"C"]]},{"map":["west","east","tannenberg","masurian"],"order":["fr","ru","de","loss"],"links":{"fr":"fr","ru":"ru","de":"de","loss":"loss"},"report":1},[[2,1,3,0],[1,0,1,0],[0,1,0,1]],[[3,1,4,2,0],[1,1,0,1],[1,0,1,0]],[[1,0,1,0,1],[1,0,1,0],[2,1,0]],[[2,0,1,0,1],[0,0,1,0],[0,0,0,1]]]'::jsonb;
BEGIN
 IF p_exercise IS NULL OR p_exercise NOT BETWEEN 1 AND 6 THEN RETURN false; END IF;
 RETURN p_answers IS NOT DISTINCT FROM (v_expected->(p_exercise-1));
END;
$fn$;
REVOKE ALL ON FUNCTION ww1_private.m2_grade_valid(integer,jsonb) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.ww1_m2_submit_exercise(p_team_id uuid,p_exercise integer,p_answers jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE
 v_team uuid := ww1_private.m2_grade_team(p_team_id);
 v_uid uuid := (SELECT auth.uid());
 v_row public.ww1_mission2_exercise_progress%ROWTYPE;
 v_correct boolean;
 v_now timestamptz := pg_catalog.now();
BEGIN
 IF p_exercise IS NULL OR p_exercise NOT BETWEEN 1 AND 6 OR p_answers IS NULL
    OR pg_catalog.jsonb_typeof(p_answers) NOT IN ('array','object')
    OR pg_catalog.octet_length(p_answers::text)>16000
 THEN RAISE EXCEPTION 'Invalid submission' USING ERRCODE='22023'; END IF;
 -- Same lock as 4.2's save RPC: no cross-team or duplicate completion races.
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_team::text),73102);
 SELECT * INTO v_row FROM public.ww1_mission2_exercise_progress WHERE team_id=v_team AND exercise=p_exercise;
 IF FOUND AND v_row.completed_at IS NOT NULL THEN
  RETURN pg_catalog.jsonb_build_object('status','completed','exercise',p_exercise,'completed_at',v_row.completed_at,'attempt_count',v_row.attempt_count);
 END IF;
 -- Every preceding exercise must have been confirmed. No new gate between worlds or missions.
 IF (SELECT count(*) FROM public.ww1_mission2_exercise_progress WHERE team_id=v_team AND exercise<p_exercise AND completed_at IS NOT NULL) <> p_exercise-1 THEN
  RETURN pg_catalog.jsonb_build_object('status','locked','exercise',p_exercise);
 END IF;
 v_correct := ww1_private.m2_grade_valid(p_exercise,p_answers);
 INSERT INTO public.ww1_mission2_exercise_progress(team_id,exercise,attempt_count,last_attempt_at,completed_at,completed_by)
 VALUES(v_team,p_exercise,1,v_now,CASE WHEN v_correct THEN v_now END,CASE WHEN v_correct THEN v_uid END)
 ON CONFLICT(team_id,exercise) DO UPDATE SET
  attempt_count=ww1_mission2_exercise_progress.attempt_count+1,
  last_attempt_at=excluded.last_attempt_at,
  completed_at=excluded.completed_at,
  completed_by=excluded.completed_by
 RETURNING * INTO v_row;
 IF NOT v_correct THEN
  RETURN pg_catalog.jsonb_build_object('status','rejected','exercise',p_exercise,'attempt_count',v_row.attempt_count);
 END IF;
 RETURN pg_catalog.jsonb_build_object('status','completed','exercise',p_exercise,'completed_at',v_row.completed_at,'attempt_count',v_row.attempt_count);
END;
$fn$;
REVOKE ALL ON FUNCTION public.ww1_m2_submit_exercise(uuid,integer,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.ww1_m2_submit_exercise(uuid,integer,jsonb) TO authenticated;

-- Preserve the existing narrative's explicit request for the military seal.
CREATE OR REPLACE FUNCTION public.ww1_m2_confirm_seal(p_team_id uuid)
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE
 v_team uuid := ww1_private.m2_grade_team(p_team_id);
 v_stamp timestamptz;
BEGIN
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_team::text),73102);
 SELECT completed_at INTO v_stamp FROM public.ww1_mission_completions WHERE team_id=v_team AND mission_id=2;
 IF FOUND THEN RETURN v_stamp; END IF; -- Do not fabricate exercise records or change existing stamps.
 IF (SELECT count(*) FROM public.ww1_mission2_exercise_progress WHERE team_id=v_team AND completed_at IS NOT NULL) <> 6 THEN
  RETURN NULL;
 END IF;
 INSERT INTO public.ww1_mission_completions(team_id,mission_id) VALUES(v_team,2)
  ON CONFLICT(team_id,mission_id) DO NOTHING;
 SELECT completed_at INTO v_stamp FROM public.ww1_mission_completions WHERE team_id=v_team AND mission_id=2;
 RETURN v_stamp;
END;
$fn$;
REVOKE ALL ON FUNCTION public.ww1_m2_confirm_seal(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.ww1_m2_confirm_seal(uuid) TO authenticated;

-- Safe compatibility endpoint: cannot bypass the six official exercise records.
-- Replaces the old all-at-once evaluator if it was previously installed.
CREATE OR REPLACE FUNCTION public.ww1_complete_mission2(p_answers jsonb)
RETURNS timestamptz LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $fn$
 SELECT public.ww1_m2_confirm_seal(public.my_team());
$fn$;
REVOKE ALL ON FUNCTION public.ww1_complete_mission2(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.ww1_complete_mission2(jsonb) TO authenticated;
COMMIT;
