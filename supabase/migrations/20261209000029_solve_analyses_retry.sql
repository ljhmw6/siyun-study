-- 오답 다시 풀기(재도전·보충·복습)도 같은 기준으로 분석(지향 12/9).
-- 재도전 판독이 들어오면 wrong_item_id를 함께 저장하고, 그 오답의 최초 풀이 분석 줄에
-- retry_result·correction을 채워 넣어 보고서가 한 줄로도 흐름을 볼 수 있게 한다.
alter table solve_analyses add column if not exists wrong_item_id uuid references wrong_items(id) on delete set null;
create index if not exists solve_analyses_w on solve_analyses(wrong_item_id);

create or replace function solve_analyses_from_output() returns trigger language plpgsql set search_path = public as $$
declare it jsonb; v_aa uuid; v_q uuid; v_at uuid; v_kind text; v_on date; v_w uuid; v_first uuid;
begin
  if new.feature not in ('photo_assist','essay_assist') or jsonb_typeof(new.output->'items') is distinct from 'array' then return new; end if;
  for it in select * from jsonb_array_elements(new.output->'items') loop
    continue when jsonb_typeof(it->'analysis') is distinct from 'object';
    v_aa := null; v_kind := null; v_on := null; v_w := null; v_first := null;
    v_q := nullif(it->>'question_id','')::uuid;
    v_at := nullif(new.target->>'attempt_id','')::uuid;
    if nullif(it->>'attempt_answer_id','') is not null then
      select id, attempt_id, coalesce(v_q, question_id) into v_aa, v_at, v_q from attempt_answers where id = (it->>'attempt_answer_id')::uuid;
    end if;
    if v_at is not null then
      select kind, (coalesce(submitted_at, created_at) at time zone 'Asia/Seoul')::date, wrong_item_id into v_kind, v_on, v_w from attempts where id = v_at;
    end if;
    if v_aa is null and v_at is not null and v_q is not null then
      select id into v_aa from attempt_answers where attempt_id = v_at and question_id = v_q limit 1;
    end if;
    if v_w is null and v_aa is not null then select id into v_w from wrong_items where first_answer_id = v_aa limit 1; end if;
    insert into solve_analyses(ai_output_id, subject, question_id, attempt_id, attempt_answer_id, attempt_kind, solved_on, answer_correct, reasoning, a, wrong_item_id)
    values (new.id, (select subject from questions where id = v_q), v_q, v_at, v_aa, v_kind,
            coalesce(v_on, (new.created_at at time zone 'Asia/Seoul')::date),
            coalesce((it->'analysis'->>'answer_correct')::boolean, (it->>'suggest_correct')::boolean),
            case when it->'analysis'->>'reasoning' in ('타당','부분','부족','판단불가') then it->'analysis'->>'reasoning' end,
            it->'analysis', v_w);
    -- 재도전이면 최초 풀이 분석 줄에 결과를 이어 붙임
    if v_kind in ('retry','remedial','review') and v_w is not null then
      select first_answer_id into v_first from wrong_items where id = v_w;
      update solve_analyses set a = a || jsonb_strip_nulls(jsonb_build_object(
          'retry_result', case when coalesce((it->'analysis'->>'answer_correct')::boolean, (it->>'suggest_correct')::boolean) then '정답' else '오답' end,
          'correction', it->'analysis'->'correction', 'retry_on', coalesce(v_on, current_date), 'retry_kind', v_kind)),
        wrong_item_id = v_w
      where attempt_kind = 'first' and (attempt_answer_id = v_first or (v_first is null and wrong_item_id = v_w));
    end if;
  end loop;
  return new;
end $$;

-- 기존 줄의 wrong_item_id 채우기
update solve_analyses s set wrong_item_id = w.id from wrong_items w where s.wrong_item_id is null and w.first_answer_id = s.attempt_answer_id;
