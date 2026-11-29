-- Review proposal: team-level bounded rate accounting; no answer values or individual tracking.
CREATE TABLE private.mission3_attempt_windows(
 team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
 exercise integer NOT NULL CHECK(exercise BETWEEN 1 AND 6),
 kind text NOT NULL CHECK(kind IN ('check','submit')),
 window_seconds integer NOT NULL CHECK(window_seconds IN (15,30,300)),
 window_start timestamptz NOT NULL,
 hits integer NOT NULL CHECK(hits>0),
 PRIMARY KEY(team_id,exercise,kind,window_seconds)
);
ALTER TABLE private.mission3_attempt_windows ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.mission3_attempt_windows FROM PUBLIC,anon,authenticated;
CREATE FUNCTION private.mission3_consume_budget(p_team uuid,p_exercise integer,p_kind text)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
DECLARE seconds integer; lim integer; used integer; now_at timestamptz:=clock_timestamp();
BEGIN
 IF p_team IS NULL OR p_kind NOT IN ('check','submit') OR p_exercise NOT BETWEEN 1 AND 6 THEN RAISE EXCEPTION 'Baimenik gabe' USING ERRCODE='42501'; END IF;
 FOREACH seconds IN ARRAY CASE WHEN p_kind='check' THEN ARRAY[15,300] ELSE ARRAY[30,300] END LOOP
  lim:=CASE WHEN p_kind='check' THEN CASE WHEN seconds=15 THEN 12 ELSE 60 END ELSE CASE WHEN seconds=30 THEN 8 ELSE 24 END END;
  INSERT INTO private.mission3_attempt_windows AS w(team_id,exercise,kind,window_seconds,window_start,hits)
  VALUES(p_team,p_exercise,p_kind,seconds,now_at,1)
  ON CONFLICT(team_id,exercise,kind,window_seconds) DO UPDATE SET
   hits=CASE WHEN now_at>=w.window_start+make_interval(secs=>seconds) THEN 1 ELSE w.hits+1 END,
   window_start=CASE WHEN now_at>=w.window_start+make_interval(secs=>seconds) THEN now_at ELSE w.window_start END
  RETURNING hits INTO used;
  IF used>lim THEN RAISE EXCEPTION 'M3_RATE_LIMIT: Itxaron pixka bat eta saiatu berriro.' USING ERRCODE='P0001'; END IF;
 END LOOP;
END;
$fn$;
REVOKE ALL ON FUNCTION private.mission3_consume_budget(uuid,integer,text) FROM PUBLIC,anon,authenticated;
-- The official grader is unchanged except for an attempt budget after revision/idempotence checks.
DO $migration$
DECLARE d text; marker text:='SELECT expected INTO v_key FROM private.mission3_answer_keys WHERE exercise=p_exercise FOR SHARE;';
BEGIN
 IF EXISTS(SELECT 1 FROM private.mission3_release_config WHERE ready) THEN RAISE EXCEPTION 'Mission 3 must stay closed'; END IF;
 SELECT pg_get_functiondef('classroom_progress_internal.mission3_submit_exercise(integer,bigint)'::regprocedure) INTO d;
 IF position(marker IN d)=0 OR position('mission3_consume_budget' IN d)>0 THEN RAISE EXCEPTION 'Unexpected verifier definition'; END IF;
 EXECUTE replace(d,marker,'PERFORM private.mission3_consume_budget(v_team,p_exercise,''submit''); '||marker);
END;
$migration$;
NOTIFY pgrst,'reload schema';
