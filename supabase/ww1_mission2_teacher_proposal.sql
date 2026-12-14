-- PROPOSAL 7.5 ONLY. Apply after completion, drafts, grading and formative proposals
-- in an isolated database. Not a deployment migration.
BEGIN;
CREATE TABLE IF NOT EXISTS ww1_private.m2_class_release(
 class_id uuid PRIMARY KEY REFERENCES public.classes(id) ON DELETE CASCADE,
 is_open boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ww1_private.m2_teacher_rubric(
 team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
 exercise smallint NOT NULL CHECK(exercise BETWEEN 1 AND 6),
 level text NOT NULL CHECK(level IN ('unobserved','initial','developing','achieved','advanced')),
 revision bigint NOT NULL CHECK(revision>0),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(team_id,exercise)
);
ALTER TABLE ww1_private.m2_class_release ENABLE ROW LEVEL SECURITY;
ALTER TABLE ww1_private.m2_teacher_rubric ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ww1_private.m2_class_release,ww1_private.m2_teacher_rubric FROM PUBLIC,anon,authenticated;

-- Lock the actual class row in shared mode so closing waits for in-flight writes.
-- The teacher's setter acquires the conflicting class row lock first.
CREATE OR REPLACE FUNCTION ww1_private.m2_require_release(p_team_id uuid)
RETURNS void LANGUAGE plpgsql SET search_path='' AS $fn$
DECLARE v_class uuid; v_general boolean; v_open boolean;
BEGIN
 SELECT c.id,c.access_open INTO v_class,v_general
 FROM public.teams t JOIN public.classes c ON c.id=t.class_id
 WHERE t.id=p_team_id FOR SHARE OF t,c;
 SELECT r.is_open INTO v_open FROM ww1_private.m2_class_release r WHERE r.class_id=v_class;
 IF v_general IS DISTINCT FROM true OR v_open IS DISTINCT FROM true
 THEN RAISE EXCEPTION 'Mission closed' USING ERRCODE='42501'; END IF;
END;$fn$;
REVOKE ALL ON FUNCTION ww1_private.m2_require_release(uuid) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION ww1_private.m2_grade_team(p_team_id uuid)
RETURNS uuid LANGUAGE plpgsql VOLATILE SET search_path='' AS $fn$
DECLARE v_uid uuid:=(SELECT auth.uid()); v_team uuid:=(SELECT public.my_team());
BEGIN
 IF v_uid IS NULL OR v_team IS NULL OR p_team_id IS DISTINCT FROM v_team
 OR public.class_access_status() IS NOT TRUE
 OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_uid AND team_id=v_team AND role='student')
 THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 PERFORM ww1_private.m2_require_release(v_team);
 RETURN v_team;
END;$fn$;
REVOKE ALL ON FUNCTION ww1_private.m2_grade_team(uuid) FROM PUBLIC,anon,authenticated;

-- Preserve the existing CAS save function and add exactly one release guard.
DO $guard$
DECLARE d text; anchor text:='PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_team::text),73102);';
BEGIN
 SELECT pg_catalog.pg_get_functiondef('public.ww1_m2_save_draft(uuid,integer,integer,jsonb,bigint)'::regprocedure) INTO d;
 IF position('PERFORM ww1_private.m2_require_release(v_team);' IN d)>0 THEN RETURN; END IF;
 IF (length(d)-length(replace(d,anchor,'')))/length(anchor)<>1 THEN RAISE EXCEPTION 'Unexpected draft guard anchor'; END IF;
 EXECUTE replace(d,anchor,'PERFORM ww1_private.m2_require_release(v_team); '||anchor);
END;$guard$;

CREATE OR REPLACE FUNCTION public.ww1_m2_access_status()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $fn$
 SELECT coalesce((SELECT c.access_open AND coalesce(r.is_open,false)
 FROM public.profiles p JOIN public.teams t ON t.id=p.team_id JOIN public.classes c ON c.id=t.class_id
 LEFT JOIN ww1_private.m2_class_release r ON r.class_id=c.id
 WHERE p.id=(SELECT auth.uid()) AND p.role='student'),false)
$fn$;

CREATE OR REPLACE FUNCTION ww1_private.m2_require_teacher_class(p_class_id uuid)
RETURNS void LANGUAGE plpgsql SET search_path='' AS $fn$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.classes c JOIN public.profiles p ON p.id=c.teacher_id
 WHERE c.id=p_class_id AND p.id=(SELECT auth.uid()) AND p.role='teacher')
 THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
END;$fn$;
REVOKE ALL ON FUNCTION ww1_private.m2_require_teacher_class(uuid) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.ww1_m2_teacher_class_status(p_class_id uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 PERFORM ww1_private.m2_require_teacher_class(p_class_id);
 RETURN coalesce((SELECT is_open FROM ww1_private.m2_class_release WHERE class_id=p_class_id),false);
END;$fn$;
CREATE OR REPLACE FUNCTION public.ww1_m2_teacher_set_access(p_class_id uuid,p_open boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 IF p_open IS NULL THEN RAISE EXCEPTION 'Invalid state' USING ERRCODE='22023'; END IF;
 PERFORM 1 FROM public.classes c JOIN public.profiles p ON p.id=c.teacher_id
 WHERE c.id=p_class_id AND p.id=(SELECT auth.uid()) AND p.role='teacher' FOR UPDATE OF c;
 IF NOT FOUND THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 INSERT INTO ww1_private.m2_class_release(class_id,is_open) VALUES(p_class_id,p_open)
 ON CONFLICT(class_id) DO UPDATE SET is_open=excluded.is_open,updated_at=now();
 RETURN p_open;
END;$fn$;

CREATE OR REPLACE FUNCTION ww1_private.m2_require_teacher_team(p_team_id uuid)
RETURNS void LANGUAGE plpgsql SET search_path='' AS $fn$
BEGIN
 PERFORM 1 FROM public.teams t JOIN public.classes c ON c.id=t.class_id JOIN public.profiles p ON p.id=c.teacher_id
 WHERE t.id=p_team_id AND p.id=(SELECT auth.uid()) AND p.role='teacher' FOR SHARE OF t,c;
 IF NOT FOUND THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
END;$fn$;
REVOKE ALL ON FUNCTION ww1_private.m2_require_teacher_team(uuid) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.ww1_m2_teacher_rubric(p_team_id uuid)
RETURNS TABLE(exercise smallint,level text,revision bigint,updated_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
BEGIN
 PERFORM ww1_private.m2_require_teacher_team(p_team_id);
 RETURN QUERY SELECT r.exercise,r.level,r.revision,r.updated_at FROM ww1_private.m2_teacher_rubric r WHERE r.team_id=p_team_id ORDER BY r.exercise;
END;$fn$;
CREATE OR REPLACE FUNCTION public.ww1_m2_teacher_save_rubric(p_team_id uuid,p_exercise integer,p_level text,p_expected_revision bigint)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE v_row ww1_private.m2_teacher_rubric%ROWTYPE;
BEGIN
 PERFORM ww1_private.m2_require_teacher_team(p_team_id);
 IF p_exercise IS NULL OR p_exercise NOT BETWEEN 1 AND 6 OR p_level IS NULL
 OR p_level NOT IN ('unobserved','initial','developing','achieved','advanced') OR p_expected_revision IS NULL OR p_expected_revision<0
 THEN RAISE EXCEPTION 'Invalid rubric' USING ERRCODE='22023'; END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_team_id::text),73105);
 SELECT * INTO v_row FROM ww1_private.m2_teacher_rubric WHERE team_id=p_team_id AND exercise=p_exercise;
 IF coalesce(v_row.revision,0)<>p_expected_revision THEN
 RETURN jsonb_build_object('status','conflict','level',coalesce(v_row.level,'unobserved'),'revision',coalesce(v_row.revision,0)); END IF;
 INSERT INTO ww1_private.m2_teacher_rubric(team_id,exercise,level,revision) VALUES(p_team_id,p_exercise,p_level,1)
 ON CONFLICT(team_id,exercise) DO UPDATE SET level=excluded.level,revision=ww1_private.m2_teacher_rubric.revision+1,updated_at=now()
 RETURNING * INTO v_row;
 RETURN jsonb_build_object('status','saved','level',v_row.level,'revision',v_row.revision);
END;$fn$;
REVOKE ALL ON FUNCTION public.ww1_m2_access_status(),public.ww1_m2_teacher_class_status(uuid),public.ww1_m2_teacher_set_access(uuid,boolean),public.ww1_m2_teacher_rubric(uuid),public.ww1_m2_teacher_save_rubric(uuid,integer,text,bigint) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.ww1_m2_access_status(),public.ww1_m2_teacher_class_status(uuid),public.ww1_m2_teacher_set_access(uuid,boolean),public.ww1_m2_teacher_rubric(uuid),public.ww1_m2_teacher_save_rubric(uuid,integer,text,bigint) TO authenticated;
COMMIT;
