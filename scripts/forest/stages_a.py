"""1~2장 건물의 Lv1·7·10 모습"""
from stagekit import *

def medallion(s,cx,cy,r):
    """무지갯빛 웨이퍼 간판"""
    disc_(s,cx,cy,r+3,r+3,'gold',4.6)
    for k,c in ((1,'violet'),(.76,'blue'),(.52,'teal'),(.3,'glass')):
        q=s.ell(cx,cy,r*k,r*k); s.put(q,c,4.8-(s.X-cx)/r*1.6-(s.Y-cy)/r*1.6)
    s.px(int(cx-r*.4),int(cy-r*.4),(255,255,255)); s.px(int(cx-r*.4)+1,int(cy-r*.4),(255,255,255))

def quarry(s,cx,B,st):
    def mount(rx,ry,x=cx,seed=12):
        m=s.ell(x,B,rx,ry)&(s.Y<=B); g=random.Random(seed)
        m|=s.poly([(x-rx*.8,B),(x-rx*.6,B-ry*.82),(x-rx*.2,B-ry*.96),(x+rx*.3,B-ry*1.02),(x+rx*.72,B-ry*.7),(x+rx*.9,B)])
        bld.boulders(s,m,'rock',seed,cw=20,ch=24,base=3.4,ylight=1.0,y0=int(B-ry),y1=B); s.edge(m); return m
    def gem(x,y,h,w=6):
        q=s.poly([(x-w,y),(x-w,y-h*.7),(x,y-h),(x+w,y-h*.7),(x+w,y)]); s.put(q,'quartz',np.where(s.X<x-w*.3,4.6,np.where(s.X<x+w*.3,5.8,2.8))); s.edge(q)
    def cluster(x,y,h): gem(x-8,y,h*.6,5); gem(x+9,y,h*.7,5); gem(x,y,h,7)
    def moss(x,y,rx):
        q=s.ell(x,y,rx,rx*.36); s.put(q,'leaf',4.4-(s.X-x)/rx*1.2-(s.Y-y)/4); s.edge(q,R['leaf'][0])
        for dx,c in ((-.5,'pink'),(0,'gold'),(.45,'cream')): a,b=int(x+dx*rx),int(y-rx*.2); s.px(a,b,R[c][5]); s.px(a+1,b,R[c][5]); s.px(a,b-1,R[c][5])
    if st==1:
        mount(48,62); shrub(s,int(cx-24),B-52,26,21,'leaf','pink'); cluster(cx+26,B-44,22); cluster(cx-34,B-30,18); core(s,'quarry',-30,-56,30,6)
        lamp(s,cx-50,B,22); flowerbed(s,cx+40,B,12,2); tuft(s,cx-66,cx-52,B,1); tuft(s,cx+54,cx+64,B,2)
    elif st==3:
        mount(88,104); 
        house(s,cx-4,B-92,54,30,'red',2) if False else None
        cluster(cx-56,B-72,40); cluster(cx+58,B-68,36)
        block(s,cx-30,B-128,56,34,'cream'); rows(s,cx-2,B-110,2,26); gable(s,cx-2,B-164,B-126,38,'red',seed=4)
        q=wall(s,cx+14,B-172,9,22,'grey',5); s.edge(q)
        rail(s,cx-40,cx+36,B-95)
        core(s,'quarry',-30,-56,30,6)
        line_(s,[(cx+68,B-6),(cx+68,B-134)],5,'wood',3.8); line_(s,[(cx+40,B-126),(cx+90,B-134)],4,'wood',4.4)
        s.flat(s.rect(cx+42,B-126,1,28),OUT); cluster(cx+42,B-90,12)
        bulbs(s,cx-44,B-66,cx+44,B-66,8); lamp(s,cx-76,B); flowerbed(s,cx-52,B,16); flowerbed(s,cx+48,B,16,5); shrub(s,cx-76,B-66,26,23,'leaf','gold')
    else:
        for dx,h,w in ((-46,80,13),(48,72,12),(-18,100,14),(20,106,15),(0,130,19)): gem(cx+dx,B-60,h,w)
        mount(94,96)
        for sg,c in ((-1,'violet'),(1,'violet')): twr(s,cx+sg*78,B,26,118,c,'stone',nwin=3,rh=34)
        cluster(cx-50,B-80,30); cluster(cx+52,B-78,30)
        q=s.ell(cx,B-24,44,48)&(s.Y<=B)&~s.ell(cx,B-24,36,40); s.put(q,'gold',5-(s.X-cx)/44*1.4); s.edge(q)
        core(s,'quarry',-30,-56,30,6)
        star(s,cx,B-197,9); bulbs(s,cx-66,B-92,cx+66,B-92,16)
        for sg in (-1,1): lamp(s,cx+sg*48,B); flag(s,cx+sg*78,B-176,'gold') if False else None
        flowerbed(s,cx-70,B,16); flowerbed(s,cx+70,B,16,5)
        sparks(s,[(cx-40,B-176),(cx+44,B-184),(cx-88,B-170),(cx+90,B-168),(cx-16,B-196)])

def refinery(s,cx,B,st):
    import stageparts as old
    if st==1:
        cyl(s,cx+58,B-78,13,78,'steel',3,bands=[B-58,B-38,B-20]); trim(s,cx+56,B-54,17,h=3)
        q=s.rect(cx+62,B-85,4,7); s.put(q,'steel',4); s.edge(q)
        block(s,cx-34,B-42,62,42,'cream'); 
        for x in (cx-34,cx+25): s.put(s.rect(x,B-42,3,42),'wood',3.6)
        gable(s,cx-3,B-88,B-40,40,'red',seed=3); rwin(s,cx-3,B-58,7)
        q=wall(s,cx+10,B-86,8,20,'grey',4); s.edge(q)
        lit_door(s,cx-14,B,18,32); bld.window(s,cx+7,B-28,12,13,'fire',arch=True,sill=True)
        old.bell(s,cx+34,B-32)
        flowerbed(s,cx-28,B,7,2); flowerbed(s,cx+13,B,11,5); lamp(s,cx-46,B,20)
        for x,r_ in ((cx-58,7),(cx+78,6)): old.rock(s,x,B,r_)
        tuft(s,cx-70,cx-60,B,1)
    else:
        o=old.refinery(st); m=o.a[...,3]>0; ys,xs=np.where(m); X=xs-o.ax+CX; Y=ys-o.ay+BASE; ok=(X>=0)&(X<s.w)&(Y>=0)&(Y<s.h)
        s.a[Y[ok],X[ok]]=o.a[ys[ok],xs[ok]]; s.g[Y[ok],X[ok]]=o.g[ys[ok],xs[ok]]
        old.bell(s,cx+34,B-32)

def tower(s,cx,B,st):
    def ingot(x,y,h):
        cyl(s,int(x-7),int(y-h),14,int(h),'glass',3); poly_(s,[(x-7,y-h),(x,y-h-10),(x+6,y-h)],'glass',5.4)
        q=s.ell(x-.5,y,9,3); s.put(q,'gold',4.6); s.edge(q)
    if st==1:
        core(s,'tower',-34,-160,34,4); flowerbed(s,cx-30,B,9,2); flowerbed(s,cx+28,B,9,5); lamp(s,cx-46,B,20); tuft(s,cx+38,cx+52,B,2)
    elif st==3:
        for sg in (-1,1):
            x=cx+sg*56; wallm(s,x-18,B-42,36,42,'stone',20+sg)
            gl=s.rect(x-15,B-106,30,64); s.put(gl,'glass',4.4-(s.X-x+15)/30*1.8-(s.Y-B+106)/64*.8); s.edge(gl)
            for k in range(x-15,x+16,10): s.put(s.rect(k,B-106,1,64),'steel',4.6)
            trim(s,x-19,B-108,38,h=4); dome(s,x,B-108,20,20,'copper'); ball(s,x,B-132,3.5,'gold')
            rwin(s,x,B-22,6); ingot(x,B-60,30)
        core(s,'tower',-34,-160,34,4)
        for sg in (-1,1): line_(s,[(cx+sg*26,B-104),(cx+sg*42,B-92)],3,'gold',4.6)
        trim(s,cx-34,B-42,68); bulbs(s,cx-40,B-44,cx+40,B-44,5)
        lamp(s,cx-86,B); lamp(s,cx+86,B); flowerbed(s,cx-42,B,14); flowerbed(s,cx+42,B,14,5)
    else:
        q=s.ell(cx,B-96,66,60)&~s.ell(cx,B-96,59,54)&(s.Y<=B-96); s.put(q,'gold',5-(s.X-cx)/70*1.6); s.edge(q)
        for sg in (-1,1):
            x=cx+sg*68; wallm(s,x-20,B-58,40,58,'stone',20+sg); rwin(s,x,B-20,6); rwin(s,x,B-42,6)
            gl=s.rect(x-17,B-118,34,60); s.put(gl,'glass',4.4-(s.X-x+17)/34*1.8-(s.Y-B+118)/60*.8); s.edge(gl)
            for k in range(x-17,x+18,11): s.put(s.rect(k,B-118,1,60),'gold',4.6)
            trim(s,x-21,B-120,42,h=5); dome(s,x,B-120,23,22,'violet',rib=True); star(s,x,B-148,6); ingot(x,B-74,30)
        core(s,'tower',-34,-160,34,4)
        for sg in (-1,1): line_(s,[(cx+sg*26,B-116),(cx+sg*50,B-96)],4,'gold',4.6)
        trim(s,cx-36,B-44,72); trim(s,cx-28,B-130,56,h=4); bulbs(s,cx-48,B-58,cx+48,B-58,8)
        star(s,cx,B-164,9)
        lamp(s,cx-44,B,18); lamp(s,cx+44,B,18); flowerbed(s,cx-70,B,16); flowerbed(s,cx+70,B,16,5)
        sparks(s,[(cx-34,B-164),(cx+34,B-166),(cx-94,B-148),(cx+94,B-152)])

def workshop(s,cx,B,st):
    if st==1:
        block(s,cx-32,B-40,62,40,'cream')
        for x in (cx-32,cx+27): s.put(s.rect(x,B-40,3,40),'wood',3.6)
        gable(s,cx-1,B-84,B-38,40,'teal',seed=5); medallion(s,cx-1,B-54,8)
        q=wall(s,cx+14,B-80,8,18,'grey',4); s.edge(q)
        lit_door(s,cx-12,B,18,31,'wood'); bld.window(s,cx+7,B-27,14,13,'gold',arch=True,sill=True)
        flowerbed(s,cx-27,B,6,2); flowerbed(s,cx+14,B,11,5); lamp(s,cx-45,B,20); tuft(s,cx+34,cx+48,B,2)
    elif st==3:
        twr(s,cx-62,B,28,100,'teal','plaster',nwin=3,rh=36)
        block(s,cx-50,B-84,92,84,'cream'); 
        for x in (cx-50,cx-20,cx+10,cx+39): s.put(s.rect(x,B-84,3,84),'wood',3.6)
        s.put(s.rect(cx-50,B-44,92,3),'wood',4.4)
        for x in (cx-42,cx+20): bld.window(s,x,B-72,14,17,'gold',arch=True,sill=True)
        bld.window(s,cx-42,B-32,14,17,'gold',sill=True); bld.window(s,cx+20,B-32,14,17,'gold',sill=True)
        gable(s,cx-4,B-148,B-82,62,'teal',th=10,seed=6); medallion(s,cx-4,B-106,14)
        lit_door(s,cx-4,B,22,38,'wood'); q=wall(s,cx+28,B-142,10,26,'grey',4); s.edge(q)
        flowerbed(s,cx-33,B,14); flowerbed(s,cx+27,B,14,5); lamp(s,cx-84,B); bulbs(s,cx-48,B-46,cx+40,B-46,6)
    else:
        for x,h in ((cx-64,128),(cx+56,112)): twr(s,x,B,28,h,'teal','stone',nwin=3 if h>120 else 2,rh=40)
        block(s,cx-64,B-92,106,92,'cream')
        for x in (cx-64,cx-36,cx+13,cx+39): s.put(s.rect(x,B-92,3,92),'gold',4.2)
        trim(s,cx-66,B-48,110)
        for x in (cx-58,cx+20): bld.window(s,x,B-80,16,22,'gold',arch=True,sill=True); bld.window(s,x,B-36,16,20,'gold',sill=True)
        gable(s,cx-11,B-184,B-90,70,'blue',th=11,seed=6); medallion(s,cx-11,B-126,22)
        lit_door(s,cx-11,B,26,44,'wood'); star(s,cx-11,B-196,11)
        for x in (cx-78,cx+56): flag(s,x+2,B-(182 if x<cx else 166),'gold') if False else None
        flowerbed(s,cx-46,B,15); flowerbed(s,cx+25,B,15,5); lamp(s,cx-98,B); bulbs(s,cx-62,B-94,cx+40,B-94,9)
        sparks(s,[(cx-48,B-176),(cx+26,B-180),(cx-100,B-182),(cx+76,B-166),(cx-11,B-212)])

def warehouse(s,cx,B,st):
    def barndoor(x,y,w,h):
        q=s.rect(x,y-h,w,h); s.put(q,'wood',np.where((s.X-x)%5==0,2,4.0)); s.edge(q)
        for a,b in (((x,y-h),(x+w//2,y)),((x+w//2,y-h),(x,y)),((x+w//2,y-h),(x+w,y)),((x+w,y-h),(x+w//2,y))): s.put(s.line([a,b],2),'cream',4.8)
        s.put(s.rect(x+w//2,y-h,1,h),'wood',1)
    def crates(x,y,n):
        for i,(a,b) in enumerate(((0,0),(13,0),(6,-12))[:n]):
            q=s.rect(x+a,y-12+b,12,12); s.put(q,'wood',np.where(s.Y==y-12+b,5,3.4)); s.edge(q); s.flat(s.line([(x+a,y-12+b),(x+a+11,y-1+b)],1),OUT)
    def barn(x,y,hw,wh_,roofc,seed):
        q=s.rect(x-hw,y-wh_,hw*2,wh_); s.put(q,'plank',np.where(((s.X-x)%7)==0,2.4,4.4)-(s.X-x)/hw*.8); s.edge(q)
        r=bld.roof(s,[(x-hw-8,y-wh_+3),(x-hw*.6,y-wh_-hw*.7),(x+hw*.6,y-wh_-hw*.7),(x+hw+8,y-wh_+3)],roofc,seed=seed); s.edge(r)
        trim(s,x-int(hw*.62),y-wh_-int(hw*.7)-3,int(hw*1.24),roofc,4); trim(s,x-hw-9,y-wh_+1,hw*2+19,'wood',3)
    def silo(x,y,w,h,roofc):
        cyl(s,x-w//2,y-h,w,h,'cream',3,bands=[y-h*k//4 for k in (1,2,3)]); dome(s,x,y-h,w//2+3,w//2+2,roofc); ball(s,x,y-h-w//2-4,3,'gold')
    if st==1:
        barn(cx,B,32,36,'violet',8); barndoor(cx-13,B,26,27); rwin(s,cx,B-49,6); flowerbed(s,cx-23,B,8,2); flowerbed(s,cx+23,B,8,5); crates(cx+34,B,1); lamp(s,cx-44,B,18)
    elif st==3:
        silo(cx+56,B,28,78,'violet'); barn(cx-8,B,46,52,'violet',8); barndoor(cx-28,B,40,38)
        for x in (cx-48,cx+20): bld.window(s,x,B-34,12,12,'gold',sill=True)
        rows(s,cx-8,B-68,3,18,5); crates(cx-72,B,3); lamp(s,cx+78,B,20); flowerbed(s,cx+26,B,12)
    else:
        silo(cx+66,B,28,86,'blue'); silo(cx-78,B,28,86,'blue'); barn(cx-4,B,54,58,'violet',8); barndoor(cx-27,B,46,42)
        for x in (cx-52,cx+32): bld.window(s,x,B-42,13,17,'gold',arch=True,sill=True)
        q=s.ell(cx-4,B-76,12,12); s.put(q,'gold',5.4-(s.X-cx)*.1,glow=True); s.edge(q); s.flat(s.line([(cx-4,B-76),(cx-4,B-84)],1),OUT); s.flat(s.line([(cx-4,B-76),(cx+2,B-76)],1),OUT)
        cone(s,cx-4,B-94,18,16,'violet'); trim(s,cx-58,B-50,108); bulbs(s,cx-58,B-52,cx+50,B-52,7)
        crates(cx+84,B,2); flag(s,cx-77,B-122,'gold'); flag(s,cx+67,B-122,'gold'); flowerbed(s,cx+38,B,13); flowerbed(s,cx-48,B,13,5)
        sparks(s,[(cx-40,B-128),(cx+34,B-124),(cx-104,B-108),(cx+96,B-112)])

def wash(s,cx,B,st):
    def tank(x,y,w,h,ramp='steel'):
        cyl(s,int(x-w//2),int(y-h),w,h,ramp,4,bands=[y-h//2])
        dome(s,x,y-h,w//2+1,7,ramp)
        d=y-h//2; poly_(s,[(x,d-8),(x+5,d),(x+4,d+4),(x,d+6),(x-4,d+4),(x-5,d)],'blue',4.8-(s.X-x+5)*.2)
    def base_house(x,hw,h,roofc='blue'):
        block(s,x-hw,B-h,hw*2,h,'cream')
        for a in (x-hw,x+hw-3): s.put(s.rect(a,B-h,3,h),'blue',3.6)
    if st==1:
        base_house(cx-30,28,40); tank(cx+2,B-52,18,30) if False else None
        tank(cx-60,B,20,56)
        gable(s,cx-30,B-84,B-38,36,'blue',seed=7); rwin(s,cx-30,B-54,7)
        lit_door(s,cx-36,B,18,31,'blue'); bld.window(s,cx-19,B-27,11,13,'gold',sill=True)
        core(s,'wash',8,-58,88,4); flowerbed(s,cx-52,B,7,2); lamp(s,cx-78,B,20)
    elif st==3:
        tank(cx-76,B,26,108); tank(cx+40,B-52,24,54); tank(cx+68,B-52,24,40)
        line_(s,[(cx-64,B-92),(cx-44,B-92),(cx-44,B-112)],4,'steel',4)
        base_house(cx-30,40,84); 
        for x in (cx-58,cx-16): bld.window(s,x,B-72,14,17,'gold',arch=True,sill=True)
        lit_door(s,cx-44,B,20,36,'blue'); bld.window(s,cx-20,B-32,14,17,'gold',sill=True)
        gable(s,cx-30,B-146,B-82,52,'blue',th=9,seed=7); rwin(s,cx-30,B-106,11)
        q=s.rect(cx+4,B-58,84,6); s.put(q,'blue',np.where(s.Y<B-56,5.4,3.4)); s.edge(q)
        core(s,'wash',8,-52,88,4); flowerbed(s,cx-62,B,9); lamp(s,cx+96,B); bulbs(s,cx+8,B-60,cx+86,B-60,6)
    else:
        for i,c in enumerate(('red','amber','gold','leaf','blue','violet')):
            q=s.ell(cx+8,B-86,104-i*5,116-i*5)&~s.ell(cx+8,B-86,99-i*5,111-i*5)&(s.Y<=B-86); s.put(q,c,4.8)
        twr(s,cx-82,B,28,126,'blue','stone',nwin=3,rh=38); tank(cx+80,B-52,28,70,'glass'); tank(cx+48,B-52,24,52,'glass')
        base_house(cx-32,42,96)
        trim(s,cx-76,B-50,88)
        for x in (cx-62,cx-18): bld.window(s,x,B-86,15,26,'gold',arch=True,sill=True)
        lit_door(s,cx-46,B,22,40,'blue'); bld.window(s,cx-20,B-36,15,20,'gold',sill=True)
        dome(s,cx-32,B-96,48,56,'blue',rib=True)
        poly_(s,[(cx-32,B-196),(cx-18,B-172),(cx-20,B-160),(cx-32,B-154),(cx-44,B-160),(cx-46,B-172)],'glass',5.2-(s.X-cx+46)/28*2.4)
        s.px(cx-37,B-172,(255,255,255)); s.px(cx-37,B-171,(255,255,255)); s.px(cx-36,B-175,(255,255,255))
        rwin(s,cx-32,B-116,10)
        q=s.rect(cx+4,B-58,86,7); s.put(q,'gold',np.where(s.Y<B-56,5.6,3.6)); s.edge(q)
        core(s,'wash',8,-51,88,4); star(s,cx+64,B-140,8); flag(s,cx-81,B-182,'gold') if False else None
        flowerbed(s,cx-66,B,9); lamp(s,cx+96,B); bulbs(s,cx-70,B-98,cx+6,B-98,8)
        sparks(s,[(cx-64,B-176),(cx+4,B-182),(cx+44,B-160),(cx+92,B-150),(cx-100,B-190)])

def furnace(s,cx,B,st):
    def side(x,y,hw,h,roofc,seed):
        block(s,x-hw,y-h,hw*2,h,'cream'); gable(s,x,y-h-int(hw*1.25),y-h+2,hw+8,roofc,seed=seed)
    def kiln(hw,h): wallm(s,cx-hw,B-h,hw*2,h,'brick',31)
    if st==1:
        kiln(30,104); q=wall(s,cx+10,B-146,9,24,'grey',4); s.edge(q)
        cone(s,cx,B-104,38,34,'amber',tip=True)
        core(s,'furnace',-19,-96,19,4)
        for x in (cx-30,cx+23): s.put(s.rect(x,B-104,7,104),'cream',4.2)
        cyl(s,cx+36,B-30,14,30,'copper',4,bands=(B-20,)); line_(s,[(cx+28,B-44),(cx+43,B-44),(cx+43,B-30)],3,'steel',4)
        flowerbed(s,cx-34,B,9,2); lamp(s,cx-50,B,20); tuft(s,cx+54,cx+64,B,2)
    elif st==3:
        side(cx-58,B,24,60,'amber',3); side(cx+58,B,24,60,'amber',4)
        kiln(36,104)
        for x in (cx-22,cx+14): q=wall(s,x,B-164,10,28,'grey',x); s.edge(q)
        r=bld.roof(s,[(cx-48,B-100),(cx-22,B-142),(cx+22,B-142),(cx+48,B-100)],'amber',seed=5); s.edge(r); trim(s,cx-49,B-103,99,'wood',4)
        rwin(s,cx,B-120,10)
        core(s,'furnace',-19,-96,19,4); rwin(s,cx-28,B-84,6); rwin(s,cx+28,B-84,6)
        for sg in (-1,1): rwin(s,cx+sg*58,B-42,7); lit_door(s,cx+sg*58,B,18,28,'wood')
        bulbs(s,cx-34,B-96,cx+34,B-96,6); flowerbed(s,cx-32,B,10); flowerbed(s,cx+32,B,10,5); lamp(s,cx-92,B); lamp(s,cx+92,B)
    else:
        for sg in (-1,1): twr(s,cx+sg*72,B,30,96,'amber','brick',nwin=3,rh=32)
        kiln(42,108)
        for x in (cx-46,cx+40): q=s.rect(x,B-108,6,108); s.put(q,'gold',4.6-(s.X-x)*.3); s.edge(q)
        r=bld.roof(s,[(cx-56,B-104),(cx-24,B-144),(cx+24,B-144),(cx+56,B-104)],'red',seed=5); s.edge(r); trim(s,cx-58,B-107,117,h=5)
        cone(s,cx,B-142,26,28,'amber'); rwin(s,cx,B-124,11)
        core(s,'furnace',-19,-96,19,4)
        trim(s,cx-22,B-98,44,h=4)
        for sg in (-1,1): rwin(s,cx+sg*31,B-72,7); rwin(s,cx+sg*31,B-36,7)
        bulbs(s,cx-70,B-70,cx-40,B-84,6); bulbs(s,cx+40,B-84,cx+70,B-70,6)
        flowerbed(s,cx-34,B,11); flowerbed(s,cx+34,B,11,5); lamp(s,cx-98,B); lamp(s,cx+98,B)
        sparks(s,[(cx-46,B-170),(cx+48,B-172),(cx-96,B-150),(cx+98,B-154),(cx-30,B-178)])

def scan(s,cx,B,st):
    def scope(x,y,L,w=9,ang=-.8):
        dx,dy=math.cos(ang)*L,math.sin(ang)*L
        line_(s,[(x,y),(x+dx,y+dy)],w,'cream',4.6); line_(s,[(x+dx*.82,y+dy*.82),(x+dx,y+dy)],w+4,'gold',4.6); line_(s,[(x,y),(x+dx*.18,y+dy*.18)],w+3,'slate',3.6)
    def shaft(hw,h): wallm(s,cx-hw,B-h,hw*2,h,'stone',41)
    def moon(x,y,r):
        q=s.ell(x,y,r,r)&~s.ell(x+r*.45,y-r*.25,r*.85,r*.85); s.put(q,'gold',5.4,glow=True); s.edge(q)
    if st==1:
        shaft(27,108); trim(s,cx-30,B-112,60,'wood',5)
        scope(cx+6,B-124,32,8); dome(s,cx,B-111,28,28,'slate',rib=True)
        core(s,'scan',-21,-108,21,4)
        flowerbed(s,cx-30,B,9,2); flowerbed(s,cx+30,B,9,5); lamp(s,cx-46,B,20); star(s,cx-36,B-132,5); star(s,cx+40,B-108,4)
    elif st==3:
        for sg in (-1,1):
            x=cx+sg*56; wallm(s,x-20,B-56,40,56,'stone',50+sg); dome(s,x,B-56,23,24,'blue',rib=True); rwin(s,x,B-22,6); rwin(s,x,B-42,6)
        shaft(38,118); trim(s,cx-42,B-122,84,'gold',6)
        scope(cx+10,B-144,54,12); dome(s,cx,B-121,44,44,'slate',rib=True)
        core(s,'scan',-21,-108,21,4)
        for sg in (-1,1): rwin(s,cx+sg*30,B-86,6); rwin(s,cx+sg*30,B-52,6)
        star(s,cx-46,B-176,7); star(s,cx-70,B-112,5); star(s,cx+84,B-108,5)
        flowerbed(s,cx-34,B,10); flowerbed(s,cx+34,B,10,5); lamp(s,cx-88,B); lamp(s,cx+88,B); bulbs(s,cx-56,B-82,cx-38,B-96,4); bulbs(s,cx+38,B-96,cx+56,B-82,4)
    else:
        for sg in (-1,1):
            x=cx+sg*70; wallm(s,x-22,B-90,44,90,'stone',50+sg); trim(s,x-24,B-93,49,'gold',5); scope(x+sg*4,B-112,28,7,-1.57+sg*.7); dome(s,x,B-92,26,28,'blue',rib=True)
            for k in (22,48,72): rwin(s,x,B-k,7)
        shaft(44,128); trim(s,cx-50,B-133,100,'gold',7)
        scope(cx+14,B-158,62,14); dome(s,cx,B-132,54,54,'violet',rib=True)
        q=s.rect(cx-3,B-204,7,18); s.put(q,'gold',4.6); s.edge(q); moon(cx-2,B-218,17)
        core(s,'scan',-21,-108,21,4)
        for sg in (-1,1): 
            for k in (100,66,30): rwin(s,cx+sg*33,B-k,7)
        trim(s,cx-25,B-112,50,h=4)
        star(s,cx-52,B-206,9); star(s,cx-84,B-156,6); star(s,cx+92,B-160,6); star(s,cx+30,B-222,5)
        flowerbed(s,cx-36,B,11); flowerbed(s,cx+36,B,11,5); lamp(s,cx-102,B); lamp(s,cx+102,B); bulbs(s,cx-70,B-112,cx-46,B-124,5); bulbs(s,cx+46,B-124,cx+70,B-112,5)
        sparks(s,[(cx-30,B-228),(cx+58,B-206),(cx-104,B-172),(cx+108,B-184)])

ALL=dict(quarry=quarry,refinery=refinery,tower=tower,workshop=workshop,warehouse=warehouse,wash=wash,furnace=furnace,scan=scan)
