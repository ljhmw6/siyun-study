-- 오늘의 어린이 신문(지향 12/20): 매일 밤 12시(서울) 예약 작업이 전날 소식으로 신문 한 호를 만들어 넣는다.
-- 시윤이는 읽고 기사 하나를 골라 짧은 감상문을 쓰고, 부모는 감상문을 보고 한마디를 남길 수 있다.
-- 처음 일주일쯤은 부모가 검토(draft → approved)한 뒤 보이고, 문제 없으면 설정에서 '바로 보여 주기'로 바꾼다.
create table if not exists news_issues (
  id uuid primary key default gen_random_uuid(),
  issue_date date not null unique,              -- 아이가 읽는 날(= 소식 날짜 다음 날)
  news_date date not null,                      -- 소식이 나온 날(전날)
  status text not null default 'draft' check (status in ('draft','approved','hidden')),
  articles jsonb not null default '[]',
  -- [{id, field: 과학|사회|경제|수학|기술|환경|세계|문화, emoji, title, summary, body:[문단], words:[{word, meaning}],
  --   think: 생각해 볼 질문, sources:[{name, url}], hidden?: true}]
  note text,                                    -- 만든 쪽 메모(부모에게만)
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

create table if not exists news_responses (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references news_issues(id) on delete cascade,
  article_id text not null,                     -- 감상문 쓴 기사
  body text not null check (char_length(body) between 1 and 2000),
  reply text,                                   -- 부모 한마디
  replied_at timestamptz,
  reply_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (issue_id)                             -- 하루 한 편
);

alter table news_issues enable row level security;
alter table news_responses enable row level security;

-- 검토 모드: review=true면 새 호는 draft로 들어가 부모 승인 뒤 보임. false면 바로 approved.
insert into app_settings(key, value) values ('news', '{"review": true}') on conflict (key) do nothing;

-- 12/20 지향: 감상문 내면 코인 3(호마다 한 번). DB에 적용됨
insert into xp_rules(code, label, xp, daily_cap) values ('news_essay', '신문 감상문', 3, 3)
on conflict (code) do update set label = excluded.label, xp = excluded.xp, daily_cap = excluded.daily_cap;
