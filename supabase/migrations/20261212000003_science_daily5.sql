-- 과학 KPSO: 12/14부터 매일 '개념 확인 5 + 서술형 2'(하루 20분). 한 단원 이틀은 그대로(진도 변화 없음).
-- 일정 코드(progress.ts split_roles)는 하루치를 개념 확인 과제와 서술형 과제 두 칸으로 나눈다.

-- 1) 물의 상태변화(KJSO-11): 첫날 10문제는 12/12에 끝남. 12/14 = 새 개념 확인 5(seq 121~125, day 2) + 서술형 2(106·118).
--    수도관 서술형(105)은 개념 확인 104(얼음 부피)와 겹쳐서 내린다(day 빼기 → 일정에 안 들어감).
update questions q set data = (q.data - 'day') || '{"retired":"daily5"}'::jsonb
from units u where u.id = q.unit_id and u.code = 'KJSO-11' and q.seq = 105 and q.data->>'role' = 'essay';

-- 2) 다음 단원 9개: 개념 확인은 순서대로 5·5, 서술형(기존 3 + 새 1)은 2·2로 첫날/둘째 날에 나눈다. 💭 질문 먼저는 첫날 그대로.
with t as (
  select q.id, q.data->>'role' as role,
         row_number() over (partition by q.unit_id, q.data->>'role' order by q.seq, q.created_at) as rn
  from questions q join units u on u.id = q.unit_id
  where u.code in ('KJSO-10','KJSO-12','KJSO-17','KJSO-18','KJSO-03','KJSO-09','KJSO-04','KJSO-19','KJSO-20')
    and q.similar_of is null and q.data ? 'day' and q.data->>'role' in ('check','essay')
)
update questions q set data = q.data || jsonb_build_object('day', case when (t.role = 'check' and t.rn <= 5) or (t.role = 'essay' and t.rn <= 2) then 1 else 2 end)
from t where t.id = q.id;

-- 3) 과목 설정: 하루 20분(개념 확인 8 + 서술형 12), 두 칸으로 나누기
update subject_settings
set minutes = 20,
    amount = '한 단원 이틀 · 매일 개념 확인 5문제 + 서술형 2문제',
    config = config || '{"split_roles": true, "minutes_by_role": {"check": 8, "essay": 12}}'::jsonb
where subject = 'science';
