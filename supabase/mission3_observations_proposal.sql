-- Phase 7 pilot. Private team-level aggregates only; never store answer payloads or student identities.
CREATE TABLE private.mission3_observations (
 team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
 exercise integer NOT NULL CHECK(exercise BETWEEN 1 AND 6),
 checks integer NOT NULL DEFAULT 0 CHECK(checks>=0),
 check_errors integer NOT NULL DEFAULT 0 CHECK(check_errors>=0 AND check_errors<=checks),
 submissions integer NOT NULL DEFAULT 0 CHECK(submissions>=0),
 submission_errors integer NOT NULL DEFAULT 0 CHECK(submission_errors>=0 AND submission_errors<=submissions),
 errors_since_progress integer NOT NULL DEFAULT 0 CHECK(errors_since_progress>=0),
 stages text[] NOT NULL DEFAULT '{}',
 first_activity timestamptz NOT NULL,
 last_activity timestamptz NOT NULL,
 last_progress timestamptz,
 PRIMARY KEY(team_id,exercise)
);
ALTER TABLE private.mission3_observations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.mission3_observations FROM PUBLIC,anon,authenticated;
CREATE FUNCTION private.mission3_record_observation(p_exercise integer,p_stage text,p_approved boolean)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
DECLARE v_team uuid; v_time timestamptz:=clock_timestamp(); v_submit boolean:=p_stage='submit'; v_ok boolean:=coalesce(p_approved,false);
BEGIN
 SELECT team_id INTO v_team FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='student';
 IF v_team IS NULL THEN RETURN; END IF;
 INSERT INTO private.mission3_observations AS o
 (team_id,exercise,checks,check_errors,submissions,submission_errors,errors_since_progress,stages,first_activity,last_activity,last_progress)
 VALUES(v_team,p_exercise,(NOT v_submit)::int,(NOT v_submit AND NOT v_ok)::int,v_submit::int,(v_submit AND NOT v_ok)::int,(NOT v_ok)::int,CASE WHEN v_ok THEN ARRAY[p_stage] ELSE '{}'::text[] END,v_time,v_time,CASE WHEN v_ok THEN v_time END)
 ON CONFLICT(team_id,exercise) DO UPDATE SET
 checks=o.checks+(NOT v_submit)::int,
 check_errors=o.check_errors+(NOT v_submit AND NOT v_ok)::int,
 submissions=o.submissions+v_submit::int,
 submission_errors=o.submission_errors+(v_submit AND NOT v_ok)::int,
 errors_since_progress=CASE WHEN v_ok AND NOT(p_stage=ANY(o.stages)) THEN 0 ELSE o.errors_since_progress+(NOT v_ok)::int END,
 stages=CASE WHEN v_ok AND NOT(p_stage=ANY(o.stages)) THEN array_append(o.stages,p_stage) ELSE o.stages END,
 last_activity=v_time,
 last_progress=CASE WHEN v_ok AND NOT(p_stage=ANY(o.stages)) THEN v_time ELSE o.last_progress END;
EXCEPTION WHEN OTHERS THEN
 -- Telemetry is best-effort; a failed observation must not change grading or a seal.
 RAISE WARNING 'M3 observation unavailable (%)',SQLSTATE;
END;
$fn$;
REVOKE ALL ON FUNCTION private.mission3_record_observation(integer,text,boolean) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION private.mission3_observe_boolean(p_exercise integer,p_stage text,p_result boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
BEGIN PERFORM private.mission3_record_observation(p_exercise,p_stage,p_result); RETURN p_result; END;
$fn$;
CREATE FUNCTION private.mission3_observe_json(p_exercise integer,p_stage text,p_result jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
BEGIN PERFORM private.mission3_record_observation(p_exercise,p_stage,(p_result->>'approved')='true'); RETURN p_result; END;
$fn$;
REVOKE ALL ON FUNCTION private.mission3_observe_boolean(integer,text,boolean),private.mission3_observe_json(integer,text,jsonb) FROM PUBLIC,anon,authenticated;
-- Instrument only known graded returns. Abort if the current functions differ from the tested definitions.
DO $patch$
DECLARE d text; old_body text:=$original$
DECLARE k jsonb; fields text[]; axes_ok boolean; location_ok boolean; is_teacher boolean;
BEGIN
 IF p_phase IS NULL OR p_phase NOT BETWEEN 0 AND 2 OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 is_teacher:=EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher');
 IF NOT is_teacher THEN
  PERFORM private.mission3_consume_budget(private.mission3_require_team(2),2,'check');
 END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=2;
 IF k IS NULL THEN RETURN false; END IF;
 axes_ok:=coalesce((p_draft->'red_axis'=k->'red_axis' AND p_draft->'blue_axis'=k->'blue_axis') OR (p_draft->'red_axis'=k->'blue_axis' AND p_draft->'blue_axis'=k->'red_axis'),false);
 location_ok:=coalesce(p_draft->'region'=k->'region' AND p_draft->'year'=k->'year',false);
 IF p_phase=0 THEN RETURN axes_ok; END IF;
 IF NOT is_teacher AND NOT axes_ok THEN RETURN false; END IF;
 IF p_phase=1 THEN RETURN location_ok; END IF;
 IF NOT is_teacher AND NOT location_ok THEN RETURN false; END IF;
 SELECT array_agg(key ORDER BY key) INTO fields FROM jsonb_object_keys(k) AS x(key) WHERE left(key,7)='answer_';
 IF coalesce(cardinality(fields),0)<>3 THEN RETURN false; END IF;
 RETURN NOT EXISTS(SELECT 1 FROM unnest(fields) AS f(key) WHERE p_draft->f.key IS DISTINCT FROM k->f.key);
END;
$original$; new_body text:=$observed$
DECLARE k jsonb; fields text[]; axes_ok boolean; location_ok boolean; is_teacher boolean;
BEGIN
 IF p_phase IS NULL OR p_phase NOT BETWEEN 0 AND 2 OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 is_teacher:=EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher');
 IF NOT is_teacher THEN
  PERFORM private.mission3_consume_budget(private.mission3_require_team(2),2,'check');
 END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=2;
 IF k IS NULL THEN RETURN false; END IF;
 axes_ok:=coalesce((p_draft->'red_axis'=k->'red_axis' AND p_draft->'blue_axis'=k->'blue_axis') OR (p_draft->'red_axis'=k->'blue_axis' AND p_draft->'blue_axis'=k->'red_axis'),false);
 location_ok:=coalesce(p_draft->'region'=k->'region' AND p_draft->'year'=k->'year',false);
 IF p_phase=0 THEN RETURN private.mission3_observe_boolean(2,'phase_'||p_phase,axes_ok); END IF;
 IF NOT is_teacher AND NOT axes_ok THEN RETURN private.mission3_observe_boolean(2,'phase_'||p_phase,false); END IF;
 IF p_phase=1 THEN RETURN private.mission3_observe_boolean(2,'phase_'||p_phase,location_ok); END IF;
 IF NOT is_teacher AND NOT location_ok THEN RETURN private.mission3_observe_boolean(2,'phase_'||p_phase,false); END IF;
 SELECT array_agg(key ORDER BY key) INTO fields FROM jsonb_object_keys(k) AS x(key) WHERE left(key,7)='answer_';
 IF coalesce(cardinality(fields),0)<>3 THEN RETURN false; END IF;
 RETURN private.mission3_observe_boolean(2,'phase_'||p_phase,NOT EXISTS(SELECT 1 FROM unnest(fields) AS f(key) WHERE p_draft->f.key IS DISTINCT FROM k->f.key));
END;
$observed$;
BEGIN
 SELECT pg_get_functiondef('classroom_progress_internal.mission3_check_fachoda_phase(integer,jsonb)'::regprocedure) INTO d;
 IF position(old_body IN d)=0 THEN RAISE EXCEPTION 'Unexpected fachoda_phase verifier definition'; END IF;
 EXECUTE replace(d,old_body,new_body);
END;$patch$;
DO $patch$
DECLARE d text; old_body text:=$original$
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
$original$; new_body text:=$observed$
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
  IF p_draft->>('answer_'||p_field) IS DISTINCT FROM p_value OR p_draft->>('watched_'||p_field) IS DISTINCT FROM p_value THEN RETURN private.mission3_observe_boolean(5,p_field,false); END IF;
  FOREACH f IN ARRAY field_order LOOP
   EXIT WHEN f=p_field;
   IF NOT(k ? ('answer_'||f)) OR p_draft->('answer_'||f) IS DISTINCT FROM k->('answer_'||f) OR p_draft->('watched_'||f) IS DISTINCT FROM k->('watched_'||f) THEN RETURN private.mission3_observe_boolean(5,p_field,false); END IF;
  END LOOP;
 END IF;
 RETURN private.mission3_observe_boolean(5,p_field,coalesce(k->>('answer_'||p_field)=p_value,false));
END;
$observed$;
BEGIN
 SELECT pg_get_functiondef('classroom_progress_internal.mission3_check_cinema_decision(text,text,jsonb)'::regprocedure) INTO d;
 IF position(old_body IN d)=0 THEN RAISE EXCEPTION 'Unexpected cinema_decision verifier definition'; END IF;
 EXECUTE replace(d,old_body,new_body);
END;$patch$;
DO $patch$
DECLARE d text; old_body text:=$original$
DECLARE k jsonb; b text; country text; target_box text; ids jsonb:='{}'; scores jsonb:='{}'; ok boolean:=true; right_count int; assigned_count int; total_count int;
BEGIN
 IF p_stage IS NULL OR p_stage NOT IN ('clue','identities','inventory') OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000 OR (p_stage='clue' AND (p_box IS NULL OR p_box NOT IN ('A','B','C','D')))
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher') THEN PERFORM private.mission3_consume_budget(private.mission3_require_team(4),4,'check'); END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=4;
 IF k IS NULL THEN RETURN jsonb_build_object('approved',false); END IF;
 IF p_stage='clue' THEN RETURN jsonb_build_object('approved',coalesce(p_draft->>('read_'||p_box)='yes' AND k ? ('clue_'||p_box) AND p_draft->('clue_'||p_box)=k->('clue_'||p_box),false)); END IF;
 FOREACH b IN ARRAY ARRAY['A','B','C','D'] LOOP
  IF p_draft->>('read_'||b) IS DISTINCT FROM 'yes' OR NOT(k ? ('clue_'||b)) OR p_draft->('clue_'||b) IS DISTINCT FROM k->('clue_'||b) THEN RETURN jsonb_build_object('approved',false); END IF;
  ids:=ids||jsonb_build_object(b,coalesce(k ? ('identity_'||b) AND p_draft->('identity_'||b)=k->('identity_'||b),false));
 END LOOP;
 ok:=NOT EXISTS(SELECT 1 FROM jsonb_each(ids) x WHERE x.value<>'true'::jsonb);
 IF p_stage='identities' THEN RETURN jsonb_build_object('approved',ok,'identities',ids); END IF;
 IF NOT ok THEN RETURN jsonb_build_object('approved',false); END IF;
 FOREACH b IN ARRAY ARRAY['A','B','C','D'] LOOP
  country:=p_draft->>('identity_'||b);
  SELECT substring(x.key FROM 10) INTO target_box FROM jsonb_each_text(k) x WHERE left(x.key,9)='identity_' AND x.value=country LIMIT 1;
  SELECT count(*)::int,count(*) FILTER (WHERE p_draft->>x.key=b)::int,count(*) FILTER (WHERE p_draft->>x.key=b AND x.value=target_box)::int INTO total_count,assigned_count,right_count FROM jsonb_each_text(k) x WHERE left(x.key,10)='territory_';
  SELECT count(*)::int INTO total_count FROM jsonb_each_text(k) x WHERE left(x.key,10)='territory_' AND x.value=target_box;
  scores:=scores||jsonb_build_object(b,jsonb_build_object('right',right_count,'wrong',assigned_count-right_count,'missing',greatest(0,total_count-assigned_count),'total',total_count,'overflow',greatest(0,assigned_count-total_count),'identityCorrect',true));
  ok:=ok AND total_count>0 AND assigned_count=total_count AND right_count=total_count;
 END LOOP;
 RETURN jsonb_build_object('approved',ok,'boxes',scores);
END;
$original$; new_body text:=$observed$
DECLARE k jsonb; b text; country text; target_box text; ids jsonb:='{}'; scores jsonb:='{}'; ok boolean:=true; right_count int; assigned_count int; total_count int;
BEGIN
 IF p_stage IS NULL OR p_stage NOT IN ('clue','identities','inventory') OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000 OR (p_stage='clue' AND (p_box IS NULL OR p_box NOT IN ('A','B','C','D')))
 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher') THEN PERFORM private.mission3_consume_budget(private.mission3_require_team(4),4,'check'); END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=4;
 IF k IS NULL THEN RETURN jsonb_build_object('approved',false); END IF;
 IF p_stage='clue' THEN RETURN private.mission3_observe_json(4,CASE WHEN p_stage='clue' THEN p_stage||'_'||p_box ELSE p_stage END,jsonb_build_object('approved',coalesce(p_draft->>('read_'||p_box)='yes' AND k ? ('clue_'||p_box) AND p_draft->('clue_'||p_box)=k->('clue_'||p_box),false))); END IF;
 FOREACH b IN ARRAY ARRAY['A','B','C','D'] LOOP
  IF p_draft->>('read_'||b) IS DISTINCT FROM 'yes' OR NOT(k ? ('clue_'||b)) OR p_draft->('clue_'||b) IS DISTINCT FROM k->('clue_'||b) THEN RETURN private.mission3_observe_json(4,CASE WHEN p_stage='clue' THEN p_stage||'_'||p_box ELSE p_stage END,jsonb_build_object('approved',false)); END IF;
  ids:=ids||jsonb_build_object(b,coalesce(k ? ('identity_'||b) AND p_draft->('identity_'||b)=k->('identity_'||b),false));
 END LOOP;
 ok:=NOT EXISTS(SELECT 1 FROM jsonb_each(ids) x WHERE x.value<>'true'::jsonb);
 IF p_stage='identities' THEN RETURN private.mission3_observe_json(4,CASE WHEN p_stage='clue' THEN p_stage||'_'||p_box ELSE p_stage END,jsonb_build_object('approved',ok,'identities',ids)); END IF;
 IF NOT ok THEN RETURN private.mission3_observe_json(4,CASE WHEN p_stage='clue' THEN p_stage||'_'||p_box ELSE p_stage END,jsonb_build_object('approved',false)); END IF;
 FOREACH b IN ARRAY ARRAY['A','B','C','D'] LOOP
  country:=p_draft->>('identity_'||b);
  SELECT substring(x.key FROM 10) INTO target_box FROM jsonb_each_text(k) x WHERE left(x.key,9)='identity_' AND x.value=country LIMIT 1;
  SELECT count(*)::int,count(*) FILTER (WHERE p_draft->>x.key=b)::int,count(*) FILTER (WHERE p_draft->>x.key=b AND x.value=target_box)::int INTO total_count,assigned_count,right_count FROM jsonb_each_text(k) x WHERE left(x.key,10)='territory_';
  SELECT count(*)::int INTO total_count FROM jsonb_each_text(k) x WHERE left(x.key,10)='territory_' AND x.value=target_box;
  scores:=scores||jsonb_build_object(b,jsonb_build_object('right',right_count,'wrong',assigned_count-right_count,'missing',greatest(0,total_count-assigned_count),'total',total_count,'overflow',greatest(0,assigned_count-total_count),'identityCorrect',true));
  ok:=ok AND total_count>0 AND assigned_count=total_count AND right_count=total_count;
 END LOOP;
 RETURN private.mission3_observe_json(4,CASE WHEN p_stage='clue' THEN p_stage||'_'||p_box ELSE p_stage END,jsonb_build_object('approved',ok,'boxes',scores));
END;
$observed$;
BEGIN
 SELECT pg_get_functiondef('classroom_progress_internal.mission3_check_enigma(text,text,jsonb)'::regprocedure) INTO d;
 IF position(old_body IN d)=0 THEN RAISE EXCEPTION 'Unexpected enigma verifier definition'; END IF;
 EXECUTE replace(d,old_body,new_body);
END;$patch$;
DO $patch$
DECLARE d text; old_body text:=$original$
DECLARE k jsonb; n int; m int; a int; l int; clause_count int:=0; verdict jsonb:='{}'; f text; approved boolean;
BEGIN
 IF p_stage IS NULL OR p_stage NOT IN ('act','map','quiz','cartoon') OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher') THEN PERFORM private.mission3_consume_budget(private.mission3_require_team(1),1,'check'); END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=1;
 IF k IS NULL THEN RETURN jsonb_build_object('approved',false); END IF;
 IF p_stage='act' THEN
  n:=0;
  IF jsonb_typeof(p_draft->'act_clauses')='array' AND jsonb_typeof(k->'act_clauses')='array' THEN
   clause_count:=jsonb_array_length(p_draft->'act_clauses');
   SELECT count(DISTINCT v)::int INTO n FROM jsonb_array_elements_text(p_draft->'act_clauses') x(v) WHERE (k->'act_clauses') ? v;
  END IF;
  SELECT count(*)::int INTO m FROM generate_series(0,2) g WHERE k ? ('chain_'||g) AND p_draft->('chain_'||g)=k->('chain_'||g);
  RETURN jsonb_build_object('approved',coalesce(n=3 AND m=3 AND clause_count=3,false),'clauses',n,'chain',m);
 END IF;
 IF p_stage='map' THEN
  n:=CASE WHEN k ? 'map_scope' AND p_draft->'map_scope'=k->'map_scope' THEN 1 ELSE 0 END;
  l:=CASE WHEN k ? 'map_legend' AND p_draft->'map_legend'=k->'map_legend' THEN 1 ELSE 0 END;
  SELECT count(*)::int INTO a FROM generate_series(0,3) g WHERE k ? ('arrow_'||g) AND p_draft->('arrow_'||g)=k->('arrow_'||g);
  RETURN jsonb_build_object('approved',n+l+a=6,'score',jsonb_build_object('scope',n,'arrows',a,'legend',l));
 END IF;
 FOR f IN SELECT key FROM jsonb_object_keys(k) x(key) WHERE left(key,5)='quiz_' AND key<>'quiz_checked' LOOP
  verdict:=verdict||jsonb_build_object(substring(f FROM 6),coalesce(p_draft->f=k->f,false));
 END LOOP;
 SELECT count(*)::int INTO n FROM jsonb_each(verdict) x WHERE x.value='true'::jsonb;
 approved:=n=3 AND (SELECT count(*) FROM jsonb_object_keys(verdict))=3;
 IF p_stage='quiz' THEN RETURN jsonb_build_object('approved',approved,'quiz',verdict); END IF;
 IF NOT approved THEN RETURN jsonb_build_object('approved',false,'count',0); END IF;
 SELECT count(*)::int INTO m FROM jsonb_object_keys(k) x(key) WHERE left(key,8)='cartoon_' AND key<>'cartoon_checked' AND p_draft->key=k->key;
 RETURN jsonb_build_object('approved',m=6,'count',m);
END;
$original$; new_body text:=$observed$
DECLARE k jsonb; n int; m int; a int; l int; clause_count int:=0; verdict jsonb:='{}'; f text; approved boolean;
BEGIN
 IF p_stage IS NULL OR p_stage NOT IN ('act','map','quiz','cartoon') OR p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000 THEN RAISE EXCEPTION 'Borrador baliogabea' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND role='teacher') THEN PERFORM private.mission3_consume_budget(private.mission3_require_team(1),1,'check'); END IF;
 SELECT expected INTO k FROM private.mission3_answer_keys WHERE exercise=1;
 IF k IS NULL THEN RETURN jsonb_build_object('approved',false); END IF;
 IF p_stage='act' THEN
  n:=0;
  IF jsonb_typeof(p_draft->'act_clauses')='array' AND jsonb_typeof(k->'act_clauses')='array' THEN
   clause_count:=jsonb_array_length(p_draft->'act_clauses');
   SELECT count(DISTINCT v)::int INTO n FROM jsonb_array_elements_text(p_draft->'act_clauses') x(v) WHERE (k->'act_clauses') ? v;
  END IF;
  SELECT count(*)::int INTO m FROM generate_series(0,2) g WHERE k ? ('chain_'||g) AND p_draft->('chain_'||g)=k->('chain_'||g);
  RETURN private.mission3_observe_json(1,p_stage,jsonb_build_object('approved',coalesce(n=3 AND m=3 AND clause_count=3,false),'clauses',n,'chain',m));
 END IF;
 IF p_stage='map' THEN
  n:=CASE WHEN k ? 'map_scope' AND p_draft->'map_scope'=k->'map_scope' THEN 1 ELSE 0 END;
  l:=CASE WHEN k ? 'map_legend' AND p_draft->'map_legend'=k->'map_legend' THEN 1 ELSE 0 END;
  SELECT count(*)::int INTO a FROM generate_series(0,3) g WHERE k ? ('arrow_'||g) AND p_draft->('arrow_'||g)=k->('arrow_'||g);
  RETURN private.mission3_observe_json(1,p_stage,jsonb_build_object('approved',n+l+a=6,'score',jsonb_build_object('scope',n,'arrows',a,'legend',l)));
 END IF;
 FOR f IN SELECT key FROM jsonb_object_keys(k) x(key) WHERE left(key,5)='quiz_' AND key<>'quiz_checked' LOOP
  verdict:=verdict||jsonb_build_object(substring(f FROM 6),coalesce(p_draft->f=k->f,false));
 END LOOP;
 SELECT count(*)::int INTO n FROM jsonb_each(verdict) x WHERE x.value='true'::jsonb;
 approved:=n=3 AND (SELECT count(*) FROM jsonb_object_keys(verdict))=3;
 IF p_stage='quiz' THEN RETURN private.mission3_observe_json(1,p_stage,jsonb_build_object('approved',approved,'quiz',verdict)); END IF;
 IF NOT approved THEN RETURN private.mission3_observe_json(1,p_stage,jsonb_build_object('approved',false,'count',0)); END IF;
 SELECT count(*)::int INTO m FROM jsonb_object_keys(k) x(key) WHERE left(key,8)='cartoon_' AND key<>'cartoon_checked' AND p_draft->key=k->key;
 RETURN private.mission3_observe_json(1,p_stage,jsonb_build_object('approved',m=6,'count',m));
END;
$observed$;
BEGIN
 SELECT pg_get_functiondef('classroom_progress_internal.mission3_check_berlin(text,jsonb)'::regprocedure) INTO d;
 IF position(old_body IN d)=0 THEN RAISE EXCEPTION 'Unexpected berlin verifier definition'; END IF;
 EXECUTE replace(d,old_body,new_body);
END;$patch$;
DO $patch$
DECLARE d text; reject_marker text:='THEN RETURN private.mission3_snapshot(v_team,p_exercise,''rejected''); END IF;'; complete_marker text:='RETURN private.mission3_snapshot(v_team,p_exercise,''completed'');
END;';
BEGIN
 SELECT pg_get_functiondef('classroom_progress_internal.mission3_submit_exercise(integer,bigint)'::regprocedure) INTO d;
 IF position(reject_marker IN d)=0 OR position(complete_marker IN d)=0 OR position('mission3_record_observation' IN d)>0 THEN RAISE EXCEPTION 'Unexpected official grader definition'; END IF;
 EXECUTE replace(replace(d,reject_marker,'THEN PERFORM private.mission3_record_observation(p_exercise,''submit'',false); RETURN private.mission3_snapshot(v_team,p_exercise,''rejected''); END IF;'),complete_marker,'PERFORM private.mission3_record_observation(p_exercise,''submit'',true); '||complete_marker);
END;$patch$;

-- Start once on explicit student entry, never on background draft prefetch.
CREATE FUNCTION classroom_progress_internal.mission3_start_observation(p_exercise integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_team uuid; v_now timestamptz:=clock_timestamp();
BEGIN
 v_team:=private.mission3_require_team(p_exercise);
 IF EXISTS(SELECT 1 FROM public.mission3_exercise_completions WHERE team_id=v_team AND exercise=p_exercise) THEN RETURN false; END IF;
 BEGIN
  INSERT INTO private.mission3_observations(team_id,exercise,first_activity,last_activity)
  VALUES(v_team,p_exercise,v_now,v_now) ON CONFLICT(team_id,exercise) DO NOTHING;
 EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'M3 timer unavailable (%)',SQLSTATE; RETURN false;
 END;
 RETURN true;
END;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.mission3_start_observation(integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.mission3_start_observation(integer) TO authenticated;
CREATE FUNCTION public.mission3_start_observation(p_exercise integer)
RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT classroom_progress_internal.mission3_start_observation(p_exercise); $fn$;
REVOKE ALL ON FUNCTION public.mission3_start_observation(integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mission3_start_observation(integer) TO authenticated;

CREATE FUNCTION classroom_progress_internal.teacher_mission3_observations()
RETURNS TABLE(team_id uuid,class_id uuid,team_name text,class_name text,exercise integer,eligible boolean,class_open boolean,checks integer,check_errors integer,submissions integer,submission_errors integer,errors_since_progress integer,confirmed_steps integer,minutes_since_progress integer,minutes_since_activity integer,completed boolean,elapsed_seconds integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.role='teacher') THEN RAISE EXCEPTION 'Solo profesorado' USING ERRCODE='42501'; END IF;
 RETURN QUERY
 SELECT t.id,c.id,t.name::text,c.name::text,g.e,
 EXISTS(SELECT 1 FROM public.mission_completions m WHERE m.team_id=t.id AND m.mission_id=2) AND (SELECT count(*) FROM public.mission2_exercise_completions m WHERE m.team_id=t.id AND m.exercise BETWEEN 1 AND 5)=5,
 c.access_open AND coalesce(r.is_open,false) AND private.mission3_ready(),
 coalesce(o.checks,0),coalesce(o.check_errors,0),coalesce(o.submissions,0),coalesce(o.submission_errors,0),coalesce(o.errors_since_progress,0),coalesce(cardinality(o.stages),0),
 CASE WHEN coalesce(o.last_progress,o.first_activity,d.updated_at,e.completed_at) IS NOT NULL THEN greatest(0,floor(extract(epoch FROM (now()-coalesce(o.last_progress,o.first_activity,d.updated_at,e.completed_at)))/60)::int) END,
 CASE WHEN greatest(o.last_activity,d.updated_at,e.completed_at) IS NOT NULL THEN greatest(0,floor(extract(epoch FROM (now()-greatest(o.last_activity,d.updated_at,e.completed_at)))/60)::int) END,
 e.completed_at IS NOT NULL,
 CASE WHEN o.first_activity IS NOT NULL THEN greatest(0,floor(extract(epoch FROM (coalesce(e.completed_at,now())-o.first_activity)))::int) END
 FROM public.teams t JOIN public.classes c ON c.id=t.class_id
 CROSS JOIN generate_series(1,6) g(e)
 LEFT JOIN private.mission3_class_release r ON r.class_id=c.id
 LEFT JOIN private.mission3_observations o ON o.team_id=t.id AND o.exercise=g.e
 LEFT JOIN public.mission3_team_drafts d ON d.team_id=t.id AND d.exercise=g.e
 LEFT JOIN public.mission3_exercise_completions e ON e.team_id=t.id AND e.exercise=g.e
 WHERE c.teacher_id=(SELECT auth.uid())
 ORDER BY c.name,t.name,g.e;
END;
$fn$;
REVOKE ALL ON FUNCTION classroom_progress_internal.teacher_mission3_observations() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION classroom_progress_internal.teacher_mission3_observations() TO authenticated;
CREATE FUNCTION public.teacher_mission3_observations()
RETURNS TABLE(team_id uuid,class_id uuid,team_name text,class_name text,exercise integer,eligible boolean,class_open boolean,checks integer,check_errors integer,submissions integer,submission_errors integer,errors_since_progress integer,confirmed_steps integer,minutes_since_progress integer,minutes_since_activity integer,completed boolean,elapsed_seconds integer)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT * FROM classroom_progress_internal.teacher_mission3_observations(); $fn$;
REVOKE ALL ON FUNCTION public.teacher_mission3_observations() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.teacher_mission3_observations() TO authenticated;
NOTIFY pgrst,'reload schema';
