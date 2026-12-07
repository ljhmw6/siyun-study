-- 개선안 남은 것: 다음 할 일 고르기(5단계), 주말에 정하는 다음 주 공부 시작 시각, 월간 보고서
alter table item_events drop constraint if exists item_events_kind_check;
alter table item_events add constraint item_events_kind_check check (kind in ('pause','resume','away','help','prompt_start','parent_help','parent_did','self_check','pick_next'));

-- 아이가 정한 요일별 공부 시작 시각(주 단위). 그 날 첫 공부 일정의 start_time으로 들어간다
create table if not exists study_times (
  week_start date not null,
  weekday int not null check (weekday between 0 and 6),
  start_time time not null,
  updated_at timestamptz not null default now(),
  primary key (week_start, weekday)
);
alter table study_times enable row level security;

insert into ai_features (code, label, model, monthly_cap_usd, enabled, needs_approval)
values ('monthly_report', '월간 보고서(4주 추세)', 'claude-code', 0, true, true)
on conflict (code) do nothing;

insert into xp_rules (code, label, xp, daily_cap)
values ('pick_next', '다음 할 일 스스로 고르기', 1, 1)
on conflict (code) do nothing;
