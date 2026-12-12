-- 이용권(쿠폰): 코인과 상관없이 부모가 발급하는 보상(처음엔 시윤랩 프로젝트 완료 보상 "게임 또는 애니 1시간 이용권").
-- 발급(issued) → 아이가 쓰겠다고 신청(requested) → 부모 승인(used) / 부모가 다음에(issued로 돌아감)
create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  source text not null default 'lab',
  ref uuid,                 -- 시윤랩 프로젝트 id
  ref_title text,
  note text,                -- 부모가 아이에게 남기는 한마디
  status text not null default 'issued' check (status in ('issued','requested','used')),
  issued_at timestamptz not null default now(),
  requested_at timestamptz,
  used_at timestamptz,
  unique (source, ref)
);
alter table coupons enable row level security;
