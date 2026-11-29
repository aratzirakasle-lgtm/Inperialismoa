-- Not deployed. The final canonical draft is still validated independently.
CREATE FUNCTION classroom_progress_internal.mission3_check_cinema_decision(p_field text,p_value text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE k jsonb;
BEGIN
 IF p_field IS NULL OR p_value IS NULL OR length(p_field)>64 OR length(p_value)>128 OR p_field !~ '^t_[abc]_[a-z_]+$'
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher') THEN
  PERFORM private.mission3_require_team(5);
 END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=5;
 RETURN coalesce(k->>('answer_'||p_field)=p_value,false);
END;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.mission3_check_cinema_decision(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission3_check_cinema_decision(text,text) TO authenticated;
CREATE FUNCTION public.mission3_check_cinema_decision(p_field text,p_value text)
RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$
 SELECT classroom_progress_internal.mission3_check_cinema_decision(p_field,p_value);
$fn$;
REVOKE ALL ON FUNCTION public.mission3_check_cinema_decision(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission3_check_cinema_decision(text,text) TO authenticated;
NOTIFY pgrst,'reload schema';
