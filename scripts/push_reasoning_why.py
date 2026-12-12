"""content/reasoning_rev_w1_2.py WHY → question_keys.answer.why (틀린 보기로 본 원인). 객관식은 정답 자리가 '-'인지 확인한다.
사용: python3 scripts/push_reasoning_why.py <keys.txt> [--dry]"""
import json, sys, urllib.request, urllib.error
sys.path.insert(0, "content")
import reasoning_rev_w1_2 as R
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
def call(op, args=None):
    r = urllib.request.Request(URL, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(r, timeout=60) as x: return json.loads(x.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")
qs = call("crud.list", {"table": "questions", "eq": {"subject": "science"}, "limit": 3000}) + call("crud.list", {"table": "questions", "eq": {"subject": "society"}, "limit": 3000})
done, bad, seen = 0, [], set()
for q in qs:
    k = next((k for k in R.WHY if q["id"].startswith(k)), None)
    if not k: continue
    seen.add(k); code = R.WHY[k]
    g = call("question.get", {"id": q["id"]}); key = dict(g["key"])
    ans = dict(key["answer"] or {})
    if q["qtype"] == "mc":
        if len(code) != len(q["choices"]) or code[ans["correct"]] != "-": bad.append((k, code, ans["correct"], len(q["choices"]))); continue
        ans["why"] = [None if ch == "-" else R.WHY_CODE[ch] for ch in code]
    else:
        assert len(code) == 1; ans["why"] = R.WHY_CODE[code]
    key["answer"] = ans; key.pop("question_id", None); key.pop("updated_at", None)
    if "--dry" not in sys.argv: call("question.save", {"question": g["question"], "key": key})
    done += 1
print("저장", done, "어긋남", bad, "못 찾음", [k for k in R.WHY if k not in seen])
