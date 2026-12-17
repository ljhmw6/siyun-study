"""D:\\study\\국어 1·2단계 어휘 docx → content/lex/words.json (파트·단어·한자·뜻·예문·구별 포인트)
사용: python3 -I content/lex/parse_docx.py <1단계.docx> <2단계.docx> <3단계.docx>
파트 번호: 1단계 101~120, 2단계 201~212, 3단계(사자성어·관용 표현, 회당 4개) 301~324"""
import json, re, sys, zipfile

def paras(path):
    x = zipfile.ZipFile(path).read("word/document.xml").decode()
    out = []
    for p in re.findall(r"<w:p[ >].*?</w:p>", x, flags=re.S):
        t = re.sub(r"<[^>]+>", "", re.sub(r"<w:br/>", " ", p)).replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").strip()
        if t: out.append(t)
    return out

HEAD = {"어휘 (한자)", "핵심 뜻", "핵심 뜻 (어근 풀이)", "비문학·실전 예문", "추론 포인트 / 구별"}

def stage12(path, base):
    ps, parts, cur = paras(path), [], None
    i = 0
    while i < len(ps):
        m = re.match(r"\d+주차-\d+ \(Part (\d+)\)\. (.+)", ps[i])
        if m:
            cur = {"part": base + int(m.group(1)), "title": m.group(2), "intro": ps[i + 1], "words": []}
            parts.append(cur); i += 2; continue
        if cur is not None and ps[i] not in HEAD:
            m = re.match(r"(.+?) ?\(([^)]+)\)$", ps[i])
            if m and i + 3 < len(ps):
                cur["words"].append({"word": m.group(1).strip(), "hanja": m.group(2), "meaning": ps[i + 1], "example": ps[i + 2], "point": ps[i + 3]})
                i += 4; continue
        i += 1
    return parts

def stage3(path):
    ps, parts, cur, theme = paras(path), [], None, None
    i = 0
    while i < len(ps):
        m = re.match(r"(\d+)주차 · (\d)회차$", ps[i])
        if m:
            n = (int(m.group(1)) - 1) * 2 + int(m.group(2))
            cur = {"part": 300 + n, "title": ps[i + 1], "intro": None, "words": []}
            parts.append(cur); i += 2; continue
        if cur is not None and len(cur["words"]) < 4 and i + 2 < len(ps) and not ps[i].startswith("■"):
            m = re.match(r"(.+?)\(([^)]+)\)$", ps[i])
            word, hanja = (m.group(1), m.group(2)) if m else (ps[i], None)
            cur["words"].append({"word": word.strip(), "hanja": hanja, "meaning": ps[i + 1], "example": ps[i + 2], "point": None})
            i += 3; continue
        i += 1
    return parts

if __name__ == "__main__":
    a, b, c = sys.argv[1:4]
    parts = stage12(a, 100) + stage12(b, 200) + stage3(c)
    for p in parts:
        n = 4 if p["part"] > 300 else 8
        assert len(p["words"]) == n, (p["part"], p["title"], [w["word"] for w in p["words"]])
    json.dump(parts, open("content/lex/words.json", "w"), ensure_ascii=False, indent=1)
    print(len(parts), "parts", sum(len(p["words"]) for p in parts), "words")
