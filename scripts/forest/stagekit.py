"""단계별 겉모습에 함께 쓰는 부품"""
from kit import *
import bld, bld2
from bld2 import bulbs, shrub, rdoor, rwin, flag, gable, glassbox, CU, rim
from bld import cyl, yellow

def lamp(s,x,y,h=26):
    q=s.rect(x,y-h,2,h); s.put(q,'slate',3); s.edge(q)
    q=s.rect(x-3,y-h-8,8,8); s.put(q,'gold',5.6-(s.Y-(y-h-8))*.2,glow=True); s.edge(q); r=s.poly([(x-5,y-h-8),(x+1,y-h-13),(x+6,y-h-8)]); s.put(r,'slate',3.4); s.edge(r)
def lantern(s,x,y,ln=8,c='amber'):
    s.flat(s.rect(x,y,1,ln),OUT); q=s.ell(x+.5,y+ln+4,4,4.6); s.put(q,c,5-(s.X-x)*.35,glow=True); s.edge(q); s.flat(s.rect(x-1,y+ln-1,4,2),OUT)
def star(s,x,y,r=8):
    pts=[(x+math.sin(i*math.pi/5)*(r if i%2==0 else r*.45),y-math.cos(i*math.pi/5)*(r if i%2==0 else r*.45)) for i in range(10)]
    q=s.poly(pts); s.put(q,'gold',5.6-(s.X-x)/r-(s.Y-y)/r,glow=True); s.edge(q)
def spark(s,x,y,c=(255,246,190)):
    for k in range(-3,4): s.px(x+k,y,c,True); s.px(x,y+k,c,True)
def bed(s,x0,x1,y,seed):
    g=random.Random(seed); q=s.rect(x0,y-4,x1-x0,4); s.put(q,'wood',np.where(s.Y==y-4,4,2)); s.edge(q)
    for x in range(x0+2,x1-2,4):
        c=g.choice(['red','gold','pink','violet','cream']); h=g.randrange(2,5)
        s.flat(s.rect(x,y-4-h,1,h),R['leaf'][3]); q=s.ell(x+.5,y-5-h,2.2,2.2); s.put(q,c,4.6-(s.X-x)*.4); s.edge(q); s.px(x,y-5-h,R['gold'][6])
def tuft(s,x0,x1,y,seed):
    g=random.Random(seed)
    for x in range(x0,x1,3):
        h=g.randrange(2,5)
        for k in range(h): s.px(x,y-k,R['leaf'][3+(k>1)]); s.px(x+1,y-k//2,R['leaf'][2])
def rail(s,x0,x1,y,ramp='wood'):
    q=s.rect(x0,y,x1-x0,3); s.put(q,ramp,np.where(s.Y==y,5,3)); s.edge(q)
    for x in range(x0+2,x1-1,6): q=s.rect(x,y-8,2,8); s.put(q,ramp,4.6); 
    q=s.rect(x0,y-9,x1-x0,2); s.put(q,ramp,5.4); s.edge(q)


W,H,CX,BASE=300,300,150,286
def orig(n):
    """지금 건물 그림(Lv4 모습)과 기준점"""
    E=dict(quarry=(75,108),refinery=(68,126),tower=(60,154),workshop=(64,115),warehouse=(54,90),wash=(66,115),furnace=(74,159),scan=(62,171))
    if n in E: return (getattr(bld,n)(1),)+E[n]
    o=bld2.ALL[n](1); return o,o.ax,o.ay
def core(s,n,x0,y0,x1,y1):
    """지금 그림에서 기준점 기준 (x0,y0)-(x1,y1)만 같은 자리에 옮김. 움직이는 연출이 그대로 맞음"""
    o,ax,ay=orig(n); h,w=o.a.shape[:2]
    keep=(o.a[...,3]>0)&(o.X-ax>=x0)&(o.X-ax<x1)&(o.Y-ay>=y0)&(o.Y-ay<y1)
    ys,xs=np.where(keep); X=xs-ax+CX; Y=ys-ay+BASE
    ok=(X>=0)&(X<s.w)&(Y>=0)&(Y<s.h); s.a[Y[ok],X[ok]]=o.a[ys[ok],xs[ok]]; s.g[Y[ok],X[ok]]=o.g[ys[ok],xs[ok]]
def wallm(s,x,y,w,h,kind='plaster',seed=3):
    m=bld.wall(s,int(x),int(y),int(w),int(h),kind,seed); s.edge(m); return m
def block(s,x,y,w,h,ramp,seed=2,t=4.6,stripe=0):
    """민무늬 색 벽"""
    m=s.rect(int(x),int(y),int(w),int(h)); u=(s.X-x)/w; v=t-u*2.0+(noise(s.w,s.h,6,seed)-.5)*.8
    if stripe: v=v+np.where(((s.X-int(x))//stripe)%2==0,.7,-.2)
    s.put(m,ramp,v); s.edge(m); return m
def cone(s,cx,y,hw,h,ramp,tip=True,trim='gold'):
    m=s.poly([(cx-hw,y),(cx,y-h),(cx+hw,y)]); u=(s.X-cx)/hw; s.put(m,ramp,np.clip(3.9-u*2.4+np.where((s.Y%5)==0,-1.2,0),.6,6)); s.edge(m)
    q=s.rect(int(cx-hw-1),int(y-1),int(hw*2+3),3); s.put(q,trim,np.where(s.Y<y,5.6,3.4)); s.edge(q)
    if tip: s.flat(s.rect(int(cx),int(y-h-7),1,7),OUT); q=s.ell(cx+.5,y-h-8,2.6,2.6); s.put(q,'gold',5.4,glow=True); s.edge(q)
def dome(s,cx,y,rx,ry,ramp,rib=False,seed=3):
    m=s.ell(cx-.5,y,rx,ry)&(s.Y<=y); k=(s.X-cx)/rx
    s.put(m,ramp,np.clip(np.interp(k,[-1,-.6,-.2,.4,1],[2.6,4.4,5.2,3.4,1.6])-(s.Y-(y-ry))/ry*.8+(h2(s.X//3,s.Y//3,seed)-.5)*.5,.7,6)); s.edge(m)
    if rib:
        for f in (-.62,0,.62): s.put(m&(np.abs(s.X-cx-f*rx*np.sqrt(np.clip(1-((y-s.Y)/ry)**2,0,1)))<1),'gold',4.6)
    return m
def trim(s,x,y,w,ramp='gold',h=5):
    q=s.rect(int(x),int(y),int(w),h); s.put(q,ramp,np.where(s.Y==int(y),5.6,3.6)-(s.X-x)/w); s.edge(q)
def rows(s,cx,y,n,gap,r=6,fr='wood'):
    for i in range(n): rwin(s,int(cx+(i-(n-1)/2)*gap),int(y),r,fr)
def twr(s,cx,y,w,h,roofc,kind='stone',ramp=None,nwin=None,tip=True,rh=None):
    """뾰족 지붕 탑. y는 바닥"""
    x=cx-w//2
    if ramp: block(s,x,y-h,w,h,ramp,seed=int(cx))
    else: wallm(s,x,y-h,w,h,kind,int(cx)%90+1)
    for k in range(nwin if nwin is not None else max(1,(h-8)//30)): rwin(s,cx,y-h+15+k*28,min(6,w//4))
    cone(s,cx,y-h,w//2+7,rh or int(w*1.1),roofc,tip)
def lit_door(s,cx,y,w,h,ramp='teal'): rdoor(s,int(cx-w//2),int(y-h),w,h,ramp)
def flowerbed(s,cx,y,hw,seed=3): bed(s,int(cx-hw),int(cx+hw),int(y+3),seed)
def sparks(s,pts):
    for a,b in pts: spark(s,int(a),int(b))
def ball(s,cx,cy,r,ramp,seed=1):
    q=s.ell(cx,cy,r,r); s.put(q,ramp,4.4-(s.X-cx)/r*1.4-(s.Y-cy)/r*1.4); s.edge(q); return q
def disc_(s,cx,cy,rx,ry,ramp,t=4.4):
    q=s.ell(cx,cy,rx,ry); s.put(q,ramp,t-(s.X-cx)/rx*1.4-(s.Y-cy)/ry*.8); s.edge(q); return q
def poly_(s,pts,ramp,t): q=s.poly(pts); s.put(q,ramp,t); s.edge(q); return q
def line_(s,pts,w,ramp,t): q=s.line(pts,w); s.put(q,ramp,t); s.edge(q); return q
