-- 시윤랩: 부모가 결과물·회고·완료 단계에서 프로젝트를 되돌려 보낼 수 있게(사유 필수, 이력 note에 남김).
-- 되돌린 뒤 아이는 결과물 단계에서 이미 올린 결과물을 고칠 수 있다.

create or replace function lab.project_status() returns trigger language plpgsql as $$
declare
  actor text := coalesce(nullif(current_setting('lab.actor', true), ''), 'system');
  ok boolean;
  n int;
  active text[] := array['approval','on_hold','planning','execution','checkpoint','finalization','reflection'];
  send_back boolean;
begin
  if tg_op = 'INSERT' then
    if new.status <> 'proposal' then raise exception '새 프로젝트는 제안서 단계에서 시작해요.' using errcode = 'P0001'; end if;
    return new;
  end if;
  if new.status = old.status then return new; end if;
  -- 부모 되돌려 보내기: 결과물·회고·완료 → 실행 또는 결과물 단계
  send_back := actor = 'parent' and (old.status, new.status) in (
    ('finalization','execution'),
    ('reflection','execution'),('reflection','finalization'),
    ('done','execution'),('done','finalization'));
  ok := send_back or (old.status, new.status) in (
    ('proposal','approval'),
    ('approval','proposal'),('approval','planning'),('approval','rejected'),('approval','on_hold'),
    ('on_hold','approval'),('on_hold','proposal'),('on_hold','planning'),('on_hold','rejected'),
    ('planning','execution'),
    ('execution','checkpoint'),('checkpoint','execution'),
    ('execution','finalization'),('finalization','execution'),
    ('finalization','reflection'),('reflection','done'),
    ('proposal','stopped'),('approval','stopped'),('on_hold','stopped'),('planning','stopped'),
    ('execution','stopped'),('checkpoint','stopped'),('finalization','stopped'),('reflection','stopped'));
  if not ok then
    raise exception '% 단계에서 % 단계로는 갈 수 없어요.', old.status, new.status using errcode = 'P0001';
  end if;
  if send_back then
    if nullif(current_setting('lab.note', true), '') is null then
      raise exception '되돌려 보내는 이유를 적어 주세요.' using errcode = 'P0001';
    end if;
  elsif (old.status in ('approval','on_hold') and new.status in ('planning','rejected','on_hold','proposal')) then
    if actor <> 'parent' then raise exception '승인 결정은 부모님만 할 수 있어요.' using errcode = 'P0001'; end if;
  elsif actor not in ('child','system') then
    raise exception '프로젝트 진행은 시윤이만 할 수 있어요.' using errcode = 'P0001';
  end if;
  -- 동시 2개 제한은 아이가 새로 시작할 때만(부모가 되돌린 프로젝트는 예외)
  if not send_back and new.status = any(active) and not (old.status = any(active)) then
    perform pg_advisory_xact_lock(hashtext('lab.active'));
    select count(*) into n from lab.projects where status = any(active) and id <> new.id;
    if n >= 2 then
      raise exception '동시에 진행할 수 있는 프로젝트는 2개까지예요. 하나를 끝내거나 멈춘 뒤에 시작해 줘.' using errcode = 'P0001';
    end if;
  end if;
  if new.status = 'stopped' then new.stopped_at := now(); end if;
  if new.status = 'done' then new.completed_at := now(); end if;
  if old.status = 'done' then new.completed_at := null; end if;
  insert into lab.status_history (project_id, from_status, to_status, actor, note)
    values (new.id, old.status, new.status, actor, nullif(current_setting('lab.note', true), ''));
  return new;
end $$;

-- 결과물은 결과물 단계(finalization)에서만 고칠 수 있다(되돌려 받았을 때 고치기). 그 밖엔 잠김.
create or replace function lab.result_open() returns trigger language plpgsql as $$
declare st text;
begin
  select status into st from lab.projects where id = new.project_id;
  if st is distinct from 'finalization' then
    raise exception '결과물은 결과물 단계에서만 고칠 수 있어요.' using errcode = 'P0001';
  end if;
  if new.project_id <> old.project_id or new.created_at <> old.created_at then
    raise exception '결과물의 프로젝트는 바꿀 수 없어요.' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists t_no_update on lab.results;
create trigger t_open before update on lab.results for each row execute function lab.result_open();
