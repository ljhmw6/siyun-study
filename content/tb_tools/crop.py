import sys, json
sys.path.insert(0,'/tmp/cr')
from detect import render, marks
from PIL import Image
from denum import denum  # 교재 문제 번호 지우기 (12/8 지향 요청)
def white(p): return min(p)>228
def rowstats(im,y,x0,x1,px):
    nw=0; shade=0
    for x in range(x0,x1,2):
        p=px[x,y]
        if not white(p):
            nw+=1
            if min(p)>190: shade+=1
    return nw, shade
def crop(book,pg,mi,kind,out,hint=False):
    im=render(book,pg); ms=marks(im); W,H=im.size; px=im.load()
    a,b=ms[mi]
    x0,x1=(int(W*0.2) if kind=='d' else int(W*0.06)),int(W*0.95)
    n=(x1-x0)//2
    end = ms[mi+1][0]-8 if mi+1<len(ms) else int(H*0.935)
    top=a+30 if kind=='d' else a-12
    last_ink=a; y=a+5; gap=0
    while y<end:
        nw,sh=rowstats(im,y,x0,x1,px)
        if kind!='d' and y>b+20 and sh>n*0.45: break   # shaded concept box
        if nw>0: last_ink=y; gap=0
        else: gap+=1
        if kind=='d' and y>a+120 and gap>=45: break
        y+=1
    c=im.crop((x0,top,x1,last_ink+10)).copy()
    if hint:
        cp=c.load()
        hx1=int(W*0.30)-x0
        sx=range(int(W*0.03)-x0 if int(W*0.03)>x0 else 0,int(W*0.2)-x0)
        hy=next((yy for yy in range(b-top,c.size[1]) if sum(1 for xx in sx if not white(cp[xx,yy]))>40),c.size[1])
        for yy in range(hy-4,c.size[1]):
            for xx in range(0,hx1): cp[xx,yy]=(255,255,255)
    cp=c.load(); cw,ch=c.size
    # remove long vertical lines
    for x in range(min(cw,130)):
        if sum(1 for y in range(ch) if not white(cp[x,y]))>ch*0.6:
            for y in range(ch): cp[x,y]=(255,255,255)
    # cut at first long horizontal rule below the problem start
    for y in range(40,ch) if kind!='d' else []:
        if sum(1 for x in range(0,cw,2) if not white(cp[x,y]))>cw/2*0.6:
            c=c.crop((0,0,cw,y)); break
    cp=c.load(); cw,ch=c.size
    rows=[y for y in range(ch) if any(not white(cp[x,y]) for x in range(0,cw,2))]
    # drop top stray rows: start from first row within 12px of mark top
    t=min([y for y in rows if y>=6] or [0])
    c=c.crop((0,max(0,t-8),cw,min(ch,rows[-1]+12)))
    # trim columns
    cp=c.load(); cw,ch=c.size
    cols=[x for x in range(cw) if any(not white(cp[x,y]) for y in range(0,ch,2))]
    l,r=max(0,cols[0]-10),min(cw,cols[-1]+10)
    c=c.crop((l,0,r,ch))
    d=denum(c)  # 왼쪽 교재 번호·서술형 표시·세로줄 지우기 (대표문제는 번호 없어 그대로)
    if d is not None: c=d
    c.save(out+'.png')
    return c.size
if __name__=='__main__':
    spec=json.load(open(sys.argv[1]))
    for s in spec:
        sz=crop(s['book'],s['pg'],s['m'],s.get('k','n'),'/tmp/cr/out/'+s['id'],s.get('hint',False))
        print(s['id'],sz)
