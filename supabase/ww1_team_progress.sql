-- Additive WWI teacher tracking; apply after the existing WWI and classroom SQL.
-- Only verified prefix counts and timestamps are retained. The official seal remains separate.
-- Requires ww1_mission_completions.sql. Only structured responses, no free text.
create or replace function public.ww1_complete_mission2(p_answers jsonb)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare v_team uuid; v_stamp timestamptz;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='42501';end if;
 v_team:=public.my_team();
 if v_team is null or not public.class_access_status() then raise exception 'Access denied' using errcode='42501';end if;
 select completed_at into v_stamp from public.ww1_mission_completions where team_id=v_team and mission_id=2;
 if found then return v_stamp;end if;
 if p_answers is distinct from '[
   {"a":[["bel","fra","rus"],["bel-res","delay","marne","stop"],["taxi","troops","map","report"],["40","belg","mar","tax"]],"review":[[0,"A"],[1,"B"],[2,"C"]]},
   {"map":["west","east","tannenberg","masurian"],"order":["fr","ru","de","loss"],"links":{"fr":"fr","ru":"ru","de":"de","loss":"loss"},"report":1},
   [[2,1,3,0],[1,0,1,0],[0,1,0,1],[3,1,4,2,0],[1,1,0,1],[1,0,1,0],[1,0,1,0,1],[1,0,1,0],[2,1,0],[2,0,1,0,1],[0,0,1,0],[0,0,0,1]]
 ]'::jsonb then return null;end if;
 insert into public.ww1_mission_completions(team_id,mission_id) values(v_team,2) on conflict(team_id,mission_id) do nothing;
 select completed_at into v_stamp from public.ww1_mission_completions where team_id=v_team and mission_id=2;
 return v_stamp;
end;$$;
revoke all on function public.ww1_complete_mission2(jsonb) from public, anon, authenticated;
grant execute on function public.ww1_complete_mission2(jsonb) to authenticated;

create table if not exists public.ww1_m12_progress (
 team_id uuid not null references public.teams(id) on delete cascade,
 mission_id smallint not null check(mission_id in (1,2)),
 passed smallint not null check((mission_id=1 and passed between 0 and 11) or (mission_id=2 and passed between 0 and 19)),
 submissions bigint not null default 1,
 started_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 advanced_at timestamptz,
 primary key(team_id,mission_id)
);
alter table public.ww1_m12_progress enable row level security;
revoke all on public.ww1_m12_progress from public, anon, authenticated;
grant select on public.ww1_m12_progress to authenticated;
drop policy if exists ww1_m12_teacher_read on public.ww1_m12_progress;
create policy ww1_m12_teacher_read on public.ww1_m12_progress for select to authenticated using (public.teacher_owns_team(team_id));

-- Same predicates and order as ww1_private.m1_valid; each verified prefix is monotonic.
create or replace function ww1_private.m1_prefix(a jsonb)
returns integer language plpgsql immutable set search_path = '' as $$
declare n integer:=0;
begin
 if jsonb_typeof(a) is distinct from 'object' then return 0; end if;
 -- research
 if not coalesce(((a #> '{research,state,chrono}') = '["bateratzea","lurraldeak","errebantxismoa","industria"]'::jsonb
 and (a #> '{research,state,chain}') = '["potentzia","mendekua","lehia"]'::jsonb),false) then return n; end if;
 n:=n+1;
 -- diplomacy
 if not coalesce((ww1_private.same_group(a #> '{diplomacy,state,realpolitik}','["oreka","isolatu","balkanak"]'::jsonb)
 and ww1_private.same_group(a #> '{diplomacy,state,weltpolitik}','["koloniak","nagusitasuna","oldarkorra"]'::jsonb)
 and (a #> '{diplomacy,state,dates}') = '["tronua","dimisioa"]'::jsonb),false) then return n; end if;
 n:=n+1;
 -- alliances
 if not coalesce((ww1_private.same_group(a #> '{alliances,state,aliantza}','["alemania","austria","italia"]'::jsonb)
 and ww1_private.same_group(a #> '{alliances,state,entente}','["britainia","frantzia","errusia"]'::jsonb)),false) then return n; end if;
 n:=n+1;
 -- treaties
 if not coalesce(((a #> '{treaties,state}') = '["enperadoreak","bikoitza","hirukoitza","franko","cordiale","anglo"]'::jsonb),false) then return n; end if;
 n:=n+1;
 -- morocco
 if not coalesce(((a #> '{morocco,state}') = '{"actor":"gilen","action":"independentzia","event":"algeciras","placed":true}'::jsonb
 and (a #> '{morocco,extra}') = '{"iparra":"espainiarra","hedadura":"frantsesa"}'::jsonb),false) then return n; end if;
 n:=n+1;
 -- bosnia
 if not coalesce(((a #> '{bosnia,state,empire}') = '"austria"'::jsonb
 and (a #> '{bosnia,state,event}') = '"anexioa"'::jsonb
 and ww1_private.in_region(a #> '{bosnia,state,point}',case when a #>> '{bosnia,mapVersion}'='2' then '[[180.83,342.54],[182.58,337.14],[187.25,332.51],[192.5,325.57],[198.33,323.25],[204.75,327.11],[211.17,329.42],[218.17,331.74],[225.75,336.37],[233.33,341],[239.17,340.22],[245.58,334.82],[252,339.45],[257.25,341],[264.83,343.31],[271.83,341.77],[278.83,346.4],[285.25,352.57],[291.67,357.2],[297.5,361.05],[304.5,361.05],[310.92,366.46],[317.33,370.31],[324.33,370.31],[329.58,368.77],[329.58,376.48],[326.67,384.97],[323.17,394.23],[326.67,402.71],[324.33,408.89],[321.42,415.06],[323.75,422],[319.67,428.17],[315,435.89],[308.58,442.06],[302.75,443.6],[296.33,439.75],[291.08,433.57],[285.83,429.72],[279.42,430.49],[273,434.35],[267.17,442.06],[261.92,451.32],[257.83,458.26],[253.75,462.89],[249.67,456.72],[245.58,449.78],[240.33,444.38],[235.08,437.43],[228.67,432.03],[222.83,427.4],[215.83,420.46],[209.42,413.52],[204.17,405.8],[198.92,396.54],[194.83,387.29],[191.92,378.8],[188.42,370.31],[184.92,359.51],[182.58,350.25]]'::jsonb else '[[153,232],[161,230],[169,239],[185,241],[196,235],[207,243],[226,239],[242,246],[267,247],[273,258],[274,274],[281,280],[291,299],[268,309],[269,324],[261,338],[245,348],[240,367],[224,358],[210,346],[192,331],[174,318],[161,293],[155,273]]'::jsonb end,case when a #>> '{bosnia,mapVersion}'='2' then 4.0 else 0.01 end)),false) then return n; end if;
 n:=n+1;
 -- balkans
 if not coalesce(((a #> '{balkans,selected}') = '{"7":"liga","9":"otomandar"}'::jsonb
 and (a #> '{balkans,visited}') = 'true'::jsonb
 and ww1_private.in_region(a #> '{balkans,mapPoint}','[[874,395],[887,386],[914,389],[935,378],[958,385],[973,393],[983,409],[974,429],[954,439],[930,436],[913,447],[907,462],[913,476],[903,482],[890,466],[881,447],[876,425]]'::jsonb,0)),false) then return n; end if;
 n:=n+1;
 -- reflection
 if not coalesce(((a #> '{reflection,state}') = '["tradizionalak","berriak","hedapena","lehia","gerra"]'::jsonb),false) then return n; end if;
 n:=n+1;
 -- sarajevo
 if not coalesce(((a #> '{sarajevo,state}') = '{"victims":"bikotea","city":"sarajevo","author":"princip","effect":"tentsioa"}'::jsonb),false) then return n; end if;
 n:=n+1;
 -- chronology
 if not coalesce(((a #> '{chronology,answers}') = '[{"id":"atentatua","date":"1914-06-28","rank":"1"},{"id":"ultimatuma","date":"1914-07-23","rank":"2"},{"id":"serbia","date":"1914-07-28","rank":"3"},{"id":"errusia","date":"1914-07-30","rank":"4"},{"id":"alemania","date":"1914-08-01","rank":"5"},{"id":"frantzia","date":"1914-08-03","rank":"6"}]'::jsonb),false) then return n; end if;
 n:=n+1;
 -- mobilization
 if not coalesce(((a #> '{mobilization,one}') = '{"uk":"uk-war","be":"be-inv","fr":"fr-mob","de":"de-mob","ru":"ult"}'::jsonb
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,ai1}',a #> '{mobilization,two,ai2}',a #> '{mobilization,two,ai3}'),'["ru","uk","rs"]'::jsonb)
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,al1}',a #> '{mobilization,two,al2}'),'["it","us"]'::jsonb)
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,ci1}',a #> '{mobilization,two,ci2}'),'["de","ah"]'::jsonb)
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,cl1}',a #> '{mobilization,two,cl2}'),'["ot","bg"]'::jsonb)),false) then return n; end if;
 n:=n+1;
 return n;
exception when others then return n;
end;$$;
create or replace function ww1_private.m2_prefix(a jsonb)
returns integer language plpgsql immutable set search_path = '' as $$
declare expected constant jsonb := '[
   {"a":[["bel","fra","rus"],["bel-res","delay","marne","stop"],["taxi","troops","map","report"],["40","belg","mar","tax"]],"review":[[0,"A"],[1,"B"],[2,"C"]]},
   {"map":["west","east","tannenberg","masurian"],"order":["fr","ru","de","loss"],"links":{"fr":"fr","ru":"ru","de":"de","loss":"loss"},"report":1},
   [[2,1,3,0],[1,0,1,0],[0,1,0,1],[3,1,4,2,0],[1,1,0,1],[1,0,1,0],[1,0,1,0,1],[1,0,1,0],[2,1,0],[2,0,1,0,1],[0,0,1,0],[0,0,0,1]]
 ]'::jsonb; n integer:=0;
begin
 if jsonb_typeof(a) is distinct from 'array' then return 0; end if;
 for i in 0..3 loop
  if (a->0->'a'->i) is distinct from (expected->0->'a'->i) then return n; end if;
  if i=1 and (a->0->'review') is distinct from (expected->0->'review') then return n; end if;
  n:=n+1;
 end loop;
 if (a->1->'map') is distinct from (expected->1->'map') then return n; end if; n:=n+1;
 if (a->1->'order') is distinct from (expected->1->'order') or (a->1->'links') is distinct from (expected->1->'links') then return n; end if; n:=n+1;
 if (a->1->'report') is distinct from (expected->1->'report') then return n; end if; n:=n+1;
 for i in 0..11 loop
  if (a->2->i) is distinct from (expected->2->i) then return n; end if;
  n:=n+1;
 end loop;
 return n;
end;$$;
revoke all on function ww1_private.m1_prefix(jsonb),ww1_private.m2_prefix(jsonb) from public,anon,authenticated;

create or replace function public.ww1_record_team_progress(p_mission integer,p_answers jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare team uuid:=public.my_team(); n integer;
begin
 if auth.uid() is null or team is null or public.class_access_status() is not true or public.teacher_owns_team(team) is true then
  raise exception 'Access denied' using errcode='42501';
 end if;
 if p_mission is null or p_mission not in (1,2) or p_answers is null or pg_column_size(p_answers)>65536 then return null;end if;
 if p_mission=1 and jsonb_typeof(p_answers) is distinct from 'object' or p_mission=2 and jsonb_typeof(p_answers) is distinct from 'array' then return null;end if;
 n:=case p_mission when 1 then ww1_private.m1_prefix(p_answers) else ww1_private.m2_prefix(p_answers) end;
 insert into public.ww1_m12_progress as p(team_id,mission_id,passed,advanced_at)
 values(team,p_mission,n,case when n>0 then now() end)
 on conflict(team_id,mission_id) do update set
 passed=greatest(p.passed,excluded.passed), submissions=p.submissions+1, updated_at=now(),
 advanced_at=case when excluded.passed>p.passed then now() else p.advanced_at end;
 return n;
end;$$;
revoke all on function public.ww1_record_team_progress(integer,jsonb) from public,anon,authenticated;
grant execute on function public.ww1_record_team_progress(integer,jsonb) to authenticated;
