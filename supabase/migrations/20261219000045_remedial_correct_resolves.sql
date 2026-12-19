-- 12/19 지향 결정: 보충 문제를 맞히면 원래 문제를 한 번 더 풀지 않고 바로 해결.
-- api 함수를 다시 배포하기 전에도 동작하도록 DB 트리거로 둔다
-- (배포본은 '보충 문제 정답 → 원래 문제 재도전'으로 retry_waiting을 넣는데, 이를 resolved로 바꿔 저장한다).

create or replace function remedial_correct_resolve() returns trigger language plpgsql as $$
begin
  if new.status = 'retry_waiting' and old.status in ('retry_submitted', 'remedial_needed') and exists (
    select 1 from attempts a join attempt_answers aa on aa.attempt_id = a.id
    where a.wrong_item_id = new.id and a.kind = 'remedial' and aa.final_correct
      and coalesce(aa.graded_at, aa.created_at) > now() - interval '2 minutes'
  ) then
    new.status := 'resolved';
    new.resolved_at := now();
    insert into xp_events (date, code, xp, ref)
      select (now() at time zone 'Asia/Seoul')::date, 'wrong_fixed', r.xp, new.id::text from xp_rules r where r.code = 'wrong_fixed'
      on conflict do nothing;
  end if;
  return new;
end $$;
drop trigger if exists wrong_items_remedial_correct on wrong_items;
create trigger wrong_items_remedial_correct before update of status on wrong_items
  for each row execute function remedial_correct_resolve();

create or replace function remedial_correct_log() returns trigger language plpgsql as $$
begin
  if new.to_status = 'retry_waiting' and new.note like '보충 문제 정답%'
     and (select status from wrong_items where id = new.wrong_item_id) = 'resolved' then
    new.to_status := 'resolved';
    new.note := '보충 문제 정답 → 해결';
  end if;
  return new;
end $$;
drop trigger if exists wrong_status_log_remedial_correct on wrong_status_log;
create trigger wrong_status_log_remedial_correct before insert on wrong_status_log
  for each row execute function remedial_correct_log();

-- 오늘(12/19) 보충을 맞혀 '다시 풀 문제'로 간 것 → 해결
with t as (
  select w.id from wrong_items w
  where w.status = 'retry_waiting'
    and (select l.note from wrong_status_log l where l.wrong_item_id = w.id order by l.at desc limit 1) like '보충 문제 정답%'
    and (select l.at from wrong_status_log l where l.wrong_item_id = w.id order by l.at desc limit 1) > '2026-12-19 00:00+09'
), upd as (
  update wrong_items w set status = 'resolved', resolved_at = now(), updated_at = now() from t where w.id = t.id returning w.id
), x as (
  insert into xp_events (date, code, xp, ref)
  select (now() at time zone 'Asia/Seoul')::date, 'wrong_fixed', r.xp, upd.id::text from upd, xp_rules r where r.code = 'wrong_fixed'
  on conflict do nothing
)
insert into wrong_status_log (wrong_item_id, from_status, to_status, actor, note)
select id, 'retry_waiting', 'resolved', 'parent', '보충 문제 정답 → 해결(12/19 규칙 바꿈)' from upd;
