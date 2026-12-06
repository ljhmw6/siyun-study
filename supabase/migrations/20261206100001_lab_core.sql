-- 시윤랩(Siyun Lab)(탐구 프로젝트) 전용 스키마. 기존 public 표는 건드리지 않는다.
-- 접근: 엣지 함수 lab만 DB 직접 연결(SUPABASE_DB_URL)로 읽고 쓴다. lab 스키마는 REST API에 노출하지 않는다.
-- 되돌리기: /mnt/project-files/siyun/db/시윤랩_되돌리기.sql (lab 스키마만 지움, 루틴 데이터 영향 없음)
create schema if not exists lab;
revoke all on schema lab from public, anon, authenticated;

-- 접속 키(아이 LAB 전용). 부모는 기존 public.access_keys의 parent 키를 그대로 쓴다.
create table lab.keys (
  key_hash text primary key,
  role text not null check (role in ('lab_child')),
  label text,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table lab.categories (
  id serial primary key,
  name text not null unique check (length(name) between 1 and 30),
  sort int not null default 100,
  builtin boolean not null default false,
  author text not null default 'system' check (author in ('system','child','parent')),
  created_at timestamptz not null default now()
);
insert into lab.categories (name, sort, builtin) values
 ('과학·자연 탐구',1,true),('수학·논리',2,true),('공학·발명·제작',3,true),('코딩·게임 개발',4,true),
 ('AI·디지털 활용',5,true),('역사·문화',6,true),('사회·경제',7,true),('언어·독서·글쓰기',8,true),
 ('예술·디자인',9,true),('환경·생활 문제 해결',10,true),('융합 프로젝트',11,true),('자유 주제',12,true);

create table lab.ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 80),
  trigger_note text,            -- 떠오른 계기
  wonder text,                  -- 궁금한 점
  category_id int references lab.categories(id),
  status text not null default 'kept' check (status in ('kept','developing','converted','on_hold')),
  project_id uuid,
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 단계: proposal(제안서 작성) → approval(승인 대기) → planning → execution ⇄ checkpoint → finalization → reflection → done
-- 옆길: on_hold(부모 보류), rejected(반려), stopped(중단). 프로젝트는 지우지 않는다.
create table lab.projects (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid references lab.ideas(id),
  title text not null check (length(title) between 1 and 80),
  category_id int references lab.categories(id),
  status text not null default 'proposal' check (status in ('proposal','approval','on_hold','rejected','planning','execution','checkpoint','finalization','reflection','done','stopped')),
  interest smallint check (interest between 1 and 5),        -- 주제 관심도
  want_start smallint check (want_start between 1 and 5),   -- 시작하고 싶은 마음
  planned_start date,                                       -- 계획에 적은 시작일
  started_at timestamptz,                                   -- 첫 활동 기록 시각(실제 시작)
  stopped_reason text,
  stopped_at timestamptz,
  completed_at timestamptz,
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table lab.ideas add constraint ideas_project_fk foreign key (project_id) references lab.projects(id);

-- 제안서: 고칠 때마다 새 버전. 제출한 버전은 고칠 수 없다.
create table lab.proposals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.projects(id),
  version int not null,
  title text not null,
  why text,                 -- 시작한 이유
  problem text,             -- 해결하고 싶은 문제
  key_question text,        -- 핵심 질문
  expected_result text,     -- 예상 결과
  activities text,          -- 직접 해보고 싶은 활동
  resources text,           -- 필요한 자료
  materials text,           -- 준비물
  est_cost int check (est_cost >= 0),        -- 예상 비용(원)
  est_days int check (est_days between 1 and 365), -- 예상 기간(일)
  done_criteria text,       -- 최종 완성 기준
  needs jsonb not null default '{}'::jsonb,  -- {purchase,outside,online,personal_info,danger}: true/false
  pre_difficulty smallint check (pre_difficulty between 1 and 5),  -- 시작 전 예상 난이도
  pre_likelihood smallint check (pre_likelihood between 1 and 5),  -- 완성할 수 있을 것 같은 정도
  submitted_at timestamptz,
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, version)
);

create table lab.approvals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.projects(id),
  proposal_id uuid not null references lab.proposals(id),
  decision text not null check (decision in ('approved','revise','rejected','hold')),
  checks jsonb not null default '{}'::jsonb, -- {topic,safety,cost,materials,outside,online,privacy}: 'ok'|'concern'|'na'
  comment text,
  author text not null default 'parent' check (author = 'parent'),
  created_at timestamptz not null default now()
);

create table lab.plans (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.projects(id),
  version int not null,
  final_goal text not null,
  done_criteria text,
  change_reason text,           -- 2번째 버전부터: 왜 바꿨는지
  checkpoint_id uuid,           -- 중간 점검에서 바뀐 경우
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  unique (project_id, version)
);
create table lab.milestones (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references lab.plans(id),
  ord int not null,
  goal text not null,
  activities text,
  done_criteria text,
  est_minutes int check (est_minutes between 1 and 6000),
  target_date date,
  materials text,
  risks text,                   -- 예상 문제
  unique (plan_id, ord)
);

create table lab.activities (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.projects(id),
  milestone_id uuid references lab.milestones(id),
  activity_date date not null,
  today_goal text,
  did text,              -- 실제 수행한 내용
  observed text,         -- 관찰 사실
  learned text,          -- 새롭게 알게 된 점
  surprise text,         -- 예상과 달랐던 점
  difficulty text,       -- 어려웠던 점
  next_action text,      -- 다음 활동
  changed_condition text,-- 반복할 때 바꾼 조건
  data jsonb,            -- 표·숫자 기록
  started_at timestamptz,
  ended_at timestamptz,
  minutes int check (minutes between 0 and 1440),
  self_started boolean,  -- 스스로 시작했는지(아이 응답)
  milestone_done boolean not null default false,
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table lab.attachments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references lab.projects(id),
  owner_kind text not null check (owner_kind in ('idea','proposal','activity','checkpoint','result','reflection')),
  owner_id uuid not null,
  storage_path text,     -- 비공개 저장소 lab-files 안 경로
  link text,             -- 영상·큰 파일은 링크로
  mime text,
  size_bytes int,
  caption text,
  author text not null check (author in ('child','parent')),
  created_at timestamptz not null default now(),
  check (storage_path is not null or link is not null)
);

create table lab.checkpoints (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.projects(id),
  plan_id_before uuid references lab.plans(id),
  plan_id_after uuid references lab.plans(id),
  progress text,          -- 현재 진행 상황
  plan_vs_actual text,    -- 계획 대비 실제 실행
  unexpected text,        -- 예상과 다른 결과
  problems text,          -- 해결해야 할 문제
  changes text,           -- 수정할 계획
  next_action text,
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now()
);

create table lab.results (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.projects(id),
  kind text not null check (kind in ('report','data','build','code','game','app','slides','video','writing','drawing','design','other')),
  title text not null,
  description text,
  link text,
  conclusion text,
  criteria_met text check (criteria_met in ('yes','partly','no')),  -- 아이 스스로 판단
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now()
);

create table lab.reflections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references lab.projects(id),
  q1_wondered text, q2_found text, q3_diff text, q4_hardest text, q5_solved text,
  q6_unsolved text, q7_change text, q8_learned text, q9_next_topic text,
  post_difficulty smallint check (post_difficulty between 1 and 5),
  post_days int,
  self_completeness smallint check (self_completeness between 1 and 5),
  criteria_met text check (criteria_met in ('yes','partly','no')),
  gap_note text,          -- 예상과 실제의 차이
  next_behavior text,     -- 다음에 바꿀 행동(확인 가능한 행동)
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table lab.assessments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.projects(id),
  competency text not null check (competency in ('initiative','questioning','planning','execution','persistence','problem_solving','evidence','completion','explanation','reflection')),
  level text not null check (level in ('not_yet','needs_help','partial','independent')),
  evidence uuid[] not null default '{}',   -- 근거 활동 기록 id
  note text,
  author text not null default 'parent' check (author = 'parent'),
  created_at timestamptz not null default now()
);

create table lab.parent_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references lab.projects(id),
  body text not null,
  author text not null default 'parent' check (author = 'parent'),
  created_at timestamptz not null default now()
);

create table lab.interventions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.projects(id),
  activity_id uuid references lab.activities(id),
  kind text not null check (kind in ('safety','cost','materials','schedule','direct_help','advice')),
  note text,
  author text not null default 'parent' check (author = 'parent'),
  created_at timestamptz not null default now()
);

create table lab.status_history (
  id bigserial primary key,
  project_id uuid not null references lab.projects(id),
  from_status text,
  to_status text not null,
  actor text not null,
  note text,
  created_at timestamptz not null default now()
);

-- AI 코치: 규칙 코치는 화면에서 바로, AI 답변은 요청으로 쌓였다가 Claude Code가 답하고 부모 승인 뒤 보인다
create table lab.ai_sessions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references lab.projects(id),
  idea_id uuid references lab.ideas(id),
  coach text not null check (coach in ('question','planning','execution','reflection')),
  created_at timestamptz not null default now()
);
create table lab.ai_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references lab.ai_sessions(id),
  role text not null check (role in ('child','ai','rule')),
  body text not null,
  status text not null default 'visible' check (status in ('visible','waiting','pending_approval','rejected')),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create index on lab.ideas (status, created_at desc);
create index on lab.projects (status);
create index on lab.proposals (project_id, version desc);
create index on lab.approvals (project_id, created_at desc);
create index on lab.plans (project_id, version desc);
create index on lab.activities (project_id, activity_date desc);
create index on lab.attachments (owner_kind, owner_id);
create index on lab.status_history (project_id, id);
create index on lab.ai_messages (session_id, created_at);

-- ---------- 규칙(서버가 실수해도 DB가 막는다) ----------
create or replace function lab.touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
create trigger t_touch before update on lab.ideas for each row execute function lab.touch();
create trigger t_touch before update on lab.projects for each row execute function lab.touch();
create trigger t_touch before update on lab.proposals for each row execute function lab.touch();
create trigger t_touch before update on lab.activities for each row execute function lab.touch();
create trigger t_touch before update on lab.reflections for each row execute function lab.touch();

-- 기록은 지우지 않는다(사진 첨부만 예외)
create or replace function lab.no_delete() returns trigger language plpgsql as $$
begin raise exception 'LAB 기록은 지울 수 없어요(%).', tg_table_name using errcode = 'P0001'; end $$;
do $$ declare t text; begin
  foreach t in array array['ideas','projects','proposals','approvals','plans','milestones','activities','checkpoints','results','reflections','assessments','parent_notes','interventions','status_history','ai_sessions','ai_messages','categories'] loop
    execute format('create trigger t_no_delete before delete on lab.%I for each row execute function lab.no_delete()', t);
  end loop;
end $$;

-- 고칠 수 없는 기록: 승인, 계획 버전, 단계 목표, 상태 이력
create or replace function lab.no_update() returns trigger language plpgsql as $$
begin raise exception '이미 남긴 기록은 고칠 수 없어요(%). 새 버전으로 남겨 주세요.', tg_table_name using errcode = 'P0001'; end $$;
create trigger t_no_update before update on lab.approvals for each row execute function lab.no_update();
create trigger t_no_update before update on lab.plans for each row execute function lab.no_update();
create trigger t_no_update before update on lab.milestones for each row execute function lab.no_update();
create trigger t_no_update before update on lab.status_history for each row execute function lab.no_update();
create trigger t_no_update before update on lab.checkpoints for each row execute function lab.no_update();

-- 제출한 제안서는 고칠 수 없다
create or replace function lab.proposal_frozen() returns trigger language plpgsql as $$
begin
  if old.submitted_at is not null then
    raise exception '제출한 제안서는 고칠 수 없어요. 새 버전으로 써 주세요.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger t_frozen before update on lab.proposals for each row execute function lab.proposal_frozen();

-- 단계 이동 규칙 + 동시 진행 2개 제한 + 이력 자동 기록
create or replace function lab.project_status() returns trigger language plpgsql as $$
declare
  actor text := coalesce(nullif(current_setting('lab.actor', true), ''), 'system');
  ok boolean;
  n int;
  active text[] := array['approval','on_hold','planning','execution','checkpoint','finalization','reflection'];
begin
  if tg_op = 'INSERT' then
    if new.status <> 'proposal' then raise exception '새 프로젝트는 제안서 단계에서 시작해요.' using errcode = 'P0001'; end if;
    return new;  -- 첫 이력은 AFTER INSERT 트리거(project_created)가 남긴다(FK 때문)
  end if;
  if new.status = old.status then return new; end if;
  ok := (old.status, new.status) in (
    ('proposal','approval'),
    ('approval','proposal'),('approval','planning'),('approval','rejected'),('approval','on_hold'),
    ('on_hold','approval'),('on_hold','proposal'),('on_hold','planning'),('on_hold','rejected'),
    ('planning','execution'),
    ('execution','checkpoint'),('checkpoint','execution'),
    ('execution','finalization'),('finalization','execution'),
    ('finalization','reflection'),('reflection','done'),
    ('proposal','stopped'),('approval','stopped'),('on_hold','stopped'),('planning','stopped'),
    ('execution','stopped'),('checkpoint','stopped'),('finalization','stopped'),('reflection','stopped'));
  if not ok then
    raise exception '% 단계에서 % 단계로는 갈 수 없어요.', old.status, new.status using errcode = 'P0001';
  end if;
  -- 승인·보류·반려·수정 요청은 부모만, 나머지는 아이만
  if (old.status in ('approval','on_hold') and new.status in ('planning','rejected','on_hold','proposal')) then
    if actor <> 'parent' then raise exception '승인 결정은 부모님만 할 수 있어요.' using errcode = 'P0001'; end if;
  elsif actor not in ('child','system') then
    raise exception '프로젝트 진행은 시윤이만 할 수 있어요.' using errcode = 'P0001';
  end if;
  if new.status = any(active) and not (old.status = any(active)) then
    perform pg_advisory_xact_lock(hashtext('lab.active'));
    select count(*) into n from lab.projects where status = any(active) and id <> new.id;
    if n >= 2 then
      raise exception '동시에 진행할 수 있는 프로젝트는 2개까지예요. 하나를 끝내거나 멈춘 뒤에 시작해 줘.' using errcode = 'P0001';
    end if;
  end if;
  if new.status = 'stopped' then new.stopped_at := now(); end if;
  if new.status = 'done' then new.completed_at := now(); end if;
  insert into lab.status_history (project_id, from_status, to_status, actor, note)
    values (new.id, old.status, new.status, actor, nullif(current_setting('lab.note', true), ''));
  return new;
end $$;
create trigger t_status before insert or update of status on lab.projects for each row execute function lab.project_status();

create or replace function lab.project_created() returns trigger language plpgsql as $$
begin
  insert into lab.status_history (project_id, from_status, to_status, actor)
    values (new.id, null, new.status, coalesce(nullif(current_setting('lab.actor', true), ''), 'system'));
  return new;
end $$;
create trigger t_created after insert on lab.projects for each row execute function lab.project_created();

-- 승인 전에는 계획·활동·점검·결과물을 남길 수 없다
create or replace function lab.require_approved() returns trigger language plpgsql as $$
declare st text;
begin
  select status into st from lab.projects where id = new.project_id;
  if st is null or st not in ('planning','execution','checkpoint','finalization','reflection') then
    raise exception '부모님 승인을 받은 프로젝트만 진행할 수 있어요.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from lab.approvals where project_id = new.project_id and decision = 'approved') then
    raise exception '부모님 승인 기록이 없어요.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger t_approved before insert on lab.plans for each row execute function lab.require_approved();
create trigger t_approved before insert on lab.activities for each row execute function lab.require_approved();
create trigger t_approved before insert on lab.checkpoints for each row execute function lab.require_approved();
create trigger t_approved before insert on lab.results for each row execute function lab.require_approved();

-- 첫 활동 기록 = 실제 시작
create or replace function lab.mark_started() returns trigger language plpgsql as $$
begin
  update lab.projects set started_at = coalesce(new.started_at, now()) where id = new.project_id and started_at is null;
  return new;
end $$;
create trigger t_started after insert on lab.activities for each row execute function lab.mark_started();

-- 브라우저 공개 키로는 아무것도 못 하게: RLS 켜고 정책 없음, 권한 회수
do $$ declare t record; begin
  for t in select tablename from pg_tables where schemaname = 'lab' loop
    execute format('alter table lab.%I enable row level security', t.tablename);
    execute format('revoke all on lab.%I from public, anon, authenticated', t.tablename);
  end loop;
end $$;
