-- Normalize unordered arrays only; ordered causal chains, positions and wheels stay strict.
CREATE OR REPLACE FUNCTION private.mission4_normalize(p_exercise integer,p_answers jsonb) RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE SECURITY INVOKER SET search_path='' AS $fn$
DECLARE paths text[]; item text; path text[]; arr jsonb; sorted jsonb;
BEGIN
 IF jsonb_typeof(p_answers) IS DISTINCT FROM 'object' THEN RETURN NULL; END IF;
 paths:=CASE p_exercise
 WHEN 3 THEN ARRAY['found','evidence']
 WHEN 4 THEN ARRAY['seen','marks.a.A','marks.a.B','marks.a.C','marks.b.A','marks.b.B','marks.b.C','cases']
 WHEN 5 THEN ARRAY['choices.a','choices.c']
 WHEN 6 THEN ARRAY['slots.0','slots.1','slots.2']
 ELSE ARRAY[]::text[] END;
 FOREACH item IN ARRAY paths LOOP
  path:=string_to_array(item,'.'); arr:=p_answers#>path;
  IF jsonb_typeof(arr) IS DISTINCT FROM 'array' THEN RETURN NULL; END IF;
  SELECT coalesce(jsonb_agg(e.value ORDER BY e.value),'[]'::jsonb) INTO sorted FROM jsonb_array_elements(arr) e(value);
  p_answers:=jsonb_set(p_answers,path,sorted,false);
 END LOOP;
 RETURN p_answers;
END;$fn$;
REVOKE ALL ON FUNCTION private.mission4_normalize(integer,jsonb) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION private.mission4_validate(p_exercise integer,p_draft jsonb,p_key jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SECURITY INVOKER SET search_path='' AS $fn$
DECLARE a jsonb:=p_draft->'answers'; i integer; v jsonb; k jsonb;
BEGIN
 IF p_exercise IS NULL OR p_exercise NOT BETWEEN 1 AND 6 OR jsonb_typeof(a) IS DISTINCT FROM 'object' OR p_key IS NULL THEN RETURN false; END IF;
 IF p_exercise=2 THEN
  IF (a->'balances') IS DISTINCT FROM (p_key->'balances') OR jsonb_typeof(a->'claims') IS DISTINCT FROM 'array' OR jsonb_array_length(a->'claims')<>3 THEN RETURN false; END IF;
  FOR i IN 0..2 LOOP
   v:=a->'claims'->i; k:=p_key->'claims'->i;
   IF jsonb_typeof(v) IS DISTINCT FROM 'object' OR (v->'verdict') IS DISTINCT FROM (k->'verdict') OR jsonb_typeof(v->'evidence') IS DISTINCT FROM 'array' OR jsonb_array_length(v->'evidence') NOT BETWEEN 1 AND 2 THEN RETURN false; END IF;
   IF NOT ((k->'evidence') @> (v->'evidence')) OR (SELECT count(DISTINCT e.value) FROM jsonb_array_elements(v->'evidence') e(value))<>jsonb_array_length(v->'evidence') THEN RETURN false; END IF;
  END LOOP;
  RETURN true;
 END IF;
 RETURN coalesce(private.mission4_normalize(p_exercise,a)=private.mission4_normalize(p_exercise,p_key),false);
EXCEPTION WHEN OTHERS THEN RETURN false;
END;$fn$;
REVOKE ALL ON FUNCTION private.mission4_validate(integer,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
-- Abort migration if the mission is already open or the six canonical keys fail.
DO $test$
DECLARE r record; a jsonb; path text[]; x jsonb; swapped jsonb;
BEGIN
 IF private.mission4_ready() OR EXISTS(SELECT 1 FROM private.mission4_class_release WHERE is_open) THEN RAISE EXCEPTION 'Mission 4 must remain closed during repair'; END IF;
 IF (SELECT count(*) FROM private.mission4_answer_keys)<>6 THEN RAISE EXCEPTION 'Missing keys'; END IF;
 FOR r IN SELECT exercise,expected FROM private.mission4_answer_keys LOOP
  IF NOT private.mission4_validate(r.exercise,jsonb_build_object('answers',r.expected),r.expected) THEN RAISE EXCEPTION 'Canonical rejected: %',r.exercise; END IF;
  IF private.mission4_validate(r.exercise,'{"answers":{}}',r.expected) THEN RAISE EXCEPTION 'Empty accepted: %',r.exercise; END IF;
  path:=CASE r.exercise WHEN 3 THEN ARRAY['found'] WHEN 4 THEN ARRAY['cases'] WHEN 5 THEN ARRAY['choices','a'] WHEN 6 THEN ARRAY['slots','0'] ELSE NULL END;
  IF path IS NOT NULL THEN
   x:=r.expected#>path;
   SELECT jsonb_agg(e.value ORDER BY e.n DESC) INTO swapped FROM jsonb_array_elements(x) WITH ORDINALITY e(value,n);
   a:=jsonb_set(r.expected,path,swapped,false);
   IF NOT private.mission4_validate(r.exercise,jsonb_build_object('answers',a),r.expected) THEN RAISE EXCEPTION 'Equivalent rejected: %',r.exercise; END IF;
   a:=jsonb_set(r.expected,path,x||jsonb_build_array(x->0),false);
   IF private.mission4_validate(r.exercise,jsonb_build_object('answers',a),r.expected) THEN RAISE EXCEPTION 'Duplicate accepted: %',r.exercise; END IF;
  END IF;
  IF r.exercise=2 THEN
   a:=jsonb_set(r.expected,'{claims,0,evidence}',jsonb_build_array(r.expected#>'{claims,0,evidence,0}'),false);
   IF NOT private.mission4_validate(2,jsonb_build_object('answers',a),r.expected) THEN RAISE EXCEPTION 'Single evidence rejected'; END IF;
   a:=jsonb_set(r.expected,'{claims,0,verdict}',to_jsonb(NOT (r.expected#>>'{claims,0,verdict}')::boolean),false);
   IF private.mission4_validate(2,jsonb_build_object('answers',a),r.expected) THEN RAISE EXCEPTION 'Wrong verdict accepted'; END IF;
  END IF;
  IF r.exercise=5 THEN
   x:=r.expected#>'{choices,b}';
   a:=jsonb_set(r.expected,'{choices,b}',jsonb_build_array(x->1,x->0,x->2),false);
   IF private.mission4_validate(5,jsonb_build_object('answers',a),r.expected) THEN RAISE EXCEPTION 'Wrong causal order accepted'; END IF;
  END IF;
 END LOOP;
END;$test$;;
