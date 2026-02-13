-- 3D Endless Runner MVP — Supabase schema
-- Run in Supabase SQL Editor (Dashboard → SQL Editor → New query)

-- Optional: profiles for display names (auth.users exists by default)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  updated_at timestamptz default now()
);

-- Runs: one row per game-over submission
create table if not exists public.runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  score integer not null,
  distance_score integer not null default 0,
  bubble_score integer not null default 0,
  rank text,
  duration_seconds integer not null,
  car_used text,
  created_at timestamptz default now()
);

create index if not exists runs_score_desc on public.runs(score desc);
create index if not exists runs_created_at on public.runs(created_at desc);
create index if not exists runs_user_id on public.runs(user_id);

-- View for leaderboard (join runs + profiles for username)
create or replace view public.leaderboard_entries as
select r.id, r.user_id, r.score, r.distance_score, r.bubble_score, r.rank, r.duration_seconds, r.car_used, r.created_at, p.username
from public.runs r
left join public.profiles p on p.id = r.user_id;

-- Ghost runs (for future ghost mode; path_data stores replay path)
create table if not exists public.ghost_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  path_data jsonb,
  run_id uuid references public.runs(id) on delete set null,
  created_at timestamptz default now()
);

-- RLS
alter table public.profiles enable row level security;
alter table public.runs enable row level security;
alter table public.ghost_runs enable row level security;

-- Profiles: users can update own row; anyone can read (for leaderboard)
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

-- Runs: insert only when auth.uid() = user_id; select for everyone
create policy "runs_insert_own" on public.runs for insert with check (auth.uid() = user_id);
create policy "runs_select_all" on public.runs for select using (true);

-- Ghost runs: insert/update own only; select for everyone (for replay)
create policy "ghost_runs_insert_own" on public.ghost_runs for insert with check (auth.uid() = user_id);
create policy "ghost_runs_select_all" on public.ghost_runs for select using (true);

-- Trigger: create profile on signup (optional)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
