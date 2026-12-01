-- Class-scoped pedagogical exception. Does not open any class, or award earlier missions.
ALTER TABLE private.mission4_class_release ADD COLUMN allow_without_m3 boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION private.mission4_require_team(p_exercise integer) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
DECLARE v_team uuid; v_class uuid; v_open boolean; v_exception boolean;
BEGIN
 IF p_exercise IS NULL OR p_exercise NOT BETWEEN 1 AND 6 THEN RAISE EXCEPTION 'Ariketa baliogabea' USING ERRCODE='22023'; END IF;
 IF (SELECT auth.uid()) IS NULL THEN RAISE EXCEPTION 'Saioa behar da' USING ERRCODE='42501'; END IF;
 SELECT p.team_id,t.class_id,c.access_open INTO v_team,v_class,v_open
 FROM public.profiles p JOIN public.teams t ON t.id=p.team_id JOIN public.classes c ON c.id=t.class_id
 WHERE p.id=(SELECT auth.uid()) AND p.role='student' FOR SHARE OF p,t,c;
 IF v_team IS NULL OR v_open IS DISTINCT FROM true THEN RAISE EXCEPTION 'Gela itxita dago' USING ERRCODE='42501'; END IF;
 -- Hold the global and per-class release rows until the write transaction ends.
 PERFORM 1 FROM private.mission4_release_config WHERE singleton FOR SHARE;
 SELECT is_open,allow_without_m3 INTO v_open,v_exception FROM private.mission4_class_release WHERE class_id=v_class FOR SHARE;
 IF v_open IS DISTINCT FROM true OR NOT private.mission4_ready() THEN RAISE EXCEPTION 'Laugarren misioa itxita dago' USING ERRCODE='42501'; END IF;
 IF NOT coalesce(v_exception,false) AND (NOT EXISTS(SELECT 1 FROM public.mission_completions WHERE team_id=v_team AND mission_id=3)
 OR (SELECT count(*) FROM public.mission3_exercise_completions WHERE team_id=v_team AND exercise BETWEEN 1 AND 6)<>6)
 THEN RAISE EXCEPTION 'Hirugarren misioa amaitu behar da' USING ERRCODE='42501'; END IF;
 -- One lock for the team across the six rooms: saving and sealing cannot race.
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_team::text),31004);
 IF (SELECT count(*) FROM public.mission4_exercise_completions WHERE team_id=v_team AND exercise<p_exercise)<>p_exercise-1
 THEN RAISE EXCEPTION 'Aurreko ariketak amaitu behar dira' USING ERRCODE='42501'; END IF;
 RETURN v_team;
END;$fn$;
REVOKE ALL ON FUNCTION private.mission4_require_team(integer) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION classroom_progress_internal.mission4_access_status() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $fn$
 SELECT coalesce((SELECT CASE WHEN p.role='teacher' THEN true WHEN p.role='student' THEN
  c.access_open AND coalesce(r.is_open,false) AND private.mission4_ready()
  AND (coalesce(r.allow_without_m3,false) OR (EXISTS(SELECT 1 FROM public.mission_completions WHERE team_id=p.team_id AND mission_id=3)
  AND (SELECT count(*) FROM public.mission3_exercise_completions WHERE team_id=p.team_id AND exercise BETWEEN 1 AND 6)=6))
 ELSE false END
 FROM public.profiles p LEFT JOIN public.teams t ON t.id=p.team_id LEFT JOIN public.classes c ON c.id=t.class_id
 LEFT JOIN private.mission4_class_release r ON r.class_id=c.id WHERE p.id=(SELECT auth.uid())),false);
$fn$;

CREATE FUNCTION classroom_progress_internal.teacher_set_mission4_exception(p_class_id uuid,p_allow boolean) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF p_allow IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles p JOIN public.classes c ON c.teacher_id=p.id WHERE p.id=(SELECT auth.uid()) AND p.role='teacher' AND c.id=p_class_id)
 THEN RAISE EXCEPTION 'Gela ez dago baimenduta' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM private.mission4_release_config WHERE singleton FOR SHARE;
 INSERT INTO private.mission4_class_release(class_id,is_open,allow_without_m3) VALUES(p_class_id,false,p_allow)
 ON CONFLICT(class_id) DO UPDATE SET allow_without_m3=excluded.allow_without_m3,changed_at=now();
 RETURN p_allow;
END;$fn$;
CREATE FUNCTION public.teacher_set_mission4_exception(p_class_id uuid,p_allow boolean) RETURNS boolean
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT classroom_progress_internal.teacher_set_mission4_exception(p_class_id,p_allow); $fn$;
CREATE FUNCTION classroom_progress_internal.teacher_mission4_exception_status() RETURNS TABLE(class_id uuid,allow_without_m3 boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $fn$
 SELECT c.id,coalesce(r.allow_without_m3,false) FROM public.classes c JOIN public.profiles p ON p.id=c.teacher_id
 LEFT JOIN private.mission4_class_release r ON r.class_id=c.id WHERE p.id=(SELECT auth.uid()) AND p.role='teacher';
$fn$;
CREATE FUNCTION public.teacher_mission4_exception_status() RETURNS TABLE(class_id uuid,allow_without_m3 boolean)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT * FROM classroom_progress_internal.teacher_mission4_exception_status(); $fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.teacher_set_mission4_exception(uuid,boolean),classroom_progress_internal.teacher_mission4_exception_status(),public.teacher_set_mission4_exception(uuid,boolean),public.teacher_mission4_exception_status() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.teacher_set_mission4_exception(uuid,boolean),classroom_progress_internal.teacher_mission4_exception_status(),public.teacher_set_mission4_exception(uuid,boolean),public.teacher_mission4_exception_status() TO authenticated;
DO $guard$ BEGIN
 IF private.mission4_ready() OR EXISTS(SELECT 1 FROM private.mission4_class_release WHERE is_open OR allow_without_m3) THEN RAISE EXCEPTION 'Keep mission closed and exceptions disabled'; END IF;
END;$guard$;
NOTIFY pgrst,'reload schema';
