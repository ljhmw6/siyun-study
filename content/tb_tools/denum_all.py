"""이미 넣은 문제 그림(public/tb)에서 교재 번호 지우기. 파일 이름은 그대로 두고 덮어씀.
한 번만 실행할 것: 번호가 지워진 그림에 다시 돌리면 수 카드 같은 색 숫자를 번호로 잘못 볼 수 있음.
실행: python3 content/tb_tools/denum_all.py  (저장소 맨 위 폴더에서)"""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from denum import denum
from PIL import Image
EXTRA = {'3-2|32|11': [(0, 0, 109, 40)]}  # '[10~11]' 묶음 번호
m = json.load(open('content/tb_images.json'))
n = 0
for k, v in m.items():
    p = 'public/tb/' + v
    out = denum(Image.open(p), EXTRA.get(k, ()))
    if out is None: continue
    out.save(p, 'WEBP', quality=88, method=6); n += 1
print(n, 'changed')
