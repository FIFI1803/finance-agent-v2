create extension if not exists "uuid-ossp";

create table accounts (
  id uuid primary key default uuid_generate_v4(),
  source text not null check (source in ('gocardless','manual')),
  gocardless_requisition_id text,
  gocardless_account_ida text,
  iban text,
  name text not null,
  currency text not null default 'EUR',
  balance numeric(12,2),
  synced_at timestamptz
);

create table transactions (
  id uuid primary key default uuid_generate_v4(),
  account_id uuid references accounts(id) on delete cascade,
  amount numeric(12,2) not null,
  currency text not null default 'EUR',
  description text,
  merchant text,
  category text not null default 'Other',
  date date not null,
  source text not null check (source in ('gocardless','manual')),
  synced_at timestamptz default now()
);

create index transactions_account_id_idx on transactions(account_id);
create index transactions_date_idx on transactions(date desc);

create table budgets (
  id uuid primary key default uuid_generate_v4(),
  category text not null,
  monthly_limit numeric(10,2) not null,
  month text not null
);

create unique index budgets_category_month_idx on budgets(category, month);

create table savings_goals (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  target_amount numeric(12,2) not null,
  current_amount numeric(12,2) not null default 0,
  target_date date,
  color text not null default '#6d28d9'
);

create table investments (
  id uuid primary key default uuid_generate_v4(),
  ticker text not null,
  name text not null,
  asset_type text not null check (asset_type in ('stock','etf','crypto')),
  shares numeric(18,8) not null,
  avg_buy_price numeric(12,4) not null,
  currency text not null default 'EUR'
);

create table reports (
  id uuid primary key default uuid_generate_v4(),
  type text not null check (type in ('xlsx','pptx','pdf','full')),
  title text not null,
  file_url text,
  created_at timestamptz default now()
);