"""정보 콘텐츠 → 검토용 마크다운(학습 자료 요약·문제·정답·해설·실습). 사용: python3 scripts/info_review_md.py <출력.md> <모듈>..."""
import sys
sys.path.insert(0, "content")
DATES = {5: "1/5(화)", 6: "1/7(목)", 7: "1/12(화)", 8: "1/14(목)", 9: "1/19(화)", 10: "1/21(목)", 11: "1/26(화)", 12: "1/28(목)", 13: "2/2(화)", 14: "2/4(목)", 15: "2/9(화)", 16: "2/11(목)", 17: "2/16(화)", 18: "2/18(목)", 19: "2/23(화)", 20: "2/25(목)"}
FORM = {"ox": "OX", "match": "연결", "order": "순서", "classify": "사례 분류", "mc": "고르기", "short": "단답·빈칸"}
out = ["# 정보 5~20회차 검토용 (초안)\n", "앱 DB에는 초안(draft)으로 들어가 있어 승인 전에는 시윤이에게 보이지 않아요. 내용 기준은 저장소 `content/info_w3_4.py`, `info_w5_6.py`, `info_w7_8.py`, `info_w9_10.py`이고, 그림은 `public/info/*.svg`예요.\n"]
for m in sys.argv[2:]:
    for L in __import__(m).LESSONS:
        out.append(f"\n---\n\n## {L['n']}회차 · {L['week']}주차 {'Python' if L['kind']=='python' else '수학·논리'} · {L['title']}  ({DATES.get(L['n'], '')})\n")
        out.append(f"- 원자료: {L['src']}\n- 목표: " + " / ".join(L["objectives"]) + "\n")
        out.append("- 학습 자료 구성: " + " → ".join(s["title"] for s in L["sections"]) + "\n")
        imgs = [b["src"] for s in L["sections"] for b in s["blocks"] if b.get("t") == "img"]
        if imgs: out.append("- 그림: " + ", ".join(imgs) + "\n")
        out.append("\n### 확인 문제\n")
        for i, q in enumerate(L["questions"], 1):
            f = FORM.get(q.get("form") or q["qtype"], q["qtype"])
            if q.get("form") == "ox": f = "OX"
            prompt = q["prompt"].replace("맞으면 O, 틀리면 X를 골라 봐.\n\n", "")
            out.append(f"**{i}. [{f}·{q['concept']}]** " + prompt.replace("\n", "  \n") + "\n")
            if q["qtype"] == "mc":
                if q.get("form") != "ox": out.append("  \n" + "  \n".join(f"{'①②③④⑤'[k]} {c}" for k, c in enumerate(q["choices"])) + "\n")
                ans = q["choices"][q["answer"]]
            elif q["qtype"] == "classify":
                ans = " / ".join(f"{k} → {v}" for k, v in q["map"].items())
            else:
                ans = q["accept"][0] if q.get("form") != "order" else " → ".join(q["tiles"]) and q["accept"][0]
            out.append(f"\n> 정답: **{ans}**  \n> 해설: " + q["expl"].replace("\n", " ") + "\n")
        out.append("\n### 생각 쓰기·코드 실습 (부모 채점)\n")
        for w in L["writing"]:
            out.append(f"- **[{'코드' if w['kind']=='code' else '생각 쓰기'}]** " + w["prompt"].replace("\n", " ") + "\n")
            if w["kind"] == "code":
                out.append(f"  - 테스트 {len(w['tests'])}개: " + ", ".join(repr(t['input']) + '→' + repr(t['output']) for t in w["tests"]) + "\n")
                out.append("  - 예시 답:\n\n```python\n" + w["example"] + "\n```\n")
            else:
                out.append("  - 예시 답: " + w["example"] + "\n")
            out.append("  - 채점 기준: " + w["rubric"] + "\n")
open(sys.argv[1], "w").write("\n".join(out))
print(len("\n".join(out)))
