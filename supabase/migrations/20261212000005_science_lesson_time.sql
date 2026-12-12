-- 과학 12/14~: 학습 읽기 → 개념 확인 8문제 → 서술형 2문제, 하루 약 30분(학습+개념 확인 18분, 서술형 12분)
update subject_settings
set minutes = 30,
    amount = '한 단원 이틀 · 매일 학습 → 개념 확인 8문제 + 서술형 2문제',
    config = config || jsonb_build_object('minutes_by_role', jsonb_build_object('check', 18, 'essay', 12))
where subject = 'science';
-- 이미 만든 12/14~ 과학 칸 시간도 맞춤(아직 시작 안 한 칸만)
update schedule_items si set minutes = case when si.detail like '%서술형%' then 12 else 18 end
where si.subject = 'science' and si.kind = 'study' and si.date >= '2026-12-14' and si.status = 'planned' and si.assignment_id is not null;
