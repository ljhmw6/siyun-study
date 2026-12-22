"""정보 콘텐츠 자동 점검: 코드 실습 예시 답이 테스트를 통과하는지, 문제 형식이 맞는지, 형식 섞기 규칙을 지키는지.
사용: python3 scripts/check_info.py <모듈이름> [...]"""
import subprocess, sys
from collections import Counter
sys.path.insert(0, "content")

def run(code, stdin=""):
    p = subprocess.run([sys.executable, "-I", "-c", code], input=stdin, capture_output=True, text=True, timeout=10)
    return p.returncode, p.stdout, p.stderr

bad = 0
def fail(msg):
    global bad; bad += 1; print("  ✗", msg)

for mod in sys.argv[1:]:
    for L in __import__(mod).LESSONS:
        print(f"{L['n']}회차 {L['title']}")
        forms = Counter()
        for i, q in enumerate(L["questions"], 1):
            f = q.get("form") or q["qtype"]
            forms[f] += 1
            if q["qtype"] == "mc" and not (0 <= q["answer"] < len(q["choices"])): fail(f"{i}번 mc 정답 번호")
            if q["qtype"] == "classify":
                if set(q["map"]) != set(q["choices"]): fail(f"{i}번 classify 항목·map 불일치")
                if not set(q["map"].values()) <= set(q["cats"]): fail(f"{i}번 classify 분류 이름")
            if q.get("form") == "order":
                acc = q["accept"][0]
                if " ".join(q["tiles"]) == acc: fail(f"{i}번 order 조각이 정답 순서 그대로")
                if sorted(acc) != sorted(" ".join(q["tiles"])): fail(f"{i}번 order 조각과 정답 글자가 다름")
        n_mc4 = sum(1 for q in L["questions"] if q["qtype"] == "mc" and q.get("form") != "ox" and len(q["choices"]) >= 4)
        kinds = len(forms)
        print(f"  문제 {len(L['questions'])} · 형식 {dict(forms)} · 4지선다 {n_mc4}")
        if kinds < 4: fail("형식 4가지 미만")
        if n_mc4 * 2 > len(L["questions"]): fail("4지선다가 절반 넘음")
        if not any(q.get("concept", "").startswith("오류 찾기") for q in L["questions"]): fail("오류 찾기 없음")
        if not any(q["qtype"] == "classify" and q.get("form") != "match" for q in L["questions"]): fail("사례 분류 없음")
        if not any("AI" in q["prompt"] for q in L["questions"]): fail("AI 확인 문제 없음")
        if not (1 <= len(L["writing"]) <= 2): fail("서술·실습 개수")
        for w in L["writing"]:
            if w["kind"] != "code": continue
            for t in w["tests"]:
                rc, out, err = run(w["example"], t["input"] + "\n")
                if rc or out.strip() != t["output"].strip(): fail(f"실습 예시 답 테스트 실패 in={t['input']!r} out={out!r} err={err[-200:]}")
            for t in w["tests"]:
                rc, out, _ = run(w["starter"], t["input"] + "\n")
                if rc == 0 and out.strip() == t["output"].strip(): fail("시작 코드만으로 테스트 통과")
        for s in L["sections"]:
            for b in s["blocks"]:
                if b.get("t") == "code" and b.get("run"):
                    rc, out, err = run(b["code"], b.get("stdin", "") + "\n")
                    if rc and not b.get("error_ok"): fail(f"설명 코드 오류: {b['code'][:40]!r} {err[-150:]}")
print("문제 없음" if not bad else f"문제 {bad}개")
sys.exit(1 if bad else 0)
