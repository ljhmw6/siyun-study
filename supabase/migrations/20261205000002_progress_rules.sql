-- 진도·범위 조정: AI 없이 규칙으로 '제안'만 만들고, 부모가 승인해야 반영된다.
create table progress_proposals (
  id uuid primary key default gen_random_uuid(),
  subject text not null references subjects(code),
  unit_id uuid references units(id) on delete set null,
  kind text not null check (kind in ('advance','hold','postpone','reduce')),
  metrics jsonb not null,           -- 정답률, 완료율, 미해결 오답, 밀린 일정 등 근거 숫자
  reason text not null,
  params jsonb not null default '{}', -- 적용 값(미룰 일수, 줄일 분량 등). 부모가 수정 가능
  status text not null default 'pending' check (status in ('pending','approved','rejected','edited')),
  parent_note text,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create index on progress_proposals(status, created_at);
alter table progress_proposals enable row level security;
revoke all on progress_proposals from anon, authenticated;

insert into app_settings(key, value) values
 ('progress_rules', '{"advance_accuracy":80,"hold_accuracy":60,"min_answers":8,"overdue_days":2,"repeat_wrong_concept":3,"postpone_days":2}')
on conflict (key) do nothing;

-- 사진은 비공개 버킷(서버만 접근, 부모 화면에는 서명 URL로 잠깐만)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 6000000, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- AI는 API를 쓰지 않는다(지향 결정). 앱은 요청만 쌓고, Claude Code가 처리해 ai_outputs에 넣는다.
create table ai_requests (
  id uuid primary key default gen_random_uuid(),
  feature text not null references ai_features(code),
  target jsonb not null,            -- {attempt_id} / {attempt_answer_id} / {wrong_id, n} / {week_start}
  note text,                        -- 부모가 남긴 요청 메모
  status text not null default 'pending' check (status in ('pending','done','cancelled')),
  ai_output_id uuid references ai_outputs(id) on delete set null,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
alter table ai_requests enable row level security;
revoke all on ai_requests from anon, authenticated;

-- Claude Code 작업용 짧은 수명 키(작업할 때마다 새로 만들고 1시간 뒤 만료)
alter table access_keys drop constraint access_keys_role_check;
alter table access_keys add constraint access_keys_role_check check (role in ('parent','child','worker'));
alter table access_keys add column expires_at timestamptz;

-- API 비용 관련 칼럼은 쓰지 않지만 기록용으로 남겨 둔다. 모델명은 처리한 Claude 표시용
alter table ai_features alter column model set default 'claude-code';
