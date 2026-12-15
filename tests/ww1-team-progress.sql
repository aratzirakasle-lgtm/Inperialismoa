\set ON_ERROR_STOP on
begin;
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create function auth.uid() returns uuid language sql as $$select md5(current_setting('test.actor'))::uuid$$;
create table public.teams(id uuid primary key);
insert into public.teams values(md5('a')::uuid),(md5('b')::uuid);
create function public.my_team() returns uuid language sql as $$select case when current_setting('test.actor')='student' then md5(current_setting('test.team'))::uuid end$$;
create function public.class_access_status() returns boolean language sql as $$select current_setting('test.open')='yes'$$;
create function public.teacher_owns_team(uuid) returns boolean language sql as $$select current_setting('test.actor')='teacher' and $1=md5('a')::uuid$$;
\i supabase/ww1_mission_completions.sql
\i supabase/ww1_mission1_validated_completion.sql
\i supabase/ww1_team_progress.sql
-- Private validator parity tested as the database owner, before switching to student role.
do $$
declare a jsonb:='{"research":{"state":{"chrono":["bateratzea","lurraldeak","errebantxismoa","industria"],"chain":["potentzia","mendekua","lehia"]}},"diplomacy":{"state":{"realpolitik":["oreka","isolatu","balkanak"],"weltpolitik":["koloniak","nagusitasuna","oldarkorra"],"dates":["tronua","dimisioa"]}},"alliances":{"state":{"aliantza":["alemania","austria","italia"],"entente":["britainia","frantzia","errusia"]}},"treaties":{"state":["enperadoreak","bikoitza","hirukoitza","franko","cordiale","anglo"]},"morocco":{"state":{"actor":"gilen","action":"independentzia","event":"algeciras","placed":true},"extra":{"iparra":"espainiarra","hedadura":"frantsesa"}},"bosnia":{"mapVersion":2,"state":{"empire":"austria","event":"anexioa","point":{"x":240,"y":380}}},"balkans":{"selected":{"7":"liga","9":"otomandar"},"visited":true,"mapPoint":{"x":920,"y":420}},"reflection":{"state":["tradizionalak","berriak","hedapena","lehia","gerra"]},"sarajevo":{"state":{"victims":"bikotea","city":"sarajevo","author":"princip","effect":"tentsioa"}},"chronology":{"answers":[{"id":"atentatua","date":"1914-06-28","rank":"1"},{"id":"ultimatuma","date":"1914-07-23","rank":"2"},{"id":"serbia","date":"1914-07-28","rank":"3"},{"id":"errusia","date":"1914-07-30","rank":"4"},{"id":"alemania","date":"1914-08-01","rank":"5"},{"id":"frantzia","date":"1914-08-03","rank":"6"}]},"mobilization":{"one":{"uk":"uk-war","be":"be-inv","fr":"fr-mob","de":"de-mob","ru":"ult"},"two":{"ai1":"ru","ai2":"uk","ai3":"rs","al1":"it","al2":"us","ci1":"de","ci2":"ah","cl1":"ot","cl2":"bg"}}}'::jsonb;
 names text[]:=array['research','diplomacy','alliances','treaties','morocco','bosnia','balkans','reflection','sarajevo','chronology','mobilization'];
begin
 assert ww1_private.m1_valid(a), 'canonical M1 must satisfy original evaluator';
 assert ww1_private.m1_prefix(a)=11;
 for i in 1..11 loop
  assert ww1_private.m1_prefix(a-names[i])=i-1;
  assert not ww1_private.m1_valid(a-names[i]);
 end loop;
end;$$;
set local test.actor='student';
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
 perform set_config('test.actor','teacher',true);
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
