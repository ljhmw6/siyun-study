# content/math_mastery_41b.py 형식(정답 그림·관련 개념·보충 설명 포함) + 그림 이름표 → Supabase SQL
# 쓰는 법: python3 scripts/math_mastery_sql2.py <데이터.py> <이름표.json> [approved] > out.sql
#   기본은 review_status='draft'(지향 승인 전에는 일정에 안 들어감). 승인 뒤에는 approve 한 줄 SQL만 돌리면 됨(맨 아래 주석).
import json, sys, importlib.util
spec = importlib.util.spec_from_file_location("mm", sys.argv[1]); mm = importlib.util.module_from_spec(spec); spec.loader.exec_module(mm)
img = json.load(open(sys.argv[2])); status = sys.argv[3] if len(sys.argv) > 3 else "draft"
B = mm.BOOK; rows = []
for code, u in mm.UNITS.items():
    un = code.split("-")[-1]
    cmap = {n: {"label": f"대표{n} · {title}", "src": img[f"c{B}_{pg}"]} for pg, n, day, ans, title, note in u["rep"]}
    for pg, num, day, ans, essay, rel in u["mm"]:
        d = {"day": day, "mrole": "master", "image": img[f"{B}_{pg}_{num}"], "concepts": [cmap[n] for n in rel]}
        if essay: d["essay"] = True
        rows.append({"c": code, "p": pg, "n": num, "st": "top", "seq": 1000 + pg * 20 + int(num), "d": d,
                     "a": {"accept": ans, **({"image": img[f"a{B}_mm{un}_{num}"]} if f"a{B}_mm{un}_{num}" in img else {})}})
    for pg, n, day, ans, title, note in u["rep"]:
        rows.append({"c": code, "p": pg, "n": f"대표{n}", "st": "advanced", "seq": 1000 + pg * 20, "rep": True,
                     "d": {"day": day, "mrole": "rep", "image": img[f"r{B}_{pg}"], "concept_image": img[f"c{B}_{pg}"],
                           "concept_note": note, "concepts": [cmap[n]]},
                     "a": {"accept": ans, "image": img[f"a{B}_r{pg}"]}})
payload = json.dumps(rows, ensure_ascii=False).replace("'", "''")
codes = ", ".join(f"'{c}'" for c in mm.UNITS)
print(f"""-- {sys.argv[1]} → {len(rows)}문제 ({status})
do $$
declare r jsonb; uid uuid; mat uuid; qid uuid;
begin
for r in select * from jsonb_array_elements('{payload}'::jsonb) loop
  select id into uid from units where code = r->>'c';
  select material_id into mat from questions where unit_id = uid and material_id is not null limit 1;
  qid := null;
  if r ? 'rep' then
    select id into qid from questions where unit_id = uid and number = r->>'n' limit 1;
  else
    select id into qid from questions where unit_id = uid and page = (r->>'p')::int and number = r->>'n' limit 1;
  end if;
  if qid is null then
    insert into questions (subject,unit_id,stage,qtype,prompt,data,origin,material_id,page,number,review_status,core,seq)
    values ('math', uid, r->>'st', 'paper', 'p.' || (r->>'p') || ' ' || (r->>'n') || case when r ? 'rep' then '' else '번' end,
            r->'d', 'textbook', mat, (r->>'p')::int, r->>'n', '{status}', true, (r->>'seq')::int)
    returning id into qid;
  else
    update questions set data = coalesce(data, '{{}}'::jsonb) || (r->'d'), core = true, seq = (r->>'seq')::int, review_status = '{status}' where id = qid;
  end if;
  insert into question_keys (question_id, answer, auto_gradable) values (qid, r->'a', false)
  on conflict (question_id) do update set answer = excluded.answer;
end loop;
end $$;
-- 지향 승인 뒤: update questions set review_status='approved' where unit_id in (select id from units where code in ({codes})) and data ? 'mrole' and review_status='draft';""")
