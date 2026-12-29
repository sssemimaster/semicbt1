"""제련소 등 단계 그림에 쓰는 부품"""
from kit import *
import bld, bld2
from bld2 import bulbs, shrub, rdoor, rwin, flag, gable, glassbox, CU, rim
from bld import cyl, yellow
def stem(s,cx,y0,y1,hw,seed=5):
    m=s.rect(int(cx-hw),y0,int(hw*2),y1-y0-4)|(s.ell(cx-.5,y1-5,hw+3,6)&(s.Y<=y1))
    u=(s.X-cx+hw)/(2*hw); s.put(m,'cream',np.interp(u,[0,.15,.4,.75,1],[3.4,5.2,5.4,4,2.4])+(noise(s.w,s.h,6,seed)-.5)*1.0); s.edge(m); return m
def cap(s,cx,y,rx,ry,ramp,seed=4,spot=1.0):
    m=(s.ell(cx-.5,y,rx,ry)&(s.Y<=y))|(s.ell(cx-.5,y,rx,max(5,ry*.15))&(s.Y>=y)); k=(s.X-cx)/rx
    t=np.interp(k,[-1,-.62,-.25,.4,1],[2.6,4.6,5.2,3.4,1.6])-(s.Y-(y-ry))/ry*1.0+(h2(s.X//3,s.Y//2,seed)-.5)*.6; s.put(m,ramp,np.clip(t,.8,5.6)); s.edge(m)
    gl=s.ell(cx-.5,y+2,rx*.88,max(4,ry*.11))&(s.Y>=y+1); s.put(gl,'cream',np.where(((np.arctan2((s.Y-(y-12)),(s.X-cx))*22)%1)<.3,2,3.8)-k)
    for dx,dy,r in ((-.66,.28,.14),(-.38,.68,.16),(.42,.68,.14),(.68,.28,.11),(.04,.88,.09),(-.86,.08,.06),(.22,.4,.08)):
        rr=r*rx*spot; q=s.ell(cx+dx*rx,y-dy*ry,rr,rr*.82)&m; s.put(q,'cream',5.6-(s.X-cx-dx*rx)/rr*.9-(s.Y-y+dy*ry)/rr*.9); s.put(dil(q)&~q&m,ramp,1.2)
    return m
def shroom_tower(s,cx,y,h,rx,ramp,seed):
    stem(s,cx,y-h,y,int(rx*.52),seed)
    for k in range(max(1,h//32)): rwin(s,cx,y-h+18+k*28,6)
    cap(s,cx,y-h+2,rx,int(rx*.9),ramp,seed)
def screen(s,cx,B):   # 작업 창(게임 연출 자리)과 문
    bld.door(s,cx-35,B-32,13,22,'wood',step=False); yellow(s,cx-12,B-33,44,20,0)
def bell(s,x,y):
    b=s.rect(x-1,y+20,20,8); s.put(b,'stone',np.where(s.Y==y+20,5,3.2-(s.X-x)/18)); s.edge(b)
    d=(s.ell(x+8.5,y+9,9,9)|s.rect(x,y+9,18,12)); u=(s.X-x)/18; s.put(d,'glass',np.interp(u,[0,.15,.35,.6,1],[2,4,5,2.6,1.4])); s.edge(d)
    i=d&s.rect(x+3,y+5,12,16); s.put(i,'fire',2.2+2.6*np.exp(-((u-.5)*3)**2),glow=True)
    for k in (5,9,12): s.put(s.rect(x+k,y+7,2,14),'fire',5.6,glow=True)
def rock(s,x,y,r):
    q=s.ell(x,y-r*.6,r,r*.7)&(s.Y<=y); s.put(q,'quartz',3.8-(s.X-x)/r*1.6-(s.Y-y)/r); s.edge(q)
def hill(s,cx,y,rx,ry,ramp='spring',seed=3,fl=True):
    m=((s.X-cx+.5)/rx)**2+((s.Y-y)/ry)**2<=1+.03*np.sin(s.X/4.0); m&=(s.Y<=y); k=(s.X-cx)/rx
    t=2.9-k*1.2-(s.Y-(y-ry*.8))/ry*1.0+(noise(s.w,s.h,8,seed)-.5)*1.6+(h2(s.X,s.Y,5)-.5)*.8; s.put(m,ramp,np.clip(t,.3,5)); s.edge(m,(44,70,60))
    g=random.Random(seed)
    if fl:
        for _ in range(int(rx*.6)):
            a,b=g.randrange(int(cx-rx*.8),int(cx+rx*.8)),g.randrange(int(y-ry*.9),y-4)
            if m[min(s.h-1,b+3),a] and m[max(0,b-3),a]: c=g.choice(['pink','gold','cream','red']); s.px(a,b,R[c][5]); s.px(a+1,b,R[c][4]); s.px(a,b-1,R[c][5])
def port(s,cx,B,r,stone=True,fr='copper'):
    d=np.hypot((s.X-cx+.5),(s.Y-(B-33))); q=(d<=r)&(s.Y<=B); s.put(q,'plank',np.where(((s.X-cx)%7)==0,2.4,4.2)-(s.X-cx)/60); s.edge(q)
    if stone:
        ring=(d<=r+1)&(d>r-5)&(s.Y<=B); th=np.arctan2(s.Y-(B-33),s.X-cx+.5); s.put(ring,'stone',4.8-(s.X-cx)/r-np.where(((th*r/8)%1)<.14,2,0)); s.edge((d<=r+1)&(s.Y<=B))
    glassbox(s,cx-23,B-49,46,34,fr,4)
def coil(s,x,y,n,ramp=CU):
    for i in range(n): q=s.ell(x,y-i*6,19-i*3,4.4); s.put(q,ramp,4.8-(s.X-x)/19*1.6-(s.Y-y+i*6)*.3); s.edge(q)
    yt=y-n*6-4; q=s.ell(x,yt,4.4,4.8); s.put(q,'violet',5-(s.X-x)*.3-(s.Y-yt)*.3,glow=True); s.edge(q)
def mshr(s,x,B,h,c):
    q=s.rect(x-2,B-h,4,h); s.put(q,'cream',np.where(s.X<x,5,3)); s.edge(q); q=s.ell(x-.5,B-h,h*.6,h*.46)&(s.Y<=B-h+1); s.put(q,c,4.8-(s.X-x)*.3); s.edge(q)
def cabin(s,cx,y,w,h,roofc,seed=2,win=2):
    m=s.rect(cx-w//2,y-h,w,h); s.put(m,'cream',4.8-(s.X-cx+w//2)/w*1.6); s.edge(m)
    for a in (cx-w//2,cx+w//2-3): s.put(s.rect(a,y-h,3,h),'wood',3.6)
    if win==1: rwin(s,cx,y-h//2,6)
    else:
        for a in (-w//4,w//4): rwin(s,cx+a,y-h//2,6)
    gable(s,cx,y-h-int(w*.5),y-h+2,w//2+7,roofc,th=8,seed=seed)
