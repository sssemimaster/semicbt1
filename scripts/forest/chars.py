from kit import *
SUIT=[(120,132,170),(168,182,208),(212,222,236),(240,245,250),(255,255,255)]
K=dict(
 rabbit=dict(f=(246,228,216),d=(214,178,170),m=(255,246,240),ear='long',tail='puff',ac=(96,150,214)),
 bear=dict(f=(158,104,72),d=(112,70,56),m=(222,182,142),ear='round',tail=None,ac=(222,150,60)),
 fox=dict(f=(236,136,62),d=(176,84,50),m=(255,238,220),ear='point',tail='fox',ac=(206,84,70)),
 squirrel=dict(f=(192,112,66),d=(134,70,50),m=(250,220,184),ear='tuft',tail='bushy',ac=(72,156,140)),
 raccoon=dict(f=(170,172,186),d=(92,92,112),m=(246,246,248),ear='round',tail='ring',ac=(70,140,214)),
 hedgehog=dict(f=(240,206,168),d=(176,124,92),m=(255,240,218),ear='quill',tail=None,ac=(232,140,56)),
 hamster=dict(f=(244,196,128),d=(196,136,80),m=(255,246,230),ear='round',tail=None,ac=(236,168,48)),
 owl=dict(f=(176,132,96),d=(116,80,66),m=(250,232,200),ear='horn',tail='bird',ac=(120,96,190)),
 frog=dict(f=(134,196,88),d=(74,138,66),m=(226,240,176),ear='eye',tail=None,ac=(76,168,96)),
 mole=dict(f=(116,98,112),d=(78,62,82),m=(246,196,184),ear=None,tail=None,ac=(150,108,200)),
 penguin=dict(f=(62,72,108),d=(40,46,76),m=(250,250,252),ear=None,tail=None,ac=(84,170,210)),
 woodpecker=dict(f=(66,58,80),d=(40,34,52),m=(250,244,236),ear=None,tail='bird',ac=(214,70,60)),
 panda=dict(f=(246,244,240),d=(52,46,62),m=(255,255,255),ear='round',tail=None,ac=(120,160,90)),
 beaver=dict(f=(154,102,68),d=(104,66,48),m=(232,196,150),ear='small',tail=None,ac=(80,150,110)),
 sheep=dict(f=(240,214,192),d=(150,112,104),m=(255,238,226),ear='droop',tail='puff',ac=(196,110,150)),
 turtle=dict(f=(146,194,116),d=(84,128,78),m=(218,234,178),ear=None,tail='shell',ac=(62,150,136)),
 koala=dict(f=(164,170,186),d=(104,108,128),m=(240,242,248),ear='fluffy',tail=None,ac=(204,128,64)),
 mouse=dict(f=(186,184,200),d=(120,114,140),m=(236,232,240),ear='side',tail='thin',ac=(240,186,72)),
 kitty=dict(f=(246,236,224),d=(232,150,86),m=(255,250,244),ear='point',tail='curl',ac=(232,110,132)),
 pig=dict(f=(246,186,186),d=(210,126,136),m=(250,208,204),ear='point',tail='curl',ac=(150,98,72)),
 puppy=dict(f=(232,176,108),d=(160,104,62),m=(255,244,222),ear='droop',tail='curl',ac=(84,152,206)),
 capybara=dict(f=(178,128,82),d=(122,86,62),m=(212,166,118),ear='small',tail=None,ac=(208,96,72)),
 meerkat=dict(f=(222,180,122),d=(108,74,62),m=(250,232,196),ear='small',tail='thin',ac=(92,140,190)),
 monkey=dict(f=(152,100,72),d=(104,66,54),m=(250,208,166),ear='side',tail='curl',ac=(224,170,56)),
 otter=dict(f=(140,100,80),d=(98,68,62),m=(230,206,180),ear='small',tail='otter',ac=(62,88,160)),
)
def animal(kind,dr,fr,carry=False):
    k=K[kind]; s=S(26,34); cx=13; f,d,m=k['f'],k['d'],k['m']; bob=[0,-1,0,-1][fr] if fr>=0 else 0
    y=12+bob; step=[(0,0),(-1,1),(0,0),(1,-1)][fr]
    def r(x,yy,w,h,c): s.flat(s.rect(x,yy,w,h),c)
    side=dr=='s'; up=dr=='u'
    # 꼬리
    def tail():
        if k['tail']=='fox':
            t=[(18,22,4,4),(20,19,4,5),(21,17,3,3)] if not side else [(4,22,5,4),(2,19,5,5),(2,17,3,3)]
            for i,(a,b,w,h) in enumerate(t): r(a,b+bob,w,h,f if i<2 else m)
            r(t[0][0],t[0][1]+3+bob,3,1,d)
        elif k['tail']=='bushy':
            t=[(17,21,5,5),(19,15,5,8),(18,11,5,6)] if not side else [(4,21,5,5),(1,14,6,9),(3,10,5,6)]
            for a,b,w,h in t: s.flat(s.ell(a+w/2-.5,b+h/2-.5+bob,w/2,h/2),f)
            a,b,w,h=t[1]; r(a+2,b+1+bob,1,h-3,m); r(a+w-1,b+3+bob,1,h-4,d)
        elif k['tail']=='ring':
            t=[(17,23,4,4),(20,20,4,5),(21,16,4,5)] if not side else [(5,23,4,4),(2,20,4,5),(1,16,4,5)]
            for i,(a,b,w,h) in enumerate(t):
                s.flat(s.ell(a+w/2-.5,b+h/2-.5+bob,w/2+.3,h/2+.3),f)
                r(a,b+bob+(1 if i else 0),w,2,d)
        elif k['tail']=='bird':
            t=[(17,24,4,3)] if not side else [(4,24,5,3)]
            for a,b,w,h in t: r(a,b+bob,w,h,d); r(a,b+bob,w,1,f)
        elif k['tail']=='puff':
            a=19 if not side else 5
            if up: a=11
            r(a,24+bob,3,3,(255,255,255))
        elif k['tail']=='shell':   # 등딱지: 뒤에서는 크게, 앞·옆에서는 가장자리만
            a=13 if not side else 8; rx=7.6 if not side else 5.2
            q=s.ell(a-.5,y+12.5,rx,6.4); s.put(q,[(58,84,52),(88,122,66),(122,156,82),(166,190,104),(206,218,140)],2.6-(s.X-a)*.2-(s.Y-y-12)*.16); s.edge(q,(52,36,56))
            for dx,dy in ((-4,10),(2,10),(-1,14)): r(a+dx,dy+y,3,2,(92,124,66)); r(a+dx,dy+y,2,1,(184,204,118))
        elif k['tail']=='thin':    # 가늘고 끝이 짙은 꼬리
            a=18 if not side else 6
            r(a,20+bob,2,8,f); r(a,17+bob,2,3,d)
        elif k['tail']=='curl':    # 끝이 말린 꼬리
            pts=[(18,25,3,2),(20,22,2,4),(19,20,3,2),(18,21,2,2)] if not side else [(5,25,3,2),(3,22,2,4),(3,20,3,2),(5,21,2,2)]
            for a,b,w,h in pts: r(a,b+bob,w,h,f)
        elif k['tail']=='otter': r(*( (18,25+bob,5,2) if not side else (3,25+bob,6,2)),d)
    if not up: tail()
    # 발
    for i,ox in enumerate((-4,1)):
        lift=max(0,-step[i]) if not side else 0; fx=cx+ox+(step[i]*2 if side else 0)
        r(fx,28-lift,3,3,k['ac']); r(fx,30-lift,3,1,tuple(int(v*.7) for v in k['ac']))
    # 몸
    b=s.rect(cx-5,y+10,10,8)&~(s.rect(cx-5,y+10,1,1)|s.rect(cx+4,y+10,1,1)); s.put(b,SUIT,np.where(s.X<cx-1,3.4,np.where(s.X>cx+2,1.4,2.8))-(s.Y>y+16)*.9)
    if not up and not side: r(cx-1,y+11,1,6,k['ac']); r(cx-4,y+15,9,1,SUIT[1])
    if up: r(cx-4,y+15,9,1,SUIT[1])
    # 팔
    if carry and not up:
        r(cx-6,y+12,2,3,SUIT[2]); r(cx+5,y+12,2,3,SUIT[1])
    else:
        sw=step[0]
        if side: r(cx-1+sw*2,y+12,3,4,SUIT[1]); r(cx-1+sw*2,y+16,3,1,k['ac'])
        else: r(cx-6,y+11+max(0,sw),2,5,SUIT[3]); r(cx-6,y+15+max(0,sw),2,1,k['ac']); r(cx+4,y+11+max(0,-sw),2,5,SUIT[1]); r(cx+4,y+15+max(0,-sw),2,1,k['ac'])
    # 귀
    e=k['ear']
    if e=='long':
        for ex,t in ((cx-5,0),(cx+2,1)):
            r(ex,y-9+t,3,9,f); r(ex+1,y-8+t,1,7,(250,170,176) if not up else f); r(ex+2,y-8+t,1,8,d)
    elif e=='round':
        for ex in (cx-7,cx+3): s.flat(s.ell(ex+1.5,y+.5,2.4,2.4),d if kind=='panda' else f); r(ex+1,y,2,2,d if kind=='panda' or up else m)
    elif e in('point','tuft'):
        for ex,sg in ((cx-6,0),(cx+2,1)):
            for j in range(5): r(ex+(j//2 if 0 else (4-j)//2),y-4+j,1+j,1,f if j>1 or e=='tuft' else d)
            if not up: r(ex+2,y-1,1,2,(250,190,170))
        if e=='tuft': r(cx-4,y-6,1,2,d); r(cx+4,y-6,1,2,d)
    elif e=='horn':   # 올빼미 귀깃
        for ex,sg in ((cx-6,-1),(cx+3,1)):
            for j in range(5): r(ex+(j//2 if sg<0 else 1-j//2+0),y-4+j,1+j//1 if j<3 else 3,1,d if j<2 else f)
    elif e=='eye':    # 개구리: 후드 위로 솟은 눈
        for ex in (cx-6,cx+2):
            s.flat(s.ell(ex+1.5,y-1.5,2.9,2.9),f)
            if not up: s.flat(s.ell(ex+1.5,y-1.5,1.9,1.9),(255,252,240)); r(ex+(1 if not side else 2),y-2,2,2,(48,32,44))
    elif e=='quill':   # 고슴도치: 후드 위로 솟은 가시
        Q=[(-7,3,-9,-1),(-6,0,-7,-4),(-3,-1,-4,-6),(0,-2,0,-7),(3,-1,4,-6),(6,0,7,-4),(7,3,9,-1)]
        for i,(a,b,c1,d1) in enumerate(Q):
            q=s.poly([(cx-1+a-2,y+b+3),(cx-1+c1,y+d1),(cx-1+a+2,y+b+3)]); s.flat(q,(122,84,72) if i%2 else (150,106,84))
            s.px(int(cx-1+c1),int(y+d1+1),(236,206,170))
    elif e=='droop':   # 양: 옆으로 처진 귀
        for ex,sg in ((cx-9,-1),(cx+5,1)):
            r(ex,y+3,4,3,d); r(ex+(0 if sg<0 else 1),y+4,3,1,(232,170,168))
    elif e=='fluffy':  # 코알라: 크고 보송한 귀
        for ex in (cx-7,cx+6):
            s.flat(s.ell(ex,y+1.5,3.8,3.8),f); s.flat(s.ell(ex,y+1.5,2.1,2.1),d if up else m)
    elif e=='side':    # 원숭이: 옆에 붙은 둥근 귀
        for ex in (cx-8,cx+6):
            s.flat(s.ell(ex+.5,y+5.5,2.7,3.1),f); s.flat(s.ell(ex+.5,y+5.5,1.4,1.7),f if up else m)
    elif e=='small':
        for ex in (cx-7,cx+4): r(ex,y+1,3,3,f); r(ex+1,y+2,1,1,d)
    # 후드
    h=(s.ell(cx-.5,y+5,7,6.2)); 
    if kind=='otter':   # 뱃사공: 모자와 목도리
        s.put(h,[d,f,f,tuple(min(255,int(v*1.12)) for v in f)],1.6-(s.X-cx)*.12-(s.Y-y-5)*.08)
        q=s.rect(cx-6,y-1,12,3); s.put(q,'blue',np.where(s.Y==y-1,3,2)); q=s.rect(cx-5,y-4,10,3); s.put(q,'cream',4.6-(s.X-cx+5)*.14); r(cx-1,y-1,2,2,R['gold'][4])
        r(cx-5,y+10,10,2,R['red'][3]); r(cx-5,y+11,10,1,R['red'][2])
    else: s.put(h,SUIT,3.3-(s.X-cx)*.16-(s.Y-y-5)*.16)
    if kind=='sheep':    # 후드 위로 삐져나온 양털
        for dx,dy,rr in ((-4,0,2.4),(-1,-2,2.9),(3,0,2.4)):
            q=s.ell(cx+dx,y+dy,rr,rr); s.put(q,[(196,178,170),(226,212,200),(246,238,226),(255,250,242),(255,255,255)],2.6-(s.X-cx-dx)*.4-(s.Y-y-dy)*.5); s.edge(q,(150,126,130))
    if kind=='capybara':  # 머리에 얹은 귤
        q=s.ell(cx-.5,y-2.5,3.4,3.1); s.put(q,[(150,70,30),(206,104,36),(238,142,44),(252,180,68),(255,214,120)],2.8-(s.X-cx)*.35-(s.Y-y+3)*.35); s.edge(q,(110,56,40)); r(cx-1,y-6,2,1,(84,128,60)); s.px(cx+1,y-7,(120,168,72)); s.px(cx-2,y-4,(255,236,170))
    if kind=='woodpecker':   # 붉은 볏
        for j,w in enumerate((2,4,6)): r(cx-1-w//2+(0 if not side else -1),y-3+j,w,1,R['red'][4 if j==0 else 3])
    if up:
        r(cx-4,y+3,8,1,SUIT[1]) if kind!='otter' else None; tail() 
    elif side:
        fc=(s.rect(cx+0,y+3,7,6))&h if kind!='otter' else s.rect(cx+0,y+3,7,6)&h; s.flat(fc,m if kind=='penguin' else f); r(cx+6,y+5,2,3,(70,60,72)) if kind=='koala' else None; r(cx+2,y+3,4,4,d) if kind=='meerkat' else None; r(cx+1,y+4,4,3,d) if kind=='raccoon' else None; r(cx+4,y+6,4,3,m); r(cx+7,y+6,1,1,(60,36,46)); r(cx+3,y+4,2,2,(48,32,44)); s.px(cx+3,y+4,(255,255,255)); r(cx+1,y+7,2,1,(250,160,150))
    else:
        fc=s.rect(cx-5,y+3,10,6)&~(s.rect(cx-5,y+3,1,1)|s.rect(cx+4,y+3,1,1)|s.rect(cx-5,y+8,1,1)|s.rect(cx+4,y+8,1,1)); s.flat(fc,f); s.flat(fc&(s.Y==y+3),d)
        if kind=='raccoon': r(cx-5,y+4,4,3,d); r(cx+1,y+4,4,3,d); r(cx-5,y+7,10,1,m)
        if kind=='owl':
            for ex in (cx-5,cx+1): r(ex,y+3,4,4,m)
            r(cx-1,y+6,2,2,(240,168,56))
        elif kind=='frog': r(cx-5,y+6,10,3,m); r(cx-3,y+6,6,1,d)
        elif kind=='mole': r(cx-3,y+6,6,3,m); r(cx-1,y+5,2,2,(240,132,140)); r(cx-1,y+8,2,1,(150,80,90))
        elif kind=='woodpecker': r(cx-4,y+4,3,3,m); r(cx+1,y+4,3,3,m); r(cx-1,y+6,2,4,(150,150,168)); s.px(cx-1,y+9,(90,90,108))
        elif kind=='panda': r(cx-5,y+3,3,4,d); r(cx+2,y+3,3,4,d); r(cx-1,y+6,2,2,(52,46,62))
        elif kind=='beaver': r(cx-3,y+6,6,2,m); r(cx-1,y+5,2,2,(70,42,40)); r(cx-1,y+8,2,2,(255,252,230)); s.px(cx,y+9,(200,190,170))
        elif kind=='sheep': r(cx-2,y+6,4,3,m); r(cx-1,y+6,2,1,(196,112,120)); s.px(cx-1,y+8,(150,96,100)); s.px(cx,y+8,(150,96,100))
        elif kind=='turtle': r(cx-3,y+6,6,3,m); s.px(cx-2,y+6,d); s.px(cx+1,y+6,d); r(cx-2,y+8,4,1,d)
        elif kind=='koala': r(cx-3,y+6,6,3,m); r(cx-1,y+5,2,3,(70,60,72)); s.px(cx-1,y+5,(150,138,154))
        elif kind=='mouse': r(cx-2,y+6,4,3,m); r(cx-1,y+6,2,2,(240,132,150)); s.px(cx-4,y+8,d); s.px(cx+3,y+8,d)
        elif kind=='kitty': r(cx-5,y+3,4,2,d); r(cx+3,y+3,2,3,(120,104,116)); r(cx-2,y+6,4,3,m); r(cx-1,y+6,2,1,(236,120,136)); s.px(cx-2,y+8,(140,100,104)); s.px(cx+1,y+8,(140,100,104))
        elif kind=='pig': r(cx-3,y+5,6,4,(236,140,150)); r(cx-3,y+5,6,1,(250,176,180)); r(cx-2,y+6,1,2,(140,66,82)); r(cx+1,y+6,1,2,(140,66,82))
        elif kind=='puppy': r(cx-4,y+5,8,4,m); r(cx-1,y+5,2,2,(70,44,50)); r(cx-1,y+8,2,1,(244,128,140)); r(cx-4,y+3,2,1,m); r(cx+2,y+3,2,1,m)
        elif kind=='capybara': r(cx-4,y+5,8,4,m); r(cx-3,y+5,6,1,d); s.px(cx-2,y+6,(70,40,40)); s.px(cx+1,y+6,(70,40,40)); r(cx-1,y+8,2,1,d)
        elif kind=='meerkat': r(cx-5,y+3,4,4,d); r(cx+1,y+3,4,4,d); r(cx-3,y+6,6,3,m); r(cx-1,y+6,2,1,(70,40,50))
        elif kind=='monkey':
            for ex in (cx-5,cx+1): r(ex,y+3,4,4,m)
            r(cx-4,y+6,8,3,m); r(cx-1,y+6,1,1,d); r(cx,y+6,1,1,d); r(cx-2,y+8,4,1,d)
        elif kind=='penguin': r(cx-4,y+5,8,4,m); r(cx-5,y+4,4,2,m); r(cx+1,y+4,4,2,m); r(cx-1,y+6,3,2,(244,152,48)); s.px(cx,y+8,(214,112,40))
        else: r(cx-2,y+6,4,3,m); r(cx-1,y+6,2,1,(70,40,50))
        for ex in (() if kind=='frog' else (cx-4,cx+2)): r(ex,y+4,2,2,(48,32,44)); s.px(ex,y+4,(255,255,255))
        s.px(cx-5,y+7,(250,160,150)); s.px(cx+4,y+7,(250,160,150)); s.px(cx-4,y+7,(250,170,158)); s.px(cx+3,y+7,(250,170,158))
    if carry and not up:
        ox=cx-5 if not side else cx+2
        q=s.rect(ox,y+11,10,7); s.put(q,'gold',np.where(s.Y==y+11,5,3)-(s.X-ox)*.1); s.edge(q); r(ox+2,y+14,6,2,(110,70,60)); r(ox+3,y+14,4,1,(224,232,244))
    if side and kind=='woodpecker': r(cx+7,y+5,5,1,(150,150,168)); r(cx+7,y+6,3,1,(90,90,108))
    if side and kind=='beaver': r(cx+6,y+7,2,3,(255,252,230))
    if kind=='panda' and not up and not side:
        for ex in (cx-4,cx+2): s.px(ex,y+4,(255,255,255))
    if side and kind=='penguin': r(cx+6,y+6,4,2,(244,152,48))
    if side and kind=='pig': r(cx+6,y+5,3,4,(236,140,150)); s.px(cx+8,y+6,(140,66,82)); s.px(cx+8,y+7,(140,66,82))
    if side and kind=='mouse': r(cx+7,y+6,2,2,(240,132,150))
    if side and kind=='mole': r(cx+6,y+5,3,2,(240,132,140))
    s.outline((52,36,56)); return s
# ---------- 아이템·아이콘 (24x24) ----------
CU=[(110,46,30),(164,72,40),(212,108,54),(244,152,84),(255,214,160)]   # 구리 금속색
def icon(n):
    s=S(24,24); 
    if n=='quartz':
        for (p,t) in (([(5,20),(3,12),(8,4),(12,9),(12,20)],0),([(11,20),(11,8),(16,3),(20,10),(20,20)],-.3),([(4,21),(9,14),(15,13),(21,21)],.4)):
            q=s.poly(p); x0=min(a for a,_ in p); w=max(a for a,_ in p)-x0; s.put(q,'quartz',4.9-(s.X-x0)/w*3.6+t+np.where(np.sin(s.X*.9+s.Y*1.3)>.8,.8,0)); s.edge(q,(70,48,90))
    elif n=='poly':
        M=[(46,52,80),(74,84,116),(108,122,154),(148,164,192),(196,210,228),(236,243,248),(255,255,255)]
        F=[([(3,13),(8,6),(12,12),(6,19)],4.4),([(8,6),(15,3),(18,8),(12,12)],5.4),([(18,8),(21,13),(17,20),(12,12)],2.0),([(12,12),(17,20),(11,21),(6,19)],3.0)]
        for p,t in F: q=s.poly(p); s.put(q,M,t+(h2(s.X//2,s.Y//2,3)-.5)*1.1)
        s.edge(s.a[...,3]>0); 
        for p,_ in F: s.flat(s.line([p[2],p[0]],1)&(h2(s.X,s.Y,1)>.3),M[6]) if _>4 else None
        s.px(9,8,M[6]); s.px(10,8,M[6]); s.px(6,12,M[6])
    elif n=='ingot':
        q=s.rect(6,8,12,11)|s.poly([(6,8),(11,1),(12,1),(17,8)])|s.poly([(6,18),(9,22),(14,22),(17,18)]); t=np.interp((s.X-6)/12,[0,.15,.35,.65,1],[2.2,4.2,5.9,2.8,1.4]); s.put(q,[(46,52,82),(72,84,118),(104,120,154),(146,164,192),(194,208,224),(232,240,246),(255,255,255)],t-((s.Y%4)==0)*.6); s.edge(q); s.flat(s.rect(11,0,2,2),OUT)
    elif n=='wafer':
        d=np.hypot(s.X-11.5,s.Y-11.5); q=d<=9.4; v=(s.X-11.5)*.7+(s.Y-11.5); M=[(92,108,150),(126,148,186),(164,186,212),(204,220,234),(238,246,250),(255,255,255)]
        s.put(q,M,np.where(np.abs(v+3)<2.2,4.6,np.where(np.abs(v-5)<1.2,4,2.4-(v)*.06))); s.put(q&(d>8.2),M,np.where(s.X+s.Y<22,5,1)); 
        q2=q&(np.abs(v-1.5)<.8); s.a[q2,:3]=(176,206,236); q3=q&(np.abs(v+7)<.8); s.a[q3,:3]=(214,200,236); s.edge(q); s.flat(s.rect(11,20,2,2),OUT)
    elif n in('clean','oxd','oxw'):
        C={'clean':[(120,150,190),(156,190,224),(196,222,242),(228,242,250),(255,255,255)],
           'oxd':[(140,94,62),(176,126,80),(210,166,112),(234,202,150),(255,240,208)],
           'oxw':[(48,44,128),(74,68,174),(104,98,214),(146,146,240),(214,216,255)]}[n]
        d=np.hypot(s.X-11.5,s.Y-11.5); q=d<=9.4; v=(s.X-11.5)*.7+(s.Y-11.5)
        s.put(q,C,np.where(np.abs(v+3)<2.2,3.4,np.where(np.abs(v-5)<1.2,2.7,1.7-v*.05))); s.put(q&(d>8.2),C,np.where(s.X+s.Y<22,4,.6)); s.edge(q); s.flat(s.rect(11,20,2,2),OUT)
        if n=='clean':
            p=s.poly([(17,9),(21,15),(20,19),(17,20),(14,19),(13,15)]); s.put(p,'blue',4.4-(s.X-14)*.3); s.edge(p); s.px(15,15,(255,255,255)); s.px(15,16,(255,255,255))
    elif n in('resist','latent','pat'):
        C={'resist':[(150,58,46),(196,88,56),(230,126,74),(248,168,106),(255,222,176)],'latent':[(120,56,84),(166,82,106),(204,118,126),(230,158,150),(255,214,206)],'pat':[(44,44,112),(66,64,158),(94,92,200),(136,138,232),(210,214,255)]}[n]
        d=np.hypot(s.X-11.5,s.Y-11.5); q=d<=9.4; v=(s.X-11.5)*.7+(s.Y-11.5)
        s.put(q,C,np.where(np.abs(v+3)<2.2,3.2,np.where(np.abs(v-5)<1.2,2.6,1.7-v*.05)))
        if n!='resist':
            X,Y=s.X-3,s.Y-3; g=((X%6==0)|(Y%6==0)); 
            if n=='latent': s.put(q&g,C,3.6)
            else:
                s.a[q&g,:3]=(236,140,84); inn=q&~g&(((X%6)%2==0)&(Y%6>1)&(Y%6<5)); s.a[inn,:3]=(240,156,96)
        s.put(q&(d>8.2),C,np.where(s.X+s.Y<22,4,.6)); s.edge(q); s.flat(s.rect(11,20,2,2),OUT)
    elif n in('etd','etw','circ'):
        C={'etd':[(30,84,92),(44,124,128),(66,166,158),(112,206,190),(208,250,232)],'etw':[(40,96,60),(62,136,76),(96,176,92),(146,212,120),(224,250,190)],'circ':[(112,72,34),(160,108,40),(210,152,52),(244,196,84),(255,238,170)]}[n]
        d=np.hypot(s.X-11.5,s.Y-11.5); q=d<=9.4; v=(s.X-11.5)*.7+(s.Y-11.5)
        s.put(q,C,np.where(np.abs(v+3)<2.2,3.0,1.8-v*.05))
        X,Y=s.X-3,s.Y-3; g=q&((X%6==0)|(Y%6==0))
        if n=='circ':
            s.put(g,C,.4); s.put(q&~g&((X%6==2)|(X%6==4))&(Y%6>1),C,4); s.put(q&~g&(Y%6==3),C,4)
        else:
            s.put(g,C,.6); s.put(q&~g&(X%6>1)&(X%6<5)&(Y%6>1)&(Y%6<5),C,.2 if n=='etd' else .9)
            if n=='etw': s.put(q&~g&(X%6==3)&(Y%6==5),C,.2)
        s.put(q&(d>8.2),C,np.where(s.X+s.Y<22,4,.6)); s.edge(q); s.flat(s.rect(11,20,2,2),OUT)
    elif n in('ip','anl','dfc','dfp','dfa'):
        C={'ip':[(92,40,96),(132,58,130),(176,86,160),(214,132,190),(250,208,232)],'anl':[(120,52,30),(172,78,38),(220,116,50),(248,166,80),(255,224,170)],'dfc':[(30,70,120),(46,104,164),(74,146,206),(130,190,232),(214,240,255)],'dfp':[(72,74,90),(108,112,130),(150,156,174),(194,200,214),(240,244,250)],'dfa':[(24,96,86),(36,138,116),(66,184,148),(128,222,184),(214,252,232)]}[n]
        d=np.hypot(s.X-11.5,s.Y-11.5); q=d<=9.4; v=(s.X-11.5)*.7+(s.Y-11.5)
        s.put(q,C,np.where(np.abs(v+3)<2.2,3.0,1.8-v*.05))
        X,Y=s.X-3,s.Y-3; g=q&((X%6==0)|(Y%6==0))
        if n=='ip': s.put(g,C,.5); s.put(q&~g&(X%3==1)&(Y%3==1),C,4)
        elif n=='anl': s.put(g,C,.8); s.put(q&~g&(X%6==3)&(Y%6==3),C,4)
        else:
            s.put(g,C,.9)
            if n=='dfa': s.put(q&((Y%3)==1),C,3.4)
        s.put(q&(d>8.2),C,np.where(s.X+s.Y<22,4,.6)); s.edge(q); s.flat(s.rect(11,20,2,2),OUT)
    elif n in('sd','cup','mtl'):
        C={'sd':[(96,56,40),(140,84,54),(184,118,74),(222,160,104),(250,210,160)],'cup':[(110,46,30),(164,72,40),(212,108,54),(244,152,84),(255,214,160)],'mtl':[(52,62,96),(78,94,130),(112,132,166),(160,180,208),(222,234,248)]}[n]
        d=np.hypot(s.X-11.5,s.Y-11.5); q=d<=9.4; v=(s.X-11.5)*.7+(s.Y-11.5)
        s.put(q,C,np.where(np.abs(v+3)<2.2,3.4,2.0-v*.05))
        if n=='sd':
            for rr in (7.2,4.4,1.8): s.put(q&(np.abs(d-rr)<.6),C,.8)
        elif n=='cup': s.put(q&(np.abs(v-3.5)<1.0),C,4)
        else:
            for y,x0,x1 in ((6,6,15),(10,9,19),(14,4,13),(17,10,16)):
                w=q&s.rect(x0,y,x1-x0,2); s.flat(w,(244,166,86)); s.flat(q&s.rect(x0,y,x1-x0,1),(255,214,150))
                s.flat(q&s.rect(x0,y,2,2),(255,232,180))
        s.put(q&(d>8.2),C,np.where(s.X+s.Y<22,4,.6)); s.edge(q); s.flat(s.rect(11,20,2,2),OUT)
    elif n=='target':
        q=s.ell(11.5,7,10,4.6); s.put(q,CU,3.2-(s.X-2)*.1); s.edge(q); s.put(s.ell(11.5,7,5,2),CU,3.8)
        for x,y in ((5,14),(9,17),(14,15),(17,18),(11,13),(7,20),(13,20)): s.flat(s.rect(x,y,2,2),CU[4] if x%2 else CU[3]); s.px(x,y+2,OUT)
    elif n=='drop':
        q=s.ell(11.5,15,6.4,6.4)|s.poly([(11.5,2),(17,12),(6,12)]); s.put(q,'teal',4.4-(s.X-6)*.22-(s.Y-10)*.06); s.edge(q); s.flat(s.rect(8,13,2,4),(255,255,255))
    elif n=='disc':
        q=s.ell(11.5,15,10,6); s.put(q,'slate',4.2-(s.X-2)*.12); s.edge(q); p=s.ell(11.5,13,10,6); s.put(p,'steel',4.8-(s.X-2)*.16); s.edge(p)
        w=s.ell(10,11,5,3); s.put(w,CU,3.6-(s.X-5)*.18); s.edge(w); s.px(15,14,(255,255,255)); s.px(17,15,(255,255,255)); s.px(16,13,(214,240,255))
    elif n in('bin','tsw','gdw'):
        C={'bin':[(104,44,30),(156,66,40),(206,104,54),(238,150,82),(255,206,140)],'tsw':[(52,62,96),(78,94,130),(112,132,166),(160,180,208),(222,234,248)],'gdw':[(40,86,56),(58,122,72),(86,160,90),(140,200,118),(220,246,190)]}[n]
        d=np.hypot(s.X-11.5,s.Y-11.5); q=d<=9.4; v=(s.X-11.5)*.7+(s.Y-11.5)
        s.put(q,C,np.where(np.abs(v+3)<2.2,3.4,2.2-v*.05))
        if n=='bin':
            for x,h in ((7,6),(11,9),(15,6)):
                for j in range(h): s.flat(s.rect(x+(1 if (j//2)%2 else 0),16-j,2,1),(255,236,150) if j<h-2 else (255,252,220))
        else:
            for y in range(4,19,4):
                for x in range(4,19,4):
                    w=s.rect(x,y,3,3)&(d<=8.2)
                    bad=(x,y) in ((8,8),(16,12),(12,16))
                    s.flat(w,(232,104,92) if bad else (150,232,140) if n=='tsw' else (246,255,236))
        s.put(q&(d>8.2),C,np.where(s.X+s.Y<22,4,.6)); s.edge(q); s.flat(s.rect(11,20,2,2),OUT)
    elif n=='heat':
        q=s.rect(9,3,6,14)|s.ell(11.5,17.5,5.5,5); s.put(q,'steel',5-(s.X-6)*.2); s.edge(q)
        s.flat(s.rect(11,7,2,11),(224,76,60)); s.flat(s.ell(11.5,17.5,3.2,3),(224,76,60)); s.flat(s.rect(10,16,1,2),(255,188,170))
        for y in (5,8,11): s.flat(s.rect(15,y,3,1),OUT)
    elif n=='needle':
        q=s.ell(11.5,8,10,5.4); s.put(q,'leaf' if 'leaf' in R else 'teal',4.2-(s.X-2)*.12); s.edge(q); s.put(s.ell(11.5,8,4.4,2.4),'slate',1.4)
        for i,x in enumerate((6,9,14,17)):
            for j in range(8): s.flat(s.rect(x+(1 if x<11 else -1)*(j//3),12+j,1,1),R['gold'][4] if j<6 else OUT)
    elif n=='fuse':
        q=s.rect(8,2,8,8); s.put(q,'steel',5-(s.X-8)*.4); s.edge(q); q=s.rect(10,9,4,3); s.put(q,'slate',3); s.edge(q)
        s.flat(s.rect(11,12,2,6),(255,96,96)); s.flat(s.rect(11,12,1,6),(255,210,200))
        s.flat(s.rect(3,18,7,3),(232,160,80)); s.flat(s.rect(14,18,7,3),(232,160,80))
        for x,y in ((9,16),(14,16),(8,19),(15,19),(11,21),(12,15)): s.px(x,y,(255,240,160))
    elif n in('chp','wbd','fbd'):     # 칩 / 기판 위의 칩
        if n=='chp':
            q=s.rect(2,4,20,17); s.put(q,'slate',3.4-(s.X-2)*.06); s.edge(q); s.flat(s.rect(3,5,18,1),R['slate'][5])
            for y in (7,14):
                for x in (4,10,16): w=s.rect(x,y,5,5); s.put(w,[(40,86,130),(66,128,176),(106,176,212),(176,224,240)],2.4-(s.X-x+s.Y-y)*.3); s.px(x+1,y+1,(240,252,255)); s.flat(s.rect(x+1,y+3,3,1),(240,200,120))
        else:
            q=s.poly([(1,14),(12,8),(23,14),(12,21)]); s.put(q,'leaf',4-(s.X-2)*.06); s.edge(q); s.flat(s.poly([(1,15),(12,21),(12,23),(1,17)]),(30,84,62)); s.flat(s.poly([(12,21),(23,15),(23,17),(12,23)]),(22,64,54))
            up=0 if n=='wbd' else -1
            q=s.poly([(6,12+up),(12,9+up),(18,12+up),(12,15+up)]); s.put(q,[(40,86,130),(66,128,176),(106,176,212),(176,224,240)],2.6-(s.X-6)*.16) if n=='wbd' else s.put(q,'steel',5-(s.X-6)*.22); s.edge(q)
            if n=='wbd':
                for a,b,c_,d_ in ((7,12,3,14),(9,14,6,17),(15,14,18,17),(17,12,21,14)): s.flat(s.line([(a,b),((a+c_)//2,b-3),(c_,d_)],1),(255,214,96))
            else:
                for x,y in ((7,14),(10,16),(14,16),(17,14)): s.flat(s.rect(x,y,2,2),(255,214,96)); s.px(x,y,(255,250,220))
    elif n in('pkg','fin'):
        for i in range(5):
            for x,y in ((1,6+i*3),(20,6+i*3)): s.flat(s.rect(x,y,3,2),OUT); s.flat(s.rect(x,y,3,1),R['steel'][4])
        q=s.rect(4,3,16,18); s.put(q,'slate',2.6-(s.X-4)*.05-(s.Y-3)*.04); s.edge(q); s.flat(s.rect(5,4,14,1),R['slate'][4]); s.flat(s.rect(6,6,2,2),R['slate'][5])
        if n=='fin':
            p=s.poly([(12,6),(14,10),(18,10),(15,13),(16,18),(12,15),(8,18),(9,13),(6,10),(10,10)]); s.put(p,'gold',5-(s.X-6)*.12); s.edge(p,(150,96,40))
        else:
            for y,w in ((10,10),(13,8),(16,9)): s.flat(s.rect(7,y,w,1),(196,204,214))
    elif n=='blade':
        d=np.hypot(s.X-11.5,s.Y-10); q=d<=9.4; s.put(q,'steel',4.8-(s.X-11.5)*.14-(s.Y-10)*.12); s.edge(q); s.put((d<=9.4)&(d>8),'gold',4.4); q=d<=3.4; s.put(q,'slate',3); s.edge(q); s.px(11,9,(240,248,255)); s.flat(s.rect(2,20,20,2),(106,176,212)); s.flat(s.rect(11,18,2,4),OUT)
    elif n=='bondw':
        q=s.poly([(8,2),(16,2),(13,11),(11,11)]); s.put(q,'cream',4.8-(s.X-8)*.2); s.edge(q); s.flat(s.rect(11,11,2,3),(255,214,96)); q=s.ell(11.5,15,2.6,2.4); s.put(q,'gold',5); s.edge(q); q=s.rect(3,18,18,4); s.put(q,'leaf',3); s.edge(q); s.flat(s.rect(8,17,8,1),R['steel'][4])
    elif n=='bondf':
        q=s.rect(4,5,16,6); s.put(q,'steel',np.where(s.Y==5,5.6,3.6)); s.edge(q)
        for x in (5,9,13,17): q=s.ell(x+.5,13.5,1.7,1.9); s.put(q,'gold',5); s.edge(q)
        q=s.rect(2,17,20,4); s.put(q,'leaf',3.4); s.edge(q)
    elif n=='mold':
        q=s.rect(3,4,18,6); s.put(q,'steel',np.where(s.Y==4,5.6,3.6)); s.edge(q); q=s.rect(3,15,18,6); s.put(q,'steel',np.where(s.Y==15,5,3)); s.edge(q); q=s.rect(6,10,12,5); s.put(q,'slate',1.4); s.edge(q); s.flat(s.rect(7,11,10,1),R['slate'][3]); s.flat(s.rect(11,1,2,3),R['gold'][4])
    elif n=='gift':
        q=s.rect(3,9,18,12); s.put(q,'red',4.4-(s.X-3)*.1); s.edge(q); q=s.rect(2,6,20,4); s.put(q,'red',np.where(s.Y==6,5.4,4)); s.edge(q); s.put(s.rect(10,6,4,15),'gold',5)
        for sg in (-1,1): q=s.ell(11.5+sg*4,4,3.6,2.4); s.put(q,'gold',4.6); s.edge(q)
        q=s.rect(10,3,4,3); s.put(q,'gold',5.4)
    elif n=='beam':
        p=s.poly([(3,4),(9,4),(20,17),(16,21)]); s.put(p,'violet',3.6-(s.X-s.Y)*.06); s.edge(p); q=s.rect(2,2,8,6); s.put(q,'steel',4.4-(s.X-2)*.25); s.edge(q)
        q=s.ell(16.5,19,6,3.4); s.put(q,'gold',4.6-(s.X-11)*.2); s.edge(q); s.px(16,17,(255,255,255))
    elif n=='rtp':
        for i,y in enumerate((3,8)):
            q=s.rect(3,y,18,4); s.put(q,'gold',np.where(s.Y==y,5.6,4.0)); s.edge(q)
        q=s.ell(11.5,18,9,3.4); s.put(q,'red',4.2-(s.X-3)*.08); s.edge(q)
        for x in (6,11,16): s.flat(s.rect(x,13,2,3),R['red'][4])
    elif n=='layer':
        for i,(y,c) in enumerate(((15,'slate'),(10,'teal'),(5,'blue'))):
            p=s.poly([(12,y-3),(22,y+1),(12,y+5),(2,y+1)]); s.put(p,c,4.4-(s.X-2)*.09); s.edge(p)
    elif n=='plasma':
        q=s.ell(11.5,13,9.5,8.5); s.put(q,'slate',4.6-(s.X-4)*.2); s.edge(q); w=s.ell(11.5,13,6,5.5); s.put(w,'violet',4.8-np.hypot(s.X-11.5,s.Y-13)*.5); s.edge(w)
        for a in ((11,9),(9,12),(13,13),(11,15)): s.px(a[0],a[1],(255,255,255))
        q=s.rect(8,1,8,4); s.put(q,'copper',4.4-(s.X-8)*.3); s.edge(q)
    elif n=='ash':
        p=s.poly([(12,2),(17,9),(20,14),(18,19),(14,22),(9,22),(5,18),(4,13),(8,9),(9,13),(11,9)]); s.put(p,'red',3.4+(s.Y-12)*.06); s.edge(p)
        p=s.poly([(12,10),(16,16),(15,20),(12,21),(9,20),(8,16)]); s.put(p,'gold',4.8); s.px(12,18,(255,255,240)); s.px(12,19,(255,255,240))
    elif n=='prdrop':
        q=s.rect(6,9,12,12); t=np.interp((s.X-6)/12,[0,.2,.6,1],[2.2,3.6,2,.8]); s.put(q,'amber',t-1.0); s.edge(q); q=s.rect(9,4,6,5); s.put(q,'amber',2-(s.X-9)*.3); s.edge(q); q=s.rect(8,1,8,4); s.put(q,'slate',4-(s.X-8)*.3); s.edge(q)
        s.flat(s.rect(8,12,8,6),(255,250,232)); p=s.poly([(12,12),(14,15),(13,17),(11,17),(10,15)]); s.flat(p,(222,116,60)); s.px(7,10,(255,240,190)); s.px(7,11,(255,240,190))
    elif n=='mask':
        q=s.rect(3,3,18,18); s.put(q,'steel',np.where((s.X==3)|(s.Y==3),6,np.where((s.X==20)|(s.Y==20),2.4,4.4))); s.edge(q); i=s.rect(6,6,12,12); s.flat(i,(206,232,240)); K=(46,40,72)
        for a,b,w,h in ((7,7,10,2),(7,11,4,1),(13,11,4,1),(7,14,2,3),(11,13,2,4),(15,14,2,3)): s.flat(s.rect(a,b,w,h),K)
        s.px(4,4,(255,255,255)); s.px(4,19,(200,60,70)); s.px(19,4,(200,60,70))
    elif n=='bridge':
        d=s.rect(1,11,22,5); s.put(d,'wood',np.where(s.X%4==0,2,4.2)); s.edge(d)
        for x in (2,10,18): q=s.rect(x,6,4,14); s.put(q,'wood',np.where(s.X==x,5,3)); s.edge(q)
        s.flat(s.rect(6,8,4,1)|s.rect(14,8,4,1),R['cream'][3])
    elif n=='o2':
        q=s.rect(7,7,10,14)|s.ell(11.5,7,5,4); u=(s.X-7)/10; s.put(q,[(18,66,50),(26,96,64),(40,130,80),(84,172,104),(160,220,150)],np.interp(u,[0,.25,.6,1],[2,4,2,.6])); s.edge(q); c=s.rect(10,1,4,3); s.put(c,'gold',4); s.edge(c); s.flat(s.rect(9,12,6,4),(240,248,240)); s.flat(s.rect(10,13,1,2)|s.rect(12,13,1,2),(26,96,64))
    elif n=='steam':
        for (x,y,r) in ((7,14,4.6),(15,15,4.8),(11,9,5.4),(17,9,3.4)): q=s.ell(x,y,r,r); s.put(q,[(150,172,206),(186,204,226),(222,234,244),(255,255,255)],2.8-(s.Y-y)*.28-(s.X-x)*.1)
        s.edge(s.a[...,3]>0)
    elif n=='car':
        b=s.poly([(2,17),(2,13),(5,12),(8,7),(16,7),(19,12),(22,13),(22,17)]); s.put(b,'red',4.6-(s.Y-7)*.2-(s.X-2)*.04); s.edge(b)
        w=s.poly([(7,12),(9,9),(11,9),(11,12)])|s.rect(13,9,3,3)|s.poly([(16,9),(17,12),(16,12)]); s.flat(w,(196,232,248))
        for cx in (7,17):
            t=s.ell(cx,17.5,3.2,3.2); s.flat(t,OUT); s.flat(s.ell(cx,17.5,1.4,1.4),(220,226,236))
        s.flat(s.rect(20,13,2,2),(255,236,150))
    elif n=='phone':
        q=s.poly([(7,2),(16,2),(17,3),(17,20),(16,21),(7,21),(6,20),(6,3)]); s.put(q,'teal',4.4-(s.X-6)*.15); s.edge(q)
        sc=s.rect(8,5,8,12); s.flat(sc,(200,236,250)); s.flat(s.line([(9,11),(13,7)],1),(255,255,255))
        s.flat(s.rect(10,3,4,1),OUT); s.flat(s.rect(11,19,2,1),(240,244,250))
    elif n=='server':
        q=s.rect(4,3,16,18); s.put(q,'steel',4.6-(s.X-4)*.14); s.edge(q)
        for k in range(3):
            y=5+k*5; s.flat(s.rect(6,y,12,4),(52,60,92)); s.flat(s.rect(7,y+1,2,2),(132,240,168) if k!=1 else (255,214,110)); s.flat(s.rect(11,y+1,6,1),(128,140,178))
    elif n=='stamp':
        d=np.hypot(s.X-11.5,s.Y-11.5); q=d<=9.6; s.put(q,'red',4.2-(s.X+s.Y-23)*.07); s.edge(q)
        s.flat((d<=7.6)&(d>6.2),(255,236,214))
        st=s.poly([(11.5,6),(13,10),(17,10),(14,13),(15.5,17),(11.5,14.5),(7.5,17),(9,13),(6,10),(10,10)]); s.flat(st,(255,236,214))
    elif n=='coin':
        q=s.ell(11.5,11.5,9,9); s.put(q,'gold',4.8-(s.X-11)*.13-(s.Y-11)*.13); i=s.ell(11.5,11.5,6.6,6.6); s.put(i,'gold',3.6-(s.X-11)*.12-(s.Y-11)*.12); s.edge(q)
        l=s.poly([(8,15),(8,10),(12,7),(16,7),(16,11),(13,15)]); s.put(l,'gold',5.6); s.flat(s.line([(8,16),(15,8)],1),R['gold'][1])
    elif n=='leaf':
        l=s.poly([(4,19),(4,11),(10,4),(20,3),(19,13),(12,19)]); s.put(l,'leaf',4.6-(s.X+s.Y-22)*.1); s.edge(l,R['leaf'][0]); s.flat(s.line([(3,21),(16,7)],1),R['leaf'][1]); s.flat(s.line([(9,14),(9,9)],1)|s.line([(10,14),(15,14)],1),R['leaf'][2])
    elif n=='boat':
        h=s.poly([(2,13),(21,13),(18,20),(5,20)]); s.put(h,'wood',4.2-(s.X)*.1-(s.Y-13)*.2); s.edge(h); sl=s.poly([(12,2),(12,11),(20,11)]); s.put(sl,'cream',5-(s.X-12)*.15); s.edge(sl); sl=s.poly([(10,4),(10,11),(4,11)]); s.put(sl,'red',4); s.edge(sl); s.flat(s.rect(11,1,1,12),OUT)
    elif n=='box':
        from bld import crate; crate(s,3,5,18,16)
    elif n=='hammer':
        h=s.line([(5,20),(14,9)],3); s.put(h,'wood',4-(s.X-s.Y+4)*.2); s.edge(h); b=s.poly([(9,6),(13,2),(21,9),(17,13)]); s.put(b,'steel',4.4-(s.Y-6)*.25); s.edge(b)
    elif n=='gear':
        th=np.arctan2(s.Y-11.5,s.X-11.5); d=np.hypot(s.X-11.5,s.Y-11.5); q=(d<=7+2.2*(np.cos(th*8)>0)); q&=d>2.6; s.put(q,'steel',4.4-(s.X+s.Y-23)*.12); s.edge(q)
    elif n=='book':
        q=s.rect(4,3,16,18); s.put(q,'teal',3.6-(s.X-4)*.05); s.edge(q); s.put(s.rect(6,19,14,2),'cream',4.6); s.put(s.rect(4,3,2,18),'teal',1.6)
        from bld import wafer; wafer(s,13,10,4)
    elif n=='heart':
        q=s.ell(7.5,8.5,4.6,4.6)|s.ell(15.5,8.5,4.6,4.6)|s.poly([(3,10),(20,10),(11.5,20)]); s.put(q,'red',4.3-(s.X-7)*.08-(s.Y-6)*.13); s.edge(q); s.px(6,6,(255,255,255)); s.px(7,6,(255,255,255)); s.px(6,7,(255,255,255))
    elif n=='lock':
        a=s.ell(11.5,9,5.5,6)&~s.ell(11.5,9,3,3.6)&(s.Y<12); s.put(a,'steel',4); s.edge(a); q=s.rect(4,11,16,10); s.put(q,'gold',4.4-(s.X-4)*.1-(s.Y-11)*.1); s.edge(q); s.flat(s.rect(11,14,2,4),OUT)
    elif n=='check':
        q=s.line([(5,12),(10,17),(19,6)],4); s.put(q,'gold',5); s.edge(q)
    return s
ICONS=['chp','wbd','fbd','pkg','fin','blade','bondw','bondf','mold','gift','bin','tsw','gdw','heat','needle','fuse','sd','cup','mtl','target','drop','disc','ip','anl','dfc','dfp','dfa','beam','rtp','layer','etd','etw','circ','plasma','ash','resist','latent','pat','prdrop','mask','clean','oxd','oxw','bridge','o2','steam','quartz','poly','ingot','wafer','coin','leaf','boat','box','hammer','gear','book','heart','lock','check','car','phone','server','stamp']
if __name__=='__main__':
    sh=Image.new("RGBA",(320,440),(112,178,74,255))
    for j,k in enumerate(K):
        x=2
        for dr in 'dsu':
            for fr in range(3): sh.alpha_composite(animal(k,dr,fr).img(),(x,j*36)); x+=26
        sh.alpha_composite(animal(k,'d',0,True).img(),(x,j*36)); sh.alpha_composite(animal(k,'s',1,True).img(),(x+28,j*36))
    for i,n in enumerate(ICONS): sh.alpha_composite(icon(n).img(),(4+(i%10)*28,366+(i//10)*28))
    sh.convert('RGB').resize((320*4,440*4),0).save('t3.png')
