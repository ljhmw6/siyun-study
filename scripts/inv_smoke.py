"""발명 연구소(inv 함수) 점검. 사용: python3 scripts/inv_smoke.py <keys.txt> [--write]
기본은 읽기·권한 검사만(기록 안 남김). --write는 제목 '[검증]' 기록으로 전체 흐름을 돌린다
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
for op in ["inv.home", "inv.project.list", "inv.problem.list", "inv.idea.list", "inv.events", "inv.roadmap"]:
    s, r = call(C, op); check(f"아이 {op}", s == 200, r)
    s, r = call(P, op); check(f"부모 {op}", s == 200, r)
s, r = call(C, "inv.roadmap"); check("2027 로드맵 5단계", len(r.get("data", [])) == 5, r)
check("로드맵 지금 단계 표시", sum(1 for x in r.get("data", []) if x.get("current")) >= 1, r)
s, r = call(C, "home"); check("발명 함수에 기존 시윤랩 작업 없음", s == 403, s)
for op, a in [("inv.problem.save", {"fields": {"title": "x", "discomfort": "y"}}), ("inv.project.create", {"fields": {"title": "x", "problem": "y"}}),
              ("inv.idea.add", {"project_id": Z, "fields": {"title": "x", "how": "y"}}), ("inv.idea.pick", {"project_id": Z, "idea_id": Z, "reason": "x"}),
              ("inv.project.status", {"id": Z, "status": "done"}), ("inv.file.add", {"owner_kind": "inv_problem", "owner_id": Z, "data_url": png()})]:
    s, r = call(P, op, a); check(f"부모는 {op} 불가(보기만)", s == 403, s)
s, r = call(C, "inv.problem.save", {"fields": {"title": "  "}}); check("빈 제목 거부", s == 400, r)
s, r = call(C, "inv.problem.save", {"fields": {"title": "x"}}); check("불편한 점 없으면 거부", s == 400, r)
s, r = call(C, "inv.problem.save", {"fields": {"title": "x", "discomfort": "y", "frequency": "hourly"}}); check("잘못된 빈도 거부", s == 400, r)
s, r = call(C, "inv.project.get", {"id": Z}); check("없는 프로젝트 404", s == 404, s)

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
    s, r = call(C, "inv.file.remove", {"id": f1}); check("올린 지 7일 안 사진 지우기", s == 200, r)

print(f"\n{ok}개 통과, {fail}개 실패")
sys.exit(1 if fail else 0)
