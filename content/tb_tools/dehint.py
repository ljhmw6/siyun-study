import sys
from PIL import Image
for p in sys.argv[1:]:
    im=Image.open(p).convert('RGB'); w,h=im.size; px=im.load()
    wh=lambda q:min(q)>228
    def run(y):
        best=cur=0
        for x in range(0,200):
            cur=cur+1 if not wh(px[x,y]) else 0; best=max(best,cur)
        return best
    y0=next((y for y in range(40,h) if run(y)>=80),None)
    print(p,y0)
    if y0:
        for y in range(y0-3,h):
            for x in range(0,int(w*0.30)): px[x,y]=(255,255,255)
    im.save(p)
