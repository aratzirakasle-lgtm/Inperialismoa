-- PROPOSAL 7.3 · NOT APPLIED. Team-level, self-reported formative signals only.
BEGIN;
CREATE TABLE IF NOT EXISTS ww1_private.m2_formative_events (
 team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
 event_id uuid NOT NULL,
 exercise smallint NOT NULL CHECK(exercise BETWEEN 1 AND 6),
 phase smallint NOT NULL,
 kind text NOT NULL,
 received_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(team_id,event_id),
 CHECK((kind='technical' AND phase=0) OR (kind IN ('passed','incorrect') AND phase BETWEEN 1 AND CASE WHEN exercise=1 THEN 5 ELSE 3 END))
);
ALTER TABLE ww1_private.m2_formative_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ww1_private.m2_formative_events FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.ww1_m2_record_formative(p_team_id uuid,p_event_id uuid,p_exercise integer,p_phase integer,p_kind text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_team uuid:=ww1_private.m2_grade_team(p_team_id); v_old ww1_private.m2_formative_events%ROWTYPE;
BEGIN
 IF p_event_id IS NULL OR p_exercise IS NULL OR p_exercise NOT BETWEEN 1 AND 6 OR p_phase IS NULL OR p_kind IS NULL
 OR NOT ((p_kind='technical' AND p_phase=0) OR (p_kind IN ('passed','incorrect') AND p_phase BETWEEN 1 AND CASE WHEN p_exercise=1 THEN 5 ELSE 3 END))
 THEN RAISE EXCEPTION 'Invalid formative event' USING ERRCODE='22023'; END IF;
 INSERT INTO ww1_private.m2_formative_events(team_id,event_id,exercise,phase,kind)
 VALUES(v_team,p_event_id,p_exercise,p_phase,p_kind) ON CONFLICT(team_id,event_id) DO NOTHING;
 IF FOUND THEN RETURN 'accepted'; END IF;
 SELECT * INTO v_old FROM ww1_private.m2_formative_events WHERE team_id=v_team AND event_id=p_event_id;
 IF (v_old.exercise,v_old.phase,v_old.kind) IS DISTINCT FROM (p_exercise::smallint,p_phase::smallint,p_kind)
 THEN RAISE EXCEPTION 'Event ID reused' USING ERRCODE='22023'; END IF;
 RETURN 'duplicate';
END;$fn$;
REVOKE ALL ON FUNCTION public.ww1_m2_record_formative(uuid,uuid,integer,integer,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.ww1_m2_record_formative(uuid,uuid,integer,integer,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.ww1_m2_teacher_formative(p_team_id uuid)
RETURNS TABLE(team_id uuid,exercise smallint,phase smallint,checks bigint,incorrect bigint,technical bigint,last_received timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF (SELECT auth.uid()) IS NULL OR public.teacher_owns_team(p_team_id) IS DISTINCT FROM true
 OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher')
 THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 RETURN QUERY SELECT e.team_id,e.exercise,e.phase,
 count(*) FILTER(WHERE e.kind IN ('passed','incorrect')),count(*) FILTER(WHERE e.kind='incorrect'),count(*) FILTER(WHERE e.kind='technical'),max(e.received_at)
 FROM ww1_private.m2_formative_events e WHERE e.team_id=p_team_id GROUP BY e.team_id,e.exercise,e.phase;
END;$fn$;
REVOKE ALL ON FUNCTION public.ww1_m2_teacher_formative(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.ww1_m2_teacher_formative(uuid) TO authenticated;
COMMIT;
