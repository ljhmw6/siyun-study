"""12/25: 이미 DB에 있는 정보 코드 실습에 '💡 쓸 도구' 안내(data.text)를 넣는 SQL을 만든다.
사용: python3 scripts/info_hint_sql.py [회차번호 ...] > /tmp/info_hints.sql   (Supabase execute_sql로 실행)
회차를 주면 그 회차 학습 자료(sections)도 파일대로 맞춘다(version+1)."""
import sys, json, glob, os, importlib
sys.path.insert(0, "content")
from info_hints import hint, first_taught
ALL = [L for f in sorted(glob.glob("content/info_w*.py")) for L in importlib.import_module(os.path.basename(f)[:-3]).LESSONS]
first = first_taught(ALL)
q = lambda s: "'" + str(s).replace("'", "''") + "'"
out = []
for L in sorted(ALL, key=lambda x: x["n"]):
    unit = f"(select id from units where subject='info' and code={q(f'INFO-{L['n']:02d}')})"
    for k, w in enumerate(L["writing"], 1):
        h = hint(ALL, L, w, first)
        if h:
            out.append(f"update questions set data = data || jsonb_build_object('text', {q(h)}::text) where unit_id={unit} and seq={100 + k};")
    if str(L["n"]) in sys.argv[1:]:
        out.append(f"update info_lessons set sections={q(json.dumps(L['sections'], ensure_ascii=False))}::jsonb, version=version+1, updated_at=now() where lesson_number={L['n']};")
print("\n".join(out))
