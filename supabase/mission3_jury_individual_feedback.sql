CREATE OR REPLACE FUNCTION classroom_progress_internal.mission3_submit_exercise(p_exercise integer, p_revision bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE v_team uuid; v_draft jsonb; v_rev bigint; v_key jsonb;
BEGIN
 v_team:=private.mission3_require_team(p_exercise);
 IF p_revision IS NULL OR p_revision<0 THEN RAISE EXCEPTION 'Berrikuspen baliogabea' USING ERRCODE='22023'; END IF;
 IF EXISTS(SELECT 1 FROM public.mission3_exercise_completions WHERE team_id=v_team AND exercise=p_exercise) THEN RETURN private.mission3_snapshot(v_team,p_exercise,'completed'); END IF;
 SELECT draft,revision INTO v_draft,v_rev FROM public.mission3_team_drafts WHERE team_id=v_team AND exercise=p_exercise FOR UPDATE;
 IF NOT FOUND THEN RETURN private.mission3_snapshot(v_team,p_exercise,'incomplete'); END IF;
 IF p_revision<>v_rev THEN RETURN private.mission3_snapshot(v_team,p_exercise,'conflict'); END IF;
 PERFORM private.mission3_consume_budget(v_team,p_exercise,'submit'); SELECT expected INTO v_key FROM private.mission3_answer_keys WHERE exercise=p_exercise FOR SHARE;
 IF v_key IS NULL THEN RAISE EXCEPTION 'Egiaztapena ez dago erabilgarri' USING ERRCODE='42501'; END IF;
 -- Exact canonical answers; no client-provided score, completion flag or timestamp is trusted.
 IF v_draft<>v_key AND NOT coalesce(p_exercise=2 AND v_key ? 'red_axis' AND v_key ? 'blue_axis' AND v_draft=(v_key || jsonb_build_object('red_axis',v_key->'blue_axis','blue_axis',v_key->'red_axis')),false) THEN PERFORM private.mission3_record_observation(p_exercise,'submit',false); RETURN private.mission3_snapshot(v_team,p_exercise,'rejected') ||
 CASE WHEN p_exercise=6 THEN jsonb_build_object('incorrectFields',
   (SELECT coalesce(jsonb_agg(k ORDER BY k),'[]'::jsonb)
    FROM jsonb_object_keys(v_key) AS fields(k)
    WHERE (v_draft->k) IS DISTINCT FROM (v_key->k)))
 ELSE '{}'::jsonb END; END IF;
 INSERT INTO public.mission3_exercise_completions(team_id,exercise,completed_by) VALUES(v_team,p_exercise,(SELECT auth.uid())) ON CONFLICT DO NOTHING;
 IF (SELECT count(*) FROM public.mission3_exercise_completions WHERE team_id=v_team)=6 THEN
 INSERT INTO public.mission_completions(team_id,mission_id,completed_by,attempt_count)
 VALUES(v_team,3,(SELECT auth.uid()),1) ON CONFLICT DO NOTHING;
 END IF;
 PERFORM private.mission3_record_observation(p_exercise,'submit',true); RETURN private.mission3_snapshot(v_team,p_exercise,'completed');
END;$function$
