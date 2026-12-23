-- 코인 차감(지향 12/23): 시윤이가 잘못했을 때 부모가 개수·이유를 적고 승인하면
-- xp_events에 음수 줄(code 'parent_penalty')을 넣는다. 쓸 수 있는 코인(=누적-보상)과 누적 코인 둘 다 줄고,
-- 쓸 수 있는 코인이 모자라면 마이너스가 된다. 이유는 note 칸에 남긴다(아이 보상 탭에도 보임).
alter table xp_events add column if not exists note text;
insert into xp_rules(code, label, xp, daily_cap) values ('parent_penalty', '잘못해서 빠진 코인', 0, null)
on conflict (code) do nothing;
