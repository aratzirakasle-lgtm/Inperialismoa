-- PROPOSAL 4.2 · Lehen Mundu Gerra, mission 2. NOT APPLIED.
-- Review and test in an isolated database before creating a deployment migration.
-- Three storage modules correspond to 2.1, 2.2 and the notebook (2.3–2.6).
-- Drafts are not official exercise completions. No free text or solution key.
BEGIN;

CREATE TABLE IF NOT EXISTS public.ww1_mission2_team_drafts (
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  section smallint NOT NULL CHECK (section BETWEEN 1 AND 3),
  format_version integer NOT NULL CHECK (format_version = 1),
  state jsonb NOT NULL CHECK (jsonb_typeof(state) = 'object' AND pg_catalog.octet_length(state::text) <= 16000),
  revision bigint NOT NULL CHECK (revision > 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  PRIMARY KEY (team_id, section)
);

ALTER TABLE public.ww1_mission2_team_drafts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ww1_mission2_team_drafts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.ww1_mission2_team_drafts TO authenticated;
DROP POLICY IF EXISTS ww1_m2_draft_read ON public.ww1_mission2_team_drafts;
CREATE POLICY ww1_m2_draft_read ON public.ww1_mission2_team_drafts FOR SELECT TO authenticated
  USING (team_id = (SELECT public.my_team()) OR public.teacher_owns_team(team_id));

-- The existing ww1_private schema is not exposed through the Data API.
-- Validate the complete JSON shape and finite choice domains; no arbitrary strings/keys.
CREATE OR REPLACE FUNCTION ww1_private.m2_draft_matches(p_value jsonb, p_rule jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $fn$
DECLARE
  v_key text;
  v_rule jsonb;
  v_size integer;
  i integer;
BEGIN
  IF p_value IS NULL OR p_rule IS NULL THEN RETURN false; END IF;
  IF p_rule ? 'enum' THEN
    RETURN (p_rule->'enum') @> pg_catalog.jsonb_build_array(p_value);
  ELSIF p_rule ? 'tuple' THEN
    IF pg_catalog.jsonb_typeof(p_value) IS DISTINCT FROM 'array' THEN RETURN false; END IF;
    v_size := pg_catalog.jsonb_array_length(p_rule->'tuple');
    IF pg_catalog.jsonb_array_length(p_value) <> v_size THEN RETURN false; END IF;
    FOR i IN 0..v_size-1 LOOP
      IF ww1_private.m2_draft_matches(p_value->i,(p_rule->'tuple')->i) IS NOT TRUE THEN RETURN false; END IF;
    END LOOP;
    RETURN true;
  ELSIF p_rule ? 'fields' THEN
    IF pg_catalog.jsonb_typeof(p_value) IS DISTINCT FROM 'object' THEN RETURN false; END IF;
    FOR v_key,v_rule IN SELECT key,value FROM pg_catalog.jsonb_each(p_rule->'fields') LOOP
      IF ww1_private.m2_draft_matches(p_value->v_key,v_rule) IS NOT TRUE THEN RETURN false; END IF;
    END LOOP;
    FOR v_key IN SELECT pg_catalog.jsonb_object_keys(p_value) LOOP
      IF (p_rule->'fields') ? v_key THEN CONTINUE; END IF;
      IF ww1_private.m2_draft_matches(p_value->v_key,(p_rule->'optional')->v_key) IS NOT TRUE THEN RETURN false; END IF;
    END LOOP;
    RETURN true;
  END IF;
  RETURN false;
END;
$fn$;

CREATE OR REPLACE FUNCTION ww1_private.m2_draft_valid(p_section integer, p_state jsonb)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = '' AS $fn$
  SELECT ww1_private.m2_draft_matches(p_state, ($rules${"1":{"fields":{"step":{"enum":[0,1,2,3]},"a":{"tuple":[{"tuple":[{"enum":[null,"bel","fra","rus","east-first","both"]},{"enum":[null,"bel","fra","rus","east-first","both"]},{"enum":[null,"bel","fra","rus","east-first","both"]}]},{"tuple":[{"enum":[null,"delay","marne","stop","bel-res"]},{"enum":[null,"delay","marne","stop","bel-res"]},{"enum":[null,"delay","marne","stop","bel-res"]},{"enum":[null,"delay","marne","stop","bel-res"]}]},{"tuple":[{"enum":[null,"taxi","troops","map","report"]},{"enum":[null,"taxi","troops","map","report"]},{"enum":[null,"taxi","troops","map","report"]},{"enum":[null,"taxi","troops","map","report"]}]},{"tuple":[{"enum":[null,"1914","belg","tax","rus","mar","40"]},{"enum":[null,"1914","belg","tax","rus","mar","40"]},{"enum":[null,"1914","belg","tax","rus","mar","40"]},{"enum":[null,"1914","belg","tax","rus","mar","40"]}]}]},"passed":{"tuple":[{"enum":[false,true]},{"enum":[false,true]},{"enum":[false,true]},{"enum":[false,true]}]},"causalPassed":{"enum":[false,true]},"review":{"tuple":[{"tuple":[{"enum":[null,0,1,2]},{"enum":[null,"A","B","C","D"]}]},{"tuple":[{"enum":[null,0,1,2]},{"enum":[null,"A","B","C","D"]}]},{"tuple":[{"enum":[null,0,1,2]},{"enum":[null,"A","B","C","D"]}]}]}},"optional":{}},"2":{"fields":{"page":{"enum":[0,1,2,3,4,5]},"map":{"tuple":[{"enum":[null,"west","east","tannenberg","masurian"]},{"enum":[null,"west","east","tannenberg","masurian"]},{"enum":[null,"west","east","tannenberg","masurian"]},{"enum":[null,"west","east","tannenberg","masurian"]}]},"order":{"tuple":[{"enum":["fr","ru","de","loss"]},{"enum":["fr","ru","de","loss"]},{"enum":["fr","ru","de","loss"]},{"enum":["fr","ru","de","loss"]}]},"links":{"fields":{},"optional":{"fr":{"enum":["","fr","ru","de","loss"]},"ru":{"enum":["","fr","ru","de","loss"]},"de":{"enum":["","fr","ru","de","loss"]},"loss":{"enum":["","fr","ru","de","loss"]}}},"report":{"enum":[null,0,1,2]},"passed":{"tuple":[{"enum":[false,true]},{"enum":[false,true]},{"enum":[false,true]}]}},"optional":{}},"3":{"fields":{"done":{"enum":[0,1,2,3,4,5,6,7,8,9,10,11,12]},"answers":{"tuple":[{"tuple":[{"enum":[null,0,1,2,3]},{"enum":[null,0,1,2,3]},{"enum":[null,0,1,2,3]},{"enum":[null,0,1,2,3]}]},{"tuple":[{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]}]},{"tuple":[{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]}]},{"tuple":[{"enum":[null,0,1,2,3,4]},{"enum":[null,0,1,2,3,4]},{"enum":[null,0,1,2,3,4]},{"enum":[null,0,1,2,3,4]},{"enum":[null,0,1,2,3,4]}]},{"tuple":[{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]}]},{"tuple":[{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]}]},{"tuple":[{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]}]},{"tuple":[{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]}]},{"tuple":[{"enum":[null,0,1,2,3]},{"enum":[null,0,1,2,3]},{"enum":[null,0,1,2,3]}]},{"tuple":[{"enum":[null,0,1,2]},{"enum":[null,0,1,2]},{"enum":[null,0,1,2]},{"enum":[null,0,1]},{"enum":[null,0,1]}]},{"tuple":[{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]}]},{"tuple":[{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]},{"enum":[null,0,1]}]}]}},"optional":{}}}$rules$::jsonb)->(p_section::text));
$fn$;
REVOKE ALL ON FUNCTION ww1_private.m2_draft_matches(jsonb,jsonb) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION ww1_private.m2_draft_valid(integer,jsonb) FROM PUBLIC,anon,authenticated;

-- Expected revision (compare-and-swap): serialize writers, return conflict instead of
-- silently replacing a teammate's draft. Team is resolved server-side, never trusted.
CREATE OR REPLACE FUNCTION public.ww1_m2_save_draft(
  p_team_id uuid,p_section integer,p_format_version integer,p_state jsonb,p_expected_revision bigint
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_team uuid := (SELECT public.my_team());
  v_row public.ww1_mission2_team_drafts%ROWTYPE;
BEGIN
  IF v_uid IS NULL OR v_team IS NULL OR p_team_id IS DISTINCT FROM v_team
     OR public.class_access_status() IS NOT TRUE
     OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id=v_uid AND team_id=v_team AND role='student')
  THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;

  IF p_section IS NULL OR p_section NOT BETWEEN 1 AND 3
     OR p_format_version IS DISTINCT FROM 1 OR p_expected_revision IS NULL OR p_expected_revision < 0
     OR p_state IS NULL OR pg_catalog.octet_length(p_state::text) > 16000
     OR ww1_private.m2_draft_valid(p_section,p_state) IS NOT TRUE
  THEN RAISE EXCEPTION 'Invalid draft' USING ERRCODE='22023'; END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_team::text),73102);
  IF EXISTS (SELECT 1 FROM public.ww1_mission_completions WHERE team_id=v_team AND mission_id=2) THEN
    RETURN pg_catalog.jsonb_build_object('status','completed');
  END IF;

  SELECT * INTO v_row FROM public.ww1_mission2_team_drafts
    WHERE team_id=v_team AND section=p_section FOR UPDATE;
  IF NOT FOUND THEN
    IF p_expected_revision <> 0 THEN
      RETURN pg_catalog.jsonb_build_object('status','conflict','format_version',1,'revision',0,'state',NULL);
    END IF;
    INSERT INTO public.ww1_mission2_team_drafts(team_id,section,format_version,state,revision,updated_by)
      VALUES(v_team,p_section,1,p_state,1,v_uid) RETURNING * INTO v_row;
  ELSE
    IF v_row.revision <> p_expected_revision THEN
      RETURN pg_catalog.jsonb_build_object('status','conflict','format_version',v_row.format_version,
        'revision',v_row.revision,'state',v_row.state);
    END IF;
    UPDATE public.ww1_mission2_team_drafts SET
      state=p_state,revision=revision+1,updated_by=v_uid,updated_at=pg_catalog.now()
      WHERE team_id=v_team AND section=p_section RETURNING * INTO v_row;
  END IF;

  RETURN pg_catalog.jsonb_build_object('status','saved','format_version',v_row.format_version,
    'revision',v_row.revision,'state',v_row.state);
END;
$fn$;
REVOKE ALL ON FUNCTION public.ww1_m2_save_draft(uuid,integer,integer,jsonb,bigint) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.ww1_m2_save_draft(uuid,integer,integer,jsonb,bigint) TO authenticated;
-- The future official grading RPC must take the same team lock before finalizing,
-- and must never treat draft passed/done flags as verified results.
COMMIT;
