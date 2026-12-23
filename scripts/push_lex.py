"""새 어휘(12/21~): content/lex/words.json(전체 단어) + content/lex/deep_*.py(깊게 보기 콘텐츠) → vocab_words(파트 101~), 문장 만들기 문제
사용: python3 scripts/push_lex.py <keys.txt> [deep 모듈 이름 ...] [--dry]
- 영어 없음. 쉬운 뜻 = 자료의 '추론 포인트'(괄호 설명 뺌), 사전식 뜻(extra.dict) = 자료의 '핵심 뜻', 한자 extra.hanja"""
import importlib, json, re, sys, uuid, urllib.request, urllib.error
sys.path.insert(0, "content/lex")
BASE = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
DRY = "--dry" in sys.argv
mods = [importlib.import_module(m) for m in sys.argv[2:] if not m.startswith("--")]
NS = uuid.UUID("7c1e2d3f-4a5b-4c6d-8e9f-a0b1c2d3e4f5")
FIX_HANJA = {"전체": "全體", "신뢰": "信賴", "검증": "檢證", "지향": "志向"}  # 자료 표기 오류 바로잡기
# 자료 회차 제목 바로잡기(211에는 決 낱말이 없음: 결여 缺, 결속·귀결·직결 結)
FIX_TITLE = {211: "[어근 확장] ‘결(結: 맺다·缺: 모자라다)’ & ‘해(解: 풀다)’ 계열"}
# 자료 '핵심 뜻'의 어근 표기 오류 바로잡기(깊게 보기 설명과 맞춤)
FIX_DICT = {
    "추구": "[追 쫓을 추] 목적을 이룰 때까지 뒤쫓아 구함. 가치나 이상을 끝까지 찾아 나섬.",
    "대안": "[代 대신할 대] 어떤 안을 대신할 수 있는 새로운 방안.",
    "대비": "[對 마주할 대] 두 가지의 차이를 밝히기 위하여 서로 맞대어 비교함. (※ '미리 준비함'의 대비는 對備로 다른 낱말)",
    "타산적": "[打 셈할 타] 자기에게 이익이 되는지 손해가 되는지만을 먼저 따지고 계산하는 태도.",
    "타협": "[妥 온당할 타] 어떤 일을 해결하기 위하여 서로 양보하여 협의함.",
    "배려": "[配 나눌 배·慮 생각할 려] 남의 처지를 헤아려 도와주거나 보살펴 주려고 마음을 씀.",
}

# 자료 예문 바로잡기(낱말 뜻과 안 맞는 예문)
FIX_EX = {
    "조삼모사": "간식을 아침에 세 개, 저녁에 네 개 주던 것을 아침에 네 개, 저녁에 세 개로 바꿔 주자 하루 개수는 똑같은데도 좋아하는 모습은 조삼모사다.",
    "망양보뢰": "자전거를 자물쇠 없이 세워 두었다가 도둑맞은 뒤에야 튼튼한 자물쇠를 사는 것은 소 잃고 외양간 고치는 망양보뢰다.",
    "견강부회": "게임을 오래 하면 손가락이 빨라져 피아노도 잘 치게 된다며 아무 상관 없는 이유를 끌어다 붙이는 것은 견강부회다.",
}


def call(fn, op, args):
    r = urllib.request.Request(f"{BASE}/{fn}", data=json.dumps({"op": op, "args": args}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(r, timeout=120) as x:
            return json.loads(x.read())["data"]
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")


def easy(s):
    s = re.sub(r"\s*\((?:‘|')[^)]*\)", "", s or "")
    return s.strip() or None


def blank_of(word, ex):
    if word in ex: return word
    for cut in ("하다", "적"):
        if word.endswith(cut) and word[: -len(cut)] in ex: return word[: -len(cut)]
    return None


W = {}
for m in mods: W.update(m.W)
parts = json.load(open("content/lex/words.json"))
rows, qs, ks = [], [], []
for p in parts:
    for i, w in enumerate(p["words"], 1):
        k = (p["part"], w["word"])
        ex = {"hanja": FIX_HANJA.get(w["word"], w["hanja"]), "dict": FIX_DICT.get(w["word"], w["meaning"]), "theme": FIX_TITLE.get(p["part"], p["title"])}
        deep = dict(W.get(k, {}))
        sent = deep.pop("sentence", None)
        ex.update(deep)
        if sent:
            qid = str(uuid.uuid5(NS, f"lex-sentence-{k[0]}-{i}"))
            ex["sentence_qid"] = qid
            qs.append({"id": qid, "subject": "kvocab", "stage": "descriptive", "qtype": "sentence", "prompt": sent["prompt"],
                       "data": {"kind": "kvocab_sentence", "part": k[0], "seq": i, "word": k[1], "rtype": "E", "link": sent["link"]},
                       "origin": "claude", "review_status": "approved", "core": True, "seq": k[0] * 10 + i})
            ks.append({"question_id": qid, "answer": {"example": sent["example"]}, "explanation": "예시: " + sent["example"],
                       "rubric": f"① 낱말 '{k[1]}'을(를) 뜻에 맞게 썼나 ② 접속어({sent['link']})로 두 생각을 이어 한 문장(복문)으로 썼나 ③ 앞뒤가 논리적으로 맞나(이유·대비·결과) ④ 주어진 상황에 맞나 ⑤ 완전한 문장인가",
                       "auto_gradable": False})
        rows.append({"part_number": k[0], "seq": i, "korean_word": w["word"], "english_word": None, "meaning_ko": easy(w["point"]) or w["meaning"],
                     "example_sentence": FIX_EX.get(w["word"], w["example"]), "example_blank": blank_of(w["word"], FIX_EX.get(w["word"], w["example"])), "extra": ex})
missing = set(W) - {(r["part_number"], r["korean_word"]) for r in rows}
assert not missing, missing
NW = {p["part"]: len(p["words"]) for p in parts}
for pn in sorted({k[0] for k in W}):
    vs = [v for (pp, _), v in W.items() if pp == pn]
    c = sum(1 for v in vs if v.get("core")); f = sum(1 for v in vs if v.get("final")); s = sum(1 for v in vs if v.get("sentence"))
    # 8단어 회차: 핵심 3·마무리 5·문장 2 / 사자성어 4단어 회차: 핵심 2·마무리 4(전부)·문장 2
    assert (c, f, s) == ((3, 5, 2) if NW[pn] > 4 else (2, 4, 2)), (pn, c, f, s)
    # 두 번째 묶음(5~8번) 짝 맞추기는 extra.syn[0]을 쓰므로 모든 단어에 syn이 있어야 함
    no_syn = [w for (pp, w), v in W.items() if pp == pn and not v.get("syn")]
    assert not no_syn, (pn, no_syn)
print(f"단어 {len(rows)}개, 깊게 보기 {len(W)}개, 문장 만들기 {len(qs)}개")
if DRY:
    print(json.dumps(rows[0], ensure_ascii=False)[:600]); sys.exit()
if qs:
    call("api", "crud.save", {"table": "questions", "rows": qs})
    call("api", "crud.save", {"table": "question_keys", "rows": ks})
for a in range(0, len(rows), 60):
    print(call("kvocab", "kvocab.add_words", {"rows": rows[a:a + 60]}))
