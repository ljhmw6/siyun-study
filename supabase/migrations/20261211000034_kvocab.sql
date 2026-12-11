-- 국어×영어 어휘 학습(지향 12/11 명세): 기존 '어휘'(하루 15문항 뜻 고르기)를 12/13까지만 하고,
-- 12/15부터 화·금 주 2회, 회당 8단어(와이즈 수능 기출 국어 x 영어 어휘집 파트 1개)로 바꾼다.
-- 흐름: 워밍업 복습(2회차부터) → 8단어 카드(4개씩 두 묶음, 묶음마다 미니 체크) → 마무리 인출 퀴즈 8문제.
-- 기존 기록은 지우지 않는다. 표 추가·설정 추가만.

insert into subjects(code,name,seq,mode,in_stats) values ('kvocab','국어 어휘',9,'online',true) on conflict (code) do nothing;

-- batch 'lesson': 일정에는 칸만 만들고, 시윤이가 열 때 '아직 안 끝낸 첫 파트'를 붙인다(영어 문법과 같은 방식)
insert into subject_settings(subject,days,amount,minutes,active,config)
values ('kvocab','{2,5}','8단어 (복습·카드·퀴즈)',20,true,'{"batch":"lesson","detail":"워밍업 복습 · 8단어 카드 · 마무리 퀴즈"}')
on conflict (subject) do nothing;

-- 예전 어휘는 12/13까지만
update subject_settings set config = config || '{"until":"2026-12-13"}' where subject = 'vocab';

-- 단어(파트 1~100 × 8). example_blank: 예문에서 빈칸으로 만들 글자(못 찾으면 null → 빈칸 문제 안 냄)
create table if not exists vocab_words (
  id uuid primary key default gen_random_uuid(),
  part_number int not null check (part_number between 1 and 100),
  seq int not null check (seq between 1 and 12),
  korean_word text not null,
  english_word text,
  meaning_ko text not null,
  example_sentence text not null,
  example_blank text,
  active boolean not null default true,        -- 부모가 '이 단어 빼기'를 누르면 false(초등에 안 맞는 단어)
  updated_at timestamptz not null default now(),
  unique (part_number, seq)
);

-- 단어별 학습 상태. 사용자는 시윤이 한 명이지만 명세대로 user_id를 둔다(로그인이 없어 'siyun' 고정)
create table if not exists vocab_word_progress (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default 'siyun',
  word_id uuid not null references vocab_words(id) on delete cascade,
  part_number int not null,
  status text not null default 'new' check (status in ('new','learning','review','mastered')),
  wrong_count int not null default 0,
  correct_count int not null default 0,
  streak int not null default 0,               -- 연속으로 맞힌 횟수(마무리 퀴즈·워밍업)
  next_review_at timestamptz,
  last_reviewed_at timestamptz,
  first_seen_at timestamptz not null default now(),
  unique (user_id, word_id)
);
create index if not exists vocab_word_progress_due on vocab_word_progress(user_id, next_review_at);

-- 한 회차(파트 하나) 진행. 문제는 회차를 열 때 만들어 저장(정답 포함, 아이에게는 정답을 빼고 보낸다)
create table if not exists vocab_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default 'siyun',
  part_number int not null,
  schedule_item_id uuid references schedule_items(id) on delete set null,
  status text not null default 'learning' check (status in ('learning','done')),
  step text not null default 'warmup' check (step in ('warmup','cards1','check1','cards2','check2','final','done')),
  word_ids uuid[] not null default '{}',
  warmup jsonb not null default '[]',          -- [{id,word_id,type,prompt,options,answer, picked, correct}]
  check1 jsonb not null default '[]',
  check2 jsonb not null default '[]',
  final jsonb not null default '[]',
  warmup_correct int, warmup_total int,
  final_correct int, final_total int,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists vocab_sessions_part on vocab_sessions(part_number);
-- 끝나지 않은 회차는 한 번에 하나만(거의 동시에 두 번 열어도 회차가 둘 생기지 않게)
create unique index if not exists vocab_sessions_one_open on vocab_sessions(user_id) where status = 'learning';

alter table vocab_words enable row level security;
alter table vocab_word_progress enable row level security;
alter table vocab_sessions enable row level security;

insert into progress_plans(subject,label,start_date,end_date,unit_ids,seq)
select 'kvocab','국어×영어 어휘 1~100 (12/15~, 화·금)','2026-12-15','2027-12-31','{}',1
where not exists (select 1 from progress_plans where subject='kvocab');

-- 먼저 시험해 볼 1~3파트(24단어). 나머지는 content/kvocab/to_sql.py로 만든 SQL로 넣는다
-- 국어×영어 어휘 파트 1~3 (24단어). content/kvocab/to_sql.py로 만듦
insert into vocab_words(part_number,seq,korean_word,english_word,meaning_ko,example_sentence,example_blank) values
 (1,1,'정보','information','지식이나 소식 같은 자료','인터넷에서 필요한 정보를 찾았어요.','정보'),
 (1,2,'시각적','visual','눈으로 볼 수 있는 형태','시각적 자료를 사용하면 이해하는 데 도움이 돼요.','시각적'),
 (1,3,'자극','stimulus','반응을 일으키게 하는 것','그림은 아이들에게 자극을 주어 상상력을 키워요.','자극'),
 (1,4,'단서','clue','문제 해결의 실마리가 되는 정보','선생님의 조언은 문제를 푸는 단서가 되었어요.','단서'),
 (1,5,'학습','learning','공부하여 배움을 얻는 것','학습 시간을 잘 활용하는 것이 중요해요.','학습'),
 (1,6,'추리다','select','섞여 있는 것에서 여럿을 골라내다','책에서 필요한 정보를 추려서 정리했어요.',null),
 (1,7,'색인','index','책이나 자료에서 찾아보기 쉽게 만든 목록','책 뒤쪽의 색인에서 단어를 찾았어요.','색인'),
 (1,8,'용이','ease','쉽게 할 수 있는 것','인터넷을 사용하니 검색이 더 용이해요.','용이'),
 (2,1,'대비','preparation','어떤 상황에 미리 준비하는 것','태풍을 대비하기 위해 창문을 단단히 고정했어.','대비'),
 (2,2,'주의','attention','집중해서 신경 쓰는 것','도로를 건널 때는 주의를 기울여야 해.','주의'),
 (2,3,'중요도','importance','일이나 정보가 가지는 필요성이나 가치의 정도','계획을 세울 때 작업의 중요도를 먼저 따져 보아야 해.','중요도'),
 (2,4,'판정','judgment','옳고 그름이나 상황을 평가하고 결정하는 것','심판의 판정이 공정하지 않다고 느껴졌어.','판정'),
 (2,5,'삭제','deletion','불필요한 것을 없애거나 지우는 것','잘못된 내용을 삭제하고 다시 수정했어.','삭제'),
 (2,6,'체계','system','일이나 구조가 정리되고 짜임새 있게 구성된 상태','시험 공부를 체계적으로 하기 위해 계획표를 만들었어.','체계'),
 (2,7,'반복','repetition','같은 행동이나 일을 되풀이함','영어 단어를 반복해서 읽으며 암기했어.','반복'),
 (2,8,'어휘','vocabulary','단어나 표현의 모임','어휘력을 키우기 위해 매일 새로운 단어를 외웠어.','어휘'),
 (3,1,'전통문화','traditional culture','오래전부터 내려오는 특별한 문화','민속촌에 가서 널뛰기를 하며 전통문화를 체험했다.','전통문화'),
 (3,2,'생산 기술','production technology','물건을 만들어 내는 기술','농부들은 생산 기술을 발전시켜 더 많은 곡식을 수확했다.','생산 기술'),
 (3,3,'도입','introduction','새로운 것을 처음으로 받아들임','학교에서는 새로운 교육 방식을 도입했다.','도입'),
 (3,4,'풍요','abundance','넉넉한 상태','가을 수확 덕분에 마을은 물질적 풍요를 누렸다.','풍요'),
 (3,5,'이권','interests','이익','경제적 이권을 위해 여러 회사가 경쟁했다.','이권'),
 (3,6,'격화','intensification','상황이 더 심각해짐','두 팀의 경기에서 긴장이 격화되었다.','격화'),
 (3,7,'관념','concept','어떤 것에 대한 생각이나 믿음','전통 관념이 새로운 관념과 조화를 이루어야 한다.','관념'),
 (3,8,'열등','inferiority','남보다 부족하다고 여김','자신을 열등하게 생각하면 꿈을 이루기 어렵다.','열등')
on conflict (part_number,seq) do update set korean_word=excluded.korean_word, english_word=excluded.english_word, meaning_ko=excluded.meaning_ko, example_sentence=excluded.example_sentence, example_blank=excluded.example_blank, updated_at=now();
