# 수학 핵심 문제 목록 → SQL. 형식: "쪽:번호,번호; 쪽:번호" (대표N은 대표문제, 단계는 번호로 자동 판단)
import re, sys
BOOK = {"4-1": "9fc933ae-e3bc-408e-96f7-572bab26e629"}
PICKS = {
"M4-1-1": ("4-1", "9:5; 10:10; 11:2; 12:2; 13:5; 14:대표1; 16:대표2; 18:대표3; 19:3-3; 20:대표4; 21:4-4; 22:대표5; 23:5-4; 24:대표6; 26:대표7; 27:7-3; 28:대표8; 29:8-4", "30:3,4; 31:6,7; 32:9,10"),
"M4-1-2": ("4-1", "35:3; 36:3; 37:6; 38:2; 39:5; 40:대표1; 41:1-3; 42:대표2; 43:2-4; 44:대표3; 45:3-3; 46:대표4; 47:4-3; 48:대표5; 49:5-4; 50:대표6; 51:6-4; 52:대표7; 53:7-3; 54:대표8; 55:8-4", "56:2,3; 57:5; 58:7; 59:10,11"),
"M4-1-3": ("4-1", "63:4; 65:5,7; 67:3,5; 68:대표1; 69:1-3; 70:대표2; 71:2-4; 72:대표3; 73:3-3; 74:대표4; 75:4-4; 77:5-3; 79:6-2; 80:대표7; 81:7-3; 82:대표8; 83:8-3; 84:대표9; 85:9-4", "86:2,4; 87:6,7; 88:9,10"),
"M4-1-4": ("4-1", "91:4; 92:2; 93:3; 94:3; 95:4; 96:대표1; 97:1-2; 98:대표2; 99:2-2; 100:대표3; 101:3-3; 102:대표4; 103:4-2; 104:대표5; 105:5-3; 106:대표6; 107:6-3; 108:대표7; 109:7-3; 110:대표8; 111:8-2", "112:2; 113:4,6; 114:7; 115:9; 116:12"),
"M4-1-5": ("4-1", "119:6; 121:6; 123:5; 124:대표1; 125:1-1; 126:대표2; 127:2-2; 128:대표3; 129:3-2; 130:대표4; 131:4-2; 132:대표5; 133:5-2; 134:대표6; 135:6-2; 136:대표7; 137:7-2", "138:1; 139:2; 140:4,5; 141:6; 142:8"),
"M4-1-6": ("4-1", "147:3,4; 149:4,5; 151:6; 153:1-2; 154:대표2; 155:2-3; 156:대표3; 157:3-2; 158:대표4; 159:4-3; 160:대표5; 161:5-3; 162:대표6; 163:6-3; 164:대표7; 165:7-2; 166:대표8; 167:8-2; 168:대표9; 169:9-2", "171:4,5; 172:6; 173:8,9; 174:11"),
}
def parse(s, stage_default):
    out = []
    for part in s.split(";"):
        p, ns = part.strip().split(":")
        for n in ns.split(","):
            n = n.strip()
            st = stage_default
            if stage_default == "x": st = "advanced" if ("대표" in n or "-" in n) else "basic"
            out.append((int(p), n, st))
    return out
rows = []
for code, (book, main, mm) in PICKS.items():
    items = parse(main, "x") + parse(mm, "top")
    for i, (p, n, st) in enumerate(items, 1):
        rows.append(f"('{code}','{BOOK[book]}',{p},'{n}','{st}',{i})")
    print(code, len(items), file=sys.stderr)
sql = """-- 4-1 핵심 문제 (Claude가 쪽마다 보고 고름)
with sel(code, mat, page, num, stage, seq) as (values
""" + ",\n".join(rows) + """
), ins as (
  insert into questions(subject, unit_id, stage, qtype, prompt, origin, material_id, page, number, review_status, core, seq)
  select 'math', u.id, s.stage, 'paper', 'p.'||s.page||' '||s.num||'번', 'textbook', s.mat::uuid, s.page, s.num, 'approved', true, s.seq
  from sel s join units u on u.code = s.code
  returning id
)
insert into question_keys(question_id, auto_gradable) select id, false from ins;
update units set page_to = 174, status = 'confirmed' where code = 'M4-1-6';
update subject_settings set config = config || '{"per_day_by_date":[{"from":"2026-12-14","n":14}]}' where subject='math';
"""
open("/home/user/siyun-study/supabase/migrations/20261205000007_math_core_4_1.sql", "w").write(sql)
