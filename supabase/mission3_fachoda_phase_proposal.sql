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
