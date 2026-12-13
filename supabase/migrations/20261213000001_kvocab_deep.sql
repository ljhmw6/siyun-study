-- 국어 어휘 새 방식(지향 12/13 승인, 12/15 첫 회차부터)
-- 카드 뒷면(사전식 뜻·같이 쓰는 말·비슷한 말·반대말) + 핵심 3단어 파고들기(C·F·E, 틀리면 한 번 더) + 마무리 8(A3·B2·D1·E1·F1) + 문장 만들기 2
-- 기존 기록은 그대로. 열·단계만 더한다.
alter table vocab_words add column if not exists extra jsonb;  -- {dict, colloc[], syn[{w,diff}], ant[], pair[], core, deep[], final, sentence_qid}

alter table vocab_sessions add column if not exists deep jsonb not null default '[]';  -- 핵심 단어 파고들기 [{id,word_id,type:'deep',rtype,ask,text,options,answer,why,explain,tries[],picked,correct}]
alter table vocab_sessions add column if not exists sentence_qids uuid[] not null default '{}';  -- 문장 만들기 문제(questions, subject kvocab)
alter table vocab_sessions add column if not exists attempt_id uuid references attempts(id) on delete set null;  -- 문장 제출 기록(부모 채점으로 감)
alter table vocab_sessions add column if not exists deep_correct int;
alter table vocab_sessions add column if not exists deep_total int;
alter table vocab_sessions drop constraint if exists vocab_sessions_step_check;
alter table vocab_sessions add constraint vocab_sessions_step_check check (step in ('warmup','cards1','check1','cards2','check2','deep','final','write','done'));

update subject_settings set amount = '8단어 (복습·카드·파고들기·퀴즈·문장)', minutes = 30,
  config = config || '{"detail":"워밍업 · 8단어 카드 · 핵심 단어 파고들기 · 마무리 퀴즈 · 문장 만들기"}'
where subject = 'kvocab';
