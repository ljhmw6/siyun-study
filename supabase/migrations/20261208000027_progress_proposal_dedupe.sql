-- 같은 진도 제안(과목·종류·단원)이 '대기 중'으로 두 개 생기지 않게 한다.
-- 이미 생긴 중복 대기 제안은 먼저 만든 것만 남기고 나머지를 '거절(중복 자동 정리)'로 닫는다(지우지 않음).
-- 같은 내용이 이미 승인된 경우 남은 대기 제안도 닫는다.
update progress_proposals p set status = 'rejected', parent_note = '중복 제안 자동 정리', decided_at = now()
where p.status = 'pending' and exists (
  select 1 from progress_proposals o
  where o.id <> p.id and o.subject = p.subject and o.kind = p.kind
    and coalesce(o.unit_id::text, '') = coalesce(p.unit_id::text, '')
    and ((o.status = 'pending' and (o.created_at, o.id) < (p.created_at, p.id))
      or (o.status in ('approved', 'edited') and o.created_at >= p.created_at - interval '1 day' and o.created_at <= p.created_at + interval '1 day'))
);
create unique index if not exists progress_proposals_one_pending
  on progress_proposals (subject, kind, coalesce(unit_id::text, '')) where status = 'pending';
