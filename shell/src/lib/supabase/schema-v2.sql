-- src/lib/supabase/schema-v2.sql
-- Run in Supabase SQL editor. Safe to re-run (IF NOT EXISTS throughout).

create extension if not exists "uuid-ossp";

-- ── Pillar tables ─────────────────────────────────────────────────────────────

create table if not exists health_metrics (
  id         uuid primary key default uuid_generate_v4(),
  date       date not null,
  type       text not null check (type in ('sleep','steps','weight','workout')),
  value      numeric not null,
  unit       text not null,
  source     text not null check (source in ('apple_health','manual')) default 'manual',
  notes      text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists health_metrics_date_idx on health_metrics(date desc);
create index if not exists health_metrics_type_idx on health_metrics(type);

create table if not exists habits (
  id        uuid primary key default uuid_generate_v4(),
  name      text not null,
  frequency text not null check (frequency in ('daily','weekly')) default 'daily',
  target    integer not null default 1,
  active    boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists habit_logs (
  id         uuid primary key default uuid_generate_v4(),
  habit_id   uuid not null references habits(id) on delete cascade,
  date       date not null,
  completed  boolean not null default false,
  notes      text,
  created_at timestamptz default now()
);

create unique index if not exists habit_logs_habit_date_idx on habit_logs(habit_id, date);
create index if not exists habit_logs_date_idx on habit_logs(date desc);

create table if not exists career_entries (
  id         uuid primary key default uuid_generate_v4(),
  type       text not null check (type in ('job','cert','skill','win')),
  title      text not null,
  company    text,
  status     text,
  date       date,
  notes      text,
  url        text,
  tags       text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists career_entries_type_idx on career_entries(type);

create table if not exists learning_items (
  id           uuid primary key default uuid_generate_v4(),
  type         text not null check (type in ('course','book','video')),
  title        text not null,
  source       text,
  status       text not null check (status in ('not_started','in_progress','completed')) default 'not_started',
  started_at   date,
  completed_at date,
  progress_pct integer not null default 0 check (progress_pct between 0 and 100),
  notes        text,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create index if not exists learning_items_status_idx on learning_items(status);

create table if not exists contacts (
  id                 uuid primary key default uuid_generate_v4(),
  name               text not null,
  relationship       text,
  last_contact_at    date,
  contact_frequency  integer,
  notes              text,
  tags               text[] default '{}',
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

create table if not exists content_items (
  id           uuid primary key default uuid_generate_v4(),
  platform     text not null,
  title        text not null,
  script_text  text,
  status       text not null check (status in ('draft','scheduled','published')) default 'draft',
  scheduled_at timestamptz,
  published_at timestamptz,
  views        integer default 0,
  likes        integer default 0,
  comments     integer default 0,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create index if not exists content_items_status_idx on content_items(status);

create table if not exists calendar_events (
  id               uuid primary key default uuid_generate_v4(),
  title            text not null,
  start_at         timestamptz not null,
  end_at           timestamptz,
  all_day          boolean not null default false,
  source           text not null check (source in ('google','manual')) default 'manual',
  google_event_id  text,
  notes            text,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

create index if not exists calendar_events_start_idx on calendar_events(start_at);

create table if not exists tasks (
  id         uuid primary key default uuid_generate_v4(),
  title      text not null,
  due_at     date,
  project_id uuid,
  done       boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists tasks_due_idx on tasks(due_at);
create index if not exists tasks_done_idx on tasks(done) where done = false;

create table if not exists projects (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  status      text not null check (status in ('active','paused','completed')) default 'active',
  milestones  jsonb default '[]',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- ── Automation output tables ──────────────────────────────────────────────────

create table if not exists briefings (
  id           uuid primary key default uuid_generate_v4(),
  date         date not null unique,
  content      text not null,
  generated_at timestamptz default now(),
  model_used   text default 'claude-sonnet-4-6'
);

create index if not exists briefings_date_idx on briefings(date desc);

create table if not exists weekly_plans (
  id           uuid primary key default uuid_generate_v4(),
  week_start   date not null unique,
  content      text not null,
  priorities   text[] default '{}',
  generated_at timestamptz default now()
);

create index if not exists weekly_plans_week_start_idx on weekly_plans(week_start desc);

create table if not exists finance_reports (
  id           uuid primary key default uuid_generate_v4(),
  period_start date not null,
  period_end   date not null,
  content      text not null,
  insights     text[] default '{}',
  generated_at timestamptz default now()
);

create index if not exists finance_reports_period_idx on finance_reports(period_start desc);