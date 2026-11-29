-- Read-only museum integration. Does not open mission 3 or change any award.
CREATE FUNCTION classroom_progress_internal.museum_own_mission_dates()
 RETURNS TABLE(mission_id integer,completed_at timestamptz)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $fn$
 SELECT m.mission_id,m.completed_at FROM public.mission_completions m
 JOIN public.profiles p ON p.team_id=m.team_id
 WHERE p.id=(SELECT auth.uid()) AND p.role='student' AND m.mission_id BETWEEN 1 AND 4
 AND (m.mission_id<>3 OR (SELECT count(*) FROM public.mission3_exercise_completions e WHERE e.team_id=m.team_id)=6)
 ORDER BY m.mission_id;
$fn$;
CREATE FUNCTION classroom_progress_internal.teacher_mission3_release_status()
 RETURNS TABLE(class_id uuid,is_open boolean,ready boolean)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $fn$
 SELECT c.id,coalesce(r.is_open,false),private.mission3_ready()
 FROM public.classes c JOIN public.profiles p ON p.id=c.teacher_id
 LEFT JOIN private.mission3_class_release r ON r.class_id=c.id
 WHERE p.id=(SELECT auth.uid()) AND p.role='teacher' ORDER BY c.id;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.museum_own_mission_dates(),classroom_progress_internal.teacher_mission3_release_status() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.museum_own_mission_dates(),classroom_progress_internal.teacher_mission3_release_status() TO authenticated;
CREATE FUNCTION public.museum_own_mission_dates() RETURNS TABLE(mission_id integer,completed_at timestamptz)
 LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT * FROM classroom_progress_internal.museum_own_mission_dates(); $fn$;
CREATE FUNCTION public.teacher_mission3_release_status() RETURNS TABLE(class_id uuid,is_open boolean,ready boolean)
 LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT * FROM classroom_progress_internal.teacher_mission3_release_status(); $fn$;
REVOKE ALL ON FUNCTION public.museum_own_mission_dates(),public.teacher_mission3_release_status() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.museum_own_mission_dates(),public.teacher_mission3_release_status() TO authenticated;
NOTIFY pgrst,'reload schema';