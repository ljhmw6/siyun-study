-- 부모 기록(지향 12/22): 행동 기록을 고르기 대신 글로 쓰고(daily_notes.behavior), 하루 사진 한 장과 글(day_diary)을 남긴다.
-- 인스타그램 대신 공부방에 시윤이 기록을 쌓는 곳. 부모만 읽고 쓴다(diary 함수). 사진은 비공개 버킷 photos의 diary/ 아래.
alter table public.daily_notes add column if not exists behavior text;
create table if not exists public.day_diary (
  date date primary key,
  body text not null default '' check (char_length(body) <= 5000),
  photo_path text,
  updated_at timestamptz not null default now()
);
alter table public.day_diary enable row level security;
