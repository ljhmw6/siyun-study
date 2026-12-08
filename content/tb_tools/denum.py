"""교재 문제 그림에서 왼쪽의 교재 문제 번호(색 숫자, 서술형 표시, 옆 세로줄)를 지운다."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

def find_number(a):
    """a: HxWx3 int array. 번호 영역 (x0,y0,x1,y1) 또는 None"""
    H, W, _ = a.shape
    mx, mn = a.max(2), a.min(2)
    colored = ((mx - mn) > 60) & (mn < 170)
    colored[:, 180:] = False
    lab, n = ndimage.label(colored, structure=np.ones((3, 3)))
    boxes = ndimage.find_objects(lab)
    tall = [b for b in boxes if b[0].stop - b[0].start >= 26 and b[1].stop - b[1].start < 70]
    if not tall:
        return None
    y0 = min(b[0].start for b in tall); y1 = max(b[0].stop for b in tall)
    x1 = max(b[1].stop for b in tall)
    for b in boxes:  # 1-2의 '-' 같은 작은 조각
        if b[0].start < y1 + 4 and b[0].stop > y0 - 4 and b[1].start < x1 + 15:
            x1 = max(x1, b[1].stop)
    # '1-2'의 뒤 숫자처럼 검은색 부분: 같은 줄에서 간격 20px 미만으로 이어지는 잉크까지 포함
    ink = mn < 200
    band = ink[max(0, y0 - 2):y1 + 2].any(0)
    x = x1; gap = 0
    while x < min(W, 260):
        if band[x]: x1 = x + 1; gap = 0
        else:
            gap += 1
            if gap >= 20: break
        x += 1
    return 0, y0, x1, y1, lab, boxes

def denum(im, extra=()):
    a = np.array(im.convert('RGB')).astype(int)
    H, W, _ = a.shape
    for (ex0, ey0, ex1, ey1) in extra:  # 따로 지울 곳 (예: '[10~11]' 같은 묶음 번호)
        a[ey0:ey1, ex0:ex1] = 255
    box = find_number(a)
    if box is None:
        return None
    _, y0, x1, y1, lab, boxes = box
    a[max(0, y0 - 6):min(H, y1 + 6), 0:x1 + 6] = 255
    # 번호 칸 안의 다른 색 조각(다음 문제 번호 끝자락 등) 지우기
    for i, b in enumerate(boxes):
        if b[1].stop <= x1 + 6 and b[0].start > y1:
            a[max(0, b[0].start - 3):b[0].stop + 3, max(0, b[1].start - 3):b[1].stop + 3] = 255
    ink = a.min(2) < 200
    # 번호 옆 긴 세로줄 지우기 (상자 테두리는 위아래가 가로줄과 이어져 있어 남김)
    for x in range(0, min(W, x1 + 70)):
        col = ink[:, x]
        y = 0
        while y < H:
            if col[y]:
                s = y
                while y < H and col[y]: y += 1
                if y - s >= 35:
                    def horiz(yy):
                        yy = min(max(yy, 0), H - 1)
                        return ink[max(0, yy - 3):yy + 4, x + 3:x + 25].any(0).all() if x + 25 < W else False
                    if not (horiz(s) or horiz(y - 1)):
                        a[s:y, max(0, x - 1):x + 2] = 255
            y += 1
    ink = a.min(2) < 200
    cols = np.where(ink.any(0))[0]; rows = np.where(ink.any(1))[0]
    l = max(0, cols[0] - 10); r = min(W, cols[-1] + 11)
    t = max(0, rows[0] - 8); b = min(H, rows[-1] + 9)
    return Image.fromarray(a[t:b, l:r].astype('uint8'))

if __name__ == '__main__':
    for f in sys.argv[1:]:
        out = denum(Image.open(f))
        print(f, None if out is None else out.size)
