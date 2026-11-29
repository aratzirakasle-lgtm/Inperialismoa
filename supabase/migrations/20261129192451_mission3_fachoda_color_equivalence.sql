-- Accept either color assignment in Fachoda, preserving all other answer fields.
-- No answer keys in version control. Both alternatives must equal the full canonical key.
DO $migration$
DECLARE d text;
BEGIN
 IF EXISTS(SELECT 1 FROM private.mission3_release_config WHERE ready) THEN RAISE EXCEPTION 'Mission 3 must stay closed'; END IF;
 SELECT pg_get_functiondef('classroom_progress_internal.mission3_submit_exercise(integer,bigint)'::regprocedure) INTO d;
 IF position('IF v_draft<>v_key THEN' IN d)=0 THEN RAISE EXCEPTION 'Unexpected mission3 verifier'; END IF;
 EXECUTE replace(d,'IF v_draft<>v_key THEN','IF v_draft<>v_key AND NOT coalesce(p_exercise=2 AND v_key ? ''red_axis'' AND v_key ? ''blue_axis'' AND v_draft=(v_key || jsonb_build_object(''red_axis'',v_key->''blue_axis'',''blue_axis'',v_key->''red_axis'')),false) THEN');
END;$migration$;
NOTIFY pgrst,'reload schema';
