-- 시윤랩 6단계: 성장 관찰
-- 1) 역량 관찰은 근거 활동 기록이 꼭 있어야 하고(같은 프로젝트의 기록만), 남긴 뒤 고칠 수 없다(새로 남긴다).
-- 2) 실행 지표는 따로 저장하지 않고 기록에서 계산하는 뷰로 만든다(숫자와 근거가 어긋나지 않게).

create or replace function lab.assessment_evidence() returns trigger language plpgsql as $$
declare n int;
begin
  if coalesce(array_length(new.evidence, 1), 0) = 0 then
    raise exception '역량 관찰에는 근거 활동 기록을 하나 이상 연결해 주세요.' using errcode = 'P0001';
  end if;
  select count(*) into n from lab.activities where id = any(new.evidence) and project_id = new.project_id;
  if n <> array_length(new.evidence, 1) then
    raise exception '근거는 이 프로젝트의 활동 기록만 연결할 수 있어요.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger t_evidence before insert on lab.assessments for each row execute function lab.assessment_evidence();
create trigger t_no_update before update on lab.assessments for each row execute function lab.no_update();

create or replace view lab.project_metrics as
with latest_plan as (
  select distinct on (project_id) id, project_id, version from lab.plans order by project_id, version desc
), done_goals as (
  select distinct m.goal, pl.project_id
  from lab.activities a join lab.milestones m on m.id = a.milestone_id join lab.plans pl on pl.id = m.plan_id
  where a.milestone_done
), ms as (
  select lp.project_id, count(*) as total,
    count(*) filter (where exists (select 1 from done_goals g where g.project_id = lp.project_id and g.goal = m.goal)) as done
  from latest_plan lp join lab.milestones m on m.plan_id = lp.id group by lp.project_id
), act as (
  select project_id, count(*) as n, count(distinct activity_date) as days, coalesce(sum(minutes), 0) as minutes,
    count(*) filter (where self_started) as self_n, count(*) filter (where self_started = false) as told_n,
    min(activity_date) as first_date, max(activity_date) as last_date
  from lab.activities group by project_id
), gaps as (
  select project_id, max(gap) as longest_gap from (
    select project_id, activity_date - lag(activity_date) over (partition by project_id order by activity_date) as gap
    from (select distinct project_id, activity_date from lab.activities) d
  ) x group by project_id
), iv as (
  select project_id, count(*) as n, count(*) filter (where kind = 'direct_help') as direct_n from lab.interventions group by project_id
), pr as (
  select distinct on (project_id) project_id, est_days, pre_difficulty, pre_likelihood
  from lab.proposals where submitted_at is not null order by project_id, version desc
), rf as (
  select distinct on (project_id) project_id, post_difficulty, post_days, self_completeness from lab.reflections order by project_id, created_at desc
)
select p.id as project_id, p.title, p.status, p.planned_start, p.started_at, p.completed_at, p.stopped_at,
  case when p.planned_start is not null and p.started_at is not null
    then (p.started_at at time zone 'Asia/Seoul')::date - p.planned_start end as start_delay_days,
  coalesce(act.n, 0) as activities, coalesce(act.days, 0) as active_days, coalesce(act.minutes, 0) as minutes,
  coalesce(act.self_n, 0) as self_started, coalesce(act.told_n, 0) as told_started,
  act.first_date, act.last_date, gaps.longest_gap,
  coalesce(iv.n, 0) as interventions, coalesce(iv.direct_n, 0) as direct_help,
  (select count(*) from lab.plans x where x.project_id = p.id) as plan_versions,
  (select count(*) from lab.checkpoints x where x.project_id = p.id) as checkpoints,
  coalesce(ms.total, 0) as milestones_total, coalesce(ms.done, 0) as milestones_done,
  pr.est_days, pr.pre_difficulty, pr.pre_likelihood,
  rf.post_difficulty, rf.post_days, rf.self_completeness,
  case when act.first_date is not null then coalesce(act.last_date, act.first_date) - act.first_date + 1 end as span_days
from lab.projects p
left join act on act.project_id = p.id
left join gaps on gaps.project_id = p.id
left join iv on iv.project_id = p.id
left join ms on ms.project_id = p.id
left join pr on pr.project_id = p.id
left join rf on rf.project_id = p.id;

revoke all on lab.project_metrics from public, anon, authenticated;
