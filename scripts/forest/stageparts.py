"""제련소 등 단계 그림에 쓰는 부품"""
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
def gable_win(s,cx,y):
    bld2.dormer(s,cx,y,24,18,'wood')
def column(s,x,y,w,h,ramp='steel'):
    cyl(s,x,y,w,h,ramp,3,bands=[y+h*k//5 for k in range(1,5)])
    q=s.rect(x-2,y+h//3,w+4,3); s.put(q,'gold',np.where(s.Y==y+h//3,5,2)); s.edge(q)
    q=s.rect(x+w//2-2,y-8,4,6); s.put(q,'steel',4); s.edge(q)
def bell(s,x,y):
    b=s.rect(x-1,y+20,20,8); s.put(b,'stone',np.where(s.Y==y+20,5,3.2-(s.X-x)/18)); s.edge(b)
    d=(s.ell(x+8.5,y+9,9,9)|s.rect(x,y+9,18,12)); u=(s.X-x)/18; s.put(d,'glass',np.interp(u,[0,.15,.35,.6,1],[2,4,5,2.6,1.4])); s.edge(d)
    i=d&s.rect(x+3,y+5,12,16); s.put(i,'fire',2.2+2.6*np.exp(-((u-.5)*3)**2),glow=True)
    for k in (5,9,12): s.put(s.rect(x+k,y+7,2,14),'fire',5.6,glow=True)
def wallb(s,x,y,w,h,ramp='brick',seed=2):
    m=bld.wall(s,x,y,w,h,ramp,seed); s.edge(m); return m
def cone(s,cx,y,hw,h,ramp):
    m=s.poly([(cx-hw,y),(cx,y-h),(cx+hw,y)]); u=(s.X-cx)/hw; s.put(m,ramp,np.clip(3.8-u*2.4+np.where((s.Y%5)==0,-1.2,0),.6,6)); s.edge(m)
    q=s.rect(cx-hw-1,y-1,hw*2+3,3); s.put(q,'gold',np.where(s.Y==y-1,5.6,3.4)); s.edge(q); s.flat(s.rect(cx,y-h-7,1,7),OUT); q=s.ell(cx+.5,y-h-8,2.6,2.6); s.put(q,'gold',5.4,glow=True); s.edge(q)
def crystal(s,cx,y,h,w):
    for dx,hh,ww in ((-w*.7,h*.55,w*.5),(w*.7,h*.62,w*.5),(0,h,w*.72)):
        x=cx+dx; q=s.poly([(x-ww,y),(x-ww,y-hh*.7),(x,y-hh),(x+ww,y-hh*.7),(x+ww,y)])
        s.put(q,'quartz',np.where(s.X<x-ww*.3,4.6,np.where(s.X<x+ww*.3,5.8,2.6)),glow=True); s.edge(q)
def rock(s,x,y,r):
    q=s.ell(x,y-r*.6,r,r*.7)&(s.Y<=y); s.put(q,'quartz',3.8-(s.X-x)/r*1.6-(s.Y-y)/r); s.edge(q)
def refinery(st):
    s=S(270,286); cx,B=128,268
    if st==1:
        q=s.rect(cx-40,B-36,52,36); s.put(q,'plank',np.where(((s.X-cx)%7)==0,2.4,4.2)-(s.X-cx+40)/70); s.edge(q)
        r=s.poly([(cx-48,B-30),(cx-44,B-48),(cx+20,B-40),(cx+18,B-30)]); s.put(r,'wood',np.where(((s.X-cx)%9)==0,2,4.4)-(s.Y-B+48)/16); s.edge(r)
        rdoor(s,cx-32,B-27,14,27); rwin(s,cx-1,B-18,6)
        bell(s,cx+22,B-28); s.put(s.line([(cx+12,B-30),(cx+30,B-34),(cx+30,B-28)],2),'copper',4)
        for x,r_ in ((cx-52,8),(cx-62,6),(cx+52,7),(cx+60,5)): rock(s,x,B,r_)
        tuft(s,cx-70,cx-42,B,1); tuft(s,cx+42,cx+66,B,2)
    elif st==2:
        o=bld.refinery(1); d=o.a; y0=B-126; x0=cx-58
        m=d[:,:,3]>0; h,w=m.shape
        s.a[y0:y0+h,x0:x0+w][m]=d[m]; s.g[y0:y0+h,x0:x0+w][m]=o.g[m]
    elif st==3:
        column(s,cx+52,B-156,15,156); column(s,cx+70,B-128,13,128)
        wallb(s,cx-66,B-92,112,92)
        for x in (cx-66,cx-30,cx+6,cx+42): bld.beam(s,x,B-92,4,92,'cream',3.6)
        q=s.rect(cx-68,B-50,116,4); s.put(q,'cream',np.where(s.Y==B-50,5.4,3.4)); s.edge(q)
        for x in (cx-58,cx-20,cx+17): bld.window(s,x,B-78,13,16,'fire',arch=True,sill=True)
        r=bld.roof(s,[(cx-76,B-90),(cx-58,B-132),(cx+40,B-132),(cx+56,B-90)],'blue',seed=3); s.edge(r)
        q=s.rect(cx-60,B-136,102,5); s.put(q,'blue',np.where(s.Y<B-134,5.3,3.4)); s.edge(q)
        t=s.rect(cx-26,B-160,32,56); s.put(t,'cream',5-(s.X-cx+26)/32*1.8); s.edge(t); q=s.ell(cx-10.5,B-142,10,10); s.put(q,'gold',5.4-(s.X-cx+10)*.12,glow=True); s.edge(q)
        s.flat(s.line([(cx-11,B-142),(cx-11,B-149)],1),OUT); s.flat(s.line([(cx-11,B-142),(cx-5,B-142)],1),OUT); cone(s,cx-11,B-158,23,32,'blue')
        for x in (cx-52,cx+24): bld2.dormer(s,x+6,B-112,18,14,'wood')
        rdoor(s,cx-52,B-36,20,36,'teal')
        for x in (cx-22,cx+10): bld.window(s,x,B-34,14,16,'fire',sill=True)
        bell(s,cx+50,B-28); bell(s,cx+74,B-28); s.put(s.line([(cx+44,B-84),(cx+60,B-84),(cx+60,B-72)],3),'steel',4)
        lamp(s,cx-78,B); bed(s,cx-28,cx+6,B+3,4); bed(s,cx+12,cx+42,B+3,6); bulbs(s,cx-70,B-88,cx+52,B-88,9)
    else:
        column(s,cx+78,B-176,16,176,'gold'); column(s,cx-100,B-152,14,152,'gold')
        for x,hh in ((cx-70,128),(cx+52,128)):
            t=wallb(s,x-18,B-hh,36,hh,'stone',5)
            for k in range(3): bld.window(s,x-6,B-hh+14+k*34,12,15,'fire',arch=True,sill=False)
            cone(s,x,B-hh-2,26,52,'violet')
        wallb(s,cx-52,B-100,88,100,'stone',3)
        q=s.rect(cx-56,B-104,96,7); s.put(q,'gold',np.where(s.Y==B-104,5.6,3.6)); s.edge(q)
        # 유리 돔 속 거대한 결정
        dm=s.ell(cx-8.5,B-104,46,66)&(s.Y<=B-104); s.put(dm,'glass',np.interp((s.X-cx+54)/92,[0,.2,.45,.7,1],[2.4,3.6,2.8,2.2,1.6])); s.edge(dm)
        for dx in (-30,0,30): s.put(dm&(np.abs(s.X-(cx-9)-dx*np.sqrt(np.clip(1-((B-104-s.Y)/66.0)**2,0,1)))<1.0),'gold',4.6) if dx else None
        s.put(dm&~np.roll(dm,3,0),'gold',5); crystal(s,cx-9,B-106,58,16)
        star(s,cx-9,B-178,11)
        rdoor(s,cx-20,B-46,24,46,'teal')
        for x in (cx-46,cx+14): bld.window(s,x,B-74,14,22,'fire',arch=True,sill=True); bld.window(s,x,B-36,14,17,'fire',sill=True)
        q=s.ell(cx-8.5,B-72,11,11); s.put(q,'gold',5.4-(s.X-cx)*.1,glow=True); s.edge(q); s.flat(s.line([(cx-9,B-72),(cx-9,B-80)],1),OUT); s.flat(s.line([(cx-9,B-72),(cx-2,B-72)],1),OUT)
        for x,c in ((cx-88,'red'),(cx+68,'red')): flag(s,x+2,B-140,'gold')
        bell(s,cx+84,B-28); bell(s,cx-112,B-28)
        for a in (-48,30): lamp(s,cx+a,B)
        bed(s,cx-86,cx-56,B+3,8); bed(s,cx+40,cx+68,B+3,9); bulbs(s,cx-52,B-97,cx+36,B-97,8)
        for a,b in ((cx-52,B-160),(cx+30,B-176),(cx-112,B-182),(cx+108,B-200),(cx-36,B-192)): spark(s,a,b)
    s.ax,s.ay=cx,B; return s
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
