-- 과학 KPSO 학습 자료(사회처럼 학습 먼저 → 개념 확인 8 → 서술형 2, 12/14~). 단원·날(day 1/2)마다 1개.
-- sections: [{key,title,lead?,blocks:[...]}] (사회·문법 블록 + 과학 블록 think·tip·warn·imgs·conds), summary: 오늘 꼭 기억할 것 문장들
create table if not exists science_lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references units(id) on delete cascade,
  day int not null check (day in (1, 2)),
  title text not null,
  minutes int not null default 8,
  source_ref text,
  sections jsonb not null default '[]'::jsonb,
  summary jsonb not null default '[]'::jsonb,
  review_status text not null default 'draft' check (review_status in ('draft', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (unit_id, day)
);
-- 아이가 학습을 다 읽은 기록(과제별 1번, 읽은 시간 초)
create table if not exists science_lesson_reads (
  assignment_id uuid primary key references assignments(id) on delete cascade,
  lesson_id uuid not null references science_lessons(id) on delete cascade,
  seconds int,
  read_at timestamptz not null default now()
);
alter table science_lessons enable row level security;
alter table science_lesson_reads enable row level security;
