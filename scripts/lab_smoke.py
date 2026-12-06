"""시윤랩 점검. 사용: python3 scripts/lab_smoke.py <keys.txt> [--write]
기본은 읽기·권한 검사만(기록 안 남김). --write는 '테스트' 프로젝트로 전체 흐름을 돌린다(기록이 남으므로 db/시윤랩_테스트_초기화.sql로 지움)."""
import json, sys, urllib.request, urllib.error
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/lab"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
WRITE = "--write" in sys.argv
ok = fail = 0
def call(key, op, args=None):
    req = urllib.request.Request(URL, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": key})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b"{}")
def check(name, cond, info=""):
    global ok, fail
    if cond: ok += 1; print("✓", name)
    else: fail += 1; print("✗", name, str(info)[:300])
C, P, R = keys["lab_child"], keys["parent"], keys["child"]

s, r = call(C, "whoami"); check("시윤랩 키 = lab_child", r.get("role") == "lab_child", r)
s, r = call(P, "whoami"); check("부모 키 = parent", r.get("role") == "parent", r)
s, r = call(R, "whoami"); check("루틴 아이 키로는 시윤랩 못 들어옴", s == 401, s)
s, r = call("x" * 20, "home"); check("틀린 키 거부", s == 401, s)
for op in ["home", "categories", "idea.list", "project.list"]:
    s, r = call(C, op); check(f"아이 {op}", s == 200, r)
s, r = call(C, "categories"); check("기본 분야 12개", len([c for c in r.get("data", []) if c["builtin"]]) == 12, r)
for op in ["dashboard", "projects", "ideas"]:
    s, r = call(P, op); check(f"부모 {op}", s == 200, r)
s, r = call(C, "decide", {"project_id": "00000000-0000-0000-0000-000000000000", "decision": "approved"}); check("아이는 승인 불가", s == 403, s)
s, r = call(C, "note.add", {"body": "x"}); check("아이는 부모 메모 불가", s == 403, s)
s, r = call(P, "idea.save", {"title": "x"}); check("부모는 아이디어 대신 쓰기 불가", s == 403, s)
s, r = call(P, "proposal.save", {"project_id": "00000000-0000-0000-0000-000000000000"}); check("부모는 제안서 대신 쓰기 불가", s == 403, s)
# 루틴 앱 api에 시윤랩 키가 안 통하는지
req = urllib.request.Request("https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/api", data=json.dumps({"op": "today"}).encode(), headers={"content-type": "application/json", "x-access-key": C})
try: urllib.request.urlopen(req, timeout=60); st = 200
except urllib.error.HTTPError as e: st = e.code
check("시윤랩 키로 루틴 api 못 씀", st == 401, st)

if WRITE:
    s, r = call(C, "idea.save", {"title": "테스트 아이디어", "wonder": "왜 그럴까?"}); iid = r.get("data", {}).get("id"); check("아이디어 저장", s == 200 and iid, r)
    s, r = call(C, "project.create", {"idea_id": iid, "interest": 4, "want_start": 3}); pid = r.get("data", {}).get("id"); check("아이디어 → 프로젝트", s == 200 and pid, r)
    s, r = call(C, "proposal.submit", {"project_id": pid}); check("빈 칸 있으면 제출 불가", s == 400 and "빈 칸" in r.get("error", ""), r)
    f = {"title": "테스트 프로젝트", "why": "궁금해서", "key_question": "물은 몇 도에서 얼까?", "activities": "냉동실 실험", "done_criteria": "표 1장 완성", "est_days": 7, "needs": {"purchase": False}, "pre_difficulty": 2, "pre_likelihood": 4}
    s, r = call(C, "proposal.save", {"project_id": pid, "fields": f}); check("제안서 저장", s == 200, r)
    s, r = call(C, "proposal.submit", {"project_id": pid}); check("제안서 제출", s == 200, r)
    s, r = call(C, "proposal.save", {"project_id": pid, "fields": f}); check("제출 뒤엔 고치기 불가", s == 400, r)
    s, r = call(P, "decide", {"project_id": pid, "decision": "revise"}); check("수정 요청엔 이유 필수", s == 400, r)
    s, r = call(P, "decide", {"project_id": pid, "decision": "revise", "comment": "준비물을 적어 줘"}); check("수정 요청", s == 200 and r["data"]["status"] == "proposal", r)
    s, r = call(C, "proposal.save", {"project_id": pid, "fields": {**f, "materials": "컵, 온도계"}}); check("수정 요청 뒤 새 버전 저장", s == 200, r)
    s, r = call(C, "proposal.submit", {"project_id": pid}); check("다시 제출", s == 200, r)
    s, r = call(P, "decide", {"project_id": pid, "decision": "approved", "checks": {"safety": "concern"}}); check("걱정 항목 있으면 승인 불가", s == 400, r)
    s, r = call(P, "decide", {"project_id": pid, "decision": "approved", "checks": {k: "ok" for k in ["topic", "safety", "cost", "materials", "outside", "online", "privacy"]}}); check("승인", s == 200 and r["data"]["status"] == "planning", r)
    s, r = call(C, "project.get", {"id": pid}); d = r.get("data", {})
    check("제안서 2개 버전 보존", len(d.get("proposals", [])) == 2, d.get("proposals"))
    check("상태 이력 5개(생성·제출·수정요청·제출·승인)", [h["to_status"] for h in d.get("history", [])] == ["proposal", "approval", "proposal", "approval", "planning"], d.get("history"))
    check("아이 화면엔 부모 메모 없음", "notes" not in d, list(d))
    s, r = call(P, "note.add", {"project_id": pid, "body": "관찰 테스트"}); check("부모 메모", s == 200, r)
    s, r = call(C, "project.stop", {"id": pid, "reason": "테스트 끝"}); check("중단(기록 보존)", s == 200, r)
    s, r = call(C, "project.get", {"id": pid}); check("중단 후에도 기록 남음", r["data"]["project"]["status"] == "stopped" and len(r["data"]["proposals"]) == 2, r)
print(f"\n통과 {ok} / 실패 {fail}")
sys.exit(1 if fail else 0)
