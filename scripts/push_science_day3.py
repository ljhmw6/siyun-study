"""content/science_day3.py → 3일째 학습(초안)·문제(초안, added=lesson8: 학습을 승인하면 같이 승인)
사용: python3 scripts/push_science_day3.py <keys.txt>"""
import json, sys, urllib.request, urllib.error
sys.path.insert(0, "content")
from science_day3 import L3, Q3, KPSO
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
def call(op, args=None, url=URL):
    r = urllib.request.Request(url, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(r, timeout=60) as x: return json.loads(x.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")
ls = [dict(code=c, day=3, title=t, minutes=10, source_ref=src, sections=[dict(key=f"s{i+1}", **x) for i, x in enumerate(secs)], summary=summ) for c, t, src, secs, summ in L3]
print(call("sched.lesson_save", {"lessons": ls}, URL.replace("/api", "/sched")))
units = {u["code"]: u for u in call("crud.list", {"table": "units", "eq": {"subject": "science"}})}
qs = call("crud.list", {"table": "questions", "eq": {"subject": "science"}, "limit": 3000})
made = 0
for code, items in Q3.items():
    uid = units[code]["id"]
    for i, (prompt, guide, example, rubric, rtype, ktype, think) in enumerate(items):
        seq = 141 + i
        if any(q["unit_id"] == uid and q.get("seq") == seq for q in qs): print("건너뜀", code, seq); continue
        data = {"kpso": {"code": KPSO[code], "type": ktype, "think": think}, "day": 3, "role": "essay", "guide": guide, "rtype": rtype, "answer_mode": "type", "added": "lesson8", "day3": True}
        call("question.save", {"question": {"subject": "science", "unit_id": uid, "origin": "claude", "review_status": "draft", "core": True, "seq": seq,
                                            "stage": "descriptive", "qtype": "essay", "skill": "서술형", "prompt": prompt, "choices": None, "data": data},
                               "key": {"answer": {"example": example}, "rubric": rubric, "explanation": None, "auto_gradable": False}})
        made += 1
print("문제", made)
