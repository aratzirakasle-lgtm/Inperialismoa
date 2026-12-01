-- Additive, optional help. Does not alter grading, drafts, release flags or completion records.
CREATE TABLE private.mission3_hint_settings (
 class_id uuid PRIMARY KEY REFERENCES public.classes(id) ON DELETE CASCADE,
 enabled boolean NOT NULL DEFAULT false
);
CREATE TABLE private.mission3_hint_usage (
 team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
 exercise integer NOT NULL CHECK(exercise BETWEEN 1 AND 6),
 stage text NOT NULL,
 level integer NOT NULL CHECK(level BETWEEN 1 AND 3),
 first_used_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(team_id,exercise,stage,level)
);
ALTER TABLE private.mission3_hint_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.mission3_hint_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.mission3_hint_settings,private.mission3_hint_usage FROM PUBLIC,anon,authenticated;
-- The requested pilot is 4B. Other classes are opt-in through the teacher panel.
INSERT INTO private.mission3_hint_settings(class_id,enabled)
 SELECT id,true FROM public.classes WHERE name='4B';

CREATE FUNCTION classroom_progress_internal.mission3_hint_access(p_exercise integer,p_level integer,p_stage text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_team uuid; v_class uuid; v_start timestamptz; v_seconds numeric; v_available int:=0; v_enabled boolean; v_thresholds int[]; v_stages text[];
BEGIN
 IF p_exercise IS NULL OR p_exercise NOT BETWEEN 1 AND 6 OR p_level IS NULL OR p_level NOT BETWEEN 0 AND 3 THEN
  RAISE EXCEPTION 'Laguntza baliogabea' USING ERRCODE='22023';
 END IF;
 v_stages:=CASE p_exercise
 WHEN 1 THEN ARRAY['room','act','map','cartoon'] WHEN 2 THEN ARRAY['axes','region','result']
 WHEN 3 THEN ARRAY['territories','strategies','rivalry'] WHEN 4 THEN ARRAY['open','read','identify','territories','check']
 WHEN 5 THEN ARRAY['intro','identity','film'] WHEN 6 THEN ARRAY['archive','case'] END;
 IF p_stage IS NULL OR NOT(p_stage=ANY(v_stages)) THEN RAISE EXCEPTION 'Atal baliogabea' USING ERRCODE='22023'; END IF;
 v_team:=private.mission3_require_team(p_exercise);
 IF EXISTS(SELECT 1 FROM public.mission3_exercise_completions WHERE team_id=v_team AND exercise=p_exercise) THEN
  RETURN jsonb_build_object('available',0,'granted',false);
 END IF;
 SELECT class_id INTO v_class FROM public.teams WHERE id=v_team;
 SELECT enabled INTO v_enabled FROM private.mission3_hint_settings WHERE class_id=v_class;
 IF v_enabled IS DISTINCT FROM true THEN RETURN jsonb_build_object('available',0,'granted',false); END IF;
 SELECT first_activity INTO v_start FROM private.mission3_observations WHERE team_id=v_team AND exercise=p_exercise;
 IF v_start IS NULL THEN RETURN jsonb_build_object('available',0,'granted',false); END IF;
 v_seconds:=extract(epoch FROM (clock_timestamp()-v_start));
 v_thresholds:=CASE p_exercise WHEN 1 THEN ARRAY[450,660,900] WHEN 2 THEN ARRAY[240,360,540]
 WHEN 3 THEN ARRAY[300,450,660] WHEN 4 THEN ARRAY[360,540,750] WHEN 5 THEN ARRAY[600,840,1140] WHEN 6 THEN ARRAY[540,750,1050] END;
 SELECT count(*)::int INTO v_available FROM unnest(v_thresholds) AS a(n) WHERE v_seconds>=a.n;
 IF p_level>0 AND p_level<=v_available THEN
  INSERT INTO private.mission3_hint_usage(team_id,exercise,stage,level) VALUES(v_team,p_exercise,p_stage,p_level) ON CONFLICT DO NOTHING;
  RETURN jsonb_build_object('available',v_available,'granted',true);
 END IF;
 RETURN jsonb_build_object('available',v_available,'granted',false);
END;$fn$;
CREATE FUNCTION public.mission3_hint_access(p_exercise integer,p_level integer,p_stage text)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT classroom_progress_internal.mission3_hint_access(p_exercise,p_level,p_stage); $fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.mission3_hint_access(integer,integer,text),public.mission3_hint_access(integer,integer,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission3_hint_access(integer,integer,text),public.mission3_hint_access(integer,integer,text) TO authenticated;

CREATE FUNCTION classroom_progress_internal.teacher_set_mission3_hints(p_class_id uuid,p_enabled boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF p_enabled IS NULL OR NOT EXISTS(SELECT 1 FROM public.classes c JOIN public.profiles p ON p.id=c.teacher_id
 WHERE c.id=p_class_id AND p.id=(SELECT auth.uid()) AND p.role='teacher') THEN RAISE EXCEPTION 'Solo profesorado autorizado' USING ERRCODE='42501'; END IF;
 INSERT INTO private.mission3_hint_settings(class_id,enabled) VALUES(p_class_id,p_enabled)
 ON CONFLICT(class_id) DO UPDATE SET enabled=excluded.enabled;
 RETURN p_enabled;
END;$fn$;
CREATE FUNCTION public.teacher_set_mission3_hints(p_class_id uuid,p_enabled boolean)
RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT classroom_progress_internal.teacher_set_mission3_hints(p_class_id,p_enabled); $fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.teacher_set_mission3_hints(uuid,boolean),public.teacher_set_mission3_hints(uuid,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.teacher_set_mission3_hints(uuid,boolean),public.teacher_set_mission3_hints(uuid,boolean) TO authenticated;

CREATE FUNCTION classroom_progress_internal.teacher_mission3_hint_status()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher') THEN RAISE EXCEPTION 'Solo profesorado' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object(
 'classes',coalesce((SELECT jsonb_agg(jsonb_build_object('class_id',c.id,'enabled',coalesce(s.enabled,false)))
 FROM public.classes c LEFT JOIN private.mission3_hint_settings s ON s.class_id=c.id WHERE c.teacher_id=(SELECT auth.uid())),'[]'::jsonb),
 'usage',coalesce((SELECT jsonb_agg(to_jsonb(q)) FROM (
 SELECT u.team_id,u.exercise,count(*)::int AS hint_count,max(u.level) AS max_level
 FROM private.mission3_hint_usage u JOIN public.teams t ON t.id=u.team_id JOIN public.classes c ON c.id=t.class_id
 WHERE c.teacher_id=(SELECT auth.uid()) GROUP BY u.team_id,u.exercise
 ) q),'[]'::jsonb));
END;$fn$;
CREATE FUNCTION public.teacher_mission3_hint_status() RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT classroom_progress_internal.teacher_mission3_hint_status(); $fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.teacher_mission3_hint_status(),public.teacher_mission3_hint_status() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.teacher_mission3_hint_status(),public.teacher_mission3_hint_status() TO authenticated;
