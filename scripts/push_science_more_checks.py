"""과학 개념 확인 추가 문제를 첫날(day 1) 확인 문제로 넣는다(draft). 사용: python3 scripts/push_science_more_checks.py <keys.txt>
같은 문항(prompt)이 이미 있으면 건너뛴다."""
import json, sys, urllib.request, urllib.error
sys.path.insert(0, "content")
from science_kpso_more_checks import X, X2, E
from science_kpso_w1_2 import U
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
def call(op, args=None):
    req = urllib.request.Request(URL, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return json.loads(r.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")
units = {u["code"]: u for u in call("crud.list", {"table": "units", "eq": {"subject": "science"}})}
qs = call("crud.list", {"table": "questions", "eq": {"subject": "science"}, "limit": 2000})
made = 0
for code in U:
    items = X.get(code, []) + X2.get(code, [])
    uid = units[code]["id"]
    have = [q for q in qs if q["unit_id"] == uid]
    seq = max([q.get("seq") or 0 for q in have] + [110]) + 1
    for c in items:
        qtype, prompt, choices, ans, expl = c[:5]
        if any(q["prompt"] == prompt for q in have): continue
        data = {"kpso": {"code": U[code]["kpso"]}, "day": 1, "role": "check"}
        if len(c) > 5: data["categories"] = c[5]
        call("question.save", {"question": {"subject": "science", "unit_id": uid, "origin": "claude", "review_status": "draft", "core": True, "seq": seq, "stage": "concept_check", "qtype": qtype, "skill": "개념 확인", "prompt": prompt, "choices": choices, "data": data},
                               "key": {"answer": {"correct": ans} if qtype == "mc" else {"map": ans}, "explanation": expl, "auto_gradable": True}})
        seq += 1; made += 1
    e = E.get(code)
    if e and not any(q["prompt"] == e["prompt"] for q in have):
        data = {"kpso": {"code": U[code]["kpso"], "type": e["type"], "think": e["think"]}, "day": 2, "role": "essay", "answer_mode": "type", "frame": True, "guide": e["guide"]}
        if e.get("table"): data["table"] = e["table"]
        call("question.save", {"question": {"subject": "science", "unit_id": uid, "origin": "claude", "review_status": "draft", "core": True, "seq": seq, "stage": "descriptive", "qtype": "essay", "skill": "서술형", "prompt": e["prompt"], "data": data},
                               "key": {"answer": {"example": e["example"]}, "explanation": e["expl"], "rubric": "\n".join(f"• {x}" for x in e["checks"]), "auto_gradable": False}})
        seq += 1; made += 1
print("넣음", made)
