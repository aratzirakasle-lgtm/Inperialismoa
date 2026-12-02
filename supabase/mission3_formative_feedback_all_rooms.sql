CREATE OR REPLACE FUNCTION private.mission3_consume_budget(p_team uuid, p_exercise integer, p_kind text)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE seconds integer; lim integer; used integer; now_at timestamptz:=clock_timestamp();
BEGIN
 IF p_team IS NULL OR p_kind NOT IN ('check','submit') OR p_exercise NOT BETWEEN 1 AND 6 THEN RAISE EXCEPTION 'Baimenik gabe' USING ERRCODE='42501'; END IF;
 FOREACH seconds IN ARRAY CASE WHEN p_kind='check' THEN ARRAY[15] ELSE ARRAY[30] END LOOP
  lim:=CASE WHEN p_kind='check' THEN 60 ELSE 30 END;
  INSERT INTO private.mission3_attempt_windows AS w(team_id,exercise,kind,window_seconds,window_start,hits)
  VALUES(p_team,p_exercise,p_kind,seconds,now_at,1)
  ON CONFLICT(team_id,exercise,kind,window_seconds) DO UPDATE SET
   hits=CASE WHEN now_at>=w.window_start+make_interval(secs=>seconds) THEN 1 ELSE w.hits+1 END,
   window_start=CASE WHEN now_at>=w.window_start+make_interval(secs=>seconds) THEN now_at ELSE w.window_start END
  RETURNING hits INTO used;
  IF used>lim THEN RAISE EXCEPTION 'M3_RATE_LIMIT: Itxaron pixka bat eta saiatu berriro.' USING ERRCODE='P0001'; END IF;
 END LOOP;
END;
$function$;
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
 SELECT expected INTO v_key FROM private.mission3_answer_keys WHERE exercise=p_exercise FOR SHARE;
 IF v_key IS NULL THEN RAISE EXCEPTION 'Egiaztapena ez dago erabilgarri' USING ERRCODE='42501'; END IF;
 -- Exact canonical answers; no client-provided score, completion flag or timestamp is trusted.
 IF v_draft<>v_key AND NOT coalesce(p_exercise=2 AND v_key ? 'red_axis' AND v_key ? 'blue_axis' AND v_draft=(v_key || jsonb_build_object('red_axis',v_key->'blue_axis','blue_axis',v_key->'red_axis')),false) THEN PERFORM private.mission3_consume_budget(v_team,p_exercise,'submit'); PERFORM private.mission3_record_observation(p_exercise,'submit',false); RETURN private.mission3_snapshot(v_team,p_exercise,'rejected') ||
 CASE WHEN p_exercise IN (3,6) THEN jsonb_build_object('incorrectFields',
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
END;$function$;
CREATE OR REPLACE FUNCTION classroom_progress_internal.mission3_check_berlin(p_stage text, p_draft jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  RETURN private.mission3_observe_json(1,p_stage,jsonb_build_object('approved',coalesce(n=3 AND m=3 AND clause_count=3,false),'clauses',n,'chain',m,'fields', (SELECT jsonb_object_agg('chain_'||g, coalesce(p_draft->('chain_'||g)=k->('chain_'||g),false)) FROM generate_series(0,2) g), 'clauseResults', (SELECT coalesce(jsonb_object_agg(v,(k->'act_clauses') ? v),'{}'::jsonb) FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(p_draft->'act_clauses')='array' THEN p_draft->'act_clauses' ELSE '[]'::jsonb END) x(v))));
 END IF;
 IF p_stage='map' THEN
  n:=CASE WHEN k ? 'map_scope' AND p_draft->'map_scope'=k->'map_scope' THEN 1 ELSE 0 END;
  l:=CASE WHEN k ? 'map_legend' AND p_draft->'map_legend'=k->'map_legend' THEN 1 ELSE 0 END;
  SELECT count(*)::int INTO a FROM generate_series(0,3) g WHERE k ? ('arrow_'||g) AND p_draft->('arrow_'||g)=k->('arrow_'||g);
  RETURN private.mission3_observe_json(1,p_stage,jsonb_build_object('approved',n+l+a=6,'score',jsonb_build_object('scope',n,'arrows',a,'legend',l),'fields',(SELECT jsonb_object_agg(key,coalesce(p_draft->key=k->key,false)) FROM jsonb_object_keys(k) x(key) WHERE key IN ('map_scope','map_legend') OR key LIKE 'arrow_%')));
 END IF;
 FOR f IN SELECT key FROM jsonb_object_keys(k) x(key) WHERE left(key,5)='quiz_' AND key<>'quiz_checked' LOOP
  verdict:=verdict||jsonb_build_object(substring(f FROM 6),coalesce(p_draft->f=k->f,false));
 END LOOP;
 SELECT count(*)::int INTO n FROM jsonb_each(verdict) x WHERE x.value='true'::jsonb;
 approved:=n=3 AND (SELECT count(*) FROM jsonb_object_keys(verdict))=3;
 IF p_stage='quiz' THEN RETURN private.mission3_observe_json(1,p_stage,jsonb_build_object('approved',approved,'quiz',verdict)); END IF;
 IF NOT approved THEN RETURN private.mission3_observe_json(1,p_stage,jsonb_build_object('approved',false,'count',0)); END IF;
 SELECT count(*)::int INTO m FROM jsonb_object_keys(k) x(key) WHERE left(key,8)='cartoon_' AND key<>'cartoon_checked' AND p_draft->key=k->key;
 RETURN private.mission3_observe_json(1,p_stage,jsonb_build_object('approved',m=6,'count',m,'fields',(SELECT jsonb_object_agg(key,coalesce(p_draft->key=k->key,false)) FROM jsonb_object_keys(k) x(key) WHERE key LIKE 'cartoon_%' AND key<>'cartoon_checked')));
END;
$function$;
CREATE OR REPLACE FUNCTION classroom_progress_internal.mission3_check_enigma(p_stage text, p_box text, p_draft jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE k jsonb; b text; country text; target_box text; ids jsonb:='{}'; scores jsonb:='{}'; ok boolean:=true; right_count int; assigned_count int; total_count int;
BEGIN
 IF p_stage IS NULL OR p_stage NOT IN ('clue','identities','inventory') OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000 OR (p_stage='clue' AND (p_box IS NULL OR p_box NOT IN ('A','B','C','D')))
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher') THEN PERFORM private.mission3_consume_budget(private.mission3_require_team(4),4,'check'); END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=4;
 IF k IS NULL THEN RETURN jsonb_build_object('approved',false); END IF;
 IF p_stage='clue' THEN RETURN private.mission3_observe_json(4,CASE WHEN p_stage='clue' THEN p_stage||'_'||p_box ELSE p_stage END,jsonb_build_object('approved',coalesce(p_draft->>('read_'||p_box)='yes' AND k ? ('clue_'||p_box) AND p_draft->('clue_'||p_box)=k->('clue_'||p_box),false))); END IF;
 FOREACH b IN ARRAY ARRAY['A','B','C','D'] LOOP
  IF p_draft->>('read_'||b) IS DISTINCT FROM 'yes' OR NOT(k ? ('clue_'||b)) OR p_draft->('clue_'||b) IS DISTINCT FROM k->('clue_'||b) THEN RETURN private.mission3_observe_json(4,CASE WHEN p_stage='clue' THEN p_stage||'_'||p_box ELSE p_stage END,jsonb_build_object('approved',false)); END IF;
  ids:=ids||jsonb_build_object(b,coalesce(k ? ('identity_'||b) AND p_draft->('identity_'||b)=k->('identity_'||b),false));
 END LOOP;
 ok:=NOT EXISTS(SELECT 1 FROM jsonb_each(ids) x WHERE x.value<>'true'::jsonb);
 IF p_stage='identities' THEN RETURN private.mission3_observe_json(4,CASE WHEN p_stage='clue' THEN p_stage||'_'||p_box ELSE p_stage END,jsonb_build_object('approved',ok,'identities',ids)); END IF;
 IF NOT ok THEN RETURN private.mission3_observe_json(4,CASE WHEN p_stage='clue' THEN p_stage||'_'||p_box ELSE p_stage END,jsonb_build_object('approved',false)); END IF;
 FOREACH b IN ARRAY ARRAY['A','B','C','D'] LOOP
  country:=p_draft->>('identity_'||b);
  SELECT substring(x.key FROM 10) INTO target_box FROM jsonb_each_text(k) x WHERE left(x.key,9)='identity_' AND x.value=country LIMIT 1;
  SELECT count(*)::int,count(*) FILTER (WHERE p_draft->>x.key=b)::int,count(*) FILTER (WHERE p_draft->>x.key=b AND x.value=target_box)::int INTO total_count,assigned_count,right_count FROM jsonb_each_text(k) x WHERE left(x.key,10)='territory_';
  SELECT count(*)::int INTO total_count FROM jsonb_each_text(k) x WHERE left(x.key,10)='territory_' AND x.value=target_box;
  scores:=scores||jsonb_build_object(b,jsonb_build_object('right',right_count,'wrong',assigned_count-right_count,'missing',greatest(0,total_count-assigned_count),'total',total_count,'overflow',greatest(0,assigned_count-total_count),'identityCorrect',true));
  ok:=ok AND total_count>0 AND assigned_count=total_count AND right_count=total_count;
 END LOOP;
 RETURN private.mission3_observe_json(4,CASE WHEN p_stage='clue' THEN p_stage||'_'||p_box ELSE p_stage END,jsonb_build_object('approved',ok,'boxes',scores,'fields',(SELECT jsonb_object_agg(key,coalesce(p_draft->key=k->key,false)) FROM jsonb_object_keys(k) x(key) WHERE key LIKE 'territory_%')));
END;
$function$;
CREATE OR REPLACE FUNCTION classroom_progress_internal.mission3_check_fachoda_detail(p_phase integer,p_draft jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE ok boolean; k jsonb; fields jsonb;
BEGIN
 ok:=classroom_progress_internal.mission3_check_fachoda_phase(p_phase,p_draft);
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=2;
 IF k IS NULL THEN RETURN jsonb_build_object('approved',false); END IF;
 IF p_phase=0 THEN
 SELECT jsonb_object_agg(c,coalesce(p_draft->c=k->'red_axis' OR p_draft->c=k->'blue_axis',false)) INTO fields FROM unnest(ARRAY['red_axis','blue_axis']) x(c);
 ELSE
 SELECT jsonb_object_agg(key,coalesce(p_draft->key=k->key,false)) INTO fields FROM jsonb_object_keys(k) x(key) WHERE (p_phase=1 AND key IN ('region','year')) OR (p_phase=2 AND key LIKE 'answer_%');
 END IF;
 RETURN jsonb_build_object('approved',ok,'fields',coalesce(fields,'{}'::jsonb));
END;$$;
REVOKE ALL ON FUNCTION classroom_progress_internal.mission3_check_fachoda_detail(integer,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission3_check_fachoda_detail(integer,jsonb) TO authenticated;
CREATE OR REPLACE FUNCTION public.mission3_check_fachoda_detail(p_phase integer,p_draft jsonb) RETURNS jsonb LANGUAGE sql SET search_path TO '' AS $$ SELECT classroom_progress_internal.mission3_check_fachoda_detail(p_phase,p_draft); $$;
REVOKE ALL ON FUNCTION public.mission3_check_fachoda_detail(integer,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission3_check_fachoda_detail(integer,jsonb) TO authenticated;