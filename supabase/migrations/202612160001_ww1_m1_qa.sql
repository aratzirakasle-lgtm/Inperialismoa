-- Apply after ww1_team_progress.sql and ww1_mission1_validated_completion.sql.
begin;
create or replace function ww1_private.m1_date(raw text)
returns text language sql immutable set search_path='' as $$
 select case when length(m[1])=4 and length(m[3])<=2 then m[1]||'-'||lpad(m[2],2,'0')||'-'||lpad(m[3],2,'0')
 when length(m[1])<=2 and length(m[3]) in (2,4) then (case when length(m[3])=2 then '19' else '' end)||m[3]||'-'||lpad(m[2],2,'0')||'-'||lpad(m[1],2,'0')
 else raw end from regexp_match(btrim(raw),'^([0-9]{1,2}|[0-9]{4})[ ./-]+([0-9]{1,2})[ ./-]+([0-9]{1,2}|[0-9]{4})$') m
$$;
create or replace function ww1_private.m1_units(a jsonb)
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
),false) then return n; end if;
 n:=n+1;
 if not coalesce(((a #> '{morocco,extra}') = '{"iparra":"espainiarra","hedadura":"frantsesa"}'::jsonb),false) then return n; end if;
 n:=n+1;
 -- bosnia
 if not coalesce(((a #> '{bosnia,state,empire}') = '"austria"'::jsonb
 and (a #> '{bosnia,state,event}') = '"anexioa"'::jsonb
 and ww1_private.in_region(a #> '{bosnia,state,point}',case when a #> '{bosnia,mapVersion}'='2'::jsonb then '[[180.83,342.54],[182.58,337.14],[187.25,332.51],[192.5,325.57],[198.33,323.25],[204.75,327.11],[211.17,329.42],[218.17,331.74],[225.75,336.37],[233.33,341],[239.17,340.22],[245.58,334.82],[252,339.45],[257.25,341],[264.83,343.31],[271.83,341.77],[278.83,346.4],[285.25,352.57],[291.67,357.2],[297.5,361.05],[304.5,361.05],[310.92,366.46],[317.33,370.31],[324.33,370.31],[329.58,368.77],[329.58,376.48],[326.67,384.97],[323.17,394.23],[326.67,402.71],[324.33,408.89],[321.42,415.06],[323.75,422],[319.67,428.17],[315,435.89],[308.58,442.06],[302.75,443.6],[296.33,439.75],[291.08,433.57],[285.83,429.72],[279.42,430.49],[273,434.35],[267.17,442.06],[261.92,451.32],[257.83,458.26],[253.75,462.89],[249.67,456.72],[245.58,449.78],[240.33,444.38],[235.08,437.43],[228.67,432.03],[222.83,427.4],[215.83,420.46],[209.42,413.52],[204.17,405.8],[198.92,396.54],[194.83,387.29],[191.92,378.8],[188.42,370.31],[184.92,359.51],[182.58,350.25]]'::jsonb else '[[153,232],[161,230],[169,239],[185,241],[196,235],[207,243],[226,239],[242,246],[267,247],[273,258],[274,274],[281,280],[291,299],[268,309],[269,324],[261,338],[245,348],[240,367],[224,358],[210,346],[192,331],[174,318],[161,293],[155,273]]'::jsonb end,case when a #> '{bosnia,mapVersion}'='2'::jsonb then 7.0 else 4.0 end)),false) then return n; end if;
 n:=n+1;
 -- balkans
 if not coalesce(((a #> '{balkans,selected}') = '{"7":"liga","9":"otomandar"}'::jsonb
 and (a #> '{balkans,visited}' = 'true'::jsonb or a #> '{balkans,position}' = '100'::jsonb)
 and ww1_private.in_region(a #> '{balkans,mapPoint}','[[874,395],[887,386],[914,389],[935,378],[958,385],[973,393],[983,409],[974,429],[954,439],[930,436],[913,447],[907,462],[913,476],[903,482],[890,466],[881,447],[876,425]]'::jsonb,5)),false) then return n; end if;
 n:=n+1;
 -- reflection
 if not coalesce(((a #> '{reflection,state}') = '["tradizionalak","berriak","hedapena","lehia","gerra"]'::jsonb),false) then return n; end if;
 n:=n+1;
 -- sarajevo
 if not coalesce(((a #> '{sarajevo,state}') = '{"victims":"bikotea","city":"sarajevo","author":"princip","effect":"tentsioa"}'::jsonb),false) then return n; end if;
 n:=n+1;
 -- chronology
 if not coalesce(((select jsonb_agg(jsonb_build_object('id',x->'id','date',ww1_private.m1_date(x->>'date'),'rank',x->>'rank') order by x->>'rank')
 from jsonb_array_elements(a #> '{chronology,answers}') x) = '[{"id":"atentatua","date":"1914-06-28","rank":"1"},{"id":"ultimatuma","date":"1914-07-23","rank":"2"},{"id":"serbia","date":"1914-07-28","rank":"3"},{"id":"errusia","date":"1914-07-30","rank":"4"},{"id":"alemania","date":"1914-08-01","rank":"5"},{"id":"frantzia","date":"1914-08-03","rank":"6"}]'::jsonb),false) then return n; end if;
 n:=n+1;
 -- mobilization
 if not coalesce(((a #> '{mobilization,one}') = '{"uk":"uk-war","be":"be-inv","fr":"fr-mob","de":"de-mob","ru":"ult"}'::jsonb
),false) then return n; end if;
 n:=n+1;
 if not coalesce((ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,ai1}',a #> '{mobilization,two,ai2}',a #> '{mobilization,two,ai3}'),'["ru","uk","rs"]'::jsonb)
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,al1}',a #> '{mobilization,two,al2}'),'["it","us"]'::jsonb)
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,ci1}',a #> '{mobilization,two,ci2}'),'["de","ah"]'::jsonb)
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,cl1}',a #> '{mobilization,two,cl2}'),'["ot","bg"]'::jsonb)),false) then return n; end if;
 n:=n+1;
 return n;
exception when others then return n;
end;$$;
create or replace function ww1_private.m1_valid(a jsonb)
returns boolean language sql immutable set search_path='' as $$
 select ww1_private.m1_units(a)=13
$$;
-- Preserve the existing eleven dashboard blocks.
create or replace function ww1_private.m1_prefix(a jsonb)
returns integer language sql immutable set search_path='' as $$
 select n-(n>=5)::int-(n>=12)::int from ww1_private.m1_units(a) n
$$;
revoke all on function ww1_private.m1_units(jsonb),ww1_private.m1_date(text) from public,anon,authenticated;
create or replace function public.ww1_complete_mission1(p_answers jsonb)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare v_team uuid; v_stamp timestamptz;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='42501';end if;
 v_team:=public.my_team();
 if v_team is null or public.class_access_status() is not true or public.teacher_owns_team(v_team) is true then raise exception 'Access denied' using errcode='42501';end if;
 select completed_at into v_stamp from public.ww1_mission_completions where team_id=v_team and mission_id=1;
 if found then return v_stamp;end if;
 if not ww1_private.m1_valid(p_answers) then return null;end if;
 insert into public.ww1_mission_completions(team_id,mission_id) values(v_team,1) on conflict(team_id,mission_id) do nothing;
 select completed_at into v_stamp from public.ww1_mission_completions where team_id=v_team and mission_id=1;
 return v_stamp;
end;$$;
revoke all on function public.ww1_complete_mission1(jsonb) from public, anon, authenticated;
grant execute on function public.ww1_complete_mission1(jsonb) to authenticated;

create table if not exists ww1_private.m1_drafts(
 student uuid references auth.users on delete cascade,
 team uuid references public.teams on delete cascade,
 revision integer not null default 0,
 answers jsonb not null default '{}',
 primary key(student,team)
);
alter table ww1_private.m1_drafts enable row level security;
revoke all on ww1_private.m1_drafts from public,anon,authenticated;
create or replace function public.ww1_m1_draft(p_scope text,p_revision integer default null,p_answers jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); t uuid:=public.my_team(); d ww1_private.m1_drafts; saved boolean:=false;
begin
 if u is null or t is null or p_scope is distinct from u::text||':'||t::text or public.class_access_status() is not true or public.teacher_owns_team(t) is true then
  raise exception 'Access denied' using errcode='42501';
 end if;
 if p_answers is not null then
  if jsonb_typeof(p_answers)<>'object' or octet_length(p_answers::text)>16384 or
   p_answers-array['research','diplomacy','alliances','treaties','morocco','bosnia','balkans','reflection','sarajevo','chronology','mobilization']<>'{}'::jsonb
  then raise exception 'Invalid draft';end if;
  insert into ww1_private.m1_drafts(student,team) values(u,t) on conflict do nothing;
  update ww1_private.m1_drafts set revision=revision+1,answers=p_answers
   where student=u and team=t and revision=p_revision;
  saved:=found;
 end if;
 select * into d from ww1_private.m1_drafts where student=u and team=t;
 return jsonb_build_object('revision',coalesce(d.revision,0),'answers',d.answers,'saved',saved);
end;$$;
revoke all on function public.ww1_m1_draft(text,integer,jsonb) from public,anon,authenticated;
grant execute on function public.ww1_m1_draft(text,integer,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
