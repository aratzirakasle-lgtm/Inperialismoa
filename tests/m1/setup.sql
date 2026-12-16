-- CI only, in a fresh local Supabase stack
create table public.teams(id uuid primary key);
create schema fixture;
create table fixture.members(uid uuid primary key,team uuid references public.teams);
create function public.my_team() returns uuid language sql security definer as $$
 select team from fixture.members where uid=auth.uid()
$$;
create function public.teacher_owns_team(uuid) returns boolean language sql as $$select false$$;
create function public.class_access_status() returns boolean language sql as $$select public.my_team() is not null$$;
\i supabase/ww1_mission_completions.sql
\i supabase/ww1_mission1_validated_completion.sql
\i supabase/ww1_team_progress.sql
notify pgrst,'reload schema';
\i supabase/migrations/202612160001_ww1_m1_qa.sql
