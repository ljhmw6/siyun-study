# words.json → vocab_words INSERT SQL (같은 파트·순번이 있으면 내용만 고침, 기존 학습 기록은 그대로)
# 쓰는 법: python3 -I content/kvocab/to_sql.py content/kvocab/words.json 4-100 > out.sql
# 예문 빈칸(example_blank): 예문 안에서 단어(또는 '-다'를 뺀 줄기)를 찾아 그 부분을 빈칸으로 쓴다. 못 찾으면 빈칸 문제를 내지 않는다.
import json, sys

def blank_of(word, ex):
    w = word.strip()
    cands = [w, w.replace(" ", "")]
    if w.endswith("하다"): cands.append(w[:-2])
    if w.endswith("다"): cands.append(w[:-1])
    if w.endswith("한") or w.endswith("적"): cands.append(w)
    for c in cands:
        if len(c) >= 1 and c in ex:
            return c
    # 활용형(추리다 → 추려서): 마지막 글자를 뺀 줄기가 2글자 이상이면
    stem = w[:-2] if w.endswith("다") and len(w) >= 4 else None
    if stem and len(stem) >= 2 and stem in ex:
        return stem
    return None

def q(s):
    return "null" if s is None or s == "" else "'" + str(s).replace("'", "''") + "'"

def main():
    words = json.load(open(sys.argv[1]))
    lo, hi = map(int, (sys.argv[2] if len(sys.argv) > 2 else "1-100").split("-"))
    rows = [w for w in words if lo <= w["part_number"] <= hi]
    out = [f"-- 국어×영어 어휘 파트 {lo}~{hi} ({len(rows)}단어). content/kvocab/to_sql.py로 만듦"]
    out.append("insert into vocab_words(part_number,seq,korean_word,english_word,meaning_ko,example_sentence,example_blank) values")
    vals = []
    for w in rows:
        b = blank_of(w["korean_word"], w["example_sentence"])
        vals.append(f" ({w['part_number']},{w['seq']},{q(w['korean_word'])},{q(w['english_word'])},{q(w['meaning_ko'])},{q(w['example_sentence'])},{q(b)})")
    out.append(",\n".join(vals))
    out.append("on conflict (part_number,seq) do update set korean_word=excluded.korean_word, english_word=excluded.english_word, meaning_ko=excluded.meaning_ko, example_sentence=excluded.example_sentence, example_blank=excluded.example_blank, updated_at=now();")
    print("\n".join(out))

if __name__ == "__main__":
    main()
