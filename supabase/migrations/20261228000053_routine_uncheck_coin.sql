-- 12/28 지향: 생활 루틴 체크를 풀면 그 루틴·날짜로 받은 코인(routine_done 2코인)도 빠진다.
-- 이미 풀려 있는데 코인이 남은 기록은 그대로 둔다(체크→풀기로 바뀌는 순간에만 동작).
-- api 함수(routine.toggle)를 재배포하지 않으려고 DB 트리거로 처리한다. upsert의 ON CONFLICT DO UPDATE에도 동작한다.
create or replace function routine_uncheck_remove_coin() returns trigger
language plpgsql as $$
begin
  if old.done is true and new.done is not true then
    delete from xp_events
     where code = 'routine_done'
       and ref = new.routine_id::text || ':' || new.date::text;
  end if;
  return new;
end $$;

drop trigger if exists routine_logs_uncheck_coin on routine_logs;
create trigger routine_logs_uncheck_coin
  after update of done on routine_logs
  for each row execute function routine_uncheck_remove_coin();
