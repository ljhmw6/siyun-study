"""content/science_kpso_daily5.py 초안을 부모 API로 넣는다(draft, 승인은 지향). 이미 seq 121 이상 문제가 있는 단원은 건너뜀.
사용: python3 scripts/push_science_daily5.py <keys.txt>"""
import json, sys, urllib.request, urllib.error
sys.path.insert(0, "content")
from science_kpso_daily5 import CHECKS, ESSAYS
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
def call(op, args=None):
    req = urllib.request.Request(URL, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return json.loads(r.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")
KPSO = {"KJSO-11": "C3", "KJSO-10": "P4", "KJSO-12": "C4", "KJSO-17": "C5", "KJSO-18": "C6", "KJSO-03": "P1", "KJSO-09": "P3", "KJSO-04": "P2", "KJSO-19": "P5", "KJSO-20": "P6"}
units = {u["code"]: u for u in call("crud.list", {"table": "units", "eq": {"subject": "science"}}) if u.get("subject") == "science"}
qs = call("crud.list", {"table": "questions", "eq": {"subject": "science"}, "limit": 3000})
has = lambda uid, seq: any(q["unit_id"] == uid and q.get("seq") == seq for q in qs)
made = 0
def save(code, seq, q, key):
    global made
    uid = units[code]["id"]
    if has(uid, seq): print("건너뜀", code, seq); return
    call("question.save", {"question": {"subject": "science", "unit_id": uid, "origin": "claude", "review_status": "draft", "core": True, "seq": seq, **q}, "key": key}); made += 1
for code, cs in CHECKS.items():
    for i, c in enumerate(cs):
        qtype, prompt, choices, ans, expl = c[:5]
        data = {"kpso": {"code": KPSO[code]}, "day": 2, "role": "check", "added": "daily5"}
        if len(c) > 5: data["categories"] = c[5]
        if qtype == "classify": choices = list(ans.keys())
        save(code, 121 + i, {"stage": "concept_check", "qtype": qtype, "skill": "개념 확인", "prompt": prompt, "choices": choices, "data": data},
             {"answer": {"correct": ans} if qtype == "mc" else {"map": ans}, "explanation": expl, "auto_gradable": True})
for code, e in ESSAYS.items():
    data = {"kpso": {"code": KPSO[code], "type": e["type"], "think": e["think"]}, "day": 2, "role": "essay", "answer_mode": e["answer_mode"], "frame": e["frame"], "guide": e["guide"], "added": "daily5"}
    save(code, 121, {"stage": "descriptive", "qtype": "essay", "skill": "서술형", "prompt": e["prompt"], "data": data},
         {"answer": {"example": e["example"]}, "explanation": e["expl"], "rubric": "\n".join(f"• {x}" for x in e["checks"]), "auto_gradable": False})
print("문제", made)
