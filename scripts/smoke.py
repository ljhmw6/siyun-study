"""회귀 점검(읽기 위주). 키는 keys.txt에서 읽고 출력하지 않는다.
사용: python3 scripts/smoke.py /mnt/project-files/siyun/private/keys.txt
DB에 남기는 기록 없음(쓰기 동작은 거부되는 경우만 확인)."""
import json, sys, urllib.request, urllib.error
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
ok = fail = 0
def call(role, op, args=None):
    req = urllib.request.Request(URL, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": keys[role]})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b"{}")
def check(name, cond, info=""):
    global ok, fail
    if cond: ok += 1; print("✓", name)
    else: fail += 1; print("✗", name, info)
SECRET = ["question_keys", "explanation", "parent_note\":\"", "grading_notes", "ef_observations", "accept"]

# 기존 기능
s, t = call("child", "today"); check("아이 today", s == 200, t)
d = t.get("data", {})
check("today 항목에 첫 행동·문제 수·멈춤·도움 필드", all(k in i for i in d.get("items", []) for k in ("first_step", "q_count", "paused", "help_waiting")))
check("today에 정답·관찰 기록 없음", not any(x in json.dumps(t, ensure_ascii=False) for x in SECRET))
for op in ["wrong.list", "rewards", "xp"]:
    s, r = call("child", op); check(f"아이 {op}", s == 200, r)
    if op == "wrong.list": check("아이 오답 목록에 정답·해설 없음", not any(x in json.dumps(r, ensure_ascii=False) for x in ["question_keys", "\"explanation\"", "\"accept\""]))
s, r = call("child", "prompts", {"phase": "before"}); codes = [p["code"] for p in r.get("data", [])]
check("시작 전 질문 = 맞힐 개수·시간·어려운 곳", codes == ["b_pred", "b_time", "b_hard"], codes)
s, r = call("child", "prompts", {"phase": "after"}); codes = [p["code"] for p in r.get("data", [])]
check("끝낸 뒤 질문 = 이해 정도·오래 걸린 곳", codes == ["a_conf", "a_hardest"], codes)
for op in ["dashboard", "stats", "compare", "progress.overview", "grading.queue", "wrong.list", "ai.requests", "reflect.view"]:
    s, r = call("parent", op); check(f"부모 {op}", s == 200, str(r)[:200])
s, r = call("parent", "dashboard"); dd = r.get("data", {})
check("대시보드 일정에 행동 기록(ev)·도움 필드", all("ev" in i and "help" in i for i in dd.get("items", []) + dd.get("late", [])))
s, r = call("parent", "crud.list", {"table": "subject_settings"})
check("과목 설정에 첫 행동", all("first_step" in x for x in r.get("data", [])) and any(x.get("first_step") for x in r.get("data", [])))

# 권한·입력 검사(기록 남지 않음)
s, r = call("child", "item.intervene", {"id": "x", "kind": "parent_help"}); check("아이는 부모 개입 기록 불가", s == 403, s)
s, r = call("child", "item.event", {"id": "00000000-0000-0000-0000-000000000000", "kind": "parent_did"}); check("아이가 부모 종류 기록 불가", s == 400, s)
s, r = call("parent", "item.intervene", {"id": "00000000-0000-0000-0000-000000000000", "kind": "pause"}); check("부모 개입 종류 검사", s == 400, s)
s, r = call("child", "dashboard"); check("아이는 부모 대시보드 불가", s == 403, s)
s, r = call("child", "wrong.cause", {"wrong_id": "00000000-0000-0000-0000-000000000000", "cause": "bogus"}); check("오답 원인 값 검사", s == 400, s)
planned = [i for i in d.get("items", []) if i["status"] == "planned"]
if planned:
    s, r = call("child", "item.event", {"id": planned[0]["id"], "kind": "pause"}); check("시작 전 일정은 멈춤 기록 안 함", s == 200 and r["data"].get("skipped"), r)
# 오답: 재도전 실패 전에는 해설 없음
s, r = call("child", "wrong.list")
for w in r.get("data", [])[:5]:
    s2, sol = call("child", "wrong.solution", {"wrong_id": w["id"]})
    check(f"찾아보기 응답 {w['id'][:8]}", s2 == 200 and "explain" in sol.get("data", {}), sol)
# 2·3단계
s, t = call("child", "today"); d = t.get("data", {})
check("today에 지난 계획·돌아보기·보완 필드", "review" in d and "polish" in d and all("last_plan" in i for i in d.get("items", [])), list(d.keys()))
for op in ["polish.list", "mystats"]:
    s, r = call("child", op); check(f"아이 {op}", s == 200, str(r)[:200])
    check(f"아이 {op}에 정답·부모 기록 없음", not any(x in json.dumps(r, ensure_ascii=False) for x in SECRET + ["daily_notes", "parent_help", "parent_did"]))
s, r = call("child", "reflection.get", {"period": "day"}); check("아이 reflection.get에 coach", s == 200 and "coach" in r.get("data", {}), str(r)[:200])
for op in ["exec.stats", "polish.list"]:
    s, r = call("parent", op); check(f"부모 {op}", s == 200, str(r)[:200])
s, r = call("parent", "kpso.stats"); check("부모 kpso.stats 영역·유형 칸", s == 200 and {"total", "area", "type", "think"} <= set(r.get("data", {}).keys()) or s == 403, f"{s} {str(r)[:120]}")
s, r = call("child", "kpso.stats"); check("아이는 kpso.stats 못 봄", s == 403, s)
s, r = call("parent", "exec.stats"); e = r.get("data", {})
check("exec.stats 묶음(exec·learn·stages)", "weeks" in e and all(k in w for w in e["weeks"] for k in ("exec", "learn")), str(e)[:300])
s, r = call("child", "exec.stats"); check("아이는 실행 통계 불가", s in (400, 403, 404), s)
s, r = call("child", "plan.save", {"id": "00000000-0000-0000-0000-000000000000", "why_diff": "x", "next_action": "y"}); check("plan.save 없는 일정 거부", s != 200, s)

# 남은 작업(다음 일 고르기·시작 시각·새 단원 먼저·월간 보고서)
s, t = call("child", "today"); d = t.get("data", {})
check("today에 picked·first_up", "picked" in d and isinstance(d.get("first_up"), list), list(d.keys()))
s, r = call("child", "times.get"); check("아이 times.get", s == 200 and "next_week" in r.get("data", {}), str(r)[:200])
s, r = call("child", "item.pick_next", {"id": "00000000-0000-0000-0000-000000000000"}); check("없는 일정 고르기 거부", s == 400, s)
s, r = call("child", "item.event", {"id": "00000000-0000-0000-0000-000000000000", "kind": "pick_next"}); check("item.event로 pick_next 불가", s == 400, s)
s, r = call("parent", "exec.stats"); w = (r.get("data") or {}).get("weeks", [])
check("exec.stats 5단계", all("s5" in x["stages"] for x in w) and len(w) == 4, str(w[:1])[:200])
s, r = call("parent", "ai.request", {"feature": "nope", "target": {}}); check("알 수 없는 AI 기능 거부", s == 400, s)

print(f"\n{ok}개 통과, {fail}개 실패"); sys.exit(1 if fail else 0)
