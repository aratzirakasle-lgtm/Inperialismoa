-- Server validates submitted answers, not client-side pass flags.
create schema if not exists ww1_private;
revoke all on schema ww1_private from public, anon, authenticated;
create or replace function ww1_private.same_group(v jsonb, expected jsonb)
returns boolean language sql immutable set search_path = '' as $$
 select case when jsonb_typeof(v)='array' then jsonb_array_length(v)=jsonb_array_length(expected) and v @> expected and expected @> v else false end;
$$;
create or replace function ww1_private.in_region(p jsonb, vertices jsonb, tolerance double precision)
returns boolean language plpgsql immutable set search_path = '' as $$
declare px double precision; py double precision; ax double precision; ay double precision; bx double precision; by2 double precision; dx double precision; dy double precision; t double precision; hit boolean:=false; i integer; prev integer; n integer;
begin
 if jsonb_typeof(p->'x') is distinct from 'number' or jsonb_typeof(p->'y') is distinct from 'number' then return false; end if;
 px:=(p->>'x')::double precision; py:=(p->>'y')::double precision;
 n:=jsonb_array_length(vertices); prev:=n-1;
 for i in 0..n-1 loop
  ax:=(vertices->i->>0)::double precision; ay:=(vertices->i->>1)::double precision;
  bx:=(vertices->prev->>0)::double precision; by2:=(vertices->prev->>1)::double precision;
  dx:=bx-ax;dy:=by2-ay;
  if tolerance>0 then
   t:=greatest(0.0,least(1.0,((px-ax)*dx+(py-ay)*dy)/coalesce(nullif(dx*dx+dy*dy,0),1.0)));
   if (px-ax-t*dx)^2+(py-ay-t*dy)^2<=tolerance*tolerance then return true;end if;
  end if;
  if (ay>py)<>(by2>py) then if px<(bx-ax)*(py-ay)/(by2-ay)+ax then hit:=not hit;end if;end if;
  prev:=i;
 end loop;
 return hit;
exception when others then return false;
end;$$;
create or replace function ww1_private.m1_valid(a jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
begin
 if a is null or jsonb_typeof(a)<>'object' or octet_length(a::text)>65536 then return false;end if;
 return coalesce(
 (a #> '{research,state,chrono}') = '["bateratzea","lurraldeak","errebantxismoa","industria"]'::jsonb
 and (a #> '{research,state,chain}') = '["potentzia","mendekua","lehia"]'::jsonb
 and ww1_private.same_group(a #> '{diplomacy,state,realpolitik}','["oreka","isolatu","balkanak"]'::jsonb)
 and ww1_private.same_group(a #> '{diplomacy,state,weltpolitik}','["koloniak","nagusitasuna","oldarkorra"]'::jsonb)
 and (a #> '{diplomacy,state,dates}') = '["tronua","dimisioa"]'::jsonb
 and ww1_private.same_group(a #> '{alliances,state,aliantza}','["alemania","austria","italia"]'::jsonb)
 and ww1_private.same_group(a #> '{alliances,state,entente}','["britainia","frantzia","errusia"]'::jsonb)
 and (a #> '{treaties,state}') = '["enperadoreak","bikoitza","hirukoitza","franko","cordiale","anglo"]'::jsonb
 and (a #> '{morocco,state}') = '{"actor":"gilen","action":"independentzia","event":"algeciras","placed":true}'::jsonb
 and (a #> '{morocco,extra}') = '{"iparra":"espainiarra","hedadura":"frantsesa"}'::jsonb
 and (a #> '{bosnia,state,empire}') = '"austria"'::jsonb
 and (a #> '{bosnia,state,event}') = '"anexioa"'::jsonb
 and ww1_private.in_region(a #> '{bosnia,state,point}',case when a #>> '{bosnia,mapVersion}'='2' then '[[180.83,342.54],[182.58,337.14],[187.25,332.51],[192.5,325.57],[198.33,323.25],[204.75,327.11],[211.17,329.42],[218.17,331.74],[225.75,336.37],[233.33,341],[239.17,340.22],[245.58,334.82],[252,339.45],[257.25,341],[264.83,343.31],[271.83,341.77],[278.83,346.4],[285.25,352.57],[291.67,357.2],[297.5,361.05],[304.5,361.05],[310.92,366.46],[317.33,370.31],[324.33,370.31],[329.58,368.77],[329.58,376.48],[326.67,384.97],[323.17,394.23],[326.67,402.71],[324.33,408.89],[321.42,415.06],[323.75,422],[319.67,428.17],[315,435.89],[308.58,442.06],[302.75,443.6],[296.33,439.75],[291.08,433.57],[285.83,429.72],[279.42,430.49],[273,434.35],[267.17,442.06],[261.92,451.32],[257.83,458.26],[253.75,462.89],[249.67,456.72],[245.58,449.78],[240.33,444.38],[235.08,437.43],[228.67,432.03],[222.83,427.4],[215.83,420.46],[209.42,413.52],[204.17,405.8],[198.92,396.54],[194.83,387.29],[191.92,378.8],[188.42,370.31],[184.92,359.51],[182.58,350.25]]'::jsonb else '[[153,232],[161,230],[169,239],[185,241],[196,235],[207,243],[226,239],[242,246],[267,247],[273,258],[274,274],[281,280],[291,299],[268,309],[269,324],[261,338],[245,348],[240,367],[224,358],[210,346],[192,331],[174,318],[161,293],[155,273]]'::jsonb end,case when a #>> '{bosnia,mapVersion}'='2' then 4.0 else 0.01 end)
 and (a #> '{balkans,selected}') = '{"7":"liga","9":"otomandar"}'::jsonb
 and (a #> '{balkans,visited}') = 'true'::jsonb
 and ww1_private.in_region(a #> '{balkans,mapPoint}','[[874,395],[887,386],[914,389],[935,378],[958,385],[973,393],[983,409],[974,429],[954,439],[930,436],[913,447],[907,462],[913,476],[903,482],[890,466],[881,447],[876,425]]'::jsonb,0)
 and (a #> '{reflection,state}') = '["tradizionalak","berriak","hedapena","lehia","gerra"]'::jsonb
 and (a #> '{sarajevo,state}') = '{"victims":"bikotea","city":"sarajevo","author":"princip","effect":"tentsioa"}'::jsonb
 and (a #> '{chronology,answers}') = '[{"id":"atentatua","date":"1914-06-28","rank":"1"},{"id":"ultimatuma","date":"1914-07-23","rank":"2"},{"id":"serbia","date":"1914-07-28","rank":"3"},{"id":"errusia","date":"1914-07-30","rank":"4"},{"id":"alemania","date":"1914-08-01","rank":"5"},{"id":"frantzia","date":"1914-08-03","rank":"6"}]'::jsonb
 and (a #> '{mobilization,one}') = '{"uk":"uk-war","be":"be-inv","fr":"fr-mob","de":"de-mob","ru":"ult"}'::jsonb
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,ai1}',a #> '{mobilization,two,ai2}',a #> '{mobilization,two,ai3}'),'["ru","uk","rs"]'::jsonb)
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,al1}',a #> '{mobilization,two,al2}'),'["it","us"]'::jsonb)
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,ci1}',a #> '{mobilization,two,ci2}'),'["de","ah"]'::jsonb)
 and ww1_private.same_group(jsonb_build_array(a #> '{mobilization,two,cl1}',a #> '{mobilization,two,cl2}'),'["ot","bg"]'::jsonb)
 ,false);
exception when others then return false;
end;$$;
revoke all on all functions in schema ww1_private from public, anon, authenticated;
create or replace function public.ww1_complete_mission1(p_answers jsonb)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare v_team uuid; v_stamp timestamptz;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='42501';end if;
 v_team:=public.my_team();
 if v_team is null or not public.class_access_status() then raise exception 'Access denied' using errcode='42501';end if;
 select completed_at into v_stamp from public.ww1_mission_completions where team_id=v_team and mission_id=1;
 if found then return v_stamp;end if;
 if not ww1_private.m1_valid(p_answers) then return null;end if;
 insert into public.ww1_mission_completions(team_id,mission_id) values(v_team,1) on conflict(team_id,mission_id) do nothing;
 select completed_at into v_stamp from public.ww1_mission_completions where team_id=v_team and mission_id=1;
 return v_stamp;
end;$$;
revoke all on function public.ww1_complete_mission1(jsonb) from public, anon, authenticated;
grant execute on function public.ww1_complete_mission1(jsonb) to authenticated;
