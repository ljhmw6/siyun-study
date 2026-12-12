"""content/reasoning_rev_w1_2.py → 이미 있는 문제 자리(id)에 유형 태그·보기 수정·새 문제를 덮어쓴다(승인 상태 유지).
사용: python3 scripts/push_reasoning_rev.py <keys.txt> [--dry]"""
import json, sys, urllib.request, urllib.error, collections
sys.path.insert(0, "content")
import reasoning_rev_w1_2 as R

URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
DRY = "--dry" in sys.argv
def call(op, args=None):
    r = urllib.request.Request(URL, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(r, timeout=60) as x: return json.loads(x.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")

def find(table, qid):
    hit = [k for k in table if qid.startswith(k)]
    assert len(hit) <= 1, (qid, hit)
    return table[hit[0]] if hit else None

qs = call("crud.list", {"table": "questions", "eq": {"subject": "science"}, "limit": 3000}) + call("crud.list", {"table": "questions", "eq": {"subject": "society"}, "limit": 3000})
done, cnt = 0, collections.Counter()
used = collections.Counter()
for q in qs:
    soc = q["subject"] == "society"
    tags, fix, new = (R.S_TAGS, R.S_FIX, R.S_NEW) if soc else (R.TAGS, R.FIX, R.NEW)
    t, f, n = find(tags, q["id"]), find(fix, q["id"]), find(new, q["id"])
    if not (t or f or n): continue
    for i, tb in enumerate((tags, fix, new)):
        for k in tb:
            if q["id"].startswith(k): used[(i % 3, soc, k)] += 1
    g = call("question.get", {"id": q["id"]}); row, key = g["question"], dict(g["key"] or {})
    data = dict(row.get("data") or {})
    if n:
        data["rtype"] = n["rtype"]
        data.pop("categories", None)
        for k in ("table", "text"):
            data.pop(k, None)
            if n.get(k): data[k] = n[k]
        if soc: data["level"] = R.LEVEL[n["rtype"]]; data["concept"] = n.get("concept", data.get("concept"))
        row.update(qtype="mc", prompt=n["prompt"], choices=n["choices"])
        key.update(answer={"correct": n["answer"]}, explanation=n["expl"], auto_gradable=True)
        cnt["new"] += 1
    else:
        data["rtype"] = t
        if soc and row["qtype"] != "essay": data["level"] = R.LEVEL[t]
        if f:
            assert row["qtype"] == "mc"
            row["choices"] = f["choices"]; key["answer"] = {"correct": f["answer"]}
            if f.get("expl"): key["explanation"] = f["expl"]
            cnt["fix"] += 1
        cnt["tag"] += 1
    row["data"] = data
    key.pop("question_id", None); key.pop("updated_at", None)
    if DRY: print(q["subject"], q["id"][:8], data.get("rtype"), row["prompt"][:40]); continue
    call("question.save", {"question": row, "key": key})
    done += 1
missing = [k for soc, tbs in ((False, (R.TAGS, R.FIX, R.NEW)), (True, (R.S_TAGS, R.S_FIX, R.S_NEW))) for i, tb in enumerate(tbs) for k in tb if used[(i, soc, k)] != 1]
print("저장", done, dict(cnt), "못 찾음/중복", missing)
