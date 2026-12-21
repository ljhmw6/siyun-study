-- 모험 지도(지향 12/22): 시윤이 성장 기록 지도. 사진·영상·글은 공개 저장소에 두지 않고 비공개 버킷에만 둔다.
insert into storage.buckets (id, name, public, file_size_limit) values ('adventure-map', 'adventure-map', false, 12582912)
on conflict (id) do nothing;

-- 시윤이가 지도에 남긴 한마디(say: 장면 → 글)와 다음 도전(goals). 한 줄만 쓴다.
create table if not exists public.map_state (
  id int primary key default 1 check (id = 1),
  say jsonb not null default '{}',
  goals jsonb not null default '[]',
  updated_at timestamptz not null default now()
);
alter table public.map_state enable row level security;
insert into public.map_state(id) values (1) on conflict (id) do nothing;
