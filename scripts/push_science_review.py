"""content/science_review_1.py → 학습(sched.lesson_save) + 개념 확인 8 · 서술형 2(question.save, draft).
사용: python3 scripts/push_science_review.py <keys.txt>   (이미 있는 seq는 건너뜀)
단원(REV-01)과 진도 계획 순서는 SQL로 먼저 넣는다."""
import json, sys, urllib.request, urllib.error
sys.path.insert(0, "content")
from science_review_1 import CODE, LESSON, CHECKS, ESSAYS

URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
def call(op, args=None, url=URL):
    r = urllib.request.Request(url, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(r, timeout=60) as x: return json.loads(x.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")

c, day, title, src, secs, summ = LESSON
print(call("sched.lesson_save", {"lessons": [dict(code=c, day=day, title=title, minutes=8, source_ref=src, sections=[dict(key=f"s{i+1}", **x) for i, x in enumerate(secs)], summary=summ)]}, URL.replace("/api", "/sched")))
unit = [u for u in call("crud.list", {"table": "units", "eq": {"subject": "science"}}) if u.get("code") == CODE][0]
have = {q.get("seq") for q in call("crud.list", {"table": "questions", "eq": {"unit_id": unit["id"]}, "limit": 100})}
made = 0
for i, ch in enumerate(CHECKS):
    seq = 1 + i
    if seq in have: continue
    qtype, prompt, choices, ans, expl, kp = ch[:6]
    data = {"kpso": {"code": kp}, "day": 1, "role": "check", "added": "review"}
    if qtype == "classify": data["categories"] = ch[6]; choices = list(ans.keys())
    call("question.save", {"question": {"subject": "science", "unit_id": unit["id"], "origin": "claude", "review_status": "draft", "core": True, "seq": seq,
                                        "stage": "concept_check", "qtype": qtype, "skill": "개념 확인", "prompt": prompt, "choices": choices, "data": data},
                           "key": {"answer": {"correct": ans} if qtype == "mc" else {"map": ans}, "explanation": expl, "auto_gradable": True}})
    made += 1
for i, e in enumerate(ESSAYS):
    seq = 101 + i
    if seq in have: continue
    data = {"kpso": e["kpso"], "day": 1, "role": "essay", "frame": True, "guide": e["guide"], "answer_mode": "type", "added": "review"}
    call("question.save", {"question": {"subject": "science", "unit_id": unit["id"], "origin": "claude", "review_status": "draft", "core": True, "seq": seq,
                                        "stage": "descriptive", "qtype": "essay", "skill": "서술형", "prompt": e["prompt"], "data": data},
                           "key": {"answer": {"example": e["example"]}, "rubric": e["rubric"], "explanation": e["explanation"], "auto_gradable": False}})
    made += 1
print("문제", made)
