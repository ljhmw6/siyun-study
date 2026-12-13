-- 12/13 지향: 누적 복습(맞힌 뒤 날짜 지나 다시 푸는 문제, attempts.kind='review')은 하루 5개까지.
-- 처음 틀려서 맞을 때까지 다시 푸는 오답(retry·remedial)은 세지 않는다. 오늘 이미 시작한 복습 문제는 계속 낼 수 있다.
insert into app_settings (key, value) values ('wrong_review_daily_max', '{"n":5}'::jsonb)
on conflict (key) do nothing;

create or replace function attempts_review_daily_cap() returns trigger language plpgsql as $$
declare
  lim int;
  day_start timestamptz := (date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul');
  used int;
begin
  if new.kind <> 'review' or new.wrong_item_id is null then return new; end if;
  if exists (select 1 from attempts where kind = 'review' and wrong_item_id = new.wrong_item_id and created_at >= day_start) then return new; end if;
  select coalesce(nullif((value->>'n'), '')::int, 5) into lim from app_settings where key = 'wrong_review_daily_max';
  lim := coalesce(lim, 5);
  select count(distinct wrong_item_id) into used from attempts where kind = 'review' and wrong_item_id is not null and created_at >= day_start;
  if used >= lim then raise exception '오늘 복습은 여기까지야. 나머지는 내일 하자'; end if;
  return new;
end $$;

drop trigger if exists attempts_review_daily_cap on attempts;
create trigger attempts_review_daily_cap before insert on attempts for each row execute function attempts_review_daily_cap();

-- 일정의 "복습할 문제 N개"도 하루 한도를 넘게 적히지 않게(sched 함수 재배포 전 일정 만들기 대비)
create or replace function schedule_wrong_review_cap() returns trigger language plpgsql as $$
declare lim int; n int;
begin
  if new.kind <> 'wrong_review' or new.detail is null or new.detail !~ '^복습할 문제 [0-9]+개$' then return new; end if;
  select coalesce(nullif((value->>'n'), '')::int, 5) into lim from app_settings where key = 'wrong_review_daily_max';
  lim := coalesce(lim, 5);
  n := substring(new.detail from '[0-9]+')::int;
  if n > lim then new.detail := '복습할 문제 ' || lim || '개'; end if;
  return new;
end $$;

drop trigger if exists schedule_wrong_review_cap on schedule_items;
create trigger schedule_wrong_review_cap before insert or update on schedule_items for each row execute function schedule_wrong_review_cap();
