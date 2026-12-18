-- 정보(지향 12/18): 19주 38회차, 주 2회 화(이산수학·논리)·목(Python), 회당 40분. 12/22(화) 시작 ~ 4/30.
-- 사회 회차 학습(social_lessons)과 같은 모양: 개념 → 같이 풀어 보기 → 확인 문제(바로 채점, 틀리면 한 번 더) → 생각 쓰기·코드 실습(부모 채점)
-- 코드 문제는 qtype 'essay' + data.code=true(답 = 시윤이가 쓴 파이썬 코드), data.tests = [{input, output}] 로 앱 안 실행기에서 확인한다.
insert into subjects(code,name,seq,mode,in_stats) values ('info','정보',6,'online',true) on conflict (code) do update set name = excluded.name;

insert into subject_settings(subject,days,amount,minutes,active,config)
values ('info','{2,4}','정보 1회차 (화 이산수학·논리 / 목 Python)',40,false,'{"batch":"lesson","retry_in_place":true,"detail":"개념 · 같이 풀어 보기 · 확인 문제 · 생각 쓰기/코드 실습"}')
on conflict (subject) do update set days = excluded.days, amount = excluded.amount, minutes = excluded.minutes, config = excluded.config;
-- 화면(PR) 머지 뒤 update subject_settings set active=true where subject='info'; 로 켠다

create table if not exists info_lessons (
  id uuid primary key default gen_random_uuid(),
  lesson_number int not null unique check (lesson_number between 1 and 200),
  week_no int not null,                         -- 주차(1~19)
  kind text not null check (kind in ('math','python')),  -- 1회차 이산수학·논리 / 2회차 Python
  part_title text not null,                     -- 주차 주제
  title text not null,
  objectives jsonb not null default '[]',
  sections jsonb not null default '[]',         -- [{key: story|concept|example|summary, title, blocks:[...]}]
  source_ref text,
  unit_id uuid references units(id) on delete set null,
  review_status text not null default 'draft' check (review_status in ('draft','approved','rejected')),
  version int not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists info_progress (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references info_lessons(id) on delete cascade,
  lesson_version int not null default 1,
  assignment_id uuid references assignments(id) on delete set null,
  schedule_item_id uuid references schedule_items(id) on delete set null,
  is_review boolean not null default false,
  status text not null default 'not_started' check (status in ('not_started','learning','quiz','essay','done')),
  step text not null default 'concept',         -- concept | example | quiz | essay
  quiz_index int not null default 0,
  concept_seen_at timestamptz,
  quiz jsonb not null default '{}',
  quiz_correct int,
  quiz_total int,
  attempt_id uuid references attempts(id) on delete set null,
  started_at timestamptz,
  quiz_done_at timestamptz,
  writing_submitted_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists info_progress_lesson on info_progress(lesson_id, is_review);
create unique index if not exists info_progress_first on info_progress(lesson_id) where not is_review;

alter table info_lessons enable row level security;
alter table info_progress enable row level security;

insert into progress_plans(subject,label,start_date,end_date,unit_ids,seq)
select 'info','정보 19주 38회차 (화 이산수학 · 목 Python)','2026-12-21','2027-04-30','{}',1
where not exists (select 1 from progress_plans where subject='info');
