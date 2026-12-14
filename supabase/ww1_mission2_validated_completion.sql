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
