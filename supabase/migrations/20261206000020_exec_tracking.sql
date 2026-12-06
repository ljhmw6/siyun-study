-- 1단계: 실행력 기록(스스로 시작·멈춤·도움 요청·부모 개입·검토), 질문 정리, 과목별 첫 행동. 기존 데이터는 지우지 않는다.
alter table schedule_items
  add column if not exists self_started boolean,
  add column if not exists est_minutes int,
  add column if not exists est_correct int;

alter table subject_settings add column if not exists first_step text;

create table if not exists item_events (
  id uuid primary key default gen_random_uuid(),
  schedule_item_id uuid not null references schedule_items(id) on delete cascade,
  kind text not null check (kind in ('pause','resume','away','help','prompt_start','parent_help','parent_did','self_check')),
  by text not null default 'child' check (by in ('child','parent','system')),
  data jsonb,
  at timestamptz not null default now()
);
create index if not exists item_events_item_idx on item_events(schedule_item_id, at);
alter table item_events enable row level security;

update subject_settings set first_step = v.s from (values
  ('math', '노트를 펴고 오늘 날짜와 1번 문제 번호부터 써 놓기'),
  ('science', '첫 문제를 소리 내서 한 번 읽기'),
  ('social', '첫 문제를 읽고 중요한 낱말에 표시하기'),
  ('vocab', '첫 낱말을 소리 내서 읽기'),
  ('writing', '첫 단어의 뜻을 보고 발음 한 번 듣기'),
  ('arith', '연필을 들고 첫 문제 보기')
) as v(subj, s) where subject_settings.subject = v.subj and subject_settings.first_step is null;

alter table reflection_prompts drop constraint if exists reflection_prompts_kind_check;
alter table reflection_prompts add constraint reflection_prompts_kind_check check (kind in ('scale','choice','text','pick_questions','predict'));

-- 오답 원인 9가지: 풀이 방법 선택 못함(strategy), 검토 안 함(no_check), 알지만 적용 못함(apply) 추가
alter table error_causes drop constraint if exists error_causes_cause_check;
alter table error_causes add constraint error_causes_cause_check check (cause in ('concept','interpretation','missed_condition','calculation','reasoning','data','expression','careless','other','unsure','strategy','no_check','apply'));

-- 질문 정리: 시작 전 3개(예상 개수·예상 시간·어려울 부분), 끝난 뒤 2개. 나머지는 끄기만 한다(답한 기록 유지)
update reflection_prompts set active = false where code in ('b_know','b_diff','b_curious','b_goal','a_new','a_good','a_unknown','a_self','a_helped','a_vs','a_next');
insert into reflection_prompts (code, phase, text, kind, options, seq, active) values
  ('b_pred', 'before', '몇 문제나 맞힐 것 같아?', 'predict', null, 1, true),
  ('b_time', 'before', '몇 분쯤 걸릴 것 같아?', 'choice', '{"choices":["10분","20분","30분","40분 넘게"]}', 2, true),
  ('a_hardest', 'after', '가장 오래 걸린 부분은 어디였어?', 'text', null, 2, true)
on conflict (code) do update set text = excluded.text, kind = excluded.kind, options = excluded.options, seq = excluded.seq, active = true;
update reflection_prompts set seq = 3, text = '어디가 어려울 것 같아? (없으면 비워 둬)' where code = 'b_hard';
update reflection_prompts set seq = 1, text = '얼마나 이해한 것 같아?', options = '{"min":1,"max":5,"labels":["거의 못 함","조금","반쯤","거의","다"]}' where code = 'a_conf';
