"""content/science_lessons_w1_2.py → (1) 학습 자료 SQL 파일(초안, 승인된 건 덮어쓰지 않음) (2) 추가 개념 확인 36문제를 부모 API로(draft).
사용: python3 scripts/push_science_lessons.py lessons <keys.txt> → 학습 자료를 sched 함수(sched.lesson_save)로 넣기(승인된 건 건너뜀)
      python3 scripts/push_science_lessons.py q <keys.txt>       → 추가 문제 넣기 (이미 있는 seq는 건너뜀)"""
import json, sys, urllib.request, urllib.error
sys.path.insert(0, "content")
from science_lessons_w1_2 import L, EXTRA
KPSO = {"KJSO-11": "C3", "KJSO-10": "P4", "KJSO-12": "C4", "KJSO-17": "C5", "KJSO-18": "C6", "KJSO-03": "P1", "KJSO-09": "P3"}

URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[2]) if "=" in l)
def call(op, args=None, url=URL):
    r = urllib.request.Request(url, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(r, timeout=60) as x: return json.loads(x.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")
if sys.argv[1] == "lessons":
    ls = [dict(code=c, day=d, title=t, minutes=8, source_ref=src, sections=[dict(key=f"s{i+1}", **x) for i, x in enumerate(secs)], summary=summ) for c, d, t, src, secs, summ in L]
    print(call("sched.lesson_save", {"lessons": ls}, URL.replace("/api", "/sched")))
    sys.exit()
units = {u["code"]: u for u in call("crud.list", {"table": "units", "eq": {"subject": "science"}}) if u.get("subject") == "science"}
qs = call("crud.list", {"table": "questions", "eq": {"subject": "science"}, "limit": 3000})
made = 0
for (code, day), cs in EXTRA.items():
    uid = units[code]["id"]
    for i, c in enumerate(cs):
        seq = 131 + (day - 1) * 3 + i
        if any(q["unit_id"] == uid and q.get("seq") == seq for q in qs): print("건너뜀", code, seq); continue
        qtype, prompt, choices, ans, expl = c[:5]
        data = {"kpso": {"code": KPSO[code]}, "day": day, "role": "check", "added": "lesson8"}
        if len(c) > 5: data["categories"] = c[5]
        if qtype == "classify": choices = list(ans.keys())
        call("question.save", {"question": {"subject": "science", "unit_id": uid, "origin": "claude", "review_status": "draft", "core": True, "seq": seq,
                                            "stage": "concept_check", "qtype": qtype, "skill": "개념 확인", "prompt": prompt, "choices": choices, "data": data},
                               "key": {"answer": {"correct": ans} if qtype == "mc" else {"map": ans}, "explanation": expl, "auto_gradable": True}})
        made += 1
print("문제", made)
