# 영어 문법 콘텐츠 공용 도우미(11번~). 블록 모양은 grammar_w1_2.py·grammar_w3_4.py와 같고,
# 12/18 지향 지시(question_forms)대로 OX·빈칸·연결·순서·오류 찾기·사례 분류를 섞어 쓰기 위한 도우미를 더했다.
# 문제 dict의 "kind"는 검사용 표시(check_lesson)일 뿐 DB에는 안 들어간다. "form"은 data.form(ox/match/order)으로 들어간다.
import re

def t(body): return {"t": "text", "body": body}
def card(title, body, tone="slate"): return {"t": "card", "title": title, "body": body, "tone": tone}
def rule(body): return {"t": "rule", "body": body}
def pts(items, title=None): return {"t": "points", "items": items, **({"title": title} if title else {})}
def table(head, rows, title=None, note=None): return {"t": "table", "head": head, "rows": rows, **({"title": title} if title else {}), **({"note": note} if note else {})}
def pat(parts, ko=None, title=None, note=None):
    return {"t": "pattern", "parts": [{"w": w, "r": r} for w, r in parts], **({"ko": ko} if ko else {}), **({"title": title} if title else {}), **({"note": note} if note else {})}
def ex(en, ko, why=None, level="basic", parts=None):
    b = {"t": "example", "en": en, "ko": ko, "level": level}
    if why: b["why"] = why
    if parts: b["parts"] = [{"w": w, "r": r} for w, r in parts]
    return b
def cmp(wrong, right, why): return {"t": "compare", "wrong": wrong, "right": right, "why": why}
def fold(title, blocks): return {"t": "fold", "title": title, "blocks": blocks}
def motto(body): return {"t": "motto", "body": body}
def sec(key, title, blocks): return {"key": key, "title": title, "blocks": blocks}

CART = lambda n: [{"src": f"/grammar/{n:02d}_1.webp", "caption": "도입 만화"}, {"src": f"/grammar/{n:02d}_2.webp", "caption": "핵심 만화"}]

# ── 문제 ──
def mc(level, prompt, choices, answer, expl, concept, text=None, kind="choice"):
    return dict(level=level, qtype="mc", prompt=prompt, choices=choices, answer=answer, expl=expl, concept=concept, text=text, kind=kind)
def err(level, prompt, choices, answer, expl, concept):
    """오류 찾기: 틀린 문장·틀린 설명·틀린 부분 고르기"""
    return mc(level, prompt, choices, answer, expl, concept, kind="error")
def ox(level, statement, ok, expl, concept):
    return dict(level=level, qtype="mc", prompt="맞으면 O, 틀리면 X를 골라 봐.\n\n" + statement, choices=["O", "X"], answer=0 if ok else 1,
                expl=expl, concept=concept, form="ox", kind="ox")
def short(level, prompt, accept, expl, concept, text=None, tiles=None, kind="blank"):
    return dict(level=level, qtype="short", prompt=prompt, accept=accept, expl=expl, concept=concept, text=text, tiles=tiles,
                kind="tiles" if tiles else kind)
def fix(level, prompt, accept, expl, concept):
    """오류 찾기(고쳐 쓰기)"""
    return short(level, prompt, accept, expl, concept, kind="error")
def classify(level, prompt, items, mp, cats, expl, concept):
    return dict(level=level, qtype="classify", prompt=prompt, choices=items, map=mp, cats=cats, expl=expl, concept=concept, kind="classify")
def match(level, prompt, items, mp, cats, expl, concept):
    return dict(level=level, qtype="classify", prompt=prompt, choices=items, map=mp, cats=cats, expl=expl, concept=concept, form="match", kind="match")
def order(level, prompt, steps, shuffled, expl, concept):
    """순서 배열(세로 조각). steps = 정답 순서, shuffled = 화면에 보이는 순서"""
    assert sorted(steps) == sorted(shuffled) and steps != shuffled
    return dict(level=level, qtype="short", prompt=prompt, accept=[" ".join(steps)], tiles=shuffled, expl=expl, concept=concept, form="order", kind="order")

# 영작: (word, pos, meaning, use, task, hint, example, grammar)
def wr(word, pos, meaning, use, task, hint, example, grammar):
    return dict(word=word, pos=pos, meaning=meaning, use=use, task=task, hint=hint, example=example, grammar=grammar)

# 지금까지 영작(writing)에 쓴 단어(12/22 DB 기준) — 새 주제에서 겹치지 않게
USED_WORDS = set("advice arrive become believe borrow brush collect congratulate culture danger decide delicious dictionary different difficult discuss energy exercise festival forget future happiness homework hour hurry idea important information introduce invite library memory neighbor person practice problem remember surprise tooth travel umbrella understand vegetable village".split())

_norm = lambda s: re.sub(r"[\s.,!?'’]", "", s).lower()

def check_lesson(L, seen_words):
    n = L["n"]; qs = L["questions"]
    assert len(qs) == 9, (n, len(qs))
    kinds = [q["kind"] for q in qs]
    assert len(set(kinds)) >= 4, (n, kinds)
    assert kinds.count("choice") <= 4, (n, "4지선다 많음", kinds)
    assert "error" in kinds, (n, "오류 찾기 없음")
    assert ("classify" in kinds or "match" in kinds), (n, "분류/연결 없음")
    for i, q in enumerate(qs, 1):
        if q["qtype"] == "mc":
            a = q["answer"] if isinstance(q["answer"], list) else [q["answer"]]
            assert all(0 <= x < len(q["choices"]) for x in a), (n, i)
            assert len(set(q["choices"])) == len(q["choices"]), (n, i, "보기 중복")
        elif q["qtype"] == "classify":
            assert set(q["map"]) == set(q["choices"]) and set(q["map"].values()) <= set(q["cats"]), (n, i)
        else:
            assert q["accept"] and all(a.strip() for a in q["accept"]), (n, i)
            if q["kind"] == "error":  # 고쳐 쓰기: 틀린 문장을 그대로 내면 정답이 되면 안 됨
                wrong = q["prompt"].split("\n")[-1].split("  ")[-1]
                assert all(_norm(a) != _norm(wrong) for a in q["accept"]), (n, i, "틀린 문장과 정답이 같게 채점됨")
            if q.get("tiles") and q.get("form") != "order":
                assert sorted(_norm(w) for w in q["tiles"]) == sorted(_norm(w) for w in q["accept"][0].split()), (n, i, "조각≠정답")
    assert len(L["writing"]) == 2
    for w in L["writing"]:
        assert w["word"] not in USED_WORDS and w["word"] not in seen_words, (n, "영작 단어 겹침", w["word"])
        seen_words.add(w["word"])
    keys = [s["key"] for s in L["sections"]]
    assert keys[0] == "intro" and "summary" in keys, (n, keys)
