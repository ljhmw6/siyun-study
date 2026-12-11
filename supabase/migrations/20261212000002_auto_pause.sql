-- 공부 시간 바로 재기: 아이 화면이 남기는 자동 멈춤·자동 재개(다른 과목·화면 꺼짐·오래 손 안 댐). 아이가 누른 멈춤(pause)과는 따로 센다
alter table item_events drop constraint if exists item_events_kind_check;
alter table item_events add constraint item_events_kind_check check (kind in ('pause','resume','away','help','prompt_start','parent_help','parent_did','self_check','pick_next','auto_pause','auto_resume'));
