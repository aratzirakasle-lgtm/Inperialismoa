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
