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
