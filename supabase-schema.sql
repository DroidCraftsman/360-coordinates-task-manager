-- ============================================================
-- 360 Coordinates Task Manager – Supabase Schema
-- ============================================================
-- Run this ENTIRE script in your Supabase SQL Editor (one shot).
-- Dashboard → SQL Editor → New Query → Paste → Run
-- ============================================================

-- 1. TASKS
create table if not exists tasks (
  id text primary key,
  name text not null,
  type text not null default 'Task',
  priority text not null default 'Medium',
  status text not null default 'To Do',
  owner text not null default '',
  estimated_hours numeric not null default 0,
  actual_hours numeric not null default 0,
  module text not null default '',
  description text not null default '',
  due_date text not null default '',
  start_date text not null default '',
  completed_date text not null default '',
  sprint text not null default '',
  notes text not null default '',
  has_blocker boolean not null default false,
  blocker_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. BUGS
create table if not exists bugs (
  id text primary key,
  title text not null,
  module text not null default '',
  priority text not null default 'Medium',
  status text not null default 'Open',
  reported_by text not null default '',
  reported_date text not null default '',
  assigned_to text not null default '',
  fixed_date text not null default '',
  description text not null default '',
  steps_to_reproduce text not null default '',
  expected_behavior text not null default '',
  actual_behavior text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. SPRINTS
create table if not exists sprints (
  id text primary key,
  number integer not null,
  name text not null,
  start_date text not null default '',
  end_date text not null default '',
  goal text not null default '',
  team_capacity_hours numeric not null default 0,
  status text not null default 'Planned',
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- 4. TIME ENTRIES
create table if not exists time_entries (
  id text primary key,
  date text not null default '',
  team_member text not null default '',
  task_id text not null default '',
  task_name text not null default '',
  hours_logged numeric not null default 0,
  activity_description text not null default '',
  blockers text not null default '',
  created_at timestamptz not null default now()
);

-- 5. TEAM MEMBERS
create table if not exists team_members (
  id text primary key,
  name text not null,
  role text not null default '',
  hours_per_week numeric not null default 40,
  current_load numeric not null default 0,
  avatar text not null default ''
);

-- 6. MODULES
create table if not exists modules (
  id text primary key,
  name text not null,
  description text not null default '',
  owner text not null default '',
  created_at timestamptz not null default now()
);

-- 7. DEPLOYMENTS
create table if not exists deployments (
  id text primary key,
  deploy_number integer not null,
  version_tag text not null default '',
  date text not null default '',
  environment text not null default 'Development',
  deployed_by text not null default '',
  features_included text not null default '',
  bugs_fixed text not null default '',
  rollback_required boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- 8. RETROSPECTIVES  (stores arrays as JSONB)
create table if not exists retrospectives (
  id text primary key,
  sprint_number integer not null,
  sprint_id text not null default '',
  date_held text not null default '',
  went_well jsonb not null default '[]'::jsonb,
  didnt_go_well jsonb not null default '[]'::jsonb,
  action_items jsonb not null default '[]'::jsonb,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

-- 9. ACTIVITIES
create table if not exists activities (
  id text primary key,
  action text not null default '',
  entity text not null default '',
  entity_id text not null default '',
  timestamp timestamptz not null default now(),
  "user" text not null default ''
);

-- 10. APP SETTINGS (single-row table)
create table if not exists app_settings (
  id integer primary key default 1,
  sprint_duration integer not null default 2,
  constraint single_row check (id = 1)
);

-- Insert default settings row
insert into app_settings (id, sprint_duration) values (1, 2) on conflict do nothing;


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Anyone who is logged in can read/write all rows.
-- This is a team-internal tool, so we trust authenticated users.
-- ============================================================

alter table tasks enable row level security;
alter table bugs enable row level security;
alter table sprints enable row level security;
alter table time_entries enable row level security;
alter table team_members enable row level security;
alter table modules enable row level security;
alter table deployments enable row level security;
alter table retrospectives enable row level security;
alter table activities enable row level security;
alter table app_settings enable row level security;

-- Policy: any authenticated user can do everything
create policy "Authenticated users full access" on tasks         for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Authenticated users full access" on bugs          for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Authenticated users full access" on sprints       for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Authenticated users full access" on time_entries  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Authenticated users full access" on team_members  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Authenticated users full access" on modules       for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Authenticated users full access" on deployments   for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Authenticated users full access" on retrospectives for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Authenticated users full access" on activities    for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Authenticated users full access" on app_settings  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ============================================================
-- Done!  Your database is ready.
-- ============================================================
