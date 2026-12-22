"""content/science_b3.py(또는 같은 형식의 다른 모듈) → 학습(초안) + 새 문제(초안) + 예전 문제 바꾸기/유형 태그.
사용: python3 scripts/push_science_b3.py <keys.txt> [모듈 이름=science_b3] [--dry] [--update]
- 학습: sched.lesson_save (승인된 학습은 sched가 건너뜀)
- 새 문제: 1일 seq 131~, 2일 134~, 3일 141~ (이미 있는 seq는 건너뜀), draft + data.added='lesson8'
  모듈에 FULL=True면(예전 문제 없는 단원) 1일 101~, 2일 111~, 3일 141~
- NEW_UNITS: units에 없는 단원을 먼저 만듦(subject science, source kjso, status draft). 진도 계획에는 넣지 않음
- UPD: 예전 문제를 같은 id로 덮어쓰고 draft + added='lesson8' (그날 학습 승인 때 함께 승인). 바꾸기 전 행은 백업 파일로 남김
- RTAG: 예전 문제 내용은 그대로, data.rtype만 붙임(승인 상태 유지)
- 문제 글 안의 | 표 | 는 data.table(첫 줄 머리글)로 옮김"""
import json, sys, urllib.request, urllib.error, importlib, re, os
sys.path.insert(0, "content")
mod = importlib.import_module(sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else "science_b3")
DRY = "--dry" in sys.argv
UPDATE = "--update" in sys.argv  # 이미 있는 seq도 같은 id로 덮어씀(초안 고칠 때)
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
def call(op, args=None, url=URL):
    if DRY and op not in ("crud.list", "question.get"): return {"dry": op}
    r = urllib.request.Request(url, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(r, timeout=60) as x: return json.loads(x.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")

def split_table(prompt):
    lines = prompt.split("\n"); rows = []; keep = []
    for ln in lines:
        if ln.startswith("|"):
            cells = [c.strip() for c in ln.strip().strip("|").split("|")]
            if all(re.fullmatch(r"-+", c) for c in cells): continue
            rows.append(cells)
        else: keep.append(ln)
    return re.sub(r"\n{3,}", "\n\n", "\n".join(keep)).strip(), rows or None

def build(q, code, day, role):
    prompt, tbl = split_table(q["prompt"])
    data = dict(q["data"]); data.update({"day": day, "role": role, "added": "lesson8"})
    data["kpso"] = {"code": mod.KPSO[code], **data.get("kpso", {})}
    if tbl: data["table"] = tbl
    if role == "essay": data["day3"] = day == 3 or None
    data = {k: v for k, v in data.items() if v is not None}
    question = {"subject": "science", "origin": "claude", "review_status": "draft", "core": True,
                "stage": "descriptive" if role == "essay" else "concept_check", "qtype": q["qtype"],
                "skill": "서술형" if role == "essay" else "개념 확인", "prompt": prompt, "choices": q["choices"], "data": data}
    key = {"answer": q["answer"], "explanation": q["expl"], "auto_gradable": role != "essay"}
    if q.get("rubric"): key["rubric"] = q["rubric"]
    return question, key

units = {u["code"]: u for u in call("crud.list", {"table": "units", "eq": {"subject": "science"}})}
MAT = "81b59329-b27a-40b2-98ed-5df85d2fb08f"  # KJSO 학습지 교재
for nu in getattr(mod, "NEW_UNITS", []):
    if nu["code"] in units: continue
    row = {"subject": "science", "source": "kjso", "status": "draft", "material_id": MAT, "is_enrichment": False, **nu}
    print("새 단원", nu["code"], call("crud.save", {"table": "units", "row": row}))
    if DRY: units[nu["code"]] = {"id": "dry-" + nu["code"], "code": nu["code"]}
units.update({u["code"]: u for u in call("crud.list", {"table": "units", "eq": {"subject": "science"}})})
FULL = getattr(mod, "FULL", False)
# 1) 학습
ls = [dict(code=c, day=d, title=t, minutes=10 if d == 3 else 8, source_ref=src, sections=[dict(key=f"s{i+1}", **x) for i, x in enumerate(secs)], summary=summ) for c, d, t, src, secs, summ in mod.L]
print("학습", call("sched.lesson_save", {"lessons": ls}, URL.replace("/api", "/sched")))

qs = call("crud.list", {"table": "questions", "eq": {"subject": "science"}, "limit": 3000})
# 2) 새 문제
made = 0
for (code, day), items in mod.Q.items():
    uid = units[code]["id"]
    for i, q in enumerate(items):
        seq = (141 if day == 3 else (101 + (day - 1) * 10) if FULL else 131 + (day - 1) * 3) + i
        old = next((x for x in qs if x["unit_id"] == uid and x.get("seq") == seq), None)
        if old and not UPDATE: print("건너뜀", code, day, seq); continue
        if old and old.get("review_status") == "approved": print("승인됨 건너뜀", code, day, seq); continue
        role = "essay" if q["qtype"] == "essay" else "check"
        question, key = build(q, code, day, role)
        question.update({"unit_id": uid, "seq": seq})
        if old: question["id"] = old["id"]
        call("question.save", {"question": question, "key": key}); made += 1
print("새 문제", made)
# 3) 예전 문제 바꾸기 + 4) 유형 태그
byid = {x["id"][:8]: x for x in qs}
backup = []
for short, q in getattr(mod, "UPD", {}).items():
    old = byid[short]
    full = call("question.get", {"id": old["id"]})
    backup.append(full)
    od = old.get("data") or {}
    code = next(c for c, u in units.items() if u["id"] == old["unit_id"])
    question, key = build(q, code, od["day"], od.get("role", "check"))
    question.update({"id": old["id"], "unit_id": old["unit_id"], "seq": old["seq"]})
    question["data"]["replaced_1222"] = True
    call("question.save", {"question": question, "key": key})
print("바꾼 문제", len(backup))
tagged = 0
for short, rt in getattr(mod, "RTAG", {}).items():
    full = call("question.get", {"id": byid[short]["id"]})["question"]
    if (full.get("data") or {}).get("rtype") == rt: continue
    full["data"] = {**(full.get("data") or {}), "rtype": rt}
    full = {k: v for k, v in full.items() if k not in ("created_at", "updated_at")}
    call("question.save", {"question": full}); tagged += 1
print("유형 태그", tagged)
if backup and not DRY:
    os.makedirs("/mnt/project-files/siyun/과학_b3", exist_ok=True)
    p = f"/mnt/project-files/siyun/과학_b3/백업_바꾸기전_{mod.__name__}.json"
    old = json.load(open(p)) if os.path.exists(p) else []
    seen = {b["question"]["id"] for b in old}
    json.dump(old + [b for b in backup if b["question"]["id"] not in seen], open(p, "w"), ensure_ascii=False, indent=1)
    print("백업", p)
