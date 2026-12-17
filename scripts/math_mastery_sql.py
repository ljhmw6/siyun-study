# content/math_mastery_41.py + 그림 이름표(json) → Supabase에 넣을 SQL 한 덩어리 (12/21 수학 마스터 방식)
# 쓰는 법: python3 scripts/math_mastery_sql.py <그림이름표.json> > out.sql   (여러 번 돌려도 같은 결과)
import json, sys, importlib.util
spec = importlib.util.spec_from_file_location("mm", "content/math_mastery_41.py"); mm = importlib.util.module_from_spec(spec); spec.loader.exec_module(mm)
img = json.load(open(sys.argv[1]))
rows = []
for code, u in mm.UNITS.items():
    for pg, num, day, ans, essay in u["mm"]:
        r = {"c": code, "p": pg, "n": num, "st": "top", "seq": 1000 + pg * 20 + int(num), "d": {"day": day, "mrole": "master", **({"essay": True} if essay else {})}, "a": ans}
        if f"41_{pg}_{num}" in img: r["img"] = img[f"41_{pg}_{num}"]
        rows.append(r)
    for pg, n, day in u["rep"]:
        rows.append({"c": code, "p": pg, "n": f"대표{n}", "st": "advanced", "seq": 1000 + pg * 20, "rep": True,
                     "d": {"day": day, "mrole": "rep", "image": img[f"r41_{pg}"], "concept_image": img[f"c41_{pg}"]},
                     "a": mm.REP_NEW_ANSWERS.get((code, n))})
payload = json.dumps(rows, ensure_ascii=False).replace("'", "''")
print(f"""do $$
declare r jsonb; uid uuid; mat uuid; qid uuid;
begin
for r in select * from jsonb_array_elements('{payload}'::jsonb) loop
  select id into uid from units where code = r->>'c';
  select material_id into mat from questions where unit_id = uid and material_id is not null limit 1;
  if r ? 'rep' then
    select id into qid from questions where unit_id = uid and number = r->>'n' limit 1;
  else
    select id into qid from questions where unit_id = uid and page = (r->>'p')::int and number = r->>'n' limit 1;
  end if;
  if qid is null then
    insert into questions (subject,unit_id,stage,qtype,prompt,data,origin,material_id,page,number,review_status,core,seq)
    values ('math', uid, r->>'st', 'paper', 'p.' || (r->>'p') || ' ' || (r->>'n') || case when r ? 'rep' then '' else '번' end,
            (r->'d') || case when r ? 'img' then jsonb_build_object('image', r->>'img') else '{{}}'::jsonb end,
            'textbook', mat, (r->>'p')::int, r->>'n', 'approved', true, (r->>'seq')::int)
    returning id into qid;
  elsif r ? 'rep' then
    update questions set data = case when data ? 'concept_image' then data else data || jsonb_build_object('image_old', data->'image') end || (r->'d'), core = true, seq = (r->>'seq')::int where id = qid;
  else
    update questions set data = data || (r->'d'), core = true, seq = (r->>'seq')::int where id = qid;
  end if;
  if jsonb_typeof(r->'a') = 'array' then
    insert into question_keys (question_id, answer, auto_gradable) values (qid, jsonb_build_object('accept', r->'a'), false)
    on conflict (question_id) do update set answer = excluded.answer;
  end if;
end loop;
end $$;""")
