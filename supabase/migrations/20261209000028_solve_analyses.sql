-- 풀이 분석 기준(지향 12/8): 수학·과학 사진/서술형 AI 판독 결과의 문항별 분석을 따로 쌓아
-- 주간·월간 보고서가 참고한다. ai_outputs(photo_assist/essay_assist)의 items[].analysis가
-- 들어오면 트리거가 이 표에 한 줄씩 옮긴다(처리 경로가 SQL이든 api worker.submit이든 같음).
-- 정답 여부(answer_correct)와 사고 과정 타당성(reasoning)은 따로 평가한다. 기준: docs/AI_처리지침.md
create table if not exists solve_analyses (
  id uuid primary key default gen_random_uuid(),
  ai_output_id uuid not null references ai_outputs(id) on delete cascade,
  subject text,
  question_id uuid references questions(id) on delete set null,
  attempt_id uuid references attempts(id) on delete set null,
  attempt_answer_id uuid references attempt_answers(id) on delete set null,
  attempt_kind text,                 -- first(최초 풀이) / retry·review(재도전)
  solved_on date,                    -- 제출일(서울)
  answer_correct boolean,            -- 정답 여부
  reasoning text check (reasoning in ('타당','부분','부족','판단불가')),  -- 사고 과정 타당성
  a jsonb not null,                  -- 기준 항목 전체
  created_at timestamptz not null default now()
);
create index if not exists solve_analyses_on on solve_analyses(solved_on);
create index if not exists solve_analyses_q on solve_analyses(question_id);
alter table solve_analyses enable row level security;

create or replace function solve_analyses_from_output() returns trigger language plpgsql set search_path = public as $$
declare it jsonb; v_aa uuid; v_q uuid; v_at uuid; v_kind text; v_on date;
begin
  if new.feature not in ('photo_assist','essay_assist') or jsonb_typeof(new.output->'items') is distinct from 'array' then return new; end if;
  for it in select * from jsonb_array_elements(new.output->'items') loop
    continue when jsonb_typeof(it->'analysis') is distinct from 'object';
    v_aa := null; v_kind := null; v_on := null;
    v_q := nullif(it->>'question_id','')::uuid;
    v_at := nullif(new.target->>'attempt_id','')::uuid;
    if nullif(it->>'attempt_answer_id','') is not null then
      select id, attempt_id, coalesce(v_q, question_id) into v_aa, v_at, v_q from attempt_answers where id = (it->>'attempt_answer_id')::uuid;
    end if;
    if v_at is not null then
      select kind, (coalesce(submitted_at, created_at) at time zone 'Asia/Seoul')::date into v_kind, v_on from attempts where id = v_at;
    end if;
    insert into solve_analyses(ai_output_id, subject, question_id, attempt_id, attempt_answer_id, attempt_kind, solved_on, answer_correct, reasoning, a)
    values (new.id, (select subject from questions where id = v_q), v_q, v_at, v_aa, v_kind,
            coalesce(v_on, (new.created_at at time zone 'Asia/Seoul')::date),
            coalesce((it->'analysis'->>'answer_correct')::boolean, (it->>'suggest_correct')::boolean),
            case when it->'analysis'->>'reasoning' in ('타당','부분','부족','판단불가') then it->'analysis'->>'reasoning' end,
            it->'analysis');
  end loop;
  return new;
end $$;

create or replace trigger solve_analyses_ins after insert on ai_outputs for each row execute function solve_analyses_from_output();
