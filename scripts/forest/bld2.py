"""포토부터 EDS까지의 건물. 구역 풍경에 맞춰 하나하나 생김새가 다름. 기준점(ax, ay)은 그림마다 s.ax, s.ay"""
from kit import *
import land
from bld import base_tufts, yellow, slab, coil, CU, crate
def fin(s,ax,ay): s.ax,s.ay=ax,ay; return s
def tone(s,m,xs,fs): 
    ys,xx=np.where(m); a,b=xx.min(),xx.max(); s.a[m,:3]=np.clip(s.a[m,:3]*np.interp((s.X-a)/max(1,b-a),xs,fs)[m][:,None],0,255).astype(np.uint8)
def croof(s,cx,y0,y1,h0,h1,ramp,up=6,pw=1.9,rh=5,tw=7,seed=1,lit=4.2,ridge=True,snow=0):
    """처마 끝이 들린 지붕"""
    v=np.clip((s.Y-y0)/(y1-y0),0,1.3); hw=h0+(h1-h0)*v**pw; u=(s.X-cx+.5)/h1; low=y1-up*np.abs(u)**3
    m=(np.abs(s.X-cx+.5)<=hw)&(s.Y>=y0)&(s.Y<=low)
    j=(s.Y-y0)//rh; fy=(s.Y-y0)%rh; k=np.abs(s.X-cx+.5)/np.maximum(hw,1); i=np.floor((s.X-cx)/np.maximum(hw,1)*h1/tw+(j%2)*.5).astype(int); fx=((s.X-cx)/np.maximum(hw,1)*h1/tw+(j%2)*.5)%1
    t=lit-1.7*((s.X-cx)/h1*.5+.5)-v*.5+(h2(i+50,j,seed)-.5)*1.1; t=np.where(fy==0,t+.8,t); t=np.where(fy==rh-1,t-1.7,t); t=np.where(fx<.14,t-.9,t)
    s.put(m,ramp,np.clip(t,.4,6)); e=m&~np.roll(m,-2,0); s.put(e,ramp,1.0)
    if snow:
        d=snow+2.2*np.sin(s.X/4.2+seed)+1.2*np.sin(s.X/1.9); q=m&(s.Y<y0+(y1-y0)*.42+d); s.put(q,'snow',4.9-1.6*((s.X-cx)/h1*.5+.5)-(s.Y-y0)/(y1-y0)*.9); s.put(q&~np.roll(q,-1,0),'snow',1)
        for x in range(int(cx-h1),int(cx+h1),1):
            c=np.where(m[:,min(s.w-1,max(0,x))])[0]
            if len(c) and h2(x,seed,4)<.3:
                for g in range(int(2+h2(x,seed,5)*6)): s.px(x,int(c[-1])+1+g,R['snow'][5 if g<2 else 3])
    s.edge(m)
    if ridge: q=s.rect(int(cx-h0-2),y0-3,int(h0*2+4),4); s.put(q,'snow' if snow else ramp,np.where(s.Y<y0-1,5.8,3)); s.edge(q)
    return m
def glassbox(s,x,y,w,h,ramp='steel',b=4):
    q=s.rect(x-b,y-b,w+2*b,h+2*b); s.put(q,ramp,np.where((s.Y==y-b)|(s.X==x-b),5.6,3.6)-(s.X-x)/w*.8); s.edge(q); q=s.rect(x,y,w,h); s.put(q,'violet',.6); s.edge(q)
def snowcap(s,m,d,seed=0):
    """물건 위에 얹힌 눈"""
    for x in range(s.w):
        c=np.where(m[:,x]&~np.roll(m[:,x],1))[0]
        for y in c[:1]:
            k=int(d+1.4*math.sin(x/3.1+seed)+h2(x,seed,2)*1.5)
            for g in range(-2,k): s.px(x,int(y)+g,R['snow'][5 if g<1 else 4 if g<k-1 else 1])
            s.px(x,int(y)-3,OUT)
def snowbase(s,x0,x1,y,seed):
    for x in range(x0,x1):
        h=2+2.2*math.sin(x/5.0+seed)+h2(x,seed,1)*2
        for g in range(int(max(1,h))): s.px(x,y-g,R['snow'][2 if g==0 else 5 if g>=int(h)-1 else 4])
def rockbase(s,x0,x1,y,seed,ramp='redrock'):
    g=random.Random(seed); x=x0
    while x<x1: r=g.uniform(2.4,5); q=s.ell(x,y-1,r,r*.7)&(s.Y<=y+1); s.put(q,ramp,3.8-(s.X-x)/r*1.2-(s.Y-y)/r*1.4); s.edge(q); x+=r*1.6+g.random()*5
def flag(s,x,y,c):
    s.put(s.rect(x,y,1,12),'wood',2); f=s.poly([(x+1,y),(x+10,y+3),(x+1,y+7)]); s.put(f,c,4.6); s.edge(f)

ICE=[(62,96,142),(98,142,182),(140,186,212),(180,216,234),(212,238,247),(238,250,254),(255,255,255)]
def bulbs(s,x0,y0,x1,y1,dip=6,seed=0):
    """늘어뜨린 꼬마전구"""
    n=int(abs(x1-x0)); C=['red','gold','teal','pink','amber']
    for i in range(n+1):
        f=i/max(1,n); x=x0+(i if x1>x0 else -i); y=int(round(y0+(y1-y0)*f+4*f*(1-f)*dip)); s.px(x,y,(66,48,62))
        if i%6==3: q=s.rect(x-1,y+1,2,3); s.flat(q,R[C[(i//6+seed)%5]][5],glow=True); s.px(x-1,y+1,(255,255,250),True); s.px(x,y+4,(66,48,62)); s.px(x-1,y+4,(66,48,62)); s.px(x-2,y+2,(66,48,62)); s.px(x+1,y+2,(66,48,62))
def shrub(s,x,y,w,seed,ramp='leaf',fl='pink'):
    """건물 밑동의 꽃덤불"""
    g=random.Random(seed); m=np.zeros(s.X.shape,bool)
    for i in range(max(2,w//5)):
        a,b,r_=x+2+i*5+g.uniform(-1,1),y-3-g.random()*2,g.uniform(3.6,5); q=s.ell(a,b,r_,r_*.86)&(s.Y<=y); m|=q; s.put(q,ramp,3.6-(s.X-a)/r_*1.0-(s.Y-b)/r_*1.6+(h2(s.X,s.Y,seed)-.5)*1.6)
    s.edge(m,R[ramp][0])
    for _ in range(w//3):
        a,b=int(x+g.random()*w),int(y-2-g.random()*6)
        if 0<=a<s.w and 0<=b<s.h and m[b,a]: s.px(a,b,R[fl][5]); s.px(a+1,b,R[fl][4]); s.px(a,b-1,R[fl][6 if len(R[fl])>6 else 5])
def dormer(s,cx,y,w,h,ramp,snow=0,seed=1):
    """박공 지붕창"""
    q=s.rect(cx-w//2,y,w,h); s.put(q,'cream',4.8-(s.X-cx)/w*1.2); s.edge(q); p=s.poly([(cx-w//2,y+1),(cx-.5,y-w*.62),(cx+w//2-1,y+1)]); s.put(p,'cream',4.8-(s.X-cx)/w); s.edge(p)
    window(s,cx-w//2+3,y+2,w-6,h-4,'gold',sill=False)
    for a,b,t in ((cx-w//2-3,y+3,5.0),(cx+w//2+2,y+3,2.8)): s.flat(s.line([(a,b),(cx-.5,y-w*.62-2)],5),OUT); 
    for a,b,t in ((cx-w//2-3,y+3,5.0),(cx+w//2+2,y+3,2.8)): s.put(s.line([(a,b),(cx-.5,y-w*.62-2)],3),'snow' if snow else ramp,t if not snow else t-.2)
def star(s,x,y,c=(255,255,250)):
    for a,b in ((0,0),(1,0),(-1,0),(0,1),(0,-1)): s.px(x+a,y+b,c,True)
def rim(s,cx,cy,r,ramp='stone'):
    """둥근 창이나 문을 두르는 돌테"""
    d=np.hypot(s.X-cx+.5,s.Y-cy); q=(d<=r)&(d>r-6); th=np.arctan2(s.Y-cy,s.X-cx+.5); s.put(q,ramp,4.8-(s.X-cx)/r*1.0-(s.Y-cy)/r*.8-np.where(((th*r/8)%1)<.14,2,0)); s.edge(d<=r)
def rwin(s,x,y,r,fr='wood'):
    """불 켜진 둥근 창"""
    q=s.ell(x,y,r+2,r+2); s.put(q,fr,np.where(s.Y<y,4.8,3)); s.edge(q); q=s.ell(x,y,r,r); s.put(q,'gold',5.6-(s.Y-y)/r*.8-(s.X-x)/r*.4,glow=True); s.put(q&((s.X==int(x))|(s.Y==int(y))),fr,2.4); s.px(int(x)-2,int(y)-2,(255,255,250),True)
def awning(s,x,y,w,c='red',h=9):
    """물결 줄무늬 차양"""
    for i in range(w//8):
        a=x+i*8; q=s.rect(a,y,8,h)|(s.ell(a+3.5,y+h,3.9,3.6)&(s.Y>=y+h)); s.put(q,c if i%2==0 else 'cream',(4.4 if i%2==0 else 5.4)-(s.Y-y)*.12); 
    m=s.rect(x,y,w//8*8,h); 
    for i in range(w//8): m=m|(s.ell(x+i*8+3.5,y+h,3.9,3.6)&(s.Y>=y+h))
    s.edge(m); q=s.rect(x-1,y-2,w//8*8+2,3); s.put(q,'wood',np.where(s.Y==y-2,5.4,3.4)); s.edge(q)
def rdoor(s,x,y,w,h,ramp='wood'):
    """위가 둥근 문"""
    q=s.rect(x,y+w//2,w,h-w//2)|s.ell(x+w/2-.5,y+w//2,w/2,w/2); s.put(dil8(q),'cream',4.6); s.edge(dil8(q)); s.put(q,ramp,np.where((s.X-x)%4==3,2,4)-(s.Y-y)/h*.6); s.px(x+w-3,y+h*2//3,R['gold'][5]); s.px(x+w-3,y+h*2//3+1,R['gold'][3]); q=s.rect(x+w//2-2,y+5,4,4); s.put(q,'gold',5,glow=True)
def gable(s,cx,y0,y1,hw,ramp,th=7,face='cream',seed=1,snow=0):
    """앞을 보는 뾰족 지붕. 두툼한 비탈 두 장"""
    m=s.poly([(cx-hw+6,y1),(cx-.5,y0+4),(cx+hw-7,y1)]); s.put(m,face,4.8-(s.X-cx)/hw*.8); s.edge(m)
    for sg in (1,-1):
        q=s.poly([(cx-.5,y0),(cx-.5+sg*hw,y1+1),(cx-.5+sg*(hw-3),y1+th),(cx-.5+sg*(hw-9),y1+th-1),(cx-.5,y0+th+5)]); d=np.abs(s.X-cx+.5); i=np.floor(d/6).astype(int); t=(4.8 if sg<0 else 3.0)+(h2(i,0,seed)-.5)*.9; t=np.where(d%6<1.1,t-1.5,t); s.put(q,ramp,np.clip(t,.6,6)); s.edge(q)
        if snow: k=s.poly([(cx-.5,y0-1),(cx-.5+sg*hw,y1),(cx-.5+sg*hw,y1+2),(cx-.5,y0+4)]); s.put(k,'snow',5 if sg<0 else 3.6)
# ---------- 포토: 은행나무 숲 ----------
def coat(tier=1):
    """도포소: 빨간 갓을 쓴 버섯집과 쳇바퀴"""
    s=S(150,138); B=124; ox=0; cx=82
    if tier>=2: chimney(s,110,16,9,30)
    # 줄기 벽
    m=s.rect(44,72,76,50)|s.ell(81.5,118,42,6)&(s.Y<=122); u=(s.X-40)/84; t=np.interp(u,[0,.15,.4,.75,1],[3.4,5.2,5.4,4,2.4])+(noise(s.w,s.h,6,5)-.5)*1.0; s.put(m,'cream',t); s.edge(m)
    # 갓
    cap=(s.ell(81.5,72,57,58)&(s.Y<=72))|(s.ell(81.5,72,57,9)&(s.Y>=72)); k=(s.X-81.5)/57; t=np.interp(k,[-1,-.62,-.25,.4,1],[2.6,4.6,5.2,3.4,1.6])-(s.Y-14)/60*1.0+(h2(s.X//3,s.Y//2,4)-.5)*.6; s.put(cap,'red',np.clip(t,.8,5.6)); s.edge(cap)
    gl=s.ell(81.5,75,50,6)&(s.Y>=74); s.put(gl,'cream',np.where(((np.arctan2((s.Y-60),(s.X-81.5))*22)%1)<.3,2,3.8)-k); 
    for x,y,rx,ry in ((46,58,8,7),(62,34,9,7),(108,34,8,6.4),(120,58,6.5,6.5),(84,20,6,4),(34,68,4,3),(96,54,5,4.4)):
        q=s.ell(x,y,rx,ry)&cap; s.put(q,'cream',5.6-(s.X-x)/rx*.9-(s.Y-y)/ry*.9); s.put(dil(q)&~q&cap,'red',1.2)
    # 갓 위 반입구
    dormer(s,82,42,24,18,'wood')
    door(s,47,92,13,22,'wood',step=False); window(s,99,58,1,1) if False else None
    yellow(s,70,91,44,20,0)
    for x in (8,32): q=s.poly([(x,124),(20,105),(x+4,124)]); s.put(q,'wood',np.where(s.X<20,4,2.4)); s.edge(q)
    pipe(s,[(34,109),(44,109)],2)
    if tier>=2:
        for x in (124,133): q=s.rect(x,108,8,15); s.put(q,'amber',np.interp((s.X-x)/8,[0,.3,1],[1.4,2.6,.4])); s.edge(q); q=s.rect(x+2,104,4,4); s.put(q,'slate',4); s.edge(q); s.flat(s.rect(x+1,113,6,5),(255,248,228))
    if tier>=3: bulbs(s,34,78,130,78,6); star(s,82,4)
    for x,h_ in ((126,9),(133,6)) if tier<2 else ():      # 아기 버섯
        q=s.rect(x-1,122-h_,4,h_); s.put(q,'cream',np.where(s.X<x+1,5,3)); s.edge(q); q=s.ell(x+.5,122-h_,h_*.75,h_*.55)&(s.Y<=123-h_); s.put(q,'red',4.6-(s.X-x)*.3); s.edge(q); s.px(x-1,120-h_,(255,246,230))
    shrub(s,62,123,18,31,'leaf','gold'); shrub(s,98,123,24,32,'leaf','gold'); base_tufts(s,4,42,B-1,2); base_tufts(s,62,146,B-1,3); return fin(s,82,124)
def dev(tier=1):
    """현상소: 땅까지 내려온 세모 지붕 오두막"""
    s=S(150,140); B=128; cx=62
    if tier>=2: chimney(s,84,18,9,40)
    q=wall(s,cx-46,118,92,8,'stone',10); s.edge(q)
    m=s.poly([(cx-34,118),(cx,30),(cx+34,118)]); s.put(m,'cream',4.4-(s.X-cx+34)/68*1.2-(s.Y-30)/88*.4); s.edge(m)
    for yy in (62,88): s.put(m&s.rect(0,yy,150,3),'wood',np.where(s.Y==yy,4,2))
    s.put(m&s.rect(cx-1,38,3,26),'wood',3)
    for sg in (-1,1):      # 두꺼운 지붕면
        q=s.poly([(cx,8),(cx+sg*56,120),(cx+sg*40,120),(cx,38)]); d=((s.Y-8)*.9+np.abs(s.X-cx)*.45); j=np.floor(d/6).astype(int); f=d-j*6; i=((s.X+(j%2)*4)//8); t=(4.6 if sg<0 else 2.9)+(h2(i,j,8)-.5)*1.2; t=np.where(f<1.1,t+.8,t); t=np.where(f>4.8,t-1.5,t); s.put(q,'teal',np.clip(t,.5,6)); s.edge(q)
    q=s.ell(cx-.5,52,9,9); s.put(q,'wood',3.4); s.edge(q); q=s.ell(cx-.5,52,7,7); s.put(q,'amber',4.6-(s.X-cx)*.12,glow=True); s.put(q&((s.X==cx-1)|(s.Y==52)),'wood',2)
    yellow(s,cx-22,94,44,20,0)
    # 현상액 탱크 둘, 돌담 우물
    for x,h_ in ((104,44),(122,32)): cyl(s,x,118-h_+4,17,h_,'copper',4,bands=(118-h_+14,)); 
    pipe(s,[(112,76),(112,68),(96,68),(96,104),(88,104)],2); p=s.poly([(112,86),(117,93),(115,97),(112,98),(109,97),(107,93)]); s.put(p,'leaf',4.8-(s.X-107)*.2); s.edge(p)
    # 지붕 끝 나무 테와 발코니
    for sg in (-1,1): q=s.line([(cx+sg*1,37),(cx+sg*39,119)],3); s.put(q,'wood',4.8 if sg<0 else 3); 
    q=s.rect(cx-19,78,38,3); s.put(q,'wood',np.where(s.Y==78,5.4,3)); s.edge(q)
    for x in range(cx-18,cx+18,5): s.put(s.rect(x,70,2,8),'wood',5)
    q=s.rect(cx-19,69,38,2); s.put(q,'wood',5.4); s.edge(q)
    for x in range(cx-16,cx+16,4): s.px(x,68,R['red' if x%3 else 'gold'][5]); s.px(x+1,68,R['pink'][5]); s.px(x,67,R['leaf'][4]); s.px(x+2,67,R['leaf'][3])
    if tier>=2: bulbs(s,cx-30,96,cx+30,96,5,2)
    if tier>=3: ivy(s,cx-34,112,4,14,6); flag(s,cx,0,'leaf'); star(s,cx,7,(255,232,146))
    shrub(s,cx-46,127,24,33,'ginkgo','red'); shrub(s,cx+22,127,20,34,'leaf','gold')
    base_tufts(s,cx-48,cx-14,B-1,4); base_tufts(s,cx+14,146,B-1,5); return fin(s,cx+10,B-1)   # 창 가운데가 기준점에서 -10
# ---------- 식각: 바위 협곡 ----------
def etch(tier=1):
    """식각소: 두더지가 사는 풀 덮인 굴집. 지붕 위 구리 코일"""
    s=S(172,160); B=146; cx=84
    # 풀 언덕
    m=((s.X-cx+.5)/76.0)**2+((s.Y-B)/104.0)**2<=1+.02*np.sin(s.X/4.0); m&=(s.Y<=B); k=(s.X-cx)/76
    t=2.9-k*1.2-(s.Y-60)/90*1.0+(noise(s.w,s.h,8,4)-.5)*1.6+(h2(s.X,s.Y,5)-.5)*.8; t=np.where(s.Y<62+k*k*60,t+1.0,t); s.put(m,'spring',np.clip(t,.3,5)); s.edge(m,(44,70,60))
    g=random.Random(3)
    for _ in range(46):
        x,y=g.randrange(cx-66,cx+66),g.randrange(46,B-8)
        if m[min(s.h-1,y+4),x] and m[y-3,x]:
            c=g.choice(['pink','gold','cream','red']); s.px(x,y,R[c][5]); s.px(x+1,y,R[c][4]); s.px(x,y-1,R[c][5]); s.px(x,y+1,R['leaf'][2])
    # 큰 둥근 앞문
    d=np.hypot((s.X-cx+.5),(s.Y-(B-33))); q=(d<=43)&(s.Y<=B); s.put(q,'plank',np.where(((s.X-cx)%7)==0,2.4,4.2)-(s.X-cx)/60); rim(s,cx,B-33,44); s.a[(s.Y>B)]=0
    glassbox(s,cx-23,B-49,46,34,'gold' if tier>=3 else 'copper',4)
    for sg in (-1,1): rwin(s,cx+sg*34 if False else cx+sg*58,B-34,6)
    # 이름표
    q=s.rect(cx-9,B-68,18,11); s.put(q,'cream',5); s.edge(q); p=s.poly([(cx-5,B-61),(cx-1,B-66),(cx+1,B-62),(cx+5,B-65),(cx+1,B-59)]); s.put(p,'violet',3)
    # 코일 굴뚝
    q=wall(s,cx+20,24,15,26,'stone',9); s.edge(q); q=s.rect(cx+18,21,19,5); s.put(q,'stone',np.where(s.Y==21,5.6,3.6)); s.edge(q)
    for i in range(1+min(tier,3)): q=s.ell(cx-12,41-i*6,19-i*3,4.4); s.put(q,CU,4.8-(s.X-cx+12)/19*1.6-(s.Y-41+i*6)*.3); s.edge(q)
    yt=41-min(tier,3)*6-8; q=s.ell(cx-12,yt,4,4.4); s.put(q,'violet',5-(s.X-cx+12)*.3-(s.Y-yt)*.3,glow=True); s.edge(q)
    # 버섯, 물뿌리개, 이정표
    for x,h_,c in ((18,12,'red'),(26,8,'amber'),(150,10,'red')): q=s.rect(x-2,B-h_,4,h_); s.put(q,'cream',np.where(s.X<x,5,3)); s.edge(q); q=s.ell(x-.5,B-h_,h_*.6,h_*.46)&(s.Y<=B-h_+1); s.put(q,c,4.8-(s.X-x)*.3); s.edge(q); s.px(x-3,B-h_-2,(255,250,236)); s.px(x+1,B-h_-3,(255,250,236))
    if tier>=2: cyl(s,cx+46,B-26,13,24,'teal',4,bands=(B-18,)); bulbs(s,cx-44,B-58,cx+44,B-58,-14,1)
    if tier>=3: flag(s,cx+27,6,'pink'); cyl(s,cx-60,B-22,12,20,'violet',4,bands=(B-14,)) if False else None
    shrub(s,cx-54,B,16,61,'leaf','pink'); shrub(s,cx+44,B,14,62,'leaf','gold') if tier<2 else None; rockbase(s,2,20,B,7); rockbase(s,152,170,B,8); return fin(s,cx,B)
def ash(tier=1):
    """애싱소: 빵 굽는 화덕처럼 생긴 벽돌집"""
    s=S(142,150); B=136; cx=62
    # 통통한 굴뚝
    y=np.clip((s.Y-14)/70.0,0,1); hw=8+9*y**1.6; q=(np.abs(s.X-100)<=hw)&(s.Y>=14)&(s.Y<=B-4); j=(s.Y-14)//4; X=s.X+(j%2)*4; t=np.interp((s.X-100)/hw,[-1,-.4,1],[3.6,4.8,1.6])+(h2(X//8,j,3)-.5)*1.4; t=np.where(((s.Y-14)%4==3)|(X%8==0),t-1.3,t); s.put(q,'brick',np.clip(t,.6,6)); s.edge(q)
    q=s.rect(89,9,23,7); s.put(q,'cream',np.where(s.Y<11,5.6,4)-(s.X-89)*.05); s.edge(q); q=s.rect(93,9,15,2); s.flat(q,(70,44,56)); q=s.rect(88,44,25,4); s.put(q,'cream',np.where(s.Y==44,5.4,3.6)); s.edge(q)
    # 몸채
    m=wall(s,cx-46,76,92,56,'brick',11); s.edge(m); q=wall(s,cx-49,B-9,98,9,'stone',12); s.edge(q)
    croof(s,cx,38,82,30,56,'red',up=1,pw=1.0,seed=14); dormer(s,cx-20,58,20,15,'red'); dormer(s,cx+20,58,20,15,'red')
    # 화덕 창과 차양
    q=s.rect(cx-26,B-40,52,30)|(s.ell(cx-.5,B-38,26,8)&(s.Y<B-38)); s.put(q,'stone',4.6-(((np.arctan2(s.Y-B+22,s.X-cx)*7)%1)<.15)*2); s.edge(q); q=s.rect(cx-22,B-36,44,22); s.put(q,'violet',.6); s.edge(q)
    awning(s,cx-28,B-57,56,'red',7)
    rdoor(s,cx-43,B-30,12,21); rwin(s,cx+37,B-28,5)
    # 장작과 산소통
    for x,y_ in ((116,B-6),(125,B-6),(120,B-12)): q=s.ell(x+4,y_+2,4.6,3.6); s.put(q,'sand',4.4-np.hypot(s.X-x-4,s.Y-y_-2)*.5); s.edge(q)
    if tier>=2: cyl(s,cx+48,B-30,13,28,'teal',4,bands=(B-22,)); bulbs(s,cx-50,84,cx+50,84,3,1)
    if tier>=3: flag(s,cx,26,'gold'); q=s.rect(88,30,25,3); s.put(q,'gold',5); s.edge(q)
    shrub(s,cx-28,B,18,63,'leaf','gold'); shrub(s,cx+10,B,20,64,'leaf','pink'); rockbase(s,2,18,B,9); return fin(s,cx,B)
# ---------- 증착·이온주입: 눈 고원 ----------
def imp(tier=1):
    """이온주입소: 이온원에서 웨이퍼까지 빔이 지나가는 긴 관과 눈 덮인 오두막 두 채"""
    s=S(226,134); B=120; o=18
    m=wall(s,10,68,56,50,'plank',31); s.edge(m); q=wall(s,7,110,62,8,'grey',32); s.edge(q)
    for bx in (10,62): beam(s,bx,68,4,42,'red',2.6,seed=bx)
    croof(s,37.5,36,72,20,40,'red',up=1,pw=1.0,seed=33,snow=2); dormer(s,38,48,20,15,'red',snow=1)
    q=s.rect(22,80,30,26); s.put(q,'gold',np.where(s.Y==80,5.6,4)-(s.X-22)*.06); s.edge(q); q=s.rect(25,83,24,20); s.put(q,'violet',1); s.edge(q)
    for k in range(26,49,4): s.put(s.rect(k,83,1,20),'gold',3)
    for x in (76,142): q=s.poly([(x,117),(x+4,94),(x+9,94),(x+13,117)]); s.put(q,'slate',np.where(s.X<x+6,4,2.4)); s.edge(q)
    q=s.rect(66,80,96,18); s.put(q,'steel',np.interp((s.Y-80)/18,[0,.2,.6,1],[4.6,6,3.4,2])); s.edge(q)
    for x in (68,92,130,152): q=s.rect(x,77,6,24); s.put(q,CU,np.interp((s.Y-77)/24,[0,.2,1],[4,6,2])-(s.X-x)*.3); s.edge(q)
    q=s.rect(74,84,16,10)|s.rect(136,84,16,10); s.put(q,'violet',.7); s.edge(q)
    d=np.hypot((s.X-113.5),(s.Y-90)); q=(d<=32)&(d>=15)&(s.Y<=92); s.put(q,'red',5.2-(s.X-82)/64*2.8+np.where(np.abs(d-24)<1.2,-1.4,0)); s.edge(q)
    for sx in (82,129): p=s.rect(sx,90,17,15); s.put(p,'steel',5.4-(s.X-sx)*.18-(s.Y-90)*.05); s.edge(p)
    s.flat(s.rect(87,95,7,2),R['red'][3]); s.flat(s.rect(134,95,7,2),R['blue'][3]); s.flat(s.rect(137,92,1,8),R['blue'][3]) if False else None; snowcap(s,(d<=32)&(s.Y<=92),4,2)
    m=wall(s,156,62,60,54,'plaster',34); s.edge(m); q=wall(s,153,110,66,8,'stone',35); s.edge(q)
    for bx in (156,212): beam(s,bx,62,4,48,'wood',2.6,seed=bx)
    croof(s,186,26,66,22,44,'blue',up=1,pw=1.0,seed=36,snow=2); dormer(s,186,40,24,17,'blue',snow=1); glassbox(s,163,76,42,28)
    q=s.rect(156,82,6,14); s.put(q,'steel',4); s.edge(q)
    if tier>=2: chimney(s,204,12,8,26); bulbs(s,8,74,68,74,4); bulbs(s,152,69,220,69,4,2)
    if tier>=3: flag(s,24,22,'violet'); star(s,113,54,(255,240,170)); q=s.rect(99,57,30,2); s.put(q,'gold',5)
    snowbase(s,2,74,B,3); snowbase(s,150,224,B,5); snowbase(s,72,94,B,7); snowbase(s,138,150,B,8); shrub(s,2,119,14,41,'spine','red'); shrub(s,208,119,16,42,'spine','red'); return fin(s,110,B)
def anneal(tier=1):
    """열처리로: 램프 불빛이 새어 나오는 얼음집"""
    s=S(140,112); B=98; cx=72
    if tier>=2: chimney(s,cx+20,8,9,24)
    d=s.ell(cx-.5,96,50,70)&(s.Y<=96); k=(s.X-cx+.5)/(50*np.sqrt(np.clip(1-((s.Y-96)/70.0)**2,.02,1))); j=np.floor((96-s.Y)/11).astype(int); a=np.arcsin(np.clip(k,-1,1)); n=7; i=np.floor(a*n/1.57+(j%2)*.5); f=(a*n/1.57+(j%2)*.5)%1; fy=(96-s.Y)%11
    t=np.interp(k,[-1,-.6,-.2,.5,1],[2.8,5,5.6,3.8,2])+(h2(i.astype(int)+20,j,5)-.5)*1.0; t=np.where((fy<1)|(f<.07),t-2,t); t=np.where(fy>9.5,t+.6,t); s.put(d,ICE,np.clip(t-.2,.6,6)); s.edge(d,(52,70,116))
    for x,y in ((cx-38,74),(cx+36,84),(cx+2,36)): star(s,x,y)
    top=d&(s.Y<38+3*np.sin(s.X/5.0)); s.put(top,'snow',5-(s.X-cx+30)/60*1.4); s.put(top&~np.roll(top,-1,0),'snow',.6)
    for x,y in ((cx-30,58),(cx-11,48),(cx+10,48),(cx+29,58)):        # 램프 창
        q=s.ell(x,y,6,7); s.put(q,'copper' if 0 else 'slate',3); s.edge(q); q=s.ell(x,y,4.4,5.4); s.put(q,'fire',3.8-(s.Y-y)*.22,glow=True)
    glassbox(s,cx-24,65,48,22,'slate')
    # 굴 모양 입구
    q=s.ell(16,94,17,24)&(s.Y<=96); s.put(q,ICE,5.2-(s.X)/34*2-((s.X+s.Y//8*4)%9==0)*1.4); s.edge(q,(52,70,116)); q=s.ell(16,96,10,17)&(s.Y<=96); s.put(q,'fire',2.4+(s.Y-78)*.1,glow=True); s.edge(q)
    # 입구의 초록 화환과 창 위 전구
    for i in range(9): a=3.1416+i*.3927; x,y=16+math.cos(a)*14,92+math.sin(a)*20; q=s.ell(x,y,3,3); s.put(q,'pine',4.2-(s.X-x)*.4-(s.Y-y)*.5); s.px(int(x),int(y),R['red'][4] if i%2 else R['gold'][5])
    bulbs(s,cx-30,60,cx+30,60,-2,1) if tier>=2 else None
    if tier>=3: flag(s,cx-2,14,'red'); star(s,cx-22,30); star(s,cx+24,42)
    if tier>=2: cyl(s,122,66,13,30,'red',4,bands=(74,88))
    # 열기로 눈이 녹아 드러난 풀
    q=s.ell(cx,97,58,7)&(s.Y>=96); s.put(q,'grass',1.6+h2(s.X//2,s.Y,1)*2); base_tufts(s,16,cx+56,B,13); 
    return fin(s,cx,B)
def depo(tier=1):
    """증착소: 막을 쌓듯 한 층씩 올린 케이크 집"""
    s=S(150,196); B=182; cx=70; n=1+tier
    def layer(yb,h_,r,ramp,seed,b=0):
        e=r*.17; body=s.rect(int(cx-r),yb-h_,2*r,h_)|s.ell(cx-.5,yb,r,e); k=(s.X-cx+.5)/r; s.put(body,ramp,np.interp(k,[-1,-.6,-.2,.5,1],[3,5,5.4,3.8,2.2])+b); s.edge(body); top=s.ell(cx-.5,yb-h_,r,e); s.put(top,'snow',5-k*.6); s.edge(top|body)
        # 흘러내린 크림
        d=yb-h_+e*np.sqrt(np.clip(1-k*k,0,1)); L=4+4.5*(np.sin(np.arcsin(np.clip(k,-1,1))*7+seed)*.5+.5)+1.5*np.sin(s.X/2.3+seed); q=(np.abs(k)<=1)&(s.Y>=yb-h_-1)&(s.Y<=d+L); s.put(q,'snow',np.interp(k,[-1,-.4,.5,1],[3.4,5.4,4.6,2.4])); lo=q&~np.roll(q,-1,0); s.put(np.roll(lo,1,0)&body,ramp,1.2); s.put(top,'snow',5.2-k*.5)
        for i in range(int(r/4)):      # 뿌린 사탕
            a=(h2(i,seed,1)*2-1)*.86; x=int(cx+a*r); y=int(yb-h_+(h2(i,seed,2)*2-1)*e*.6*math.sqrt(1-a*a)); c=['red','gold','teal','violet'][i%4]; s.flat(s.rect(x,y,2,1),R[c][4])
    ys=[B-4,B-62,B-90,B-114]; hs=[56,27,24,20]; rs=[48,37,28,19]; cs=[('cream',-.6),('pink',.2),('teal',.6),('gold',.4)]
    for i in range(n):
        layer(ys[i],hs[i],rs[i],cs[i][0],i*2+3,cs[i][1])
        if i:
            for a in ([-.55,0,.55] if i<3 else [0]): rwin(s,int(cx+a*rs[i]),ys[i]-9,3)
        else:
            q=s.rect(cx-47,B-22,94,3)&s.rect(cx-48,0,96,200); s.put(q,'blue',5-(s.X-cx+48)*.02) if False else None
    yt=ys[n-1]-hs[n-1]
    # 딸기와 촛불
    for x in (cx-10,cx+9): q=s.ell(x,yt-4,4.4,5); s.put(q,'red',4.8-(s.X-x)*.3-(s.Y-yt+4)*.25); s.edge(q); s.px(x-1,yt-5,(255,236,170)); s.px(x+1,yt-3,(255,236,170)); s.flat(s.rect(x-2,yt-9,5,2),R['leaf'][4])
    q=s.rect(cx-2,yt-14,4,14); s.put(q,'cream',np.where((s.Y//3)%2==0,5.4,3.4)); s.a[q&((s.Y//3)%2==1),:3]=R['blue'][4]; s.edge(q); f=s.ell(cx-.5,yt-19,2.6,4); s.put(f,'fire',4.8-(s.Y-yt+19)*.3,glow=True); s.edge(f,(190,90,50))
    glassbox(s,cx-24,B-42,48,28); 
    rdoor(s,cx+29,B-30,12,24,'red'); rwin(s,cx-36,B-24,4)
    cyl(s,cx+50,B-40,14,38,'teal',4,bands=(B-30,B-12))
    if tier>=2: cyl(s,cx-66,B-34,13,32,'blue',4,bands=(B-26,B-12))
    if tier>=3: bulbs(s,cx-46,B-48,cx+46,B-48,5,2); star(s,cx-24,yt+6)
    shrub(s,cx-46,B,20,43,'spine','red'); snowbase(s,2,cx-24,B,11); snowbase(s,cx+24,148,B,12); return fin(s,cx,B)
# ---------- 금속 배선: 호수 ----------
def seed(tier=1):
    """배리어·시드실: 폭신한 양털 지붕 집. 꼭대기에 구리 타깃"""
    WOOL=[(126,118,150),(170,162,186),(208,202,214),(232,228,230),(247,244,240),(255,253,248),(255,255,255)]
    s=S(150,140); B=126; cx=70; r=44
    m=wall(s,cx-r,72,2*r,50,'plaster',61); tone(s,m,[0,.2,.5,1],[.94,1.05,1,.8]); s.edge(m); q=wall(s,cx-r-3,B-9,2*r+6,9,'stone',62); s.edge(q)
    for bx in (cx-r,cx+r-5): beam(s,bx,76,5,42,'blue',3.6,seed=bx)
    # 양털
    g=random.Random(9); pf=s.S if False else None
    o=S(150,140); puffs(o,cx,58,58,26,WOOL if False else 'cream',77,pr=9,lo=1.6,hi=3.4); mm=o.a[...,3]>0
    k=(s.X-cx)/58; 
    R['wool']=WOOL; o=S(150,140); puffs(o,cx,57,58,27,'wool',77,pr=9.5,lo=1.8,hi=3.2); mm=o.a[...,3]>0; s.a[mm]=o.a[mm]; s.edge(mm,(92,84,116)); s.shade(np.roll(mm,4,0)&~mm&m,(.74,.72,.84))
    # 돌돌 말린 뿔과 귀
    for sg in (-1,1):
        x=cx+sg*44; 
        for rr,t in ((9,3.4),(6,4.6),(3,3)): q=s.ell(x,60,rr,rr); s.put(q,'sand',t-(s.X-x)*.08*1-(s.Y-60)*.08); s.edge(q,(120,84,72))
    # 앞머리와 얼굴
    for sg in (-1,1): q=s.poly([(cx+sg*9,62),(cx+sg*20,58),(cx+sg*21,64),(cx+sg*11,68)]); s.put(q,'cream',4); s.edge(q,(92,84,116)); s.put(s.poly([(cx+sg*12,63),(cx+sg*18,60),(cx+sg*18,63)]),'pink',4)
    q=s.ell(cx-.5,65,11,10); s.put(q,'cream',5-(s.X-cx)*.07-(s.Y-65)*.08); s.edge(q,(92,84,116))
    for x in (cx-6,cx+4): s.flat(s.rect(x,63,2,3),(52,40,60)); s.px(x,63,(255,255,255))
    s.flat(s.rect(cx-9,68,3,2),R['pink'][4]); s.flat(s.rect(cx+6,68,3,2),R['pink'][4]); s.flat(s.rect(cx-2,68,3,1),(120,84,92)); s.px(cx-1,69,(120,84,92)); s.flat(s.rect(cx-3,70,2,1),(120,84,92)); s.flat(s.rect(cx+1,70,2,1),(120,84,92))
    for x,y,rr in ((cx-6,54,5),(cx,52,6),(cx+6,54,5)): q=s.ell(x,y,rr,rr*.8); s.put(q,WOOL,5.4-(s.X-x)*.2-(s.Y-y)*.3); s.put(dil(q)&~q&(s.Y>y+1),WOOL,1.4)
    glassbox(s,cx-26,B-41,52,26)
    for x in (cx-36,cx+35): rwin(s,x,B-26,4,'wood')
    # 타깃 해님
    q=s.rect(cx-2,22,4,16); s.put(q,'wood',4); s.edge(q); d=np.hypot(s.X-cx+.5,s.Y-19)
    for i in range(10): a=i*.6283; q=s.poly([(cx-.5+math.cos(a-.2)*14,19+math.sin(a-.2)*14),(cx-.5+math.cos(a)*20,19+math.sin(a)*20),(cx-.5+math.cos(a+.2)*14,19+math.sin(a+.2)*14)]); s.put(q,'gold',4.4); s.edge(q)
    q=d<=14; s.put(q,CU,4.8-(s.X-cx)*.08-(s.Y-19)*.08+np.where(np.abs(d-9)<.8,-1.2,0)+np.where(d<4,1,0)); s.edge(q); star(s,cx-5,14)
    if tier>=2: cyl(s,cx+r+7,B-32,13,30,'violet',4,bands=(B-24,B-12)); bulbs(s,cx-42,84,cx+42,84,2,1)
    if tier>=3: cyl(s,cx-r-20,B-28,12,26,'steel',4,bands=(B-20,)); flag(s,cx-30,24,'pink'); flag(s,cx+26,24,'teal')
    shrub(s,cx-r-6,B,24,45,'leaf','violet'); shrub(s,cx+r-18,B,24,46,'leaf','cream'); base_tufts(s,cx-r-4,cx-20,B,15); base_tufts(s,cx+20,cx+r+8,B,16); return fin(s,cx,B)
def plate(tier=1):
    """도금소: 거북 등딱지 지붕을 얹은 보트하우스"""
    SH=[(28,66,58),(38,94,72),(54,126,84),(82,158,96),(124,190,112),(172,218,138),(220,242,180)]
    s=S(178,134); B=120; cx=88
    m=wall(s,cx-58,52,116,64,'plank',91); s.edge(m); s.shade(s.rect(cx-52,58,104,58),(.42,.40,.56)); 
    for x in (cx-46,cx+40): rwin(s,x+3,70,4)
    # 도금조
    q=s.rect(cx-40,B-38,80,32); s.put(q,CU,np.interp((s.X-cx+40)/80,[0,.2,.6,1],[2.8,4.8,3.4,1.8])); s.edge(q); q=s.rect(cx-43,B-42,86,5); s.put(q,CU,np.where(s.Y==B-42,6,3.8)); s.edge(q)
    for x in range(cx-37,cx+38,8): s.flat(s.rect(x,B-9,2,2),R['gold'][5])
    q=s.rect(cx-34,B-32,68,21); s.put(q,'violet',.6); s.edge(q)
    for x in (cx-58,cx+51): q=s.rect(x,52,7,64); s.put(q,'wood',np.where(s.X<x+2,5,3.2)); s.edge(q)
    q=s.rect(cx-61,B-6,122,6); s.put(q,'plank',np.where(s.Y==B-6,5.4,3.4)-((s.X-cx)%12==0)*1.4); s.edge(q)
    # 등딱지
    d=(s.ell(cx-.5,56,70,46)&(s.Y<=56)); k=(s.X-cx+.5)/70; v=(56-s.Y)/46; t=np.interp(k,[-1,-.6,-.2,.5,1],[2.4,4,4.6,3,1.4])+v*.6
    s.put(d,SH,t); 
    for x,y,rx,ry in ((cx,34,17,14),(cx-30,38,13,12),(cx+30,38,13,12),(cx-15,17,11,8),(cx+15,17,11,8),(cx-52,46,9,9),(cx+52,46,9,9)):
        h_=[(x+rx*math.cos(a*1.0472),y+ry*math.sin(a*1.0472)) for a in range(6)]; q=s.poly(h_)&d; s.put(dil(q)&~q&d,SH,1); s.put(q,SH,t+.9-(s.Y-y)/ry*.5)
    s.edge(d); q=s.rect(cx-72,54,144,6); s.put(q,'cream',np.where(s.Y<56,5.6,4)-(s.X-cx+72)/144); s.edge(q)
    for x in range(cx-66,cx+68,12): s.flat(s.rect(x,56,3,2),R['gold'][4])
    # 고개 내민 거북
    q=s.ell(cx-74,44,8.5,7.5); s.put(q,SH,5.2-(s.X-cx+74)*.1-(s.Y-44)*.14); s.edge(q); s.flat(s.rect(cx-79,42,2,3),(44,34,48)); s.px(cx-79,42,(255,255,255)); s.flat(s.rect(cx-81,47,4,1),SH[1]); s.flat(s.rect(cx-76,46,2,1),R['pink'][4])
    q=s.poly([(cx+69,52),(cx+79,48),(cx+71,56)]); s.put(q,SH,4); s.edge(q)
    # 구리 방울 간판
    p=s.poly([(cx,24),(cx+7,34),(cx+6,40),(cx,43),(cx-6,40),(cx-7,34)]); s.put(p,CU,4.6-(s.X-cx)*.2); s.edge(p); s.flat(s.rect(cx-3,33,2,4),CU[6])
    cyl(s,cx+63,B-30,13,28,'teal',4,bands=(B-22,)); 
    if tier>=2: awning(s,cx-48,62,96,'teal',5)
    if tier>=3: flag(s,cx,0,'red'); bulbs(s,cx-70,62,cx-50,64,3) ; q=s.rect(cx-72,53,144,1); s.put(q,'gold',5)
    q=s.ell(cx-66,B-14,6,6); s.put(q,'red',4.6); s.edge(q); s.put(s.ell(cx-66,B-14,2.6,2.6),'plank',2); s.a[(np.hypot(s.X-cx+66,s.Y-B+14)<=6)&(np.abs(s.X-cx+66)<1.6)&(np.hypot(s.X-cx+66,s.Y-B+14)>2.8),:3]=(255,250,240)
    return fin(s,cx,B)
def cmp(tier=1):
    """연마소: 마당에 놓인 커다란 연마 정반과 뒤쪽 오두막"""
    s=S(176,146); B=132
    # 오두막
    if tier>=2: chimney(s,40,14,10,30)
    m=wall(s,16,60,70,48,'stone',61); s.edge(m); croof(s,51,26,64,26,47,'violet',up=0,pw=1.0,seed=62); dormer(s,51,40,24,17,'violet')
    door(s,26,86,13,21,'wood'); window(s,50,78,11,13,'gold'); window(s,68,78,11,13,'gold')
    # 정반
    cx,cy=104,104; side=s.ell(cx,cy+13,62,20)|s.rect(cx-61,cy,123,13); s.put(side,'stone',np.interp((s.X-cx)/62,[-1,-.5,1],[2.4,4.4,1.2])-(np.floor((np.arcsin(np.clip((s.X-cx)/62,-1,1)))*7)%1<.1)*1); top=s.ell(cx,cy,62,20); s.edge(side|top); s.put(top,'steel',4.6-(s.X-cx)/62*1.4); q=s.ell(cx,cy,56,17); s.put(q,'cream',3.8-(s.X-cx)/62*.8); s.edge(q,(120,92,92)); s.put(top&~s.ell(cx,cy,60,19),'gold',4.8-(s.X-cx)/62*1.4); d=np.hypot((s.X-cx)/62,(s.Y-cy)/20)
    for i in range(9): a=.25+i*.33; x,y=int(cx+math.cos(a)*60),int(cy+11+math.sin(a)*19); s.flat(s.rect(x-1,y,3,2),R['gold'][5],glow=True)
    for r in (.8,.6,.4,.2): d=np.hypot((s.X-cx)/56,(s.Y-cy)/17); s.put(q&(np.abs(d-r)<.022),'cream',2)
    # 팔
    q=s.rect(150,52,11,56); s.put(q,'steel',np.interp((s.X-150)/11,[0,.3,1],[4,6,2.4])); s.edge(q); q=s.rect(112,48,54,9); s.put(q,'gold',np.where(s.Y<50,5.6,3.6)-(s.X-112)/60); s.edge(q); q=s.rect(146,106,19,8); s.put(q,'slate',np.where(s.Y==106,5,3)); s.edge(q)
    cyl(s,2,96,14,34,'teal',4,bands=(104,122)); pipe(s,[(8,96),(8,90),(46,90),(46,97)],2)
    if tier>=2: cyl(s,160,104,13,26,'copper',4,bands=(110,122))
    if tier>=3: rwin(s,24,72,4); flag(s,50,14,'red'); q=s.rect(112,45,54,2); s.put(q,'gold',5)
    q=s.rect(112,50,54,2); s.put(q&((s.X//4)%2==0),'slate',2)
    ivy(s,20,98,4,16,18); shrub(s,14,B-3,28,48,'leaf','violet'); shrub(s,150,B-1,22,49,'leaf','gold') if tier<2 else None
    bulbs(s,14,70,88,70,5) if tier>=2 else None
    base_tufts(s,16,60,B-2,17); base_tufts(s,140,174,B-1,18); return fin(s,88,B)
# ---------- EDS: 벚꽃 온천 마을 ----------
def burn(tier=1):
    """번인실: 뜨겁게 데우는 커다란 주전자 집"""
    s=S(190,164); B=150; cx=88; en='red' if False else 'blue'
    # 아래 화덕
    q=wall(s,cx-54,B-26,108,26,'stone',71); s.edge(q)
    for x in (cx-30,cx,cx+30): q=s.ell(x-.5,B-6,10,13)&(s.Y<=B-3); s.put(q,'slate',.6); s.edge(q); f=s.poly([(x-8,B-4),(x-6,B-12),(x-3,B-8),(x,B-16),(x+4,B-8),(x+6,B-12),(x+8,B-4)]); s.put(f,'fire',5-(B-s.Y)*.22,glow=True)
    # 주둥이와 손잡이
    q=s.poly([(cx+44,B-44),(cx+62,B-60),(cx+74,B-92),(cx+86,B-92),(cx+84,B-78),(cx+72,B-42),(cx+50,B-28)]); s.put(q,en,4.8-(s.X-cx-44)*.05); s.edge(q); q=s.ell(cx+80,B-93,8,3.4); s.put(q,en,5.6); s.edge(q); s.flat(s.ell(cx+80,B-93,5,1.8),(52,40,66))
    d=np.hypot((s.X-cx+.5)/50,(s.Y-(B-98))/42); q=(d<=1)&(d>=.84)&(s.Y<=B-96); s.put(q,'wood',4.6-(s.X-cx)/50*1.2); s.edge(q)
    # 몸통
    b=(((s.X-cx+.5)/64)**2+((s.Y-(B-60))/44.0)**2<=1)&(s.Y<=B-24); k=(s.X-cx+.5)/64; v=(s.Y-B+60)/44; t=np.interp(k,[-1,-.62,-.28,.4,1],[2.4,4.6,5.2,3.6,1.6])-v*.7; s.put(b,en,np.clip(t,.6,6)); s.edge(b)
    for x,y,r_ in ((cx-46,B-66,5),(cx-34,B-86,4.4),(cx+38,B-84,4.6),(cx+48,B-62,4.6),(cx-8,B-93,3.6),(cx+16,B-92,3.6),(cx-50,B-46,3.6),(cx+42,B-42,3.8)): q=s.ell(x,y,r_,r_)&b; s.put(q,'cream',5.6-(s.X-x)*.12-(s.Y-y)*.14)
    q=b&(np.abs(s.Y-(B-31))<2.4); s.put(q,'cream',5.2-k)
    # 뚜껑
    l=s.ell(cx-.5,B-100,34,8); s.put(l,en,np.interp((s.X-cx)/34,[-1,-.4,1],[3.4,5.2,2])); s.edge(l); l=s.ell(cx-.5,B-103,30,9)&(s.Y<=B-101); s.put(l,en,np.interp((s.X-cx)/30,[-1,-.4,1],[4,5.6,2.6])); s.edge(l); q=s.ell(cx-.5,B-116,5.4,5); s.put(q,'gold',5-(s.X-cx)*.3); s.edge(q)
    # 창과 문패
    glassbox(s,cx-27,B-80,54,26,'cream',4)
    for x,h_ in ((cx-20,0),(cx-10,0)): pass
    awning(s,cx-32,B-94,64,'pink' if False else 'red',5) if tier>=2 else None
    # 데크, 나무통 목욕탕, 귤
    q=s.rect(cx-82,B-20,24,18); s.put(q,'plank',np.interp((s.X-cx+82)/24,[0,.3,1],[3.6,5,2.2])-((s.X-cx+82)%6==5)*1.3); s.edge(q); s.flat(s.rect(cx-82,B-14,24,1),(84,80,104)); q=s.ell(cx-70.5,B-20,12,4); s.put(q,'teal',5.2); s.edge(q)
    for x in (cx-75,cx-67): q=s.ell(x,B-22,3,2.8); s.put(q,'amber',3.6-(s.X-x)*.3); s.edge(q); s.px(x,B-25,R['leaf'][4])
    if tier>=2: bulbs(s,cx-44,B-98,cx-60,B-52,4) if False else None; cyl(s,cx+60,B-24,13,22,'copper',4,bands=(B-16,))
    if tier>=3: q=l&(s.Y>B-104); s.put(q,'gold',4.8); flag(s,cx+20,B-128,'pink'); rwin(s,cx-44,B-76,4); 
    shrub(s,cx-56,B,16,50,'leaf','pink'); shrub(s,cx+40,B,18,51,'leaf','cream'); base_tufts(s,cx-84,cx-40,B-1,19); base_tufts(s,cx+36,cx+84,B-1,20); return fin(s,cx,B)
def probe(tier=1):
    """프로브 검사소: 회전목마 같은 줄무늬 지붕. 가운데에서 탐침이 내려옴"""
    s=S(172,158); B=144; cx=80
    for x in (cx-50,cx+45): q=s.rect(x,60,5,64); s.put(q,'cream',np.where(((s.Y+s.X*2)//4)%3==0,2.6,4.4)); s.a[q&((((s.Y+s.X*2)//4)%3)==0),:3]=R['pink'][4]; s.edge(q)
    # 둥근 무대
    q=s.ell(cx-.5,130,70,14); s.put(q,'pink',2.6-(s.X-cx)/70); s.edge(q); q=s.ell(cx-.5,125,70,14); s.put(q,'plank',4.8-(s.X-cx)/70*.8-((np.arctan2((s.Y-125)*5,s.X-cx)*6)%1<.08)*1.6); s.edge(q); q=s.ell(cx-.5,125,56,10); s.put(q,'cream',4.8-(s.X-cx)/70); s.edge(q,(170,130,120))
    for i in range(15): a=.12+i*.207; x,y=int(cx+math.cos(a)*68),int(131+math.sin(a)*13); s.flat(s.rect(x-1,y,3,2),R['gold'][5],glow=True)
    q=s.rect(cx-9,100,18,24)|s.ell(cx-.5,124,18,4)|s.ell(cx-.5,100,24,5); s.put(q,'steel',np.interp((s.X-cx+16)/32,[0,.3,1],[3.8,5.8,2.4])); s.edge(q)
    # 탐침 뭉치
    q=s.rect(cx-14,58,28,10); s.put(q,'leaf',4-(s.X-cx+14)*.06); s.edge(q); q=s.rect(cx-17,55,34,5); s.put(q,'gold',np.where(s.Y==55,5.6,4)); s.edge(q)
    for i,x in enumerate(range(cx-12,cx+14,5)): q=s.line([(x,69),(int(cx+(x-cx)*.8),83)],1); s.put(q|np.roll(q,1,1),'gold',4.8 if i%2 else 3.8)
    # 줄무늬 지붕
    y0,y1=14,54; v=np.clip((s.Y-y0)/(y1-y0),0,1); hw=6+68*v**.92; low=y1+7*np.sqrt(np.clip(1-((s.X-cx)/74)**2,0,1)); c=(np.abs(s.X-cx+.5)<=hw)&(s.Y>=y0)&(s.Y<=low); u=(s.X-cx+.5)/np.maximum(hw,1); st=np.floor((np.arcsin(np.clip(u,-1,1))/1.5708+1)*5.5).astype(int); base=np.interp(u,[-1,-.5,0,1],[3.4,5.2,4.8,2.4])
    s.put(c&(st%2==0),'leaf',np.clip(base-.4,0,6)); s.put(c&(st%2==1),'cream',np.clip(base+.4,0,6)); s.edge(c)
    for i in range(11):      # 물결 드림
        a=(i-5)/5.5; x=cx+a*72; y=y1+7*math.sqrt(max(0,1-a*a))+1; q=s.ell(x-.5,y+2,7,6)&(s.Y>=y-1); s.put(q,'leaf' if i%2==0 else 'cream',4.6-a); s.edge(q); s.flat(s.rect(int(x)-1,int(y)+8,2,2),R['gold'][5])
    q=s.ell(cx-.5,11,5,5); s.put(q,'gold',5-(s.X-cx)*.4); s.edge(q); flag(s,cx,0,'pink') if tier<3 else None
    # 앞기둥
    for x in (cx-64,cx+58): q=s.rect(x,62,6,68); s.put(q,'cream',np.where(s.X<x+2,5.6,4)); s.a[q&(((s.Y+s.X)//4)%3==0),:3]=R['pink'][4]; s.edge(q); q=s.ell(x+2.5,131,5,3.4); s.put(q,'gold',4.6); s.edge(q)
    # 검사 기록 우체통
    q=s.rect(cx+72,102,16,26)|(s.ell(cx+79.5,103,8,7)&(s.Y<103)); s.put(q,'teal',4.8-(s.X-cx-72)*.18); s.edge(q); s.flat(s.rect(cx+74,106,12,8),(34,52,58))
    for k,y in enumerate((112,112,108,108,112,112,108,108,112,112,109,109)): s.flat(s.rect(cx+74+k,y-1,1,2),(132,240,150))
    s.flat(s.rect(cx+75,118,3,3),R['gold'][5]); s.flat(s.rect(cx+81,118,3,3),R['red'][4]); q=s.rect(cx+78,128,4,10); s.put(q,'wood',3); s.edge(q)
    if tier>=2: bulbs(s,cx-60,66,cx-18,66,7); bulbs(s,cx+18,66,cx+60,66,7,2)
    if tier>=3: q=s.poly([(cx,-1),(cx+3,4),(cx-3,4)]); star(s,cx,3,(255,240,150)); star(s,cx-1,2,(255,240,150)); s.put(c&(np.abs(s.Y-low+2)<1.2),'gold',5)
    shrub(s,cx-76,B,22,53,'leaf','pink'); shrub(s,cx+44,B,22,54,'leaf','gold'); base_tufts(s,cx-70,cx-30,B,21); base_tufts(s,cx+30,cx+88,B,22); return fin(s,cx,B)
def repair(tier=1):
    """리페어 공방: 큰 나무 위의 집. 줄사다리로 오르내림"""
    s=S(196,226); B=212; cx=92
    # 뒤쪽 잎
    puffs(s,cx-46,66,42,34,'leaf',201,pr=8); puffs(s,cx+48,70,42,34,'leaf',202,pr=8); puffs(s,cx,42,58,36,'leaf',203,pr=8.5)
    lf=s.a[...,3]>0; s.edge(lf,R['leaf'][0])
    # 줄기와 뿌리
    for y in range(96,B+1):
        k=(y-96)/(B-96); hw=17+3*math.sin(y/19)+max(0,(k-.72)/.28)**2*20
        for x in range(int(cx-hw),int(cx+hw)+1):
            u=(x-cx+hw)/(2*hw); t=4.8-u*3.4+(h2(x//2,y//7,9)-.5)*1.5-(1.6 if (x+int(3*math.sin(y/11)))%8==0 else 0); s.px(x,y,R['wood'][int(np.clip(round(t),0,6))])
    tr=s.poly([(cx-14,130),(cx-58,104),(cx-54,97),(cx-8,112)])|s.poly([(cx+14,130),(cx+60,100),(cx+55,94),(cx+8,112)]); s.put(tr,'wood',3.4-(s.Y-96)*.03); s.edge(tr)
    q=s.ell(cx+4,190,6,8); s.put(q,'wood',.6); s.edge(q)
    # 마루와 집
    q=s.rect(cx-62,146,124,7); s.put(q,'plank',np.where(s.Y==146,5.6,3.6)-((s.X-cx)%10==0)*1.4); s.edge(q)
    for sg in (-1,1): q=s.poly([(cx+sg*52,153),(cx+sg*46,153),(cx+sg*14,178),(cx+sg*14,184)]); s.put(q,'wood',2.8); s.edge(q)
    m=wall(s,cx-42,100,84,46,'plank',82); s.edge(m)
    glassbox(s,cx-27,109,54,26,'wood',3)
    gable(s,cx,52,100,56,'red',th=9,face='plank',seed=83)
    # 돋보기 간판과 레이저 머리
    q=s.line([(cx+6,90),(cx+13,97)],3); s.flat(s.line([(cx+6,90),(cx+13,97)],5),OUT); s.put(q,'wood',4); d=np.hypot(s.X-cx+.5,s.Y-83); q=d<=10; s.put(q,'gold',5-(s.X-cx)*.14); s.edge(q); s.put(d<=7.4,'glass',4.6)
    for i in range(3):
        for j in range(3): s.flat(s.rect(cx-5+i*4,79+j*4,3,3),(224,86,70) if (i,j)==(1,1) else (70,104,122))
    q=s.rect(cx+26,58,8,18); s.put(q,'stone',np.where(s.X<cx+28,5,3.4)-((s.Y)%5==0)*1.2); s.edge(q); q=s.rect(cx+24,56,12,4); s.put(q,'stone',5); s.edge(q)
    # 난간, 줄사다리, 바구니
    for x in range(cx-60,cx-42,8): q=s.rect(x,136,2,10); s.put(q,'plank',4.6); s.edge(q)
    for x in range(cx+45,cx+62,8): q=s.rect(x,136,2,10); s.put(q,'plank',4.6); s.edge(q)
    for a,w in ((cx-61,19),(cx+43,19)): q=s.rect(a,135,w,2); s.put(q,'plank',5.4); s.edge(q)
    for x in (cx-54,cx-42): s.flat(s.rect(x-1,153,4,56),OUT); s.put(s.rect(x,153,2,56),'sand',4)
    for y in range(158,208,7): q=s.rect(cx-53,y,12,2); s.put(q,'plank',5); s.edge(q)
    s.flat(s.rect(cx+53,153,1,20),(120,86,70)); q=s.rect(cx+46,172,15,11); s.put(q,'plank',np.where((s.X+s.Y)%4==0,2.6,4.4)); s.edge(q); s.flat(s.rect(cx+49,170,9,3),R['gold'][5])
    if tier>=2:      # 옆 가지의 작은 오두막
        q=s.rect(cx+58,104,30,4); s.put(q,'plank',5); s.edge(q); m=wall(s,cx+61,82,24,22,'plank',84); s.edge(m); window(s,cx+69,88,9,9,'gold',sill=False); gable(s,cx+73,62,82,18,'teal',th=6,seed=85)
    if tier>=3:
        q=s.rect(cx-90,110,30,4); s.put(q,'plank',5); s.edge(q); m=wall(s,cx-86,90,22,20,'plank',86); s.edge(m); window(s,cx-80,95,9,9,'gold',sill=False); gable(s,cx-75,72,90,17,'blue',th=6,seed=87)
        
    puffs(s,cx-66,92,20,13,'leaf',204,pr=6) if tier<3 else None; puffs(s,cx+72,98,17,12,'leaf',205,pr=6) if tier<2 else None; puffs(s,cx-40,34,24,16,'leaf',206,pr=7)
    lf=s.a[...,3]>0; s.flat(dil(lf)&~lf,OUT)
    bulbs(s,cx-56,104,cx+56,104,7,2)
    for x in range(cx-24,cx+26,4): s.px(x,139,R['pink'][5]); s.px(x+1,139,R['gold'][5]); s.px(x+2,140,R['leaf'][4]); s.px(x,140,R['leaf'][3]); s.px(x+1,141,R['leaf'][2])
    shrub(s,cx-46,B,22,51,'leaf','pink'); shrub(s,cx+20,B,24,52,'leaf','cream'); s.flat(s.ell(cx-22,193,3,2),R['red'][4]) if False else None
    base_tufts(s,cx-44,cx-16,B,23); base_tufts(s,cx+10,cx+46,B,24); return fin(s,cx,B)
# ---------- 패키징: 바닷가 항구 ----------
def saw(tier=1):
    """다이싱소: 구멍 숭숭 치즈집. 지붕 위 동그란 절단날"""
    CH_=[(150,92,34),(196,130,40),(234,170,54),(250,204,84),(255,226,122),(255,240,168),(255,250,210)]
    s=S(150,136); B=122; cx=68
    side=s.poly([(cx-56,B-56),(cx+42,B-92),(cx+60,B-78),(cx+60,B-2),(cx-56,B-2)]); s.put(side,CH_,4.0-(s.X-cx+56)/116*1.2-(s.Y-B+92)/92*.5+(noise(s.w,s.h,7,3)-.5)*.6); s.edge(side)
    top=s.poly([(cx-56,B-56),(cx+42,B-92),(cx+60,B-78),(cx-40,B-44)]); s.put(top,CH_,5.6-(s.X-cx+56)/116*.8); s.edge(top); s.put(s.poly([(cx+42,B-92),(cx+60,B-78),(cx+60,B-73),(cx-40,B-39),(cx-40,B-44),(cx+59,B-78)])&side,CH_,2.2)
    for x,y,rx,ry in ((cx-18,B-62,8,4),(cx+14,B-73,7,3.6),(cx+38,B-80,6,3),(cx-36,B-53,4,2)): q=s.ell(x,y,rx,ry)&top; s.put(q,CH_,2.6+(s.Y-y)*.3); 
    for x,y,rr in ((cx+49,B-60,6),(cx-47,B-14,5),(cx+48,B-12,4),(cx+44,B-40,3.4),(cx-34,B-6,2.6),(cx+20,B-55,4)): q=s.ell(x,y,rr,rr)&side; s.put(q,CH_,1.4+(s.Y-y+rr)*.16+(s.X-x)*.08); s.put(q&(s.Y>y+rr-1.6),CH_,4.8)
    rwin(s,cx+49,B-60,4,'wood'); glassbox(s,cx-26,B-41,52,26); rdoor(s,cx+36,B-27,14,25,'red')
    # 절단날 바람개비
    q=s.rect(cx-31,B-86,3,26); s.put(q,'wood',4.4); s.edge(q); d=np.hypot(s.X-cx+29.5,s.Y-B+88); th=np.arctan2(s.Y-B+88,s.X-cx+29.5); q=d<=13+((th*3.82)%1)*2.2; s.put(q,'steel',5.2-(s.X-cx+30)*.08-(s.Y-B+88)*.08); s.edge(q); s.put((d<=9)&(d>7.6),'gold',5); q=d<=3.4; s.put(q,'red',4.6); s.edge(q)
    if tier>=2: cyl(s,cx-70,B-34,13,32,'blue',4,bands=(B-26,B-12)); bulbs(s,cx-52,B-46,cx+58,B-70,7,1)
    if tier>=3: flag(s,cx+44,B-106,'pink'); q=s.poly([(cx+62,B-2),(cx+62,B-18),(cx+80,B-2)]); s.put(q,CH_,4.4); s.edge(q); s.put(s.ell(cx+67,B-6,2,2),CH_,2)
    shrub(s,cx-54,B,18,71,'reed','red'); shrub(s,cx+6,B,20,72,'leaf','cream'); return fin(s,cx,B)
def bond(tier=1):
    """본딩소: 커다란 털실 뭉치를 얹은 바구니집"""
    s=S(156,146); B=132; cx=74
    # 바구니
    m=s.poly([(cx-50,B-58),(cx+50,B-58),(cx+44,B-2),(cx-44,B-2)]); j=(s.Y-B+58)//5; i=(s.X-cx+60)//8; t=4.4-(s.X-cx+50)/100*1.6+np.where((i+j)%2==0,.7,-.7); t=np.where((s.Y-B+58)%5==4,t-1.3,t); s.put(m,'plank',np.clip(t,.6,6)); s.edge(m)
    q=s.rect(cx-54,B-62,108,7); s.put(q,'plank',np.where((s.X+s.Y)%6<3,5.4,3.6)); s.edge(q)
    # 털실
    def ball(x,y,r,c,sd):
        q=s.ell(x,y,r,r*.94); a=(s.X-x)/r; b=(s.Y-y)/r; w=np.where(a+b*.6<-.15,np.sin((a*1.0-b*1.4)*r*.62),np.where(a-b>.25,np.sin((a+b*1.2)*r*.62),np.sin((b*1.6+a*a*.6)*r*.6))); s.put(q,c,np.clip(4.2-a*1.1-b*1.2+w*.8,.8,6)); s.edge(q)
    ball(cx+30,B-74,23,'teal',2); ball(cx-28,B-76,26,'red',1); ball(cx+4,B-92,25,'pink',3)
    q=s.rect(cx-54,B-62,108,7); s.put(q,'plank',np.where((s.X+s.Y)%6<3,5.4,3.6)); s.edge(q)
    # 뜨개바늘
    for a,b in (((cx-34,B-122),(cx+4,B-72)),((cx+44,B-120),(cx+2,B-74))): q=s.line([a,b],3); s.put(q&(s.Y<B-90),'gold',4.8); s.edge(q&(s.Y<B-90)); q=s.ell(a[0],a[1],3.6,3.6); s.put(q,'gold',5.6-(s.X-a[0])*.3); s.edge(q)
    glassbox(s,cx-26,B-41,52,26)
    # 늘어진 실
    P_=[(cx+50,B-66),(cx+58,B-50),(cx+54,B-30),(cx+62,B-12),(cx+72,B-6)]; s.flat(s.line(P_,4),OUT); s.put(s.line(P_,2),'pink',4.6); q=s.ell(cx+72,B-8,7,6.6); s.put(q,'pink',4.6-(s.X-cx-72)*.2+np.sin(s.X+s.Y*.8)*.6); s.edge(q)
    rwin(s,cx-37,B-26,4); rwin(s,cx+37,B-26,4)
    if tier>=2: bulbs(s,cx-50,B-52,cx+50,B-52,4,2); cyl(s,cx-68,B-32,13,30,'copper',4,bands=(B-24,B-12))
    if tier>=3: ball(cx-60,B-44,9,'gold',4) if False else None; flag(s,cx+4,B-130,'teal'); q=s.ell(cx-50,B-66,5,5); s.put(q,'gold',5); s.edge(q)
    shrub(s,cx-48,B,18,73,'leaf','pink'); shrub(s,cx+26,B,18,74,'reed','red'); return fin(s,cx,B)
def mold(tier=1):
    """몰딩소: 초콜릿이 흘러내리는 지붕의 과자집"""
    CO=[(44,22,30),(70,36,40),(98,54,48),(130,76,58),(166,106,76),(204,148,108),(240,204,166)]
    s=S(152,140); B=126; cx=72
    m=wall(s,cx-48,B-62,96,60,'plaster',93); u=(s.X-cx+48); v=(s.Y-B+62); s.put(m,'plank',4.6-u/96*1.2+np.where((u%12==0)|(v%12==0),-1.8,0)+np.where((u%12==1)|(v%12==1),.8,0)); s.edge(m)      # 와플 벽
    # 초콜릿 지붕
    r_=s.poly([(cx-60,B-58),(cx-34,B-98),(cx+34,B-98),(cx+60,B-58)]); k=(s.X-cx)/60; t=4.0-k*1.5-(s.Y-B+98)/40*.6; gx=(s.X-cx+60)%15; gy=(s.Y-B+98)%13; t=np.where((gx<1.5)|(gy<1.5),t-1.6,np.where((gx<3)|(gy<3),t+1,t)); s.put(r_,CO,np.clip(t,.6,6)); s.edge(r_)
    L=6+6*(np.sin(s.X/6.4+1)*.5+.5)+3*np.sin(s.X/3.1); q=(np.abs(s.X-cx)<=59)&(s.Y>=B-60)&(s.Y<=B-60+L); s.put(q,CO,np.interp(k,[-1,-.4,1],[3.2,4.4,2])); s.edge(q); s.put(q&(s.Y<B-57),CO,5)
    # 크림과 체리
    for x,rr in ((cx-22,8),(cx,11),(cx+22,8)): q=s.ell(x,B-98,rr,rr*.8); s.put(q,'snow',5.2-(s.X-x)/rr-(s.Y-B+98)/rr); s.edge(q,(150,130,150))
    q=s.ell(cx,B-110,5,5); s.put(q,'red',4.8-(s.X-cx)*.3-(s.Y-B+110)*.3); s.edge(q); s.flat(s.line([(cx+1,B-114),(cx+5,B-120)],1),R['leaf'][3]); s.px(cx-2,B-112,(255,230,220))
    # 웨하스 굴뚝
    q=s.rect(cx+32,B-114,11,26); s.put(q,'plank',np.where((s.X+s.Y)%5==0,3,5)); s.edge(q)
    glassbox(s,cx-26,B-41,52,26); rdoor(s,cx-45,B-28,13,26,'pink') if False else rwin(s,cx-37,B-24,5,'wood'); rwin(s,cx+37,B-24,5,'wood')
    for i,x in enumerate(range(cx-44,cx+46,11)): q=s.ell(x,B-4,3.6,3.4); s.put(q,['red','gold','teal','violet','pink'][i%5],5-(s.X-x)*.3-(s.Y-B+4)*.3); s.edge(q)
    # 막대사탕
    for x,c in ((cx+60,'pink'),):
        q=s.rect(x,B-28,2,26); s.put(q,'cream',5); s.edge(q); d=np.hypot(s.X-x-.5,s.Y-B+36); q=d<=9; s.put(q,'cream',5.4); s.a[q&(np.sin(np.arctan2(s.Y-B+36,s.X-x-.5)*2+d*.7)>0),:3]=R[c][3]; s.edge(q)
    if tier>=2: cyl(s,cx-68,B-34,14,32,'red',4,bands=(B-26,B-12)); bulbs(s,cx-46,B-46,cx+46,B-46,3,3)
    if tier>=3: flag(s,cx+37,B-126,'gold'); star(s,cx-16,B-102); star(s,cx+26,B-100)
    shrub(s,cx+46,B,16,75,'leaf','pink'); return fin(s,cx,B)
def final(tier=1):
    """출하 검사소: 리본을 묶은 선물 상자집"""
    s=S(150,140); B=126; cx=72
    m=s.rect(cx-48,B-66,96,64); s.put(m,'blue',np.interp((s.X-cx+48)/96,[0,.2,.55,1],[4.4,5.2,4.4,3])); st=((s.X-cx+48)//12)%2==0; s.put(m&st,'blue',np.interp((s.X-cx+48)/96,[0,.2,.55,1],[5.2,6,5.2,4])); s.edge(m)
    q=s.rect(cx-8,B-66,16,64); s.put(q,'gold',4.8-(s.X-cx+8)*.1); s.edge(q)
    # 뚜껑
    q=s.rect(cx-55,B-82,110,18); s.put(q,'blue',np.where(s.Y<B-79,6,4.8)-(s.X-cx+55)/110*1.4); s.edge(q); s.shade(s.rect(cx-48,B-63,96,3),(.62,.62,.78)); q=s.rect(cx-9,B-82,18,18); s.put(q,'gold',np.where(s.Y<B-79,6,4.8)); s.edge(q)
    # 리본
    for sg in (-1,1):
        q=s.poly([(cx,B-84),(cx+sg*30,B-108),(cx+sg*36,B-94),(cx+sg*28,B-82)])|s.ell(cx+sg*24,B-94,13,10); s.put(q,'gold',5.2-(s.X-cx)*.02*sg-(s.Y-B+104)*.08); s.edge(q); q=s.ell(cx+sg*22,B-93,6,4.4); s.put(q,'gold',2); s.edge(q,(150,96,40))
        q=s.poly([(cx+sg*4,B-82),(cx+sg*20,B-82),(cx+sg*30,B-70),(cx+sg*18,B-70)]); s.put(q,'gold',4.2); s.edge(q)
    q=s.ell(cx-.5,B-88,8,7.4); s.put(q,'gold',5.8-(s.X-cx)*.14-(s.Y-B+88)*.12); s.edge(q)
    glassbox(s,cx-26,B-41,52,26,'cream'); rdoor(s,cx+31,B-28,13,26,'red'); rwin(s,cx-38,B-24,5,'cream')
    # 꼬리표
    s.flat(s.line([(cx+40,B-66),(cx+58,B-50)],1),OUT); q=s.poly([(cx+54,B-54),(cx+66,B-50),(cx+62,B-34),(cx+50,B-38)]); s.put(q,'cream',5.2); s.edge(q); p=s.poly([(cx+58+math.cos(-1.57+i*.6283)*(5 if i%2==0 else 2.2),B-44+math.sin(-1.57+i*.6283)*(5 if i%2==0 else 2.2)) for i in range(10)]); s.put(p,'red',4)
    # 작은 선물
    for x,y,w,c,r__ in ((cx-68,B-16,16,'pink','cream'),(cx-62,B-27,10,'teal','gold')): q=s.rect(x,y,w,14 if w>12 else 11); s.put(q,c,4.8-(s.X-x)*.08); s.edge(q); s.put(s.rect(x+w//2-1,y,3,14 if w>12 else 11),r__,5)
    if tier>=2: bulbs(s,cx-46,B-58,cx+46,B-58,5,2); q=s.rect(cx+52,B-20,18,18); s.put(q,'violet',4.6-(s.X-cx-52)*.08); s.edge(q); s.put(s.rect(cx+59,B-20,4,18),'gold',5)
    if tier>=3: flag(s,cx-1,B-108,'red'); star(s,cx-24,B-102); star(s,cx+27,B-100)
    shrub(s,cx-44,B,20,76,'leaf','gold'); base_tufts(s,cx+12,cx+50,B,25); return fin(s,cx,B)
ALL=dict(coat=coat,dev=dev,etch=etch,ash=ash,imp=imp,anneal=anneal,depo=depo,seed=seed,plate=plate,cmp=cmp,burn=burn,probe=probe,repair=repair,saw=saw,bond=bond,mold=mold,final=final)
if __name__=='__main__':
    import sys
    t=int(sys.argv[1]) if len(sys.argv)>1 else 1
    sh=Image.new('RGBA',(840,740),(112,170,90,255)); x=y=4; rh=0
    for k,f in (list(ALL.items())[int(sys.argv[2]):] if len(sys.argv)>2 else ALL.items()):
        o=f(t)
        if x+o.w>836: x=4; y+=rh+4; rh=0
        sh.alpha_composite(o.img(),(x,y)); x+=o.w+4; rh=max(rh,o.h)
    sh.convert('RGB').resize((1680,1480),0).save('/tmp/b2.png')
