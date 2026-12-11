-- 시윤랩 7단계: 회고는 회고 단계에서만 쓰고 고칠 수 있다(끝낸 뒤엔 잠김). 결과물은 고칠 수 없다.
create or replace function lab.reflection_open() returns trigger language plpgsql as $$
declare st text;
begin
  select status into st from lab.projects where id = new.project_id;
  if st is distinct from 'reflection' then
    raise exception '회고는 회고 단계에서만 쓸 수 있어요.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger t_open before insert or update on lab.reflections for each row execute function lab.reflection_open();
create trigger t_no_update before update on lab.results for each row execute function lab.no_update();
