-- 과학 3일째(새 상황 적용 + 집 실험, 12/21~) 학습 자료를 위해 day 3 허용 (DB 적용됨 12/18)
alter table science_lessons drop constraint science_lessons_day_check;
alter table science_lessons add constraint science_lessons_day_check check (day in (1,2,3));
