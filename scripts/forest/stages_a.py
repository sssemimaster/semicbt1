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

def tower(s,cx,B,st):
    def ingot(x,y,h):
        cyl(s,int(x-7),int(y-h),14,int(h),'glass',3); poly_(s,[(x-7,y-h),(x,y-h-10),(x+6,y-h)],'glass',5.4)
        q=s.ell(x-.5,y,9,3); s.put(q,'gold',4.6); s.edge(q)
    if st==1:
        core(s,'tower',-34,-160,34,4); flowerbed(s,cx-30,B,9,2); flowerbed(s,cx+28,B,9,5); lamp(s,cx-46,B,20); tuft(s,cx+38,cx+52,B,2)

def workshop(s,cx,B,st):
    if st==1:
        block(s,cx-32,B-40,62,40,'cream')
        for x in (cx-32,cx+27): s.put(s.rect(x,B-40,3,40),'wood',3.6)
        gable(s,cx-1,B-84,B-38,40,'teal',seed=5); medallion(s,cx-1,B-54,8)
        q=wall(s,cx+14,B-80,8,18,'grey',4); s.edge(q)
        lit_door(s,cx-12,B,18,31,'wood'); bld.window(s,cx+7,B-27,14,13,'gold',arch=True,sill=True)
        flowerbed(s,cx-27,B,6,2); flowerbed(s,cx+14,B,11,5); lamp(s,cx-45,B,20); tuft(s,cx+34,cx+48,B,2)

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

ALL=dict(quarry=quarry,refinery=refinery,tower=tower,workshop=workshop,warehouse=warehouse,wash=wash,furnace=furnace,scan=scan)
