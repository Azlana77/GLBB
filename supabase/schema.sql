create extension if not exists pgcrypto;

create table if not exists public.glbb_experiments (
  id uuid primary key default gen_random_uuid(),
  experiment_code text not null,
  created_at timestamptz not null default now(),
  sensor_a_time numeric not null,
  sensor_b_time numeric not null,
  sensor_c_time numeric not null,
  t_ab numeric not null,
  t_bc numeric not null,
  distance_ab numeric not null,
  distance_bc numeric not null,
  velocity_1 numeric not null,
  velocity_2 numeric not null,
  acceleration numeric not null,
  status text not null,
  source text not null default 'dashboard',
  note text null
);

alter table public.glbb_experiments enable row level security;

drop policy if exists "select public demo" on public.glbb_experiments;
create policy "select public demo"
on public.glbb_experiments
for select
to anon
using (true);

drop policy if exists "insert public demo" on public.glbb_experiments;
create policy "insert public demo"
on public.glbb_experiments
for insert
to anon
with check (true);

do $$
begin
  alter publication supabase_realtime add table public.glbb_experiments;
exception
  when duplicate_object then null;
end $$;
