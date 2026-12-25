"""content/info_w1_2.py → DB(초안). 단원·문제는 api, 학습(info_lessons)은 SQL 파일로 만든다(Supabase 도구로 실행).
사용: python3 scripts/push_info.py <keys.txt> <모듈이름> [--dry]   → /tmp/info_lessons.sql"""
import json, sys, urllib.request, urllib.error
sys.path.insert(0, "content")
LESSONS = __import__(sys.argv[2]).LESSONS
from info_hints import hint  # 12/25: 코드 실습에 '쓸 도구' 안내(data.text)
import importlib, glob, os
ALL = [L for f in sorted(glob.glob("content/info_w*.py")) for L in importlib.import_module(os.path.basename(f)[:-3]).LESSONS]
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
DRY = "--dry" in sys.argv
def call(op, args=None):
    r = urllib.request.Request(URL, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys["parent"]})
    try:
        with urllib.request.urlopen(r, timeout=60) as x: return json.loads(x.read())["data"]
    except urllib.error.HTTPError as e: raise SystemExit(f"{op}: {e.code} {e.read().decode()[:300]}")
q = lambda s: "'" + str(s).replace("'", "''") + "'"
units = {u["code"]: u for u in call("crud.list", {"table": "units", "eq": {"subject": "info"}})}
plan = call("crud.list", {"table": "progress_plans", "eq": {"subject": "info"}})[0]
sql = []
for L in LESSONS:
    n, code = L["n"], f"INFO-{L['n']:02d}"
    if code not in units:
        if DRY: print("단원 만들 예정", code); continue
        units[code] = call("crud.save", {"table": "units", "row": {"subject": "info", "seq": n, "code": code, "title": f"{L['week']}주차 {'Python' if L['kind']=='python' else '수학'} · {L['title']}",
                                                                  "area": L["part_title"], "source": "claude", "status": "draft"}})[0]
    uid = units[code]["id"]
    sql.append(f"insert into info_lessons(lesson_number,week_no,kind,part_title,title,objectives,sections,source_ref,unit_id) values ({n},{L['week']},{q(L['kind'])},{q(L['part_title'])},{q(L['title'])},{q(json.dumps(L['objectives'],ensure_ascii=False))}::jsonb,{q(json.dumps(L['sections'],ensure_ascii=False))}::jsonb,{q(L['src'])},{q(uid)}) on conflict (lesson_number) do update set week_no=excluded.week_no,kind=excluded.kind,part_title=excluded.part_title,title=excluded.title,objectives=excluded.objectives,sections=excluded.sections,source_ref=excluded.source_ref,unit_id=excluded.unit_id,version=info_lessons.version+1,updated_at=now();")
    have = {x["seq"] for x in call("crud.list", {"table": "questions", "eq": {"unit_id": uid}, "select": "id,seq"})}
    made = 0
    for i, x in enumerate(L["questions"], 1):
        if i in have or DRY: continue
        data = {"lesson": n, "level": x["level"], "concept": x["concept"]}
        if x.get("text"): data["text"] = x["text"]
        if x.get("form"): data["form"] = x["form"]
        if x.get("tiles"): data["tiles"] = x["tiles"]
        if x["qtype"] == "mc": ans = {"correct": x["answer"]}
        elif x["qtype"] == "classify": data["categories"] = x["cats"]; ans = {"map": x["map"]}
        else: ans = {"accept": x["accept"]}
        call("question.save", {"question": {"subject": "info", "unit_id": uid, "stage": {"basic": "concept_check", "apply": "basic", "think": "applied"}[x["level"]],
                                            "qtype": x["qtype"], "skill": x["concept"], "prompt": x["prompt"], "choices": x.get("choices"), "data": data,
                                            "origin": "claude", "review_status": "draft", "seq": i, "difficulty": {"basic": 2, "apply": 3, "think": 4}[x["level"]]},
                               "key": {"answer": ans, "explanation": x["expl"], "auto_gradable": True}})
        made += 1
    for k, w in enumerate(L["writing"], 1):
        seq = 100 + k
        if seq in have or DRY: continue
        data = {"lesson": n, "kind": w["kind"]}
        if w["kind"] == "code": data.update(code=True, tests=w["tests"], starter=w["starter"])
        h = hint(ALL, L, w)
        if h: data["text"] = h
        call("question.save", {"question": {"subject": "info", "unit_id": uid, "stage": "applied", "qtype": "essay", "skill": "코드 실습" if w["kind"] == "code" else "생각 쓰기", "prompt": w["prompt"], "data": data,
                                            "origin": "claude", "review_status": "draft", "seq": seq, "difficulty": 3},
                               "key": {"answer": {"example": w["example"]}, "explanation": w["rubric"], "rubric": w["rubric"], "auto_gradable": False}})
        made += 1
    print(code, "문제", made)
    # --update: 이미 있는 확인 문제도 내용·형식을 파일대로 맞춘다(SQL로)
    if "--update" in sys.argv:
        for i, x in enumerate(L["questions"], 1):
            if i not in have: continue
            data = {"lesson": n, "level": x["level"], "concept": x["concept"]}
            for f in ("text", "form", "tiles"):
                if x.get(f): data[f] = x[f]
            if x["qtype"] == "mc": ans = {"correct": x["answer"]}
            elif x["qtype"] == "classify": data["categories"] = x["cats"]; ans = {"map": x["map"]}
            else: ans = {"accept": x["accept"]}
            j = lambda o: q(json.dumps(o, ensure_ascii=False)) + "::jsonb"
            where = f"unit_id={q(uid)} and seq={i}"
            sql.append(f"update questions set qtype={q(x['qtype'])}, prompt={q(x['prompt'])}, choices={j(x.get('choices')) if x.get('choices') else 'null'}, data={j(data)} where {where};")
            sql.append(f"update question_keys set answer={j(ans)}, explanation={q(x['expl'])} where question_id=(select id from questions where {where});")
    if uid not in plan["unit_ids"]: plan["unit_ids"].append(uid)
if not DRY:
    sql.append(f"update progress_plans set unit_ids = array(select distinct unnest(unit_ids || {q('{' + ','.join(plan['unit_ids']) + '}')}::uuid[])) where id = {q(plan['id'])};")
    open("/tmp/info_lessons.sql", "w").write("\n".join(sql))
    print("SQL", len("\n".join(sql)))
