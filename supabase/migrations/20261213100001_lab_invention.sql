-- 시윤랩 발명 연구소(Invention Lab) Phase 1: 발명 프로젝트·문제 발견 노트·아이디어(버전)·활동 이력·2027 로드맵
-- 기존 lab 표(탐구 프로젝트)는 건드리지 않는다. 새 표는 모두 lab.inv_* 이고, lab 함수만 읽고 쓴다(REST 노출 없음).
-- 되돌리기(지향 실행): /mnt/project-files/siyun/db/발명연구소_되돌리기.sql

-- 발명 프로젝트. 부모 승인 단계 없음(지향 12/13 결정). 상태는 시윤이가 직접 바꾼다.
create table lab.inv_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 80),
  field text not null default 'unknown' check (field in ('life','science','robot','structure','creative','unknown')),
  problem text,          -- 발견한 문제
  place text,            -- 문제를 발견한 장소·상황
  cause text,            -- 문제가 생기는 원인
  why text,              -- 해결하고 싶은 이유
  status text not null default 'idea' check (status in ('idea','research','design','build','test','improve','done','on_hold')),
  hold_from text,        -- 보류 전 상태(다시 시작할 때 돌아갈 곳)
  final_idea_id uuid,    -- 시윤이가 고른 최종 아이디어
  final_reason text,     -- 고른 이유
  completed_at timestamptz,
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 문제 발견 노트(kind problem) + 기존 발명품 관찰(kind observe). 프로젝트 없이 먼저 쓰고 나중에 연결.
create table lab.inv_problems (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'problem' check (kind in ('problem','observe')),
  title text not null check (length(title) between 1 and 80),
  situation text,         -- 어떤 상황에서 발견했나 / (관찰) 어디서 봤나
  discomfort text,        -- 무엇이 불편했나 / (관찰) 어떤 불편을 해결하나
  why_uncomfortable text, -- 왜 불편하다고 생각했나 / (관찰) 어떻게 작동하는 것 같나
  who text,               -- 누가 겪나
  frequency text check (frequency in ('daily','weekly','sometimes','rarely')),
  current_solution text,  -- 지금은 어떻게 해결하나
  limits text,            -- 기존 방법의 한계 / (관찰) 아쉬운 점
  my_reason text,         -- 내가 해결하고 싶은 이유
  project_id uuid references lab.inv_projects(id),
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 아이디어: 문제(노트) 또는 프로젝트에 붙는다. 내용은 버전 표에 쌓이고 덮어쓰지 않는다.
create table lab.inv_ideas (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references lab.inv_projects(id),
  problem_id uuid references lab.inv_problems(id),
  status text not null default 'active' check (status in ('active','dropped')),
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (project_id is not null or problem_id is not null)
);
alter table lab.inv_projects add constraint inv_projects_final_fk foreign key (final_idea_id) references lab.inv_ideas(id);

create table lab.inv_idea_versions (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references lab.inv_ideas(id),
  version int not null,
  title text not null check (length(title) between 1 and 80),
  how text,              -- 어떻게 작동해?
  principle text,        -- 왜 이 방법으로 해결돼?(원리)
  risk text,             -- 예상과 다르게 될 수 있는 점
  -- 6가지 기준 스스로 검토: {solves|different|principle|buildable|safe|improvable: {level:'good'|'unsure'|'weak', note}}
  review jsonb not null default '{}'::jsonb,
  change_reason text,    -- 2번째 버전부터: 왜 바꿨는지
  author text not null default 'child' check (author in ('child','ai','parent')),
  created_at timestamptz not null default now(),
  unique (idea_id, version)
);

-- 활동 이력(대시보드 '최근 활동'·나의 발명 기록·나중 보고서의 뼈대). 상태 변경은 트리거가 남긴다.
create table lab.inv_events (
  id bigserial primary key,
  project_id uuid references lab.inv_projects(id),
  kind text not null,      -- created, status, problem_add, problem_link, idea_add, idea_version, idea_drop, idea_restore, final_pick, edit
  ref_id uuid,
  from_status text,
  to_status text,
  note text,
  actor text not null default 'child' check (actor in ('child','parent','ai','system')),
  created_at timestamptz not null default now()
);

-- 2027 운영 계획(지시서 15장). goals: [{key, label, target?, metric?}] metric이 있으면 실제 기록 수로 채운다.
create table lab.inv_roadmap (
  id serial primary key,
  plan text not null,
  stage int not null,
  title text not null,
  period_from date not null,
  period_to date not null,
  goals jsonb not null default '[]'::jsonb,
  note text,
  unique (plan, stage)
);

create index on lab.inv_problems (created_at desc);
create index on lab.inv_problems (project_id);
create index on lab.inv_ideas (project_id);
create index on lab.inv_ideas (problem_id);
create index on lab.inv_idea_versions (idea_id, version desc);
create index on lab.inv_events (project_id, id desc);
create index on lab.inv_events (id desc);

-- ---------- 규칙 ----------
create trigger t_touch before update on lab.inv_projects for each row execute function lab.touch();
create trigger t_touch before update on lab.inv_problems for each row execute function lab.touch();
create trigger t_touch before update on lab.inv_ideas for each row execute function lab.touch();
do $$ declare t text; begin
  foreach t in array array['inv_projects','inv_problems','inv_ideas','inv_idea_versions','inv_events','inv_roadmap'] loop
    execute format('create trigger t_no_delete before delete on lab.%I for each row execute function lab.no_delete()', t);
  end loop;
end $$;
-- 아이디어 버전과 활동 이력은 고칠 수 없다(새 버전으로)
create trigger t_no_update before update on lab.inv_idea_versions for each row execute function lab.no_update();
create trigger t_no_update before update on lab.inv_events for each row execute function lab.no_update();

-- 상태 변경: 시윤이만(부모는 바꿀 수 없음), 이력 자동 기록. 완료는 최종 아이디어가 있어야.
create or replace function lab.inv_project_status() returns trigger language plpgsql as $$
declare actor text := coalesce(nullif(current_setting('lab.actor', true), ''), 'system');
begin
  if tg_op = 'INSERT' then
    if new.status <> 'idea' then raise exception '새 발명 프로젝트는 아이디어 구상 단계에서 시작해.' using errcode = 'P0001'; end if;
    return new;
  end if;
  if new.status = old.status then return new; end if;
  if actor not in ('child','system') then
    raise exception '발명 프로젝트 단계는 시윤이만 바꿀 수 있어요.' using errcode = 'P0001';
  end if;
  if new.status = 'done' and new.final_idea_id is null then
    raise exception '최종 아이디어를 먼저 골라야 완료할 수 있어.' using errcode = 'P0001';
  end if;
  if new.status = 'on_hold' then new.hold_from := old.status; end if;
  if new.status = 'done' then new.completed_at := now(); end if;
  if old.status = 'done' then new.completed_at := null; end if;
  insert into lab.inv_events (project_id, kind, from_status, to_status, note, actor)
    values (new.id, 'status', old.status, new.status, nullif(current_setting('lab.note', true), ''), case when actor = 'child' then 'child' else 'system' end);
  return new;
end $$;
create trigger t_status before insert or update of status on lab.inv_projects for each row execute function lab.inv_project_status();

create or replace function lab.inv_project_created() returns trigger language plpgsql as $$
begin
  insert into lab.inv_events (project_id, kind, to_status, actor) values (new.id, 'created', new.status, 'child');
  return new;
end $$;
create trigger t_created after insert on lab.inv_projects for each row execute function lab.inv_project_created();

-- 최종 아이디어는 그 프로젝트(또는 프로젝트의 문제 노트)에 붙은 살아 있는 아이디어여야 한다
create or replace function lab.inv_final_check() returns trigger language plpgsql as $$
begin
  if new.final_idea_id is not null and new.final_idea_id is distinct from old.final_idea_id then
    if not exists (select 1 from lab.inv_ideas i where i.id = new.final_idea_id and i.status = 'active' and i.project_id = new.id) then
      raise exception '이 프로젝트의 아이디어만 최종으로 고를 수 있어.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
create trigger t_final before update of final_idea_id on lab.inv_projects for each row execute function lab.inv_final_check();

-- 첨부: 발명용 위치 추가(Phase 2 것도 미리). 기존 값은 그대로.
alter table lab.attachments drop constraint if exists attachments_owner_kind_check;
alter table lab.attachments add constraint attachments_owner_kind_check check (owner_kind in (
  'idea','proposal','activity','checkpoint','result','reflection',
  'inv_problem','inv_idea','inv_research','inv_design','inv_build','inv_trial','inv_improvement'));
alter table lab.attachments add column if not exists inv_project_id uuid references lab.inv_projects(id);
alter table lab.attachments add column if not exists drawing boolean not null default false; -- 화면 그림판으로 그린 것

-- 브라우저 공개 키로는 못 읽게
do $$ declare t text; begin
  foreach t in array array['inv_projects','inv_problems','inv_ideas','inv_idea_versions','inv_events','inv_roadmap'] loop
    execute format('alter table lab.%I enable row level security', t);
    execute format('revoke all on lab.%I from public, anon, authenticated', t);
  end loop;
end $$;
revoke all on sequence lab.inv_events_id_seq, lab.inv_roadmap_id_seq from public, anon, authenticated;

-- ---------- 2027 시윤 발명 프로젝트(운영 계획) ----------
insert into lab.inv_roadmap (plan, stage, title, period_from, period_to, goals, note) values
('2027 시윤 발명 프로젝트', 1, '발명 흥미 탐색', '2026-12-01', '2027-01-31',
 '[{"key":"problems","label":"생활 속 불편함 발견","target":10,"metric":"problems"},
   {"key":"observes","label":"기존 발명품 관찰","target":10,"metric":"observes"},
   {"key":"ideas","label":"아이디어 구상","target":3,"metric":"ideas"},
   {"key":"model","label":"간단한 모형 제작","target":1,"metric":"builds"}]',
 '발명 분야를 미리 정하지 않고 여러 가지를 경험해 보기'),
('2027 시윤 발명 프로젝트', 2, '발명 유형 확인', '2027-01-01', '2027-02-28',
 '[{"key":"types","label":"생활 발명 · 과학 원리 활용 · 로봇·AI 메이커 · 구조·설계 · 창의적 문제해결 중 실제로 해 본 유형","metric":"fields"}]',
 '흥미 유형은 점수로 정하지 않고 실제 활동 기록으로 판단'),
('2027 시윤 발명 프로젝트', 3, '대회 및 프로젝트 선택', '2027-02-01', '2027-03-31',
 '[{"key":"contest","label":"개인 발명대회 또는 팀 창의력 대회 정하기"},
   {"key":"pick","label":"발명 프로젝트 고르기"},
   {"key":"research","label":"기존 기술·제품 조사"},
   {"key":"plan","label":"제작 계획 세우기"}]', null),
('2027 시윤 발명 프로젝트', 4, '실제 발명품 제작', '2027-03-01', '2027-06-30',
 '[{"key":"design","label":"설계"},{"key":"build","label":"제작"},{"key":"test","label":"실험"},{"key":"verify","label":"검증"},{"key":"improve","label":"개선"}]', null),
('2027 시윤 발명 프로젝트', 5, '대회 참가 및 결과 정리', '2027-06-01', '2027-08-31',
 '[{"key":"enter","label":"알맞은 대회에 출품"},{"key":"present","label":"발표·심사 준비"},{"key":"report","label":"최종 보고서 쓰기"},{"key":"next","label":"다음 발명 주제 찾기"}]', null);
