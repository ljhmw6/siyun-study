-- 공부방 일요일 "발명 노트" 15분 과제(지향 12/13 승인).
-- 일정 만들기(sched.generate)가 일요일에 kind 'checkin', 제목 '발명 노트' 칸을 만든다(app_settings invention_weekly.active).
-- 그 주(월~일)에 발명 연구소에 문제 발견 노트·관찰 노트를 1개 이상 쓰면 그 칸이 자동으로 끝나고 과제 완료 코인(study_done)이 붙는다.
insert into public.app_settings (key, value) values ('invention_weekly', '{"active": true, "minutes": 15, "title": "발명 노트"}')
on conflict (key) do nothing;

create or replace function lab.inv_weekly_done() returns trigger language plpgsql security definer set search_path = public, lab as $$
declare
  d date := (now() at time zone 'Asia/Seoul')::date;
  mon date := d - (extract(isodow from d)::int - 1);
  it record;
begin
  if new.title like '[검증]%' then return new; end if; -- 점검용 기록은 과제에 안 셈
  for it in select id, date from public.schedule_items
    where kind = 'checkin' and title = coalesce((select value->>'title' from public.app_settings where key = 'invention_weekly'), '발명 노트')
      and date between mon and mon + 6 and status <> 'done'
  loop
    update public.schedule_items set status = 'done', completed_at = now(), started_at = coalesce(started_at, now()) where id = it.id;
    insert into public.xp_events (date, code, xp, ref)
      select it.date, 'study_done', r.xp, it.id::text from public.xp_rules r where r.code = 'study_done'
      on conflict (code, ref) do nothing;
  end loop;
  return new;
end $$;
create trigger t_weekly_done after insert on lab.inv_problems for each row execute function lab.inv_weekly_done();

-- 노트를 먼저 쓰고 나중에 일정을 (다시) 만든 경우: 그 주에 이미 노트가 있으면 처음부터 끝난 칸으로 넣는다(코인도)
create or replace function lab.inv_weekly_on_item() returns trigger language plpgsql security definer set search_path = public, lab as $$
declare mon date := new.date - (extract(isodow from new.date)::int - 1);
begin
  if new.kind = 'checkin' and new.status <> 'done'
     and new.title = coalesce((select value->>'title' from public.app_settings where key = 'invention_weekly'), '발명 노트')
     and exists (select 1 from lab.inv_problems q where q.title not like '[검증]%'
                 and (q.created_at at time zone 'Asia/Seoul')::date between mon and mon + 6) then
    new.status := 'done'; new.completed_at := now(); new.started_at := coalesce(new.started_at, now());
  end if;
  return new;
end $$;
create trigger t_inv_weekly before insert on public.schedule_items for each row execute function lab.inv_weekly_on_item();
create or replace function lab.inv_weekly_on_item_xp() returns trigger language plpgsql security definer set search_path = public, lab as $$
begin
  if new.kind = 'checkin' and new.status = 'done' and new.title = coalesce((select value->>'title' from public.app_settings where key = 'invention_weekly'), '발명 노트') then
    insert into public.xp_events (date, code, xp, ref)
      select new.date, 'study_done', r.xp, new.id::text from public.xp_rules r where r.code = 'study_done'
      on conflict (code, ref) do nothing;
  end if;
  return new;
end $$;
create trigger t_inv_weekly_xp after insert on public.schedule_items for each row execute function lab.inv_weekly_on_item_xp();

-- 이미 만들어 둔 12/20(일) 일정에 칸 추가(다음 주부터는 일정 만들기가 만든다)
insert into public.schedule_items (date, kind, title, detail, minutes, seq, source)
select '2026-12-20', 'checkin', '발명 노트', '이번 주에 불편했던 것 하나를 발명 연구소 문제 노트에 적기', 15, 90, 'rule'
where not exists (select 1 from public.schedule_items where date = '2026-12-20' and kind = 'checkin' and title = '발명 노트');
