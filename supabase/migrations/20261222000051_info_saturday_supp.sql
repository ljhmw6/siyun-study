-- 정보 주간 보충(지향 12/22): 그 주(월~일, 서울) 확인 문제 첫 시도 정답률이 80% 미만이면 토요일에 '정보 보충' 칸을 만든다.
-- 보충 = 그 주 학습 자료 다시 보기(개념·같이 풀기) + Claude가 새로 만든 확인 문제. 매주 토요일 0시 예약 작업이 아래 두 함수를 부른다.
--   1) select info_week_stat('<그 주 월요일>')  → 정답률·틀린 개념·틀린 문제(새 문제 만들 재료)
--   2) select info_make_supplement('<그 주 월요일>', '<문제 json>') → 보충 회차·문제·토요일 칸 생성(바로 승인)
alter table info_lessons add column if not exists supp_week date;  -- 보충 회차면 그 주 월요일, 정규 회차는 null
create unique index if not exists info_lessons_supp_week on info_lessons(supp_week) where supp_week is not null;

insert into app_settings(key, value) values ('info_supp', '{"on": true, "pass": 80}')
on conflict (key) do nothing;

-- 그 주에 확인 문제를 다 푼 정규 회차들의 첫 시도 정답률
create or replace function info_week_stat(p_week date) returns jsonb language sql stable as $$
  with wk as (select (p_week - ((extract(isodow from p_week)::int) - 1))::date as mon),
  runs as (
    select l.id, l.lesson_number, l.week_no, l.kind, l.title, l.unit_id, p.quiz, p.quiz_correct, p.quiz_total, p.attempt_id
    from info_progress p join info_lessons l on l.id = p.lesson_id, wk
    where not p.is_review and l.supp_week is null and p.quiz_done_at is not null
      and (p.quiz_done_at at time zone 'Asia/Seoul')::date between wk.mon and wk.mon + 6
  ),
  wrong as (
    select r.lesson_number, q.id, q.prompt, q.choices, q.data->>'concept' as concept,
           (r.quiz -> q.id::text -> 'tries' -> 0 -> 'answer') as child_answer, k.answer as key, k.explanation
    from runs r join questions q on q.unit_id = r.unit_id and q.qtype <> 'essay'
    left join question_keys k on k.question_id = q.id
    where (r.quiz -> q.id::text ->> 'correct_first') = 'false'
  )
  select jsonb_build_object(
    'week_start', (select mon from wk),
    'saturday', (select mon + 5 from wk),
    'lessons', coalesce((select jsonb_agg(jsonb_build_object('n', lesson_number, 'week', week_no, 'kind', kind, 'title', title, 'correct', quiz_correct, 'total', quiz_total) order by lesson_number) from runs), '[]'),
    'correct', coalesce((select sum(quiz_correct) from runs), 0),
    'total', coalesce((select sum(quiz_total) from runs), 0),
    'rate', (select round(100.0 * sum(quiz_correct) / nullif(sum(quiz_total), 0)) from runs),
    'pass', coalesce((select (value->>'pass')::int from app_settings where key = 'info_supp'), 80),
    'on', coalesce((select (value->>'on')::boolean from app_settings where key = 'info_supp'), true),
    'needs_supp', coalesce((select sum(quiz_total) > 0 and 100.0 * sum(quiz_correct) / sum(quiz_total) < coalesce((select (value->>'pass')::int from app_settings where key = 'info_supp'), 80) from runs), false),
    'already', exists(select 1 from info_lessons, wk where supp_week = wk.mon),
    'wrong', coalesce((select jsonb_agg(jsonb_build_object('lesson', lesson_number, 'prompt', prompt, 'choices', choices, 'concept', concept, 'child_answer', child_answer, 'key', key, 'explanation', explanation)) from wrong), '[]'),
    'wrong_concepts', coalesce((select jsonb_agg(distinct concept) from wrong where concept is not null), '[]')
  )
$$;

-- 보충 회차 만들기. p_qs = [{qtype, prompt, choices?, level, concept, text?, form?, tiles?, cats?, answer?|map?|accept?, expl}]
-- (scripts/push_info.py·content/info_w1_2.py 문제 모양과 같음. 확인 문제만, 생각 쓰기 없음)
create or replace function info_make_supplement(p_week date, p_qs jsonb) returns jsonb language plpgsql as $$
declare
  st jsonb := info_week_stat(p_week);
  mon date := (st->>'week_start')::date;
  sat date := mon + 5;
  idx int := ((mon - date '2026-12-21') / 7) + 1;
  uid uuid; lid uuid; qid uuid; x jsonb; data jsonb; ans jsonb; i int := 0;
  secs jsonb; kinds text[]; titles text;
begin
  if not (st->>'on')::boolean then raise exception '정보 보충이 꺼져 있음(app_settings info_supp)'; end if;
  if not (st->>'needs_supp')::boolean then raise exception '보충 필요 없음(정답률 %, 푼 문제 %)', st->>'rate', st->>'total'; end if;
  if (st->>'already')::boolean then raise exception '이 주 보충이 이미 있음'; end if;
  if jsonb_typeof(p_qs) <> 'array' or jsonb_array_length(p_qs) < 6 or jsonb_array_length(p_qs) > 12 then raise exception '문제는 6~12개'; end if;

  select array_agg(distinct l.kind), string_agg(l.lesson_number || '회차 ' || l.title, ' · ' order by l.lesson_number)
    into kinds, titles
    from info_lessons l where l.lesson_number in (select (e->>'n')::int from jsonb_array_elements(st->'lessons') e);

  -- 학습 자료 다시 보기: 그 주 회차들의 설명·같이 풀기를 그대로 앞에 둔다(회차 순서대로)
  select jsonb_build_array(jsonb_build_object('key', 'story', 'title', '이번 주 다시 공부', 'blocks', jsonb_build_array(
           jsonb_build_object('t', 'story', 'title', '이번 주 확인 문제 정답률 ' || (st->>'rate') || '%',
             'body', '80%가 안 돼서 토요일에 한 번 더 공부하는 날이야. 이번 주에 배운 내용(' || titles || ')을 천천히 다시 읽고, 처음 보는 새 문제를 풀어 보자. 서두르지 말고 문제를 끝까지 읽고 답하기!'))))
         || coalesce(jsonb_agg(s || jsonb_build_object('title', l.lesson_number || '회차 · ' || coalesce(s->>'title', '')) order by l.lesson_number, o), '[]')
    into secs
    from info_lessons l, jsonb_array_elements(l.sections) with ordinality as t(s, o)
    where l.lesson_number in (select (e->>'n')::int from jsonb_array_elements(st->'lessons') e);

  insert into units(subject, seq, code, title, area, source, status)
  values ('info', 100 + idx, 'INFO-S' || lpad(idx::text, 2, '0'), idx || '주 보충 · 학습 자료 다시 공부', '보충', 'claude', 'confirmed') returning id into uid;

  insert into info_lessons(lesson_number, week_no, kind, part_title, title, objectives, sections, source_ref, unit_id, review_status, supp_week)
  values (100 + idx, idx, case when 'math' = any(kinds) then 'math' else 'python' end, '토요일 보충', '이번 주 다시 공부',
          jsonb_build_array('이번 주에 배운 내용을 다시 읽고 설명할 수 있다', '처음 보는 문제에서도 개념을 써서 답할 수 있다'),
          secs, '자동 보충(정답률 ' || (st->>'rate') || '%)', uid, 'approved', mon)
  returning id into lid;

  for x in select * from jsonb_array_elements(p_qs) loop
    i := i + 1;
    data := jsonb_strip_nulls(jsonb_build_object('lesson', 100 + idx, 'supp', true, 'level', coalesce(x->>'level', 'apply'), 'concept', x->>'concept',
              'text', x->'text', 'form', x->'form', 'tiles', x->'tiles', 'categories', x->'cats'));
    ans := case x->>'qtype' when 'mc' then jsonb_build_object('correct', x->'answer')
                            when 'classify' then jsonb_build_object('map', x->'map')
                            else jsonb_build_object('accept', x->'accept') end;
    if x->>'qtype' not in ('mc', 'short', 'classify') then raise exception '문제 %: qtype은 mc/short/classify만', i; end if;
    if ans = jsonb_build_object('correct', null) or ans = jsonb_build_object('map', null) or ans = jsonb_build_object('accept', null) then raise exception '문제 %: 정답 없음', i; end if;
    insert into questions(subject, unit_id, stage, qtype, skill, prompt, choices, data, origin, review_status, seq, difficulty)
    values ('info', uid, case coalesce(x->>'level', 'apply') when 'basic' then 'concept_check' when 'think' then 'applied' else 'basic' end,
            x->>'qtype', x->>'concept', x->>'prompt', x->'choices', data, 'claude', 'approved', i,
            case coalesce(x->>'level', 'apply') when 'basic' then 2 when 'think' then 4 else 3 end)
    returning id into qid;
    insert into question_keys(question_id, answer, explanation, auto_gradable) values (qid, ans, x->>'expl', true);
  end loop;

  insert into schedule_items(date, kind, subject, title, detail, minutes, unit_id, seq, source)
  values (sat, 'study', 'info', '정보 보충 · 이번 주 다시 공부',
          '이번 주 정답률 ' || (st->>'rate') || '% · 학습 자료 다시 보기 → 새 문제 ' || i || '개', 30, uid, 20, 'ai');

  return jsonb_build_object('lesson_id', lid, 'unit_id', uid, 'saturday', sat, 'questions', i, 'rate', st->'rate');
end $$;

-- 앱(anon) 경로에서는 부르지 못하게: 예약 작업(Supabase 도구)만 쓴다
revoke execute on function info_week_stat(date) from public, anon, authenticated;
revoke execute on function info_make_supplement(date, jsonb) from public, anon, authenticated;
