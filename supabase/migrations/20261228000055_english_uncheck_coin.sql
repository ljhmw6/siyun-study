-- 12/28 지향: 영어 활동 체크를 풀면 받은 코인(english_done 3코인)도 빠진다. 루틴과 같은 방식.
-- 이미 풀려 있는데 남은 코인은 그대로 둔다(체크→풀기로 바뀌는 순간에만 동작).
create or replace function english_uncheck_remove_coin() returns trigger
language plpgsql as $$
begin
  if old.done is true and new.done is not true then
    delete from xp_events
     where code = 'english_done'
       and ref = new.activity_id::text || ':' || new.date::text;
  end if;
  return new;
end $$;

drop trigger if exists english_logs_uncheck_coin on english_logs;
create trigger english_logs_uncheck_coin
  after update of done on english_logs
  for each row execute function english_uncheck_remove_coin();
