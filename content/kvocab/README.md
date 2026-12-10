# 국어×영어 어휘 (와이즈 수능 기출 국어 x 영어 어휘집)

- `words.json`: PDF에서 뽑은 100파트 × 8단어(800개). 필드: part_number, seq, korean_word, english_word, meaning_ko, example_sentence
  - 원본에 영어가 비어 있는 단어: 파트 12·20·40·62 일부(영어 문제 대신 뜻·빈칸 문제로 나감)
  - 파트 97·98 첫 단어 '조성'은 원본에 두 번 있음
- `parse_pdf.py`: PDF → words.json. `python3 -I content/kvocab/parse_pdf.py "<pdf>" content/kvocab/words.json`
- `to_sql.py`: words.json → vocab_words INSERT(같은 파트·순번이면 내용만 고침). `python3 -I content/kvocab/to_sql.py content/kvocab/words.json 4-100 > out.sql`
  - 예문 빈칸(example_blank)도 여기서 정한다. 못 찾으면 null → 빈칸 문제 안 냄
- 파트 1~3은 migration 20261211000034_kvocab.sql에 들어 있음
