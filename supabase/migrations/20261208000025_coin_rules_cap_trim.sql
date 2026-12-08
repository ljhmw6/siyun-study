-- 12/8 지향 승인: 처음에 맞힌 문제 하루 한도 30→15, 스스로 시작·과제 제출 3→2
update xp_rules set daily_cap = 15 where code = 'correct_first';
update xp_rules set xp = 2 where code in ('self_start', 'assignment_submit');

-- 하루 한도를 넘는 지급은 남은 만큼만 들어가게(한도에 닿으면 넣지 않음)
create or replace function xp_events_cap_trim() returns trigger language plpgsql as $$
declare cap int; used int;
begin
  select daily_cap into cap from xp_rules where code = new.code;
  if cap is null or new.xp <= 0 then return new; end if;
  select coalesce(sum(xp), 0) into used from xp_events where code = new.code and date = new.date;
  if used >= cap then return null; end if;
  if new.xp > cap - used then new.xp := cap - used; end if;
  return new;
end $$;
drop trigger if exists xp_events_cap_trim on xp_events;
create trigger xp_events_cap_trim before insert on xp_events for each row execute function xp_events_cap_trim();
