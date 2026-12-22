-- 성장 기록(영과고 준비, 지향 12/22): 시험·검사·수상·자격 기록과 정리 글. 부모만(diary 함수).
-- growth_docs 키: ygh_overview(지금 위치), month:YYYY-MM:ygh(월별 영과고 관점), month:YYYY-MM:archive(월별 아카이브: 탐구심·노력 중심)
create table if not exists public.growth_records (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('test','award','cert','activity')),
  date date not null,
  when_label text,
  title text not null check (char_length(title) <= 200),
  org text,
  result text,
  detail jsonb not null default '{}'::jsonb,
  note text,
  files text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.growth_records enable row level security;
create table if not exists public.growth_docs (
  key text primary key,
  body jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.growth_docs enable row level security;
