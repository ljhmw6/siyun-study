# 쪽 그림에서 왼쪽 여백의 큰 문제 번호(색 글자) 위치를 찾는다
import sys, subprocess, os
from PIL import Image, ImageDraw
D="/mnt/user-data/uploads/문제집/"
def render(book, pg, H=1600):
    out=f"/tmp/cr/r/{book}_{pg}"
    os.makedirs("/tmp/cr/r",exist_ok=True)
    if not os.path.exists(out+".png"):
        subprocess.run(["pdftoppm","-f",str(pg),"-l",str(pg),"-scale-to",str(H),"-singlefile","-png",D+book,out],check=True)
    return Image.open(out+".png").convert("RGB")
def ink(p):
    r,g,b=p
    return max(r,g,b)<120 or (max(r,g,b)-min(r,g,b)>70 and min(r,g,b)<170)
def marks(im, x0=0.06, x1=0.2):
    w,h=im.size
    xs=range(int(w*x0),int(w*x1))
    rows=[]
    px=im.load()
    for y in range(int(h*0.03),int(h*0.93)):
        rows.append(sum(1 for x in xs if ink(px[x,y])))
    # 연속 구간
    segs=[];start=None
    for i,v in enumerate(rows):
        y=i+int(h*0.03)
        if v>=3 and start is None: start=y
        if v<3 and start is not None:
            segs.append((start,y)); start=None
    return [(a,b) for a,b in segs if b-a>h*0.018]
if __name__=="__main__":
    book,pg=sys.argv[1],int(sys.argv[2])
    im=render(book,pg); ms=marks(im)
    print(im.size, ms)
    d=ImageDraw.Draw(im)
    for a,b in ms: d.rectangle((0,a,im.size[0]-1,b),outline=(255,0,0),width=3)
    im.resize((im.size[0]//3,im.size[1]//3)).save(f"/tmp/cr/v_{pg}.png")

def label(im, a, b, x0=0.03, x1=0.2):
    w,h=im.size
    c=im.crop((int(w*x0),a-4,int(w*x1),b+4)).convert("L")
    c=c.resize((c.size[0]*2,c.size[1]*2)).point(lambda v:0 if v<200 else 255)
    p="/tmp/cr/lab.png"; c.save(p)
    t=subprocess.run(["tesseract",p,"-","--psm","7","-c","tessedit_char_whitelist=0123456789-"],capture_output=True,text=True).stdout.strip()
    return t
