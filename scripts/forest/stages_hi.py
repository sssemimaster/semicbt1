"""Lv7·10 건물 모습.

Lv4 그림을 그 자리에 그대로 두고 지붕·외벽 색을 바꾼 뒤, 증축 부분은 본체 뒤(back)나 지붕 위(top)에만 그림.
창 속 연출 자리와 기둥이 가려지지 않고, 크기도 Lv4에서 조금만 커짐.
"""
from stagekit import *
from stages_a import medallion
from stages_b import aframe, vial, ice, layer, candle, berry
from stages_c import yarn, basket, scoop, gift

R['lav']=[(96,76,132),(132,110,172),(168,146,204),(198,180,226),(220,206,240),(238,230,250),(255,255,255)]

def recolor(o,mp):
    """색 계열을 통째로 바꿈 (바꾸기 전 색을 기준으로 골라 겹쳐 바뀌지 않음)"""
    a=o.a.copy(); g=o.g.copy()
    for src,dst in mp.items():
        S_,D=R[src],R[dst]
        for i,col in enumerate(S_):
            m=(o.a[...,3]>0)&np.all(o.a[...,:3]==col,axis=-1)
            c=D[round(i*(len(D)-1)/(len(S_)-1))]; a[m,:3]=c; g[m&(o.g[...,3]>0),:3]=c
    return a,g

def body(s,n,cx,B,mp):
    """Lv4 그림을 색만 바꿔 같은 자리에 얹음"""
    o,ax,ay=orig(n); a,g=recolor(o,mp); ys,xs=np.where(a[...,3]>0); X=xs-ax+cx; Y=ys-ay+B
    s.a[Y,X]=a[ys,xs]; s.g[Y,X]=g[ys,xs]

def turret(s,x,B,w,h,roof,kind='plaster',ramp=None,rh=24):
    twr(s,x,B,w,h,roof,kind,ramp,nwin=max(1,(h-30)//30),rh=rh)
def disc(s,x,y,r,ramp='gold'):
    q=s.ell(x,y,r,r); s.put(q,ramp,5.4-(s.X-x)*.12-(s.Y-y)*.08,glow=True); s.edge(q)
def clock(s,x,y,r=9):
    disc(s,x,y,r+2); disc(s,x,y,r,'cream')
    s.flat(s.line([(x,y),(x,y-r+2)],1),OUT); s.flat(s.line([(x,y),(x+r-4,y)],1),OUT)
def arch(s,cx,y,rx,ry,c='gold',w=6):
    q=s.ell(cx,y,rx,ry)&~s.ell(cx,y,rx-w,ry-w)&(s.Y<=y); s.put(q,c,5-(s.X-cx)/rx*1.5); s.edge(q)

# ---------- 1·2장 ----------
def quarry(s,cx,B,hi):
    def gem(x,y,h,w,c):
        q=s.poly([(x-w,y),(x-w,y-h*.7),(x,y-h),(x+w,y-h*.7),(x+w,y)]); s.put(q,c,np.where(s.X<x-w*.3,4.4,np.where(s.X<x+w*.3,5.6,2.6))); s.edge(q)
    c='violet' if hi else 'glass'
    for dx,h,w in (((-30,42,10),(24,40,10),(-3,62,13)) if hi else ((-27,30,8),(24,28,8))): gem(cx+dx,B-72,h,w,c)
    for sg in (-1,1): turret(s,cx+sg*66,B,24 if hi else 22,108 if hi else 90,'violet' if hi else 'red','stone' if hi else 'plaster',rh=28 if hi else 22)
    body(s,'quarry',cx,B,{'quartz':c,'wood':'gold'} if hi else {'quartz':c})
    if hi: star(s,cx-3,B-140,9); bulbs(s,cx-56,B-84,cx-14,B-92,5); bulbs(s,cx+10,B-92,cx+56,B-84,5)
    else: flag(s,cx,B-107,'red')

def refinery(s,cx,B,hi):
    if hi:
        for dx,h in ((-46,104),(30,96)): turret(s,cx+dx,B,22,h,'violet',ramp='cream',rh=24)
        wallm(s,cx-30,B-106,40,40,'stone',9); dome(s,cx-10,B-106,22,20,'glass');
        for k in (-8,8): s.put(s.line([(cx-10+k,B-106),(cx-10+k*.4,B-125)],2),'gold',4.8)
    else:
        turret(s,cx-10,B,28,116,'blue','brick',rh=26)
    body(s,'refinery',cx,B,{'red':'violet','wood':'gold','steel':'gold'} if hi else {'red':'blue'})
    if hi: star(s,cx-10,B-134,8); bulbs(s,cx-44,B-48,cx+16,B-48,4)
    else: clock(s,cx-10,B-98,6)

def tower(s,cx,B,hi):
    def silo(x,h):
        q=s.rect(x-10,B-h,20,h); s.put(q,'glass',4.4-(s.X-x+10)/20*2.0); s.edge(q)
        for k in (10,-1): s.put(s.rect(x+k-5,B-h,1,h),'steel',4.8)
        wallm(s,x-12,B-30,24,30,'stone' if not hi else 'plaster',7); rwin(s,x,B-16,5)
        trim(s,x-12,B-h-2,24,h=4); dome(s,x,B-h-2,13,14,'violet' if hi else 'copper'); ball(s,x,B-h-19,3,'gold')
    if hi: arch(s,cx,B-100,52,52)
    for sg in (-1,1): silo(cx+sg*38,112 if hi else 86)
    body(s,'tower',cx,B,{'stone':'cream'} if hi else {'stone':'brick'})
    if hi: star(s,cx,B-166,9); bulbs(s,cx-30,B-42,cx+30,B-42,5)
    else: flag(s,cx+38,B-118,'red')

def workshop(s,cx,B,hi):
    roof='violet' if hi else 'blue'
    turret(s,cx-44,B,24,112 if hi else 94,roof,rh=28)
    if hi: turret(s,cx+30,B,20,108,roof,rh=24)
    body(s,'workshop',cx,B,{'teal':roof,'wood':'gold'} if hi else {'teal':roof})
    if hi: medallion(s,cx,B-92,9); star(s,cx,B-112,8)
    else: medallion(s,cx,B-90,6)

def warehouse(s,cx,B,hi):
    roof='red' if hi else 'blue'
    for sg in ((-1,1) if hi else (1,)):
        x=cx+sg*50; cyl(s,x-11,B-(82 if hi else 70),22,82 if hi else 70,'cream',3,bands=[B-54,B-36,B-18]); dome(s,x,B-(82 if hi else 70),14,13,roof); ball(s,x,B-(82 if hi else 70)-16,2.6,'gold')
    body(s,'warehouse',cx,B,{'violet':roof,'wood':'gold'} if hi else {'violet':roof})
    if hi: clock(s,cx,B-78,8); flag(s,cx,B-101,'gold')
    else: flag(s,cx,B-86,'red')

# ---------- 3장 ----------
def wash(s,cx,B,hi):
    roof='violet' if hi else 'teal'
    if hi:
        for i,c in enumerate(('red','gold','leaf','blue')):
            q=s.ell(cx+12,B-70,68-i*4,66-i*4)&~s.ell(cx+12,B-70,64-i*4,62-i*4)&(s.Y<=B-70); s.put(q,c,4.8)
    turret(s,cx-58,B,22,110 if hi else 90,roof,'stone' if hi else 'plaster',rh=28)
    body(s,'wash',cx,B,{'blue':roof,'wood':'gold'} if hi else {'blue':roof})
    if hi: star(s,cx-24,B-102,8); bulbs(s,cx+8,B-62,cx+76,B-62,4)
    else: flag(s,cx-30,B-91,'gold')

def furnace(s,cx,B,hi):
    roof='violet' if hi else 'red'
    for sg in (-1,1): turret(s,cx+sg*40,B,20,124 if hi else 108,roof,ramp='cream' if hi else None,rh=24)
    mp={'gold':roof,'amber':roof}
    if hi: mp['brick']='cream'
    body(s,'furnace',cx,B,mp)
    if hi: star(s,cx,B-166,9); bulbs(s,cx-40,B-104,cx+40,B-104,4)

# ---------- 4장 ----------
def coat(s,cx,B,hi):
    cap_='violet' if hi else 'amber'
    for sg,h,r in ((-1,88 if hi else 66,22),(1,104 if hi else 82,23)):
        stageparts.shroom_tower(s,cx+sg*56,B,h,r,'red',11+sg)
    body(s,'coat',cx,B,{'red':cap_})
    if hi:
        star(s,cx,B-112,8); bulbs(s,cx-44,B-54,cx+40,B-54,4)

def scan(s,cx,B,hi):
    roof='violet' if hi else 'blue'
    def annex(x,h,w=26):
        wallm(s,x-w//2,B-h,w,h,'stone',52); rwin(s,x,B-18,6)
        if h>60: rwin(s,x,B-46,6)
        dome(s,x,B-h,w//2+4,w//2+3,roof,rib=True)
    annex(cx+38,96 if hi else 62)
    if hi: line_(s,[(cx+42,B-112),(cx+54,B-132)],6,'cream',4.6); line_(s,[(cx+51,B-127),(cx+54,B-132)],9,'gold',4.6)
    body(s,'scan',cx,B,{'slate':roof,'wood':'gold'} if hi else {'slate':roof})
    if hi:
        q=s.ell(cx-14,B-176,11,11)&~s.ell(cx-9,B-179,9,9); s.put(q,'gold',5.4,glow=True); s.edge(q)
        star(s,cx-34,B-140,6); star(s,cx+44,B-156,5)
    else: star(s,cx-28,B-150,5)

def dev(s,cx,B,hi):
    main='violet' if hi else 'leaf'; side='teal' if hi else 'teal'
    a=cx-10
    aframe(s,a-48,B,96 if hi else 76,32 if hi else 28,side)
    aframe(s,a+52,B,108 if hi else 86,32 if hi else 28,side)
    body(s,'dev',cx,B,{'teal':main,'wood':'gold'} if hi else {'teal':main})
    if hi: star(s,a,B-128,8); vial(s,a-48,B-100,5,'pink'); vial(s,a+52,B-112,5,'pink')
    else: vial(s,a,B-126,6)

# ---------- 5장 ----------
def etch(s,cx,B,hi):
    def hut(x,y,w,roof,seed):
        stageparts.cabin(s,cx+x,B-y,w,22,roof,seed,1)
    def blossom(dx,dy,r):
        m=s.ell(cx+dx,B-dy,r,r*.78); s.put(m,'pink',3.9-(s.X-cx-dx)/r-(s.Y-B+dy)/r*1.5+(h2(s.X//2,s.Y//2,5)-.5)*1.3); s.edge(m,R['pink'][0])
    if hi:
        for dx,dy,r in ((-70,84,22),(-24,106,24),(22,104,22),(72,82,22)): blossom(dx,dy,r)
        hut(-56,98,28,'violet',4); hut(48,100,26,'gold',7)
    else: hut(-54,90,28,'red',4)
    body(s,'etch',cx,B,{'copper':'gold'} if hi else {})
    if hi:
        bulbs(s,cx-52,B-78,cx+52,B-78,-10); star(s,cx-24,B-136,7)
    else: bulbs(s,cx-50,B-74,cx+50,B-74,-8)

def ash(s,cx,B,hi):
    roof='violet' if hi else 'blue'
    turret(s,cx-46,B,22,112 if hi else 100,roof,'brick',rh=24)
    if hi: turret(s,cx-4,B,26,128,roof,'brick',rh=26)
    body(s,'ash',cx,B,{'red':roof,'wood':'gold'} if hi else {'red':roof})
    if hi: clock(s,cx-4,B-113,8); bulbs(s,cx-40,B-54,cx+36,B-54,4)
    else: flag(s,cx-14,B-114,'gold')

def imp(s,cx,B,hi):
    def legs(y,rx,c):
        for x in (cx-rx,cx+rx-6): q=s.rect(x,y-1,6,B-20-y); s.put(q,c,4.4-(s.X-x)*.3); s.edge(q)
    if hi: legs(B-62,34,'gold')
    else: legs(B-60,28,'amber')
    if hi:
        for sg in (-1,1): turret(s,cx+sg*48,B,18,112,'violet','stone',rh=24)
        arch(s,cx,B-62,34,44)
    else:
        arch(s,cx,B-60,28,30,'amber')
    body(s,'imp',cx,B,{'red':'violet','blue':'teal','wood':'gold'} if hi else {'red':'amber','blue':'teal'})
    if hi: ball(s,cx,B-112,8,'violet'); star(s,cx,B-128,8)
    else: ball(s,cx,B-94,6,'violet')

def anneal(s,cx,B,hi):
    def spire(x,w,h):
        q=s.rect(x-w//2,B-h,w,h); s.put(q,'ice',5-(s.X-x+w//2)/w*2+np.where((s.Y%9)==0,-1.3,0)); s.edge(q,(62,96,142))
        for k in range(max(1,(h-30)//28)): rwin(s,x,B-h+13+k*26,5)
        cone(s,x,B-h,w//2+6,int(w*1.1),'violet' if hi else 'blue')
    if hi:
        spire(cx-40,20,88); spire(cx+38,20,88); spire(cx,22,100)
    else:
        spire(cx+34,20,72)
    body(s,'anneal',cx,B,{'ice':'lav'} if hi else {})
    if hi: disc(s,cx,B-137,7); bulbs(s,cx-34,B-66,cx+30,B-66,6)
    else: flag(s,cx-6,B-83,'red')

def depo(s,cx,B,hi):
    def mini(x,r,c,n):
        layer(s,x,B-4,30,r,'cream',5)
        for i in range(n): layer(s,x,B-34-i*18,18,r-4-i*3,c[i],7+i)
        candle(s,x,B-34-(n-1)*18-18,10)
    mini(cx-56,16,('violet','gold'),2 if hi else 1)
    body(s,'depo',cx,B,{'pink':'violet'} if hi else {'pink':'teal'})
    layer(s,cx,B-90,26,26,'pink' if hi else 'gold',9)
    if hi:
        layer(s,cx,B-118,18,16,'gold',4); candle(s,cx,B-136,12); berry(s,cx-13,B-116); berry(s,cx+13,B-116)
    else: candle(s,cx,B-116,12)

def seed(s,cx,B,hi):
    for sg in (-1,1): turret(s,cx+sg*48,B,20,108 if hi else 88,'violet' if hi else 'gold','plaster',rh=26)
    if hi: arch(s,cx,B-104,30,36)
    body(s,'seed',cx,B,{'steel':'gold'} if hi else {})
    if hi:
        for dx,dy,r in ((-30,142,6),(30,142,6),(0,152,5)): star(s,cx+dx,B-dy,r)
    else: star(s,cx-26,B-126,5)

def plate(s,cx,B,hi):
    roof='violet' if hi else 'red'
    for sg in (-1,1): turret(s,cx+sg*54,B,20,110 if hi else 94,roof,'plaster',rh=24)
    mp={'shell':'violet','wood':'gold'} if hi else {'shell':'teal'}
    body(s,'plate',cx,B,mp)
    if hi:
        q=s.poly([(cx-14,B-108),(cx-16,B-124),(cx-7,B-117),(cx,B-130),(cx+7,B-117),(cx+16,B-124),(cx+14,B-108)]); s.put(q,'gold',5.4-(s.X-cx)*.08,glow=True); s.edge(q)
        ball(s,cx,B-133,3,'red')

def cmp(s,cx,B,hi):
    roof='blue' if hi else 'teal'
    turret(s,cx-66,B,22,112 if hi else 98,roof,'stone',rh=28)
    if hi: turret(s,cx-20,B,20,112,roof,'stone',rh=24)
    body(s,'cmp',cx,B,{'violet':roof,'cream':'cream'} if hi else {'violet':roof})
    if hi:
        s.flat(s.rect(cx+57,B-126,2,48),OUT); poly_(s,[(cx+58,B-142),(cx+67,B-130),(cx+58,B-118),(cx+49,B-130)],'quartz',5.4-(s.X-cx-50)/16*2.6); star(s,cx-44,B-128,6)
    else:
        s.flat(s.rect(cx+57,B-112,2,34),OUT); d=np.hypot(s.X-cx-58,s.Y-B+120); q=d<=10; s.put(q,'cream',5.4); s.a[q&(np.sin(np.arctan2(s.Y-B+120,s.X-cx-58)*3+d*.6)>0),:3]=R['violet'][3]; s.edge(q)

# ---------- 7장 ----------
def burn(s,cx,B,hi):
    def cups(x,cs):
        y=B
        for i,c in enumerate(cs):
            w=17-i*2; h=19-i
            sg_=-1 if x<cx else 1; q=s.ell(x+sg_*(w-1),y-h*.55,7,6)&~s.ell(x+sg_*(w-1),y-h*.55,3.6,3); s.put(q,c,4.2); s.edge(q)
            disc_(s,x,y-2,w,3,'cream',5)
            poly_(s,[(x-w,y-h),(x+w,y-h),(x+w*.6,y),(x-w*.6,y)],c,4.8-(s.X-x+w)/(w*2)*2.2)
            disc_(s,x,y-h,w,3,c,5.4); y-=h+2
    n=('gold','pink','teal','amber') if hi else ('gold','pink','teal')
    cups(cx-70,n); cups(cx+72,n[::-1])
    body(s,'burn',cx,B,{'blue':'violet','wood':'gold'} if hi else {'blue':'teal'})
    if hi: star(s,cx,B-152,10)
    else: flag(s,cx,B-151,'red')

def probe(s,cx,B,hi):
    body(s,'probe',cx,B,{'leaf':'violet','pink':'gold'} if hi else {'leaf':'red'})
    def tent(y,hw,h,c):
        m=s.poly([(cx-hw,y),(cx,y-h),(cx+hw,y)]); u=(s.X-cx)/(np.clip((s.Y-y+h)/h,.08,1)*hw); stripe=(np.floor((u+1)*3.5).astype(int)%2)==0
        s.put(m,c,4.6-u*1.2); s.a[m&stripe,:3]=R['cream'][6]; s.edge(m)
        for i,x in enumerate(range(cx-hw,cx+hw-4,8)): q=s.ell(x+4,y,4,4)&(s.Y>=y); s.put(q,c if i%2 else 'cream',4.8); s.edge(q&(s.Y>y))
    c='violet' if hi else 'red'
    tent(B-130,30,24,c)
    if hi: tent(B-152,19,18,c); star(s,cx,B-175,7)
    else: flag(s,cx,B-166,'gold')
    for sg in (-1,1): flag(s,cx+sg*70,B-100,'gold' if hi else 'red')

def repair(s,cx,B,hi):
    body(s,'repair',cx,B,{'leaf':'ginkgo','red':'violet'} if hi else {'leaf':'pink','red':'blue'})
    def house(x,y,roof):
        block(s,cx+x-9,B-y,18,15,'plank'); gable(s,cx+x,B-y-16,B-y+2,14,roof,th=6,seed=abs(x)); rwin(s,cx+x,B-y+8,4)
    if hi:
        house(-58,164,'red'); house(60,166,'teal'); house(0,206,'blue')
        bulbs(s,cx-58,B-158,cx,B-190,8); bulbs(s,cx,B-190,cx+60,B-160,8); star(s,cx,B-238,9)
    else: house(-58,166,'red'); house(60,168,'teal')

# ---------- 8장 ----------
def saw(s,cx,B,hi):
    def cheese(x,y,w,h):
        q=s.rect(cx+x-w//2,B-y-h,w,h); s.put(q,'cheese',4.6-(s.X-cx-x+w//2)/w*2); s.edge(q)
        t=s.poly([(cx+x-w//2,B-y-h),(cx+x-w//2+8,B-y-h-8),(cx+x+w//2+4,B-y-h-6),(cx+x+w//2,B-y-h)]); s.put(t,'cheese',5.6); s.edge(t)
        for dx,dy,r in ((-w*.24,h*.62,3.4),(w*.2,h*.3,2.6),(w*.34,h*.72,2)): o=s.ell(cx+x+dx,B-y-dy,r,r*.85); s.put(o,'cheese',2.4)
    cone_='violet' if hi else 'red'
    turret(s,cx+46,B,22,104 if hi else 90,cone_,ramp='cheese',rh=26)
    if hi:
        turret(s,cx-46,B,22,86,cone_,ramp='cheese',rh=26); cheese(14,78,40,32); cheese(17,110,24,20)
    else: cheese(14,78,38,28)
    body(s,'saw',cx,B,{})
    if hi: star(s,cx+17,B-146,8)

def bond(s,cx,B,hi):
    def side(x,h,c,roof):
        if hi:
            turret(s,x,B,22,h,roof,'stone',rh=24)
        else:
            basket(s,x,B,15,44); yarn(s,x,B-56,15,c)
    side(cx-58,104,'teal','red'); side(cx+60,104,'violet','blue')
    if hi: yarn(s,cx-2,B-126,16,'gold')
    else: yarn(s,cx-4,B-120,13,'gold')
    body(s,'bond',cx,B,{'teal':'violet','plank':'plank'} if hi else {})
    if hi:
        yarn(s,cx-58,B-138,9,'teal'); yarn(s,cx+60,B-138,9,'violet'); star(s,cx-2,B-148,7); bulbs(s,cx-42,B-62,cx+42,B-62,4)

def mold(s,cx,B,hi):
    roof='violet' if hi else 'pink'
    def cone_tower(x,h,cs):
        q=s.rect(x-11,B-h,22,h); s.put(q,'plank',np.where(((s.Y-B)%9==0)|((s.X-x)%11==0),2.6,4.6)-(s.X-x+11)/22); s.edge(q); rwin(s,x,B-18,5)
        if h>60: rwin(s,x,B-44,5)
        trim(s,x-13,B-h-2,26,h=4)
        for i,c in enumerate(cs): scoop(s,x,B-h-10-i*13,13-i*2,c)
        berry(s,x,B-h-10-len(cs)*13+8)
    for sg,c in ((-1,('pink','cream')),(1,('teal','cream'))):
        cone_tower(cx+sg*64,76 if hi else 62,c if hi else c[:1])
    body(s,'mold',cx,B,{'choco':roof,'wood':'gold'} if hi else {'choco':roof})
    if hi: bulbs(s,cx-42,B-70,cx+42,B-70,5)

def final(s,cx,B,hi):
    wrap='violet' if hi else 'red'
    for sg,c in ((-1,'pink'),(1,'teal')):
        x=cx+sg*60; gift(s,x,B,17,40,c,'gold',lid=True); gift(s,x,B-46,13,26,'amber' if sg<0 else 'violet' if not hi else 'red','cream')
        if hi: gift(s,x,B-78,10,20,c,'gold')
    body(s,'final',cx,B,{'blue':wrap})
    if hi: star(s,cx-36,B-114,7); star(s,cx+36,B-114,7); star(s,cx,B-122,6); bulbs(s,cx-46,B-70,cx+46,B-70,6)

import stageparts
ALL=dict(quarry=quarry,refinery=refinery,tower=tower,workshop=workshop,warehouse=warehouse,wash=wash,furnace=furnace,coat=coat,scan=scan,dev=dev,
    etch=etch,ash=ash,imp=imp,anneal=anneal,depo=depo,seed=seed,plate=plate,cmp=cmp,burn=burn,probe=probe,repair=repair,saw=saw,bond=bond,mold=mold,final=final)
