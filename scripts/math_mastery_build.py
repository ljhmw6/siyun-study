# 자른 그림(/tmp/cr/out 문제, /tmp/w/out 개념·대표, /tmp/w/ans 정답) → public/tb/<무작위>.webp + 이름표 json
# 쓰는 법: python3 scripts/math_mastery_build.py content/math_mastery_41b.py content/tb_images_41b.json
import json, sys, os, secrets, importlib.util
from PIL import Image
spec = importlib.util.spec_from_file_location("mm", sys.argv[1]); mm = importlib.util.module_from_spec(spec); spec.loader.exec_module(mm)
out = sys.argv[2]; B = mm.BOOK
names = json.load(open(out)) if os.path.exists(out) else {}
def put(key, src):
    if key in names: return
    if not os.path.exists(src): raise SystemExit(f"없음: {src}")
    n = secrets.token_hex(12)
    Image.open(src).convert("RGB").save(f"public/tb/{n}.webp", "WEBP", quality=82, method=6)
    names[key] = f"/tb/{n}.webp"
for code, u in mm.UNITS.items():
    un = code.split("-")[-1]
    for pg, num, *_ in u["mm"]:
        put(f"{B}_{pg}_{num}", f"/tmp/cr/out/{B}_{pg}_{num}.png")
        if (code, num) in getattr(mm, "NOKEY", set()): continue
        kn = getattr(mm, "KEYMAP", {}).get(code, {}).get(num, num)  # 정답지 판이 달라 번호가 다른 경우
        put(f"a{B}_mm{un}_{num}", f"/tmp/w/ans/a{B}_mm{un}_{kn}.png")
    for pg, n, *_ in u["rep"]:
        put(f"r{B}_{pg}", f"/tmp/w/out/r{B}_{pg}.png")
        put(f"c{B}_{pg}", f"/tmp/w/out/c{B}_{pg}.png")
        put(f"a{B}_r{pg}", f"/tmp/w/ans/a{B}_r{pg}.png")
json.dump(names, open(out, "w"), ensure_ascii=False, indent=0)
print(len(names), "개")
