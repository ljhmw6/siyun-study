-- 시윤랩 발명 연구소 Phase 3: AI 발명 코치(늦은 답변).
-- 흐름: 시윤이 '코치한테 봐 달라고 하기' → waiting(요청 당시 기록을 context로 보관)
--       → 지향 "AI 요청 처리해줘" → Claude가 draft 작성(drafted, author ai) → 부모 승인(approved) 뒤에만 아이에게 보임.
-- AI는 대신 쓰지 않는다: 답은 질문 위주, 사실(출처)과 추측을 나눠 facts에 적는다. 처리 지침: docs/AI_처리지침.md 3장.
create table lab.inv_coach (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references lab.inv_projects(id),
  target_kind text not null check (target_kind in ('problem','idea','research','design','experiment','project')),
  target_id uuid not null,
  kind text not null check (kind in ('problem','idea','research','design','experiment','improve','question')),
  question text check (length(question) <= 1000),   -- 시윤이가 덧붙인 질문(없어도 됨)
  context jsonb not null default '{}'::jsonb,         -- 요청 당시 시윤이 기록(나중에 고쳐도 무엇을 보고 답했는지 남김)
  status text not null default 'waiting' check (status in ('waiting','drafted','approved','rejected')),
  answer text,                                        -- AI 답(질문 위주, 반말)
  facts jsonb not null default '[]'::jsonb,           -- [{text, sure:'fact'|'guess', source?}] 사실·추측 구분
  questions jsonb not null default '[]'::jsonb,       -- 생각해 볼 질문
  next_checks jsonb not null default '[]'::jsonb,     -- (실험) 다음에 확인할 것
  author text not null default 'ai' check (author = 'ai'),
  parent_note text,                                   -- 부모가 반려하거나 덧붙인 말(아이에게는 안 보임)
  created_at timestamptz not null default now(),
  drafted_at timestamptz,
  decided_at timestamptz,
  seen_at timestamptz
);
create index on lab.inv_coach (status, created_at);
create index on lab.inv_coach (target_id);
create trigger t_no_delete before delete on lab.inv_coach for each row execute function lab.no_delete();

-- 상태 순서: waiting → drafted → approved|rejected. 승인 뒤엔 답을 못 고친다.
create or replace function lab.inv_coach_flow() returns trigger language plpgsql as $$
begin
  if old.status in ('approved','rejected') and (new.answer is distinct from old.answer or new.facts is distinct from old.facts or new.questions is distinct from old.questions or new.status <> old.status) then
    raise exception '이미 결정한 코치 답은 바꿀 수 없어요.' using errcode = 'P0001';
  end if;
  if new.status = 'approved' and (new.answer is null or length(trim(new.answer)) = 0) then
    raise exception '답이 비어 있으면 승인할 수 없어요.' using errcode = 'P0001';
  end if;
  if new.status = 'drafted' and old.status = 'waiting' then new.drafted_at := now(); end if;
  if new.status in ('approved','rejected') and old.status <> new.status then new.decided_at := now(); end if;
  return new;
end $$;
create trigger t_flow before update on lab.inv_coach for each row execute function lab.inv_coach_flow();

alter table lab.inv_coach enable row level security;
revoke all on lab.inv_coach from public, anon, authenticated;
