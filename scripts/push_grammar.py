"""content/grammar_*.py → DB(초안). 학습은 sched.upsert, 단원·문제·계획은 api.
사용: python3 scripts/push_grammar.py <keys.txt> [모듈 이름, 기본 grammar_w3_4] [--dry]
예: python3 scripts/push_grammar.py keys.txt grammar_p2b_p3"""
import importlib, json, re, sys, urllib.request, urllib.error
sys.path.insert(0, "content")
_mods = [a for a in sys.argv[2:] if not a.startswith("--")]
LESSONS = importlib.import_module(_mods[0] if _mods else "grammar_w3_4").LESSONS
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
DRY = "--dry" in sys.argv
# --fix=21:9,37:4 → 이미 있는 문제도 내용만 덮어씀(id 유지, 검토 상태는 draft)
FIX = {tuple(map(int, t.split(":"))) for a in sys.argv if a.startswith("--fix=") for t in a[6:].split(",") if t}
def call(op, args=None, fn="api"):
    r = urllib.request.Request(URL.replace("/api", "/" + fn), data=json.dumps({"op": op, "args": args or {}}).encode(),
                               headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(r, timeout=60) as x: return json.loads(x.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")

units = {u["code"]: u for u in call("crud.list", {"table": "units", "eq": {"subject": "grammar"}})}
plan = call("crud.list", {"table": "progress_plans", "eq": {"subject": "grammar"}})
assert len(plan) == 1, plan
plan = plan[0]
for L in LESSONS:
    n, code = L["n"], f"EG-{L['n']:02d}"
    if code not in units:
        if DRY: print("단원 만들 예정", code); continue
        units[code] = call("crud.save", {"table": "units", "row": {"subject": "grammar", "seq": n, "code": code, "title": f"{n}. {L['title']}",
                                                                  "area": L["part_title"], "source": "claude", "status": "draft"}})[0]
    uid = units[code]["id"]
    row = {"lesson_number": n, "part_no": L["part"], "part_title": L["part_title"], "title": L["title"], "objectives": L["objectives"],
           "cartoon": L["cartoon"], "cartoon_note": L["cartoon_note"], "sections": L["sections"], "source_ref": L["src"], "unit_id": uid}
    if DRY: print("학습", n, L["title"]); continue
    print(call("sched.upsert", {"table": "grammar_lessons", "on": "lesson_number", "row": row, "select": "lesson_number,review_status"}, "sched"))
    have = {q["seq"]: q["id"] for q in call("crud.list", {"table": "questions", "eq": {"unit_id": uid}, "select": "id,seq"})}
    made = 0
    for i, x in enumerate(L["questions"], 1):
        if i in have and (n, i) not in FIX: continue
        data = {"lesson": n, "level": x["level"], "concept": x["concept"]}
        if x.get("text"): data["text"] = x["text"]
        if x.get("tiles"): data["tiles"] = x["tiles"]
        if x.get("form"): data["form"] = x["form"]
        if x["qtype"] == "mc":
            if isinstance(x["answer"], list): data["multi"] = True
            ans = {"correct": x["answer"]}
        elif x["qtype"] == "classify":
            data["categories"] = x["cats"]; ans = {"map": x["map"]}
        else: ans = {"accept": x["accept"]}
        call("question.save", {"question": {"subject": "grammar", "unit_id": uid, "stage": {"basic": "concept_check", "apply": "basic", "think": "applied"}[x["level"]],
                                            "qtype": x["qtype"], "skill": x["concept"], "prompt": x["prompt"], "choices": x.get("choices"), "data": data,
                                            "origin": "claude", "review_status": "draft", "seq": i, "difficulty": {"basic": 2, "apply": 3, "think": 4}[x["level"]], **({"id": have[i]} if i in have else {})},
                               "key": {"answer": ans, "explanation": x["expl"], "auto_gradable": True}})
        made += 1
    for k, w in enumerate(L["writing"], 1):
        seq = 100 + k
        if seq in have and (n, seq) not in FIX: continue
        data = {"lesson": n, "word": w["word"], "pos": w["pos"], "meaning": w["meaning"], "use": w["use"], "hint": w["hint"], "grammar": w["grammar"]}
        rubric = f"채점 기준: ① '{w['word']}'를 뜻에 맞게 썼는지 ② 오늘 문법({w['grammar']})을 썼는지 ③ 주어와 동사가 있는 완전한 문장인지 ④ 철자·대문자·문장부호. 예시와 달라도 뜻과 문법이 맞으면 정답."
        call("question.save", {"question": {"subject": "writing", "unit_id": uid, "stage": "basic", "qtype": "sentence", "skill": "영작", "prompt": w["task"], "data": data,
                                            "origin": "claude", "review_status": "draft", "seq": seq, "difficulty": 3, **({"id": have[seq]} if seq in have else {})},
                               "key": {"answer": {"accept": ["(예시) " + w["example"]]}, "explanation": rubric, "rubric": rubric, "auto_gradable": False}})
        made += 1
    print(code, "문제", made)
    if uid not in plan["unit_ids"]:
        plan["unit_ids"].append(uid)
if not DRY:
    print(call("crud.save", {"table": "progress_plans", "row": plan})[0]["unit_ids"][-8:])
