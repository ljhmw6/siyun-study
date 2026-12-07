-- 개선안 2·3단계: 예상 vs 실제 돌아보기와 바꿀 행동 추적, '맞았지만 보완', 행동 중심 코인, 루틴 확인 두 버튼, 주간 코치 문구.
-- 모두 더하기만 한다. 기존 기록은 지우지 않는다.

-- 맞았지만 보완: 정답으로 세되 이유를 더 써서 다시 내게 한다
alter table attempt_answers
  add column if not exists needs_more boolean not null default false,
  add column if not exists more_reasons text[];

create table if not exists polish_items (
  id uuid primary key default gen_random_uuid(),
  attempt_answer_id uuid not null references attempt_answers(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  subject text,
  reasons text[] not null default '{}',
  status text not null default 'open' check (status in ('open','submitted','done')),
  child_text text,
  submitted_at timestamptz,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  unique (attempt_answer_id)
);
alter table polish_items enable row level security;

-- 채점 뒤 돌아보기: 예상과 달랐던 이유 + 다음에 바꿀 행동, 다음 같은 과목 과제에서 실천했는지
create table if not exists action_plans (
  id uuid primary key default gen_random_uuid(),
  schedule_item_id uuid not null references schedule_items(id) on delete cascade,
  subject text,
  why_diff text,
  next_action text,
  est_correct int, actual_correct int, total int,
  est_minutes int, actual_minutes int,
  followed boolean,
  followed_item_id uuid references schedule_items(id) on delete set null,
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (schedule_item_id)
);
create index if not exists action_plans_subject_idx on action_plans(subject, created_at);
alter table action_plans enable row level security;

-- 루틴 부모 확인: 말하기 전에 했음(self) / 말하고 했음(told). 기존 확인은 비어 있는 그대로(구분 없음)
alter table routine_logs add column if not exists confirm_kind text check (confirm_kind in ('self','told'));

-- 코인 규칙: '끝냈다'에서 '어떻게 했다'로. 이미 받은 코인은 그대로
update xp_rules set xp = 2, label = '학습 일정 완료' where code = 'study_done' and xp = 5;
insert into xp_rules(code, label, xp, daily_cap) values
  ('self_start', '스스로 시작', 3, null),
  ('self_check', '내기 전에 스스로 확인', 1, 4),
  ('self_found', '확인하다 스스로 찾은 실수', 3, null),
  ('cause_pick', '틀린 이유 고르기', 1, null),
  ('cause_match', '틀린 이유를 정확히 찾음', 1, null),
  ('resumed', '멈췄던 공부 이어서 끝냄', 2, null),
  ('action_followed', '지난번에 정한 행동 실천', 3, null),
  ('polish_done', '보완해서 다시 냄', 1, null),
  ('streak_week', '매일 하는 공부 꾸준히(주 5일)', 10, null),
  ('better_week', '지난주보다 나아짐', 10, null)
on conflict (code) do nothing;
