-- 과학을 KPSO(초등 과학 올림피아드) 대비로 바꾸기 (지향 승인 12/8)
-- 1) KJSO 12회 학습지 단원 추가(지구5 날씨, 지구6 기후변화)
insert into units (subject, code, title, seq, area, material_id, source, status, is_enrichment)
select 'science', v.code, v.title, v.seq, '지구와 우주', '81b59329-b27a-40b2-98ed-5df85d2fb08f', 'kjso', 'draft', false
from (values ('KJSO-23','지구5 날씨',23), ('KJSO-24','지구6 기후변화',24)) as v(code,title,seq)
where not exists (select 1 from units u where u.code = v.code);

-- 2) 진도 계획: 12/14부터 KPSO 순서(물질 → 에너지 → 지구 → 생명), 한 단원 이틀
update progress_plans p set
  label = 'KPSO 대비 (KJSO 학습지 연계, 한 단원 이틀)',
  start_date = '2026-12-14',
  unit_ids = (select array_agg(u.id order by array_position(array['KJSO-01','KJSO-02','KJSO-11','KJSO-10','KJSO-12','KJSO-17','KJSO-18','KJSO-03','KJSO-09','KJSO-04','KJSO-19','KJSO-20','KJSO-07','KJSO-08','KJSO-15','KJSO-16','KJSO-05','KJSO-13','KJSO-14','KJSO-21','KJSO-23','KJSO-24','KJSO-22','KJSO-06']::text[], u.code)) from units u where u.code = any(array['KJSO-01','KJSO-02','KJSO-11','KJSO-10','KJSO-12','KJSO-17','KJSO-18','KJSO-03','KJSO-09','KJSO-04','KJSO-19','KJSO-20','KJSO-07','KJSO-08','KJSO-15','KJSO-16','KJSO-05','KJSO-13','KJSO-14','KJSO-21','KJSO-23','KJSO-24','KJSO-22','KJSO-06']::text[]))
where p.subject = 'science';

-- 3) 과학 설정: 월~토 하루 20분, 문제의 data.day 묶음을 하루치로
update subject_settings set days = '{1,2,3,4,5,6}', minutes = 20, amount = '한 단원 이틀 (첫날 개념·확인, 둘째 날 서술형)', config = coalesce(config, '{}'::jsonb) || '{"batch":"day"}'::jsonb
where subject = 'science';
