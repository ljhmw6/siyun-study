-- 2026-12-05 검토 반영
-- 1) 수학 단원을 실제 교재 목차로 교체  2) 핵심 문제 표시(core)  3) 자동 과제 표시(auto)
-- 4) 전체 일정 2027-02-28 종료  5) 빠진 교재 등록  6) 과목별 하루 문제 수(per_day)

alter table questions add column if not exists core boolean not null default false;
alter table questions add column if not exists seq int;
alter table assignments add column if not exists auto boolean not null default false;
create index if not exists questions_unit_core on questions(unit_id, core, seq);

update units set title='3-1 4단원 곱셈 (진단)', page_from=87, page_to=112, status='confirmed' where code='M3-DX';
update units set title='3-2 1단원 곱셈', page_from=7, page_to=32, status='confirmed' where code='M3-MUL';
delete from units where code in ('M4-1','M4-2','M5-1','M5-2','M6-1','M6-2');
insert into units (subject,grade,semester,seq,code,title,area,material_id,page_from,page_to,source,status)
select 'math', g, s, 10 + (g-4)*12 + (s-1)*6 + n, 'M'||g||'-'||s||'-'||n, g||'-'||s||' '||n||'단원 '||t, '수학', m::uuid, p, coalesce(e, p+25), 'textbook', case when e is null then 'draft' else 'confirmed' end
from (values
(4,1,1,'큰 수',7,32,'9fc933ae-e3bc-408e-96f7-572bab26e629'),(4,1,2,'각도',33,60,'9fc933ae-e3bc-408e-96f7-572bab26e629'),(4,1,3,'곱셈과 나눗셈',61,88,'9fc933ae-e3bc-408e-96f7-572bab26e629'),(4,1,4,'평면도형의 이동',89,116,'9fc933ae-e3bc-408e-96f7-572bab26e629'),(4,1,5,'막대그래프',117,142,'9fc933ae-e3bc-408e-96f7-572bab26e629'),(4,1,6,'규칙 찾기',143,null,'9fc933ae-e3bc-408e-96f7-572bab26e629'),
(4,2,1,'분수의 덧셈과 뺄셈',7,32,'11cdeb43-74ca-4624-8949-478a65b988e4'),(4,2,2,'삼각형',33,56,'11cdeb43-74ca-4624-8949-478a65b988e4'),(4,2,3,'소수의 덧셈과 뺄셈',57,84,'11cdeb43-74ca-4624-8949-478a65b988e4'),(4,2,4,'사각형',85,112,'11cdeb43-74ca-4624-8949-478a65b988e4'),(4,2,5,'꺾은선그래프',113,140,'11cdeb43-74ca-4624-8949-478a65b988e4'),(4,2,6,'다각형',141,null,'11cdeb43-74ca-4624-8949-478a65b988e4'),
(5,1,1,'자연수의 혼합 계산',7,32,'d15cca94-d686-4f20-bf3d-ba85626cddc1'),(5,1,2,'약수와 배수',33,60,'d15cca94-d686-4f20-bf3d-ba85626cddc1'),(5,1,3,'규칙과 대응',61,84,'d15cca94-d686-4f20-bf3d-ba85626cddc1'),(5,1,4,'약분과 통분',85,110,'d15cca94-d686-4f20-bf3d-ba85626cddc1'),(5,1,5,'분수의 덧셈과 뺄셈',111,136,'d15cca94-d686-4f20-bf3d-ba85626cddc1'),(5,1,6,'다각형의 둘레와 넓이',137,null,'d15cca94-d686-4f20-bf3d-ba85626cddc1'),
(5,2,1,'수의 범위와 어림하기',7,30,'03ac5a1e-4938-44c0-a61c-a1e4514e097e'),(5,2,2,'분수의 곱셈',31,56,'03ac5a1e-4938-44c0-a61c-a1e4514e097e'),(5,2,3,'합동과 대칭',57,84,'03ac5a1e-4938-44c0-a61c-a1e4514e097e'),(5,2,4,'소수의 곱셈',85,108,'03ac5a1e-4938-44c0-a61c-a1e4514e097e'),(5,2,5,'직육면체와 정육면체',109,136,'03ac5a1e-4938-44c0-a61c-a1e4514e097e'),(5,2,6,'평균과 가능성',137,null,'03ac5a1e-4938-44c0-a61c-a1e4514e097e'),
(6,1,1,'분수의 나눗셈',7,30,'d552d232-8548-4eaa-93c3-b83bddb951ee'),(6,1,2,'각기둥과 각뿔',31,56,'d552d232-8548-4eaa-93c3-b83bddb951ee'),(6,1,3,'소수의 나눗셈',57,82,'d552d232-8548-4eaa-93c3-b83bddb951ee'),(6,1,4,'비와 비율',83,108,'d552d232-8548-4eaa-93c3-b83bddb951ee'),(6,1,5,'여러 가지 그래프',109,136,'d552d232-8548-4eaa-93c3-b83bddb951ee'),(6,1,6,'직육면체의 겉넓이와 부피',137,null,'d552d232-8548-4eaa-93c3-b83bddb951ee'),
(6,2,1,'분수의 나눗셈',7,30,'e83980d3-7e95-4ee9-be26-815a95b94043'),(6,2,2,'소수의 나눗셈',31,56,'e83980d3-7e95-4ee9-be26-815a95b94043'),(6,2,3,'공간과 입체',57,82,'e83980d3-7e95-4ee9-be26-815a95b94043'),(6,2,4,'비례식과 비례배분',83,108,'e83980d3-7e95-4ee9-be26-815a95b94043'),(6,2,5,'원의 둘레와 넓이',109,136,'e83980d3-7e95-4ee9-be26-815a95b94043'),(6,2,6,'원기둥, 원뿔, 구',137,null,'e83980d3-7e95-4ee9-be26-815a95b94043')
) v(g,s,n,t,p,e,m);

update units u set title = u.title||' '||t from (values ('물질1','물체와 물질'),('물질2','물질의 상태'),('물질3','물의 상태변화'),('물질4','기체의 성질'),('물질5','용해와 용액'),('물질6','혼합물의 분리'),('에너지1','힘'),('에너지2','소리'),('에너지3','자석'),('에너지4','온도와 열'),('에너지5','운동'),('에너지6','빛'),('생명1','다양한 생명체'),('생명2','생물과 환경'),('생명3','동물의 구조와 기능'),('생명4','식물의 구조와 기능'),('생명5','생명체를 구성하는 물질'),('생명6','생명체의 한살이'),('지구1','지층'),('지구2','화석'),('지구3','화산'),('지구4','지진')) v(k,t) where u.subject='science' and u.title=k;
update units set area = case when title like '물질%' then '물질' when title like '에너지%' then '에너지' when title like '생명%' then '생명' else '지구와 우주' end where subject='science';

-- 진도 계획: 2027-02-28 종료
update progress_plans set start_date='2026-12-07', end_date='2026-12-13', unit_ids=(select array_agg(id order by seq) from units where code in ('M3-DX','M3-MUL')) where subject='math' and seq=1;
update progress_plans set label='4학년 과정', start_date='2026-12-14', end_date='2027-01-07', unit_ids=(select array_agg(id order by seq) from units where subject='math' and grade=4) where subject='math' and seq=2;
update progress_plans set label='5학년 과정', start_date='2027-01-08', end_date='2027-02-01', unit_ids=(select array_agg(id order by seq) from units where subject='math' and grade=5) where subject='math' and seq=3;
update progress_plans set label='6학년 과정', start_date='2027-02-02', end_date='2027-02-28', unit_ids=(select array_agg(id order by seq) from units where subject='math' and grade=6) where subject='math' and seq=4;
update progress_plans set start_date='2026-12-07', end_date='2027-01-02' where subject='social' and seq=1;
update progress_plans set start_date='2027-01-03', end_date='2027-01-30' where subject='social' and seq=2;
update progress_plans set start_date='2027-01-31', end_date='2027-02-28' where subject='social' and seq=3;
update progress_plans set end_date='2027-02-28' where subject in ('science','vocab');

-- 빠진 교재
insert into materials(subject,title,series,grade,semester,level,page_count,notes)
select 'math','미리보는최상위수학 '||g||'-'||s,'미리보는최상위',g,s,'개념·기본',72,'정답지 없음. 단원 개념 확인용' from (values (4,1),(4,2),(5,1),(5,2),(6,1),(6,2)) v(g,s)
where not exists (select 1 from materials m where m.series='미리보는최상위' and m.grade=v.g and m.semester=v.s);
insert into materials(subject,title,series,grade,semester,level,page_count,notes)
select 'math','왕수학 실력 4-1','왕수학',4,1,'응용',165,'정답 있음' where not exists (select 1 from materials where title='왕수학 실력 4-1');

-- 하루 문제 수(일정 생성기가 사용)
update subject_settings set amount='핵심 문제 11개', config = config || '{"per_day":11}' where subject='math';
update subject_settings set amount='6문제', config = config || '{"per_day":6}' where subject in ('science','social');
update subject_settings set amount='15문항', config = config || '{"per_day":15}' where subject='vocab';

-- 수학 핵심 문제(교재 쪽·번호 참조). 중복 유형을 빼고 Claude가 고른 목록
with sel(code, mat, page, num, stage, seq) as (values
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',88,'2','basic',1),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',88,'3','basic',2),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',89,'6','basic',3),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',89,'7','basic',4),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',91,'5','basic',5),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',91,'6','basic',6),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',91,'7','basic',7),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',92,'1','basic',8),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',93,'4','basic',9),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',93,'5','basic',10),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',94,'대표1','advanced',11),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',95,'1-2','advanced',12),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',96,'대표2','advanced',13),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',97,'2-4','advanced',14),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',98,'대표3','advanced',15),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',99,'3-4','advanced',16),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',100,'대표4','advanced',17),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',101,'4-4','advanced',18),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',102,'대표5','advanced',19),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',103,'5-2','advanced',20),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',104,'대표6','advanced',21),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',105,'6-4','advanced',22),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',106,'대표7','advanced',23),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',107,'7-3','advanced',24),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',108,'대표8','advanced',25),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',109,'8-4','advanced',26),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',110,'2','top',27),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',110,'4','top',28),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',111,'5','top',29),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',111,'6','top',30),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',111,'8','top',31),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',112,'10','top',32),
('M3-DX','8a9d0d96-613e-4152-86d6-9c8082fa6b8c',112,'11','top',33),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',9,'4','basic',1),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',9,'5','basic',2),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',11,'4','basic',3),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',11,'6','basic',4),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',12,'2','basic',5),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',12,'3','basic',6),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',13,'6','basic',7),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',13,'7','basic',8),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',14,'대표1','advanced',9),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',15,'1-3','advanced',10),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',15,'1-4','advanced',11),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',16,'대표2','advanced',12),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',17,'2-3','advanced',13),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',17,'2-4','advanced',14),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',19,'3-4','advanced',15),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',21,'4-4','advanced',16),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',22,'대표5','advanced',17),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',23,'5-4','advanced',18),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',24,'대표6','advanced',19),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',25,'6-4','advanced',20),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',26,'대표7','advanced',21),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',27,'7-3','advanced',22),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',27,'7-4','advanced',23),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',28,'대표8','advanced',24),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',29,'8-3','advanced',25),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',29,'8-4','advanced',26),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',30,'2','top',27),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',30,'3','top',28),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',31,'5','top',29),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',31,'6','top',30),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',31,'7','top',31),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',32,'9','top',32),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',32,'11','top',33),
('M3-MUL','23319aa6-757a-4fc4-a5a0-61ed9f174aab',32,'12','top',34)
), ins as (
  insert into questions(subject, unit_id, stage, qtype, prompt, origin, material_id, page, number, review_status, core, seq)
  select 'math', u.id, s.stage, 'paper', 'p.'||s.page||' '||s.num||'번', 'textbook', s.mat::uuid, s.page, s.num, 'approved', true, s.seq
  from sel s join units u on u.code = s.code
  returning id
)
insert into question_keys(question_id, auto_gradable) select id, false from ins;
