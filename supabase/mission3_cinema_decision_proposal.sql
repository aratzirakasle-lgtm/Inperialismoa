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
