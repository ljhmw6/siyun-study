-- 영어 문법 학습 루틴(초등 기초 영문법 85주제): 만화 → 개념 → 예문 → 확인 9문제 → 영작
-- 기존 영작(writing) 채점·AI 의견 흐름은 그대로 쓰고, 그 앞에 문법 학습을 붙인다(지향 12/10 지시서).
-- 기존 기록은 지우지 않는다. 표 추가와 설정 추가만.

insert into subjects(code,name,seq,mode,in_stats) values ('grammar','영어 문법',8,'online',true) on conflict (code) do nothing;

-- 영어는 12/14부터 국어·사회와 돌아가며 주 2회(요일은 지향 확정 전 수·토로 둠). 하루 1주제.
-- config.batch 'lesson': 일정에는 칸만 만들고, 시윤이가 열 때 '아직 안 끝난 첫 주제'를 붙인다(못 끝내면 다음 주제로 안 넘어감)
-- config.retry_in_place: 확인 문제를 틀리면 그 자리에서 한 번 더 풀고, 또 틀리면 정답·해설(12/6 원칙). false면 바로 정답·해설
insert into subject_settings(subject,days,amount,minutes,active,config)
values ('grammar','{3,6}','문법 1주제 (만화·개념·9문제·영작)',30,true,'{"batch":"lesson","retry_in_place":true}')
on conflict (subject) do nothing;

-- 기존 영작(단어 영작)은 12/13까지만. 12/14부터는 문법 수업 안의 영작으로 바뀐다
update subject_settings set config = config || '{"until":"2026-12-13"}' where subject = 'writing';

-- 학습 콘텐츠(화면과 분리). 문제·정답·해설은 기존 questions/question_keys에 unit_id로 묶는다
create table if not exists grammar_lessons (
  id uuid primary key default gen_random_uuid(),
  lesson_number int not null unique check (lesson_number between 1 and 200),
  part_no int not null,
  part_title text not null,
  title text not null,
  objectives jsonb not null default '[]',      -- 학습 목표 문장들
  cartoon jsonb not null default '[]',         -- [{src:"/grammar/01-1.webp", caption}] 순서대로
  cartoon_note text,                           -- 만화 핵심 대화·설명
  sections jsonb not null default '[]',        -- [{key:intro|core|structure|examples|compare|summary, title, blocks:[...]}]
  source_ref text,                             -- 원본 Word 문서·쪽(연결 관리)
  unit_id uuid references units(id) on delete set null,
  review_status text not null default 'draft' check (review_status in ('draft','approved','rejected')),
  version int not null default 1,
  updated_at timestamptz not null default now()
);

-- 한 번의 학습(주제 하나를 한 번 진행)의 상태. 복습은 is_review = true로 따로 남겨 첫 기록을 건드리지 않는다
create table if not exists grammar_progress (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references grammar_lessons(id) on delete cascade,
  lesson_version int not null default 1,
  assignment_id uuid references assignments(id) on delete set null,
  schedule_item_id uuid references schedule_items(id) on delete set null,
  is_review boolean not null default false,
  status text not null default 'not_started' check (status in ('not_started','learning','quiz','writing','done')),
  step text not null default 'cartoon',        -- cartoon | concept | examples | quiz | writing
  quiz_index int not null default 0,
  cartoon_seen_at timestamptz,
  concept_seen_at timestamptz,
  quiz jsonb not null default '{}',            -- {question_id: {tries:[{answer,correct,at}], correct_first, done, shown_answer}}
  quiz_correct int,                            -- 첫 시도 기준 맞힌 수
  quiz_total int,
  attempt_id uuid references attempts(id) on delete set null,
  started_at timestamptz,
  quiz_done_at timestamptz,
  writing_submitted_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists grammar_progress_lesson on grammar_progress(lesson_id, is_review);
create unique index if not exists grammar_progress_first on grammar_progress(lesson_id) where not is_review;

-- 서버(엣지 함수, service role)만 읽고 쓴다
alter table grammar_lessons enable row level security;
alter table grammar_progress enable row level security;

-- 진도 계획: 12/14 시작(그 전 날짜에는 영어 문법 칸을 만들지 않는다). 주제 단원은 콘텐츠를 넣을 때 unit_ids에 더한다
insert into progress_plans(subject,label,start_date,end_date,unit_ids,seq)
select 'grammar','영어 문법 1~85 (12/14~, 주 2회)','2026-12-14','2027-12-31','{}',1
where not exists (select 1 from progress_plans where subject='grammar');
