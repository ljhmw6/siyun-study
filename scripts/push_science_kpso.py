"""과학 KPSO 문제·개념 카드 초안을 부모 API로 넣는다(초안 draft, 승인은 지향).
사용: python3 scripts/push_science_kpso.py <keys.txt> <content 모듈 이름(예: science_kpso_w1_2)>
이미 seq 101 이상 문제가 있는 단원은 건너뛴다."""
import importlib, json, sys, urllib.request, urllib.error
sys.path.insert(0, "content")
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
mod = importlib.import_module(sys.argv[2])
def call(op, args=None):
    req = urllib.request.Request(URL, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return json.loads(r.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")
units = {u["code"]: u for u in call("crud.list", {"table": "units", "eq": {"subject": "science"}}) if u.get("subject") == "science"}
qs = call("crud.list", {"table": "questions", "eq": {"subject": "science"}, "limit": 2000})
made = 0
for code, u in mod.U.items():
    unit = units[code]
    if any(q["unit_id"] == unit["id"] and (q.get("seq") or 0) >= 101 for q in qs):
        print("건너뜀", code); continue
    k = {"code": u["kpso"]}; seq = 101
    def save(q, key):
        global seq, made
        base = {"subject": "science", "unit_id": unit["id"], "origin": "claude", "review_status": "draft", "core": True, "seq": seq}
        call("question.save", {"question": {**base, **q}, "key": key}); seq += 1; made += 1
    save({"stage": "concept_check", "qtype": "essay", "skill": "질문 먼저", "prompt": u["opener"], "data": {"kpso": k, "day": 1, "role": "opener"}}, {"auto_gradable": False})
    for c in u["checks"]:
        qtype, prompt, choices, ans, expl = c[:5]
        data = {"kpso": k, "day": 1, "role": "check"}
        if len(c) > 5: data["categories"] = c[5]
        save({"stage": "concept_check", "qtype": qtype, "skill": "개념 확인", "prompt": prompt, "choices": choices, "data": data},
             {"answer": {"correct": ans} if qtype == "mc" else {"map": ans}, "explanation": expl, "auto_gradable": True})
    for e in u["essays"]:
        data = {"kpso": {**k, "type": e["type"], "think": e["think"]}, "day": 2, "role": "essay", "answer_mode": e.get("answer_mode", "type"), "frame": e.get("frame", True), "guide": e["guide"]}
        if e.get("table"): data["table"] = e["table"]
        save({"stage": "descriptive", "qtype": "essay", "skill": "서술형", "prompt": e["prompt"], "data": data},
             {"answer": {"example": e["example"]}, "explanation": e["expl"], "rubric": "\n".join(f"• {x}" for x in e["checks"]), "auto_gradable": False})
    t, b = u["card"]
    call("crud.save", {"table": "contents", "row": {"subject": "science", "unit_id": unit["id"], "kind": "concept", "title": t, "body": f"📄 오늘 볼 학습지: KJSO 학습지 {u['sheet']}\n\n{b}", "origin": "claude", "review_status": "draft", "seq": 0}})
    print("넣음", code)
print("문제", made)
