-- 부모가 남기는 하루 행동 기록(아이에게 보이지 않음, 주간 보고서 AI 분석에 함께 씀)
create table if not exists daily_notes (
  date date primary key,
  tags text[] not null default '{}',
  good text,
  hard text,
  note text,
  updated_at timestamptz not null default now()
);
alter table daily_notes enable row level security;
