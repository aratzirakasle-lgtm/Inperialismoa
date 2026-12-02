CREATE TABLE IF NOT EXISTS private.mission4_live_observations (
 team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
 exercise integer NOT NULL CHECK(exercise BETWEEN 1 AND 6),
 first_activity timestamptz NOT NULL DEFAULT clock_timestamp(),
 last_check_at timestamptz,
 last_progress timestamptz,
 checks integer NOT NULL DEFAULT 0,
 check_errors integer NOT NULL DEFAULT 0,
 errors_since_progress integer NOT NULL DEFAULT 0,
 PRIMARY KEY(team_id,exercise)
);
ALTER TABLE private.mission4_live_observations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.mission4_live_observations FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION classroom_progress_internal.mission4_observe(p_exercise integer,p_correct boolean DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE v_team uuid; v_now timestamptz:=clock_timestamp();
BEGIN
 v_team:=private.mission4_require_team(p_exercise);
 IF EXISTS(SELECT 1 FROM public.mission4_exercise_completions WHERE team_id=v_team AND exercise=p_exercise) THEN RETURN false; END IF;
 INSERT INTO private.mission4_live_observations(team_id,exercise,first_activity) VALUES(v_team,p_exercise,v_now) ON CONFLICT DO NOTHING;
 IF p_correct IS NOT NULL THEN
 UPDATE private.mission4_live_observations
 SET checks=checks+1,check_errors=check_errors+(NOT p_correct)::int,
 errors_since_progress=CASE WHEN p_correct THEN 0 ELSE errors_since_progress+1 END,
 last_check_at=v_now,last_progress=CASE WHEN p_correct THEN v_now ELSE last_progress END
 WHERE team_id=v_team AND exercise=p_exercise;
 END IF;
 RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION classroom_progress_internal.mission4_observe(integer,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission4_observe(integer,boolean) TO authenticated;
CREATE OR REPLACE FUNCTION public.mission4_observe(p_exercise integer,p_correct boolean DEFAULT NULL)
RETURNS boolean LANGUAGE sql SET search_path TO '' AS $$ SELECT classroom_progress_internal.mission4_observe(p_exercise,p_correct); $$;
REVOKE ALL ON FUNCTION public.mission4_observe(integer,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission4_observe(integer,boolean) TO authenticated;

CREATE OR REPLACE FUNCTION classroom_progress_internal.teacher_mission4_live_observations()
RETURNS TABLE(team_id uuid,class_id uuid,team_name text,class_name text,exercise integer,eligible boolean,class_open boolean,checks integer,check_errors integer,submissions integer,submission_errors integer,errors_since_progress integer,minutes_since_progress integer,minutes_since_activity integer,completed boolean,elapsed_seconds integer,phase integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.role='teacher') THEN RAISE EXCEPTION 'Solo profesorado' USING ERRCODE='42501'; END IF;
 RETURN QUERY
 SELECT t.id,c.id,t.name::text,c.name::text,g.e,
 (coalesce(r.allow_without_m3,false) OR (EXISTS(SELECT 1 FROM public.mission_completions m WHERE m.team_id=t.id AND m.mission_id=3) AND (SELECT count(*) FROM public.mission3_exercise_completions m WHERE m.team_id=t.id AND m.exercise BETWEEN 1 AND 6)=6)),
 c.access_open AND coalesce(r.is_open,false) AND private.mission4_ready(),
 coalesce(o.checks,0),coalesce(o.check_errors,0),coalesce(a.attempts,0),coalesce(a.rejected,0),
 coalesce(o.errors_since_progress,0)+coalesce(a.rejected,0),
 CASE WHEN coalesce(o.last_progress,o.first_activity,d.updated_at,e.completed_at) IS NOT NULL THEN greatest(0,floor(extract(epoch FROM (now()-coalesce(o.last_progress,o.first_activity,d.updated_at,e.completed_at)))/60)::int) END,
 CASE WHEN greatest(o.first_activity,o.last_check_at,d.updated_at,a.last_attempt_at,e.completed_at) IS NOT NULL THEN greatest(0,floor(extract(epoch FROM (now()-greatest(o.first_activity,o.last_check_at,d.updated_at,a.last_attempt_at,e.completed_at)))/60)::int) END,
 e.completed_at IS NOT NULL,
 CASE WHEN o.first_activity IS NOT NULL THEN greatest(0,floor(extract(epoch FROM (coalesce(e.completed_at,now())-o.first_activity)))::int) END,
 CASE
 WHEN e.completed_at IS NOT NULL THEN NULL
 WHEN g.e=1 AND d.draft#>>'{stage,index}' IN ('0','1','2') THEN (d.draft#>>'{stage,index}')::int+1
 WHEN g.e IN (2,3,4) AND d.draft#>>'{stage,phase}' IN ('1','2','3') THEN (d.draft#>>'{stage,phase}')::int
 WHEN g.e=5 THEN CASE WHEN d.draft#>>'{stage,passed,a}' IS DISTINCT FROM 'true' THEN 1 WHEN d.draft#>>'{stage,passed,b}' IS DISTINCT FROM 'true' THEN 2 WHEN d.draft#>>'{stage,passed,c}' IS DISTINCT FROM 'true' THEN 3 ELSE 4 END
 WHEN g.e=6 AND d.draft#>>'{stage,phase}' IN ('0','1','2') THEN (d.draft#>>'{stage,phase}')::int+1
 ELSE 1 END
 FROM public.teams t JOIN public.classes c ON c.id=t.class_id
 CROSS JOIN generate_series(1,6) g(e)
 LEFT JOIN private.mission4_class_release r ON r.class_id=c.id
 LEFT JOIN private.mission4_live_observations o ON o.team_id=t.id AND o.exercise=g.e
 LEFT JOIN private.mission4_attempt_counters a ON a.team_id=t.id AND a.exercise=g.e
 LEFT JOIN public.mission4_team_drafts d ON d.team_id=t.id AND d.exercise=g.e
 LEFT JOIN public.mission4_exercise_completions e ON e.team_id=t.id AND e.exercise=g.e
 WHERE c.teacher_id=(SELECT auth.uid())
 ORDER BY c.name,t.name,g.e;
END;
$$;
REVOKE ALL ON FUNCTION classroom_progress_internal.teacher_mission4_live_observations() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.teacher_mission4_live_observations() TO authenticated;
CREATE OR REPLACE FUNCTION public.teacher_mission4_live_observations()
RETURNS TABLE(team_id uuid,class_id uuid,team_name text,class_name text,exercise integer,eligible boolean,class_open boolean,checks integer,check_errors integer,submissions integer,submission_errors integer,errors_since_progress integer,minutes_since_progress integer,minutes_since_activity integer,completed boolean,elapsed_seconds integer,phase integer)
LANGUAGE sql STABLE SET search_path TO '' AS $$ SELECT * FROM classroom_progress_internal.teacher_mission4_live_observations(); $$;
REVOKE ALL ON FUNCTION public.teacher_mission4_live_observations() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.teacher_mission4_live_observations() TO authenticated;