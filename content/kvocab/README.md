# 국어×영어 어휘 (와이즈 수능 기출 국어 x 영어 어휘집)

- `words.json`: PDF에서 뽑은 100파트 × 8단어(800개). 필드: part_number, seq, korean_word, english_word, meaning_ko, example_sentence
  - 원본에 영어가 비어 있는 단어: 파트 12·20·40·62 일부(영어 문제 대신 뜻·빈칸 문제로 나감)
  - 파트 97·98 첫 단어 '조성'은 원본에 두 번 있음
- `parse_pdf.py`: PDF → words.json. `python3 -I content/kvocab/parse_pdf.py "<pdf>" content/kvocab/words.json`
- `to_sql.py`: words.json → vocab_words INSERT(같은 파트·순번이면 내용만 고침). `python3 -I content/kvocab/to_sql.py content/kvocab/words.json 4-100 > out.sql`
  - 예문 빈칸(example_blank)도 여기서 정한다. 못 찾으면 null → 빈칸 문제 안 냄
- 파트 1~3은 migration 20261211000034_kvocab.sql에 들어 있음

## 새 방식(12/13 지향 승인, 12/15~): 카드 뒷면 · 핵심 3단어 파고들기 · 마무리 8 · 문장 만들기 2
- `deep_w1_2.py`: 파트 1~4 콘텐츠(형식·원칙은 파일 맨 위 설명). 2주치(4파트)씩 `deep_w3_4.py`처럼 더 만든다.
- 넣기: `python3 scripts/push_kvocab_deep.py <keys.txt> deep_w1_2` → vocab_words.extra(kvocab 함수 `kvocab.set_extra`) + 문장 만들기 문제(questions·question_keys, id는 uuid5 고정이라 다시 넣어도 덮어씀)
- extra가 없는 파트는 예전 방식(카드·뜻·영어 퀴즈, 문장 만들기 없음)으로 나간다 → 회차 전에 미리 넣을 것.
- 파트마다 핵심 3 · 마무리 문항 5(B2·D1·E1·F1) · 문장 2 (스크립트가 확인)
