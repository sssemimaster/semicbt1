from kit import *
import bld, chars, json, sys, land
W,H=480,land.H   # 862까지 웨이퍼 제조·산화. 그 아래는 land.py
s=S(W,H); X,Y=s.X,s.Y
rng=random.Random(21)
def cr(pts,n=26):
    P=np.array([pts[0]]+pts+[pts[-1]],float); out=[]
    for i in range(1,len(P)-2):
        for k in range(n):
            t=k/n; a,b,c,d=P[i-1],P[i],P[i+1],P[i+2]
            out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(out)
RIV=[(398,166,34),(402,196,25),(414,240,20),(404,300,20),(398,360,21),(410,420,22),(414,470,26),(388,524,32),(326,566,36),(256,584,36),(180,582,37),(100,600,38),(30,606,38),(-40,600,38)]
C=cr([p[:2] for p in RIV]); Wd=cr([(p[2],0) for p in RIV])[:,0]
def distfield(P,wd=None):
    best=np.full((H,W),1e9)
    for i in range(len(P)):
        d=np.hypot(X-P[i][0],Y-P[i][1])-(wd[i] if wd is not None else 0); best=np.minimum(best,d)
    return best
n8=noise(W,H,9,5); n20=noise(W,H,24,6); n5=noise(W,H,5,7); n40=noise(W,H,48,8)
rd=distfield(C,Wd)+(n8-.5)*7
up=np.hypot((X-392)*1.0,0)-15+(noise(W,H,14,3)-.5)*5   # 위쪽 개울
WAT=(rd<0)|((up<0)&(Y<100))
# ---------- 풀밭 ----------
LF=[(20,1),(0,0)]
t=1.9+(n20-.5)*2.2+(n8-.5)*1.2+(h2(X,Y,3)-.5)*.5+(n40-.5)*.8
s.put(np.ones((H,W),bool),'grass',np.clip(t,.6,3.6))
def tuft(x,y,k,b=2):
    for i in range(-k,k+1):
        hh=k+1-abs(i)+rng.choice([0,1])
        for j in range(hh): 
            if 0<=x+i<W and 0<=y-j<H: s.px(x+i,y-j,R['grass'][min(5,b-1+(j*2)//max(1,hh-1)+(1 if i<0 else 0))] if hh>1 else R['grass'][b-1])
for _ in range(2050):
    x,y=rng.randrange(W),rng.randrange(H); c=rng.choice([1,1,4])
    for a,b in rng.choice([((0,0),(0,-1),(2,0),(2,-1),(1,1)),((0,0),(-1,-1),(1,-1)),((0,0),(0,-1),(0,-2),(2,0),(2,-1),(-2,0))]): s.px(x+a,y+b,R['grass'][c])
for _ in range(450): tuft(rng.randrange(W),rng.randrange(H),rng.choice([1,2,2]))
# ---------- 길 ----------
PATHS=[([(232,-10),(232,60),(234,150),(236,240),(236,330),(240,420),(252,500),(256,540)],9),
 ([(92,214),(120,232),(180,246),(236,250)],8),([(300,262),(270,262),(236,258)],8),([(236,372),(170,392),(104,388)],8),
 ([(250,410),(290,440),(326,464)],8),([(245,470),(190,508),(120,522)],8),([(170,512),(182,540),(184,560)],8),
 ([(256,630),(256,700),(250,744),(246,800),(238,880)],9),([(254,722),(312,730),(376,730)],8),([(250,752),(196,784),(124,792)],8)]
pd=np.full((H,W),1e9)
for p,w in PATHS: pd=np.minimum(pd,distfield(cr(p),np.full(400,w)))
pd=pd+(n8-.5)*7+(n5-.5)*3
PM=(pd<0)&~WAT
t=3.0+(n8-.5)*1.4+(h2(X,Y,8)-.5)*1.2-np.clip((pd+3.5)/3.5,0,1)*1.5+(n20-.5)
s.put(PM,'sand',np.clip(t,.3,5))
s.put(dil(PM)&~PM&~WAT,'grass',np.where(h2(X,Y,2)>.4,.4,1.2))
for _ in range(900):
    x,y=rng.randrange(W-4),rng.randrange(H-4)
    if PM[y,x] and pd[y,x]<-3:
        w=rng.choice([2,3,3,4]); 
        for i in range(w): s.px(x+i,y,R['sand'][5]); s.px(x+i,y+1,R['sand'][2]); 
        s.px(x+w-1,y+1,R['sand'][0])
eg=np.argwhere(dil(PM)&~PM&~WAT)
for i in rng.sample(range(len(eg)),900): y,x=eg[i]; tuft(int(x),int(y)+1,rng.choice([1,1,2]))
# ---------- 광장 ----------
cx,cy=236,346; ex=(X-cx)/66.0; ey=(Y-cy)/47.0; q=np.hypot(ex,ey); m=q<=1
ring=np.floor(q*7.2).astype(int); fr=q*7.2-ring; ang=(np.arctan2(ey,ex)/6.2832+.5); cnt=np.maximum(1,ring*8+3); sg=np.floor(ang*cnt+(ring%2)*.5).astype(int); fa=(ang*cnt+(ring%2)*.5)%1
arc=q*66*6.28/cnt
t=3.5+(h2(ring,sg,4)-.5)*1.7-ey*.35-ex*.3; t=np.where((fr<.17)|(fa*arc<1.1),1.2,t); t=np.where((fr>=.17)&(fr<.34)&(ey>0),t+.0,t); t=np.where((fr>.8),t+.6*np.where(ey<0,1,-1),t)
s.put(m,'cream',np.clip(t,.5,5)); rim=(q>1)&(q<=1.075); s.put(rim,'stone',np.where(ey<0,4.2,2.8)-(h2(np.floor(ang*64).astype(int),0,3)-.5)*1.6-((ang*64)%1<.13)*2)
for _ in range(60):
    a=rng.random()*6.28; tuft(int(cx+math.cos(a)*72),int(cy+math.sin(a)*52)+1,rng.choice([1,2]))
# ---------- 절벽 ----------
def yc(x): return 142+7*np.sin(x/37.0+.6)+4*np.sin(x/13.0)
CH=36; ybot=yc(X); ytop=ybot-CH; cl=(Y>=ytop)&(Y<ybot)&~((X>216)&(X<250))&~((X>380)&(X<404))
boulders(s,cl,'rock',31,cw=13,ch=22,base=3.35)
s.shade(cl&(Y>ybot-5),(.74,.7,.82)); s.flat((Y>=ybot)&(Y<ybot+1)&dil(cl),OUT)
sh=(Y>=ybot)&(Y<ybot+5)&~((X>216)&(X<250)); s.shade(sh&~WAT,(.76,.8,.86))
for x in range(W):      # 절벽 위 풀 처마
    if 216<=x<=249 or 380<=x<=403: continue
    y0=int(yc(x)-CH); L=int(3+2.2*abs(math.sin(x*.45))+rng.choice([0,0,1,2]))
    for j in range(-4,L): s.px(x,y0+j,R['grass'][4 if j<-2 else 3 if j<0 else 2 if j<L-2 else 1])
    s.px(x,y0+L,R['leaf'][0])
# 계단
def stairs(x,y,w,h):
    for yy in range(y,y+h):
        k=(yy-y)%5; u=(X[yy]-x)/w
        q=s.rect(x,yy,w,1); s.put(q,'cream' if 0 else 'stone',[5.2,4.4,3.9,2.4,1.4][k]-(X-x)/w*.8+(h2(X//9,Y//5,3)-.5)*.8)
    for sx in (x-7,x+w): q=s.rect(sx,y-4,7,h+6); s.put(q,'stone',np.where(Y<y,5.2,3.4)-(X-sx)*.25-((Y-y)%9==8)*1.6); s.edge(q)
stairs(221,int(yc(232)-CH-1),24,CH+3)
# ---------- 강둑 ----------
def shift(m,k): o=np.zeros_like(m); o[k:]=m[:-k] if k>0 else m; return o
bank=WAT&~shift(WAT,10)&(Y>180)
boulders(s,bank,'rock',77,cw=10,ch=11,base=3.2)
s.shade(bank&~shift(WAT,3),(.82,.86,.8))
WATER=WAT&~bank
lipm=(~WAT)&np.roll(WAT,-1,0)&(Y>170); ys,xs=np.where(lipm)
for y,x in zip(ys,xs):
    L=rng.choice([1,2,2,3]) 
    for j in range(-3,L): s.px(int(x),int(y)+j,R['grass'][4 if j<-1 else 3 if j<1 else 1])
beach=(~WAT)&(shift(WAT,3)|shift(WAT,6))&(Y>200)&(n8>.2)
s.put(beach,'sand',np.clip(3.6+(h2(X,Y,9)-.5)*1.3-shift(WAT,2)*1.6,0,5)); s.put(dil(beach)&~beach&~WAT,'grass',np.where(h2(X,Y,4)>.5,1,2))
side=(~WAT)&dil(WAT)&~beach&~lipm; s.put(side,'rock',1.4+h2(X,Y,1)*2)
bk2=dil(WATER)&~WATER; s.shade(bk2&bank,(.55,.55,.72))
# ---------- 포토부터 EDS까지 ----------
LD=land.paint(s,random.Random(77),lambda P,w:distfield(P,np.full(len(P),w)),cr,PM)
WAT|=LD['WAT']; WATER|=LD['WATER']; NEW=LD['new']
# ---------- 꽃·버섯·통나무 ----------
free=~WAT&~PM&~m&~rim&~cl&~beach&~NEW&(Y<land.Y0)
def flower(x,y,c):
    s.px(x,y-1,R[c][5]); s.px(x-1,y,R[c][5]); s.px(x+1,y,R[c][4]); s.px(x,y+1,R[c][3]); s.px(x,y,R['gold'][4]); s.px(x,y+2,R['leaf'][2]); s.px(x+1,y+3,R['leaf'][3])
for _ in range(75):
    a,b=rng.randrange(W),rng.randrange(H); c=rng.choice(['pink','gold','cream','violet','cream','red','blue'])
    for _ in range(rng.randrange(3,9)):
        x,y=int(a+rng.gauss(0,8)),int(b+rng.gauss(0,5))
        if 3<x<W-3 and 3<y<H-5 and free[y,x]: flower(x,y,c)
def mush(x,y):
    q=s.rect(x-1,y,3,4); s.put(q,'cream',np.where(X<x,5,3)); c=(s.ell(x,y-1,4,3.4)&(Y<y+1)); s.put(c,'red',4.2-(X-x)*.35); s.edge(q|c); s.px(x-2,y-2,(255,240,230)); s.px(x+1,y-3,(255,240,230)); s.px(x+2,y-1,(255,220,210))
for x,y in [(26,250),(33,256),(450,210),(440,330),(18,470),(300,520),(170,180),(60,650),(420,650)]:
    if free[y,x]: mush(x,y)
# ---------- 나무 배치 ----------
SIGNS=land.SIGNS
foot=[(4,120,178,262),(214,60,254,262),(216,150,384,296),(34,226,162,436),(262,356,404,536),(48,440,172,562),(162,270,310,444),(138,520,230,640),(222,470,322,668),(300,600,472,790),(24,628,206,864),(150,690,322,792),(14,870,404,1100),(56,1096,452,1340),(24,1340,462,1592),(16,1580,466,1830),(16,1820,466,2068),(150,740,232,930),(92,850,232,930),(368,0,416,330)]+[(x-38,y-34,x+38,y+44) for x,y in SIGNS]
def ok(x,y,r=8):
    if not(-14<x<W+14 and -4<y<H+30): return False
    xi,yi=min(W-1,max(0,int(x))),min(H-1,max(0,int(y)))
    if WAT[max(0,yi-3):yi+7,max(0,xi-r):xi+r].any() or PM[max(0,yi-(36 if r>7 else 4)):yi+5,max(0,xi-r-3):xi+r+3].any(): return False
    if any(a<x<c and b<y<d for a,b,c,d in foot): return False
    if abs(y-(yc(x)-14))<26 : return False
    return True
KIND=['tree0','tree1','tree2','tree3','tree4','olive0','pine0','pine1','pine2','pine3']
TR=[]
def dens(x,y):
    if y>2070: return .93
    e=min(x,W-x); return .95 if e<22 else .6 if e<44 else .5 if y<872 else .14
# 이미 있던 마을의 나무 자리는 그대로 두고 새 땅에만 심음
OLD=json.load(open('layout.json')); TR=[(x,y,k) for x,y,k in OLD['trees'] if y<land.Y0-4]; BU=[(x,y,k) for x,y,k in OLD['bush'] if y<land.Y0-4]
RAILBOX=[(92,866,350,930),(280,1000,304,1064),(204,1070,230,1134),(270,1494,300,1560),(194,1866,222,1934)]
T2,B2,LY,WR2,DECO=land.plant(random.Random(303),LD,RAILBOX); TR+=T2; BU+=B2
# 2구역 천장 레일 아래는 빈터: 기둥과 나무가 엉키지 않게
TR,BU=[[t for t in L if not(92<t[0]<352 and 846<t[1]<958)] for L in (TR,BU)]
WR=[(150,600,'wrock0'),(166,607,'wrock1'),(318,590,'wrock0'),(402,280,'wrock1'),(60,612,'wrock1'),(424,214,'wrock1'),(372,186,'wrock0'),(424,176,'wrock2'),(376,168,'wrock1')]+WR2
# 그림자 굽기
def shadow(x,y,rx,ry,f=(.70,.74,.84)):
    q=s.ell(x,y,rx,ry)&~WATER; s.shade(q,f)
occ=np.zeros((H,W),bool)
SZ={'tree0':17,'tree1':21,'tree2':15,'tree3':18,'tree4':13,'olive0':15,'pink0':17,'pink1':19,'pine0':14,'pine1':11,'pine2':17,'pine3':13}
sm=np.zeros((H,W),bool)
DR=random.Random(1); SZ.update({k:v for k,v in dict(gk0=17,gk1=13,gk2=20,gk3=16,gk4=12,sp0=15,sp1=12,sp2=18,sp3=10,ck0=18,ck1=21,ck2=14,bare0=9,bare1=9,palm0=15,palm1=13,palm2=17,hd0=14,hd1=11,hd2=17,hd3=11).items()})
for x,y,k in TR: sm|=s.ell(x+4,y,SZ[k],SZ[k]*.42)
for x,y,k in BU: sm|=s.ell(x+2,y,8,3.4)
s.shade(sm&~WATER,(.70,.74,.84))
def bshadow(x0,x1,y,h=10):   # 건물 그림자
    q=s.poly([(x0,y-6),(x1,y-6),(x1+16,y+2),(x1+16,y+h),(x0+8,y+h)]); return q
s.a[WATER]=0
# ---------- 스프라이트 ----------
def fern():
    f=S(22,16); cx=11
    for a in (-2.6,-2.1,-1.57,-1.0,-.5):
        for k in range(9):
            x=cx+math.cos(a)*k*1.0; y=13+math.sin(a)*k*1.15+k*k*.035
            for j in (-1,0,1): f.px(int(x+j*.8),int(y+abs(j)),R['leaf'][int(np.clip(3+(-math.cos(a))*1.2-(j>0)+k*.12,1,5))])
    f.outline(R['leaf'][0]); return f.crop()
def stump():
    f=S(26,24); trunk(f,13,8,19,13,3); q=f.ell(12.5,8,7.5,3.8); f.put(q,'sand',3.4-(np.floor(np.hypot((X[:24,:26]-12.5)/7.5,(Y[:24,:26]-8)/3.8)*4)%2)*1.6); f.edge(q); f.outline(); return f.crop()
SP={}
def add(n,o,ax=None,ay=None):
    SP[n]=(o,o.w//2 if ax is None else ax,o.h-2 if ay is None else ay)
for i,(a,b,r,k) in enumerate([(1,20,18,0),(2,24,21,0),(7,18,16,0),(9,21,20,0),(5,15,15,0)]): add(f'tree{i}',tree(a,b,r))
add('olive0',tree(3,18,17,'olive')); add('pink0',tree(4,20,18,'pink')); add('pink1',tree(12,23,20,'pink'))
for i,(a,b) in enumerate([(1,54),(2,44),(3,64),(6,50)]): add(f'pine{i}',pine(a,b))
for i,(a,b,c,r,f) in enumerate([(1,10,7,'leaf',None),(2,12,8,'leaf','pink'),(3,9,7,'olive',None),(4,11,7,'leaf','cream'),(5,10,7,'leaf','gold')]): add(f'bush{i}',bush(a,b,c,r,f))
add('rock0',rock(1,10,7)); add('rock1',rock(2,7,5)); add('wrock0',rock(4,13,9)); add('wrock1',rock(5,8,6)); add('wrock2',rock(8,16,11,'rock')); add('stump',stump()); add('fern',fern())
def addb(n,o,ax,ay):
    c=o.crop(); SP[n]=(c,ax-c.ox,ay-c.oy); return c
import bld2, stages, stagekit
# 2단계(Lv4~6)는 기본 그림, 1·3·4단계는 stages
addb('quarry2',bld.quarry(1),75,108); addb('refinery2',bld.refinery(1),68,126); addb('tower2',bld.tower(1),60,154)
addb('workshop2',bld.workshop(1),64,115); addb('warehouse2',bld.warehouse(1),54,90); addb('towerfront',bld.tower(1).front,60,154)
addb('wash2',bld.wash(1),66,115); addb('furnace2',bld.furnace(1),74,159); addb('scan2',bld.scan(1),62,171)
for n_,f_ in bld2.ALL.items(): o=f_(1); addb(f'{n_}2',o,o.ax,o.ay)
LIT1={}; FOOT={}
# 가운데 작업 창의 불빛 (기준점 기준)
CORE=dict(quarry=[[-11,-39,26],[12,-39,26]],tower=[[0,-46,46]],wash=[[42,-17,38]],furnace=[[0,-59,54],[0,-9,24]],scan=[[0,-61,64]],coat=[[10,-23,48]],dev=[[-10,-23,48]],
  etch=[[0,-34,46]],ash=[[0,-26,38]],imp=[[74,-30,34],[-73,-26,30]],anneal=[[0,-22,36]],depo=[[0,-28,36]],seed=[[0,-28,38]],plate=[[0,-24,50]],cmp=[[16,-34,40]],
  burn=[[0,-66,40],[0,-10,34]],probe=[[0,-44,60]],repair=[[0,-88,40]],saw=[[0,-28,38]],bond=[[0,-28,38]],mold=[[0,-28,38]],final=[[0,-28,38]])
def lights(n,o,ax,ay):
    """밤에 켜지는 창들을 묶어 빛 위치를 뽑음"""
    from scipy import ndimage
    lab,num=ndimage.label(ndimage.binary_dilation(o.g[...,3]>0,iterations=4))
    out=list(CORE.get(n,[])); found=[]
    for i in range(1,num+1):
        ys,xs=np.where(lab==i)
        if len(xs)>90: found.append((len(xs),int(xs.mean())-ax,int(ys.mean())-ay,int(np.clip(np.sqrt(len(xs))*1.3,14,40))))
    for _,x,y,r in sorted(found,reverse=True):
        if len(out)<8 and all(np.hypot(x-a,y-b)>18 for a,b,_r in out): out.append([x,y,r])
    return out
for n_ in stages.ALL:
    for st_ in (1,3,4):
        o=stages.make(n_,st_); name=f'{n_}{st_}'; c_=addb(name,o,stagekit.CX,stagekit.BASE)
        LIT1[name]=lights(n_,o,stagekit.CX,stagekit.BASE)
        xs=np.where((o.a[stagekit.BASE-8:stagekit.BASE+4,:,3]>0).any(0))[0]; FOOT[name]=[int(xs.min())-stagekit.CX,int(xs.max()-xs.min())]
addb('pond',bld.pond(),27,20)
for k_ in range(6): SP[f'hw{k_}']=(bld.hwheel(k_),21,22); SP[f'hh{k_}']=(bld.hhub(k_),21,22)
addb('pole',bld.pole(),10,46); addb('oht1',bld.oht(True),13,6); addb('oht0',bld.oht(False),13,6)
f=bld.fountain(); addb('fountain',f,48,92)
addb('dock',bld.dock(),42,46); addb('boat',bld.boat(),42,58); addb('site',bld.site(84,58),46,64); addb('lot',bld.lot(),41,46); add('sign',bld.sign().crop()); add('lamp',bld.lamp().crop())
# 다리
def bridge():
    b=S(60,120); x,w=12,36
    q=b.rect(x,6,w,106); j=(b.Y-6)//6; fy=(b.Y-6)%6
    b.put(q,'wood',np.where(fy==5,1.3,np.where(fy==0,5,3.9))-(h2(j,0,3)-.5)*1.1-((b.X+j*13)%36==0)*1.6); b.edge(q)
    for sx in (x-5,x+w):
        r=b.rect(sx,10,5,98); b.put(r,'wood',np.where(b.X==sx,5.2,3.2)-((b.Y)%17==0)*1.2); b.edge(r)
        for yy in (2,36,70,102): p=b.rect(sx-1,yy,7,14); b.put(p,'wood',np.where(b.Y<yy+3,5.6,3.6)-(b.X-sx)*.3); b.edge(p)
    return b
addb('bridge',bridge(),30,20)
def barrier():
    b=S(48,30)
    for x in (4,38): q=b.rect(x,6,5,20); b.put(q,'wood',np.where(b.X==x,5,3)); b.edge(q)
    q=b.rect(2,9,44,7); b.put(q,'cream',5); b.put(q&(((b.X+b.Y)//6)%2==0),'red',3.4); b.edge(q); return b
addb('barrier',barrier(),23,26)
def fence(n=4):
    b=S(n*12+8,18)
    for yy in (6,11): q=b.rect(3,yy,n*12+2,2); b.put(q,'wood',np.where(b.Y==yy,4.8,2.8)); b.edge(q)
    for i in range(n+1): q=b.rect(2+i*12,2,4,14); b.put(q,'wood',np.where(b.X==2+i*12,5.2,3.4)); b.edge(q)
    return b
add('fence',fence().crop())
# 물레방아: 회전 프레임
def wheel(k):
    b=S(50,54); cx,cy=22,26; a0=k/6*math.pi/4
    d=np.hypot((b.X-cx)/.62,b.Y-cy)
    for off,dk in ((5,-1.4),(0,0)):
        d=np.hypot((b.X-cx-off)/.62,b.Y-cy); q=(d<=23)&(d>=18.5); b.put(q,'wood',3.6+dk-(b.X-cx)*.05); b.edge(q)
        for i in range(8):
            a=a0+i*math.pi/4; L=b.line([(cx+off,cy),(cx+off+math.cos(a)*19*.62,cy+math.sin(a)*19)],2); b.put(L,'wood',3.0+dk)
        if off:
            for i in range(8):
                a=a0+i*math.pi/4; x,y=cx+math.cos(a)*22*.62,cy+math.sin(a)*22; q=b.rect(int(x)-2,int(y)-2,11,4); b.put(q,'wood',np.where(b.Y==int(y)-2,5,3)); b.edge(q)
    h=b.ell(cx+1,cy,4,5); b.put(h,'steel',3.4); b.edge(h); return b
for k in range(6): SP[f'wheel{k}']=(wheel(k),22,48)
def cart():
    b=S(26,24); q=b.poly([(3,8),(22,8),(20,18),(5,18)]); b.put(q,'steel',3.2-(b.X-3)*.08-(b.Y==8)*-1.6); b.edge(q)
    for x,y,h in ((7,8,5),(12,8,8),(17,8,5)): c=b.poly([(x-3,y),(x,y-h),(x+3,y)]); b.put(c,'quartz',4.4-(b.X-x)*.6); b.edge(c)
    for x in (7,17): w=b.ell(x,19,2.6,2.6); b.put(w,'steel',1.6); b.edge(w)
    return b.crop()
add('cart',cart())
def cat(fr):
    b=S(24,20); f,d=(236,164,84),(204,120,60)
    def r(x,y,w,h,c): b.flat(b.rect(x,y,w,h),c)
    if fr<2:   # 앉은 고양이
        r(8,9,8,8,f); r(8,11,2,1,d); r(13,13,3,1,d); r(7,4,10,7,f); r(7,2,2,2,f); r(15,2,2,2,f); r(11,4,2,2,d); r(9,7,1,2 if fr==0 else 1,(48,32,44)); r(14,7,1,2 if fr==0 else 1,(48,32,44)); r(11,9,2,1,(250,140,140)); r(16,13+fr,4,2,f); r(19,10+fr,2,4,d); r(8,16,3,1,(255,240,220)); r(13,16,3,1,(255,240,220))
    else:      # 걷기
        o=fr-2; r(5,9,11,5,f); r(8,9,1,4,d); r(11,9,1,4,d); r(14,5,7,7,f); r(14,3,2,2,f); r(19,3,2,2,f); r(18,8,1,1,(48,32,44)); r(20,9,1,1,(250,140,140)); r(2,5,2,6,d); r(3,9,2,2,f)
        for i,x in enumerate((5,8,12,14)): r(x+((i+o)%2),14,2,3,f if i%2 else d)
    b.outline((60,38,50)); return b
for k in range(4): SP[f'cat{k}']=(cat(k),12,17)
def bird(fr):
    b=S(14,12); c=R['blue']
    q=b.ell(6.5,7,4,3); b.flat(q,c[4]); b.flat(b.rect(9,4,3,3),c[4]); b.px(11,5,(30,24,40)); b.px(12,6,R['gold'][3]); b.flat(b.rect(5,8,3,2),(255,246,236))
    if fr: b.flat(b.poly([(3,6),(6,0),(8,5)]),c[3])
    else: b.flat(b.poly([(3,6),(4,10),(8,6)]),c[2])
    b.flat(b.rect(1,6,2,2),c[2]); b.outline((38,40,72)); return b
SP['bird0']=(bird(0),6,10); SP['bird1']=(bird(1),6,10)
for k in chars.K:
    for dr in 'dsu':
        for fr in range(4):
            if fr==2: continue
            SP[f'{k}_{dr}{fr}']=(chars.animal(k,dr,fr),13,31)
    for dr in 'ds':
        for fr in range(4):
            if fr==2: continue
            SP[f'{k}_{dr}{fr}c']=(chars.animal(k,dr,fr,True),13,31)
for n in chars.ICONS: SP['i_'+n]=(chars.icon(n),12,12)
def logs():
    b=S(40,30)
    for x,y in ((3,15),(13,15),(23,15),(8,7),(18,7)):
        q=b.rect(x+4,y,9,10); b.put(q,'wood',3.4-(b.Y-y)*.22); b.edge(q)
        o=b.ell(x+4.5,y+4.5,4.6,4.6); b.put(o,'sand',4.2-(np.floor(np.hypot(b.X-x-4.5,b.Y-y-4.5))%2)*1.5); b.edge(o)
    return b.crop()
def bench():
    b=S(36,24)
    for x in (4,27): q=b.rect(x,8,4,13); b.put(q,'wood',1.6); b.edge(q)
    for yy,h,t in ((3,3,4.6),(7,3,4.2),(12,4,5)): q=b.rect(2,yy,31,h); b.put(q,'wood',np.where(b.Y==yy,t+.6,t-1.2)); b.edge(q)
    return b.crop()
def bed(seed=3):
    b=S(48,26); q=b.ell(23.5,15,22,8.5); b.put(q,'wood',1.4+(h2(b.X//2,b.Y//2,2)-.5)*1.2); g=random.Random(seed)
    th=np.arctan2((b.Y-15)/8.5,(b.X-23.5)/22); rim=(((b.X-23.5)/23)**2+((b.Y-15)/9.5)**2<=1.08)&~(((b.X-23.5)/19.5)**2+((b.Y-15)/6.6)**2<=1); b.put(rim,'stone',4.4-((b.Y-15)/9)*1.2-((th*4.4)%1<.18)*2.4); b.edge(b.a[...,3]>0)
    for i in range(11):
        x=8+i*3; 
        for yy in ((12,17) if i%2 else (14,19)):
            c=['red','gold','violet','pink'][(i//3)%4]
            for k in range(4): b.px(x,yy-k,R['leaf'][3])
            b.px(x-1,yy-1,R['leaf'][4]); b.px(x+1,yy-2,R['leaf'][2])
            for a,d,t in ((0,-5,5),(-1,-4,4),(1,-4,3),(0,-4,5),(0,-3,2)): b.px(x+a,yy+d,R[c][t])
    return b.crop()
land.sprites(add,SP)
add('logs',logs()); add('bench',bench()); add('bed',bed())
# 도장 기념탑(고객사 특별 주문)과 조수 병아리
def monument(st):
    m=S(72,80); cx=36; K=stagekit
    def box(x,y,w,h,ramp,t): q=m.rect(x,y,w,h); m.put(q,ramp,np.where(m.Y==y,t+1.2,t)-(m.X-x)/max(w,1)*1.2); m.edge(q)
    if st==1: box(cx-14,66,28,8,'stone',4); box(cx-10,54,20,12,'stone',4.4); base=54
    elif st==2: box(cx-19,66,38,8,'stone',4); box(cx-14,58,28,8,'stone',4.4); box(cx-10,44,20,14,'cream',4.4); K.trim(m,cx-12,42,24,h=4); base=42
    else:
        q=m.ell(cx-.5,68,28,9); m.put(q,'stone',4.6-(m.X-4)/40); m.edge(q)
        w=m.ell(cx-.5,66,23,6); m.put(w,'blue',np.where((m.X+m.Y*3)%9<2,5.6,3.8)); m.edge(w,R['stone'][1])
        box(cx-9,48,18,18,'stone',4.6); K.trim(m,cx-12,46,24,h=4)
        for x in (cx-18,cx+17):
            for k,(dx,dy) in enumerate(((0,0),(0,-3),(1,-5),(1 if x>cx else -1,-7),(-1,-2))):
                m.flat(m.rect(x+dx,60+dy,2,2),R['glass'][6])
        base=46
    if st==1:
        d=np.hypot(m.X-cx+.5,m.Y-(base-11)); q=d<=11; m.put(q,'gold',5-(m.X-cx+m.Y-base+11)*.12,glow=False); m.edge(q)
        m.put((d<=7.6)&(d>6.2),'gold',2.6); K.star(m,cx,base-11,6)
    else:
        r=13 if st==2 else 14; y=base-r-3
        box(cx-3,y+r-2,6,base-(y+r-2),'gold',4)
        chip=m.rect(cx-r+2,y-r+2,2*r-4,2*r-4)
        for k in range(4):
            a=cx-r+5+k*((2*r-11)//3)
            for pin in (m.rect(a,y-r-1,2,3),m.rect(a,y+r-2,2,3),m.rect(cx-r-1,y-r+5+k*((2*r-11)//3),3,2),m.rect(cx+r-2,y-r+5+k*((2*r-11)//3),3,2)): m.put(pin,'steel',5); m.edge(pin)
        m.put(chip,'gold',4.6-(m.X-cx+m.Y-y)*.08); m.edge(chip)
        core=m.rect(cx-r+6,y-r+6,2*r-12,2*r-12); m.put(core,'slate',2.6-(m.X-cx+m.Y-y)*.05); m.edge(core); K.star(m,cx,y,7)
    if st>=2:
        for sx,c in ((-1,'red'),(1,'teal')):
            x=cx+sx*(19 if st==2 else 25); p=m.rect(x,34,2,32 if st==2 else 30); m.put(p,'wood',3); m.edge(p)
            f=m.poly([(x+(2 if sx>0 else 0),35),(x+(12 if sx>0 else -10),39),(x+(2 if sx>0 else 0),44)]); m.put(f,c,4.2); m.edge(f)
    if st==3: K.star(m,cx,9,7); [K.spark(m,x,y) for x,y in ((14,20),(58,18),(10,46),(62,50))]
    for i,x in enumerate(range(cx-(12,17,22)[st-1],cx+(13,18,23)[st-1],7)):
        y=75 if st<3 else 77; q=m.ell(x,y-1,2.6,2.2); m.put(q,['red','pink','violet','gold'][i%4],4.4); m.edge(q); m.px(x,y-1,R['gold'][6])
    return m
def chick(f):
    k=S(18,18); b=k.ell(8.5,11,5.6,4.8); k.put(b,'amber',5.2-(k.X-5)*.18-(k.Y-9)*.2)
    h=k.ell(9.5,7-f,4.6,4.4); k.put(h,'amber',5.6-(k.X-7)*.16-(k.Y-5+f)*.18); k.edge(b|h)
    hat=k.ell(9.5,4.6-f,4.4,3)&(k.Y<5-f); k.put(hat,'teal',4.6); k.edge(hat); brim=k.rect(5,5-f,10,1); k.flat(brim,R['teal'][2])
    k.flat(k.rect(9,7-f,1,2),OUT); k.flat(k.rect(12,7-f,1,2),OUT)
    k.flat(k.rect(13,9-f,3,2),R['fire'][2]); k.flat(k.rect(6,11,3,2),R['amber'][2])
    for x in ((6,10) if f==0 else (7,11)): k.flat(k.rect(x,15,1,2),R['fire'][1]); k.flat(k.rect(x,17,2,1),R['fire'][1])
    return k
for i in (1,2,3): add('mon%d'%i,monument(i),36,76)
for f in (0,1): add('chick%d'%f,chick(f),8,17)
# ---------- 아틀라스 ----------
def pack(items,Wt=2048):
    items=sorted(items,key=lambda k:-k[1].h); x=y=rh=0; pos={}
    for n,o in items:
        if x+o.w+1>Wt: x=0;y+=rh+1;rh=0
        pos[n]=(x,y); x+=o.w+1; rh=max(rh,o.h)
    im=Image.new('RGBA',(Wt,y+rh+1),(0,0,0,0)); 
    for n,o in items: im.paste(o.img(),pos[n])
    return im,pos
items=[(n,v[0]) for n,v in SP.items()]
if 0: pass
for n,v in []:
    if v[0].g[...,3].any() and not n.startswith('i_'):
        g=S(v[0].w,v[0].h); g.a=v[0].g.copy(); items.append((n+'_g',g))
im,pos=pack(items); im.save('atlas.png'); s.img().save('base.png')
sizes={n:o for n,o in items}
J={n:[*pos[n],sizes[n].w,sizes[n].h,*( (SP[n][1],SP[n][2]) if n in SP else (SP[n[:-2]][1],SP[n[:-2]][2]))] for n,_ in items}
json.dump(dict(W=W,H=H,sp=J,lit=LIT1,foot=FOOT,trees=[[round(x),round(y),k] for x,y,k in TR],bush=[[round(x),round(y),k] for x,y,k in BU],wrock=WR,signs=SIGNS,lily=LY,deco=DECO,riv=[[round(float(a[0]),1),round(float(a[1]),1),round(float(b),1)] for a,b in zip(C[::3],Wd[::3])]),open('world.json','w'),separators=(',',':'),default=int)
print(len(TR),len(BU),im.size)
