-- 시윤랩 발명 연구소 Phase 2: 기존 제품 조사 · 설계(버전) · 제작 기록 · 실험(회차) · 개선 이력 · 부모 안전 확인
-- 새 표만 추가한다. 기존 표와 기록은 건드리지 않는다. inv 함수만 읽고 쓴다(REST 노출 없음).
-- 원칙: 설계·실험 회차는 고치지 않고 새 버전/새 회차로 쌓는다. 전기·열·날카로운 도구가 표시된 설계·실험은
--       부모 '안전 확인' 전에는 제작 기록·실험 회차를 남길 수 없다(DB가 막음). 부모는 결정하지 않고 안전만 확인한다.

-- 기존 제품·방법·원리 조사. sure = checked(출처 있음) / guess(아직 확인 안 한 생각)
create table lab.inv_research (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.inv_projects(id),
  kind text not null default 'product' check (kind in ('product','method','principle')),
  name text not null check (length(name) between 1 and 80),
  what text,          -- 무엇이고 어떻게 작동해?
  strengths text,     -- 좋은 점
  limits text,        -- 한계·못 푸는 문제
  difference text,    -- 내 아이디어와 다른 점
  source_url text,
  source_note text,   -- 어디서 봤어(책·가게·영상·사람)
  sure text not null default 'guess' check (sure in ('checked','guess')),
  author text not null default 'child' check (author in ('child','ai','parent')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sure = 'guess' or coalesce(source_url, source_note) is not null)
);

-- 설계: 프로젝트마다 버전으로 쌓인다(고치면 새 버전, 예전 것은 그대로)
create table lab.inv_designs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.inv_projects(id),
  idea_id uuid references lab.inv_ideas(id),
  version int not null,
  title text not null check (length(title) between 1 and 80),
  how text,                                    -- 작동 원리
  parts jsonb not null default '[]'::jsonb,    -- [{name, role}] 부품과 하는 일
  materials jsonb not null default '[]'::jsonb,-- [{name, qty}]
  steps jsonb not null default '[]'::jsonb,    -- ["순서1", ...]
  expected_problems text,
  difficulty text check (difficulty in ('easy','normal','hard')),
  hazards text[] not null default '{}' check (hazards <@ array['electric','heat','sharp','other']::text[]),
  hazard_note text,
  change_reason text,
  author text not null default 'child' check (author in ('child','ai','parent')),
  created_at timestamptz not null default now(),
  unique (project_id, version)
);

-- 실험 설계(목적·가설·방법·비교 기준·잴 것) + 결과 정리
create table lab.inv_experiments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.inv_projects(id),
  design_id uuid references lab.inv_designs(id),
  title text not null check (length(title) between 1 and 80),
  purpose text,
  hypothesis text,
  method text,
  compare text,        -- 비교 기준(예: 지금 쓰는 방법 vs 내 발명품)
  measures text,       -- 잴 것
  hazards text[] not null default '{}' check (hazards <@ array['electric','heat','sharp','other']::text[]),
  result text,         -- 실험 결과(여러 회차를 보고 정리)
  interpretation text, -- 결과 해석
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 부모 안전 확인(설계 또는 실험). 최신 줄이 효력. 고치지 않고 새 줄로.
create table lab.inv_safety (
  id uuid primary key default gen_random_uuid(),
  design_id uuid references lab.inv_designs(id),
  experiment_id uuid references lab.inv_experiments(id),
  decision text not null check (decision in ('ok','hold')),
  note text,
  author text not null default 'parent' check (author = 'parent'),
  created_at timestamptz not null default now(),
  check ((design_id is null) <> (experiment_id is null))
);

-- 제작 기록(날마다 한 줄). 고칠 수 있지만 지울 수 없다.
create table lab.inv_builds (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.inv_projects(id),
  design_id uuid not null references lab.inv_designs(id),
  work_on date not null default (now() at time zone 'Asia/Seoul')::date,
  did text not null check (length(did) between 1 and 2000), -- 오늘 한 일
  materials text,
  problem text,
  solution text,
  finished boolean not null default false,
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 실험 회차: 고치지 않는다(다시 하면 새 회차)
create table lab.inv_trials (
  id uuid primary key default gen_random_uuid(),
  experiment_id uuid not null references lab.inv_experiments(id),
  round int not null,
  done_on date not null default (now() at time zone 'Asia/Seoul')::date,
  conditions text,
  observation text not null check (length(observation) >= 1),
  measurements jsonb not null default '[]'::jsonb, -- [{item, mine, base, unit}] base = 비교 대상(기존 방법)
  unexpected text,
  cause_guess text,
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  unique (experiment_id, round)
);

-- 개선: 이전 설계 → 새 설계 버전 연결, 바꾼 부분·이유·예상 효과, 다시 실험한 결과
create table lab.inv_improvements (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references lab.inv_projects(id),
  from_design_id uuid not null references lab.inv_designs(id),
  to_design_id uuid not null references lab.inv_designs(id),
  changed text not null,
  reason text not null,
  expected text,
  retest_experiment_id uuid references lab.inv_experiments(id),
  retest_note text,
  author text not null default 'child' check (author = 'child'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on lab.inv_research (project_id);
create index on lab.inv_designs (project_id, version desc);
create index on lab.inv_experiments (project_id);
create index on lab.inv_safety (design_id, created_at desc);
create index on lab.inv_safety (experiment_id, created_at desc);
create index on lab.inv_builds (project_id, work_on);
create index on lab.inv_trials (experiment_id, round);
create index on lab.inv_improvements (project_id);

-- ---------- 규칙 ----------
create trigger t_touch before update on lab.inv_research for each row execute function lab.touch();
create trigger t_touch before update on lab.inv_experiments for each row execute function lab.touch();
create trigger t_touch before update on lab.inv_builds for each row execute function lab.touch();
create trigger t_touch before update on lab.inv_improvements for each row execute function lab.touch();
do $$ declare t text; begin
  foreach t in array array['inv_research','inv_designs','inv_experiments','inv_safety','inv_builds','inv_trials','inv_improvements'] loop
    execute format('create trigger t_no_delete before delete on lab.%I for each row execute function lab.no_delete()', t);
  end loop;
end $$;
create trigger t_no_update before update on lab.inv_designs for each row execute function lab.no_update();
create trigger t_no_update before update on lab.inv_trials for each row execute function lab.no_update();
create trigger t_no_update before update on lab.inv_safety for each row execute function lab.no_update();

-- 위험 표시가 있으면 부모 안전 확인(최신이 ok)이 있어야 제작 기록·실험 회차를 남길 수 있다
create or replace function lab.inv_safe_ok(p_design uuid, p_experiment uuid) returns boolean language sql stable as $$
  select case
    when p_design is not null then
      (select cardinality(hazards) = 0 from lab.inv_designs where id = p_design)
      or coalesce((select decision = 'ok' from lab.inv_safety where design_id = p_design order by created_at desc limit 1), false)
    else
      (select cardinality(hazards) = 0 from lab.inv_experiments where id = p_experiment)
      or coalesce((select decision = 'ok' from lab.inv_safety where experiment_id = p_experiment order by created_at desc limit 1), false)
  end
$$;
create or replace function lab.inv_build_guard() returns trigger language plpgsql as $$
begin
  if not lab.inv_safe_ok(new.design_id, null) then
    raise exception '전기·열·날카로운 도구를 쓰는 설계야. 어른이 안전 확인을 해 줘야 만들기를 시작할 수 있어.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from lab.inv_designs d where d.id = new.design_id and d.project_id = new.project_id) then
    raise exception '이 프로젝트의 설계가 아니야.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger t_guard before insert on lab.inv_builds for each row execute function lab.inv_build_guard();
create or replace function lab.inv_trial_guard() returns trigger language plpgsql as $$
declare d uuid;
begin
  select design_id into d from lab.inv_experiments where id = new.experiment_id;
  if not lab.inv_safe_ok(null, new.experiment_id) or (d is not null and not lab.inv_safe_ok(d, null)) then
    raise exception '위험할 수 있는 실험이야. 어른이 안전 확인을 해 줘야 실험 기록을 남길 수 있어.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger t_guard before insert on lab.inv_trials for each row execute function lab.inv_trial_guard();

-- 첨부 위치 이름은 Phase 1에서 이미 추가함(inv_research, inv_design, inv_build, inv_trial, inv_improvement)

do $$ declare t text; begin
  foreach t in array array['inv_research','inv_designs','inv_experiments','inv_safety','inv_builds','inv_trials','inv_improvements'] loop
    execute format('alter table lab.%I enable row level security', t);
    execute format('revoke all on lab.%I from public, anon, authenticated', t);
  end loop;
end $$;
revoke all on function lab.inv_safe_ok(uuid, uuid) from public, anon, authenticated;
