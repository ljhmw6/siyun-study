"""국어 어휘 새 방식 콘텐츠 넣기: content/kvocab/deep_*.py → vocab_words.extra + 문장 만들기 문제(questions·question_keys)
사용: python3 scripts/push_kvocab_deep.py <keys.txt> <모듈 이름, 예: deep_w1_2> [--dry]"""
import importlib, json, sys, urllib.request, urllib.error

sys.path.insert(0, "content/kvocab")
M = importlib.import_module(sys.argv[2])
BASE = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
DRY = "--dry" in sys.argv


def call(fn, op, args):
    r = urllib.request.Request(f"{BASE}/{fn}", data=json.dumps({"op": op, "args": args}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(r, timeout=90) as x:
            return json.loads(x.read())["data"]
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")


ext, qs, ks = M.rows()
print(f"단어 {len(ext)}개, 문장 만들기 {len(qs)}개")
if DRY:
    sys.exit()
call("api", "crud.save", {"table": "questions", "rows": qs})
call("api", "crud.save", {"table": "question_keys", "rows": ks})
print(call("kvocab", "kvocab.set_extra", {"rows": ext}))
