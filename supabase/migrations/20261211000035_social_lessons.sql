-- 사회 탐구 학습(지향 12/11): 기존 사회(하루 6문제)를 12/13까지만 하고,
-- 12/14 주부터 수·토 주 2회, 하루 1회차(시윤 사회심화 60회차, 30주) 영어 문법과 같은 형식으로 바꾼다.
-- 흐름: 만화 → 핵심 질문·개념(삽화) → 사회 어휘 → 확인 8문제(선택·단답, 한 문제씩 바로 채점) → 서술형 2문제(부모 채점)
-- 기존 기록은 지우지 않는다. 표 추가·설정 추가만.

insert into subjects(code,name,seq,mode,in_stats) values ('society','사회',10,'online',true) on conflict (code) do nothing;
-- 예전 사회는 이름만 구분(기록은 그대로)
update subjects set name = '사회(예전)' where code = 'social';

-- batch 'lesson': 일정에는 칸만 만들고, 시윤이가 열 때 '아직 안 끝낸 첫 회차'를 붙인다(못 끝내면 다음 회차로 안 넘어감)
-- retry_in_place: 확인 문제를 틀리면 그 자리에서 한 번 더, 또 틀리면 정답·해설(영어 문법과 같음)
insert into subject_settings(subject,days,amount,minutes,active,config)
values ('society','{3,6}','사회 1회차 (만화·개념·8문제·서술형 2)',25,true,'{"batch":"lesson","retry_in_place":true,"detail":"만화 · 개념 · 어휘 · 8문제 · 서술형 2"}')
on conflict (subject) do nothing;

-- 예전 사회는 12/13까지만
update subject_settings set config = config || '{"until":"2026-12-13"}' where subject = 'social';

-- 학습 콘텐츠(영어 문법 grammar_lessons와 같은 모양). part_no = 주차, lesson_number = 회차 번호(1~60)
create table if not exists social_lessons (
  id uuid primary key default gen_random_uuid(),
  lesson_number int not null unique check (lesson_number between 1 and 200),
  part_no int not null,                        -- 주차
  part_title text not null,                    -- 주차 주제(예: 지리학의 관점)
  title text not null,
  objectives jsonb not null default '[]',
  cartoon jsonb not null default '[]',         -- [{src:"/social/01_1.webp", caption}]
  cartoon_note text,
  sections jsonb not null default '[]',        -- [{key:question|core|data|vocab|summary, title, blocks:[...]}]
  source_ref text,
  unit_id uuid references units(id) on delete set null,
  review_status text not null default 'draft' check (review_status in ('draft','approved','rejected')),
  version int not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists social_progress (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references social_lessons(id) on delete cascade,
  lesson_version int not null default 1,
  assignment_id uuid references assignments(id) on delete set null,
  schedule_item_id uuid references schedule_items(id) on delete set null,
  is_review boolean not null default false,
  status text not null default 'not_started' check (status in ('not_started','learning','quiz','essay','done')),
  step text not null default 'cartoon',        -- cartoon | concept | vocab | quiz | essay
  quiz_index int not null default 0,
  cartoon_seen_at timestamptz,
  concept_seen_at timestamptz,
  quiz jsonb not null default '{}',
  quiz_correct int,
  quiz_total int,
  attempt_id uuid references attempts(id) on delete set null,
  started_at timestamptz,
  quiz_done_at timestamptz,
  writing_submitted_at timestamptz,            -- 서술형 낸 시각
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists social_progress_lesson on social_progress(lesson_id, is_review);
create unique index if not exists social_progress_first on social_progress(lesson_id) where not is_review;

alter table social_lessons enable row level security;
alter table social_progress enable row level security;

-- 진도 계획: 12/14 시작, 60회차 주 2회 ≈ 7월 초(3/1 목표 대상 아님, 지향 12/11 결정)
insert into progress_plans(subject,label,start_date,end_date,unit_ids,seq)
select 'society','사회 60회차 (12/14~, 수·토)','2026-12-14','2027-07-31','{}',1
where not exists (select 1 from progress_plans where subject='society');
