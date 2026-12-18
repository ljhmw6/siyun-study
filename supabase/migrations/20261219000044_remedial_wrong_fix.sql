-- 보충 문제를 부모가 '틀림'으로 채점해도 오답이 '다시 낸 답 채점 대기'(retry_submitted)에 멈춰
-- 시윤이 화면에 '부모님이 확인하는 중'으로 계속 남던 문제.
-- 보충 문제가 틀리면 다시 '보충 필요'(remedial_needed)로 돌려 시윤이가 다시 풀게 한다.
-- (api 함수를 다시 배포하기 전에도 동작하도록 DB 트리거로 둔다)
create or replace function remedial_wrong_back() returns trigger language plpgsql as $$
declare k text; wid uuid; st text;
begin
  if new.final_correct is distinct from false or old.final_correct is not distinct from false then return new; end if;
  select a.kind, a.wrong_item_id into k, wid from attempts a where a.id = new.attempt_id;
  if k <> 'remedial' or wid is null then return new; end if;
  select status into st from wrong_items where id = wid;
  if st <> 'retry_submitted' then return new; end if;
  update wrong_items set status = 'remedial_needed', updated_at = now() where id = wid;
  insert into wrong_status_log (wrong_item_id, from_status, to_status, actor, note)
    values (wid, 'retry_submitted', 'remedial_needed', 'parent', '보충 문제도 오답 → 보충 다시');
  return new;
end $$;

drop trigger if exists attempt_answers_remedial_wrong on attempt_answers;
create trigger attempt_answers_remedial_wrong after update of final_correct on attempt_answers
  for each row execute function remedial_wrong_back();

-- 이미 멈춰 있던 오답 바로잡기: 채점 기다리는 제출이 없는데 retry_submitted인 것 → remedial_needed
with stuck as (
  select w.id from wrong_items w
  where w.status = 'retry_submitted'
    and not exists (select 1 from attempts a where a.wrong_item_id = w.id and a.status = 'submitted')
), upd as (
  update wrong_items w set status = 'remedial_needed', updated_at = now() from stuck where w.id = stuck.id returning w.id
)
insert into wrong_status_log (wrong_item_id, from_status, to_status, actor, note)
select id, 'retry_submitted', 'remedial_needed', 'system', '채점 끝났는데 확인 중에 멈춰 있던 것 바로잡음' from upd;
