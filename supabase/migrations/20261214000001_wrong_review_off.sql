-- 12/14 지향: "오답 재도전은 오늘 것 포함 앞으로 하지 말자. 시윤이가 너무 힘들어 하네"
-- 오답 다시 풀기(처음 틀린 오답 재풀이 + 누적 복습)를 끈다. 오답 기록·오답노트·채점 피드백은 그대로 남긴다.
-- 다시 켜려면: update app_settings set value = '{"on":true}' where key = 'wrong_review_enabled';  (부모 화면 설정에서도 켜고 끌 수 있음)
insert into app_settings (key, value) values ('wrong_review_enabled', '{"on":false}'::jsonb)
on conflict (key) do update set value = excluded.value, updated_at = now();

-- 꺼져 있으면 새로 생기거나 다시 열리는 '오답 다시 풀기' 일정은 '건너뜀'으로 둔다.
-- (api·sched 함수가 예전 코드여도 막히도록 DB에서 처리. 행을 막지 않고 상태만 바꿔서 채점 저장은 그대로 된다)
create or replace function schedule_wrong_review_off() returns trigger language plpgsql as $$
declare on_ boolean;
begin
  if new.kind <> 'wrong_review' or new.status not in ('planned', 'in_progress') then return new; end if;
  select coalesce((value->>'on')::boolean, true) into on_ from app_settings where key = 'wrong_review_enabled';
  if coalesce(on_, true) then return new; end if;
  new.status := 'skipped';
  new.detail := '쉬는 중(지향 12/14)';
  return new;
end $$;

drop trigger if exists schedule_wrong_review_off on schedule_items;
create trigger schedule_wrong_review_off before insert or update on schedule_items for each row execute function schedule_wrong_review_off();

-- 꺼져 있으면 오답 재풀이·복습 제출도 받지 않는다(화면에서 이미 숨기지만 한 번 더)
create or replace function attempts_wrong_review_off() returns trigger language plpgsql as $$
declare on_ boolean;
begin
  if new.kind not in ('retry', 'remedial', 'review') then return new; end if;
  select coalesce((value->>'on')::boolean, true) into on_ from app_settings where key = 'wrong_review_enabled';
  if coalesce(on_, true) then return new; end if;
  raise exception '오답 다시 풀기는 지금 쉬는 중이야';
end $$;

drop trigger if exists attempts_wrong_review_off on attempts;
create trigger attempts_wrong_review_off before insert on attempts for each row execute function attempts_wrong_review_off();

-- 오늘(12/14)·이후, 그리고 밀려 있던 안 끝난 '오답 다시 풀기' 일정을 모두 건너뜀으로(지우지 않음, 위 트리거가 상태를 바꿈)
update schedule_items set status = 'planned' where kind = 'wrong_review' and status in ('planned', 'in_progress');
