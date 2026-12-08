"""draft 상태 과학 객관식(seq>=111)의 보기 순서를 섞고 정답 번호를 맞춘다(정답이 늘 ①이 되지 않게)."""
import json, random, sys, urllib.request
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
def call(op, args=None):
    r = urllib.request.Request(URL, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    return json.loads(urllib.request.urlopen(r, timeout=60).read())["data"]
rng = random.Random(1208)
qs = [q for q in call("crud.list", {"table": "questions", "eq": {"subject": "science", "review_status": "draft", "qtype": "mc"}, "limit": 2000}) if (q.get("seq") or 0) >= 111]
dist = {}
for q in qs:
    g = call("question.get", {"id": q["id"]})
    ch = q["choices"]; ans = g["key"]["answer"]["correct"]
    order = list(range(len(ch))); rng.shuffle(order)
    newch = [ch[i] for i in order]; newans = order.index(ans)
    call("crud.save", {"table": "questions", "row": {**q, "choices": newch}})
    call("crud.save", {"table": "question_keys", "row": {**g["key"], "answer": {"correct": newans}}})
    dist[newans] = dist.get(newans, 0) + 1
print(len(qs), dist)
