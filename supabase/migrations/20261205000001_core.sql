-- 시윤 학습·생활 루틴 시스템: 핵심 스키마
-- 원칙: 브라우저는 DB에 직접 접근하지 않는다. 모든 테이블 RLS ON + 정책 없음(anon/authenticated 차단).
-- 서버(Next.js)만 service_role 키로 접근하고, 역할(부모/아이)은 서버가 접속 주소 세션으로 판단한다.

create extension if not exists pgcrypto;

-- 접속 -------------------------------------------------------------
create table access_keys (
  id uuid primary key default gen_random_uuid(),
  role text not null check (role in ('parent','child')),
  key_hash text not null unique,
  label text,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- 교육과정·교재 ----------------------------------------------------
create table subjects (
  code text primary key,           -- math, arith, science, social, vocab, english
  name text not null,
  seq int not null,
  mode text not null check (mode in ('paper','online','drill','check')),
  in_stats boolean not null default true
);

create table materials (
  id uuid primary key default gen_random_uuid(),
  subject text not null references subjects(code),
  title text not null,
  series text,
  grade int, semester int,
  level text,                       -- concept, basic, applied, advanced, top, eval, worksheet, diagnostic, reference
  file_ref text,                    -- 부모 PC의 원본 경로(참조만)
  answer_ref text,
  page_count int,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table units (
  id uuid primary key default gen_random_uuid(),
  subject text not null references subjects(code),
  parent_id uuid references units(id) on delete cascade,
  grade int, semester int,
  seq int not null default 0,
  code text,                        -- 예: math-4-1-1, kjso-energy-3
  title text not null,
  area text,                        -- 과학 영역, 사회 영역 등
  material_id uuid references materials(id) on delete set null,
  page_from int, page_to int,
  source text not null default 'textbook' check (source in ('textbook','curriculum','kjso','claude','parent')),
  is_enrichment boolean not null default false,  -- 교육과정 밖 심화(필수 진도 아님)
  status text not null default 'draft' check (status in ('draft','confirmed')),
  created_at timestamptz not null default now()
);
create index on units(subject, grade, semester, seq);

create table concepts (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid references units(id) on delete cascade,
  name text not null,
  description text,
  terms text[] default '{}',
  difficulty int check (difficulty between 1 and 5),
  created_by text not null default 'parent' check (created_by in ('parent','ai','claude')),
  created_at timestamptz not null default now()
);

create table concept_prereqs (
  concept_id uuid references concepts(id) on delete cascade,
  prereq_id uuid references concepts(id) on delete cascade,
  primary key (concept_id, prereq_id)
);

create table unit_prereqs (
  unit_id uuid references units(id) on delete cascade,
  prereq_unit_id uuid references units(id) on delete cascade,
  note text,
  primary key (unit_id, prereq_unit_id)
);

create table material_analyses (
  id uuid primary key default gen_random_uuid(),
  material_id uuid references materials(id) on delete cascade,
  unit_id uuid references units(id) on delete set null,
  analysis jsonb not null,           -- 학습지명, 대주제, 소주제, 핵심개념, 원리, 용어, 탐구, 실험, 자료해석, 문제유형, 난이도, 선수개념, 심화연계
  origin text not null default 'ai' check (origin in ('ai','claude','parent')),
  ai_run_id uuid,
  status text not null default 'draft' check (status in ('draft','approved','rejected')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table contents (
  id uuid primary key default gen_random_uuid(),
  subject text not null references subjects(code),
  unit_id uuid references units(id) on delete cascade,
  concept_id uuid references concepts(id) on delete set null,
  kind text not null check (kind in ('goal','explain','summary','example','remedial','material_ref')),
  title text not null,
  body text,                         -- 마크다운
  origin text not null check (origin in ('source_ref','ai','claude','parent')),
  source_ref text,                   -- 교재명·쪽 등 원본 참조
  review_status text not null default 'draft' check (review_status in ('draft','approved','rejected')),
  ai_run_id uuid,
  seq int not null default 0,
  created_at timestamptz not null default now()
);

-- 문제와 정답(정답은 별도 테이블) ------------------------------------
create table questions (
  id uuid primary key default gen_random_uuid(),
  subject text not null references subjects(code),
  unit_id uuid references units(id) on delete set null,
  concept_id uuid references concepts(id) on delete set null,
  stage text not null check (stage in ('diagnostic','prereq','concept_check','basic','applied','advanced','top','descriptive','unit_eval','review','remedial','similar')),
  qtype text not null check (qtype in ('mc','short','choice','sentence','essay','data','steps','classify','paper')),
  skill text,                        -- 어휘: memorize/context/use, 과학·사회: 평가 영역
  prompt text,                       -- paper 문제는 비워 두고 교재 참조만
  choices jsonb,                     -- 객관식 보기, 분류 항목 등
  data jsonb,                        -- 표·그래프·지문 자료
  origin text not null check (origin in ('textbook','ai','claude','parent')),
  material_id uuid references materials(id) on delete set null,
  page int,
  number text,
  difficulty int check (difficulty between 1 and 5),
  similar_of uuid references questions(id) on delete set null,
  review_status text not null default 'draft' check (review_status in ('draft','approved','rejected')),
  flagged boolean not null default false,
  flag_note text,
  ai_run_id uuid,
  created_at timestamptz not null default now()
);
create index on questions(subject, unit_id, stage);

create table question_keys (
  question_id uuid primary key references questions(id) on delete cascade,
  answer jsonb,                      -- 허용 정답 목록 등
  explanation text,
  intent text,                       -- 출제 의도
  rubric text,                       -- 평가 기준
  prereq_note text,
  auto_gradable boolean not null default true,
  verification jsonb,                -- AI 생성 문제 검증 결과
  updated_at timestamptz not null default now()
);

-- 진도 ------------------------------------------------------------
create table progress_plans (
  id uuid primary key default gen_random_uuid(),
  subject text not null references subjects(code),
  label text not null,
  start_date date not null,
  end_date date not null,
  unit_ids uuid[] not null default '{}',
  seq int not null default 0
);

create table unit_progress (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references units(id) on delete cascade,
  stage text not null,
  status text not null default 'not_started' check (status in ('not_started','in_progress','done','skipped')),
  done_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (unit_id, stage)
);

-- 일정·루틴 ---------------------------------------------------------
create table subject_settings (
  subject text primary key references subjects(code),
  days int[] not null default '{1,2,3,4,5}',
  amount text,
  minutes int,
  active boolean not null default true,
  config jsonb not null default '{}'
);

create table routines (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  scheduled_time time,
  days int[] not null default '{0,1,2,3,4,5,6}',
  done_criteria text,
  importance int not null default 2 check (importance between 1 and 3),
  active boolean not null default true,
  seq int not null default 0,
  needs_parent_check boolean not null default false,
  created_at timestamptz not null default now()
);

create table routine_logs (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references routines(id) on delete cascade,
  date date not null,
  done boolean not null default false,
  done_at timestamptz,
  parent_confirmed boolean not null default false,
  unique (routine_id, date)
);

create table schedule_items (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  kind text not null check (kind in ('study','english','checkin','reflection','wrong_review','arith','prep')),
  subject text references subjects(code),
  title text not null,
  detail text,
  start_time time,
  minutes int,
  unit_id uuid references units(id) on delete set null,
  assignment_id uuid,
  english_activity_id uuid,
  status text not null default 'planned' check (status in ('planned','in_progress','done','skipped')),
  started_at timestamptz,
  completed_at timestamptz,
  seq int not null default 0,
  source text not null default 'parent' check (source in ('rule','parent','ai')),
  created_at timestamptz not null default now()
);
create index on schedule_items(date, seq);

create table schedule_proposals (
  id uuid primary key default gen_random_uuid(),
  date_from date not null,
  date_to date not null,
  items jsonb not null,
  rationale text,
  ai_run_id uuid,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

-- 과제·시도·채점 ----------------------------------------------------
create table assignments (
  id uuid primary key default gen_random_uuid(),
  subject text not null references subjects(code),
  unit_id uuid references units(id) on delete set null,
  title text not null,
  mode text not null check (mode in ('paper','online')),
  stage text,
  instructions text,
  question_ids uuid[] not null default '{}',
  material_id uuid references materials(id) on delete set null,
  pages text,
  due_date date,
  eval_mode boolean not null default false,   -- 평가 모드: AI 튜터가 정답·힌트 제한
  created_at timestamptz not null default now()
);
alter table schedule_items add constraint schedule_items_assignment_fk foreign key (assignment_id) references assignments(id) on delete set null;

create table wrong_items (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references questions(id) on delete cascade,
  subject text not null references subjects(code),
  status text not null check (status in ('grading','wrong_confirmed','retry_waiting','retry_submitted','remedial_needed','resolved','reviewing','retained')),
  retry_question_id uuid references questions(id) on delete set null,   -- 부모가 지정한 재도전(유사) 문제
  review_stage int not null default 0,
  next_review_date date,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on wrong_items(status);

create table attempts (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid references assignments(id) on delete set null,
  wrong_item_id uuid references wrong_items(id) on delete set null,
  kind text not null check (kind in ('first','retry','remedial','review')),
  mode text not null check (mode in ('paper','online')),
  status text not null default 'submitted' check (status in ('in_progress','submitted','graded')),
  submitted_at timestamptz,
  graded_at timestamptz,
  created_at timestamptz not null default now()
);

create table attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references attempts(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  answer jsonb,
  auto_correct boolean,
  needs_review boolean not null default false,
  final_correct boolean,
  graded_by text check (graded_by in ('auto','parent')),
  graded_at timestamptz,
  hint_used int not null default 0,
  self_solved boolean,
  created_at timestamptz not null default now()
);
create index on attempt_answers(question_id);

create table attempt_photos (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references attempts(id) on delete cascade,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table grading_notes (                 -- 부모 비공개
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid references attempts(id) on delete cascade,
  attempt_answer_id uuid references attempt_answers(id) on delete cascade,
  note text not null,
  created_at timestamptz not null default now()
);

create table feedbacks (                     -- 아이에게 보여줄 피드백
  id uuid primary key default gen_random_uuid(),
  attempt_answer_id uuid references attempt_answers(id) on delete cascade,
  wrong_item_id uuid references wrong_items(id) on delete cascade,
  body text not null,
  visible_to_child boolean not null default true,
  created_at timestamptz not null default now()
);

alter table wrong_items add column first_answer_id uuid references attempt_answers(id) on delete set null;

create table wrong_status_log (
  id uuid primary key default gen_random_uuid(),
  wrong_item_id uuid not null references wrong_items(id) on delete cascade,
  from_status text,
  to_status text not null,
  actor text not null check (actor in ('child','parent','system')),
  note text,
  at timestamptz not null default now()
);

create table error_causes (
  id uuid primary key default gen_random_uuid(),
  wrong_item_id uuid not null references wrong_items(id) on delete cascade,
  by text not null check (by in ('child','parent','ai')),
  cause text not null check (cause in ('concept','interpretation','missed_condition','calculation','reasoning','data','expression','careless','other','unsure')),
  memo text,
  ai_run_id uuid,
  created_at timestamptz not null default now()
);

create table remediations (
  id uuid primary key default gen_random_uuid(),
  wrong_item_id uuid not null references wrong_items(id) on delete cascade,
  content_id uuid references contents(id) on delete set null,
  question_ids uuid[] not null default '{}',
  note text,
  status text not null default 'open' check (status in ('open','done')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table review_schedule (
  id uuid primary key default gen_random_uuid(),
  wrong_item_id uuid not null references wrong_items(id) on delete cascade,
  due_date date not null,
  interval_days int not null,
  result text not null default 'pending' check (result in ('pending','correct','wrong')),
  attempt_id uuid references attempts(id) on delete set null,
  done_at timestamptz
);

-- 기초연산 -----------------------------------------------------------
create table arith_sessions (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  level int not null,
  problems jsonb not null,       -- [{q, a}] 정답 포함: 서버만 읽음
  answers jsonb not null default '[]',
  total int not null,
  correct int not null default 0,
  first_try_correct int not null default 0,
  seconds int,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 메타인지·성찰 -------------------------------------------------------
create table reflection_prompts (
  code text primary key,
  phase text not null check (phase in ('before','during','after','weekly','monthly','mood')),
  text text not null,
  kind text not null check (kind in ('scale','choice','text','pick_questions')),
  options jsonb,
  subjects text[],
  seq int not null default 0,
  active boolean not null default true
);

create table checkins (
  id uuid primary key default gen_random_uuid(),
  phase text not null check (phase in ('before','during','after')),
  schedule_item_id uuid references schedule_items(id) on delete set null,
  subject text references subjects(code),
  unit_id uuid references units(id) on delete set null,
  answers jsonb not null,        -- {prompt_code: value}
  created_at timestamptz not null default now()
);

create table reflections (
  id uuid primary key default gen_random_uuid(),
  period text not null check (period in ('weekly','monthly')),
  period_start date not null,
  answers jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (period, period_start)
);

create table reflection_revisions (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  row_id uuid not null,
  previous jsonb not null,
  revised_at timestamptz not null default now()
);

create or replace function keep_revision() returns trigger language plpgsql as $$
begin
  if new.answers is distinct from old.answers then
    insert into reflection_revisions(table_name, row_id, previous) values (tg_table_name, old.id, old.answers);
    new.updated_at := now();
  end if;
  return new;
end $$;
create trigger reflections_rev before update on reflections for each row execute function keep_revision();
alter table checkins add column updated_at timestamptz;
create trigger checkins_rev before update on checkins for each row execute function keep_revision();

create table mood_logs (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  moment text not null check (moment in ('before_study','day_end')),
  mood int check (mood between 1 and 5),
  energy int check (energy between 1 and 5),
  note text,
  created_at timestamptz not null default now()
);

-- 실행기능 관찰(부모 전용) ---------------------------------------------
create table ef_observations (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  schedule_item_id uuid references schedule_items(id) on delete set null,
  routine_id uuid references routines(id) on delete set null,
  domain text not null check (domain in ('initiation','planning','focus','persistence','completion','self_check','error_fix','independence')),
  level int check (level between 1 and 6),
  planned_start time,
  actual_start time,
  completed_time time,
  delay_min int,
  interruptions int,
  prompts int,
  intervention text check (intervention in ('none','reminder','instruction','repeated','direct_help')),
  self_check boolean,
  incomplete_reason text,
  memo text,
  created_at timestamptz not null default now()
);

-- 영어 ---------------------------------------------------------------
create table english_activities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  days int[] not null default '{1,2,3,4,5}',
  active boolean not null default true,
  seq int not null default 0
);
create table english_logs (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references english_activities(id) on delete cascade,
  date date not null,
  planned boolean not null default true,
  done boolean not null default false,
  done_at timestamptz,
  minutes int,
  parent_confirmed boolean not null default false,
  unique (activity_id, date)
);
alter table schedule_items add constraint schedule_items_eng_fk foreign key (english_activity_id) references english_activities(id) on delete set null;

-- 보상 ---------------------------------------------------------------
create table xp_rules (
  code text primary key,
  label text not null,
  xp int not null,
  daily_cap int
);
create table xp_events (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  code text not null references xp_rules(code),
  xp int not null,
  ref text,
  created_at timestamptz not null default now(),
  unique (code, ref)
);
create table rewards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cost int not null,
  active boolean not null default true,
  note text
);
create table reward_claims (
  id uuid primary key default gen_random_uuid(),
  reward_id uuid not null references rewards(id) on delete cascade,
  cost int not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

-- AI -----------------------------------------------------------------
create table ai_features (
  code text primary key,
  label text not null,
  model text not null,
  monthly_cap_usd numeric not null default 5,
  enabled boolean not null default true,
  needs_approval boolean not null default true
);
create table ai_runs (
  id uuid primary key default gen_random_uuid(),
  feature text not null references ai_features(code),
  model text not null,
  input_scope jsonb,
  input_hash text,
  tokens_in int, tokens_out int,
  cost_usd numeric,
  status text not null check (status in ('ok','error')),
  error text,
  created_at timestamptz not null default now()
);
create index on ai_runs(feature, input_hash);
create table ai_outputs (
  id uuid primary key default gen_random_uuid(),
  ai_run_id uuid references ai_runs(id) on delete set null,
  feature text not null,
  target jsonb,
  output jsonb not null,
  edited_output jsonb,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  visible_to_child boolean not null default false,
  flagged boolean not null default false,
  flag_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- RLS: 모든 테이블 켜고 정책은 만들지 않는다(서버 service_role만 접근) --------
do $$ declare t record; begin
  for t in select tablename from pg_tables where schemaname='public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
    execute format('revoke all on public.%I from anon, authenticated', t.tablename);
  end loop;
end $$;
