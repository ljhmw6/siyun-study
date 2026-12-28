-- 12/28 지향: 처음에 맞힌 문제 코인 하루 한도 15 → 25. 앞으로 받는 코인부터(지난 날짜 소급 없음).
-- 한도는 api awardXp와 트리거 xp_events_cap_trim 모두 이 값을 읽는다.
update xp_rules set daily_cap = 25 where code = 'correct_first';
