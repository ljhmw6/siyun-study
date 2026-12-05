create table if not exists reward_suggestions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 100),
  reason text,
  wish_cost int check (wish_cost is null or wish_cost between 0 and 100000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  parent_note text,
  reward_id uuid references rewards(id) on delete set null,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
alter table reward_suggestions enable row level security;
