-- Requires ww1_mission_completions.sql and the existing classroom functions.
-- No free text or individual responses are retained.
create table public.ww1_m4_progress (
 team_id uuid primary key references public.teams(id) on delete cascade,
 passed smallint not null check (passed between 0 and 18),
 attempts bigint not null default 1,
 started_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.ww1_m4_progress enable row level security;
revoke all on public.ww1_m4_progress from public, anon, authenticated;
grant select on public.ww1_m4_progress to authenticated;
create policy ww1_m4_teacher on public.ww1_m4_progress for select to authenticated
 using (public.teacher_owns_team(team_id));

create or replace function public.ww1_validate_mission4(p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 expected constant jsonb := '[[1,0,1,0,1,2],[3,0,2,1],[0,1,2,1],[3,2,0,1,1,0],[0,0,0,1,2,2,2,2,2,2,2,2,2,3],[1,0,1,1,0,0],[2,4,0,3,1],[0,1,1,0,1,0],[1,1,0,2,2],[0,2,1],[1,0,2],[0,1,1,0,1,0,0,1],[2,0,1,0,1],[1,0,0,1,1,0],[0,1,2,3,0,1],[2,0,1],[2,1,0,0,1,0],[2,0,3,1,0,1,0]]'::jsonb;
 team uuid := public.my_team();
 n integer;
 stamp timestamptz;
 ok boolean := true;
begin
 if auth.uid() is null or team is null or public.class_access_status() is not true
    or public.teacher_owns_team(team) is true then
  raise exception 'Access denied' using errcode='42501';
 end if;
 if jsonb_typeof(p_answers) is distinct from 'array' or pg_column_size(p_answers)>8192 then
  return jsonb_build_object('ok',false);
 end if;
 n:=jsonb_array_length(p_answers);
 if n not between 1 and 18 then return jsonb_build_object('ok',false); end if;
 for i in 0..(n-1) loop
  if (p_answers->i) is distinct from (expected->i) then ok:=false; end if;
 end loop;
 insert into public.ww1_m4_progress as progress(team_id,passed)
 values(team,case when ok then n else 0 end)
 on conflict(team_id) do update set
 passed=greatest(progress.passed,excluded.passed), attempts=progress.attempts+1, updated_at=now();
 if ok and n=18 then
  insert into public.ww1_mission_completions(team_id,mission_id) values(team,4)
   on conflict(team_id,mission_id) do nothing;
  select completed_at into stamp from public.ww1_mission_completions where team_id=team and mission_id=4;
 end if;
 return jsonb_build_object('ok',ok,'stamp',stamp);
end;$$;
revoke all on function public.ww1_validate_mission4(jsonb) from public, anon, authenticated;
grant execute on function public.ww1_validate_mission4(jsonb) to authenticated;
