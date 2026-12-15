-- Disposable empty PostgreSQL only. All fixtures roll back.
begin;
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create function auth.uid() returns uuid language sql as $$select md5('student')::uuid$$;
create table public.teams(id uuid primary key);
insert into public.teams select md5(i::text)::uuid from generate_series(1,30) i;
create function public.my_team() returns uuid language sql as $$select md5(current_setting('test.team'))::uuid$$;
create function public.class_access_status() returns boolean language sql as $$select current_setting('test.open')='yes'$$;
create function public.teacher_owns_team(uuid) returns boolean language sql as $$select false$$;
\i supabase/ww1_mission_completions.sql
\i supabase/migrations/20261215220000_ww1_m4.sql
set local test.open='yes';
set local role authenticated;
do $$
declare
 a jsonb := '[[1,0,1,0,1,2],[3,0,2,1],[0,1,2,1],[3,2,0,1,1,0],[0,0,0,1,2,2,2,2,2,2,2,2,2,3],[1,0,1,1,0,0],[2,4,0,3,1],[0,1,1,0,1,0],[1,1,0,2,2],[0,2,1],[1,0,2],[0,1,1,0,1,0,0,1],[1,0,1,0,1],[1,0,0,1,1,0],[0,1,2,3,3,1],[2,0,1],[2,1,0,0,1,0],[2,0,3,1,0,1,0]]';
 r jsonb;
begin
 for i in 1..30 loop
  perform set_config('test.team',i::text,true);
  assert public.ww1_validate_mission4(a - 17)->>'stamp' is null;
  assert public.ww1_validate_mission4(jsonb_set(a,'{0,0}','9'))->>'ok'='false';
  assert not exists(select from public.ww1_mission_completions);
  r:=public.ww1_validate_mission4(a);
  assert r->>'stamp' is not null;
  assert public.ww1_validate_mission4(a)=r;
  assert (select count(*)=1 from public.ww1_mission_completions);
  assert not exists(select from public.ww1_m4_progress);
 end loop;
 perform set_config('test.open','no',true);
 begin
  perform public.ww1_validate_mission4(a);
  raise exception 'Access should be denied';
 exception when insufficient_privilege then null;
 end;
end;$$;
reset role;
do $$begin assert (select count(*)=30 from public.ww1_mission_completions where mission_id=4);end;$$;
rollback;
