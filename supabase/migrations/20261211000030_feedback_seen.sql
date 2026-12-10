-- 맞은 문제에 온 한마디: 시윤이가 "확인했어"를 누르면 목록에서 빠지게
alter table feedbacks add column if not exists seen_at timestamptz;
