-- 12/21 개편 새 어휘: 예전 수능 어휘집(파트 1~100) 뒤에 새 자료를 파트 101~ 으로 넣는다
-- (1단계 101~120, 2단계 201~212, 사자성어·관용 표현 301~324)
alter table vocab_words drop constraint if exists vocab_words_part_number_check;
alter table vocab_words add constraint vocab_words_part_number_check check (part_number between 1 and 999);
