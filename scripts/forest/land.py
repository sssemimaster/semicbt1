"""포토부터 패키징까지의 땅. 공정마다 지형, 흙, 길, 나무가 다름
포토 = 은행나무 숲과 언덕, 식각 = 바위 협곡, 증착·이온주입 = 눈 고원, 금속 배선 = 호수, EDS = 벚꽃 온천 마을, 패키징 = 바닷가 항구"""
from kit import *
R.update(
 ginkgo=[(96,54,40),(156,90,40),(206,138,44),(236,182,56),(250,212,84),(255,234,130),(255,249,196)],
 maple=[(84,32,46),(134,46,46),(184,70,46),(218,102,52),(240,142,70),(253,186,108),(255,222,164)],
 agrass=[(112,118,56),(130,138,58),(152,158,62),(174,178,70),(200,200,90),(226,222,124)],
 clay=[(146,90,66),(170,110,76),(192,132,90),(211,154,106),(228,178,128),(243,205,156)],
 redrock=[(62,32,46),(102,50,56),(144,74,62),(182,102,74),(212,136,94),(234,172,124),(250,212,164)],
 snow=[(146,174,208),(176,200,226),(203,221,238),(224,237,247),(241,248,253),(255,255,255)],
 icerock=[(42,50,84),(68,86,126),(98,122,160),(134,160,192),(172,196,218),(208,226,240),(242,250,255)],
 lakeg=[(54,112,84),(66,134,88),(82,156,92),(102,176,98),(130,198,108),(168,218,124)],
 spring=[(90,142,84),(106,162,90),(126,182,98),(148,198,108),(176,216,124),(206,232,150)],
 spine=[(24,42,66),(34,62,82),(46,86,100),(72,120,130),(186,210,228),(230,242,250),(255,255,255)],
 reed=[(60,56,44),(104,96,54),(146,140,68),(182,178,88),(212,206,116),(236,230,158),(250,246,206)],
 beach=[(210,170,116),(224,188,132),(238,208,154),(247,222,174),(252,235,196),(255,247,222)],
 plank=[(74,46,46),(110,70,56),(146,98,68),(180,128,84),(208,158,106),(232,190,138),(248,220,176)],
)
Y0=862          # 여기서부터 새 땅
H=3460
# 경계
rimE=lambda x:1232+8*np.sin(x/41.0)+5*np.sin(x/17.0+1)          # 협곡 위 가장자리
rimM=lambda x:1972+7*np.sin(x/36.0+2)+4*np.sin(x/14.0)           # 호수 위 얼음 절벽
hE,hM=92,46
STE=(243,30); STM=(226,30)     # 두 절벽의 계단 (x, 폭)

def paint(s,rng,dist,cr,PMold):
    """s 의 y>=Y0 를 새로 칠함. 물 자리와 막힌 자리, 놓을 것을 돌려줌"""
    W,HH=s.w,s.h; X,Y=s.X,s.Y
    n8=noise(W,HH,9,105); n20=noise(W,HH,24,106); n5=noise(W,HH,5,107); n40=noise(W,HH,52,108); hx=h2(X,Y,3); nw=(n20-.5)*46+(n8-.5)*16
    Bm=np.zeros((HH,W),np.int8)
    Bm[Y>Y0+22+nw*.9]=1; Bm[Y>rimE(X)]=2; Bm[Y>1606+nw*1.1]=3; Bm[Y>rimM(X)]=4; Bm[Y>2352+nw*.6]=5; Bm[Y>2872+nw*.8]=6
    new=Bm>0
    G={1:('agrass',1.9),2:('clay',2.4),3:('snow',3.3),4:('lakeg',2.0),5:('spring',2.1),6:('beach',2.9)}
    for k,(r,b) in G.items():
        q=Bm==k
        t=b+(n20-.5)*2.2+(n8-.5)*1.2+(hx-.5)*.5+(n40-.5)*1.0
        if k==2: t=2.5+(n20-.5)*1.6+(n8-.5)*.9+(hx-.5)*.7+np.where(np.sin((Y+n20*40)/5.2)>.86,-.7,0)
        if k==3: t=3.5+(n40-.5)*2.4+(n20-.5)*1.4+(n5-.5)*.4
        s.put(q,r,np.clip(t,.5,4.6 if k==3 else 3.7))
    # 경계에 섞이는 점
    for k,r in ((1,'agrass'),(3,'snow'),(5,'spring'),(6,'beach')):
        e=dil8(dil8(dil8(Bm==k)))&(Bm==k-1)&(h2(X//2,Y//2,k)>.55); s.put(e,r,2.2)
    # ---------- 언덕과 절벽 ----------
    MASK={}
    xl=lambda y:250+26*np.exp(-((y-1010)/70.0)**2)*0+14*np.sin(y/31.0)
    hill=(X>xl(Y))&(Y>930)&(Y<1092+6*np.sin(X/27.0)+3*np.sin(X/11.0)-np.clip((284-X)/30.0,0,1)**2*70)
    ledge=(X>290+8*np.sin(Y/13.0))&(Y>1700)&(Y<1800+5*np.sin(X/23.0)-np.clip((326-X)/34.0,0,1)**2*56)
    terr=(X>262+7*np.sin(Y/15.0))&(Y>2540)&(Y<2640+5*np.sin(X/25.0)-np.clip((300-X)/36.0,0,1)**2*60)
    rock_=np.zeros((HH,W),bool); eave=[]
    def cliff(top,hf,ramp,seed,style='b',lo=0,hi=W,cw=13,ch=20,base=3.3):
        f=np.zeros((HH,W),bool); rel=np.zeros((HH,W)); edge=[]
        for x in range(lo,hi):
            c=np.where(top[:-1,x]&~top[1:,x])[0]
            for y0 in c:
                h=int(hf(x,y0)); 
                if h<=0: continue
                f[y0+1:y0+1+h,x]=True; rel[y0+1:y0+1+h,x]=np.arange(1,h+1); edge.append((x,int(y0),h))
        if style=='b': boulders(s,f,ramp,seed,cw=cw,ch=ch,base=base)
        else:
            b=rel+4*np.sin(X/27.0+seed)+(n20-.5)*10+(n8-.5)*4; j=np.floor(b/8.0).astype(int); fy=b-j*8
            cwv=11+(h2(j,0,seed)*12); i=np.floor((X+h2(j,1,seed)*30)/cwv).astype(int); fx=(X+h2(j,1,seed)*30)-i*cwv
            t=base+(h2(j,3,seed)-.5)*2.2+(h2(i,j,seed+1)-.5)*1.3-(fx/cwv-.5)*1.1+(h2(X//2,Y,seed)-.5)*.6
            t=np.where(fy<1.2,t+1.1,t); t=np.where(fy>6.8,t-1.7,t); t=np.where(fx<1.2,t-1.5,t)
            s.put(f,ramp,np.clip(t,.4,6))
        bot=f&~np.roll(f,-1,0); lowp=f&~np.roll(f,-5,0); s.shade(lowp,(.74,.72,.84))
        s.flat(np.roll(bot,1,0)&~f,OUT)
        sh=np.zeros_like(f)
        for k in range(2,8): sh|=np.roll(bot,k,0)
        s.shade(sh&~f,(.78,.80,.90)); eave.extend((x,y0,h,ramp) for x,y0,h in edge); return f
    f1=cliff(hill,lambda x,y:np.clip((y-985)/50.0,0,1)*36,'rock',131)
    f2=cliff((Y<rimE(X))&(Y>1100),lambda x,y:hE,'redrock',133,'s')
    f3=cliff(ledge,lambda x,y:np.clip((y-1735)/36.0,0,1)*28,'icerock',135,cw=12,ch=16)
    f4=cliff((Y<rimM(X))&(Y>1880),lambda x,y:hM,'icerock',137,cw=14,ch=26)
    f5=cliff(terr,lambda x,y:np.clip((y-2580)/30.0,0,1)*22,'stone',139,cw=11,ch=11,base=3.6)
    CL=f1|f2|f3|f4|f5
    # 절벽 위 처마: 풀, 눈
    for x,y0,h,ramp in eave:
        b=int(Bm[max(0,y0-3),x]); g={1:'agrass',2:'clay',3:'snow',4:'lakeg',5:'spring'}.get(b,'grass')
        L=int((3+2.4*abs(math.sin(x*.45))+rng.choice([0,0,1,2]))*min(1,h/12))
        if g=='snow': L=int(L*1.5)
        for j in range(-4,L): s.px(x,y0+j,R[g][5 if j<-2 and g=='snow' else 4 if j<-1 else 3 if j<0 else 2 if j<L-2 else 1])
        if L>1: s.px(x,y0+L,{'snow':(92,116,158),'clay':R['redrock'][1]}.get(g,R['leaf'][0]))
    # 고드름
    for x,y0,h,ramp in eave:
        if ramp=='icerock' and h>20 and rng.random()<.2:
            for j in range(rng.randrange(4,11)): s.px(x,y0+6+j,R['snow'][5 if j<3 else 3])
    # 옆으로 도는 언덕 가장자리
    for m_,r_ in ((hill,'rock'),(ledge,'icerock'),(terr,'stone')):
        q=(~m_)&np.roll(m_,-1,1)&(Y>{'rock':985,'icerock':1742,'stone':2580}[r_])&~CL; s.shade(q|np.roll(q,-1,1)|np.roll(q,-2,1),(.86,.88,.9))
    # ---------- 길 ----------
    P=[([(246,820),(238,880),(212,936),(196,1006),(214,1062),(250,1120),(258,1180),(258,1226)],8.5),([(196,1006),(150,1020),(100,1018)],7.5),([(236,1100),(262,1136),(300,1142),(330,1140)],7),
       ([(330,1140),(330,1080),(334,1074)],7),([(256,1186),(190,1196),(130,1194)],7.5),
       ([(258,1322),(256,1370),(256,1400)],9),([(256,1342),(190,1352),(120,1350)],8),([(256,1476),(262,1540),(272,1600),(262,1660),(246,1730),(242,1800),(240,1880),(240,1966)],8.5),([(264,1580),(310,1580),(352,1577)],7.5),
       ([(250,1716),(200,1730),(130,1728)],7.5),([(246,1752),(296,1784),(370,1784)],7.5),([(240,1922),(200,1930),(150,1928)],7.5),
       ([(241,2016),(240,2040)],9),([(240,2320),(248,2380),(240,2440),(228,2514),(236,2572),(262,2640),(290,2676),(306,2700)],8.5),([(230,2512),(180,2520),(122,2518)],8),([(244,2590),(300,2624),(368,2622)],8),([(290,2676),(262,2722),(210,2758),(130,2760)],8),([(296,2690),(350,2716),(410,2712)],8),
       ([(240,2322),(190,2330),(150,2328)],8),
       ([(410,2712),(436,2770),(430,2850),(426,2930),(420,3000)],8.5),([(420,3000),(380,3008),(330,3008),(240,3022),(120,3026)],8),([(238,3022),(236,3060),(236,3130),(236,3194)],8.5),([(236,3194),(190,3192),(140,3190)],8),([(236,3194),(300,3196),(352,3196),(420,3200)],8)]
    pd=np.full((HH,W),1e9)
    for p,w in P: pd=np.minimum(pd,dist(cr(p),w))
    pd=pd+(n8-.5)*6+(n5-.5)*3
    PM=(pd<0)&~CL&(Y>Y0-40)
    PM0=PM    # 나무를 심는 자리 계산은 옛 길 모양 그대로 (바꾸면 전체 배치가 섞인다)
    # 벚꽃 마을 길: 선로 옆으로 곧게 나란히
    OLD={(240,2320),(230,2512),(244,2590),(290,2676),(296,2690),(410,2712)}
    Q=[(p,w) for p,w in P if p[0] not in OLD]+[([(240,2320),(250,2358),(250,2500),(250,2640),(260,2678),(282,2698),(306,2700)],8.5),
       ([(250,2512),(180,2520),(122,2518)],8),([(250,2590),(262,2620),(300,2624),(368,2622)],8),([(250,2674),(248,2728),(232,2756),(180,2760),(130,2760)],8),
       ([(282,2698),(340,2698),(400,2698),(430,2712),(442,2752),(442,2850),(442,2950),(432,2996),(420,3000)],8)]
    pd=np.full((HH,W),1e9)
    for p,w in Q: pd=np.minimum(pd,dist(cr(p),w))
    pd=pd+(n8-.5)*6+(n5-.5)*3
    PM=(pd<0)&~CL&(Y>Y0-40)
    zone=np.where(Bm==0,1,Bm)
    ins=np.clip((pd+3.5)/3.5,0,1)
    for k,(r,b) in {1:('sand',2.9),2:('clay',4.0),3:('snow',1.7),4:('sand',3.4)}.items():
        q=PM&(zone==k); s.put(q,r,np.clip(b+(n8-.5)*1.4+(h2(X,Y,8)-.5)*1.1-ins*(1.5 if k!=3 else .9),.2,5))
    e=dil(PM)&~PM&~CL
    for k,r in {1:'agrass',2:'clay',3:'snow',4:'lakeg'}.items(): s.put(e&(zone==k),r,np.where(h2(X,Y,2)>.4,.6,1.4))
    # 온천 마을은 돌을 깐 길
    q=PM&(zone>=5); jj=np.floor((Y+n8*3)/7).astype(int); wv=9+(h2(jj,0,5)*7); ii=np.floor((X+h2(jj,1,5)*20)/wv).astype(int); fx=(X+h2(jj,1,5)*20)-ii*wv; fy=(Y+n8*3)-jj*7
    t=4.2+(h2(ii,jj,6)-.5)*1.6-ins*.8; t=np.where((fx<1.1)|(fy<1.1),1.9,t); t=np.where((fy>=1.1)&(fy<2.2)&(fx>=1.1),t+.5,t); s.put(q&(zone==5),'stone',np.clip(t,1.2,5.4)); s.put(q&(zone==6),'cream',np.clip(t-.2,1.4,5.2)); s.put(e&(zone==5),'spring',np.where(h2(X,Y,2)>.4,.4,1.2)); s.put(e&(zone==6),'beach',np.where(h2(X,Y,2)>.4,.4,1.4))
    for _ in range(1500):
        x,y=rng.randrange(W-6),rng.randrange(Y0,HH-4)
        if not(PM[y,x] and pd[y,x]<-3): continue
        z=zone[y,x]
        if z in(1,2,4):
            w=rng.choice([2,3,3,4]); r='sand' if z!=2 else 'clay'
            for i in range(w): s.px(x+i,y,R[r][5]); s.px(x+i,y+1,R[r][2])
        elif z==3 and rng.random()<.35:   # 발자국
            for a,b in ((0,0),(4,3)): s.flat(s.rect(x+a,y+b,2,2),R['snow'][0]); s.px(x+a,y+b-1,R['snow'][1])
    # 계단
    def stairs(x,y,w,h,ramp='stone',cap=None):
        for yy in range(y,y+h):
            k=(yy-y)%6; q=s.rect(x,yy,w,1); u=(X-x)/w; s.put(q,ramp,[5.4,4.6,4.1,3.7,2.2,1.2][k]-u*.8+(h2(X//9,Y//6,3)-.5)*.8)
        for sx in (x-7,x+w): q=s.rect(sx,y-5,7,h+8); s.put(q,ramp,np.where(Y<y,5.4,3.4)-(X-sx)*.25-((Y-y)%10==9)*1.6); s.edge(q)
    stairs(STE[0],int(rimE(258))-1,STE[1],hE+3,'redrock'); stairs(STM[0],int(rimM(241))-1,STM[1],hM+3,'icerock'); stairs(315,1090,28,39,'stone')
    # ---------- 물 ----------
    WAT=np.zeros((HH,W),bool)
    pond=(((X-404)/50.0)**2+((Y-1176)/17.0)**2+(n8-.5)*.5)<1
    st=dist(cr([(410,1180),(410,1206),(408,1244)]),12)+(n8-.5)*5<0
    creek=dist(cr([(408,1316),(404,1352),(352,1394),(256,1426),(160,1440),(70,1476),(-30,1496)]),15)+(n8-.5)*8<0
    creek&=(Y>rimE(X)+hE-6)
    WAT|=((pond|st)&(Y<rimE(X)+2))|creek
    north=2046+9*np.sin(X/39.0)+6*np.sin(X/16.0+1)+np.clip((50-X)/50.0,0,1)*-16; south=2298+12*np.sin(X/52.0+1)+6*np.sin(X/19.0)+np.where(X>300,(X-300)*.10,0)
    isl=(((X-106)/78.0)**2+((Y-2128)/33.0)**2+(n8-.5)*.34)<1
    pen=(((X-140)/118.0)**2+((Y-2318)/46.0)**2+(n8-.5)*.3)<1
    lake=(Y>north)&(Y<south)&~isl&~pen
    WAT|=lake
    spa=((((X-306)/50.0)**2+((Y-2470)/22.0)**2+(n8-.5)*.24)<1)|((((X-388)/34.0)**2+((Y-2444)/15.0)**2+(n8-.5)*.24)<1)
    WAT|=spa
    shore=3246+8*np.sin(X/44.0+.6)+4*np.sin(X/17.0); isle=(((X-66)/46.0)**2+((Y-3334)/17.0)**2+(n8-.5)*.3)<1
    sea=(Y>shore)&~isle; WAT|=sea
    def sh(m,k): o=np.zeros_like(m); o[k:]=m[:-k]; return o
    LAKE=WAT&(Y>1900)&(Y<2360); CR=WAT&(Y<1600); SPA=WAT&(Y>2360)&(Y<2900)
    b1=CR&~sh(CR,11); boulders(s,b1&(Y<rimE(X)),'rock',141,cw=9,ch=10); boulders(s,b1&(Y>rimE(X)),'redrock',142,cw=10,ch=12)
    b2=LAKE&~sh(LAKE,6); boulders(s,b2,'rock',143,cw=9,ch=8,base=3.4)
    b3=SPA&~sh(SPA,4); s.put(b3,'stone',1.6+hx)
    bank=b1|b2|b3; s.shade(bank&~sh(WAT,2),(.84,.86,.84)); WATER=WAT&~bank
    # 물가
    def beach(m,lo,hi,r,k):
        b=(~WAT)&(sh(m,3)|sh(m,k)|np.roll(sh(m,3),3,1)|np.roll(sh(m,3),-3,1))&(Y>lo)&(Y<hi)&~CL&(n8>.12); s.put(b&~PM,r,np.clip(3.8+(h2(X,Y,9)-.5)*1.2-sh(m,2)*1.4,0,5)); return b
    bea=beach(LAKE,2060,2400,'sand',9)|beach(CR&(Y>rimE(X)),1300,1600,'clay',5)
    wet=(Y>shore-9+n8*5)&~WAT&(Y>3200); s.put(wet&~isle,'beach',np.clip(.2+(n8-.5)*1.4+(Y<shore-6)*1.2,0,2)); ig=isle|dil(isle); boulders(s,(isle|sh(isle,6))&(Y>3318),'stone',151,cw=11,ch=10,base=3.4); s.put(isle&(Y<3336)&((((X-66)/40.0)**2+((Y-3328)/10.0)**2)<1),'spring',2.4+hx); WAT&=~(isle|sh(isle,6)); WATER&=WAT
    s.shade(dil(WATER)&~WATER&bank,(.55,.55,.72)); sd=(~WAT)&dil(WAT)&~bea&(Y>Y0); s.put(sd,'rock',1.4+hx*2)
    g=random.Random(5)
    for cx_,cy_,rx,ry in ((306,2468,53,25),(388,2442,37,18)):   # 온천 가장자리 돌
        n=int((rx+ry)*.62)
        for i in range(n):
            a=i/n*6.283; x,y=cx_+math.cos(a)*(rx+1),cy_+math.sin(a)*(ry+1); r=g.uniform(4.2,6.6); q=s.ell(x,y,r,r*.72); s.put(q,'stone',3.6-(X-x)/r*1.0-(Y-y)/r*1.4+(g.random()-.5)); s.edge(q); WATER&=~dil(q); WAT&=~dil(q)
    # ---------- 나무 길(호수) ----------
    BD=np.zeros((HH,W),bool)
    def boards(x,y,w,h,vert):
        q=s.rect(x,y,w,h); j=((Y-y)//5 if vert else (X-x)//5); fy=((Y-y)%5 if vert else (X-x)%5)
        for px_,py_ in ([(x+2,y+h),(x+w-6,y+h)] if not vert else [(x,y+k) for k in range(18,h,34)]+[(x+w-4,y+k) for k in range(18,h,34)]):
            p=s.rect(px_-(1 if vert else 0),py_-6 if vert else py_,5,8); s.put(p,'plank',np.where(X==px_,3,1.2)); s.edge(p); BD[p|dil(p)]=1
        s.put(q,'plank',np.where(fy==4,1.4,np.where(fy==0,5,4.0))-(h2(j,x,3)-.5)*1.3); s.edge(q); low=s.rect(x,y+h,w,3); s.put(low,'plank',1.2); s.edge(low|q); BD[dil(low|q)]=1
        rl=(s.rect(x,y,2,h)|s.rect(x+w-2,y,2,h)) if vert else (s.rect(x,y,w,1)|s.rect(x,y+h-1,w,1)); s.put(rl,'plank',5.4)
    boards(229,2034,24,150,True); boards(229,2222,24,86,True); boards(168,2122,60,16,False); boards(254,2150,34,16,False)
    boards(284,2116,146,62,False)       # 도금소 마루
    boards(244,1398,24,62,True)         # 협곡 다리
    boards(158,2150,22,12,False); boards(186,2262,24,13,False)
    boards(262,3230,26,112,True); boards(236,3336,78,18,False)       # 항구
    # 꼬마 기차 선로
    tp=[]; r_=16
    for x in range(420,44+r_,-1): tp.append((x,3052,0,1))
    for a in range(0,91,3): t_=math.radians(a); tp.append((44+r_-math.sin(t_)*r_,3052+r_-math.cos(t_)*r_,-math.sin(t_),-math.cos(t_)))
    for y in range(3052+r_,3214-r_): tp.append((44,y,1,0))
    for a in range(0,91,3): t_=math.radians(a); tp.append((44+r_-math.cos(t_)*r_,3214-r_+math.sin(t_)*r_,-math.cos(t_),math.sin(t_)))
    for x in range(44+r_,452): tp.append((x,3214,0,1))
    TR_=np.zeros((HH,W),bool)
    for i,(x,y,nx,ny) in enumerate(tp):
        if i%7==0: q=s.line([(x-nx*8,y-ny*6),(x+nx*8,y+ny*6)],3); s.flat(dil(q),(96,66,58)); s.put(q,'plank',3.4); TR_|=dil(q)
    for sg in (-1,1):
        for x,y,nx,ny in tp: a,b=int(round(x+nx*5*sg)),int(round(y+ny*3.4*sg)); s.px(a,b+1,(58,52,74)); s.px(a,b,R['steel'][4]); TR_[b:b+2,a]=1
    WATER&=~BD; WAT&=~BD
    # 장식: 낙엽, 꽃잎, 마른 풀, 꽃
    blk=WAT|CL|BD|dil8(TR_)
    free=~blk&~PM&~bea
    def tuft(x,y,k,r,b):
        for i in range(-k,k+1):
            hh=k+1-abs(i)+rng.choice([0,1])
            for j in range(hh):
                if 0<=x+i<W and 0<=y-j<HH and not blk[y-j,x+i]: s.px(x+i,y-j,R[r][min(5,b-1+(j*2)//max(1,hh-1)+(1 if i<0 else 0))])
    for _ in range(1500):
        x,y=rng.randrange(4,W-4),rng.randrange(Y0+10,HH-4); z=Bm[y,x]
        if not free[y,x] or z==0: continue
        if z==1:
            if rng.random()<.35: tuft(x,y,rng.choice([1,2,2]),'agrass',2)
            else:
                c=rng.choice(['ginkgo','ginkgo','maple'])
                for _ in range(rng.randrange(2,7)): a,b=int(x+rng.gauss(0,7)),int(y+rng.gauss(0,4)); s.px(a,b,R[c][5]); s.px(a+1,b,R[c][4]); s.px(a,b+1,R[c][3])
        elif z==2:
            if rng.random()<.3: tuft(x,y,rng.choice([1,2]),'reed',2)
            elif rng.random()<.5:
                q=s.ell(x,y,rng.uniform(1.4,3.4),rng.uniform(1,2)); s.put(q,'redrock',4.4-(Y-y)*.9-(X-x)*.4); s.shade(s.rect(x-1,y+2,4,1),(.75,.72,.8))
            else:
                for i in range(rng.randrange(4,11)): s.px(x+i,y+(i//4),R['clay'][1])
        elif z==3:
            if rng.random()<.5:
                w=rng.randrange(5,14)
                for i in range(w): s.px(x+i,y-int(1.6*math.sin(i/w*3.14)),R['snow'][5]); s.px(x+i,y+1-int(1.6*math.sin(i/w*3.14)),R['snow'][1])
            elif rng.random()<.25: tuft(x,y,1,'spine',2)
        elif z==4: tuft(x,y,rng.choice([1,2,2]),'lakeg',2)
        elif z==6:
            if y>3236: continue
            if rng.random()<.3 and y<3000: tuft(x,y,rng.choice([1,2,2]),'reed',3)
            elif rng.random()<.4:
                for i in range(rng.randrange(5,13)): s.px(x+i,y+int(1.2*math.sin(i/2.2)),R['beach'][0]); s.px(x+i,y+1+int(1.2*math.sin(i/2.2)),R['beach'][5])
            elif rng.random()<.3: s.px(x,y,(255,250,240)); s.px(x+1,y,(250,190,180)); s.px(x,y+1,(230,160,150))
        else:
            if rng.random()<.45: tuft(x,y,rng.choice([1,2]),'spring',2)
            else:
                for _ in range(rng.randrange(3,9)): a,b=int(x+rng.gauss(0,8)),int(y+rng.gauss(0,5)); s.px(a,b,R['pink'][rng.choice([4,5,5,6])]); s.px(a+1,b,R['pink'][rng.choice([3,4])])
    def flower(x,y,c):
        s.px(x,y-1,R[c][5]); s.px(x-1,y,R[c][5]); s.px(x+1,y,R[c][4]); s.px(x,y+1,R[c][3]); s.px(x,y,R['gold'][4]); s.px(x,y+2,R['leaf'][2])
    for _ in range(60):
        a,b=rng.randrange(W),rng.randrange(2010,2860); c=rng.choice(['cream','violet','blue','gold'] if b<2360 else ['pink','cream','pink','red'])
        for _ in range(rng.randrange(3,8)):
            x,y=int(a+rng.gauss(0,8)),int(b+rng.gauss(0,5))
            if 3<x<W-3 and Y0<y<HH-5 and free[y,x]: flower(x,y,c)
    # 언 연못
    ice=(((X-372)/66.0)**2+((Y-1878)/23.0)**2+(n8-.5)*.24)<1; q=dil8(dil8(ice)); s.put(q&~ice,'snow',np.where(Y<1878,1,5))
    s.put(ice,'glass',np.clip(4.4+(n20-.5)*1.6-np.where(((X+Y*2)%37)<3,-1.2,0)-(((X*1.0-372)/66)**2+((Y-1878)/23)**2)*.8,2.6,6))
    for pts in ([(330,1872),(352,1880),(370,1876),(396,1888)],[(352,1880),(348,1892)],[(384,1862),(396,1872),(420,1870)]): s.flat(s.line(pts,1)&ice,(236,248,252)); s.flat(np.roll(s.line(pts,1),1,0)&ice,R['glass'][3])
    blk|=ice
    return dict(WAT=WAT,WATER=WATER,PM=PM0,PM2=PM,CL=CL,B=Bm,blk=blk,new=new,bea=bea)

# ---------- 놓을 물건 ----------
def snowpine(seed,h): return pine(seed,h,'spine')
def bare(seed,h=46):
    """눈 덮인 겨울나무"""
    s=S(50,h+8); g=random.Random(seed)
    def br(x,y,a,l,w):
        x2,y2=x+math.cos(a)*l,y+math.sin(a)*l; s.put(s.line([(x,y),(x2,y2)],max(1,int(w))),'wood',2.4); s.put(np.roll(s.line([(x,y),(x2,y2)],1),-1,0)&(s.a[...,3]==0),'snow',5)
        if l>6:
            for d in (-.5,.45): br(x2,y2,a+d+g.uniform(-.2,.2),l*.72,w*.66)
    br(25,h+4,-1.57,14,5); s.outline((44,40,66)); return s.crop()
def hoodoo(seed,w,h):
    """층이 진 바위기둥"""
    s=S(w+14,h+10); g=random.Random(seed); cx=(w+14)/2; ph=g.random()*6
    b=s.Y+2*np.sin(s.X/5+ph); j=np.floor(b/7).astype(int); hw=w/2*(.66+.3*h2(j,0,seed))*(.56+.56*np.clip((s.Y-5)/h,0,1)); m=(np.abs(s.X-cx+h2(j,2,seed)*3-1.5)<hw)&(s.Y>5)&(s.Y<h+5)
    m|=s.ell(cx,9,w*(.34 if seed%2 else .42),6)
    t=3.7+(h2(j,3,seed)-.5)*2.2-(s.X-cx)/w*3.0+(h2(s.X//2,s.Y,seed)-.5)*.7; fy=b-j*7; t=np.where(fy<1.1,t+1,t); t=np.where(fy>5.8,t-1.5,t); s.put(m,'redrock',np.clip(t,.4,6)); s.outline(R['redrock'][0]); return s.crop()
def reeds(seed):
    s=S(34,34); g=random.Random(seed)
    for i in range(13):
        x=5+g.random()*24; h=g.uniform(12,24); l=g.uniform(-3,3); pts=[(x,31),(x+l*.4,31-h*.5),(x+l,31-h)]; s.put(s.line(pts,1),'reed' if i%3 else 'lakeg',3+g.random()*2)
        if i%3==1: q=s.rect(int(x+l)-1,int(31-h)-2,2,6); s.flat(q,(150,84,48)); s.px(int(x+l)-1,int(31-h)-2,(196,124,74))
    s.outline((40,66,60)); return s.crop()
def lily(seed):
    s=S(34,18); g=random.Random(seed)
    for x,y,r in ((9,9,6.5),(21,6,5),(24,12,5.4)):
        q=s.ell(x,y,r,r*.55); s.put(q,'leaf',4.2-(s.X-x)*.2); s.flat(s.line([(x,y),(x+r,y+1)],1)&q,R['leaf'][1]); s.edge(q,R['leaf'][0])
    if seed%2:
        for a,b,t in ((0,-3,6),(-2,-2,5),(2,-2,4),(-1,-1,5),(1,-1,5),(0,-1,6)): s.px(9+a,8+b,R['pink'][t])
        s.px(9,8,R['gold'][4])
    return s.crop()
def lampR():
    """온천 마을 꽃등"""
    s=S(26,50); q=s.rect(6,8,3,40); s.put(q,'cream',np.where(s.X==6,5,3)); s.edge(q); q=s.rect(5,8,14,3); s.put(q,'cream',np.where(s.Y==8,5.4,3.6)); s.edge(q)
    s.flat(s.rect(17,11,1,3),OUT); q=s.ell(17,20,5.6,5.6); s.put(q,'gold',6-np.hypot(s.X-15,s.Y-18)*.3,glow=True); s.edge(q); q=s.rect(14,13,7,3); s.put(q,'pink',4); s.edge(q)
    for x,y,c in ((4,30,'pink'),(9,33,'cream'),(5,36,'pink'),(9,28,'gold')): s.flat(s.rect(x,y,2,2),R[c][5])
    for x,y in ((7,31),(6,34),(8,37),(5,28)): s.px(x,y,R['leaf'][4]); s.px(x+1,y,R['leaf'][3])
    q=s.rect(4,45,7,3); s.put(q,'stone',4.4); s.edge(q); return s.crop()
def lampT():
    """협곡 횃불"""
    s=S(18,44)
    for a,b in (((3,42),(9,14)),((15,42),(9,14)),((9,42),(9,14))): s.flat(s.line([a,b],3),OUT); s.put(s.line([a,b],1),'wood',4)
    q=s.poly([(3,11),(15,11),(12,18),(6,18)]); s.put(q,'steel',2.2); s.edge(q); f=s.poly([(4,11),(6,4),(8,7),(10,0),(12,6),(14,11)]); s.put(f,'fire',5.6-(s.Y)*.28,glow=True); s.edge(f,(150,50,40)); return s.crop()
def lampS():
    s=S(20,44); q=s.rect(8,16,4,24); s.put(q,'steel',np.where(s.X<10,2.2,.6)); s.edge(q); q=s.rect(6,38,8,3); s.put(q,'steel',1.6); s.edge(q)
    g=s.rect(5,6,10,10); s.put(g,'gold',5.4-(s.Y-6)*.18,glow=True); s.edge(g); s.flat(s.rect(9,6,1,10),(120,80,60)); r=s.poly([(3,6),(7,2),(12,2),(16,6)]); s.put(r,'snow',np.where(s.Y<4,5,3)); s.edge(r); q=s.ell(9.5,41,8,2.4); s.put(q,'snow',4.4); return s.crop()
def snowman():
    s=S(34,42)
    for y,r in ((30,10),(16,7.4)): q=s.ell(16.5,y,r,r*.94); s.put(q,'snow',4.8-(s.X-16.5)/r*1.4-(s.Y-y)/r*1.6); s.edge(q,(70,86,124))
    q=s.rect(11,5,12,5); s.put(q,'red',4-(s.X-11)*.16); s.edge(q); q=s.rect(9,9,16,2); s.put(q,'red',2.6); s.edge(q)
    for x in (14,19): s.flat(s.rect(x,14,2,2),(40,34,52))
    s.put(s.line([(17,17),(24,18)],2),'gold',3); q=s.rect(9,21,16,3); s.put(q,'teal',4); s.edge(q); s.flat(s.rect(21,23,3,6),R['teal'][3])
    for y in (28,33): s.px(16,y,(50,44,66))
    for a,b in (((7,27),(1,21)),((26,27),(32,20))): s.put(s.line([a,b],1),'wood',2)
    return s.crop()
def barrel():
    s=S(20,24); q=s.rect(3,5,13,15)|s.ell(9,19,6.5,3); s.put(q,'plank',np.interp((s.X-3)/13,[0,.3,1],[3.4,4.8,1.8])); s.edge(q)
    for y in (8,16): s.flat(s.rect(3,y,13,1),(70,74,96))
    t=s.ell(9,5,6.5,2.8); s.put(t,'plank',5); s.edge(t); return s.crop()
def cube(ramp='glass'):
    s=S(26,26); a=s.poly([(2,8),(12,3),(23,8),(12,13)]); s.put(a,ramp,5.8); b=s.poly([(2,8),(12,13),(12,23),(2,18)]); s.put(b,ramp,4.4-(s.Y-8)*.06); c=s.poly([(12,13),(23,8),(23,18),(12,23)]); s.put(c,ramp,3-(s.Y-8)*.04); s.edge(a|b|c); s.flat(s.line([(5,11),(5,16)],1),(250,255,255)); return s.crop()
def gate():
    """온천 마을 꽃 아치"""
    s=S(118,82); g=random.Random(8)
    for x in (20,92): q=s.rect(x,30,6,48); s.put(q,'cream',np.where(s.X<x+2,5.4,3.4)); s.edge(q); q=s.rect(x-3,73,12,6); s.put(q,'stone',np.where(s.Y==73,5.4,3.4)); s.edge(q)
    d=np.hypot((s.X-58.5)/40,(s.Y-34)/26); q=(d<=1)&(d>=.84)&(s.Y<=34); s.put(q,'cream',4.8); s.edge(q)
    m=np.zeros(s.X.shape,bool)
    for i in range(44):
        a=3.1416*(i/43); x,y=58.5-math.cos(a)*37,34-math.sin(a)*24; r=g.uniform(4,6); q=s.ell(x+g.uniform(-1,1),y+g.uniform(-1,1),r,r*.85); m|=q; s.put(q,'leaf',3.6-(s.X-x)/r-(s.Y-y)/r*1.4)
    for x0 in (22,95):
        for i in range(5): x,y=x0+g.uniform(-3,3),40+i*6; r=4.6-i*.6; q=s.ell(x,y,r,r); m|=q; s.put(q,'leaf',3.4-(s.X-x)/r-(s.Y-y)/r*1.2)
    s.edge(m,R['leaf'][0]); ys,xs=np.where(ero(m))
    for _ in range(64):
        k=g.randrange(len(ys)); x,y=int(xs[k]),int(ys[k]); c=g.choice(['pink','pink','cream','red','gold'])
        for a,b,t in ((0,-1,6),(-1,0,5),(1,0,4),(0,1,4)): s.px(x+a,y+b,R[c][t])
        s.px(x,y,R['gold'][5])
    # 매단 이름판: 김 세 줄기
    for x in (44,72): s.flat(s.rect(x,16,1,12),OUT)
    q=s.rect(38,28,42,17)&~(s.rect(38,28,2,1)|s.rect(78,28,2,1)|s.rect(38,44,2,1)|s.rect(78,44,2,1)); s.put(q,'plank',np.where((s.Y-28)%6==5,3,4.8)); s.edge(q)
    for x in (49,58,67):
        for j in range(10): s.flat(s.rect(x+(1 if (j//2)%2 else 0),32+j,2,1),(255,250,236))
    return s
def archb():
    """뗏목이 아래로 지나가는 흰 난간 다리"""
    s=S(44,62); x,w=8,28; q=s.rect(x,6,w,46); fy=(s.Y-6)%5; bow=1-np.abs((s.Y-29)/23.0)
    s.put(q,'plank',np.where(fy==4,1.5,np.where(fy==0,5,3.8))+bow*.9-(h2((s.Y-6)//5,0,3)-.5)*1.1); s.edge(q)
    for sx in (x-4,x+w):
        r=s.rect(sx,0,4,50); s.put(r,'cream',np.where(s.X==sx,5.8,4)-((s.Y)%8==7)*1.6); s.edge(r)
        for yy in (0,22,44): p=s.rect(sx-1,yy,6,9); s.put(p,'cream',np.where(s.Y<yy+2,6,4.4)); s.edge(p); q=s.rect(sx,yy-2,4,2); s.put(q,'gold',4.8)
        for yy in (12,34): s.flat(s.rect(sx,yy,3,3),R['pink'][4]); s.px(sx+1,yy+1,R['gold'][5]); s.px(sx,yy+4,R['leaf'][3]); s.px(sx+2,yy+4,R['leaf'][4])
    return s
def hump(k,frame=0):
    """온천에 몸을 담근 동물"""
    s=S(26,22); f,d,m={'capy':((178,128,82),(122,86,62),(212,166,118)),'mon':((206,170,140),(140,96,80),(236,120,110))}[k]
    q=s.ell(12.5,13,7.4,7)&(s.Y<17); s.flat(q,f); s.edge(q&(s.Y<17)); s.flat(s.rect(6,16,13,1),(214,246,238)); s.flat(s.rect(4,17,17,1),(170,226,216))
    if k=='capy':
        s.flat(s.rect(8,11,9,5),m); s.flat(s.rect(9,11,7,2),d); s.flat(s.rect(8,9,2,1),(60,40,44)); s.flat(s.rect(15,9,2,1),(60,40,44))
        for x in (6,17): s.flat(s.rect(x,6,2,2),d)
        o=s.ell(12.5,4,3.2,2.9); s.flat(o,(240,150,54)); s.edge(o,(110,56,40)); s.px(11,3,(255,210,130)); s.flat(s.rect(12,0,2,1),(84,128,60))
    else:
        s.flat(s.rect(8,8,9,7),m); s.flat(s.rect(9,10,2,1),(60,40,44)); s.flat(s.rect(14,10,2,1),(60,40,44)); s.flat(s.rect(11,13,3,1),d); q=s.rect(8,3,9,4); s.flat(q,(250,250,250)); s.edge(q)
    return s
def palm(seed,h):
    s=S(66,h+22); g=random.Random(seed); lean=g.choice([-9,8]); bx=33-lean/2; 
    for y in range(16,h+18):
        k=(y-16)/(h+2); x=bx+lean*(1-k)**1.6; w=2.4+k*1.6
        for i in range(int(-w),int(w)+1): s.px(int(x+i),y,R['wood'][int(np.clip(4.4-(i+w)/(2*w)*2.6-(1.4 if y%5==0 else 0),0,6))])
    tx,ty=bx+lean,17
    for a,l in ((-2.9,24),(-2.4,21),(-1.9,16),(-1.2,17),(-.7,21),(-.2,25),(.35,19),(2.8,19)):
        P_=[]
        for i in range(int(l)): 
            t=i/l; P_.append((tx+math.cos(a)*i,ty+math.sin(a)*i*.8+t*t*13))
        for i,(x,y) in enumerate(P_):
            w=3.6*math.sin(min(1,(i+2)/len(P_))*3.0)+.6
            for j in range(int(-w),int(w)+1): s.px(int(x),int(y+j),R['leaf'][int(np.clip(4.6-(j+w)/(2*w+.1)*3-(a>0)*.8+(i%3==0)*-.8,1,6))])
    for dx,dy in ((-3,3),(2,4),(0,1)): q=s.ell(tx+dx,ty+dy,2.6,2.6); s.put(q,'wood',3.6-(s.X-tx-dx)*.5)
    s.outline((36,52,50)); return s.crop()
def shell(k):
    s=S(18,16)
    if k<2: q=s.poly([(9,13),(2,6),(5,2),(9,1),(13,2),(16,6)]); s.put(q,'pink' if k else 'cream',5.4-((s.X-2)%4==0)*1.6-(s.Y)*.08); s.edge(q)
    else:
        P_=[(9+math.cos(-1.57+i*.6283)*(7 if i%2==0 else 3),8+math.sin(-1.57+i*.6283)*(7 if i%2==0 else 3)) for i in range(10)]; q=s.poly(P_); s.put(q,'maple',4.6-(s.X-9)*.12); s.edge(q); s.px(9,8,(255,240,200))
    return s.crop()
def lampP():
    """항구 가로등"""
    s=S(20,46); q=s.rect(8,14,4,28); s.put(q,'cream',np.where((s.Y//4)%2==0,5.4,4)); s.a[q&((s.Y//4)%2==1),:3]=R['blue'][4]; s.edge(q); q=s.rect(5,40,10,4); s.put(q,'stone',4.6); s.edge(q); q=s.ell(9.5,9,6,6); s.put(q,'gold',6-np.hypot(s.X-7.5,s.Y-7)*.28,glow=True); s.edge(q); q=s.rect(6,14,8,2); s.put(q,'gold',4); s.edge(q); return s.crop()
def parasol():
    s=S(54,56); q=s.rect(26,18,3,34); s.put(q,'cream',np.where(s.X==26,5.6,3.6)); s.edge(q); d=(s.ell(27,24,24,20)&(s.Y<=24)); st=np.floor((np.arcsin(np.clip((s.X-27)/(24*np.sqrt(np.clip(1-((s.Y-24)/20.0)**2,.01,1))),-1,1))/1.5708+1)*3.5).astype(int)
    s.put(d&(st%2==0),'red',4.8-(s.X-3)/48*1.6); s.put(d&(st%2==1),'cream',5.6-(s.X-3)/48*1.4); s.edge(d); q=s.ell(27,4,2.4,2.4); s.put(q,'gold',5); s.edge(q)
    q=s.poly([(6,48),(22,44),(24,50),(8,54)]); s.put(q,'teal',4.6); s.edge(q); return s.crop()
def castle():
    s=S(44,36)
    for x,w,h_ in ((4,10,16),(28,10,16),(14,14,22)):
        q=s.rect(x,32-h_,w,h_); s.put(q,'beach',2.4-(s.X-x)/w*2); s.edge(q,(132,92,66))
        for i in range(0,w,4): q=s.rect(x+i,30-h_,2,3); s.put(q,'beach',3); s.edge(q,(132,92,66))
    s.flat(s.rect(19,24,4,8),(140,98,70)); s.flat(s.rect(20,0,1,8),OUT); q=s.poly([(21,1),(29,3),(21,6)]); s.put(q,'red',4.6); return s.crop()
def ball():
    s=S(18,18); q=s.ell(8.5,8.5,7,7); s.put(q,'cream',5.6); a=np.arctan2(s.Y-6,s.X-6)
    for i,c in enumerate(('red','blue','gold')): s.put(q&(((a+3.14)/2.09).astype(int)==i)&(np.sin(a*1.5+i)>-.2),c,4.8-(s.X-8)*.1-(s.Y-8)*.1)
    s.edge(q); return s.crop()
def towel():
    s=S(40,20); q=s.poly([(6,2),(38,2),(33,17),(1,17)]); s.put(q,'blue',np.where((s.X//4)%2==0,5.6,4)); s.edge(q); q=s.ell(30,6,4,2.4); s.put(q,'cream',5.4); s.edge(q); return s.crop()
def cratep():
    s=S(20,18); q=s.rect(2,3,15,13); s.put(q,'plank',np.where((s.Y-3)%4==3,2.4,4.4)-(s.X-2)/15); s.edge(q); s.put(s.rect(2,3,2,13)|s.rect(15,3,2,13),'plank',5); s.flat(s.rect(7,7,6,5),R['blue'][4]); s.flat(s.rect(9,8,2,3),(255,250,240)); return s.crop()
def rowboat():
    s=S(52,26); q=s.poly([(2,8),(50,8),(42,22),(10,22)]); s.put(q,'teal',4.6-(s.Y-8)*.12-(s.X)/70); s.edge(q); s.flat(s.rect(4,8,44,2),(255,248,230)); q=s.rect(16,11,4,4)|s.rect(30,11,4,4); s.put(q,'plank',4); s.edge(q); return s.crop()
def lighthouse():
    s=S(54,122); v=np.clip((s.Y-34)/78.0,0,1); hw=9+7*v; q=(np.abs(s.X-26.5)<=hw)&(s.Y>=34)&(s.Y<=112); k=(s.X-26.5)/hw; b=np.interp(k,[-1,-.4,1],[4,5.8,3]); s.put(q,'cream',b); s.put(q&(((s.Y-34)//13)%2==1),'red',b-.6); s.edge(q)
    q=s.rect(13,30,28,5); s.put(q,'slate',np.where(s.Y==30,5.4,3.4)); s.edge(q); q=s.rect(18,15,18,15); s.put(q,'gold',5.8-np.abs(s.X-26.5)*.12,glow=True); s.edge(q); s.flat(s.rect(23,15,1,15)|s.rect(30,15,1,15),(110,80,70)); q=s.poly([(14,15),(26,3),(27,3),(39,15)]); s.put(q,'red',4.8-(s.X-14)*.08); s.edge(q); q=s.ell(26.5,3,2.4,2.4); s.put(q,'gold',5); s.edge(q)
    q=s.rect(22,96,9,16)|s.ell(26,97,4.6,4.6); s.put(q,'wood',3.8); s.edge(q)
    for y in (52,76): q=s.rect(24,y,5,6); s.put(q,'gold',5); s.edge(q)
    return s.crop()
def ship():
    """완성된 반도체를 싣고 나갈 배"""
    s=S(150,96); h_=s.poly([(4,58),(146,54),(132,86),(18,86)]); s.put(h_,'blue',4.8-(s.Y-54)*.06-(s.X)/150*1.2); s.edge(h_); s.put(h_&(s.Y>77),'red',4-(s.X)/150*1.4); s.put(h_&(s.Y<61+ (74-s.X)*.03),'cream',5.4-(s.X)/150)
    for x in range(26,118,16): q=s.ell(x,70,3,3); s.put(q,'gold',5.4,glow=True); s.edge(q)
    # 화물
    for i,(x,y,c) in enumerate(((56,42,'red'),(74,42,'gold'),(92,41,'teal'),(110,41,'pink'),(65,28,'violet'),(83,28,'blue'),(101,27,'red'))): q=s.rect(x,y,17,14); s.put(q,c,np.where((s.X-x)%4==0,3.2,4.6)-(s.X-x)*.04); s.edge(q); s.flat(s.rect(x+6,y+4,5,5),(255,248,230)); s.flat(s.rect(x+7,y+5,3,3),(60,70,98))
    q=s.rect(18,28,32,30); s.put(q,'cream',5.6-(s.X-18)*.04); s.edge(q); q=s.rect(14,23,40,6); s.put(q,'red',np.where(s.Y==23,5.4,3.8)); s.edge(q)
    for x in (22,31,40): q=s.rect(x,33,6,7); s.put(q,'gold',5.4,glow=True); s.edge(q)
    q=s.rect(27,6,12,17); s.put(q,'gold',np.interp((s.X-27)/12,[0,.3,1],[3.6,5.2,2.6])); s.edge(q); s.put(s.rect(27,10,12,5),'cream',5.4); q=s.rect(26,3,14,4); s.put(q,'slate',3.4); s.edge(q)
    s.put(s.rect(130,26,2,28),'wood',4); q=s.poly([(132,27),(145,31),(132,36)]); s.put(q,'gold',4.8); s.edge(q); return s
def trophy():
    """8대 공정 완주 기념비: 금빛 칩"""
    s=S(74,86); q=s.ell(36.5,72,33,10); s.put(q,'stone',2.6); s.edge(q); q=s.ell(36.5,68,33,10); s.put(q,'cream',4.8-(s.X-36)/50); s.edge(q); g=random.Random(5)
    for i in range(34): a=g.random()*6.283; x,y=36+math.cos(a)*28,68+math.sin(a)*7; c=g.choice(['pink','red','gold','violet','cream']); s.flat(s.rect(int(x),int(y),2,2),R[c][5]); s.px(int(x),int(y)+2,R['leaf'][3])
    q=s.rect(26,50,21,17); s.put(q,'stone',np.where(s.Y==50,5.8,4.4)-(s.X-26)*.05); s.edge(q); s.flat(s.rect(30,56,13,5),R['gold'][4])
    for i in range(5):
        for x in (8,58): s.flat(s.rect(x,13+i*7,8,4),OUT); s.put(s.rect(x+1,14+i*7,6,2),'gold',5)
    q=s.rect(14,6,45,44); s.put(q,'gold',5.4-(s.X-14)*.04-(s.Y-6)*.03); s.edge(q); q=s.rect(18,10,37,36); s.put(q,'amber',3.6-(s.X-18)*.03); s.edge(q,(150,96,40)); p=s.poly([(36+math.cos(-1.5708+i*.6283)*(15 if i%2==0 else 6.4),29+math.sin(-1.5708+i*.6283)*(15 if i%2==0 else 6.4)) for i in range(10)]); s.put(p,'gold',6-(s.X-22)*.06); s.edge(p,(150,96,40)); return s
def vehicles():
    """FOUP을 나르는 탈것. 0은 빈 것, 1은 실은 것"""
    def foup(s,x,y): q=s.rect(x,y,12,10); s.put(q,'amber',np.where(s.Y==y,5.4,3.6)-(s.X-x)*.12); s.edge(q); s.flat(s.rect(x+2,y+3,8,4),(255,246,214)); s.flat(s.rect(x+4,y-2,4,2),OUT)
    o={}
    for f in (0,1):
        s=S(30,34); s.flat(s.rect(14,0,2,10),OUT); q=s.rect(11,0,8,4); s.put(q,'steel',4.6); s.edge(q); q=s.poly([(4,14),(8,9),(21,9),(25,14)]); s.put(q,'red',np.where(s.Y<11,5,3.4)); s.edge(q)
        if f: foup(s,9,17)
        for x in (5,23): s.put(s.rect(x,14,2,14),'steel',3); 
        q=s.rect(4,27,22,4); s.put(q,'red',np.where(s.Y==27,4.8,2.8)); s.edge(q); s.outline(); o[f'gond{f}']=(s,15,2)
        s=S(42,30); 
        if f: foup(s,13,5)
        q=s.rect(6,16,28,5); s.put(q,'red',np.where(s.Y==16,5,3)); s.edge(q)
        for x in (10,28): q=s.rect(x,21,2,4); s.put(q,'wood',3); s.edge(q)
        s.flat(s.line([(4,25),(34,25),(38,20)],4),OUT); s.put(s.line([(4,25),(34,25),(38,20)],2),'gold',4.6); o[f'sled{f}']=(s,20,26)
        s=S(48,34)
        if f: foup(s,17,6)
        for j in range(3): q=s.rect(4,17+j*4,38,4); s.put(q,'plank',np.where(s.Y==17+j*4,5.2,3.6)-(s.X)/60); s.edge(q)
        for x in (10,33): s.put(s.rect(x,17,2,12),'sand',3)
        q=s.rect(40,4,2,16); s.put(q,'wood',4); s.edge(q); g_=s.poly([(39,4),(28,8),(39,13)]); s.put(g_,'teal',4.4); s.edge(g_); s.flat(s.rect(3,29,40,1),(214,246,248)); o[f'raft{f}']=(s,23,28)
        s=S(44,34)
        if f: foup(s,15,5)
        q=s.poly([(8,16),(36,16),(33,23),(11,23)]); s.put(q,'plank',np.where(s.Y==16,5.4,3.6)); s.edge(q); s.flat(s.line([(8,16),(2,12)],3),OUT); s.put(s.line([(8,16),(2,12)],1),'plank',5)
        for x in (15,29): q=s.ell(x,25,5,5); s.put(q,'wood',2); s.edge(q); s.put(s.ell(x,25,2.4,2.4),'gold',4)
        o[f'hcart{f}']=(s,22,30)
    for f in (0,1):      # 꼬마 기차
        s=S(74,40); q=s.rect(44,14,22,14); s.put(q,'red',np.interp((s.Y-14)/14,[0,.25,1],[4,5.4,2.6])); s.edge(q); q=s.rect(36,6,13,22); s.put(q,'teal',4.6-(s.X-36)*.1); s.edge(q); q=s.rect(39,10,7,7); s.put(q,'gold',5.4); s.edge(q); q=s.rect(34,3,17,4); s.put(q,'cream',np.where(s.Y==3,5.8,4)); s.edge(q)
        q=s.rect(58,6,5,8); s.put(q,'slate',4); s.edge(q); q=s.rect(56,3,9,4); s.put(q,'gold',4.8); s.edge(q); q=s.ell(66,20,2.4,2.4); s.put(q,'gold',5.8); s.edge(q)
        q=s.rect(5,20,24,8); s.put(q,'amber',np.where(s.Y==20,5,3.2)); s.edge(q); s.flat(s.rect(29,25,7,2),OUT)
        if f: foup(s,11,10)
        for x,r_ in ((10,3.6),(23,3.6),(40,4),(51,4),(62,4)): q=s.ell(x,30,r_,r_); s.put(q,'slate',3); s.edge(q); s.put(s.ell(x,30,1.4,1.4),'gold',5)
        o[f'train{f}']=(s,36,33)
    s=S(30,66)
    for a,b in (((4,62),(13,8)),((25,62),(16,8))): s.flat(s.line([a,b],4),OUT); s.put(s.line([a,b],2),'wood',4 if a[0]<10 else 2.6)
    for y,w in ((24,7),(40,12),(54,17)): q=s.rect(15-w//2-1,y,w+1,2); s.put(q,'wood',3.4); s.edge(q)
    q=s.rect(8,4,14,4); s.put(q,'steel',np.where(s.Y==4,5.4,3)); s.edge(q)
    for x in (9,20): q=s.ell(x,8,2.6,2.6); s.put(q,'steel',2.4); s.edge(q)
    o['pylon']=(s,14,61); return o
def sprites(add,SP):
    for k,(o,ax,ay) in vehicles().items(): add(k,o,ax,ay)
    for i,(a,b,r,rp) in enumerate([(21,20,19,'ginkgo'),(22,16,15,'ginkgo'),(23,24,21,'ginkgo'),(24,19,18,'maple'),(25,14,13,'maple')]): add(f'gk{i}',tree(a,b,r,rp))
    for i,(a,b) in enumerate([(31,56),(32,44),(33,66),(34,36)]): add(f'sp{i}',snowpine(a,b))
    for i,(a,b,r) in enumerate([(41,21,19),(42,25,22),(43,16,15)]): add(f'ck{i}',tree(a,b,r,'pink'))
    for i in range(2): add(f'bare{i}',bare(50+i))
    for i,(w,h) in enumerate([(30,62),(20,40),(42,88),(26,30)]): add(f'hd{i}',hoodoo(60+i,w,h))
    for i in range(3): add(f'reed{i}',reeds(70+i))
    for i in range(2): o=lily(80+i); add(f'lily{i}',o,o.w//2,o.h//2)
    add('gbush0',bush(91,10,7,'ginkgo')); add('gbush1',bush(92,11,7,'maple')); add('dbush',bush(93,9,6,'reed')); add('pbush',bush(94,11,8,'leaf','pink')); add('sbush',bush(95,10,6,'spine')); add('lbush',bush(96,11,7,'leaf','violet'))
    for i,(a,b,c,r) in enumerate([(1,11,8,'redrock'),(2,7,5,'redrock'),(3,11,8,'icerock'),(4,7,5,'icerock'),(5,12,8,'stone')]): add(f'rk{i}',rock(100+a,b,c,r))
    for i,(a,b) in enumerate([(1,50),(2,42),(3,58)]): add(f'palm{i}',palm(a,b))
    add('shell0',shell(0)); add('shell1',shell(1)); add('star0',shell(2)); add('lampP',lampP()); add('parasol',parasol()); add('castle',castle()); add('ball',ball()); add('towel',towel()); add('cratep',cratep()); add('light',lighthouse()); add('boatp',rowboat()); o=ship(); add('ship',o,74,86); add('trophy',trophy())
    add('lampR',lampR()); add('lampT',lampT()); add('lampS',lampS()); add('snowman',snowman()); add('barrel',barrel()); add('icecube',cube()); g=gate(); add('gate',g,59,79); a=archb(); add('archb',a,22,54)
    for k in ('capy','mon'): add('bath_'+k,hump(k),12,17)

# ---------- 자리 ----------
POS=dict(coat=(106,1000),scan=(334,1066),dev=(130,1180),etch=(120,1336),ash=(352,1564),imp=(130,1714),anneal=(372,1770),depo=(150,1914),seed=(106,2130),plate=(356,2168),cmp=(140,2314),burn=(122,2504),probe=(368,2606),repair=(130,2744),saw=(336,2986),bond=(120,3008),mold=(140,3172),final=(352,3178))
SIGNS=[(300,1214),(214,1604),(282,1954),(196,2362),(424,2700)]
# 건물이 서거나 가리지 말아야 할 곳
FOOT=[(20,882,172,1052),(280,900,410,1092),(56,1064,226,1230),(40,1236,206,1356),(290,1440,436,1616),(14,1630,244,1764),(296,1690,440,1816),(80,1720,222,1962),(20,2010,190,2170),(270,2040,440,2190),(40,2200,240,2334),(26,2366,214,2550),(284,2486,462,2652),(34,2530,232,2790),(256,2880,470,3030),(40,2890,206,3046),(56,3058,222,3240),(270,3060,452,3240),(224,3060,300,3240),(186,2900,280,3014),(188,2340,308,2436),(250,2430,440,2516),(300,1846,446,1930),(230,1380,284,1500),(340,1150,460,1230),(318,1330,430,1450),(278,1130,350,1160),(228,1180,290,1420)]+[(x-24,y-34,x+24,y+20) for x,y in SIGNS]
def plant(rng,LD,rail):
    PM,blk,B,CL=LD['PM'],LD['blk'],LD['B'],LD['CL']; HH,W=PM.shape; TR=[]; BU=[]; D=[]
    def ok(x,y,r=8,foot=True):
        if not(-14<x<W+14 and Y0-6<y<HH+30): return False
        xi,yi=min(W-1,max(0,int(x))),min(HH-1,max(0,int(y))); a,b=max(0,xi-r),xi+r
        if blk[max(0,yi-4):yi+6,a:b].any() or PM[max(0,yi-(34 if r>7 else 4)):yi+5,max(0,xi-r-3):xi+r+3].any(): return False
        if CL[yi:yi+22,a:b].any() and r>7 and rng.random()<.6: return False
        if foot and any(a<x<c and b<y<d for a,b,c,d in FOOT): return False
        if foot and r>7 and any(a<x<c and b<y<d for a,b,c,d in rail): return False
        return True
    KIND={1:['gk0','gk1','gk2','gk3','gk4','gk0','gk2'],2:['hd0','hd2','hd3','hd3','hd1','pine1','olive0'],3:['sp0','sp1','sp2','sp3','sp0','bare0','bare1'],4:['tree0','tree2','olive0','tree4','pine1','tree3'],5:['ck0','ck1','ck2','ck0','ck1','pine0','tree2'],6:['palm0','palm1','palm2']}
    def bio(y,x): return int(B[min(HH-1,max(0,int(y))),min(W-1,max(0,int(x)))]) or 1
    def dens(x,y):
        z=bio(y,x); e=min(x,W-x)
        if 2790<y<2868: return 0 if 388<x<474 else .92
        if z==6: return .8 if e<24 else .3 if e<44 else .06 if y<3000 else .02
        if 1596<y<1622 and not 190<x<330: return .8
        if e<26: return {2:.5}.get(z,.92)
        if e<46: return {2:.12,4:.45}.get(z,.6)
        return {1:.22,2:.012,3:.14,4:.16,5:.2}[z]
    for _ in range(9000):
        x,y=rng.uniform(-10,W+10),rng.uniform(Y0-4,HH+26)
        if rng.random()>dens(x,y) or not ok(x,y): continue
        d=dens(x,y); sp=25 if d>.7 else 36
        if not all((x-a)**2+((y-b)*1.5)**2>sp*sp for a,b,_ in TR): continue
        k=rng.choice(KIND[bio(y,x)])
        hh={'hd2':(20,44,68),'hd0':(18,40)}.get(k,(16,32))      # 잎이나 바위가 건물을 가리는 자리는 비움
        if any(a-12<x<c+12 and b<y-h<d-6 for h in hh for a,b,c,d in FOOT): continue
        if 2790<y<2868: k=rng.choice(['ck0','ck1','pine0','pine2','tree0','tree1','palm0','palm1'] if y<2844 else ['palm0','palm1','palm2','tree2'])
        TR.append((x,y,k))
    BK={1:['gbush0','gbush1','rock0','stump','gbush0'],2:['rk0','rk1','dbush','dbush','rk0'],3:['rk2','rk3','sbush','sbush','icecube'],4:['lbush','bush1','fern','rock1','lbush'],5:['pbush','pbush','rk4','fern','bush3'],6:['shell0','shell1','star0','dbush','rock1']}
    for z,n in ((1,15),(2,20),(3,15),(4,10),(5,16),(6,20)):
        c=0
        for _ in range(900):
            x,y=rng.uniform(6,W-6),rng.uniform(Y0,HH)
            if c>=n: break
            if bio(y,x)!=z or not ok(x,y,6): continue
            if all((x-a)**2+((y-b)*1.4)**2>19**2 for a,b,_ in TR+BU): BU.append((x,y,rng.choice(BK[z]))); c+=1
    # 물가와 물 위
    for x,y,k in ((66,2064,'reed0'),(86,2068,'reed2'),(30,2100,'reed1'),(452,2070,'reed1'),(470,2110,'reed0'),(286,2296,'reed2'),(308,2300,'reed0'),(456,2286,'reed1'),(420,2312,'reed2'),(20,2230,'reed0'),(12,2260,'reed2'),(360,1190,'reed1'),(448,1196,'reed0'),(456,1180,'reed2'),(92,1530,'hd0'),(124,1544,'hd3'),(54,1548,'hd2'),(444,1420,'hd0'),(186,1500,'hd3'),(330,1372,'hd3')): BU.append((x,y,k))
    LY=[(60,2208,'lily1'),(34,2186,'lily0'),(320,2240,'lily1'),(400,2252,'lily0'),(440,2222,'lily1'),(290,2262,'lily0'),(200,2098,'lily1'),(388,1174,'lily0'),(424,1182,'lily1'),(452,2140,'lily0')]
    WR=[(330,1402,'rk1'),(404,1340,'rk0'),(196,1440,'rk1'),(96,1466,'rk0'),(366,1388,'rk1'),(306,2084,'rock0'),(440,2264,'wrock1'),(70,2178,'rock1')]
    D+=[(228,1000,'lamp'),(286,1160,'lamp'),(176,1206,'lamp'),(166,1030,'bench'),(62,1024,'logs'),(300,1080,'fence'),(400,1090,'fence'),(224,1330,'lampT'),(292,1336,'lampT'),(226,1412,'lampT'),(286,1476,'lampT'),(296,1590,'barrel'),(408,1574,'barrel'),(420,1580,'barrel'),
        (282,1640,'lampS'),(214,1776,'lampS'),(276,1890,'lampS'),(438,1784,'lampS'),(214,1974,'lampS'),(294,1900,'snowman'),(56,1926,'icecube'),(74,1932,'icecube'),(64,1920,'icecube'),(276,1734,'logs'),
        (222,2042,'lamp'),(260,2042,'lamp'),(438,2184,'lamp'),(260,2312,'lamp'),(48,2146,'fence'),(270,2330,'bench'),(420,2130,'barrel'),
        (268,2452,'lampR'),(204,2502,'lampR'),(268,2574,'lampR'),(296,2600,'lampR'),(206,2784,'lampR'),(336,2744,'lampR'),(274,2520,'bench'),(420,2486,'pbush'),(396,2880,'lampP'),(454,2952,'lampP'),(256,3078,'lampP'),(214,3164,'lampP'),(440,3166,'lampP'),(252,3240,'lampP'),(300,3346,'lampP'),(442,3040,'parasol'),(30,2960,'parasol'),(24,3240,'castle'),(448,3098,'ball'),(66,3236,'towel'),(226,2962,'cratep'),(424,3130,'cratep'),(438,3136,'cratep'),(66,3338,'light'),(420,3238,'boatp'),(248,2420,'gate')]
    # 새로 편 길 위에 올라앉는 나무·덤불은 옮기거나 뺀다
    new=LD['PM2']&~PM
    def on(x,y,r):
        xi,yi=int(x),int(y); return 0<=xi<W and 0<=yi<HH and new[max(0,yi-3):yi+3,max(0,xi-r):xi+r].any()
    TR=[(292,2550,k) if (round(x),round(y))==(256,2546) else (x,y,k) for x,y,k in TR]
    TR=[t for t in TR if not on(t[0],t[1],7)]; BU=[t for t in BU if not on(t[0],t[1],6)]
    return [(x,y,k) for x,y,k in TR],BU,LY,WR,D
