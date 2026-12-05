create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 웹 푸시 설정(서버 전용). 키는 함수가 처음 실행될 때 직접 만들어 넣는다.
create table if not exists push_config (
  id int primary key default 1 check (id = 1),
  vapid_public text,
  vapid_private text,
  cron_secret text not null default encode(gen_random_bytes(24), 'hex'),
  updated_at timestamptz not null default now()
);
insert into push_config (id) values (1) on conflict do nothing;

create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  role text not null default 'child' check (role in ('child','parent')),
  endpoint text not null unique,
  keys jsonb not null,
  user_agent text,
  created_at timestamptz not null default now(),
  last_ok_at timestamptz
);

-- 같은 루틴 알림을 하루에 한 번만
create table if not exists push_log (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references routines(id) on delete cascade,
  date date not null,
  sent_at timestamptz not null default now(),
  sent int not null default 0,
  unique (routine_id, date)
);

alter table push_config enable row level security;
alter table push_subscriptions enable row level security;
alter table push_log enable row level security;

-- 루틴별 알림 켜기/끄기
alter table routines add column if not exists alarm boolean not null default true;
