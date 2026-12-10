# 와이즈 수능 기출 국어 x 영어 어휘집 PDF → words.json (파트 100개 × 8단어)
# 쓰는 법: python3 -I content/kvocab/parse_pdf.py "<pdf 경로>" content/kvocab/words.json
# 쪽마다 머리글(단어·뜻·예문) 가운데 위치로 칸을 나누고, 왼쪽 칸의 국어 단어 줄을 기준으로 줄을 묶는다.
import json, re, sys
import pdfplumber

LATIN = re.compile(r"^[A-Za-z][A-Za-z'\-\.,()/]*$")

# 줄바꿈 때문에 순서가 섞이는 몇 칸은 원본을 보고 바로잡는다 (파트, 순번) → 고칠 칸
FIX = {
    (66, 6): {"korean_word": "일환", "english_word": "part (of a larger effort)"},
    (67, 2): {"korean_word": "발을 풀다", "english_word": "rest one’s legs"},
}

def parse(path):
    pdf = pdfplumber.open(path)
    parts, problems = [], []
    for pi, page in enumerate(pdf.pages):
        ws = page.extract_words(x_tolerance=2)
        foot = [w for w in ws if w["text"] == "와이즈"]
        heads = {}
        for w in sorted(ws, key=lambda w: w["top"]):  # 머리글은 맨 위 것(본문의 '단어'와 헷갈리지 않게)
            if w["text"] in ("단어", "뜻", "예문") and w["top"] < 210 and w["text"] not in heads:
                heads[w["text"]] = w
        foot = foot or [w for w in ws if w["text"].startswith("와와이이")]
        if len(heads) < 3:
            continue
        # 쪽 아래 '와이즈 영어 N'(뒤쪽 몇 쪽은 글자를 못 읽어서 쪽 순서로: 표지 다음 쪽이 1)
        ftop = foot[0]["top"] if foot else page.height - 25
        nums = [w for w in ws if foot and abs(w["top"] - ftop) < 3 and w["text"].isdigit()]
        num = pi  # 앞 81쪽은 쪽 아래 번호와 모두 같음을 확인. 뒤쪽은 번호 글자가 겹쳐 읽혀서(8822) 쪽 순서로
        if nums and int(nums[0]["text"]) != pi and len(nums[0]["text"]) < 4:
            problems.append(("page", pi, "footer", num))
        c = {k: (v["x0"] + v["x1"]) / 2 for k, v in heads.items()}
        b1, b2 = (c["단어"] + c["뜻"]) / 2, (c["뜻"] + c["예문"]) / 2
        ka = c["단어"] - 25  # 국어 단어는 머리글 '단어'보다 왼쪽에서 시작
        body = [w for w in ws if heads["단어"]["bottom"] + 2 < w["top"] < ftop - 3 and "와와이이" not in w["text"] and "영영어어" not in w["text"]]
        left = [w for w in body if w["x0"] < b1]
        # 국어 단어(왼쪽, 한글) 줄을 기준점으로
        anchors = []
        for w in sorted(left, key=lambda w: (w["top"], w["x0"])):
            # 한글 낱말, 또는 맨 왼쪽에서 시작하는 영문 낱말(예: OTT)
            if LATIN.match(w["text"]) and w["x0"] > ka:
                continue
            if anchors and abs(anchors[-1]["top"] - w["top"]) < 6:
                anchors[-1]["ko"].append(w); continue
            anchors.append({"top": w["top"], "ko": [w]})
        rows = []
        for a in anchors:
            ko = sorted(a["ko"], key=lambda w: w["x0"])
            ko = [x for x in ko if x["text"] not in ("-", "–")]  # 영어 칸이 비어 있는 줄의 '-'
            han = [x for x in ko if not LATIN.match(x["text"])]
            rows.append({"ko": [x["text"] for x in (han or ko)], "top": a["top"], "en": [x for x in ko if han and LATIN.match(x["text"])], "mean": [], "ex": []})
        def near(t):
            return min(rows, key=lambda r: abs(r["top"] - t))
        inrow = {id(x) for a in anchors for x in a["ko"]}
        for w in body:
            if w["x0"] < b1:
                if id(w) not in inrow and LATIN.match(w["text"]):
                    near(w["top"])["en"].append(w)
                continue
            near(w["top"])["mean" if w["x0"] < b2 else "ex"].append(w)
        def join(ws):
            ws = sorted(ws, key=lambda w: (round(w["top"] / 4), w["x0"]))
            return " ".join(w["text"] for w in ws)
        words = []
        for i, r in enumerate(rows):
            w = {"part_number": num, "seq": i + 1, "korean_word": " ".join(r["ko"]), "english_word": join(r["en"]), "meaning_ko": join(r["mean"]), "example_sentence": join(r["ex"])}
            w.update(FIX.get((num, i + 1), {}))
            words.append(w)
        if len(words) != 8 or any(not (w["english_word"] and w["meaning_ko"] and w["example_sentence"]) for w in words):
            problems.append((num, len(words)))
        parts.append(words)
    return parts, problems

if __name__ == "__main__":
    parts, problems = parse(sys.argv[1])
    flat = [w for p in parts for w in p]
    json.dump(flat, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
    print("parts", len(parts), "words", len(flat), "problems", problems)
