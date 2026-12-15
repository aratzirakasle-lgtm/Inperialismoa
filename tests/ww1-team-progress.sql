\set ON_ERROR_STOP on
begin;
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create function auth.uid() returns uuid language sql as $$select md5(current_setting('test.user'))::uuid$$;
create table public.teams(id uuid primary key);
insert into public.teams values(md5('a')::uuid),(md5('b')::uuid);
create function public.my_team() returns uuid language sql as $$select case when current_setting('test.user')='student' then md5(current_setting('test.team'))::uuid end$$;
create function public.class_access_status() returns boolean language sql as $$select current_setting('test.open')='yes'$$;
create function public.teacher_owns_team(uuid) returns boolean language sql as $$select current_setting('test.user')='teacher' and $1=md5('a')::uuid$$;
\i supabase/ww1_mission_completions.sql
\i supabase/ww1_mission1_validated_completion.sql
\i supabase/ww1_team_progress.sql
set local test.user='student';
set local test.team='a';
set local test.open='yes';
set local role authenticated;
do $$
declare a jsonb:='[
   {"a":[["bel","fra","rus"],["bel-res","delay","marne","stop"],["taxi","troops","map","report"],["40","belg","mar","tax"]],"review":[[0,"A"],[1,"B"],[2,"C"]]},
   {"map":["west","east","tannenberg","masurian"],"order":["fr","ru","de","loss"],"links":{"fr":"fr","ru":"ru","de":"de","loss":"loss"},"report":1},
   [[2,1,3,0],[1,0,1,0],[0,1,0,1],[3,1,4,2,0],[1,1,0,1],[1,0,1,0],[1,0,1,0,1],[1,0,1,0],[2,1,0],[2,0,1,0,1],[0,0,1,0],[0,0,0,1]]
 ]'::jsonb;
begin
 assert public.ww1_record_team_progress(1,'{"research":{"state":{"chrono":["bateratzea","lurraldeak","errebantxismoa","industria"],"chain":["potentzia","mendekua","lehia"]}}}')=1;
 assert public.ww1_record_team_progress(1,'{}')=0;
 assert public.ww1_record_team_progress(2,jsonb_build_array(a->0,null,null))=4;
 assert public.ww1_record_team_progress(2,jsonb_set(a,'{2,11,0}','9'))=18;
 assert public.ww1_record_team_progress(2,a)=19;
 assert not exists(select from public.ww1_mission_completions); -- tracking never awards a seal
 assert public.ww1_complete_mission2(a) is not null;
 assert public.ww1_complete_mission2('{}') is not null; -- retains existing seal
 assert not exists(select from public.ww1_m12_progress);
 perform set_config('test.team','b',true);
 assert public.ww1_record_team_progress(2,'[]')=0;
 perform set_config('test.open','no',true);
 begin perform public.ww1_record_team_progress(1,'{}');raise exception 'denial expected';exception when insufficient_privilege then null;end;
 perform set_config('test.open','yes',true);
 perform set_config('test.user','teacher',true);
 assert (select count(*)=2 from public.ww1_m12_progress);
 assert (select passed=1 from public.ww1_m12_progress where mission_id=1);
 assert (select passed=19 from public.ww1_m12_progress where mission_id=2);
 begin perform public.ww1_record_team_progress(1,'{}');raise exception 'denial expected';exception when insufficient_privilege then null;end;
end;$$;
reset role;
do $$begin
 assert not has_function_privilege('anon','public.ww1_record_team_progress(integer,jsonb)','execute');
 assert not has_table_privilege('authenticated','public.ww1_m12_progress','insert');
 assert not has_function_privilege('anon','public.ww1_complete_mission2(jsonb)','execute');
 assert (select count(*)=3 from public.ww1_m12_progress);
end;$$;
rollback;
