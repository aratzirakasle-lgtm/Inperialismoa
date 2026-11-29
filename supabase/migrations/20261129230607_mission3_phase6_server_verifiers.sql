-- Review proposal: team-level bounded rate accounting; no answer values or individual tracking.
CREATE TABLE private.mission3_attempt_windows(
 team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
 exercise integer NOT NULL CHECK(exercise BETWEEN 1 AND 6),
 kind text NOT NULL CHECK(kind IN ('check','submit')),
 window_seconds integer NOT NULL CHECK(window_seconds IN (15,30,300)),
 window_start timestamptz NOT NULL,
 hits integer NOT NULL CHECK(hits>0),
 PRIMARY KEY(team_id,exercise,kind,window_seconds)
);
ALTER TABLE private.mission3_attempt_windows ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.mission3_attempt_windows FROM PUBLIC,anon,authenticated;
CREATE FUNCTION private.mission3_consume_budget(p_team uuid,p_exercise integer,p_kind text)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
DECLARE seconds integer; lim integer; used integer; now_at timestamptz:=clock_timestamp();
BEGIN
 IF p_team IS NULL OR p_kind NOT IN ('check','submit') OR p_exercise NOT BETWEEN 1 AND 6 THEN RAISE EXCEPTION 'Baimenik gabe' USING ERRCODE='42501'; END IF;
 FOREACH seconds IN ARRAY CASE WHEN p_kind='check' THEN ARRAY[15,300] ELSE ARRAY[30,300] END LOOP
  lim:=CASE WHEN p_kind='check' THEN CASE WHEN seconds=15 THEN 12 ELSE 60 END ELSE CASE WHEN seconds=30 THEN 8 ELSE 24 END END;
  INSERT INTO private.mission3_attempt_windows AS w(team_id,exercise,kind,window_seconds,window_start,hits)
  VALUES(p_team,p_exercise,p_kind,seconds,now_at,1)
  ON CONFLICT(team_id,exercise,kind,window_seconds) DO UPDATE SET
   hits=CASE WHEN now_at>=w.window_start+make_interval(secs=>seconds) THEN 1 ELSE w.hits+1 END,
   window_start=CASE WHEN now_at>=w.window_start+make_interval(secs=>seconds) THEN now_at ELSE w.window_start END
  RETURNING hits INTO used;
  IF used>lim THEN RAISE EXCEPTION 'M3_RATE_LIMIT: Itxaron pixka bat eta saiatu berriro.' USING ERRCODE='P0001'; END IF;
 END LOOP;
END;
$fn$;
REVOKE ALL ON FUNCTION private.mission3_consume_budget(uuid,integer,text) FROM PUBLIC,anon,authenticated;
-- The official grader is unchanged except for an attempt budget after revision/idempotence checks.
DO $migration$
DECLARE d text; marker text:='SELECT expected INTO v_key FROM private.mission3_answer_keys WHERE exercise=p_exercise FOR SHARE;';
BEGIN
 IF EXISTS(SELECT 1 FROM private.mission3_release_config WHERE ready) THEN RAISE EXCEPTION 'Mission 3 must stay closed'; END IF;
 SELECT pg_get_functiondef('classroom_progress_internal.mission3_submit_exercise(integer,bigint)'::regprocedure) INTO d;
 IF position(marker IN d)=0 OR position('mission3_consume_budget' IN d)>0 THEN RAISE EXCEPTION 'Unexpected verifier definition'; END IF;
 EXECUTE replace(d,marker,'PERFORM private.mission3_consume_budget(v_team,p_exercise,''submit''); '||marker);
END;
$migration$;
NOTIFY pgrst,'reload schema';


-- Phase 6 proposal, NOT deployed or registered as a migration.
-- Only a signed-in teacher can check an Atlas preview; no write and no answer key is returned.
CREATE FUNCTION classroom_progress_internal.teacher_mission3_preview_atlas(p_draft jsonb)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.role='teacher')
 THEN RAISE EXCEPTION 'Baimenik gabe' USING ERRCODE='42501'; END IF;
 IF p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 RETURN coalesce((SELECT p_draft=k.expected FROM private.mission3_answer_keys k WHERE k.exercise=3),false);
END;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.teacher_mission3_preview_atlas(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.teacher_mission3_preview_atlas(jsonb) TO authenticated;
CREATE FUNCTION public.teacher_mission3_preview_atlas(p_draft jsonb)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$
 SELECT classroom_progress_internal.teacher_mission3_preview_atlas(p_draft);
$fn$;
REVOKE ALL ON FUNCTION public.teacher_mission3_preview_atlas(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.teacher_mission3_preview_atlas(jsonb) TO authenticated;
NOTIFY pgrst,'reload schema';


-- Proposal only. The existing official submission remains the sole source of completion.
-- Return a boolean for a single stage, not answer keys or field-level hints.
CREATE FUNCTION classroom_progress_internal.mission3_check_fachoda_phase(p_phase integer,p_draft jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE k jsonb; fields text[]; axes_ok boolean; location_ok boolean; is_teacher boolean;
BEGIN
 IF p_phase IS NULL OR p_phase NOT BETWEEN 0 AND 2 OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 is_teacher:=EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher');
 IF NOT is_teacher THEN
  PERFORM private.mission3_consume_budget(private.mission3_require_team(2),2,'check');
 END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=2;
 IF k IS NULL THEN RETURN false; END IF;
 axes_ok:=coalesce((p_draft->'red_axis'=k->'red_axis' AND p_draft->'blue_axis'=k->'blue_axis') OR (p_draft->'red_axis'=k->'blue_axis' AND p_draft->'blue_axis'=k->'red_axis'),false);
 location_ok:=coalesce(p_draft->'region'=k->'region' AND p_draft->'year'=k->'year',false);
 IF p_phase=0 THEN RETURN axes_ok; END IF;
 IF NOT is_teacher AND NOT axes_ok THEN RETURN false; END IF;
 IF p_phase=1 THEN RETURN location_ok; END IF;
 IF NOT is_teacher AND NOT location_ok THEN RETURN false; END IF;
 SELECT array_agg(key ORDER BY key) INTO fields FROM jsonb_object_keys(k) AS x(key) WHERE left(key,7)='answer_';
 IF coalesce(cardinality(fields),0)<>3 THEN RETURN false; END IF;
 RETURN NOT EXISTS(SELECT 1 FROM unnest(fields) AS f(key) WHERE p_draft->f.key IS DISTINCT FROM k->f.key);
END;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.mission3_check_fachoda_phase(integer,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission3_check_fachoda_phase(integer,jsonb) TO authenticated;
CREATE FUNCTION public.mission3_check_fachoda_phase(p_phase integer,p_draft jsonb)
RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$
 SELECT classroom_progress_internal.mission3_check_fachoda_phase(p_phase,p_draft);
$fn$;
REVOKE ALL ON FUNCTION public.mission3_check_fachoda_phase(integer,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission3_check_fachoda_phase(integer,jsonb) TO authenticated;
NOTIFY pgrst,'reload schema';


-- Not deployed. The final canonical draft is still validated independently.
CREATE FUNCTION classroom_progress_internal.mission3_check_cinema_decision(p_field text,p_value text,p_draft jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE k jsonb; f text; is_teacher boolean; field_order text[]:=ARRAY['t_a_sender','t_a_siberia','t_a_direction','t_a_china','t_b_sender','t_b_occupation','t_b_cuba','t_b_war','t_c_sender','t_c_annex','t_c_manchuria','t_c_rivals'];
BEGIN
 IF p_field IS NULL OR p_value IS NULL OR length(p_field)>64 OR length(p_value)>128 OR NOT(p_field=ANY(field_order)) OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 is_teacher:=EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher');
 IF NOT is_teacher THEN
  PERFORM private.mission3_consume_budget(private.mission3_require_team(5),5,'check');
 END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=5;
 IF NOT is_teacher THEN
  IF p_draft->>('answer_'||p_field) IS DISTINCT FROM p_value OR p_draft->>('watched_'||p_field) IS DISTINCT FROM p_value THEN RETURN false; END IF;
  FOREACH f IN ARRAY field_order LOOP
   EXIT WHEN f=p_field;
   IF NOT(k ? ('answer_'||f)) OR p_draft->('answer_'||f) IS DISTINCT FROM k->('answer_'||f) OR p_draft->('watched_'||f) IS DISTINCT FROM k->('watched_'||f) THEN RETURN false; END IF;
  END LOOP;
 END IF;
 RETURN coalesce(k->>('answer_'||p_field)=p_value,false);
END;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.mission3_check_cinema_decision(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission3_check_cinema_decision(text,text,jsonb) TO authenticated;
CREATE FUNCTION public.mission3_check_cinema_decision(p_field text,p_value text,p_draft jsonb)
RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$
 SELECT classroom_progress_internal.mission3_check_cinema_decision(p_field,p_value,p_draft);
$fn$;
REVOKE ALL ON FUNCTION public.mission3_check_cinema_decision(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission3_check_cinema_decision(text,text,jsonb) TO authenticated;
NOTIFY pgrst,'reload schema';


-- Review proposal: feedback only, no writes or disclosure of expected values.
CREATE FUNCTION classroom_progress_internal.mission3_check_enigma(p_stage text,p_box text,p_draft jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE k jsonb; b text; country text; target_box text; ids jsonb:='{}'; scores jsonb:='{}'; ok boolean:=true; right_count int; assigned_count int; total_count int;
BEGIN
 IF p_stage IS NULL OR p_stage NOT IN ('clue','identities','inventory') OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000 OR (p_stage='clue' AND (p_box IS NULL OR p_box NOT IN ('A','B','C','D')))
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher') THEN PERFORM private.mission3_consume_budget(private.mission3_require_team(4),4,'check'); END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=4;
 IF k IS NULL THEN RETURN jsonb_build_object('approved',false); END IF;
 IF p_stage='clue' THEN RETURN jsonb_build_object('approved',coalesce(p_draft->>('read_'||p_box)='yes' AND k ? ('clue_'||p_box) AND p_draft->('clue_'||p_box)=k->('clue_'||p_box),false)); END IF;
 FOREACH b IN ARRAY ARRAY['A','B','C','D'] LOOP
  IF p_draft->>('read_'||b) IS DISTINCT FROM 'yes' OR NOT(k ? ('clue_'||b)) OR p_draft->('clue_'||b) IS DISTINCT FROM k->('clue_'||b) THEN RETURN jsonb_build_object('approved',false); END IF;
  ids:=ids||jsonb_build_object(b,coalesce(k ? ('identity_'||b) AND p_draft->('identity_'||b)=k->('identity_'||b),false));
 END LOOP;
 ok:=NOT EXISTS(SELECT 1 FROM jsonb_each(ids) x WHERE x.value<>'true'::jsonb);
 IF p_stage='identities' THEN RETURN jsonb_build_object('approved',ok,'identities',ids); END IF;
 IF NOT ok THEN RETURN jsonb_build_object('approved',false); END IF;
 FOREACH b IN ARRAY ARRAY['A','B','C','D'] LOOP
  country:=p_draft->>('identity_'||b);
  SELECT substring(x.key FROM 10) INTO target_box FROM jsonb_each_text(k) x WHERE left(x.key,9)='identity_' AND x.value=country LIMIT 1;
  SELECT count(*)::int,count(*) FILTER (WHERE p_draft->>x.key=b)::int,count(*) FILTER (WHERE p_draft->>x.key=b AND x.value=target_box)::int INTO total_count,assigned_count,right_count FROM jsonb_each_text(k) x WHERE left(x.key,10)='territory_';
  SELECT count(*)::int INTO total_count FROM jsonb_each_text(k) x WHERE left(x.key,10)='territory_' AND x.value=target_box;
  scores:=scores||jsonb_build_object(b,jsonb_build_object('right',right_count,'wrong',assigned_count-right_count,'missing',greatest(0,total_count-assigned_count),'total',total_count,'overflow',greatest(0,assigned_count-total_count),'identityCorrect',true));
  ok:=ok AND total_count>0 AND assigned_count=total_count AND right_count=total_count;
 END LOOP;
 RETURN jsonb_build_object('approved',ok,'boxes',scores);
END;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.mission3_check_enigma(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission3_check_enigma(text,text,jsonb) TO authenticated;
CREATE FUNCTION public.mission3_check_enigma(p_stage text,p_box text,p_draft jsonb)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$
 SELECT classroom_progress_internal.mission3_check_enigma(p_stage,p_box,p_draft);
$fn$;
REVOKE ALL ON FUNCTION public.mission3_check_enigma(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission3_check_enigma(text,text,jsonb) TO authenticated;
NOTIFY pgrst,'reload schema';


-- Rename every old clause identifier, not just accepted choices. Preserve the private canonical key.
DO $migration$
DECLARE k jsonb; renamed jsonb; mapping jsonb:='{"date":"c4","agents":"c2","goal":"c6","wrongDate":"c1","wrongScope":"c5","wrongGoal":"c3"}';
BEGIN
 IF EXISTS(SELECT 1 FROM private.mission3_release_config WHERE ready) OR EXISTS(SELECT 1 FROM public.mission3_team_drafts) OR EXISTS(SELECT 1 FROM public.mission3_exercise_completions) THEN RAISE EXCEPTION 'M3 must be closed and have no progress for identifier migration'; END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=1 FOR UPDATE;
 IF k IS NOT NULL THEN
  IF jsonb_typeof(k->'act_clauses') IS DISTINCT FROM 'array' OR jsonb_array_length(k->'act_clauses')<>3 THEN RAISE EXCEPTION 'Unexpected Berlin key schema'; END IF;
  IF EXISTS(SELECT 1 FROM jsonb_array_elements_text(k->'act_clauses') x(v) WHERE NOT(mapping ? v)) THEN RAISE EXCEPTION 'Unexpected clause identifier'; END IF;
  SELECT jsonb_agg(mapping->>v ORDER BY mapping->>v) INTO renamed FROM jsonb_array_elements_text(k->'act_clauses') x(v);
  UPDATE private.mission3_answer_keys SET expected=jsonb_set(expected,'{act_clauses}',renamed) WHERE exercise=1;
 END IF;
END;
$migration$;
-- Review proposal: calculate feedback only from private canonical keys.
CREATE FUNCTION classroom_progress_internal.mission3_check_berlin(p_stage text,p_draft jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE k jsonb; n int; m int; a int; l int; clause_count int:=0; verdict jsonb:='{}'; f text; approved boolean;
BEGIN
 IF p_stage IS NULL OR p_stage NOT IN ('act','map','quiz','cartoon') OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher') THEN PERFORM private.mission3_consume_budget(private.mission3_require_team(1),1,'check'); END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=1;
 IF k IS NULL THEN RETURN jsonb_build_object('approved',false); END IF;
 IF p_stage='act' THEN
  n:=0;
  IF jsonb_typeof(p_draft->'act_clauses')='array' AND jsonb_typeof(k->'act_clauses')='array' THEN
   clause_count:=jsonb_array_length(p_draft->'act_clauses');
   SELECT count(DISTINCT v)::int INTO n FROM jsonb_array_elements_text(p_draft->'act_clauses') x(v) WHERE (k->'act_clauses') ? v;
  END IF;
  SELECT count(*)::int INTO m FROM generate_series(0,2) g WHERE k ? ('chain_'||g) AND p_draft->('chain_'||g)=k->('chain_'||g);
  RETURN jsonb_build_object('approved',coalesce(n=3 AND m=3 AND clause_count=3,false),'clauses',n,'chain',m);
 END IF;
 IF p_stage='map' THEN
  n:=CASE WHEN k ? 'map_scope' AND p_draft->'map_scope'=k->'map_scope' THEN 1 ELSE 0 END;
  l:=CASE WHEN k ? 'map_legend' AND p_draft->'map_legend'=k->'map_legend' THEN 1 ELSE 0 END;
  SELECT count(*)::int INTO a FROM generate_series(0,3) g WHERE k ? ('arrow_'||g) AND p_draft->('arrow_'||g)=k->('arrow_'||g);
  RETURN jsonb_build_object('approved',n+l+a=6,'score',jsonb_build_object('scope',n,'arrows',a,'legend',l));
 END IF;
 FOR f IN SELECT key FROM jsonb_object_keys(k) x(key) WHERE left(key,5)='quiz_' AND key<>'quiz_checked' LOOP
  verdict:=verdict||jsonb_build_object(substring(f FROM 6),coalesce(p_draft->f=k->f,false));
 END LOOP;
 SELECT count(*)::int INTO n FROM jsonb_each(verdict) x WHERE x.value='true'::jsonb;
 approved:=n=3 AND (SELECT count(*) FROM jsonb_object_keys(verdict))=3;
 IF p_stage='quiz' THEN RETURN jsonb_build_object('approved',approved,'quiz',verdict); END IF;
 IF NOT approved THEN RETURN jsonb_build_object('approved',false,'count',0); END IF;
 SELECT count(*)::int INTO m FROM jsonb_object_keys(k) x(key) WHERE left(key,8)='cartoon_' AND key<>'cartoon_checked' AND p_draft->key=k->key;
 RETURN jsonb_build_object('approved',m=6,'count',m);
END;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.mission3_check_berlin(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission3_check_berlin(text,jsonb) TO authenticated;
CREATE FUNCTION public.mission3_check_berlin(p_stage text,p_draft jsonb)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$
 SELECT classroom_progress_internal.mission3_check_berlin(p_stage,p_draft);
$fn$;
REVOKE ALL ON FUNCTION public.mission3_check_berlin(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission3_check_berlin(text,jsonb) TO authenticated;
NOTIFY pgrst,'reload schema';
