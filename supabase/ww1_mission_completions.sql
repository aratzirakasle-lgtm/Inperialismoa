-- Registro de finalizaciones de la Primera Guerra Mundial; aplicado en Inperialismoa.
create table if not exists public.ww1_mission_completions (
 team_id uuid not null references public.teams(id) on delete cascade,
 mission_id integer not null check (mission_id between 1 and 4),
 completed_at timestamptz not null default now(),
 primary key (team_id, mission_id)
);
alter table public.ww1_mission_completions enable row level security;
revoke all on public.ww1_mission_completions from public, anon, authenticated;
grant select on public.ww1_mission_completions to authenticated;
grant select,insert,update,delete on public.ww1_mission_completions to service_role;
drop policy if exists ww1_team_read on public.ww1_mission_completions;
create policy ww1_team_read on public.ww1_mission_completions for select to authenticated
 using (team_id = (select public.my_team()) or public.teacher_owns_team(team_id));
comment on table public.ww1_mission_completions is 'Confirmed WWI team mission completions, independent of the museum. Only a trusted mission evaluator may write; preserve first server timestamp.';
-- El futuro evaluador de cada misión inserta team_id y mission_id solo tras validar
-- el resultado, con ON CONFLICT (team_id, mission_id) DO NOTHING; no acepta fechas del navegador.
