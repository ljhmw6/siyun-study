"""발명 연구소(inv 함수) 점검. 사용: python3 scripts/inv_smoke.py <keys.txt> [--write]
기본은 읽기·권한 검사만(기록 안 남김). --approve <코치요청id>는 SQL로 초안을 넣은 요청을 부모가 승인→아이에게 보이는지 확인. --write는 제목 '[검증]' 기록으로 전체 흐름을 돌린다
(기록이 남으므로 /mnt/project-files/siyun/db/발명연구소_검증데이터_삭제.sql로 지움. '[검증]' 노트는 공부방 발명 노트 과제에 안 셈)."""
import base64, json, struct, sys, urllib.error, urllib.request, zlib
URL = "https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/inv"
keys = dict(l.strip().split("=", 1) for l in open(sys.argv[1]) if "=" in l)
WRITE = "--write" in sys.argv
ok = fail = 0
Z = "00000000-0000-0000-0000-000000000000"
def call(key, op, args=None):
    req = urllib.request.Request(URL, data=json.dumps({"op": op, "args": args or {}}).encode(), headers={"content-type": "application/json", "x-access-key": key})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b"{}")
def check(name, cond, info=""):
    global ok, fail
    if cond: ok += 1; print("✓", name)
    else: fail += 1; print("✗", name, str(info)[:300])
def png():  # 2x2 빨간 점 PNG
    raw = b"".join(b"\x00" + b"\xff\x00\x00" * 2 for _ in range(2))
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return "data:image/png;base64," + base64.b64encode(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 2, 2, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")).decode()

C, P, R = keys["lab_child"], keys["parent"], keys["child"]
s, r = call("x" * 20, "inv.home"); check("틀린 키 거부", s == 401, s)
s, r = call(R, "inv.home"); check("루틴 아이 키로는 발명 연구소 못 들어옴", s == 401, s)
for op in ["inv.home", "inv.project.list", "inv.problem.list", "inv.idea.list", "inv.events", "inv.roadmap", "inv.safety.pending"]:
    s, r = call(C, op); check(f"아이 {op}", s == 200, r)
    s, r = call(P, op); check(f"부모 {op}", s == 200, r)
s, r = call(C, "inv.roadmap"); check("2027 로드맵 5단계", len(r.get("data", [])) == 5, r)
check("로드맵 지금 단계 표시", sum(1 for x in r.get("data", []) if x.get("current")) >= 1, r)
s, r = call(C, "home"); check("발명 함수에 기존 시윤랩 작업 없음", s == 403, s)
for op, a in [("inv.problem.save", {"fields": {"title": "x", "discomfort": "y"}}), ("inv.project.create", {"fields": {"title": "x", "problem": "y"}}),
              ("inv.idea.add", {"project_id": Z, "fields": {"title": "x", "how": "y"}}), ("inv.idea.pick", {"project_id": Z, "idea_id": Z, "reason": "x"}),
              ("inv.project.status", {"id": Z, "status": "done"}), ("inv.file.add", {"owner_kind": "inv_problem", "owner_id": Z, "data_url": png()})]:
    s, r = call(P, op, a); check(f"부모는 {op} 불가(보기만)", s == 403, s)
for op, a in [("inv.research.save", {"project_id": Z, "fields": {"name": "x"}}), ("inv.design.save", {"project_id": Z, "fields": {"title": "x"}}),
              ("inv.build.save", {"project_id": Z, "fields": {"did": "x"}}), ("inv.exp.save", {"project_id": Z, "fields": {"title": "x", "purpose": "y"}}),
              ("inv.trial.add", {"experiment_id": Z, "fields": {"observation": "x"}}), ("inv.improve.add", {"project_id": Z, "fields": {"changed": "x", "reason": "y"}})]:
    s, r = call(P, op, a); check(f"부모는 {op} 불가(시윤이 몫)", s == 403, s)
s, r = call(C, "inv.safety.check", {"design_id": Z, "decision": "ok"}); check("아이는 안전 확인 못 함", s == 403, s)
s, r = call(P, "inv.safety.check", {"design_id": Z, "decision": "hold"}); check("보류는 이유가 있어야", s == 400, r)
s, r = call(C, "inv.problem.save", {"fields": {"title": "  "}}); check("빈 제목 거부", s == 400, r)
s, r = call(C, "inv.problem.save", {"fields": {"title": "x"}}); check("불편한 점 없으면 거부", s == 400, r)
s, r = call(C, "inv.problem.save", {"fields": {"title": "x", "discomfort": "y", "frequency": "hourly"}}); check("잘못된 빈도 거부", s == 400, r)
s, r = call(C, "inv.project.get", {"id": Z}); check("없는 프로젝트 404", s == 404, s)
# ---- Phase 3: AI 코치·포트폴리오 권한 ----
for op in ["inv.coach.list", "inv.portfolio"]:
    s, r = call(C, op); check(f"아이 {op}", s == 200, r)
    s, r = call(P, op); check(f"부모 {op}", s == 200, r)
s, r = call(P, "inv.coach.ask", {"target_kind": "project", "target_id": Z}); check("부모는 코치 요청 못 함(시윤이 몫)", s == 403, s)
s, r = call(C, "inv.coach.decide", {"id": Z, "decision": "approve"}); check("아이는 코치 답 승인 못 함", s == 403, s)
s, r = call(C, "inv.coach.ask", {"target_kind": "homework", "target_id": Z}); check("잘못된 코치 대상 거부", s == 400, r)
s, r = call(C, "inv.coach.ask", {"target_kind": "project", "target_id": Z}); check("없는 프로젝트 코치 요청 404", s == 404, s)
s, r = call(P, "inv.coach.list"); check("부모 목록은 요청 당시 기록(context)까지", all("context" in x for x in r.get("data", [])), r)
s, r = call(C, "inv.coach.list"); check("아이 목록엔 승인 전 답·context·반려 없음", all("context" not in x and x["status"] in ("waiting", "approved") and (x["status"] == "approved" or "answer" not in x) for x in r.get("data", [])), r)

if "--approve" in sys.argv:
    cid = sys.argv[sys.argv.index("--approve") + 1]
    s, r = call(P, "inv.coach.decide", {"id": cid, "decision": "approve"}); check("초안 승인", s == 200, r)
    s, r = call(P, "inv.coach.decide", {"id": cid, "decision": "reject", "note": "x"}); check("승인한 답은 바꿀 수 없음", s == 400, r)
    s, r = call(C, "inv.coach.list"); x = next((y for y in r.get("data", []) if y["id"] == cid), {})
    check("아이에게 승인된 답·사실/추측·질문 보임", x.get("status") == "approved" and x.get("answer") and x.get("facts") and x.get("questions") and not x.get("seen_at"), x)
    s, r = call(C, "inv.coach.seen", {"id": cid}); s, r = call(C, "inv.coach.list"); x = next((y for y in r.get("data", []) if y["id"] == cid), {})
    check("'알겠어' 누르면 읽음", bool(x.get("seen_at")), x)

if WRITE:
    T = "[검증] "
    s, r = call(C, "inv.problem.save", {"kind": "problem", "fields": {"title": T + "우산 물이 현관에 고여", "situation": "비 오는 날 학교 갔다 와서", "discomfort": "우산에서 물이 떨어져 바닥이 미끄러워", "why_uncomfortable": "우산을 접어서 세워 두면 물이 아래로 모여", "who": "가족 모두", "frequency": "weekly", "current_solution": "수건을 깔아 둠", "limits": "수건이 금방 젖어", "my_reason": "엄마가 넘어질 뻔했어"}})
    check("문제 노트 쓰기", s == 200, r); q1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.file.add", {"owner_kind": "inv_problem", "owner_id": q1, "data_url": png(), "drawing": True}); check("노트에 그림 붙이기", s == 200, r); f1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.file.add", {"owner_kind": "inv_problem", "owner_id": q1, "data_url": "data:text/plain;base64,aGk="}); check("사진 아닌 파일 거부", s == 400, r)
    s, r = call(C, "inv.problem.list"); row = next((x for x in r.get("data", []) if x["id"] == q1), {})
    check("노트 조회 + 그림 주소(서명)", bool(row.get("files")) and str(row["files"][0].get("url", "")).startswith("https://") and row["files"][0].get("drawing"), row.get("files"))
    s, r = call(C, "inv.problem.save", {"id": q1, "fields": {**{k: row.get(k) for k in ["title", "situation", "discomfort", "why_uncomfortable", "who", "frequency", "current_solution", "limits", "my_reason"]}, "who": "가족 모두, 친구네 집도"}}); check("노트 고치기", s == 200, r)
    s, r = call(C, "inv.problem.save", {"kind": "observe", "fields": {"title": T + "우산 비닐 씌우개", "discomfort": "가게 바닥이 젖는 것"}}); check("발명품 관찰 노트", s == 200, r)
    s, r = call(C, "inv.idea.add", {"problem_id": q1, "fields": {"title": T + "물받이 우산꽂이", "how": "아래에 물받이 통", "review": {"solves": {"level": "good", "note": "물이 통에 모여"}}}}); check("노트에 아이디어(프로젝트 전)", s == 200, r); i1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.idea.add", {"problem_id": q1, "fields": {"title": T + "x"}}); check("작동 방법 없으면 거부", s == 400, r)
    s, r = call(C, "inv.project.create", {"problem_id": q1, "fields": {"field": "life"}}); check("노트로 프로젝트 만들기", s == 200, r); p1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.project.create", {"problem_id": q1, "fields": {}}); check("같은 노트로 두 번 못 만듦", s == 400, r)
    s, r = call(C, "inv.project.get", {"id": p1}); d = r.get("data", {})
    check("프로젝트에 노트 내용이 들어감", d.get("project", {}).get("problem") == "우산에서 물이 떨어져 바닥이 미끄러워" and d["project"]["status"] == "idea", d.get("project"))
    check("노트의 아이디어가 프로젝트로 옮겨짐", any(i["id"] == i1 for i in d.get("ideas", [])), d.get("ideas"))
    s, r = call(C, "inv.idea.add", {"project_id": p1, "fields": {"title": T + "흡수 매트", "how": "물을 빨아들이는 매트", "principle": "모세관 현상"}}); check("아이디어 2", s == 200, r); i2 = r.get("data", {}).get("id")
    s, r = call(C, "inv.idea.add", {"project_id": p1, "fields": {"title": T + "우산 털이", "how": "회전시켜 물 털기"}}); check("아이디어 3", s == 200, r); i3 = r.get("data", {}).get("id")
    s, r = call(C, "inv.idea.revise", {"id": i1, "fields": {"title": T + "물받이 우산꽂이 v2", "how": "기울어진 바닥으로 한쪽에 모음"}}); check("바꾼 이유 없으면 새 버전 거부", s == 400, r)
    s, r = call(C, "inv.idea.revise", {"id": i1, "fields": {"title": T + "물받이 우산꽂이 v2", "how": "기울어진 바닥으로 한쪽에 모음", "change_reason": "통을 비우기 쉽게"}}); check("아이디어 새 버전", s == 200 and r["data"]["version"] == 2, r); v2 = r.get("data", {}).get("version_id")
    s, r = call(C, "inv.file.add", {"owner_kind": "inv_idea", "owner_id": v2, "data_url": png()}); check("아이디어 스케치 붙이기", s == 200, r)
    s, r = call(C, "inv.project.get", {"id": p1}); idea1 = next((i for i in r["data"]["ideas"] if i["id"] == i1), {})
    check("예전 버전 그대로 남음", [v["version"] for v in idea1.get("versions", [])] == [2, 1] and idea1["versions"][1]["title"].endswith("물받이 우산꽂이"), idea1.get("versions"))
    s, r = call(C, "inv.project.status", {"id": p1, "status": "done"}); check("최종 아이디어 없이 완료 거부", s == 400, r)
    s, r = call(C, "inv.idea.pick", {"project_id": p1, "idea_id": i1, "reason": ""}); check("고른 이유 없으면 거부", s == 400, r)
    s, r = call(C, "inv.idea.pick", {"project_id": p1, "idea_id": Z, "reason": "x"}); check("다른 프로젝트 아이디어 선택 거부", s == 400, r)
    s, r = call(C, "inv.idea.pick", {"project_id": p1, "idea_id": i1, "reason": "집에 있는 통으로 바로 만들 수 있어"}); check("최종 아이디어 고르기", s == 200, r)
    s, r = call(C, "inv.idea.status", {"id": i1, "status": "dropped"}); check("최종 아이디어는 못 접음", s == 400, r)
    s, r = call(C, "inv.idea.status", {"id": i3, "status": "dropped"}); check("아이디어 접어 두기", s == 200, r)
    s, r = call(C, "inv.idea.status", {"id": i3, "status": "active"}); check("다시 꺼내기", s == 200, r)
    s, r = call(C, "inv.project.status", {"id": p1, "status": "research"}); check("다음 단계(조사)", s == 200, r)
    s, r = call(C, "inv.project.status", {"id": p1, "status": "on_hold"}); check("보류 이유 없으면 거부", s == 400, r)
    s, r = call(C, "inv.project.status", {"id": p1, "status": "on_hold", "note": "재료 사러 가야 해"}); check("보류", s == 200, r)
    s, r = call(C, "inv.project.status", {"id": p1, "resume": True}); check("다시 시작하면 보류 전 단계로", s == 200 and r["data"]["status"] == "research", r)
    s, r = call(C, "inv.project.update", {"id": p1, "fields": {"title": T + "우산 물 문제", "field": "life", "problem": "현관이 젖어", "cause": "물이 한곳에 모여"}}); check("기본 정보 고치기", s == 200, r)
    s, r = call(C, "inv.project.get", {"id": p1}); ev = [e["kind"] for e in r["data"]["events"]]
    check("이력: 만들기·연결·아이디어·버전·선택·상태·보류", all(k in ev for k in ["created", "problem_link", "idea_add", "idea_version", "final_pick", "status", "edit"]), ev)
    st = [(e["from_status"], e["to_status"], e.get("note")) for e in r["data"]["events"] if e["kind"] == "status"]
    check("보류 이유가 이력에 남음", ("research", "on_hold", "재료 사러 가야 해") in st, st)
    s, r = call(C, "inv.home"); h = r.get("data", {})
    check("대시보드에 프로젝트·다음 할 일", any(p["id"] == p1 and p.get("next") for p in h.get("projects", [])), h.get("projects"))
    check("로드맵 숫자가 실제 기록으로 늘어남", any(g.get("have", 0) >= 1 for g in h.get("roadmap", [{}])[0].get("goals", []) if g.get("metric") == "problems"), h.get("roadmap", [{}])[0].get("goals"))
    s, r = call(P, "inv.project.get", {"id": p1}); check("부모도 같은 프로젝트를 봄", s == 200 and r["data"]["project"]["id"] == p1, s)

    # ---------- Phase 2: 조사·설계·안전 확인·제작·실험·개선 ----------
    s, r = call(C, "inv.research.save", {"project_id": p1, "fields": {"name": T + "우산 빗물 제거기", "what": "우산을 넣으면 솔이 물을 닦음", "limits": "비싸고 커", "difference": "내 건 통 하나로 간단", "sure": "checked"}}); check("출처 없이 '확인함' 거부", s == 400, r)
    s, r = call(C, "inv.research.save", {"project_id": p1, "fields": {"name": T + "우산 빗물 제거기", "what": "우산을 넣으면 솔이 물을 닦음", "limits": "비싸고 커", "difference": "내 건 통 하나로 간단", "sure": "checked", "source_url": "ftp://x"}}); check("http 아닌 출처 거부", s == 400, r)
    s, r = call(C, "inv.research.save", {"project_id": p1, "fields": {"name": T + "우산 빗물 제거기", "what": "솔이 물을 닦음", "limits": "비싸고 커", "difference": "내 건 통 하나로 간단", "sure": "checked", "source_note": "마트 입구에서 봄"}}); check("기존 제품 조사(출처 있음)", s == 200, r); rs1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.research.save", {"project_id": p1, "fields": {"name": T + "흡수 소재", "kind": "principle", "what": "물을 빨아들이는 원리일 것 같아"}}); check("원리 조사(추측)", s == 200, r)
    s, r = call(C, "inv.research.save", {"id": rs1, "fields": {"name": T + "우산 빗물 제거기", "what": "솔 두 개가 물을 닦음", "sure": "checked", "source_note": "마트 입구"}}); check("조사 고치기", s == 200, r)
    s, r = call(C, "inv.file.add", {"owner_kind": "inv_research", "owner_id": rs1, "data_url": png()}); check("조사 사진", s == 200, r)
    s, r = call(C, "inv.build.save", {"project_id": p1, "fields": {"did": "x"}}); check("설계 없이 제작 기록 거부", s == 400, r)
    s, r = call(C, "inv.design.save", {"project_id": p1, "fields": {"title": T + "기울어진 우산꽂이", "how": "바닥이 기울어 물이 한쪽 통으로", "parts": [{"name": "통", "role": "물 모으기"}, {"name": "받침", "role": "기울기"}], "materials": [{"name": "우유팩", "qty": "2개"}], "steps": ["우유팩 자르기", "받침 붙이기"], "difficulty": "normal", "hazards": ["sharp"], "hazard_note": "칼로 우유팩 자르기"}})
    check("설계 1(칼 사용 표시)", s == 200 and r["data"]["version"] == 1, r); d1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.file.add", {"owner_kind": "inv_design", "owner_id": d1, "data_url": png(), "drawing": True}); check("설계도 그림", s == 200, r)
    s, r = call(C, "inv.design.save", {"project_id": p1, "fields": {"title": T + "x", "hazards": ["fire"]}}); check("모르는 위험 표시 거부", s == 400, r)
    s, r = call(C, "inv.build.save", {"project_id": p1, "fields": {"did": "우유팩 자름"}}); check("안전 확인 전 제작 거부(DB 규칙)", s == 400 and "안전" in r.get("error", ""), r)
    s, r = call(P, "inv.safety.pending"); check("부모 화면에 안전 확인 대기", any(x["id"] == d1 for x in r.get("data", [])), r)
    s, r = call(C, "inv.project.get", {"id": p1}); check("다음 할 일 = 안전 확인 기다림", "안전" in r["data"]["project"]["next"], r["data"]["project"]["next"])
    s, r = call(P, "inv.safety.check", {"design_id": d1, "decision": "hold", "note": "칼 대신 가위로 바꿔 줘"}); check("부모 안전 보류(이유)", s == 200, r)
    s, r = call(C, "inv.build.save", {"project_id": p1, "fields": {"did": "우유팩 자름"}}); check("보류 중엔 제작 거부", s == 400, r)
    s, r = call(P, "inv.safety.check", {"design_id": d1, "decision": "ok", "note": "어른과 함께 가위 사용"}); check("부모 안전 확인", s == 200, r)
    s, r = call(C, "inv.build.save", {"project_id": p1, "fields": {"did": "우유팩을 반으로 잘랐어", "materials": "우유팩 2개, 테이프", "problem": "테이프가 물에 떨어짐", "solution": "방수 테이프로 바꿈"}}); check("제작 기록", s == 200, r); b1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.file.add", {"owner_kind": "inv_build", "owner_id": b1, "data_url": png()}); check("제작 사진", s == 200, r)
    s, r = call(C, "inv.build.save", {"id": b1, "fields": {"did": "우유팩을 반으로 잘랐어", "materials": "우유팩 2개, 방수 테이프", "finished": True}}); check("제작 완료 체크", s == 200, r)
    s, r = call(C, "inv.exp.save", {"project_id": p1, "fields": {"title": T + "x"}}); check("목적 없는 실험 거부", s == 400, r)
    s, r = call(C, "inv.exp.save", {"project_id": p1, "fields": {"title": T + "물 모으기 실험", "purpose": "바닥이 덜 젖는지", "hypothesis": "기울이면 물이 통에 다 모여", "method": "젖은 우산을 10분 세워 둠", "compare": "그냥 세워 둘 때 vs 내 우산꽂이", "measures": "바닥 물 자국 크기(cm)"}}); check("실험 계획", s == 200, r); e1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.exp.result", {"id": e1, "result": "x"}); check("회차 없이 결과 정리 거부", s == 400, r)
    s, r = call(C, "inv.trial.add", {"experiment_id": e1, "fields": {"conditions": "우산 1개, 10분", "observation": "통에 물이 조금 모였어", "measurements": [{"item": "물 자국", "mine": "3", "base": "12", "unit": "cm"}], "unexpected": "받침 옆으로 샜어", "cause_guess": "기울기가 너무 작아서"}}); check("1회차", s == 200 and r["data"]["round"] == 1, r); t1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.file.add", {"owner_kind": "inv_trial", "owner_id": t1, "data_url": png()}); check("실험 사진", s == 200, r)
    s, r = call(C, "inv.trial.add", {"experiment_id": e1, "fields": {"observation": "비슷했어", "measurements": [{"item": "물 자국", "mine": "4", "base": "11", "unit": "cm"}]}}); check("2회차(번호 자동)", s == 200 and r["data"]["round"] == 2, r)
    s, r = call(C, "inv.exp.result", {"id": e1, "result": "물 자국이 12cm→3~4cm로 줄었어", "interpretation": "기울기가 효과 있지만 옆으로 새는 게 문제"}); check("실험 결과 정리", s == 200, r)
    s, r = call(C, "inv.exp.save", {"project_id": p1, "fields": {"title": T + "드라이기 말리기", "purpose": "빨리 마르는지", "hazards": ["electric", "heat"]}}); check("위험 실험 계획", s == 200, r); e2 = r.get("data", {}).get("id")
    s, r = call(C, "inv.trial.add", {"experiment_id": e2, "fields": {"observation": "x"}}); check("위험 실험은 안전 확인 전 기록 거부", s == 400, r)
    s, r = call(C, "inv.improve.add", {"project_id": p1, "fields": {"changed": "받침을 더 높게", "reason": ""}}); check("이유 없는 개선 거부", s == 400, r)
    s, r = call(C, "inv.improve.add", {"project_id": p1, "fields": {"changed": "받침을 2cm 더 높게, 옆에 벽", "reason": "1·2회차에 옆으로 샜어", "expected": "물이 다 통으로 감"}, "design": {"title": T + "기울어진 우산꽂이 2", "how": "더 기울이고 옆벽", "materials": [{"name": "우유팩", "qty": "3개"}]}})
    check("개선(새 설계 버전 생김)", s == 200, r); m1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.file.add", {"owner_kind": "inv_improvement", "owner_id": m1, "data_url": png(), "caption": "after"}); check("개선 후 사진", s == 200, r)
    s, r = call(C, "inv.improve.retest", {"id": m1}); check("재실험 내용 없으면 거부", s == 400, r)
    s, r = call(C, "inv.improve.retest", {"id": m1, "experiment_id": e1, "note": "3회차는 고친 걸로 할게"}); check("재실험 연결", s == 200, r)
    s, r = call(C, "inv.work", {"project_id": p1}); w = r.get("data", {})
    check("설계 버전 2개, 예전 설계 그대로", [d["version"] for d in w.get("designs", [])] == [2, 1] and w["designs"][1]["title"].endswith("기울어진 우산꽂이"), [d.get("version") for d in w.get("designs", [])])
    check("새 설계는 위험 표시 없어 바로 가능", w["designs"][0]["safe"] is True and w["designs"][1]["safety"][0]["decision"] == "ok", w["designs"][0].get("safe"))
    check("조사 2개·사진", len(w.get("research", [])) == 2 and any(x["files"] for x in w["research"]), len(w.get("research", [])))
    check("제작 기록·완료·사진", len(w.get("builds", [])) == 1 and w["builds"][0]["finished"] and w["builds"][0]["files"], w.get("builds"))
    ex = next((e for e in w.get("experiments", []) if e["id"] == e1), {})
    check("실험 회차 2개·측정값·결과", len(ex.get("trials", [])) == 2 and ex["trials"][0]["measurements"][0]["base"] == "12" and ex.get("result"), ex.get("trials"))
    check("개선: 1번→2번 설계 연결, 재실험", w.get("improvements", [{}])[0].get("from_version") == 1 and w["improvements"][0]["to_version"] == 2 and w["improvements"][0]["retest_title"], w.get("improvements"))
    s, r = call(P, "inv.work", {"project_id": p1}); check("부모도 설계·실험 기록을 봄", s == 200 and len(r["data"]["experiments"]) == 2, s)
    s, r = call(C, "inv.project.get", {"id": p1}); ev = [e["kind"] for e in r["data"]["events"]]
    check("이력: 조사·설계·안전·제작·실험·개선", all(k in ev for k in ["research_add", "design_add", "design_version", "safety_hold", "safety_ok", "build_add", "build_done", "exp_add", "trial_add", "exp_result", "improve_add", "improve_retest"]), ev)
    s, r = call(C, "inv.roadmap"); g = next((g for g in r["data"][0]["goals"] if g.get("metric") == "builds"), {})
    check("로드맵 '모형 1개'에 완성한 제작 반영", g.get("have", 0) >= 1, g)
    # ---- Phase 3: AI 코치(늦은 답변) ----
    s, r = call(C, "inv.coach.ask", {"target_kind": "experiment", "target_id": e1, "question": T + "옆으로 새는 건 왜 그래?"}); check("실험 코치 요청", s == 200, r); c1 = r.get("data", {}).get("id")
    s, r = call(C, "inv.coach.ask", {"target_kind": "experiment", "target_id": e1}); check("같은 기록 중복 요청 거부", s == 400, r)
    s, r = call(C, "inv.coach.ask", {"target_kind": "project", "target_id": p1, "question": T + "다음에 뭐 하지?"}); check("프로젝트 질문(조사와 따로)", s == 200, r); c2 = r.get("data", {}).get("id")
    s, r = call(C, "inv.coach.ask", {"target_kind": "research", "target_id": p1}); check("조사 코치 요청(같은 프로젝트라도 따로)", s == 200, r); c3 = r.get("data", {}).get("id")
    s, r = call(C, "inv.coach.list", {"target_id": e1, "target_kind": "experiment"}); x = (r.get("data") or [{}])[0]
    check("아이: 기다리는 중으로만 보임", x.get("id") == c1 and x.get("status") == "waiting" and "answer" not in x, x)
    s, r = call(P, "inv.coach.list"); x = next((y for y in r.get("data", []) if y["id"] == c1), {})
    check("부모: 요청 당시 실험·회차 기록 보관", len(x.get("context", {}).get("trials", [])) == 2 and x["context"]["experiment"]["result"], x.get("context", {}).keys())
    s, r = call(P, "inv.coach.decide", {"id": c1, "decision": "approve"}); check("초안 전 승인 거부", s == 400, r)
    s, r = call(P, "inv.coach.decide", {"id": c3, "decision": "reject"}); check("반려는 이유가 있어야", s == 400, r)
    s, r = call(P, "inv.coach.decide", {"id": c3, "decision": "reject", "note": "검증용 반려"}); check("부모 반려", s == 200, r)
    s, r = call(C, "inv.coach.list", {"target_id": p1, "target_kind": "research"}); check("아이에겐 반려가 안 보임", not r.get("data"), r)
    s, r = call(C, "inv.coach.list", {"target_id": p1, "target_kind": "project"}); check("프로젝트 질문은 그대로 기다림", [y["id"] for y in r.get("data", [])] == [c2], r)
    s, r = call(C, "inv.project.get", {"id": p1}); ev = [e["kind"] for e in r["data"]["events"]]
    check("이력에 코치 요청, 반려는 안 남김", "coach_ask" in ev and "coach_no" not in ev, ev)
    print("COACH_IDS", c1, c2)
    s, r = call(C, "inv.file.remove", {"id": f1}); check("올린 지 7일 안 사진 지우기", s == 200, r)

print(f"\n{ok}개 통과, {fail}개 실패")
sys.exit(1 if fail else 0)
