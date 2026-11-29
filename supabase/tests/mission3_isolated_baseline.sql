-- ONLY an empty, disposable QA PostgreSQL database, never production.
-- Minimal pre-M3 contract; actual M3 migrations and the real M1/M2 board wrappers
-- are applied by the runner. No live data, secrets or production answer keys.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA auth;
CREATE SCHEMA private;
CREATE SCHEMA classroom_progress_internal;
REVOKE ALL ON SCHEMA private, classroom_progress_internal FROM PUBLIC;
GRANT USAGE ON SCHEMA auth,public,classroom_progress_internal TO authenticated;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
CREATE TABLE public.classes(id uuid PRIMARY KEY,name text NOT NULL,teacher_id uuid NOT NULL,access_open boolean NOT NULL DEFAULT true);
CREATE TABLE public.teams(id uuid PRIMARY KEY,name text NOT NULL,class_id uuid REFERENCES public.classes NOT NULL);
CREATE TABLE public.profiles(id uuid PRIMARY KEY,display_name text NOT NULL,role text NOT NULL,team_id uuid REFERENCES public.teams);
CREATE TABLE public.missions(id integer PRIMARY KEY,active boolean NOT NULL);
INSERT INTO public.missions VALUES(1,true),(2,true),(3,true),(4,false);
CREATE TABLE public.mission2_exercise_completions(team_id uuid REFERENCES public.teams,exercise integer,completed_by uuid REFERENCES public.profiles,completed_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(team_id,exercise));
CREATE TABLE public.mission_completions(team_id uuid REFERENCES public.teams,mission_id integer REFERENCES public.missions,completed_by uuid REFERENCES public.profiles,completed_at timestamptz NOT NULL DEFAULT now(),attempt_count integer DEFAULT 1,PRIMARY KEY(team_id,mission_id));
CREATE TABLE public.mission_badges(team_id uuid REFERENCES public.teams,mission_id integer REFERENCES public.missions,PRIMARY KEY(team_id,mission_id));
CREATE FUNCTION private.fixture_sync_badge() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN INSERT INTO public.mission_badges VALUES(NEW.team_id,NEW.mission_id) ON CONFLICT DO NOTHING; RETURN NEW; END; $$;
CREATE TRIGGER sync_mission_badge AFTER INSERT ON public.mission_completions FOR EACH ROW EXECUTE FUNCTION private.fixture_sync_badge();
CREATE FUNCTION public.my_team() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT team_id FROM public.profiles WHERE id=auth.uid() $$;
CREATE FUNCTION public.teacher_owns_team(team uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT EXISTS(SELECT 1 FROM public.teams t JOIN public.classes c ON c.id=t.class_id JOIN public.profiles p ON p.id=c.teacher_id WHERE t.id=team AND p.id=auth.uid() AND p.role='teacher') $$;
CREATE FUNCTION public.class_access_status() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT coalesce((SELECT CASE WHEN p.role='teacher' THEN true ELSE c.access_open END FROM public.profiles p LEFT JOIN public.teams t ON t.id=p.team_id LEFT JOIN public.classes c ON c.id=t.class_id WHERE p.id=auth.uid()),false) $$;
CREATE FUNCTION public.mission1_class_progress() RETURNS TABLE(team_id uuid,class_id uuid,team_name text,exercise_1 boolean,exercise_2 boolean,exercise_3 boolean,exercise_4 boolean,exercise_5 boolean,mission_completed boolean) LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT t.id,t.class_id,t.name,true,true,true,true,true,true FROM public.teams t WHERE public.teacher_owns_team(t.id) OR t.class_id=(SELECT own.class_id FROM public.teams own WHERE own.id=public.my_team())
$$;
CREATE FUNCTION public.submit_mission(p_mission_id integer,p_answers jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$ BEGIN
 IF p_mission_id in (1,2) THEN RAISE EXCEPTION 'interaktiboetan'; END IF;
 RETURN '{}'::jsonb;
END; $$;
