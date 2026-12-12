-- 12/12 같은 오답(특히 누적 복습)에 부모 채점을 기다리는 제출이 이미 있으면 새 제출을 막는다.
-- 누적 복습은 내도 상태가 'reviewing' 그대로라 아이 화면에 남아 같은 영작을 두 번 낸 일이 있었음.
-- api 함수를 다시 배포하지 않아도 막히게 DB에서 지킨다(메시지는 아이 화면에 그대로 보임).
create or replace function public.guard_wrong_pending() returns trigger language plpgsql as $$
begin
  if new.wrong_item_id is not null and new.status = 'submitted' and exists (
    select 1 from public.attempts a where a.wrong_item_id = new.wrong_item_id and a.status = 'submitted'
  ) then
    raise exception '이미 낸 답을 부모님이 확인하는 중이야. 확인이 끝나면 다시 풀 수 있어';
  end if;
  return new;
end $$;
drop trigger if exists attempts_wrong_pending_guard on public.attempts;
create trigger attempts_wrong_pending_guard before insert on public.attempts
  for each row execute function public.guard_wrong_pending();
