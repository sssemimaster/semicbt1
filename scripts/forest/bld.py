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
    L=[quarry(1),quarry(3),refinery(1),refinery(3),tower(1),tower(2),tower(3),workshop(1),workshop(3),warehouse(1),warehouse(3),fountain(),dock(),boat(),site(80,60),lot(),sign(),lamp()]
    for s in L:
        s=F(s).crop()
        if x+s.w>466: x=4;y+=rowh+4;rowh=0
        sh.alpha_composite(s.img(),(x,y)); x+=s.w+4; rowh=max(rowh,s.h)
    sh=sh.crop((0,0,470,min(560,y+rowh+4))); sh.convert('RGB').resize((sh.width*3,sh.height*3),0).save('t2.png'); print(sh.size)
