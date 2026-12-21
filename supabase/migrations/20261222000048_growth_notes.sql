-- 부모 화면 성장 기록(지향 12/22): 실마리·달·분야·관찰마다 남기는 부모 메모와 확인 표시. 부모만 읽고 쓴다(map 함수).
create table if not exists public.growth_notes (
  ref text primary key,
  body text not null default '' check (char_length(body) <= 3000),
  checked boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.growth_notes enable row level security;
