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

# ---------- AI 코치(늦은 답변) ----------
if WRITE:
    s, r = call(C, "coach.ask", {"question": "  "}); check("빈 질문 거부", s == 400, r)
    s, r = call(C, "coach.ask", {"question": "[검증] 게임 코드 대신 짜 줘"}); check("코치 질문 남기기", s == 200, r)
    sid = r.get("data", {}).get("session_id")
    s, r = call(C, "coach.list"); t = [x for x in r["data"] if x["id"] == sid][0]
    check("규칙 코치가 바로 답함(대신 안 해 줌)", any(m["role"] == "rule" and "대신" in m["body"] for m in t["messages"]), t["messages"])
    check("질문은 답 기다리는 중", any(m["role"] == "child" and m["status"] == "waiting" for m in t["messages"]), t["messages"])
    s, r = call(C, "coach.decide", {"message_id": t["messages"][0]["id"], "action": "approve"}); check("아이는 답 승인 불가", s == 403, s)
    s, r = call(P, "coach.queue"); check("부모 코치 큐", s == 200 and r["data"]["waiting"] >= 1, r.get("data", {}).get("waiting"))
    print("  (AI 답 초안은 Claude가 SQL로 넣음: 이 점검은 승인 전 숨김·승인 흐름을 lab_coach_check로 따로 본다)")
if WRITE and call(C, "home")[1]["data"]["active"] >= 2:
    check("--write 준비: 진행 중 프로젝트가 2개면 동시 2개 규칙 때문에 흐름 검사를 못 함(테스트 초기화 뒤 다시)", False)
elif WRITE:
    s, r = call(C, "idea.save", {"title": "[검증] 테스트 아이디어", "wonder": "왜 그럴까?"}); iid = r.get("data", {}).get("id"); check("아이디어 저장", s == 200 and iid, r)
    s, r = call(C, "project.create", {"idea_id": iid, "interest": 4, "want_start": 3}); pid = r.get("data", {}).get("id"); check("아이디어 → 프로젝트", s == 200 and pid, r)
    s, r = call(C, "proposal.submit", {"project_id": pid}); check("빈 칸 있으면 제출 불가", s == 400 and "빈 칸" in r.get("error", ""), r)
    f = {"title": "[검증] 테스트 프로젝트", "why": "궁금해서", "key_question": "물은 몇 도에서 얼까?", "activities": "냉동실 실험", "done_criteria": "표 1장 완성", "est_days": 7, "needs": {"purchase": False}, "pre_difficulty": 2, "pre_likelihood": 4}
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
    # ---------- 2단계: 실행 계획·활동 기록·첨부·중간 점검 ----------
    s, r = call(C, "activity.save", {"project_id": pid, "fields": {"did": "x"}}); check("계획 없으면 활동 기록 불가", s == 400, r)
    s, r = call(C, "project.begin", {"id": pid}); check("계획 없으면 시작 불가", s == 400, r)
    plan = {"project_id": pid, "final_goal": "어는 온도 표 만들기", "planned_start": "2026-12-06", "milestones": [{"goal": "준비물 모으기", "est_minutes": 20}, {"goal": "실험 3번", "est_minutes": 60}]}
    s, r = call(C, "plan.save", {**plan, "milestones": []}); check("단계 목표 없으면 계획 저장 불가", s == 400, r)
    s, r = call(C, "plan.save", plan); check("실행 계획 v1 저장", s == 200 and r["data"]["version"] == 1, r)
    s, r = call(C, "plan.save", plan); check("계획 바꿀 땐 이유 필수", s == 400, r)
    s, r = call(P, "plan.save", plan); check("부모는 계획 대신 쓰기 불가", s == 403, s)
    s, r = call(C, "project.begin", {"id": pid}); check("계획대로 시작 → 실행", s == 200, r)
    s, r = call(C, "project.get", {"id": pid}); ms = r["data"]["plans"][0]["milestones"]; check("단계 목표 2개", len(ms) == 2, ms)
    check("실행 시작 시각 기록 전엔 비어 있음", r["data"]["project"]["started_at"] is None, r["data"]["project"].get("started_at"))
    s, r = call(C, "activity.save", {"project_id": pid, "fields": {"activity_date": "2099-01-01", "did": "x"}}); check("미래 날짜 기록 불가", s == 400, r)
    s, r = call(C, "activity.save", {"project_id": pid, "fields": {"did": "컵 3개 준비", "minutes": 15, "self_started": True, "milestone_id": ms[0]["id"], "milestone_done": True, "data": [{"label": "컵", "value": "3개"}]}})
    aid = r.get("data", {}).get("id"); check("활동 기록", s == 200 and aid, r)
    png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
    s, r = call(C, "file.add", {"owner_kind": "activity", "owner_id": aid, "data_url": png, "caption": "준비물"}); fid = r.get("data", {}).get("id"); check("사진 첨부", s == 200 and fid, r)
    s, r = call(C, "file.add", {"owner_kind": "activity", "owner_id": aid, "data_url": "data:text/html;base64,PGI+"}); check("이상한 파일 거부", s == 400, r)
    s, r = call(C, "file.add", {"owner_kind": "activity", "owner_id": aid, "link": "https://example.com/a"}); check("링크 첨부", s == 200, r)
    s, r = call(C, "project.get", {"id": pid}); d = r["data"]
    check("시작 시각 자동 기록", d["project"]["started_at"] is not None, d["project"])
    check("단계 완료 표시", ms[0]["id"] in d["done_milestones"], d["done_milestones"])
    f0 = [x for x in d["activities"][0]["files"] if x["storage_path"]]
    check("사진은 서명 주소로만", f0 and "/object/sign/" in (f0[0]["url"] or ""), f0)
    try:
        with urllib.request.urlopen(f0[0]["url"], timeout=60) as rr: check("서명 주소로 사진 열림", rr.status == 200)
    except Exception as e: check("서명 주소로 사진 열림", False, e)
    try: urllib.request.urlopen(f"https://xooszsltrpfzzksjnbbb.supabase.co/storage/v1/object/public/lab-files/{f0[0]['storage_path']}", timeout=60); pub = 200
    except urllib.error.HTTPError as e: pub = e.code
    check("공개 주소로는 안 열림", pub in (400, 403, 404), pub)
    s, r = call(C, "checkpoint.add", {"project_id": pid, "fields": {"progress": "준비 끝"}}); check("다음 행동 없으면 점검 불가", s == 400, r)
    s, r = call(C, "checkpoint.add", {"project_id": pid, "fields": {"progress": "준비 끝", "changes": "실험을 2번으로 줄임", "next_action": "내일 물 얼리기"}, "plan": {"final_goal": "어는 온도 표 만들기", "milestones": [{"goal": "준비물 모으기"}, {"goal": "실험 2번"}]}})
    check("중간 점검 + 계획 v2", s == 200 and r["data"]["plan_id_after"], r)
    s, r = call(C, "project.get", {"id": pid}); d = r["data"]
    check("계획 2개 버전 보존", [p["version"] for p in d["plans"]] == [2, 1], [p["version"] for p in d["plans"]])
    check("점검에 전·후 계획 연결", d["checkpoints"][0]["plan_id_before"] == d["plans"][1]["id"] and d["checkpoints"][0]["plan_id_after"] == d["plans"][0]["id"], d["checkpoints"])
    check("점검 뒤 다시 실행 중", d["project"]["status"] == "execution", d["project"]["status"])
    check("이력에 중간 점검 남음", "checkpoint" in [h["to_status"] for h in d["history"]], d["history"])
    s, r = call(P, "intervention.add", {"project_id": pid, "activity_id": aid, "kind": "materials", "note": "온도계 빌려 줌"}); check("부모 개입 기록", s == 200, r)
    s, r = call(C, "intervention.add", {"project_id": pid, "kind": "advice"}); check("아이는 개입 기록 불가", s == 403, s)
    s, r = call(P, "activities"); check("부모 활동 기록 보기", s == 200 and any(x["id"] == aid for x in r["data"]), r)
    s, r = call(P, "project", {"id": pid}); check("부모 화면에 개입 기록", len(r["data"]["interventions"]) == 1, r["data"].get("interventions"))
    s, r = call(C, "file.remove", {"id": fid}); check("아이가 사진 지우기(7일 안)", s == 200, r)
    s, r = call(P, "note.add", {"project_id": pid, "body": "관찰 테스트"}); check("부모 메모", s == 200, r)
    # ---------- 6단계: 성장 관찰·역량 관찰 ----------
    s, r = call(C, "growth"); check("아이는 성장 관찰 못 봄", s == 403, s)
    s, r = call(C, "assessment.add", {"project_id": pid, "competency": "initiative", "level": "partial", "evidence": [aid]}); check("아이는 역량 관찰 못 씀", s == 403, s)
    s, r = call(P, "assessment.add", {"project_id": pid, "competency": "initiative", "level": "partial", "evidence": []}); check("근거 없는 역량 관찰 거부", s == 400, r)
    s, r = call(P, "assessment.add", {"project_id": pid, "competency": "initiative", "level": "partial", "evidence": [aid], "note": "검증"}); check("근거 있는 역량 관찰", s == 200, r)
    s, r = call(P, "growth"); m = [x for x in r["data"]["metrics"] if x["project_id"] == pid]
    check("성장 지표 계산(활동 1·개입 1·계획 2버전)", m and m[0]["activities"] == 1 and m[0]["interventions"] == 1 and m[0]["plan_versions"] == 2, m)
    # ---------- 7단계: 결과물 → 회고 → 완료 → 포트폴리오 ----------
    s, r = call(C, "result.add", {"project_id": pid, "fields": {"kind": "report", "title": "x", "description": "y"}}); check("실행 중엔 결과물 못 올림", s == 400, r)
    s, r = call(C, "project.finalize", {"id": pid}); check("결과물 단계로", s == 200, r)
    s, r = call(C, "project.toReflect", {"id": pid}); check("결과물 없으면 회고로 못 감", s == 400, r)
    s, r = call(C, "result.add", {"project_id": pid, "fields": {"kind": "report", "title": "어는 온도 표", "description": "온도별로 언 시간 표", "conclusion": "0도 근처에서 얼었다", "criteria_met": "yes"}}); rid = r.get("data", {}).get("id"); check("결과물 올리기", s == 200 and rid, r)
    s, r = call(C, "file.add", {"owner_kind": "result", "owner_id": rid, "link": "https://example.com/r"}); check("결과물 링크 첨부", s == 200, r)
    s, r = call(C, "project.toReflect", {"id": pid}); check("회고로", s == 200, r)
    s, r = call(C, "project.complete", {"id": pid}); check("회고 없으면 끝내기 불가", s == 400, r)
    s, r = call(C, "reflection.save", {"project_id": pid, "fields": {"q1_wondered": "물은 몇 도에서 얼까?"}}); check("회고 중간 저장", s == 200, r)
    s, r = call(C, "project.complete", {"id": pid}); check("빈 칸 있으면 끝내기 불가", s == 400 and "빈 칸" in r.get("error", ""), r)
    full = {"q1_wondered": "물은 몇 도에서 얼까?", "q2_found": "0도 근처", "q3_diff": "예상보다 오래 걸림", "q4_hardest": "기다리기", "q8_learned": "온도계 읽는 법", "next_behavior": "시작 전에 표 먼저 그리기", "post_difficulty": 3, "self_completeness": 4, "criteria_met": "yes"}
    s, r = call(C, "reflection.save", {"project_id": pid, "fields": full}); check("회고 다시 저장(덮어쓰기)", s == 200, r)
    s, r = call(P, "reflection.save", {"project_id": pid, "fields": full}); check("부모는 회고 대신 쓰기 불가", s == 403, s)
    s, r = call(C, "project.complete", {"id": pid}); check("프로젝트 완료", s == 200, r)
    s, r = call(C, "reflection.save", {"project_id": pid, "fields": full}); check("완료 뒤 회고 잠김", s == 400, r)
    s, r = call(C, "portfolio"); check("아이 포트폴리오에 들어감", any(x["id"] == pid for x in r["data"]), r)
    s, r = call(P, "portfolio"); check("부모 포트폴리오에 들어감", any(x["id"] == pid for x in r["data"]), r)
    s, r = call(C, "project.get", {"id": pid}); d = r["data"]
    check("완료: 결과물·회고·완료 시각", d["project"]["status"] == "done" and d["project"]["completed_at"] and len(d["results"]) == 1 and d["reflection"]["post_days"] >= 1, d["project"])
    # ---------- 동시 2개 제한·중단 보존 ----------
    pids = [pid]
    def submitted_project(title):
        s, r = call(C, "project.create", {"title": title}); p2 = r["data"]["id"]; pids.append(p2)
        call(C, "proposal.save", {"project_id": p2, "fields": {**f, "title": title}})
        return p2, call(C, "proposal.submit", {"project_id": p2})
    active = call(C, "home")[1]["data"]["active"]
    made = []
    while active < 2:
        p2, (s, r) = submitted_project(f"[검증] 동시 {len(made) + 1}"); made.append(p2); active += 1
        check("제출(진행 중으로 셈)", s == 200, r)
    p3, (s, r) = submitted_project("[검증] 세 번째")
    check("동시 진행 3번째는 제출 불가", s == 400 and "2개" in r.get("error", ""), r)
    for x in made + [p3]:
        s, r = call(C, "project.stop", {"id": x, "reason": "검증 끝"}); check("중단", s == 200, r)
    s, r = call(C, "project.get", {"id": made[0] if made else p3}); check("중단 후에도 제안서 남음", r["data"]["project"]["status"] == "stopped" and len(r["data"]["proposals"]) >= 1 and r["data"]["project"]["stopped_reason"] == "검증 끝", r["data"]["project"])
    print("\n검증용 프로젝트 id:", ",".join(pids))
print(f"\n통과 {ok} / 실패 {fail}")
sys.exit(1 if fail else 0)
