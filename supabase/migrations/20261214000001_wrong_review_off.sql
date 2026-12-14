-- 12/14 지향: "재풀이는 오늘 것 포함 앞으로 하지 말자. 시윤이가 너무 힘들어 하네" → 정정 "오답 다시 풀기 다 없애는 게 아니고 재풀이만"
-- 재풀이 = 누적 복습(맞힌 뒤 날짜가 돼서 다시 푸는 문제, attempts.kind='review'). 이것만 끈다.
-- 처음 틀린 문제를 맞을 때까지 다시 푸는 오답(retry·remedial)과 그 '오답 다시 풀기' 일정은 그대로.
-- 키 이름은 wrong_review_enabled지만 뜻은 '누적 복습 켜짐'. 다시 켜려면 부모 설정 버튼 또는
--   update app_settings set value = '{"on":true}' where key = 'wrong_review_enabled';
insert into app_settings (key, value) values ('wrong_review_enabled', '{"on":false}'::jsonb)
on conflict (key) do update set value = excluded.value, updated_at = now();

-- 꺼져 있으면 '복습할 문제 N개'(누적 복습만 있는 날) 일정은 건너뜀으로 둔다. (api·sched 함수가 예전 코드여도 DB에서 막음)
create or replace function schedule_wrong_review_off() returns trigger language plpgsql as $$
declare on_ boolean;
begin
  -- 건너뜀이 된 칸에 나중에 처음 틀린 오답이 들어오면(채점 뒤 '틀린 거 N개 다시 풀자'로 바뀜) 다시 연다
  if tg_op = 'UPDATE' and new.kind = 'wrong_review' and new.status = 'skipped' and old.status = 'skipped'
     and new.detail ~ '^틀린 거' and new.detail is distinct from old.detail then
    new.status := 'planned'; return new;
  end if;
  if new.kind <> 'wrong_review' or new.status not in ('planned', 'in_progress') then return new; end if;
  if new.detail is null or new.detail !~ '^복습할 문제' then return new; end if;
  select coalesce((value->>'on')::boolean, true) into on_ from app_settings where key = 'wrong_review_enabled';
  if coalesce(on_, true) then return new; end if;
  new.status := 'skipped';
  return new;
end $$;

drop trigger if exists schedule_wrong_review_off on schedule_items;
create trigger schedule_wrong_review_off before insert or update on schedule_items for each row execute function schedule_wrong_review_off();

-- 꺼져 있으면 누적 복습 제출만 받지 않는다(화면에서 이미 숨기지만 한 번 더)
create or replace function attempts_wrong_review_off() returns trigger language plpgsql as $$
declare on_ boolean;
begin
  if new.kind <> 'review' then return new; end if;
  select coalesce((value->>'on')::boolean, true) into on_ from app_settings where key = 'wrong_review_enabled';
  if coalesce(on_, true) then return new; end if;
  raise exception '복습은 지금 쉬는 중이야';
end $$;

drop trigger if exists attempts_wrong_review_off on attempts;
create trigger attempts_wrong_review_off before insert on attempts for each row execute function attempts_wrong_review_off();

-- 오늘·이후 잡혀 있던 누적 복습 일정(복습할 문제 N개, 그리고 내일 이후 내용 없는 칸)은 건너뜀으로. 지우지 않음.
-- 오늘(12/14)·내일(12/15)의 '틀린 거 N개 다시 풀자'(처음 틀린 오답)는 그대로 둔다.
update schedule_items set status = 'skipped'
where kind = 'wrong_review' and status in ('planned', 'in_progress')
  and date >= (now() at time zone 'Asia/Seoul')::date
  and (detail ~ '^복습할 문제' or (detail is null and date > (now() at time zone 'Asia/Seoul')::date));
