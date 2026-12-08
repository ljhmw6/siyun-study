-- 시윤이가 "문제가 이상해"라고 표시한 것: AI가 답을 미리 쓰고 부모가 확인해 보내면 아이 화면에 보인다
create table if not exists question_flags (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references questions(id) on delete cascade,
  note text,
  status text not null default 'open' check (status in ('open', 'answered', 'closed')),
  reply text,
  replied_at timestamptz,
  seen_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists question_flags_status_idx on question_flags(status);
alter table question_flags enable row level security;

-- 지금까지 표시된 문제도 옮겨 둔다
insert into question_flags (question_id, note)
select q.id, q.flag_note from questions q
where q.flagged and not exists (select 1 from question_flags f where f.question_id = q.id);

insert into ai_features (code, label, enabled, needs_approval)
values ('flag_reply', '이상한 문제 답장', true, true)
on conflict (code) do nothing;

-- 오답 다시 풀기를 할 일에 넣는 기준 시각(이 시각 전 채점 → 오늘, 뒤 → 내일)
insert into app_settings (key, value) values ('wrong_review_cutoff', '{"time":"21:00"}'::jsonb)
on conflict (key) do nothing;
