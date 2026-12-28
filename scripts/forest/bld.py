from kit import *
def base_tufts(s,x0,x1,y,seed):
    g=random.Random(seed); h=1
    for x in range(x0,x1):
        h=max(1,min(4,h+g.choice([-2,-1,0,1,2])))
        e=min(x-x0,x1-1-x)
        hh=min(h,e+1)
        for k in range(-1,hh): s.px(x,y-k,R['grass'][min(4,max(0,1+k+(1 if (x*7+seed)%5==0 else 0)))])
    for x in range(x0+3,x1-3,g.choice([11,13,17])):
        if g.random()<.6: c=g.choice(['pink','gold','cream','violet']); s.px(x,y-4,R[c][5]);s.px(x-1,y-3,R[c][4]);s.px(x+1,y-3,R[c][4]);s.px(x,y-3,R['gold'][4]);s.px(x,y-2,R['leaf'][2])
def refinery(tier=1):
    """정제소: 벽돌 본채 + 증류탑 + 석출 반응기"""
    s=S(150,140); B=126
    # 뒤쪽 증류탑
    def column(x,y,w,h):
        cyl(s,x,y,w,h,'steel',3,bands=[y+h*k//5 for k in range(1,5)])
        s.flat(s.rect(x+w+1,y+4,1,h-6),OUT); 
        for yy in range(y+6,y+h-4,4): s.flat(s.rect(x+w,yy,3,1),R['steel'][1])
        q=s.rect(x-2,y+h//3,w+4,2); s.put(q,'gold',np.where(s.Y==y+h//3,5,2)); s.edge(q)
        s.put(s.rect(x+w//2-2,y-7,4,5),'steel',4); s.edge(s.rect(x+w//2-2,y-7,4,5))
    if tier>=2: column(96,22,13,86)
    column(112,34 if tier<3 else 12,15,78 if tier<3 else 100)
    # 본채
    m=wall(s,16,84,76,40,'brick',2); s.edge(m)
    q=wall(s,16,118,76,7,'grey',4); s.edge(q)
    for bx in (16,52,88): beam(s,bx,84,4,41,'cream',3.6)
    chimney(s,30,30,10,30); 
    r=roof(s,[(8,88),(22,48),(86,48),(100,88)],'red',seed=3); s.edge(r)
    rd=s.rect(21,45,67,4); s.put(rd,'red',np.where(s.Y<47,5.3,3.6)); s.edge(rd)
    ev=s.rect(7,87,95,3); s.put(ev,'wood',np.where(s.Y==87,4.8,2.4)); s.edge(ev); s.shade(s.rect(16,91,76,3),(.62,.58,.72))
    # 앞 박공 (입구)
    g1=s.poly([(40,96),(40,84),(54,66),(68,84),(68,96)]); s.put(g1,'cream',4.6-(s.X-40)/28*1.2); s.edge(g1)
    wl=wall(s,40,92,29,33,'stone',5); s.edge(wl)
    rl=s.poly([(33,87),(54,58),(54,66),(37,92)]); s.put(rl,'red',4.8+(h2(s.X//4,s.Y//3,2)-.5)); s.edge(rl)
    rr=s.poly([(54,58),(75,87),(71,92),(54,66)]); s.put(rr,'red',2.9+(h2(s.X//4,s.Y//3,2)-.5)); s.edge(rr)
    s.shade(s.poly([(42,90),(54,70),(66,90),(64,93),(54,75),(44,93)]),(.7,.66,.78))
    window(s,49,78,11,9,'fire',arch=True,sill=False)
    door(s,47,104,15,20,'teal')
    window(s,23,98,11,12,'fire'); window(s,74,98,11,12,'fire')
    if tier>=2: flowers(s,21,112,16,1); flowers(s,72,112,16,2)
    if tier>=3:
        ivy(s,18,95,5,9,4); ivy(s,90,104,4,12,5)
        for x in (28,76): window(s,x,60,9,9,'fire',sill=False)
    # 석출 반응기 (종 모양)
    def bell(x,y):
        b=s.rect(x-1,y+20,20,8); s.put(b,'stone',np.where(s.Y==y+20,5,3.2-(s.X-x)/18)); s.edge(b)
        d=(s.ell(x+8.5,y+9,9,9)|s.rect(x,y+9,18,12)); u=(s.X-x)/18
        s.put(d,'glass',np.interp(u,[0,.15,.35,.6,1],[2,4,5,2.6,1.4])); s.edge(d)
        i=d&s.rect(x+3,y+5,12,16); s.put(i,'fire',2.2+2.6*np.exp(-((u-.5)*3)**2)+(s.Y-y)/22,glow=True)
        for k in(5,9,12): 
            rr=s.rect(x+k,y+7,2,14); s.put(rr,'fire',5.6,glow=True)
        s.put(s.rect(x+5,y+6,9,1),'fire',5.6,glow=True)
        s.put(d&s.rect(x+2,y+6,1,13),'glass',6); s.put(s.rect(x+6,y-3,6,3),'steel',4); s.edge(s.rect(x+6,y-3,6,3))
    bell(102,94)
    if tier>=2: bell(124,96)
    pipe(s,[(92,78),(98,78),(98,70),(112,70)] if tier<2 else [(90,74),(97,74)],3)
    pipe(s,[(111,90),(111,84),(119,84)],2)
    base_tufts(s,14,46,B,1); base_tufts(s,64,147 if tier>1 else 124,B,2)
    return s
def tower(tier=1):
    """잉곳 성장탑: 유리 탑 (내부는 게임에서 그림)"""
    s=S(120,170); cx=60; B=156
    if tier>=3:
        for sx in (14,82):
            m=wall(s,sx,122,24,30,'grey',sx); s.edge(m)
            gl=s.rect(sx,96,24,26); s.put(gl,'glass',4.2-(s.X-sx)/24*1.6-(s.Y-96)/26*.8); s.edge(gl)
            for k in (sx+7,sx+16): s.put(s.rect(k,96,1,26),'copper',1.6)
            rf=s.poly([(sx-2,97),(sx+12,82),(sx+25,97)]); s.put(rf,'copper',4.4-(s.X-sx)/24*2); s.edge(rf)
    if tier==2:
        m=wall(s,82,122,24,30,'grey',82); s.edge(m); gl=s.rect(82,100,24,22); s.put(gl,'glass',4.2-(s.X-82)/24*1.6-(s.Y-100)/26*.8); s.edge(gl)
        for k in (89,98): s.put(s.rect(k,100,1,22),'copper',1.6)
        rf=s.poly([(80,101),(94,86),(107,101)]); s.put(rf,'copper',4.4-(s.X-82)/24*2); s.edge(rf)
    x0,x1=cx-24,cx+24; w=48
    # 유리 몸통
    u=(s.X-x0+.5)/w; body=s.rect(x0,52,w,74)
    s.put(body,'glass',np.interp(u,[0,.1,.25,.5,.8,1],[1.6,3.2,2.0,1.2,.9,.5])); s.edge(body)
    # 돌 기단
    m=wall(s,x0-4,124,w+8,28,'grey',2); s.edge(m)
    cap=s.rect(x0-6,121,w+12,4); s.put(cap,'stone',np.where(s.Y==121,5.6,3.6)-(s.X-x0)/w*.8); s.edge(cap)
    # 돔 지붕
    d=s.ell(cx-.5,52,26,30)&(s.Y<=52); uu=(s.X-cx+26)/52
    t=np.interp(uu,[0,.12,.32,.6,1],[2.6,4.6,5.2,3,1.2])-(s.Y-22)/30*.4
    for k in (-.8,-.45,0,.45,.8):
        rx=np.abs((s.X-cx+.5)-k*26*np.sqrt(np.clip(1-((s.Y-52)/30.0)**2,0,1)))<.8; t=np.where(rx,t-1.3,t)
    s.put(d,'copper',np.clip(t,0,6)); s.edge(d)
    band=s.rect(x0-3,50,w+6,5); s.put(band,'copper',np.where(s.Y==50,5.6,3.4)-(s.X-x0)/w*1.4); s.edge(band)
    fn=s.rect(cx-4,14,8,8); s.put(fn,'copper',4.6-(s.X-cx+4)*.3); s.edge(fn); sp=s.rect(cx-1,4,2,10); s.put(sp,'gold',4.6); s.edge(sp); b=s.ell(cx-.5,5,3,3); s.put(b,'gold',5-(s.X-cx)*.5); s.edge(b)
    door(s,cx-7,132,14,20,'copper')
    for wx in (x0,x1-9): window(s,wx,132,9,11,'fire')
    if tier>=2: flowers(s,x0-3,146,15,3); flowers(s,x1-12,146,15,4)
    if tier>=3: ivy(s,x0-1,118,5,10,8); ivy(s,x1-1,112,4,15,9)
    base_tufts(s,x0-6,cx-10,B-2,3); base_tufts(s,cx+10,x1+6,B-2,4)
    if tier>=3: base_tufts(s,12,34,B-2,5); base_tufts(s,86,108,B-2,6)
    # 내부 창 (투명) 과 앞 유리
    f=S(120,170); inner=f.rect(x0+1,56,w-2,64)
    s.inner=(x0+1,56,w-2,64)
    for k in (x0+11,cx-1,x1-13): f.put(f.rect(k,55,2,66),'copper',np.where(f.X==k,4.2,1.8))
    for yy in (76,98): f.put(f.rect(x0,yy,w,2),'copper',np.where(f.Y==yy,4.6,1.8))
    for (a,b,c) in ((x0+4,59,13),(x0+5,80,9),(x0+4,103,12)):
        f.flat(f.rect(a,b,2,c),(214,242,246)); f.flat(f.rect(a+3,b,1,c-4),(150,206,222))
    f.flat(f.rect(x1-6,60,1,12),(120,176,204)); s.front=f
    return s
def workshop(tier=1):
    """웨이퍼 공방"""
    s=S(130,130); B=116
    if tier>=2:
        m=wall(s,6,86,30,28,'plaster',7); s.edge(m); beam(s,6,86,3,28); beam(s,6,98,30,3); r=roof(s,[(0,90),(8,66),(38,66),(38,90)],'teal',seed=9); s.edge(r); window(s,14,100,10,8,'gold')
    m=wall(s,28,74,72,40,'plaster',3); s.edge(m)
    q=wall(s,28,104,72,10,'grey',5); s.edge(q)
    for bx in (28,50,74,96): beam(s,bx,74,4,31,seed=bx)
    beam(s,28,88,72,3); 
    for (a,b) in (((32,103),(50,91)),((78,91),(96,103))): s.put(s.line([a,b],3),'wood',3); 
    chimney(s,82,20,10,30)
    r=roof(s,[(18,78),(32,34),(94,34),(108,78)],'teal',seed=6); s.edge(r)
    rd=s.rect(31,31,65,4); s.put(rd,'teal',np.where(s.Y<33,5.4,3.6)); s.edge(rd)
    ev=s.rect(17,77,93,3); s.put(ev,'wood',np.where(s.Y==77,4.8,2.4)); s.edge(ev); s.shade(s.rect(28,81,72,3),(.62,.58,.72))
    # 큰 웨이퍼 간판이 달린 박공
    g1=s.poly([(46,84),(46,72),(63,50),(80,72),(80,84)]); s.put(g1,'cream',4.8-(s.X-46)/34*1.3); s.edge(g1)
    rl=s.poly([(38,76),(63,42),(63,50),(43,81)]); s.put(rl,'teal',4.9+(h2(s.X//4,s.Y//3,2)-.5)); s.edge(rl)
    rr=s.poly([(63,42),(88,76),(83,81),(63,50)]); s.put(rr,'teal',2.9+(h2(s.X//4,s.Y//3,2)-.5)); s.edge(rr)
    s.shade(s.poly([(48,80),(63,55),(78,80),(76,84),(63,60),(50,84)]),(.74,.7,.8))
    wafer(s,63,75,9)
    door(s,56,95,15,19,'wood'); window(s,36,93,10,9,'gold'); window(s,81,93,10,9,'gold')
    if tier>=2: flowers(s,34,105,15,5); flowers(s,79,105,15,6)
    if tier>=3:
        ivy(s,31,88,4,10,3); ivy(s,99,92,4,10,4); window(s,42,60,8,8,'gold',sill=False) if False else None
        for fx in (30,95): 
            s.put(s.rect(fx,22,1,10),'wood',2); f=s.poly([(fx+1,22),(fx+9,25),(fx+1,28)]); s.put(f,'gold',4.2); s.edge(f)
    base_tufts(s,26,54,B-1,7); base_tufts(s,73,102,B-1,8)
    if tier>=2: base_tufts(s,4,28,B-1,9)
    return s
def wafer(s,cx,cy,r,ph=0):
    cols=[(142,126,212),(104,170,232),(98,214,208),(170,226,138),(246,218,128),(240,158,168)]
    d=np.hypot(s.X-cx,s.Y-cy); m=d<=r+.3
    dx,dy=s.X-cx,s.Y-cy; v=((dx*.85-dy)/r*1.6+d/r*.9+ph)*1.5; i=np.floor(v).astype(int)%6; f=v-np.floor(v)
    i=np.where((f>.62)&((s.X+s.Y)%2==0),(i+1)%6,i)
    c=np.array(cols)[i].astype(float); st=max(4,int(r/3.4))
    grid=((dx.astype(int)%st==0)|(dy.astype(int)%st==0)); c=np.where(grid[...,None],c*.7,c)
    hi=(np.abs(dx+dy*1.0+r*.5)<1.1)&(d<r*.8); c=np.where(hi[...,None],c*.4+255*.6,c)
    rim=d>r-1.4; c=np.where(rim[...,None],np.where((dx+dy<0)[...,None],(240,246,252),(150,160,190)),c)
    s.a[m,:3]=np.clip(c[m],0,255).astype(np.uint8); s.a[m,3]=255; s.g[m]=0; s.edge(m)
def quarry(tier=1):
    """채석장: 절벽에 박힌 규석 노두 + 갱도"""
    s=S(150,120); B=108
    m=s.poly([(6,108),(2,70),(16,38),(40,20),(74,12),(108,18),(134,40),(147,74),(143,108)])
    boulders(s,m,'rock',12,cw=20,ch=26,base=3.2,ylight=1.0,y0=10,y1=108); s.edge(m)
    g=random.Random(4)
    # 규석 결정
    def crystal(x,y,h,w,lean=0):
        top=(x+lean,y-h); sh=y-h+w+1
        p=[(x-w,y),(x-w+lean,sh),top,(x+w+lean,sh+1),(x+w,y)]
        q=s.poly(p); k=lean*(y-s.Y)/h; u=(s.X-x-k)/w; v=(y-s.Y)/h
        t=np.where(u<-.35,4.3,np.where(u<.4,3.0,1.5))+v*1.1-.7; cap=s.Y<sh+np.abs(u)*2
        t=np.where(cap,t+.9,t); t=t+np.where(np.sin(s.Y*.9+s.X*.6+x)>.86,.9,0)
        s.put(q,'quartz',np.clip(t,0,6)); s.edge(q,(58,40,78)); 
        for j in range(3): s.px(int(x-w*.55+lean*.8),sh+3+j,(255,255,255))
    def cluster(x,y,h,w):
        crystal(x+w+2,y-1,int(h*.66),w-1,4); crystal(x-w-1,y,int(h*.6),w-1,-4); crystal(x,y+1,h,w,0)
    C=[(27,74,20,5),(120,70,22,5),(70,32,17,4)]
    if tier>=2: C+=[(20,100,15,4),(130,100,19,5),(104,38,17,4)]
    if tier>=3: C=[(27,74,27,6),(120,70,29,6),(70,33,23,5),(20,102,18,5),(130,101,23,5),(104,40,21,5),(44,42,17,4)]
    for c in sorted(C,key=lambda c:c[1]): cluster(*c)
    # 갱도 입구
    q=s.rect(56,64,38,44)&~s.poly([(56,64),(62,64),(56,72)]); s.put(q,[(26,18,34),(38,26,44),(56,38,56)],np.clip((s.Y-64)/22-.4,0,2)); 
    s.put(s.ell(75,100,12,10)&q,'fire',np.clip(1.6-np.hypot((s.X-75)/12,(s.Y-100)/10)*1.6,0,2)) if False else None
    for bx in (52,92): beam(s,bx,62,6,46,seed=bx); s.edge(s.rect(bx,62,6,46))
    b=beam(s,48,57,54,7,seed=2); s.edge(b); 
    for bx in (54,95): s.px(bx,60,R['steel'][4]); s.px(bx+1,60,R['steel'][2])
    lampglow(s,63,68); lampglow(s,86,68)
    # 레일
    for yy in range(84,B+8,4):
        w=22+(yy-84)//3; t=s.rect(75-w//2,yy,w,2); s.put(t,'wood',np.where(s.Y==yy,3.4,1.4))
    for sx in (-1,1):
        L=s.line([(75+sx*6,82),(75+sx*9,B+9)],2); s.put(L,'steel',np.where(s.X%2==0,3.8,2.6))
    if tier>=2:
        # 기중기
        p=beam(s,14,50,4,58); s.edge(p); a=s.line([(16,50),(48,34)],3); s.put(a,'wood',3.4); s.edge(a); s.flat(s.rect(45,37,1,18),OUT); h=s.rect(41,55,9,7); s.put(h,'wood',3.8-(s.X-41)*.2); s.edge(h); s.put(s.rect(42,54,7,2),'quartz',4.6)
    base_tufts(s,4,46,B,1); base_tufts(s,104,146,B,2)
    return s
def wash(tier=1):
    """세정소: 초순수 탱크 + 본채 + 세정조 세 칸"""
    s=S(150,130); B=116
    # 초순수 탱크 (뒤쪽)
    def tank(x,y,h):
        for lx in (x+2,x+20): q=s.rect(lx,y+h,3,B-y-h-6); s.put(q,'steel',np.where(s.X==lx,3,1.4)); s.edge(q)
        q=s.line([(x+4,y+h+4),(x+20,y+h+20)],2); s.put(q,'steel',2.2)
        cyl(s,x,y,25,h,'steel',4,bands=(y+7,y+h-6),base=.2)
        d=s.poly([(x+12,y+10),(x+17,y+17),(x+16,y+21),(x+12,y+23),(x+8,y+21),(x+7,y+17)]); s.put(d,'blue',4.2-(s.X-x-7)*.2); s.edge(d); s.px(x+10,y+17,(255,255,255)); s.px(x+10,y+18,(255,255,255))
        c=s.rect(x+9,y-7,7,4); s.put(c,'steel',4); s.edge(c)
    tank(82,16,34)
    if tier>=2: tank(112,24,30)
    # 본채
    m=wall(s,12,74,56,40,'plaster',5); s.edge(m); q=wall(s,12,104,56,10,'grey',6); s.edge(q)
    for bx in (12,38,64): beam(s,bx,74,4,31,seed=bx)
    beam(s,12,88,56,3)
    r=roof(s,[(2,78),(14,38),(66,38),(78,78)],'blue',seed=12); s.edge(r)
    rd=s.rect(13,35,54,4); s.put(rd,'blue',np.where(s.Y<37,5.2,3.4)); s.edge(rd)
    ev=s.rect(1,77,79,3); s.put(ev,'wood',np.where(s.Y==77,4.8,2.4)); s.edge(ev); s.shade(s.rect(12,81,56,3),(.62,.58,.72))
    # 물방울 간판 박공
    g1=s.poly([(24,84),(24,74),(40,53),(56,74),(56,84)]); s.put(g1,'cream',4.8-(s.X-24)/32*1.3); s.edge(g1)
    rl=s.poly([(16,78),(40,45),(40,53),(21,83)]); s.put(rl,'blue',4.7+(h2(s.X//4,s.Y//3,2)-.5)); s.edge(rl)
    rr=s.poly([(40,45),(64,78),(59,83),(40,53)]); s.put(rr,'blue',2.7+(h2(s.X//4,s.Y//3,2)-.5)); s.edge(rr)
    s.shade(s.poly([(26,81),(40,58),(54,81),(52,84),(40,63),(28,84)]),(.74,.7,.8))
    d=s.poly([(40,63),(46,72),(45,77),(40,80),(35,77),(34,72)]); s.put(d,'blue',4.4-(s.X-34)*.18); s.edge(d); s.flat(s.rect(37,71,1,3),(255,255,255))
    door(s,33,93,15,20,'blue'); window(s,18,92,9,10,'gold'); window(s,54,92,9,10,'gold')
    # 세정조: 투명 수조 세 칸, 나무 지붕
    x0=74; n=3
    pl=s.rect(x0,108,66,7); s.put(pl,'stone',np.where(s.Y==108,5.2,3.2)-((s.X-x0)%11==0)*1.4); s.edge(pl)
    LQ=[(96,206,222),(178,160,226),(134,214,160)]
    s.tanks=[]
    for i in range(n):
        x=x0+3+i*21; q=s.rect(x,86,18,22); s.put(q,'steel',np.where(s.X<x+2,5,np.where(s.X>x+15,2,3.4))); s.edge(q)
        w=s.rect(x+2,89,14,16); c=np.array(LQ[i],float); k=1.12-(s.Y-89)/16*.42-(s.X-x-2)/14*.16
        s.a[w,:3]=np.clip(c*k[w][:,None],0,255).astype(np.uint8); s.a[w,3]=255; s.flat(s.rect(x+2,89,14,1),(240,252,255)); s.flat(s.rect(x+3,91,1,9),(236,250,255)); s.tanks.append((x+2,89,14,16))
        s.put(s.rect(x,86,18,2),'steel',5.6)
    for px_ in (x0,x0+63): p=beam(s,px_,64,4,46,seed=px_); s.edge(p)
    aw=roof(s,[(x0-6,68),(x0-1,54),(x0+68,54),(x0+73,68)],'blue',rh=5,tw=8,seed=4,lit=4.6); s.edge(aw)
    fr=s.rect(x0-6,68,80,3); s.put(fr,'cream',np.where(((s.X-x0)//5)%2==0,5,2.6)); s.edge(fr)
    # 천장 이송 레일
    q=s.rect(x0+4,75,59,2); s.put(q,'steel',np.where(s.Y==75,5,2.6)); s.edge(q)
    pipe(s,[(94,52),(94,48)] if tier<2 else [(94,52),(94,49)],3)
    if tier>=2: flowers(s,16,107,14,5); flowers(s,52,107,14,6); crate(s,0,102)
    if tier>=3:
        ivy(s,14,90,4,12,3); ivy(s,67,94,4,10,7); window(s,9+8,58,8,8,'gold',sill=False) if False else None
        for fx in (15,64): s.put(s.rect(fx,26,1,10),'wood',2); f=s.poly([(fx+1,26),(fx+9,29),(fx+1,32)]); s.put(f,'blue',4.6); s.edge(f)
    base_tufts(s,8,32,B-1,7); base_tufts(s,50,72,B-1,8); base_tufts(s,72,144,B,9); return s
def furnace(tier=1):
    """산화로: 석영관이 보이는 수직로. 관과 승강구 안쪽은 게임에서 그림"""
    s=S(150,176); B=160; cx=74
    # 굴뚝
    chimney(s,cx-4,8 if tier<3 else 2,10,30)
    if tier>=3: chimney(s,cx+12,14,8,26)
    # 옆채
    if tier>=2:
        m=wall(s,14,118,30,38,'plaster',7); s.edge(m); beam(s,14,118,3,38); beam(s,14,132,30,3); r=roof(s,[(7,122),(16,98),(46,98),(46,122)],'gold',seed=9); s.edge(r); window(s,22,137,11,9,'gold')
    # 벽돌 탑 (원통 음영)
    x0,x1=cx-30,cx+30; w=60; u=(s.X-x0+.5)/w
    body=s.rect(x0,58,w,86); wall(s,x0,58,w,86,'brick',3)
    f=np.interp(u,[0,.12,.32,.6,.85,1],[.78,1.02,1.16,1,.78,.62])
    s.a[body,:3]=np.clip(s.a[body,:3]*f[body][:,None],0,255).astype(np.uint8); s.edge(body)
    for yy in (64,136): q=s.rect(x0-1,yy,w+2,4); s.put(q,'steel',np.where(s.Y==yy,4.6,2.4)-(u-.3)*1.6); s.edge(q)
    for k in range(x0+3,x1,9): 
        for yy in (65,137): s.px(k,yy,R['steel'][5]); s.px(k+1,yy+1,R['steel'][0])
    # 원뿔 지붕
    r=roof(s,[(x0-8,60),(cx-9,30),(cx+9,30),(x1+8,60)],'gold',rh=5,tw=7,seed=5,lit=4.4,fall=2.4); s.edge(r)
    c=s.rect(cx-10,27,20,4); s.put(c,'gold',np.where(s.Y<29,5.6,3.6)-(s.X-cx)/16); s.edge(c)
    ev=s.rect(x0-9,59,w+18,3); s.put(ev,'wood',np.where(s.Y==59,4.8,2.2)); s.edge(ev); s.shade(s.rect(x0,63,w,3),(.6,.56,.7))
    # 석영관 창
    X0,W0=cx-14,28; fr=s.rect(X0-5,68,W0+10,64)&~(s.rect(X0-5,68,3,1)|s.rect(X0-5,68,1,3)|s.rect(X0+W0+2,68,3,1)|s.rect(X0+W0+4,68,1,3))
    s.put(fr,'steel',np.where(s.X<X0-2,4.8,np.where(s.X>X0+W0+1,1.6,3.4))); s.edge(fr)
    q=s.rect(X0,71,W0,58); s.put(q,[(40,20,34),(58,28,38)],(s.Y-71)/58); s.edge(q); s.tube=(X0,71,W0,58)
    # 승강구
    q=s.rect(X0-1,139,W0+2,19); s.put(q,[(34,24,40),(52,38,54)],(s.Y-139)/19); s.edge(q)
    base=wall(s,x0-3,140,w+6,18,'grey',8); s.edge(base); s.flat(s.rect(X0-3,139,W0+6,19),OUT); s.put(s.rect(X0-2,140,W0+4,18),'steel',np.where(s.X<X0,4.4,np.where(s.X>X0+W0-1,1.8,3))); s.put(s.rect(X0,142,W0,16),[(34,24,40),(56,42,58)],(s.Y-142)/16)
    s.hatch=(X0,142,W0,16)
    # 산소 용기 (녹색)
    G5=[(18,62,48),(26,92,62),(40,126,78),(86,172,104),(168,224,156)]
    nx=[24,33] if tier<2 else [30,39]; oy=126 if tier<2 else 130
    for i,x in enumerate((8,18,28) if tier<2 else ()):
        q=s.rect(x,128,9,28)|s.ell(x+4,128,4.5,4); t=np.interp((s.X-x)/9,[0,.25,.6,1],[1.8,4,2,.5]); s.put(q,G5,t); s.edge(q); c=s.rect(x+3,119,3,4); s.put(c,'gold',4); s.edge(c); s.flat(s.rect(x+2,138,5,4),(238,246,238)); s.px(x+3,139,G5[1]); s.px(x+3,140,G5[1]); s.px(x+5,139,G5[1]); s.px(x+5,140,G5[1])
    if tier>=2:
        for i,x in enumerate((-1,)): pass
        for x in (0,8):
            q=s.rect(x+1,132,8,26)|s.ell(x+4.5,132,4,4); t=np.interp((s.X-x-1)/8,[0,.25,.6,1],[1.8,4,2,.5]); s.put(q,G5,t); s.edge(q); c=s.rect(x+3,124,3,3); s.put(c,'gold',4); s.edge(c); s.flat(s.rect(x+3,142,4,4),(238,246,238))
    pipe(s,[(22,117),(22,110),(x0,110)] if tier<2 else [(8,122),(8,92),(43,92)],2)
    # 증기 보일러 (구리)
    bx=112
    for lx in (bx+3,bx+23): q=s.rect(lx,146,4,11); s.put(q,'steel',2); s.edge(q)
    q=s.rect(bx,122,30,24)|s.ell(bx+14.5,122,15,8)|s.ell(bx+14.5,146,15,5); uu=(s.X-bx)/30
    CP=[(82,34,38),(130,58,48),(178,90,60),(220,130,80),(246,178,118),(255,226,176)]
    s.put(q,CP,np.interp(uu,[0,.2,.45,.8,1],[2.4,4.6,3.2,1.4,.8])); s.edge(q)
    for yy in (124,142): s.put(s.rect(bx,yy,30,2),CP,np.where(s.X<bx+14,1.6,.6))
    g=s.ell(bx+11,133,5.5,5.5); s.put(g,'cream',5); s.edge(g); s.flat(s.line([(bx+11,133),(bx+14,130)],1),R['red'][2])
    c=s.rect(bx+11,109,8,6); s.put(c,'steel',np.where(s.X<bx+14,4,2)); s.edge(c)
    pipe(s,[(bx+8,116),(bx+8,104),(x1+1,104)],3)
    if tier>=2: flowers(s,17,150,14,3)
    if tier>=3: ivy(s,x0+3,112,5,22,4); ivy(s,x1-4,120,4,15,5); q=s.rect(cx-17,65,34,2); s.put(q,'gold',4.8)
    base_tufts(s,0 if tier>1 else 6,42,B-2,3); base_tufts(s,x0-3+(0),X0-6,B-2,5); base_tufts(s,X0+W0+6,146,B-2,4); return s
def pole():
    s=S(26,50); q=s.rect(15,8,4,38); s.put(q,'wood',np.where(s.X<16,4.8,np.where(s.X>17,2,3.4))); s.edge(q); a=s.rect(3,9,17,3); s.put(a,'wood',np.where(s.Y==9,5,2.8)); s.edge(a)
    b=s.line([(15,19),(8,12)],2); s.put(b,'wood',3); f=s.rect(13,43,8,4); s.put(f,'stone',np.where(s.Y==43,4.8,2.8)); s.edge(f); return s
def oht(full=True):
    s=S(26,34); b=s.rect(5,4,16,9); s.put(b,'steel',np.where(s.Y<6,5.6,4.4)-(s.X-5)/16*1.4); s.edge(b); s.put(s.rect(5,10,16,2),'teal',3.6); s.flat(s.rect(17,6,2,2),(120,240,180)); 
    for x in (8,16): s.flat(s.rect(x,13,1,4),OUT)
    if full:
        q=s.rect(6,17,14,12); s.put(q,'gold',np.where(s.Y==17,5.4,3.6)-(s.X-6)*.1); s.edge(q); w=s.rect(8,20,10,7); s.put(w,[(86,56,56),(120,78,62)],1); 
        for yy in (21,23,25): s.flat(s.rect(9,yy,8,1),(214,226,240))
        h=s.rect(10,14,6,2); s.put(h,'steel',3)
    return s
def yellow(s,x,y,w,h,bars=0):
    """포토 구역의 노란 창"""
    f=s.rect(x-3,y-3,w+6,h+6)&~(s.rect(x-3,y-3,1,1)|s.rect(x+w+2,y-3,1,1)); s.put(f,'slate',np.where((s.X<x)|(s.Y<y),4.6,2.4)); s.edge(f)
    q=s.rect(x,y,w,h); s.put(q,'amber',4.2-(s.Y-y)/h*1.7-(s.X-x)/w*.5,glow=True); s.put(q&(((s.X-x)+(s.Y-y))%26<4)&(s.Y<y+h*.6),'amber',5)
    for k in range(1,bars+1): bx=x+w*k//(bars+1); s.put(s.rect(bx,y,1,h),'slate',2.6)
    sl=s.rect(x-4,y+h+3,w+8,2); s.put(sl,'cream',np.where(s.Y==y+h+3,5,2.6)); s.edge(sl)
def slab(s,pts,seed=1,lit=3.9): r=roof(s,pts,'slate',seed=seed,lit=lit,fall=1.6); s.edge(r); return r
def coat(tier=1):
    """도포소: 쳇바퀴가 돌리는 스핀 코터"""
    s=S(136,124); B=112
    if tier>=2:
        chimney(s,104,22,9,26)
    m=wall(s,44,66,76,44,'plaster',5); s.edge(m); q=wall(s,44,100,76,10,'grey',6); s.edge(q)
    for bx in (44,60,116): beam(s,bx,66,4,34,'slate',2.6,seed=bx)
    slab(s,[(34,70),(47,34),(117,34),(130,70)],seed=4)
    rd=s.rect(46,31,72,4); s.put(rd,'slate',np.where(s.Y<33,5.4,3.4)); s.edge(rd)
    ev=s.rect(33,69,98,3); s.put(ev,'wood',np.where(s.Y==69,4.8,2.4)); s.edge(ev); s.shade(s.rect(44,73,76,3),(.62,.58,.72))
    # 반입구 지붕창 (레일에서 내려오는 곳)
    h=s.rect(72,38,20,14); s.put(h,'wood',np.where(s.X<74,5,3.2)); s.edge(h); h=s.rect(75,41,14,11); s.put(h,'amber',4.6-(s.Y-41)*.2,glow=True); hp=s.poly([(69,39),(82,28),(95,39)]); s.put(hp,'slate',np.where(s.X<82,4.8,2.6)); s.edge(hp)
    door(s,48,83,12,20,'wood')
    yellow(s,70,78,44,20,0); s.win=(70,78,44,20)
    # 쳇바퀴 받침
    for x in (8,32): q=s.poly([(x,111),(20,92),(x+4,111)]); s.put(q,'wood',np.where(s.X<20,4,2.4)); s.edge(q)
    pipe(s,[(36,96),(46,96)],2)
    if tier>=2:
        for i,x in enumerate((121,128)): 
            q=s.rect(x,98-(i*0),7,12); s.put(q,'amber',np.interp((s.X-x)/7,[0,.3,1],[1.4,2.6,.4])); s.edge(q); q=s.rect(x+2,94,3,4); s.put(q,'slate',4); s.edge(q); s.flat(s.rect(x+1,102,5,4),(255,248,228))
        flowers(s,72,103,18,4); flowers(s,94,103,18,5)
    if tier>=3:
        ivy(s,46,86,4,13,3); ivy(s,118,90,4,10,5)
        for fx in (50,112): s.put(s.rect(fx,22,1,10),'wood',2); f=s.poly([(fx+1,22),(fx+9,25),(fx+1,28)]); s.put(f,'amber',3.4); s.edge(f)
        q=s.rect(46,60,72,2); s.put(q,'gold',4.6)
    base_tufts(s,4,42,B-1,2); base_tufts(s,62,134,B-1,3); return s
def hwheel(k):
    s=S(44,46); cx,cy=21,22; d=np.hypot(s.X-cx,s.Y-cy); a0=k/6*math.pi/5
    q=(d<=20)&(d>=16); s.put(q,'wood',3.6-(s.X-cx)*.04-(s.Y-cy)*.05); s.edge(q)
    for i in range(10):
        a=a0+i*math.pi/5; x,y=cx+math.cos(a)*18,cy+math.sin(a)*18; s.put(s.ell(x,y,1.8,1.8),'wood',1.4)
    return s
def hhub(k):
    s=S(44,46); cx,cy=21,22; a0=k/6*math.pi/5
    for i in range(5):
        a=a0*1+i*2*math.pi/5; s.put(s.line([(cx,cy),(cx+math.cos(a)*16,cy+math.sin(a)*16)],1),'wood',4.4)
    h=s.ell(cx,cy,3,3); s.put(h,'steel',4); s.edge(h); return s
def scan(tier=1):
    """노광탑: 위에서 아래로 광원, 마스크, 렌즈, 웨이퍼 스테이지"""
    s=S(130,186); B=172; cx=62
    if tier>=3:   # 레이저실
        m=wall(s,92,128,32,42,'grey',8); s.edge(m); slab(s,[(88,132),(94,112),(124,112),(129,132)],seed=7); q=s.rect(98,138,20,14); s.put(q,'violet',3.6-(s.Y-138)*.12,glow=True); s.edge(q)
        for k in range(100,117,4): s.put(s.rect(k,138,1,14),'slate',2)
    if tier>=2:
        for sg,x in ((-1,18),(1,92)):
            q=s.poly([(x,170),(x+(14 if sg<0 else 0),108),(x+14 if sg<0 else x+4,108),(x+14,170)]) if sg<0 else s.poly([(x,170),(x,108),(x+5,108),(x+14,170)])
            if tier>=3 and sg>0: continue
            s.put(q,'stone',4.4-(s.X-x)/14*1.6-((s.Y-108)%7==6)*1.4); s.edge(q)
    # 아래 석탑
    x0,x1=cx-31,cx+31; m=wall(s,x0,100,62,70,'stone',4); s.edge(m); u=(s.X-x0)/62; f=np.interp(u,[0,.2,.5,1],[.9,1.05,1,.72]); s.a[m,:3]=np.clip(s.a[m,:3]*f[m][:,None],0,255).astype(np.uint8)
    q=wall(s,x0-3,160,68,10,'grey',5); s.edge(q)
    # 위 원통
    y0=58; m=wall(s,cx-26,y0,52,44,'plank',6); s.edge(m); s.a[m,:3]=np.clip(s.a[m,:3]*np.interp((s.X-cx+26)/52,[0,.2,.5,1],[.9,1.08,1,.7])[m][:,None],0,255).astype(np.uint8)
    for yy,w in ((98,68),(56,58)): q=s.rect(cx-w//2,yy,w,5); s.put(q,'cream' if yy>60 else 'gold',np.where(s.Y==yy,5.4,3.4)-(s.X-cx)/w*1.4); s.edge(q)
    # 관측 돔
    R0=28; d=s.ell(cx-.5,56,R0,30)&(s.Y<=56); t=np.interp((s.X-cx+R0)/(2*R0),[0,.14,.34,.65,1],[2.4,4.4,5.2,2.8,1.2])-(s.Y-26)/30*.4
    for k in (-.72,-.36,.62,.9): 
        rx=np.abs((s.X-cx+.5)-k*R0*np.sqrt(np.clip(1-((s.Y-56)/30.0)**2,0,1)))<.8; t=np.where(rx,t-1.4,t)
    s.put(d,'slate',np.clip(t,0,6)); s.edge(d)
    sl=s.poly([(cx-5,55),(cx-6,34),(cx+2,25),(cx+9,34),(cx+8,55)])&d; s.put(sl,'amber',4.6-(s.Y-25)/30*1.4,glow=True); s.edge(sl&d)
    # 광원 통
    q=s.poly([(cx-3,46),(cx+5,46),(cx+26,18),(cx+17,12)]); s.put(q,'steel',4.8-((s.X-cx)*.6+(s.Y-30)*.8)*.09); s.edge(q); q=s.poly([(cx+14,16),(cx+19,8),(cx+31,16),(cx+26,23)]); s.put(q,'gold',4.4-((s.X-cx-14)*.1)); s.edge(q)
    # 세로 창
    yellow(s,cx-16,70,32,80); s.win=(cx-16,70,32,80)
    if tier>=2: flowers(s,x0+2,164,12,3); flowers(s,x1-14,164,12,4)
    if tier>=3: ivy(s,x0+3,134,5,24,4); ivy(s,x1-3,146,4,14,8)
    base_tufts(s,(14 if tier>1 else x0-6),cx+(0),B-1,3); base_tufts(s,cx,126 if tier>=3 else x1+12,B-1,6); return s
def develop(tier=1):
    """현상소: 현상액 분사, 열판, 현상액 탱크"""
    s=S(136,124); B=112
    if tier>=2: chimney(s,30,22,9,26)
    m=wall(s,16,66,76,44,'plaster',9); s.edge(m); q=wall(s,16,100,76,10,'grey',10); s.edge(q)
    for bx in (16,72,88): beam(s,bx,66,4,34,'slate',2.6,seed=bx)
    slab(s,[(6,70),(19,34),(89,34),(102,70)],seed=8)
    rd=s.rect(18,31,72,4); s.put(rd,'slate',np.where(s.Y<33,5.4,3.4)); s.edge(rd)
    ev=s.rect(5,69,98,3); s.put(ev,'wood',np.where(s.Y==69,4.8,2.4)); s.edge(ev); s.shade(s.rect(16,73,76,3),(.62,.58,.72))
    # 무늬 웨이퍼 간판
    g1=s.poly([(40,60),(40,50),(54,34),(68,50),(68,60)]); s.put(g1,'cream',4.6-(s.X-40)/28*1.2); s.edge(g1); rl=s.line([(37,52),(54,32),(71,52)],3); s.put(rl,'slate',np.where(s.X<54,5,2.6)); s.edge(rl)
    q=s.ell(54,51,7,7); s.put(q,'blue',3.2-(s.X-54)*.12); s.a[q&(((s.X-54)%4==0)|((s.Y-51)%4==0)),:3]=(240,150,90); s.edge(q)
    door(s,76,83,12,20,'wood')
    yellow(s,22,78,44,20,0); s.win=(22,78,44,20)
    cyl(s,104,72,20,36,'copper',4,bands=(80,100)); q=s.rect(110,64,8,5); s.put(q,'steel',4); s.edge(q); pipe(s,[(114,64),(114,58),(100,58),(100,76),(93,76)],2)
    p=s.poly([(114,84),(118,90),(117,93),(114,95),(111,93),(110,90)]); s.put(p,'leaf',4.8-(s.X-110)*.2); s.edge(p)
    if tier>=2: flowers(s,24,103,18,6); flowers(s,46,103,18,7)
    if tier>=3:
        ivy(s,18,86,4,13,6); ivy(s,90,90,4,10,2)
        for fx in (24,86): s.put(s.rect(fx,22,1,10),'wood',2); f=s.poly([(fx+1,22),(fx+9,25),(fx+1,28)]); s.put(f,'leaf',4.6); s.edge(f)
        q=s.rect(18,60,20,2)|s.rect(70,60,20,2); s.put(q,'gold',4.6)
    base_tufts(s,10,74,B-1,4); base_tufts(s,90,130,B-1,5); return s
def coil(s,cx,y,w,n):
    """챔버 위의 구리 코일(유도 결합 플라즈마)"""
    for k in range(n):
        ww=w-k*8; q=s.rect(cx-ww//2,y-k*6,ww,4); s.put(q,'copper',np.where(s.Y==y-k*6,4.8,2.8)-(s.X-cx)/max(1,ww)*1.6); s.edge(q)
def etch(tier=1):
    """식각소: 코일을 얹은 진공 챔버와 창. 창 안쪽은 방식에 따라 화면에서 그림"""
    s=S(142,150); B=138; cx=68
    if tier>=2:   # 가스통
        cyl(s,6,92,14,44,'teal',4,bands=(100,126))
        if tier>=3: cyl(s,20,100,12,36,'copper',4,bands=(108,128))
    # 몸통
    x0,x1=34,102; m=wall(s,x0,76,x1-x0,60,'grey',4); s.edge(m); u=(s.X-x0)/(x1-x0); f=np.interp(u,[0,.2,.5,1],[.92,1.06,1,.74]); s.a[m,:3]=np.clip(s.a[m,:3]*f[m][:,None],0,255).astype(np.uint8)
    for bx in (x0,x1-5): beam(s,bx,76,5,56,'slate',2.8,seed=bx)
    q=wall(s,x0-3,127,x1-x0+6,11,'stone',5); s.edge(q)
    # 지붕과 코일
    slab(s,[(x0-10,80),(x0+6,48),(x1-6,48),(x1+10,80)],seed=9)
    rd=s.rect(x0+5,45,x1-x0-10,4); s.put(rd,'slate',np.where(s.Y<47,5.6,3.4)); s.edge(rd)
    ev=s.rect(x0-11,79,x1-x0+22,3); s.put(ev,'gold' if tier>=3 else 'wood',np.where(s.Y==79,5,2.6)); s.edge(ev); s.shade(s.rect(x0,83,x1-x0,3),(.62,.58,.72))
    coil(s,cx,40,44,2+min(tier,3)-1)
    top=40-(1+min(tier,3)-1)*6
    q=s.rect(cx-4,top-7,8,7); s.put(q,'steel',4.6-(s.X-cx)*.4); s.edge(q); s.flat(s.rect(cx-2,top-10,4,3),R['violet'][5])
    # 챔버 창
    q=s.rect(cx-27,85,54,42); s.put(q,'steel',np.where((s.Y==85)|(s.X==cx-27),5.6,3.6)-(s.X-cx)/50); s.edge(q)
    q=s.rect(cx-23,89,46,34); s.put(q,'violet',.6); s.edge(q); s.win=(cx-23,89,46,34)
    for bx,by in ((cx-25,87),(cx+23,87),(cx-25,123),(cx+23,123)): s.flat(s.rect(bx,by,2,2),(76,64,92))
    # 배기 펌프
    pipe(s,[(x1,116),(x1+14,116),(x1+14,106)],3); q=s.rect(x1+8,116,20,20); s.put(q,'slate',4.4-(s.X-x1-8)*.14-((s.Y-116)%5==4)*1.4); s.edge(q); s.flat(s.rect(x1+15,101,6,6),R['gold'][4])
    if tier>=2: flowers(s,x0+1,132,10,8); flowers(s,x1-12,132,10,9)
    if tier>=3: ivy(s,x0+3,96,4,18,3); lampglow(s,x0-6,100); q=s.rect(x0+10,58,8,3)|s.rect(x1-18,58,8,3); s.put(q,'gold',4.6)
    base_tufts(s,(6 if tier>1 else x0-6),cx,B-1,7); base_tufts(s,cx,x1+30,B-1,8); return s
def ash(tier=1):
    """애싱소: 산소 플라즈마로 감광막을 태워 없애는 작은 가마"""
    s=S(122,128); B=116
    chimney(s,78,14 if tier>=2 else 22,10,34)
    m=wall(s,20,66,72,48,'brick',11); s.edge(m); q=wall(s,20,104,72,10,'grey',12); s.edge(q)
    for bx in (20,88): beam(s,bx,66,4,38,'wood',2.6,seed=bx)
    r_=roof(s,[(10,70),(26,38),(88,38),(102,70)],'red',seed=4); s.edge(r_)
    rd=s.rect(25,35,64,4); s.put(rd,'red',np.where(s.Y<37,5.2,3.2)); s.edge(rd)
    ev=s.rect(9,69,95,3); s.put(ev,'wood',np.where(s.Y==69,4.8,2.4)); s.edge(ev); s.shade(s.rect(20,73,72,3),(.62,.58,.72))
    q=s.ell(56,54,9,9); s.put(q,'cream',4.6-(s.X-47)*.1); s.edge(q); p=s.poly([(56,46),(61,53),(62,58),(58,62),(53,62),(50,57),(52,52),(55,55)]); s.put(p,'red',3.4+(s.Y-52)*.14); s.flat(s.rect(55,57,3,4),R['gold'][4])
    q=s.rect(30,76,52,30); s.put(q,'steel',np.where((s.Y==76)|(s.X==30),5.6,3.4)-(s.X-56)/50); s.edge(q)
    q=s.rect(34,80,44,22); s.put(q,'violet',.6); s.edge(q); s.win=(34,80,44,22)
    door(s,6,86,12,28,'wood') if False else None
    cyl(s,96,76,16,38,'steel',4,bands=(84,104)); pipe(s,[(104,76),(104,68),(94,68),(94,88),(82,88)],2)
    if tier>=2: flowers(s,24,107,16,12); flowers(s,66,107,16,13); cyl(s,4,84,13,30,'teal',4,bands=(92,108))
    if tier>=3:
        ivy(s,22,84,4,14,7); ivy(s,90,82,4,10,9); q=s.rect(32,58,12,2)|s.rect(70,58,12,2); s.put(q,'gold',4.6)
        for fx in (30,82): s.put(s.rect(fx,26,1,10),'wood',2); f=s.poly([(fx+1,26),(fx+9,29),(fx+1,32)]); s.put(f,'gold',4.6); s.edge(f)
    base_tufts(s,(2 if tier>1 else 14),60,B-1,9); base_tufts(s,60,116,B-1,10); return s
def magnet(s,cx,cy,r0,r1):
    """질량 분석 자석: 빔을 휘는 반원"""
    d=np.hypot(s.X-cx,s.Y-cy); q=(d<=r1)&(d>=r0)&(s.Y<=cy); s.put(q,'red',4.6-(s.X-cx+r1)/(2*r1)*2.6); s.edge(q)
    for sx in (cx-r1,cx+r0):
        p=s.rect(int(sx),cy-2,r1-r0+1,8); s.put(p,'steel',5-(s.X-sx)*.4); s.edge(p)
def implant(tier=1):
    """이온주입소: 이온원에서 나온 빔이 자석에서 휘어 웨이퍼로"""
    s=S(128,140); B=128; cx=62
    if tier>=2: cyl(s,4,84,13,42,'violet',4,bands=(92,116))
    x0,x1=20,104; m=wall(s,x0,72,x1-x0,54,'grey',7); s.edge(m); u=(s.X-x0)/(x1-x0); f=np.interp(u,[0,.2,.5,1],[.92,1.06,1,.76]); s.a[m,:3]=np.clip(s.a[m,:3]*f[m][:,None],0,255).astype(np.uint8)
    for bx in (x0,x1-5): beam(s,bx,72,5,50,'slate',2.8,seed=bx)
    q=wall(s,x0-3,117,x1-x0+6,11,'stone',8); s.edge(q)
    slab(s,[(x0-9,76),(x0+4,52),(x1-4,52),(x1+9,76)],seed=12)
    rd=s.rect(x0+3,49,x1-x0-6,4); s.put(rd,'slate',np.where(s.Y<51,5.6,3.4)); s.edge(rd)
    ev=s.rect(x0-10,75,x1-x0+20,3); s.put(ev,'gold' if tier>=3 else 'wood',np.where(s.Y==75,5,2.6)); s.edge(ev); s.shade(s.rect(x0,79,x1-x0,3),(.62,.58,.72))
    magnet(s,cx,46,13,24)
    q=s.rect(cx-37,34,13,14); s.put(q,'gold',np.where(s.Y==34,5.6,3.8)-(s.X-cx+37)*.14); s.edge(q); pipe(s,[(cx-24,41),(cx-20,41)],3)
    s.flat(s.rect(cx-33,39,5,4),R['violet'][5])
    q=s.rect(cx-30,81,60,32); s.put(q,'steel',np.where((s.Y==81)|(s.X==cx-30),5.6,3.6)-(s.X-cx)/50); s.edge(q)
    q=s.rect(cx-26,85,52,24); s.put(q,'violet',.6); s.edge(q); s.win=(cx-26,85,52,24)
    q=s.rect(x1+6,98,16,28); s.put(q,'slate',4.6-(s.X-x1-6)*.18); s.edge(q); s.flat(s.rect(x1+9,102,10,5),(150,230,160)); s.flat(s.rect(x1+9,110,4,3),R['red'][3]); s.flat(s.rect(x1+15,110,4,3),R['gold'][4])
    if tier>=2: flowers(s,x0+1,122,10,14); flowers(s,x1-12,122,10,15)
    if tier>=3: ivy(s,x0+3,90,4,18,11); q=s.rect(x0+10,60,8,3)|s.rect(x1-18,60,8,3); s.put(q,'gold',4.6); lampglow(s,x0-6,92)
    base_tufts(s,(2 if tier>1 else x0-6),cx,B-1,11); base_tufts(s,cx,x1+22,B-1,12); return s
def anneal(tier=1):
    """열처리로: 램프를 켜 짧게 달구는 낮은 가마"""
    s=S(112,124); B=112
    chimney(s,24,22 if tier>=2 else 30,9,28)
    m=wall(s,16,62,78,48,'brick',21); s.edge(m); q=wall(s,16,101,78,9,'stone',22); s.edge(q)
    for bx in (16,89): beam(s,bx,62,5,40,'wood',2.6,seed=bx)
    r_=roof(s,[(6,66),(22,38),(88,38),(104,66)],'teal',seed=5); s.edge(r_)
    rd=s.rect(21,35,68,4); s.put(rd,'teal',np.where(s.Y<37,5.2,3.2)); s.edge(rd)
    ev=s.rect(5,65,101,3); s.put(ev,'wood',np.where(s.Y==65,4.8,2.4)); s.edge(ev); s.shade(s.rect(16,69,78,3),(.62,.58,.72))
    for k in range(3): q=s.rect(38+k*13,46,8,12); s.put(q,'gold',5.4-(s.Y-46)*.2,glow=True); s.edge(q)
    q=s.rect(27,73,56,30); s.put(q,'copper',np.where((s.Y==73)|(s.X==27),5.6,3.4)-(s.X-55)/50); s.edge(q)
    q=s.rect(31,77,48,22); s.put(q,'violet',.6); s.edge(q); s.win=(31,77,48,22)
    if tier>=2: flowers(s,20,104,14,16); flowers(s,74,104,14,17); cyl(s,96,82,13,28,'steel',4,bands=(90,102))
    if tier>=3:
        ivy(s,19,80,4,14,15); q=s.rect(28,54,8,3)|s.rect(78,54,8,3); s.put(q,'gold',4.6)
        for fx in (28,80): s.put(s.rect(fx,26,1,10),'wood',2); f=s.poly([(fx+1,26),(fx+9,29),(fx+1,32)]); s.put(f,'red',4.6); s.edge(f)
    base_tufts(s,10,56,B-1,13); base_tufts(s,56,108,B-1,14); return s
def depo(tier=1):
    """증착소: 가스통과 둥근 지붕, 막을 쌓는 챔버"""
    s=S(132,156); B=144; cx=62
    if tier>=2: cyl(s,6,96,13,46,'blue',4,bands=(104,130))
    cyl(s,104,86,14,56,'teal',4,bands=(96,128)); 
    if tier>=3: cyl(s,118,100,12,42,'copper',4,bands=(108,134))
    x0,x1=24,100; m=wall(s,x0,86,x1-x0,56,'plaster',23); s.edge(m)
    for bx in (x0,x1-5): beam(s,bx,86,5,50,'wood',2.6,seed=bx+1)
    q=wall(s,x0-3,133,x1-x0+6,11,'grey',24); s.edge(q)
    d=s.ell(cx-.5,88,44,50)&(s.Y<=88); t=np.interp((s.X-cx+44)/88,[0,.14,.34,.65,1],[2.4,4.2,5.0,2.8,1.4])-(s.Y-38)/50*.5
    for k in (-.7,-.34,.34,.7):
        rx=np.abs((s.X-cx+.5)-k*44*np.sqrt(np.clip(1-((s.Y-88)/50.0)**2,0,1)))<.8; t=np.where(rx,t-1.3,t)
    s.put(d,'slate',np.clip(t,0,6)); s.edge(d)
    ev=s.rect(x0-10,87,x1-x0+20,4); s.put(ev,'gold',np.where(s.Y==87,5.4,3.0)-(s.X-x0)/90); s.edge(ev); s.shade(s.rect(x0,92,x1-x0,3),(.62,.58,.72))
    q=s.rect(cx-5,28,10,12); s.put(q,'gold',np.where(s.Y==28,5.6,3.8)-(s.X-cx+5)*.2); s.edge(q); q=s.ell(cx-.5,24,4,4); s.put(q,'blue',4.4-(s.X-cx)*.2); s.edge(q)
    for k,c in enumerate(('blue','teal','slate')): p=s.poly([(cx,54+k*7),(cx+11,59+k*7),(cx,64+k*7),(cx-11,59+k*7)]); s.put(p,c,4.8-(s.X-cx+11)*.1); s.edge(p)
    pipe(s,[(104,100),(96,100),(96,92)],2)
    q=s.rect(cx-28,96,56,36); s.put(q,'steel',np.where((s.Y==96)|(s.X==cx-28),5.6,3.6)-(s.X-cx)/50); s.edge(q)
    q=s.rect(cx-24,100,48,28); s.put(q,'violet',.6); s.edge(q); s.win=(cx-24,100,48,28)
    if tier>=2: flowers(s,x0+1,138,10,18); flowers(s,x1-12,138,10,19)
    if tier>=3: ivy(s,x0+3,104,4,18,17); lampglow(s,x0-6,106)
    base_tufts(s,(4 if tier>1 else x0-6),cx,B-1,15); base_tufts(s,cx,128,B-1,16); return s
CU=[(96,40,34),(140,62,40),(186,90,48),(224,126,64),(246,168,94),(255,208,144),(255,234,190)]
def target_disc(s,cx,cy,rx,ry):
    """지붕 위 원판: 구리 타깃"""
    side=s.ell(cx,cy+4,rx,ry); s.put(side,CU,1.6-(s.X-cx+rx)/rx*.5); s.edge(side)
    top=s.ell(cx,cy,rx,ry); s.put(top,CU,5.2-(s.X-cx+rx)/rx*1.5); s.edge(top)
    s.put(s.ell(cx,cy,rx*.66,ry*.66)&~s.ell(cx,cy,rx*.56,ry*.56),CU,2.2); s.put(s.ell(cx,cy,rx*.3,ry*.3),CU,6.0)
def seedb(tier=1):
    """배리어·시드실: 지붕에 구리 타깃을 얹은 진공 챔버"""
    s=S(128,142); B=130; cx=62
    if tier>=2: cyl(s,5,84,13,44,'violet',4,bands=(92,118))
    x0,x1=20,104; m=wall(s,x0,74,x1-x0,54,'plaster',31); s.edge(m)
    for bx in (x0,x1-5): beam(s,bx,74,5,50,'wood',2.6,seed=bx+3)
    q=wall(s,x0-3,119,x1-x0+6,11,'stone',32); s.edge(q)
    r_=roof(s,[(x0-9,78),(x0+10,54),(x1-10,54),(x1+9,78)],'brick',seed=33); s.edge(r_)
    ev=s.rect(x0-10,77,x1-x0+20,3); s.put(ev,'gold' if tier>=3 else 'wood',np.where(s.Y==77,5,2.6)); s.edge(ev); s.shade(s.rect(x0,81,x1-x0,3),(.62,.58,.72))
    for px_ in (cx-18,cx+14): q=s.rect(px_,44,5,12); s.put(q,'steel',4.6-(s.X-px_)*.5); s.edge(q)
    target_disc(s,cx-.5,38,26,9)
    pipe(s,[(x1-2,96),(x1+12,96),(x1+12,104)],3)
    q=s.rect(x1+6,102,15,28); s.put(q,'slate',4.6-(s.X-x1-6)*.2); s.edge(q); s.flat(s.rect(x1+9,106,9,5),(150,230,160)); s.flat(s.rect(x1+9,115,4,3),R['gold'][4])
    q=s.rect(cx-30,83,60,34); s.put(q,'steel',np.where((s.Y==83)|(s.X==cx-30),5.6,3.6)-(s.X-cx)/50); s.edge(q)
    q=s.rect(cx-26,87,52,26); s.put(q,'violet',.6); s.edge(q); s.win=(cx-26,87,52,26)
    if tier>=2: flowers(s,x0+1,124,10,31); flowers(s,x1-12,124,10,32)
    if tier>=3: ivy(s,x0+3,92,4,18,33); lampglow(s,x0-6,94)
    base_tufts(s,(3 if tier>1 else x0-6),cx,B-1,31); base_tufts(s,cx,x1+20,B-1,32); return s
def plateb(tier=1):
    """도금소: 구리 도금액 통과 전극 막대, 민트색 지붕의 목욕탕 같은 집"""
    s=S(140,142); B=130; cx=64
    if tier>=2: cyl(s,3,82,14,46,'copper',4,bands=(90,116))
    x0,x1=20,108; m=wall(s,x0,72,x1-x0,56,'brick',41); s.edge(m)
    for bx in (x0,x1-5): beam(s,bx,72,5,52,'wood',2.6,seed=bx+4)
    q=wall(s,x0-3,119,x1-x0+6,11,'grey',42); s.edge(q)
    r_=roof(s,[(x0-10,76),(x0+4,48),(cx-12,38),(cx+12,38),(x1-4,48),(x1+10,76)],'copper',seed=43); s.edge(r_)
    ev=s.rect(x0-11,75,x1-x0+22,3); s.put(ev,'gold',np.where(s.Y==75,5.4,3.0)-(s.X-x0)/90); s.edge(ev); s.shade(s.rect(x0,79,x1-x0,3),(.62,.58,.72))
    # 지붕 간판: 도금액 방울
    q=s.ell(cx-.5,57,10,10); s.put(q,'cream',5.2-(s.X-cx+10)*.1); s.edge(q)
    d=s.ell(cx-.5,59.5,5,5)|s.poly([(cx-.5,49),(cx+4,57),(cx-5,57)]); s.put(d,CU,5.0-(s.X-cx+5)*.3); s.edge(d); s.px(cx-3,58,(255,255,255)); s.px(cx-3,59,(255,255,255))
    chimney(s,x0+8,30,9,22)
    # 바깥 도금액 통과 전극 막대
    tx=x1+5
    for px_ in (tx+4,tx+16): q=s.rect(px_,84,3,26); s.put(q,CU,4.4-(s.X-px_)*.8); s.edge(q)
    q=s.rect(tx+2,82,19,4); s.put(q,'steel',np.where(s.Y==82,5.6,3.4)); s.edge(q)
    q=s.rect(tx,104,23,24); s.put(q,'wood',4.2-(s.X-tx)*.12); s.edge(q)
    for by in (110,121): s.put(s.rect(tx,by,23,2),'slate',4.2-(s.X-tx)*.1)
    top=s.ell(tx+11,104,11.5,4); s.put(top,'wood',4.6); s.edge(top); liq=s.ell(tx+11,104.5,9,2.6); s.put(liq,'teal',4.6-(s.X-tx)*.08); s.px(tx+6,104,(230,255,250)); s.px(tx+7,104,(230,255,250))
    q=s.rect(cx-31,81,62,36); s.put(q,'steel',np.where((s.Y==81)|(s.X==cx-31),5.6,3.6)-(s.X-cx)/50); s.edge(q)
    q=s.rect(cx-27,85,54,28); s.put(q,'violet',.6); s.edge(q); s.win=(cx-27,85,54,28)
    if tier>=2: flowers(s,x0+1,124,10,41); flowers(s,x1-12,124,10,42)
    if tier>=3: ivy(s,x0+3,90,4,18,43); lampglow(s,x0-6,92); q=s.rect(x0+12,62,8,3)|s.rect(x1-20,62,8,3); s.put(q,'gold',4.6)
    base_tufts(s,(1 if tier>1 else x0-6),cx,B-1,41); base_tufts(s,cx,x1+30,B-1,42); return s
def cmpb(tier=1):
    """연마소: 지붕의 큰 회전 연마대와 슬러리 통"""
    s=S(136,144); B=132; cx=64
    if tier>=2: cyl(s,4,88,14,42,'blue',4,bands=(96,120))
    x0,x1=20,108; m=wall(s,x0,78,x1-x0,52,'grey',51); s.edge(m)
    for bx in (x0,x1-5): beam(s,bx,78,5,48,'slate',2.8,seed=bx+5)
    q=wall(s,x0-3,121,x1-x0+6,11,'stone',52); s.edge(q)
    slab(s,[(x0-9,82),(x0+2,62),(x1-2,62),(x1+9,82)],seed=53)
    ev=s.rect(x0-10,81,x1-x0+20,3); s.put(ev,'gold' if tier>=3 else 'wood',np.where(s.Y==81,5,2.6)); s.edge(ev); s.shade(s.rect(x0,85,x1-x0,3),(.62,.58,.72))
    rd=s.rect(x0+1,58,x1-x0-2,5); s.put(rd,'slate',np.where(s.Y<60,5.6,3.4)); s.edge(rd)
    # 연마대(패드)
    side=s.ell(cx-.5,52,34,11); s.put(side,'slate',3.0-(s.X-cx+34)/34*.8); s.edge(side)
    top=s.ell(cx-.5,47,34,11); s.put(top,'steel',5.2-(s.X-cx+34)/34*1.3); s.edge(top)
    pad=s.ell(cx-.5,47,30,9); s.put(pad,'cream',4.4-(s.X-cx+30)/30*.9); s.put(pad&~s.ell(cx-.5,47,22,6.6)&s.ell(cx-.5,47,23.5,7.1),'cream',2.4); s.put(s.ell(cx-.5,47,13,3.9)&~s.ell(cx-.5,47,11.5,3.4),'cream',2.4)
    # 웨이퍼를 누르는 헤드와 팔
    q=s.rect(cx+30,22,6,28); s.put(q,'steel',4.8-(s.X-cx-30)*.5); s.edge(q)
    q=s.rect(cx+6,21,30,6); s.put(q,'steel',np.where(s.Y==21,5.6,3.6)); s.edge(q)
    q=s.rect(cx+9,27,5,12); s.put(q,'slate',4.6-(s.X-cx-9)*.6); s.edge(q)
    h=s.ell(cx+11,42,10,4); s.put(h,'gold',4.6-(s.X-cx-1)*.12); s.edge(h); h=s.ell(cx+11,39,8,3); s.put(h,'gold',5.4-(s.X-cx-3)*.12); s.edge(h)
    pipe(s,[(cx-42,38),(cx-32,30),(cx-20,30),(cx-20,40)],2,'teal')
    q=s.rect(x1+6,100,17,32); s.put(q,'teal',4.4-(s.X-x1-6)*.18); s.edge(q); top=s.ell(x1+14,100,8.5,3); s.put(top,'teal',5.0); s.edge(top); s.flat(s.rect(x1+9,111,11,7),R['cream'][4]); s.flat(s.rect(x1+11,114,7,1),OUT)
    q=s.rect(cx-31,86,62,34); s.put(q,'steel',np.where((s.Y==86)|(s.X==cx-31),5.6,3.6)-(s.X-cx)/50); s.edge(q)
    q=s.rect(cx-27,90,54,26); s.put(q,'violet',.6); s.edge(q); s.win=(cx-27,90,54,26)
    if tier>=2: flowers(s,x0+1,126,10,51); flowers(s,x1-12,126,10,52)
    if tier>=3: ivy(s,x0+3,96,4,18,53); lampglow(s,x0-6,98)
    base_tufts(s,(2 if tier>1 else x0-6),cx,B-1,51); base_tufts(s,cx,x1+24,B-1,52); return s
def burnb(tier=1):
    """번인실: 큰 온도계가 달린 돔 화덕과 김이 오르는 나무 온탕"""
    s=S(144,144); B=132; cx=62
    x0,x1=18,106; m=wall(s,x0,78,x1-x0,52,'brick',61); s.edge(m)
    q=wall(s,x0-3,121,x1-x0+6,11,'stone',62); s.edge(q)
    # 둥근 화덕 지붕
    dome=s.ell(cx-.5,80,50,36)&(s.Y<=80); u=(s.X-cx+50)/100
    s.put(dome,'fire',np.clip(4.6-u*2.4-(s.Y-44)/40+np.where(((s.Y-44)//7+((s.X-cx+60)//11))%2,0,.35),.6,6)); s.put(dome&(((s.Y-44)%7==0)),'fire',1.6); s.edge(dome)
    ev=s.rect(x0-7,79,x1-x0+14,4); s.put(ev,'gold' if tier>=3 else 'wood',np.where(s.Y==79,5,2.6)); s.edge(ev); s.shade(s.rect(x0,83,x1-x0,3),(.62,.58,.72))
    chimney(s,x0+10,30,10,28)
    # 지붕 위 온도계
    q=s.rect(cx-6,20,12,34)|s.ell(cx-.5,56,10,9); s.put(q,'cream',5.2-(s.X-cx+10)*.12); s.edge(q)
    s.flat(s.rect(cx-2,30,4,26),(214,68,56)); s.flat(s.ell(cx-.5,56,5.5,5),(214,68,56)); s.flat(s.rect(cx-3,54,2,3),(255,186,168))
    for y in (26,32,38,44): s.flat(s.rect(cx+2,y,4,1),(92,66,76))
    q=s.rect(cx-31,87,62,34); s.put(q,'steel',np.where((s.Y==87)|(s.X==cx-31),5.6,3.6)-(s.X-cx)/50); s.edge(q)
    q=s.rect(cx-27,91,54,26); s.put(q,'violet',.6); s.edge(q); s.win=(cx-27,91,54,26)
    if tier>=2: cyl(s,x1+3,90,13,40,'amber',4,bands=(98,118))
    # 온탕
    tx=1; q=s.rect(tx,116,28,14)|s.ell(tx+13.5,129,14,3.6); s.put(q,'wood',4.4-(s.X-tx)*.1); s.edge(q)
    for px_ in range(tx+4,tx+27,6): s.put(s.rect(px_,118,1,13),'wood',2.0)
    s.put(s.rect(tx,123,28,2),'slate',4.0-(s.X-tx)*.08)
    top=s.ell(tx+13.5,116,14,4.6); s.put(top,'wood',4.8); s.edge(top); liq=s.ell(tx+13.5,116.5,11.6,3.2); s.put(liq,'teal',4.9-(s.X-tx)*.07)
    for x,y in ((tx+7,116),(tx+8,116),(tx+18,117)): s.px(x,y,(236,255,252))
    q=s.ell(tx+17,115,3,2.6); s.put(q,'amber',4.6); s.edge(q)
    for x,y,rr in ((tx+8,108,3),(tx+13,101,2.4),(tx+10,95,1.8)):
        q=s.ell(x,y,rr,rr); s.put(q,[(196,206,220),(214,224,236),(232,240,248),(248,252,255),(255,255,255)],2.8-(s.X-x)*.4)
    if tier>=2: flowers(s,x0+1,126,10,61); flowers(s,x1-12,126,10,62)
    if tier>=3: ivy(s,x0+3,96,4,18,63); lampglow(s,x0-6,98)
    base_tufts(s,1,cx,B-1,61); base_tufts(s,cx,x1+(20 if tier>1 else 8),B-1,62); return s
def probeb(tier=1):
    """프로브 검사소: 지붕에 커다란 프로브 카드"""
    s=S(136,144); B=132; cx=64
    if tier>=2: cyl(s,4,88,13,42,'blue',4,bands=(96,120))
    x0,x1=20,108; m=wall(s,x0,78,x1-x0,52,'plaster',71); s.edge(m)
    for bx in (x0,x1-5): beam(s,bx,78,5,48,'wood',2.6,seed=bx+7)
    q=wall(s,x0-3,121,x1-x0+6,11,'grey',72); s.edge(q)
    r_=roof(s,[(x0-9,82),(x0+8,60),(x1-8,60),(x1+9,82)],'violet',seed=73); s.edge(r_)
    ev=s.rect(x0-10,81,x1-x0+20,3); s.put(ev,'gold' if tier>=3 else 'wood',np.where(s.Y==81,5,2.6)); s.edge(ev); s.shade(s.rect(x0,85,x1-x0,3),(.62,.58,.72))
    for px_ in (cx-28,cx+24): q=s.rect(px_,40,4,22); s.put(q,'steel',4.6-(s.X-px_)*.6); s.edge(q)
    # 프로브 카드: 초록 기판, 금색 탐침
    PCB=[(20,62,52),(30,88,62),(44,116,72),(70,146,84),(112,178,100),(164,208,128),(214,236,170)]
    for k,x in enumerate(range(cx-20,cx+21,5)):
        lean=int(round((cx-x)*.42)); 
        for j in range(17): s.flat(s.rect(x+int(lean*j/17),40+j,2,1),R['gold'][5 if k%2 else 4] if j<14 else (70,48,40))
    side=s.ell(cx-.5,39,36,12); s.put(side,PCB,1.8-(s.X-cx+36)/72); s.edge(side)
    top=s.ell(cx-.5,35,36,12); s.put(top,PCB,4.6-(s.X-cx+36)/72*2.2); s.edge(top)
    s.put(s.ell(cx-.5,35,29,9.4)&~s.ell(cx-.5,35,27,8.6),'gold',4.4); s.put(s.ell(cx-.5,35,15,5),'slate',2.0); s.put(s.ell(cx-.5,34,11,3.4),'slate',3.6)
    for x,y in ((cx-24,34),(cx+22,34),(cx-12,28),(cx+9,28),(cx-13,42),(cx+10,42)): s.flat(s.rect(x,y,3,2),R['gold'][5])
    q=s.rect(cx-31,87,62,34); s.put(q,'steel',np.where((s.Y==87)|(s.X==cx-31),5.6,3.6)-(s.X-cx)/50); s.edge(q)
    q=s.rect(cx-27,91,54,26); s.put(q,'violet',.6); s.edge(q); s.win=(cx-27,91,54,26)
    # 테스터: 화면에 파형
    q=s.rect(x1+5,98,19,34); s.put(q,'slate',4.6-(s.X-x1-5)*.18); s.edge(q); s.flat(s.rect(x1+8,102,13,9),(34,52,58))
    for k,y in enumerate((108,108,104,104,108,108,104,104,108,108,105,105,108)): s.flat(s.rect(x1+8+k,y,1,2),(132,240,150))
    s.flat(s.rect(x1+9,115,3,3),R['gold'][4]); s.flat(s.rect(x1+15,115,3,3),(226,96,80)); s.put(s.line([(x1+8,122),(x1+20,122)],1),'slate',1); s.put(s.line([(x1+8,126),(x1+20,126)],1),'slate',1)
    pipe(s,[(x1+14,98),(x1+14,90),(x1,90)],2)
    if tier>=2: flowers(s,x0+1,126,10,71); flowers(s,x1-12,126,10,72)
    if tier>=3: ivy(s,x0+3,96,4,18,73); lampglow(s,x0-6,98)
    base_tufts(s,(2 if tier>1 else x0-6),cx,B-1,71); base_tufts(s,cx,x1+26,B-1,72); return s
def repairb(tier=1):
    """리페어 공방: 지붕의 레이저 머리와 큰 돋보기 간판"""
    s=S(136,144); B=132; cx=64
    if tier>=2: cyl(s,4,88,13,42,'red',4,bands=(96,120))
    x0,x1=20,108; m=wall(s,x0,78,x1-x0,52,'grey',81); s.edge(m)
    for bx in (x0,x1-5): beam(s,bx,78,5,48,'slate',2.8,seed=bx+8)
    q=wall(s,x0-3,121,x1-x0+6,11,'stone',82); s.edge(q)
    r_=roof(s,[(x0-9,82),(cx-20,46),(cx+20,46),(x1+9,82)],'blue',seed=83); s.edge(r_)
    ev=s.rect(x0-10,81,x1-x0+20,3); s.put(ev,'gold' if tier>=3 else 'wood',np.where(s.Y==81,5,2.6)); s.edge(ev); s.shade(s.rect(x0,85,x1-x0,3),(.62,.58,.72))
    rd=s.rect(cx-22,42,44,5); s.put(rd,'slate',np.where(s.Y<44,5.6,3.4)); s.edge(rd)
    # 레이저 머리
    q=s.rect(cx-24,12,48,6); s.put(q,'steel',np.where(s.Y==12,5.6,3.4)); s.edge(q)
    for px_ in (cx-24,cx+19): q=s.rect(px_,18,5,25); s.put(q,'steel',4.6-(s.X-px_)*.5); s.edge(q)
    q=s.rect(cx-8,16,16,14); s.put(q,'gold',np.where(s.Y==16,5.6,4.0)-(s.X-cx+8)*.16); s.edge(q); s.flat(s.rect(cx-4,20,8,3),R['slate'][1])
    q=s.rect(cx-3,30,6,4); s.put(q,'slate',3.4); s.edge(q)
    s.flat(s.rect(cx-1,34,2,8),(255,96,96)); s.flat(s.rect(cx-1,34,1,8),(255,214,204))
    for x,y in ((cx-6,40),(cx+5,40),(cx-4,37),(cx+3,37),(cx-8,43),(cx+7,43)): s.px(x,y,(255,240,160))
    # 돋보기 간판
    d=np.hypot(s.X-cx+.5,s.Y-63)
    q=s.line([(cx+6,70),(cx+15,79)],4); s.flat(s.line([(cx+6,70),(cx+15,79)],6),OUT); s.put(q,'wood',3.6)
    ring=d<=11; s.put(ring,'gold',5.4-(s.X-cx+11)*.14); s.edge(ring); g=d<=8; s.put(g,'glass',4.6-(s.X-cx+8)*.14); 
    for i in range(3):
        for j in range(3): s.flat(s.rect(cx-5+i*4,59+j*4,3,3),(224,86,70) if (i,j)==(1,1) else (70,104,122))
    q=s.rect(cx-31,87,62,34); s.put(q,'steel',np.where((s.Y==87)|(s.X==cx-31),5.6,3.6)-(s.X-cx)/50); s.edge(q)
    q=s.rect(cx-27,91,54,26); s.put(q,'violet',.6); s.edge(q); s.win=(cx-27,91,54,26)
    # 여분 부품 상자
    q=s.rect(x1+6,108,18,24); s.put(q,'wood',4.6-(s.X-x1-6)*.16); s.edge(q)
    for y in (115,123): s.put(s.rect(x1+6,y,18,1),'wood',1.8)
    s.flat(s.rect(x1+10,110,10,3),R['cream'][4]); s.flat(s.rect(x1+10,118,10,3),R['cream'][4])
    if tier>=2: flowers(s,x0+1,126,10,81); flowers(s,x1-12,126,10,82)
    if tier>=3: ivy(s,x0+3,96,4,18,83); lampglow(s,x0-6,98)
    base_tufts(s,(2 if tier>1 else x0-6),cx,B-1,81); base_tufts(s,cx,x1+26,B-1,82); return s
def link():
    """건물 사이 노란 복도"""
    s=S(40,48); m=wall(s,2,16,34,26,'plaster',3); s.edge(m); q=wall(s,2,36,34,6,'grey',4); s.edge(q); rf=roof(s,[(0,18),(0,8),(38,8),(38,18)],'slate',seed=2,lit=4); s.edge(rf); yellow(s,8,23,22,8); return s
def pond():
    s=S(56,30); q=s.ell(27.5,15,26,13); s.put(q,'stone',4.4-((s.Y-15)/13)*1.2-((np.arctan2((s.Y-15)/13,(s.X-27)/26)*5)%1<.16)*2.2); s.edge(q)
    w=s.ell(27.5,15.5,21.5,9.4); v=noise(56,30,7,3); s.put(w,[(34,88,164),(54,140,210),(78,170,226),(172,226,248)],np.where(v>.66,2,1)); s.put(w&(s.Y<9),[(34,88,164)],0)
    for x,y in ((20,16),(33,12),(37,18)): l=s.ell(x,y,4.5,2.6); s.put(l,'leaf',3.6-(s.X-x)*.2); s.edge(l,R['leaf'][0])
    s.flat(s.rect(32,8,3,3),R['pink'][5]); s.px(33,9,R['gold'][4]); return s
def warehouse(tier=1):
    s=S(110,100); B=90
    m=wall(s,14,50,80,38,'plank',4); s.edge(m); q=wall(s,14,82,80,6,'grey',3); s.edge(q)
    r=roof(s,[(6,54),(20,20),(88,20),(102,54)],'violet' if tier<3 else 'violet',seed=8); s.edge(r)
    rd=s.rect(19,17,70,4); s.put(rd,'violet',np.where(s.Y<19,5.2,3.4)); s.edge(rd); ev=s.rect(5,53,99,3); s.put(ev,'wood',np.where(s.Y==53,4.8,2.4)); s.edge(ev); s.shade(s.rect(14,57,80,3),(.62,.58,.72))
    # 큰 문
    d=s.rect(36,60,36,28); s.put(d,'wood',np.where((s.X-36)%5==0,2,4.0)); s.edge(d)
    for a,b in (((37,61),(53,86)),((70,61),(54,86))): s.put(s.line([a,b],3)&d,'cream',3.4)
    s.put((s.rect(36,60,36,2)|s.rect(36,86,36,2)|s.rect(36,60,2,28)|s.rect(70,60,2,28)|s.rect(53,60,2,28)),'cream',3.8)
    window(s,20,64,9,9,'gold'); window(s,79,64,9,9,'gold')
    g1=s.poly([(44,46),(44,36),(54,26),(64,36),(64,46)]); s.put(g1,'cream',4.4-(s.X-44)/20); s.edge(g1); window(s,50,35,8,7,'gold',sill=False)
    rl=s.line([(41,37),(54,24),(67,37)],3); s.put(rl,'violet',np.where(s.X<54,4.8,2.8)); s.edge(rl)
    if tier>=2:
        crate(s,2,74); crate(s,2,62) if tier>=3 else None; crate(s,94,75)
    if tier>=3: ivy(s,17,60,4,8,2); flowers(s,18,76,13,8); flowers(s,77,76,13,9)
    base_tufts(s,12,36,B-1,5); base_tufts(s,73,96,B-1,6); return s
def crate(s,x,y,w=13,h=12):
    m=s.rect(x,y,w,h); s.put(m,'wood',np.where((s.Y-y)%4==3,2.2,4.2)-(s.X-x)/w*.8); s.put(s.rect(x,y,w,2)|s.rect(x,y+h-2,w,2)|s.rect(x,y,2,h)|s.rect(x+w-2,y,2,h),'wood',np.where((s.Y==y)|(s.X==x),5.2,3.2)); s.edge(m)
def fountain():
    s=S(96,104); cx=48; 
    o=s.ell(cx-.5,82,42,17); s.put(o,'stone',2.6-(s.X-cx)/50); s.edge(o)
    o=s.ell(cx-.5,77,42,17); s.put(o,'cream',4.6-(s.X-cx)/60-(s.Y-77)/30+(h2(((np.arctan2(s.Y-77,(s.X-cx)*.42)+4)*5).astype(int),0,3)-.5)*1.4); s.edge(o)
    i=s.ell(cx-.5,77,34,12); s.put(i,'stone',1.8); w=s.ell(cx-.5,78,33,11); s.a[w]=(255,0,255,255); s.g[w]=0
    p=s.rect(cx-9,62,18,20); s.put(p,'cream',4.8-(s.X-cx+9)/18*2.6-((s.Y-62)%7==6)*1.2); s.edge(p); 
    c=s.rect(cx-13,58,26,5); s.put(c,'cream',np.where(s.Y==58,5.6,3.6)-(s.X-cx)/40); s.edge(c)
    c=s.rect(cx-6,53,12,5); s.put(c,'gold',np.where(s.Y==53,5.4,3)-(s.X-cx)/14); s.edge(c)
    wafer(s,cx,29,25); return s
def dock():
    s=S(84,64)
    for x in (8,38,68):
        for y in (16,40): q=s.rect(x,y,6,20); s.put(q,'wood',np.where(s.X<x+2,3.4,1.6)); s.edge(q)
    d=s.rect(4,4,76,42); fy=(s.Y-4)%6; j=(s.Y-4)//6; ln=(s.X+j*23)%38==0
    s.put(d,'wood',np.where(fy==5,1.5,np.where(fy==0,5,4.0)-(h2(j,0,5)-.5)*1.0-ln*2)); s.edge(d); e=s.rect(4,46,76,4); s.put(e,'wood',np.where(s.X%19<2,1.2,2.4)); s.edge(e)
    for x in (4,74):
        q=s.rect(x,36,6,14); s.put(q,'wood',np.where(s.X<x+2,5,3)); s.edge(q); q=s.rect(x-1,34,8,3); s.put(q,'gold',4.4); s.edge(q)
    crate(s,60,2); crate(s,66,10,11,10); return s
def boat():
    s=S(84,74)
    h=s.poly([(4,44),(80,42),(70,62),(18,62)]); s.put(h,'wood',np.where((s.Y-42)%5==4,1.8,4.2)-(s.X-4)/76*1.0-(s.Y-42)/22*1.0); s.edge(h)
    r=s.poly([(2,42),(82,40),(81,45),(4,47)]); s.put(r,'cream',4.8-(s.X)/84); s.edge(r)
    st=s.poly([(13,55),(74,54),(71,58),(16,59)]); s.put(st,'teal',3.6-(s.X)/84)
    c=wall(s,14,26,26,16,'plaster',3); s.edge(c); rf=s.poly([(10,28),(15,18),(40,18),(45,28)]); s.put(rf,'red',4.4-(s.X-10)/34*1.6-((s.Y-18)%4==3)*1.2); s.edge(rf); window(s,19,31,7,6,'gold',sill=False); window(s,30,31,6,6,'gold',sill=False)
    q=s.rect(34,8,5,11); s.put(q,'steel',4-(s.X-34)*.5); s.edge(q); s.flat(s.rect(34,10,5,3),R['red'][3])
    q=s.rect(76,24,2,17); s.put(q,'wood',2.6); s.edge(q); lampglow(s,76,20)
    return s
def site(w,h):
    """공사 중 비계"""
    s=S(w+8,h+10); x0,y0=4,8
    q=s.rect(x0,y0+h-10,w,8); s.put(q,'stone',np.where(s.Y==y0+h-10,5,3.2)-((s.X-x0)%9==0)*1.4); s.edge(q)
    bk=s.rect(x0+6,y0+h-34,w-12,24); wall(s,x0+6,y0+h-30,w-12,20,'brick',3); s.edge(s.rect(x0+6,y0+h-30,w-12,20))
    n=max(3,w//24)
    for i in range(n+1):
        x=x0+2+int(i*(w-8)/n); p=beam(s,x,y0,4,h-6,seed=i); s.edge(p)
    for yy in (y0+4,y0+h//2-4): p=beam(s,x0-2,yy,w+4,4,seed=yy); s.edge(p)
    for i in range(n):
        x=x0+4+int(i*(w-8)/n); L=s.line([(x,y0+h//2-4),(x+(w-8)//n,y0+6)],2); s.put(L&(s.a[...,3]==0),'wood',2.6)
    pl=beam(s,x0+4,y0+h//2-7,w-8,3,'wood',5); return s
def lot(w=74,h=40):
    s=S(w+8,h+26)
    m=s.ell(w/2+4,h/2+18,w/2,h/2)
    t=2.6+(noise(s.w,s.h,5,3)-.5)*2+(h2(s.X,s.Y,1)-.5)*.6; s.put(m,'sand',t); e=m&~ero(ero(m)); s.put(e&(h2(s.X,s.Y,4)>.35),'grass',1.6+h2(s.X,s.Y,2)*2)
    P=[(8,22),(w-6,22),(8,h+12),(w-6,h+12)]
    for a,b in ((0,1),(2,3),(0,2),(1,3)): s.flat(s.line([(P[a][0]+2,P[a][1]+3),(P[b][0]+2,P[b][1]+3)],1),(236,220,188))
    for (x,y) in P: q=s.rect(x,y,4,12); s.put(q,'wood',np.where(s.X==x,5,3)); s.edge(q); s.flat(s.rect(x,y+2,4,2),R['red'][3])
    return s
def sign():
    s=S(34,36); q=s.rect(14,16,5,18); s.put(q,'wood',np.where(s.X<16,4.6,2.6)); s.edge(q)
    b=s.rect(3,4,28,16); s.put(b,'wood',np.where((s.Y-4)%5==4,2.8,4.6)-(s.X-3)/28*.9); s.edge(b); s.put(s.rect(3,4,28,1),'wood',6); return s
def lamp():
    s=S(18,40); q=s.rect(7,14,4,22); s.put(q,'steel',np.where(s.X<9,2.2,.6)); s.edge(q); q=s.rect(5,34,8,3); s.put(q,'steel',1.6); s.edge(q)
    g=s.rect(4,4,10,10); s.put(g,'gold',5.4-(s.Y-4)*.18-np.abs(s.X-8.5)*.15,glow=True); s.edge(g); s.flat(s.rect(8,4,1,10),(120,80,60)); r=s.poly([(2,4),(6,0),(11,0),(15,4)]); s.put(r,'steel',1.8); s.edge(r); return s
if __name__=='__main__':
    sh=Image.new('RGBA',(470,560),(112,178,74,255)); x=4;y=4;rowh=0
    def F(s):
        if getattr(s,'front',None) is not None: 
            q=S(s.w,s.h); q.blit(s,0,0); q.blit(s.front,0,0); return q
        return s
    L=[burnb(1),burnb(3),probeb(1),probeb(3),repairb(1),repairb(3),seedb(1),seedb(3),plateb(1),plateb(3),cmpb(1),cmpb(3),implant(1),implant(3),anneal(1),anneal(3),depo(1),depo(3),etch(1),etch(2),etch(3),ash(1),ash(3),coat(1),coat(3),scan(1),scan(2),scan(3),develop(1),develop(3),link(),pond(),hwheel(0),hhub(0)]
    for s in L:
        s=F(s).crop()
        if x+s.w>466: x=4;y+=rowh+4;rowh=0
        sh.alpha_composite(s.img(),(x,y)); x+=s.w+4; rowh=max(rowh,s.h)
    sh=sh.crop((0,0,470,min(560,y+rowh+4))); sh.convert('RGB').resize((sh.width*3,sh.height*3),0).save('t2.png'); print(sh.size)
