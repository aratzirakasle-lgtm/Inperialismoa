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
