"""Lv7·10 건물 모습.

Lv4 그림을 그 자리에 그대로 두고 지붕·외벽 색을 바꾼 뒤, 증축 부분은 지붕 위와 건물 바깥 땅에만 그림.
본체 뒤에 반쯤 숨는 탑·곁채는 두지 않음(잘린 기둥처럼 보임). 크기는 Lv4와 거의 같음.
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

def disc(s,x,y,r,ramp='gold'):
    q=s.ell(x,y,r,r); s.put(q,ramp,5.4-(s.X-x)*.12-(s.Y-y)*.08,glow=True); s.edge(q)
def clock(s,x,y,r=9):
    disc(s,x,y,r+2); disc(s,x,y,r,'cream')
    s.flat(s.line([(x,y),(x,y-r+2)],1),OUT); s.flat(s.line([(x,y),(x+r-4,y)],1),OUT)
def arch(s,cx,y,rx,ry,c='gold',w=6):
    q=s.ell(cx,y,rx,ry)&~s.ell(cx,y,rx-w,ry-w)&(s.Y<=y); s.put(q,c,5-(s.X-cx)/rx*1.5); s.edge(q)

def shape(n):
    o,ax,ay=orig(n); return o.a[...,3]>0,ax,ay
def rise(n,dx=0):
    """바닥에서 그 세로줄의 지붕 꼭대기까지 높이"""
    m,ax,ay=shape(n); ys=np.where(m[:,ax+dx-4:ax+dx+5].any(1))[0]; return ay-ys.min()
def sides(n,band=34):
    """땅에 닿는 부분의 왼쪽·오른쪽 끝"""
    m,ax,ay=shape(n); xs=np.where(m[max(0,ay-band):ay+1].any(0))[0]; return xs.min()-ax,xs.max()-ax

def pot(s,x,B,hi):
    def bush(y,r):
        q=s.ell(x,y,r,r*.9); s.put(q,'leaf',4.4-(s.X-x)/r*1.1-(s.Y-y)/r*1.3); s.edge(q)
        for dx,dy in ((-r//2,0),(r//3,-r//2),(r//3,r//3)): s.put(s.ell(x+dx,y+dy,1.6,1.6),'pink' if not hi else 'gold',5.6)
    bush(B-13,8)
    if hi: bush(B-24,5); ball(s,x,B-31,2,'gold')
    q=s.poly([(x-7,B-8),(x+7,B-8),(x+5,B),(x-5,B)]); s.put(q,'gold' if hi else 'red',4.8-(s.X-x)*.2); s.edge(q)
    r_=s.rect(x-8,B-10,16,3); s.put(r_,'gold' if hi else 'red',5.6); s.edge(r_)
def pots(s,n,cx,B,hi,gap=9):
    l,r=sides(n)
    for x in (cx+l-gap,cx+r+gap): pot(s,x,B,hi)
def cupola(s,x,yb,roof,hi,face='win'):
    """지붕마루에 올리는 작은 누각. yb = 지붕에 닿는 바닥"""
    h=20 if hi else 16
    wallm(s,x-10,yb-h,20,h,'plaster',7)
    trim(s,x-13,yb-h-2,26,h=4); trim(s,x-12,yb-2,24,h=4)
    if face=='clock': clock(s,x,yb-h//2-1,5)
    else: rwin(s,x,yb-h//2,5)
    cone(s,x,yb-h-1,14,24 if hi else 18,roof); ball(s,x,yb-h-(27 if hi else 21),2.6,'gold')

# ---------- 1·2장 ----------
def quarry(s,cx,B,hi):
    def gem(x,y,h,w,c):
        q=s.poly([(x-w,y),(x-w,y-h*.7),(x,y-h),(x+w,y-h*.7),(x+w,y)]); s.put(q,c,np.where(s.X<x-w*.3,4.4,np.where(s.X<x+w*.3,5.6,2.6))); s.edge(q)
    c='violet' if hi else 'glass'
    for dx,h,w in (((-30,42,10),(24,40,10),(-3,62,13)) if hi else ((-27,30,8),(24,28,8))): gem(cx+dx,B-72,h,w,c)
    body(s,'quarry',cx,B,{'quartz':c,'wood':'gold'} if hi else {'quartz':c})
    if hi: star(s,cx-3,B-140,9); bulbs(s,cx-50,B-86,cx-14,B-94,5); bulbs(s,cx+10,B-94,cx+50,B-86,5)
    else: flag(s,cx,B-107,'red')

def refinery(s,cx,B,hi):
    body(s,'refinery',cx,B,{'red':'violet','wood':'gold','steel':'gold'} if hi else {'red':'blue'})
    y=B-rise('refinery')+9
    cupola(s,cx,y,'violet' if hi else 'blue',hi,'clock')
    if hi: star(s,cx,y-54,8); bulbs(s,cx-42,B-48,cx+40,B-48,6)
    pots(s,'refinery',cx,B,hi,6)

def tower(s,cx,B,hi):
    l,r=sides('tower')
    def silo(x,h):
        q=s.rect(x-9,B-h,18,h); s.put(q,'glass',4.4-(s.X-x+9)/18*2.0); s.edge(q)
        for k in (9,-1): s.put(s.rect(x+k-5,B-h,1,h),'steel',4.8)
        wallm(s,x-11,B-28,22,28,'stone' if not hi else 'plaster',7); rwin(s,x,B-15,5)
        trim(s,x-11,B-h-2,22,h=4); dome(s,x,B-h-2,11,12,'violet' if hi else 'copper'); ball(s,x,B-h-17,3,'gold')
    body(s,'tower',cx,B,{'stone':'cream'} if hi else {'stone':'brick'})
    silo(cx+l-13,104 if hi else 78); silo(cx+r+13,104 if hi else 78)
    if hi: star(s,cx,B-rise('tower')-9,9); bulbs(s,cx-28,B-42,cx+28,B-42,5)
    else: flag(s,cx+r+13,B-97,'red')

def workshop(s,cx,B,hi):
    roof='violet' if hi else 'blue'
    body(s,'workshop',cx,B,{'teal':roof,'wood':'gold'} if hi else {'teal':roof})
    y=B-rise('workshop')
    if hi: medallion(s,cx,y-2,11); star(s,cx,y-22,8); bulbs(s,cx-38,B-46,cx+38,B-46,6)
    else: medallion(s,cx,y,8)

def warehouse(s,cx,B,hi):
    roof='red' if hi else 'blue'
    body(s,'warehouse',cx,B,{'violet':roof,'wood':'gold'} if hi else {'violet':roof})
    y=B-rise('warehouse')+8
    cupola(s,cx,y,roof,hi,'clock' if hi else 'win')
    if hi: flag(s,cx,y-50,'gold'); bulbs(s,cx-46,B-42,cx+46,B-42,7)

def wash(s,cx,B,hi):
    roof='violet' if hi else 'teal'
    body(s,'wash',cx,B,{'blue':roof,'wood':'gold'} if hi else {'blue':roof})
    x=cx-24; y=B-rise('wash',-24)+9
    cupola(s,x,y,roof,hi)
    if hi: star(s,x,y-54,8); bulbs(s,cx+8,B-62,cx+76,B-62,4)

def furnace(s,cx,B,hi):
    roof='violet' if hi else 'red'
    mp={'gold':roof,'amber':roof}
    if hi: mp['brick']='cream'
    body(s,'furnace',cx,B,mp)
    for sg in (-1,1): flag(s,cx+sg*36,B-rise('furnace',sg*36)-1,'gold' if hi else 'red')
    if hi: bulbs(s,cx-40,B-104,cx+40,B-104,6)

# ---------- 4장 ----------
def coat(s,cx,B,hi):
    body(s,'coat',cx,B,{'red':'violet' if hi else 'amber'})
    if hi: star(s,cx,B-108,6); bulbs(s,cx-44,B-54,cx+40,B-54,6)
    else: flag(s,cx,B-rise('coat')-1,'red')

def scan(s,cx,B,hi):
    roof='violet' if hi else 'blue'
    body(s,'scan',cx,B,{'slate':roof,'wood':'gold'} if hi else {'slate':roof})
    if hi:
        q=s.ell(cx-22,B-172,11,11)&~s.ell(cx-17,B-175,9,9); s.put(q,'gold',5.4,glow=True); s.edge(q)
        star(s,cx-40,B-140,6); star(s,cx+46,B-160,6); star(s,cx+36,B-126,4); bulbs(s,cx-30,B-106,cx+30,B-106,5)
    else: star(s,cx-28,B-150,5)
    pots(s,'scan',cx,B,hi,4)

def dev(s,cx,B,hi):
    main='violet' if hi else 'leaf'
    body(s,'dev',cx,B,{'teal':main,'wood':'gold'} if hi else {'teal':main})
    a=cx-10; y=B-rise('dev',-10)
    if hi: star(s,a,y-7,9); star(s,a-30,y+22,4); star(s,a+30,y+22,4)
    else: vial(s,a,y-6,6)

# ---------- 5장 ----------
def etch(s,cx,B,hi):
    body(s,'etch',cx,B,{'copper':'gold'} if hi else {})
    def hut(x,y,roof,seed): stageparts.cabin(s,cx+x,B-y,22,17,roof,seed,1)
    if hi:
        hut(-46,78,'violet',4); hut(40,82,'gold',7); bulbs(s,cx-52,B-66,cx+52,B-66,-9); star(s,cx-24,B-136,7)
    else: hut(-46,78,'red',4)

def ash(s,cx,B,hi):
    roof='violet' if hi else 'blue'
    body(s,'ash',cx,B,{'red':roof,'wood':'gold'} if hi else {'red':roof})
    x=cx-4; y=B-rise('ash',-4)+9
    cupola(s,x,y,roof,hi,'clock' if hi else 'win')
    if hi: star(s,x,y-54,8); bulbs(s,cx-40,B-54,cx+36,B-54,6)

def imp(s,cx,B,hi):
    def legs(y,rx,c):
        for x in (cx-rx,cx+rx-6): q=s.rect(x,y-1,6,B-20-y); s.put(q,c,4.4-(s.X-x)*.3); s.edge(q)
    if hi: legs(B-62,34,'gold'); arch(s,cx,B-62,34,44)
    else: legs(B-60,28,'amber'); arch(s,cx,B-60,28,30,'amber')
    body(s,'imp',cx,B,{'red':'violet','blue':'teal','wood':'gold'} if hi else {'red':'amber','blue':'teal'})
    if hi: ball(s,cx,B-112,8,'violet'); star(s,cx,B-128,8)
    else: ball(s,cx,B-94,6,'violet')

def anneal(s,cx,B,hi):
    body(s,'anneal',cx,B,{'ice':'lav'} if hi else {})
    y=B-rise('anneal')+8
    cupola(s,cx,y,'violet' if hi else 'blue',hi)
    if hi: star(s,cx,y-54,8); bulbs(s,cx-34,B-66,cx+30,B-66,6)

def depo(s,cx,B,hi):
    body(s,'depo',cx,B,{'pink':'violet'} if hi else {'pink':'teal'})
    layer(s,cx,B-90,26,26,'pink' if hi else 'gold',9)
    if hi:
        layer(s,cx,B-118,18,16,'gold',4); candle(s,cx,B-136,12); berry(s,cx-13,B-116); berry(s,cx+13,B-116)
    else: candle(s,cx,B-116,12)

def seed(s,cx,B,hi):
    if hi: arch(s,cx,B-104,30,36)
    body(s,'seed',cx,B,{'steel':'gold'} if hi else {})
    if hi:
        for dx,dy,r in ((-30,142,6),(30,142,6),(0,152,5),(-48,116,4),(48,116,4)): star(s,cx+dx,B-dy,r)
    else:
        for sg in (-1,1): star(s,cx+sg*36,B-122,5)

def plate(s,cx,B,hi):
    body(s,'plate',cx,B,{'shell':'violet','wood':'gold'} if hi else {'shell':'teal'})
    for sg in (-1,1): flag(s,cx+sg*44,B-rise('plate',sg*44)-1,'gold' if hi else 'red')
    if hi:
        q=s.poly([(cx-14,B-108),(cx-16,B-124),(cx-7,B-117),(cx,B-130),(cx+7,B-117),(cx+16,B-124),(cx+14,B-108)]); s.put(q,'gold',5.4-(s.X-cx)*.08,glow=True); s.edge(q)
        ball(s,cx,B-133,3,'red'); bulbs(s,cx-46,B-60,cx+46,B-60,6)

def cmp(s,cx,B,hi):
    roof='blue' if hi else 'teal'
    body(s,'cmp',cx,B,{'violet':roof,'cream':'cream'} if hi else {'violet':roof})
    x=cx-44; y=B-rise('cmp',-44)+9
    cupola(s,x,y,roof,hi)
    if hi:
        star(s,x,y-54,7); s.flat(s.rect(cx+57,B-126,2,48),OUT); poly_(s,[(cx+58,B-142),(cx+67,B-130),(cx+58,B-118),(cx+49,B-130)],'quartz',5.4-(s.X-cx-50)/16*2.6)
    else:
        s.flat(s.rect(cx+57,B-112,2,34),OUT); d=np.hypot(s.X-cx-58,s.Y-B+120); q=d<=10; s.put(q,'cream',5.4); s.a[q&(np.sin(np.arctan2(s.Y-B+120,s.X-cx-58)*3+d*.6)>0),:3]=R['violet'][3]; s.edge(q)

# ---------- 7장 ----------
def burn(s,cx,B,hi):
    body(s,'burn',cx,B,{'blue':'violet','wood':'gold'} if hi else {'blue':'teal'})
    if hi: star(s,cx,B-152,10); bulbs(s,cx-44,B-34,cx+44,B-34,6)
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
    body(s,'saw',cx,B,{})
    def cheese(x,yb,w,h):
        q=s.rect(x-w//2,yb-h,w,h); s.put(q,'cheese',4.6-(s.X-x+w//2)/w*2); s.edge(q)
        t=s.poly([(x-w//2,yb-h),(x-w//2+7,yb-h-7),(x+w//2+4,yb-h-5),(x+w//2,yb-h)]); s.put(t,'cheese',5.6); s.edge(t)
        s.put(s.ell(x+w*.15,yb-h*.45,2.6,2.2),'cheese',2.4)
    x=cx+22; y=B-rise('saw',22)+8
    cheese(x,y,30,22)
    if hi:
        cheese(x+2,y-22,20,16); cone(s,x+4,y-44,11,18,'violet'); ball(s,x+4,y-64,2.6,'gold'); star(s,cx-6,y-44,6)
    else: flag(s,x+4,y-29,'red')
    pots(s,'saw',cx,B,hi,5)

def bond(s,cx,B,hi):
    if hi: yarn(s,cx-2,B-126,16,'gold')
    else: yarn(s,cx-4,B-120,13,'gold')
    body(s,'bond',cx,B,{'teal':'violet','plank':'plank'} if hi else {})
    l,r=sides('bond')
    for x,c in ((cx+l-13,'teal'),(cx+r+13,'violet')):
        basket(s,x,B,11,22); yarn(s,x,B-28,11,c)
        if hi: yarn(s,x,B-45,8,'gold')
    if hi: star(s,cx-2,B-148,7); bulbs(s,cx-42,B-62,cx+42,B-62,6)

def mold(s,cx,B,hi):
    roof='violet' if hi else 'pink'
    body(s,'mold',cx,B,{'choco':roof,'wood':'gold'} if hi else {'choco':roof})
    l,r=sides('mold')
    for x,c in ((cx+l-12,'pink'),(cx+r+12,'teal')):
        scoop(s,x,B-16,11,c)
        if hi: scoop(s,x,B-28,9,'cream'); berry(s,x,B-35)
        q=s.poly([(x-10,B-13),(x+10,B-13),(x+6,B),(x-6,B)]); s.put(q,'gold' if hi else 'plank',4.6-(s.X-x)*.15); s.edge(q)
    if hi: bulbs(s,cx-42,B-70,cx+42,B-70,6); star(s,cx,B-118,7)

def final(s,cx,B,hi):
    body(s,'final',cx,B,{'blue':'violet' if hi else 'red'})
    l,r=sides('final')
    for x,c in ((cx+l-14,'pink'),(cx+r+14,'teal')):
        gift(s,x,B,11,22,c,'gold',lid=True)
        if hi: gift(s,x,B-28,8,15,'red' if c=='teal' else 'amber','cream')
    if hi: star(s,cx-36,B-114,7); star(s,cx+36,B-114,7); star(s,cx,B-122,6); bulbs(s,cx-46,B-70,cx+46,B-70,6)

import stageparts
ALL=dict(quarry=quarry,refinery=refinery,tower=tower,workshop=workshop,warehouse=warehouse,wash=wash,furnace=furnace,coat=coat,scan=scan,dev=dev,
    etch=etch,ash=ash,imp=imp,anneal=anneal,depo=depo,seed=seed,plate=plate,cmp=cmp,burn=burn,probe=probe,repair=repair,saw=saw,bond=bond,mold=mold,final=final)
