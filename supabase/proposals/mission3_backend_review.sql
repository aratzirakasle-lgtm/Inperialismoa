-- REVIEW ONLY. Do not run against production. Requires the existing museum schema.
-- No actual answer keys are included. The runtime stays disabled until separately approved.
BEGIN;
CREATE SCHEMA IF NOT EXISTS mission3_internal;
REVOKE ALL ON SCHEMA mission3_internal FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA mission3_internal TO authenticated;

ALTER TABLE public.classes ADD COLUMN IF NOT EXISTS mission3_open boolean NOT NULL DEFAULT false;
CREATE TABLE mission3_internal.runtime (
  singleton boolean PRIMARY KEY CHECK (singleton),
  ready boolean NOT NULL DEFAULT false
);
INSERT INTO mission3_internal.runtime(singleton,ready) VALUES(true,false);

-- fields: {"fieldId":{"choices":["a","b"]}} or
-- {"fieldId":{"choices":["a","b","c"],"count":2}} for an unordered set.
-- expected is a full canonical answer object, provisioned privately, never in Git.
CREATE TABLE mission3_internal.catalog (
  room integer PRIMARY KEY CHECK(room BETWEEN 1 AND 6),
  fields jsonb NOT NULL CHECK(jsonb_typeof(fields)='object' AND fields<>'{}'::jsonb),
  expected jsonb NOT NULL CHECK(jsonb_typeof(expected)='object'),
  alternatives jsonb NOT NULL DEFAULT '[]'::jsonb CHECK(jsonb_typeof(alternatives)='array'),
  version text NOT NULL CHECK(length(version)>0),
  stages jsonb NOT NULL CHECK(jsonb_typeof(stages)='array' AND jsonb_array_length(stages)>0)
);
CREATE TABLE mission3_internal.drafts (
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  room integer NOT NULL CHECK(room BETWEEN 1 AND 6),
  draft jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(draft)='object'),
  revision bigint NOT NULL DEFAULT 0 CHECK(revision>=0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(team_id,room)
);
CREATE TABLE mission3_internal.completions (
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  room integer NOT NULL CHECK(room BETWEEN 1 AND 6),
  completed_at timestamptz NOT NULL DEFAULT now(),
  completed_by uuid NOT NULL REFERENCES public.profiles(id),
  catalog_version text NOT NULL,
  PRIMARY KEY(team_id,room)
);
CREATE TABLE mission3_internal.stage_seals (
  team_id uuid NOT NULL,
  room integer NOT NULL,
  stage_id text NOT NULL,
  answers jsonb NOT NULL,
  catalog_version text NOT NULL,
  PRIMARY KEY(team_id,room,stage_id),
  FOREIGN KEY(team_id,room) REFERENCES mission3_internal.drafts(team_id,room) ON DELETE CASCADE
);
ALTER TABLE mission3_internal.stage_seals ENABLE ROW LEVEL SECURITY;
ALTER TABLE mission3_internal.runtime ENABLE ROW LEVEL SECURITY;
ALTER TABLE mission3_internal.catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE mission3_internal.drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE mission3_internal.completions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA mission3_internal FROM PUBLIC,anon,authenticated;

-- Validate only declared values. Canonicalize sets; never accept duplicates.
CREATE FUNCTION mission3_internal.normalize(p_fields jsonb,p_draft jsonb,p_full boolean)
RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $fn$
DECLARE k text; v jsonb; spec jsonb; choices jsonb; n integer; out_doc jsonb:='{}'::jsonb;
BEGIN
 IF p_draft IS NULL OR jsonb_typeof(p_draft)<>'object' OR octet_length(p_draft::text)>32000 THEN
   RAISE EXCEPTION 'Erantzun-formatu baliogabea' USING ERRCODE='22023';
 END IF;
 IF p_full AND (SELECT count(*) FROM jsonb_object_keys(p_draft))<>(SELECT count(*) FROM jsonb_object_keys(p_fields)) THEN
   RAISE EXCEPTION 'Erantzun guztiak osatu behar dira' USING ERRCODE='22023';
 END IF;
 FOR k,v IN SELECT key,value FROM jsonb_each(p_draft) LOOP
   spec:=p_fields->k; choices:=spec->'choices';
   IF spec IS NULL OR jsonb_typeof(choices) IS DISTINCT FROM 'array' THEN
     RAISE EXCEPTION 'Erantzun baliogabea' USING ERRCODE='22023';
   END IF;
   IF spec ? 'count' THEN
     n:=(spec->>'count')::integer;
     IF jsonb_typeof(v) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Erantzun baliogabea' USING ERRCODE='22023'; END IF;
     IF n<1 OR jsonb_array_length(v)<1 OR jsonb_array_length(v)>n OR (p_full AND jsonb_array_length(v)<>n)
       OR EXISTS(SELECT 1 FROM jsonb_array_elements(v) AS x(item) WHERE jsonb_typeof(item)<>'string' OR NOT (choices @> jsonb_build_array(item)))
       OR (SELECT count(DISTINCT item) FROM jsonb_array_elements(v) AS x(item))<>jsonb_array_length(v) THEN
       RAISE EXCEPTION 'Erantzun baliogabea' USING ERRCODE='22023';
     END IF;
     SELECT jsonb_agg(item ORDER BY item) INTO v FROM jsonb_array_elements(v) AS x(item);
   ELSE
     IF jsonb_typeof(v)<>'string' OR NOT (choices @> jsonb_build_array(v)) THEN
       RAISE EXCEPTION 'Erantzun baliogabea' USING ERRCODE='22023';
     END IF;
   END IF;
   out_doc:=out_doc||jsonb_build_object(k,v);
 END LOOP;
 RETURN out_doc;
END;$fn$;

-- Each stage owns a disjoint subset of the public fields; dependencies refer only to prior stages.
CREATE FUNCTION mission3_internal.valid_stages(p_fields jsonb,p_stages jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $fn$
DECLARE item jsonb; sid text; key_id text; prior text[]:=ARRAY[]::text[]; used text[]:=ARRAY[]::text[];
BEGIN
 IF jsonb_typeof(p_stages) IS DISTINCT FROM 'array' OR jsonb_array_length(p_stages)<1 THEN RETURN false; END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(p_stages) LOOP
   sid:=item->>'id';
   IF sid IS NULL OR sid!~'^[a-zA-Z0-9_]+
CREATE FUNCTION mission3_internal.is_ready()
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
DECLARE r record; alt jsonb;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM mission3_internal.runtime WHERE singleton AND ready) THEN RETURN false; END IF;
 IF (SELECT count(*) FROM mission3_internal.catalog)<>6 THEN RETURN false; END IF;
 FOR r IN SELECT fields,expected,stages,alternatives FROM mission3_internal.catalog LOOP
   IF mission3_internal.normalize(r.fields,r.expected,true)<>r.expected OR NOT mission3_internal.valid_stages(r.fields,r.stages) THEN RETURN false; END IF;
   FOR alt IN SELECT value FROM jsonb_array_elements(r.alternatives) LOOP
     IF mission3_internal.normalize(r.fields,alt,true)<>alt THEN RETURN false; END IF;
   END LOOP;
 END LOOP;
 RETURN true;
EXCEPTION WHEN data_exception THEN RETURN false;
END;$fn$;

CREATE FUNCTION mission3_internal.teacher_set_access(p_class_id uuid,p_open boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF auth.uid() IS NULL OR p_open IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='teacher') THEN
   RAISE EXCEPTION 'Irakaslearentzat soilik' USING ERRCODE='42501';
 END IF;
 IF p_open AND NOT mission3_internal.is_ready() THEN RAISE EXCEPTION 'Misioa prestatzen' USING ERRCODE='42501'; END IF;
 UPDATE public.classes SET mission3_open=p_open WHERE id=p_class_id AND teacher_id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Gela ez dago baimenduta' USING ERRCODE='42501'; END IF;
 RETURN p_open;
END;$fn$;

-- Lock class and membership while a request is evaluated. The team is derived only from auth.uid().
CREATE FUNCTION mission3_internal.require_team(p_room integer)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE tid uuid;
BEGIN
 IF auth.uid() IS NULL OR p_room IS NULL OR p_room NOT BETWEEN 1 AND 6 OR NOT mission3_internal.is_ready() THEN
   RAISE EXCEPTION 'Misioa ez dago eskuragarri' USING ERRCODE='42501';
 END IF;
 SELECT t.id INTO tid FROM public.profiles p JOIN public.teams t ON t.id=p.team_id
 JOIN public.classes c ON c.id=t.class_id
 WHERE p.id=auth.uid() AND p.role='student' AND c.access_open AND c.mission3_open
 FOR SHARE OF p,t,c;
 IF tid IS NULL OR NOT EXISTS(SELECT 1 FROM public.mission_completions WHERE team_id=tid AND mission_id=2)
    OR NOT EXISTS(SELECT 1 FROM public.mission2_exercise_completions WHERE team_id=tid AND exercise=5) THEN
   RAISE EXCEPTION 'Misioa ez dago eskuragarri' USING ERRCODE='42501';
 END IF;
 PERFORM pg_advisory_xact_lock(hashtext(tid::text),33003);
 IF (SELECT count(*) FROM mission3_internal.completions WHERE team_id=tid AND room<p_room)<>p_room-1 THEN
   RAISE EXCEPTION 'Aurreko ariketak amaitu behar dira' USING ERRCODE='42501';
 END IF;
 RETURN tid;
END;$fn$;

CREATE FUNCTION mission3_internal.receipt(p_team uuid,p_room integer)
RETURNS jsonb LANGUAGE plpgsql STABLE SET search_path='' AS $fn$
DECLARE stamp timestamptz; prev_ids jsonb; prev_dates jsonb; team_name text;
BEGIN
 SELECT completed_at INTO stamp FROM mission3_internal.completions WHERE team_id=p_team AND room=p_room;
 IF stamp IS NULL THEN RETURN NULL; END IF;
 IF p_room<>6 THEN RETURN jsonb_build_object('scope','room','room',p_room,'completedAt',stamp); END IF;
 SELECT completed_at INTO stamp FROM public.mission_completions WHERE team_id=p_team AND mission_id=3;
 IF stamp IS NULL THEN RAISE EXCEPTION 'Inconsistent mission completion'; END IF;
 SELECT coalesce(jsonb_agg(mission_id ORDER BY mission_id),'[]'::jsonb),
        coalesce(jsonb_object_agg(mission_id::text,completed_at),'{}'::jsonb)
 INTO prev_ids,prev_dates FROM public.mission_completions WHERE team_id=p_team AND mission_id IN (1,2);
 SELECT t.name INTO team_name FROM public.teams t WHERE t.id=p_team;
 RETURN jsonb_build_object('scope','mission','rooms',jsonb_build_array(1,2,3,4,5,6),'completedAt',stamp,'teamName',team_name,
 'previousMissionIds',prev_ids,'previousCompletedAt',prev_dates);
END;$fn$;

-- One serialized RPC contract for load/save/verify. No exposed table writes or keys.
CREATE FUNCTION mission3_internal.room_op(p_room integer,p_action text,p_revision bigint,p_draft jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE tid uuid; cat mission3_internal.catalog%ROWTYPE; d mission3_internal.drafts%ROWTYPE; normalized jsonb; rec jsonb; seals jsonb;
BEGIN
 IF p_action IS NULL OR p_action NOT IN ('load','save','verify') THEN RAISE EXCEPTION 'Ekintza baliogabea' USING ERRCODE='22023'; END IF;
 tid:=mission3_internal.require_team(p_room);
 SELECT * INTO STRICT cat FROM mission3_internal.catalog WHERE room=p_room;
 INSERT INTO mission3_internal.drafts(team_id,room) VALUES(tid,p_room) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT d FROM mission3_internal.drafts WHERE team_id=tid AND room=p_room FOR UPDATE;
 rec:=mission3_internal.receipt(tid,p_room);
 seals:=mission3_internal.valid_seals(tid,p_room,d.draft,cat.stages,cat.version);
 IF rec IS NOT NULL THEN RETURN jsonb_build_object('status','approved','revision',d.revision,'draft',d.draft,'receipt',rec,'stages',seals); END IF;
 IF p_action='load' THEN RETURN jsonb_build_object('status','loaded','revision',d.revision,'draft',d.draft,'stages',seals); END IF;
 IF p_revision IS DISTINCT FROM d.revision THEN RETURN jsonb_build_object('status','conflict','revision',d.revision,'draft',d.draft,'stages',seals); END IF;
 normalized:=mission3_internal.normalize(cat.fields,p_draft,p_action='verify');
 IF p_action='save' THEN
   IF normalized<>d.draft THEN
     UPDATE mission3_internal.drafts SET draft=normalized,revision=revision+1,updated_at=now()
     WHERE team_id=tid AND room=p_room RETURNING * INTO d;
     seals:=mission3_internal.valid_seals(tid,p_room,d.draft,cat.stages,cat.version);
     DELETE FROM mission3_internal.stage_seals x WHERE x.team_id=tid AND x.room=p_room AND NOT (seals ? x.stage_id);
   END IF;
   RETURN jsonb_build_object('status','saved','revision',d.revision,'draft',d.draft,'stages',seals);
 END IF;
 IF normalized<>d.draft THEN RETURN jsonb_build_object('status','conflict','revision',d.revision,'draft',d.draft,'stages',seals); END IF;
 IF p_room<6 AND jsonb_array_length(seals)<>jsonb_array_length(cat.stages) THEN
   RETURN jsonb_build_object('status','rejected');
 END IF;
 IF normalized<>cat.expected AND NOT (cat.alternatives @> jsonb_build_array(normalized)) THEN RETURN jsonb_build_object('status','rejected'); END IF;
 INSERT INTO mission3_internal.completions(team_id,room,completed_by,catalog_version)
 VALUES(tid,p_room,auth.uid(),cat.version) ON CONFLICT DO NOTHING;
 IF p_room=6 THEN
   INSERT INTO public.mission_completions(team_id,mission_id,completed_by,attempt_count)
   VALUES(tid,3,auth.uid(),1) ON CONFLICT DO NOTHING;
 END IF;
 RETURN jsonb_build_object('status','approved','revision',d.revision,'draft',d.draft,'receipt',mission3_internal.receipt(tid,p_room),'stages',seals);
END;$fn$;

-- Pedagogical checks for rooms 1–5. No key or per-field correctness is returned.
-- Room 6 deliberately has only the global room verify, never individual case checks.
CREATE FUNCTION mission3_internal.stage_op(p_room integer,p_stage text,p_revision bigint)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE tid uuid; cat mission3_internal.catalog%ROWTYPE; d mission3_internal.drafts%ROWTYPE;
 st jsonb; seals jsonb; answers jsonb; expected_subset jsonb;
BEGIN
 IF p_room IS NULL OR p_room NOT BETWEEN 1 AND 5 OR p_stage IS NULL THEN
   RAISE EXCEPTION 'Etapa baliogabea' USING ERRCODE='22023';
 END IF;
 tid:=mission3_internal.require_team(p_room);
 SELECT * INTO STRICT cat FROM mission3_internal.catalog WHERE room=p_room;
 SELECT value INTO st FROM jsonb_array_elements(cat.stages) WHERE value->>'id'=p_stage;
 IF st IS NULL THEN RAISE EXCEPTION 'Etapa baliogabea' USING ERRCODE='22023'; END IF;
 INSERT INTO mission3_internal.drafts(team_id,room) VALUES(tid,p_room) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT d FROM mission3_internal.drafts WHERE team_id=tid AND room=p_room FOR UPDATE;
 seals:=mission3_internal.valid_seals(tid,p_room,d.draft,cat.stages,cat.version);
 IF p_revision IS DISTINCT FROM d.revision THEN
   RETURN jsonb_build_object('status','conflict','revision',d.revision,'draft',d.draft,'stages',seals);
 END IF;
 IF seals ? p_stage THEN RETURN jsonb_build_object('status','stage-approved','revision',d.revision,'draft',d.draft,'stages',seals); END IF;
 IF EXISTS(SELECT 1 FROM mission3_internal.completions WHERE team_id=tid AND room=p_room) THEN
   RAISE EXCEPTION 'Ariketa osatuta' USING ERRCODE='42501';
 END IF;
 IF NOT seals @> (st->'requires') THEN RAISE EXCEPTION 'Aurreko etapa amaitu behar da' USING ERRCODE='42501'; END IF;
 answers:=mission3_internal.subset(d.draft,st->'fields');
 expected_subset:=mission3_internal.subset(cat.expected,st->'fields');
 IF answers IS DISTINCT FROM expected_subset AND NOT EXISTS(
   SELECT 1 FROM jsonb_array_elements(cat.alternatives) alt(value)
   WHERE mission3_internal.subset(alt.value,st->'fields')=answers
 ) THEN RETURN jsonb_build_object('status','stage-rejected'); END IF;
 INSERT INTO mission3_internal.stage_seals(team_id,room,stage_id,answers,catalog_version)
 VALUES(tid,p_room,p_stage,answers,cat.version)
 ON CONFLICT(team_id,room,stage_id) DO UPDATE SET answers=excluded.answers,catalog_version=excluded.catalog_version;
 seals:=mission3_internal.valid_seals(tid,p_room,d.draft,cat.stages,cat.version);
 RETURN jsonb_build_object('status','stage-approved','revision',d.revision,'draft',d.draft,'stages',seals);
END;$fn$;

CREATE FUNCTION mission3_internal.teacher_status()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
DECLARE rows jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='teacher') THEN
   RAISE EXCEPTION 'Irakaslearentzat soilik' USING ERRCODE='42501';
 END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'open',mission3_open) ORDER BY id),'[]'::jsonb)
 INTO rows FROM public.classes WHERE teacher_id=auth.uid();
 RETURN jsonb_build_object('ready',mission3_internal.is_ready(),'classes',rows);
END;$fn$;

-- Class-scoped progress only; no other team's answers or individual activity.
CREATE FUNCTION mission3_internal.progress()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
DECLARE r text; tid uuid; cid uuid; result jsonb;
BEGIN
 SELECT p.role,p.team_id INTO r,tid FROM public.profiles p WHERE p.id=auth.uid();
 IF auth.uid() IS NULL OR r IS NULL OR r NOT IN ('student','teacher') THEN RAISE EXCEPTION 'Baimenik ez' USING ERRCODE='42501'; END IF;
 IF r='student' THEN
   SELECT t.class_id INTO cid FROM public.teams t JOIN public.classes c ON c.id=t.class_id WHERE t.id=tid AND c.access_open;
   IF cid IS NULL THEN RAISE EXCEPTION 'Baimenik ez' USING ERRCODE='42501'; END IF;
 END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('teamId',t.id,'rooms',coalesce(x.rooms,'[]'::jsonb)) ORDER BY t.id),'[]'::jsonb)
 INTO result FROM public.teams t JOIN public.classes c ON c.id=t.class_id
 LEFT JOIN LATERAL (SELECT jsonb_agg(room ORDER BY room) AS rooms FROM mission3_internal.completions WHERE team_id=t.id) x ON true
 WHERE (r='student' AND t.class_id=cid) OR (r='teacher' AND c.teacher_id=auth.uid());
 RETURN result;
END;$fn$;

-- The old generic quiz must not award M3 or M4. Abort on unexpected live definition.
DO $guard$
DECLARE definition text; marker text;
BEGIN
 definition:=pg_get_functiondef('public.submit_mission(integer,jsonb)'::regprocedure);
 -- The live routine uses lower case while the repository snapshot uses upper case.
 marker:=substring(definition from '(?i)IF[[:space:]]+p_mission_id[[:space:]]+IN[[:space:]]*[(][[:space:]]*1[[:space:]]*,[[:space:]]*2[[:space:]]*[)][[:space:]]+THEN');
 IF marker IS NULL THEN RAISE EXCEPTION 'Review current legacy submit_mission before applying'; END IF;
 EXECUTE replace(definition,marker,'IF p_mission_id IN (3,4) THEN RAISE EXCEPTION ''Misioa ez dago eskuragarri'' USING ERRCODE=''42501''; END IF; '||marker);
END;$guard$;

-- Defense in depth: any legacy write path attempting a new M3/M4 completion is rejected.
CREATE FUNCTION mission3_internal.guard_completion()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF NEW.mission_id=4 THEN RAISE EXCEPTION '4. misioa blokeatuta' USING ERRCODE='42501'; END IF;
 IF NEW.mission_id=3 AND (TG_OP='INSERT' OR OLD.mission_id IS DISTINCT FROM NEW.mission_id OR OLD.team_id IS DISTINCT FROM NEW.team_id) THEN
   IF (SELECT count(*) FROM mission3_internal.completions WHERE team_id=NEW.team_id)<>6 THEN
     RAISE EXCEPTION 'Sei ariketak amaitu behar dira' USING ERRCODE='42501';
   END IF;
 END IF;
 RETURN NEW;
END;$fn$;
CREATE TRIGGER mission3_completion_guard BEFORE INSERT OR UPDATE OF mission_id,team_id ON public.mission_completions
FOR EACH ROW EXECUTE FUNCTION mission3_internal.guard_completion();

-- No execution on privileged helpers; only authenticated wrappers have access.
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA mission3_internal FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION mission3_internal.teacher_set_access(uuid,boolean),mission3_internal.room_op(integer,text,bigint,jsonb),mission3_internal.progress(),mission3_internal.stage_op(integer,text,bigint),mission3_internal.teacher_status() TO authenticated;
CREATE FUNCTION public.teacher_set_mission3_access(p_class_id uuid,p_open boolean)
RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT mission3_internal.teacher_set_access(p_class_id,p_open); $fn$;
CREATE FUNCTION public.mission3_room(p_room integer,p_action text,p_revision bigint DEFAULT NULL,p_draft jsonb DEFAULT NULL)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT mission3_internal.room_op(p_room,p_action,p_revision,p_draft); $fn$;
CREATE FUNCTION public.mission3_stage(p_room integer,p_stage text,p_revision bigint)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT mission3_internal.stage_op(p_room,p_stage,p_revision); $fn$;
CREATE FUNCTION public.mission3_teacher_status()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT mission3_internal.teacher_status(); $fn$;
CREATE FUNCTION public.mission3_progress()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT mission3_internal.progress(); $fn$;
REVOKE ALL ON FUNCTION public.teacher_set_mission3_access(uuid,boolean),public.mission3_room(integer,text,bigint,jsonb),public.mission3_stage(integer,text,bigint),public.mission3_teacher_status(),public.mission3_progress() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.teacher_set_mission3_access(uuid,boolean),public.mission3_room(integer,text,bigint,jsonb),public.mission3_stage(integer,text,bigint),public.mission3_teacher_status(),public.mission3_progress() TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
 OR sid=ANY(prior)
      OR jsonb_typeof(item->'fields') IS DISTINCT FROM 'array'
      OR jsonb_typeof(item->'requires') IS DISTINCT FROM 'array'
      OR jsonb_array_length(item->'fields')<1 THEN RETURN false; END IF;
   FOR key_id IN SELECT value FROM jsonb_array_elements_text(item->'requires') LOOP
     IF NOT key_id=ANY(prior) THEN RETURN false; END IF;
   END LOOP;
   FOR key_id IN SELECT value FROM jsonb_array_elements_text(item->'fields') LOOP
     IF NOT (p_fields ? key_id) OR key_id=ANY(used) THEN RETURN false; END IF;
     used:=array_append(used,key_id);
   END LOOP;
   prior:=array_append(prior,sid);
 END LOOP;
 RETURN cardinality(used)=(SELECT count(*) FROM jsonb_object_keys(p_fields));
END;$fn$;

CREATE FUNCTION mission3_internal.subset(p_draft jsonb,p_keys jsonb)
RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path='' AS $fn$
 SELECT coalesce(jsonb_object_agg(e.key,e.value),'{}'::jsonb)
 FROM jsonb_each(p_draft) e WHERE p_keys ? e.key;
$fn$;

-- Return only stage IDs valid for the current answers, catalog version and dependency chain.
CREATE FUNCTION mission3_internal.valid_seals(p_team uuid,p_room integer,p_draft jsonb,p_stages jsonb,p_version text)
RETURNS jsonb LANGUAGE plpgsql STABLE SET search_path='' AS $fn$
DECLARE st jsonb; sid text; approved jsonb:='[]'::jsonb;
BEGIN
 FOR st IN SELECT value FROM jsonb_array_elements(p_stages) LOOP
   sid:=st->>'id';
   IF approved @> (st->'requires') AND EXISTS(
     SELECT 1 FROM mission3_internal.stage_seals x WHERE x.team_id=p_team AND x.room=p_room AND x.stage_id=sid
       AND x.catalog_version=p_version AND x.answers=mission3_internal.subset(p_draft,st->'fields')
   ) THEN approved:=approved||jsonb_build_array(sid); END IF;
 END LOOP;
 RETURN approved;
END;$fn$;

-- Refuse release until all six private catalogs are provisioned and canonical.
CREATE FUNCTION mission3_internal.is_ready()
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
DECLARE r record;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM mission3_internal.runtime WHERE singleton AND ready) THEN RETURN false; END IF;
 IF (SELECT count(*) FROM mission3_internal.catalog)<>6 THEN RETURN false; END IF;
 FOR r IN SELECT fields,expected FROM mission3_internal.catalog LOOP
   IF mission3_internal.normalize(r.fields,r.expected,true)<>r.expected THEN RETURN false; END IF;
 END LOOP;
 RETURN true;
EXCEPTION WHEN data_exception THEN RETURN false;
END;$fn$;

CREATE FUNCTION mission3_internal.teacher_set_access(p_class_id uuid,p_open boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF auth.uid() IS NULL OR p_open IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='teacher') THEN
   RAISE EXCEPTION 'Irakaslearentzat soilik' USING ERRCODE='42501';
 END IF;
 IF p_open AND NOT mission3_internal.is_ready() THEN RAISE EXCEPTION 'Misioa prestatzen' USING ERRCODE='42501'; END IF;
 UPDATE public.classes SET mission3_open=p_open WHERE id=p_class_id AND teacher_id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Gela ez dago baimenduta' USING ERRCODE='42501'; END IF;
 RETURN p_open;
END;$fn$;

-- Lock class and membership while a request is evaluated. The team is derived only from auth.uid().
CREATE FUNCTION mission3_internal.require_team(p_room integer)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE tid uuid;
BEGIN
 IF auth.uid() IS NULL OR p_room IS NULL OR p_room NOT BETWEEN 1 AND 6 OR NOT mission3_internal.is_ready() THEN
   RAISE EXCEPTION 'Misioa ez dago eskuragarri' USING ERRCODE='42501';
 END IF;
 SELECT t.id INTO tid FROM public.profiles p JOIN public.teams t ON t.id=p.team_id
 JOIN public.classes c ON c.id=t.class_id
 WHERE p.id=auth.uid() AND p.role='student' AND c.access_open AND c.mission3_open
 FOR SHARE OF p,t,c;
 IF tid IS NULL OR NOT EXISTS(SELECT 1 FROM public.mission_completions WHERE team_id=tid AND mission_id=2)
    OR NOT EXISTS(SELECT 1 FROM public.mission2_exercise_completions WHERE team_id=tid AND exercise=5) THEN
   RAISE EXCEPTION 'Misioa ez dago eskuragarri' USING ERRCODE='42501';
 END IF;
 PERFORM pg_advisory_xact_lock(hashtext(tid::text),33003);
 IF (SELECT count(*) FROM mission3_internal.completions WHERE team_id=tid AND room<p_room)<>p_room-1 THEN
   RAISE EXCEPTION 'Aurreko ariketak amaitu behar dira' USING ERRCODE='42501';
 END IF;
 RETURN tid;
END;$fn$;

CREATE FUNCTION mission3_internal.receipt(p_team uuid,p_room integer)
RETURNS jsonb LANGUAGE plpgsql STABLE SET search_path='' AS $fn$
DECLARE stamp timestamptz; prev_ids jsonb; prev_dates jsonb; team_name text;
BEGIN
 SELECT completed_at INTO stamp FROM mission3_internal.completions WHERE team_id=p_team AND room=p_room;
 IF stamp IS NULL THEN RETURN NULL; END IF;
 IF p_room<>6 THEN RETURN jsonb_build_object('scope','room','room',p_room,'completedAt',stamp); END IF;
 SELECT completed_at INTO stamp FROM public.mission_completions WHERE team_id=p_team AND mission_id=3;
 IF stamp IS NULL THEN RAISE EXCEPTION 'Inconsistent mission completion'; END IF;
 SELECT coalesce(jsonb_agg(mission_id ORDER BY mission_id),'[]'::jsonb),
        coalesce(jsonb_object_agg(mission_id::text,completed_at),'{}'::jsonb)
 INTO prev_ids,prev_dates FROM public.mission_completions WHERE team_id=p_team AND mission_id IN (1,2);
 SELECT t.name INTO team_name FROM public.teams t WHERE t.id=p_team;
 RETURN jsonb_build_object('scope','mission','rooms',jsonb_build_array(1,2,3,4,5,6),'completedAt',stamp,'teamName',team_name,
 'previousMissionIds',prev_ids,'previousCompletedAt',prev_dates);
END;$fn$;

-- One serialized RPC contract for load/save/verify. No exposed table writes or keys.
CREATE FUNCTION mission3_internal.room_op(p_room integer,p_action text,p_revision bigint,p_draft jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE tid uuid; cat mission3_internal.catalog%ROWTYPE; d mission3_internal.drafts%ROWTYPE; normalized jsonb; rec jsonb;
BEGIN
 IF p_action IS NULL OR p_action NOT IN ('load','save','verify') THEN RAISE EXCEPTION 'Ekintza baliogabea' USING ERRCODE='22023'; END IF;
 tid:=mission3_internal.require_team(p_room);
 SELECT * INTO STRICT cat FROM mission3_internal.catalog WHERE room=p_room;
 INSERT INTO mission3_internal.drafts(team_id,room) VALUES(tid,p_room) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT d FROM mission3_internal.drafts WHERE team_id=tid AND room=p_room FOR UPDATE;
 rec:=mission3_internal.receipt(tid,p_room);
 IF rec IS NOT NULL THEN RETURN jsonb_build_object('status','approved','revision',d.revision,'draft',d.draft,'receipt',rec); END IF;
 IF p_action='load' THEN RETURN jsonb_build_object('status','loaded','revision',d.revision,'draft',d.draft); END IF;
 IF p_revision IS DISTINCT FROM d.revision THEN RETURN jsonb_build_object('status','conflict','revision',d.revision,'draft',d.draft,'stages',seals); END IF;
 normalized:=mission3_internal.normalize(cat.fields,p_draft,p_action='verify');
 IF p_action='save' THEN
   IF normalized<>d.draft THEN
     UPDATE mission3_internal.drafts SET draft=normalized,revision=revision+1,updated_at=now()
     WHERE team_id=tid AND room=p_room RETURNING * INTO d;
   END IF;
   RETURN jsonb_build_object('status','saved','revision',d.revision,'draft',d.draft);
 END IF;
 IF normalized<>d.draft THEN RETURN jsonb_build_object('status','conflict','revision',d.revision,'draft',d.draft,'stages',seals); END IF;
 IF normalized<>cat.expected THEN RETURN jsonb_build_object('status','rejected'); END IF;
 INSERT INTO mission3_internal.completions(team_id,room,completed_by,catalog_version)
 VALUES(tid,p_room,auth.uid(),cat.version) ON CONFLICT DO NOTHING;
 IF p_room=6 THEN
   INSERT INTO public.mission_completions(team_id,mission_id,completed_by,attempt_count)
   VALUES(tid,3,auth.uid(),1) ON CONFLICT DO NOTHING;
 END IF;
 RETURN jsonb_build_object('status','approved','revision',d.revision,'draft',d.draft,'receipt',mission3_internal.receipt(tid,p_room));
END;$fn$;

-- Class-scoped progress only; no other team's answers or individual activity.
CREATE FUNCTION mission3_internal.progress()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
DECLARE r text; tid uuid; cid uuid; result jsonb;
BEGIN
 SELECT p.role,p.team_id INTO r,tid FROM public.profiles p WHERE p.id=auth.uid();
 IF auth.uid() IS NULL OR r IS NULL OR r NOT IN ('student','teacher') THEN RAISE EXCEPTION 'Baimenik ez' USING ERRCODE='42501'; END IF;
 IF r='student' THEN
   SELECT t.class_id INTO cid FROM public.teams t JOIN public.classes c ON c.id=t.class_id WHERE t.id=tid AND c.access_open;
   IF cid IS NULL THEN RAISE EXCEPTION 'Baimenik ez' USING ERRCODE='42501'; END IF;
 END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('teamId',t.id,'rooms',coalesce(x.rooms,'[]'::jsonb)) ORDER BY t.id),'[]'::jsonb)
 INTO result FROM public.teams t JOIN public.classes c ON c.id=t.class_id
 LEFT JOIN LATERAL (SELECT jsonb_agg(room ORDER BY room) AS rooms FROM mission3_internal.completions WHERE team_id=t.id) x ON true
 WHERE (r='student' AND t.class_id=cid) OR (r='teacher' AND c.teacher_id=auth.uid());
 RETURN result;
END;$fn$;

-- The old generic quiz must not award M3 or M4. Abort on unexpected live definition.
DO $guard$
DECLARE definition text; marker text;
BEGIN
 definition:=pg_get_functiondef('public.submit_mission(integer,jsonb)'::regprocedure);
 -- The live routine uses lower case while the repository snapshot uses upper case.
 marker:=substring(definition from '(?i)IF[[:space:]]+p_mission_id[[:space:]]+IN[[:space:]]*[(][[:space:]]*1[[:space:]]*,[[:space:]]*2[[:space:]]*[)][[:space:]]+THEN');
 IF marker IS NULL THEN RAISE EXCEPTION 'Review current legacy submit_mission before applying'; END IF;
 EXECUTE replace(definition,marker,'IF p_mission_id IN (3,4) THEN RAISE EXCEPTION ''Misioa ez dago eskuragarri'' USING ERRCODE=''42501''; END IF; '||marker);
END;$guard$;

-- Defense in depth: any legacy write path attempting a new M3/M4 completion is rejected.
CREATE FUNCTION mission3_internal.guard_completion()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF NEW.mission_id=4 THEN RAISE EXCEPTION '4. misioa blokeatuta' USING ERRCODE='42501'; END IF;
 IF NEW.mission_id=3 AND (TG_OP='INSERT' OR OLD.mission_id IS DISTINCT FROM NEW.mission_id OR OLD.team_id IS DISTINCT FROM NEW.team_id) THEN
   IF (SELECT count(*) FROM mission3_internal.completions WHERE team_id=NEW.team_id)<>6 THEN
     RAISE EXCEPTION 'Sei ariketak amaitu behar dira' USING ERRCODE='42501';
   END IF;
 END IF;
 RETURN NEW;
END;$fn$;
CREATE TRIGGER mission3_completion_guard BEFORE INSERT OR UPDATE OF mission_id,team_id ON public.mission_completions
FOR EACH ROW EXECUTE FUNCTION mission3_internal.guard_completion();

-- No execution on privileged helpers; only authenticated wrappers have access.
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA mission3_internal FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION mission3_internal.teacher_set_access(uuid,boolean),mission3_internal.room_op(integer,text,bigint,jsonb),mission3_internal.progress() TO authenticated;
CREATE FUNCTION public.teacher_set_mission3_access(p_class_id uuid,p_open boolean)
RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT mission3_internal.teacher_set_access(p_class_id,p_open); $fn$;
CREATE FUNCTION public.mission3_room(p_room integer,p_action text,p_revision bigint DEFAULT NULL,p_draft jsonb DEFAULT NULL)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$ SELECT mission3_internal.room_op(p_room,p_action,p_revision,p_draft); $fn$;
CREATE FUNCTION public.mission3_progress()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $fn$ SELECT mission3_internal.progress(); $fn$;
REVOKE ALL ON FUNCTION public.teacher_set_mission3_access(uuid,boolean),public.mission3_room(integer,text,bigint,jsonb),public.mission3_stage(integer,text,bigint),public.mission3_teacher_status(),public.mission3_progress() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.teacher_set_mission3_access(uuid,boolean),public.mission3_room(integer,text,bigint,jsonb),public.mission3_stage(integer,text,bigint),public.mission3_teacher_status(),public.mission3_progress() TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
