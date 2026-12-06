-- AI 코치 답이 어느 질문에 대한 것인지 연결(부모 승인 시 그 질문을 '답 받음'으로 바꾼다)
alter table lab.ai_messages add column if not exists reply_to uuid references lab.ai_messages(id);
