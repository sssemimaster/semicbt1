"""3~5장 건물의 Lv1·7·10 모습"""
from stagekit import *
import stageparts as draft
from bld import yellow, CU
from bld2 import glassbox, rim, awning

def coat(s,cx,B,st):
    stem,cap,tw=draft.stem,draft.cap,draft.shroom_tower
    if st==1:
        stem(s,cx-2,B-48,B,40); cap(s,cx-2,B-46,50,40,'red',8,1.0); rwin(s,cx-2,B-66,8)
        draft.screen(s,cx,B)
        for x in (cx-72,cx-60): q=s.poly([(x,B),(x+10,B-16),(x+20,B)]); s.put(q,'wood',np.where(s.X<x+10,4,2.4)); s.edge(q)
        tw(s,cx+48,B,14,13,'pink',5); flowerbed(s,cx+8,B,20); lamp(s,cx-46,B,20); tuft(s,cx+62,cx+74,B,2)
    elif st==3:
        tw(s,cx-70,B,56,28,'gold',11); tw(s,cx+72,B,70,30,'amber',7)
        stem(s,cx-1,B-96,B,44)
        for dx in (-22,4,30): rwin(s,cx+dx,B-62,8)
        rail(s,cx-44,cx+43,B-44)
        cap(s,cx-1,B-94,76,66,'red'); bld2.dormer(s,cx,B-132,24,18,'wood'); draft.screen(s,cx,B)
        bulbs(s,cx-70,B-86,cx+70,B-86,8); lamp(s,cx-50,B); bed(s,cx-18,cx+34,B+2,3); tuft(s,cx+40,cx+60,B,2)
    else:
        tw(s,cx-82,B,100,28,'red',11); tw(s,cx+84,B,114,28,'violet',7)
        stem(s,cx-1,B-112,B,46)
        for dx in (-20,18): rwin(s,cx+dx,B-94,8)
        for dx in (-28,0,28): rwin(s,cx+dx,B-60,8)
        rail(s,cx-47,cx+46,B-44,'gold'); rail(s,cx-47,cx+46,B-78,'gold')
        tw(s,cx-1,B-160,30,28,'red',21)
        cap(s,cx-1,B-110,80,50,'violet',6)
        q=s.ell(cx-1,B-110,81,9)&(s.Y>=B-110)&~s.ell(cx-1,B-113,78,8); s.put(q,'gold',5)
        draft.screen(s,cx,B); star(s,cx-1,B-222,10)
        for dx,l in ((-68,6),(-52,12),(50,12),(66,6)): lantern(s,cx+dx,B-106,l)
        for a in (-60,54): lamp(s,cx+a,B)
        bed(s,cx-42,cx-14,B+3,5); bed(s,cx-8,cx+36,B+3,3)
        sparks(s,[(cx-40,B-208),(cx+40,B-200),(cx-104,B-148),(cx+108,B-166),(cx+66,B-184)])

def aframe(s,cx,B,apex,hw,edge='teal',plinth=True):
    m=s.poly([(cx-hw*.62,B),(cx,B-apex+22),(cx+hw*.62,B)]); s.put(m,'cream',4.4-(s.X-cx+hw*.6)/(hw*1.2)*1.2-(s.Y-B+apex)/apex*.4); s.edge(m)
    for sg in (-1,1):
        q=s.poly([(cx,B-apex),(cx+sg*hw,B),(cx+sg*(hw*.68),B),(cx,B-apex+int(apex*.26))]); d=((s.Y-B+apex)*.9+np.abs(s.X-cx)*.45); j=np.floor(d/6).astype(int); f=d-j*6
        t=(4.6 if sg<0 else 2.9)+(h2(j,(s.X+(j%2)*4)//8,8)-.5)*1.2; t=np.where(f<1.1,t+.8,t); t=np.where(f>4.8,t-1.5,t); s.put(q,edge,np.clip(t,.5,6)); s.edge(q)
def vial(s,x,y,r,c='leaf'):
    poly_(s,[(x,y-r*2),(x+r*.75,y-r*.7),(x+r*.8,y+r*.2),(x,y+r*.8),(x-r*.8,y+r*.2),(x-r*.75,y-r*.7)],c,4.8-(s.X-x+r)/(r*2)*2.2); s.px(int(x-r*.3),int(y-r*.5),(255,255,255))
def dev(s,cx,B,st):
    a=cx-10
    def window(): yellow(s,cx-32,B-33,44,20,0)
    def rings(n,top):
        for k in range(n): rwin(s,a,B-52-k*30,9-k)
    if st==1:
        aframe(s,a,B,94,54); rwin(s,a,B-50,8); window()
        cyl(s,cx+34,B-32,15,32,'copper',4,bands=(B-22,)); vial(s,cx+41,B-40,7)
        shrub(s,a-56,B,22,33,'ginkgo','red'); flowerbed(s,cx+14,B,12); lamp(s,cx-64,B,20); tuft(s,cx+52,cx+62,B,5)
    elif st==3:
        for sg in (-1,1): aframe(s,a+sg*64,B,96,40,'leaf'); rwin(s,a+sg*64,B-34,7); rwin(s,a+sg*64,B-12,5) if False else None
        aframe(s,a,B,132,70); rings(3,0); window()
        rail(s,a-30,a+30,B-74); vial(s,a,B-136,8)
        cyl(s,cx+78,B-38,16,38,'copper',4,bands=(B-26,))
        bulbs(s,a-52,B-48,a+52,B-48,8); lamp(s,a-108,B); flowerbed(s,a-44,B,12); flowerbed(s,a+44,B,12,5)
    else:
        for sg in (-1,1):
            aframe(s,a+sg*76,B,100,42,'violet'); rwin(s,a+sg*76,B-46,7); rwin(s,a+sg*76,B-22,8); vial(s,a+sg*76,B-104,6,'pink')
        aframe(s,a,B,142,80)
        for sg in (-1,1): line_(s,[(a,B-142),(a+sg*80,B-1)],4,'gold',5.2 if sg<0 else 3.8)
        rings(3,0); window(); rail(s,a-34,a+34,B-74,'gold'); vial(s,a,B-146,9,'leaf'); star(s,a,B-149,5)
        bulbs(s,a-76,B-90,a,B-124,6); bulbs(s,a,B-124,a+76,B-90,6); bulbs(s,a-58,B-44,a+58,B-44,8)
        for sg in (-1,1): lamp(s,a+sg*104,B); flowerbed(s,a+sg*48,B,13,5+sg)
        sparks(s,[(a-30,B-154),(a+30,B-156),(a-106,B-112),(a+108,B-118),(a-58,B-134)])

def etch(s,cx,B,st):
    hill,port,coil,mshr,cabin=draft.hill,draft.port,draft.coil,draft.mshr,draft.cabin
    if st==1:
        hill(s,cx,B,54,68); port(s,cx,B,34,True,'copper')
        q=bld.wall(s,cx+18,B-80,11,22,'stone',9); s.edge(q); coil(s,cx-8,B-66,1)
        for x,h,c in ((cx-46,13,'red'),(cx-38,8,'amber'),(cx+46,11,'red')): mshr(s,x,B,h,c)
        shrub(s,cx-60,B,14,61,'leaf','pink'); shrub(s,cx+28,B,18,62,'leaf','gold'); lamp(s,cx+60,B,20)
    elif st==3:
        hill(s,cx,B,96,72)
        q=s.poly([(cx-75,B-22),(cx-73,B-76),(cx-66,B-76),(cx-64,B-22)]); s.put(q,'wood',3.6); s.edge(q)
        for dx,dy,r in ((-84,-78,18),(-56,-82,17),(-70,-96,21)): m=s.ell(cx+dx,B+dy,r,r*.82); s.put(m,'leaf',4-(s.X-cx-dx)/r*1.1-(s.Y-B-dy)/r*1.5+(h2(s.X//2,s.Y//2,6)-.5)*1.4); s.edge(m,R['leaf'][0])
        cabin(s,cx-4,B-64,62,32,'red',3); q=bld.wall(s,cx+14,B-128,10,18,'stone',9); s.edge(q)
        rail(s,cx-42,cx+34,B-64); port(s,cx,B,40)
        for sg in (-1,1): rwin(s,cx+sg*64,B-28,8)
        coil(s,cx+64,B-62,3)
        lamp(s,cx-92,B); lamp(s,cx+92,B); bulbs(s,cx-56,B-62,cx+56,B-62,-4)
        shrub(s,cx-64,B,18,61,'leaf','pink'); shrub(s,cx+52,B,20,62,'leaf','gold'); bed(s,cx+30,cx+52,B+3,9)
    else:
        q=s.poly([(cx-28,B-44),(cx-16,B-96),(cx+16,B-96),(cx+30,B-44)]); s.put(q,'wood',4.6-(s.X-cx+24)/48*2.6+(h2(s.X//3,s.Y//5,8)-.5)*1.2); s.edge(q)
        g=random.Random(11)
        for dx,dy,r in ((-86,-84,30),(-54,-100,34),(0,-106,38),(54,-100,34),(88,-86,30),(-30,-80,28),(32,-82,28)):
            m=s.ell(cx+dx,B+dy,r,r*.76); s.put(m,'pink',3.9-(s.X-cx-dx)/r-(s.Y-B-dy)/r*1.5+(h2(s.X//2,s.Y//2,5)-.5)*1.3); s.edge(m,R['pink'][0])
        for _ in range(100):
            a,b=cx+g.randrange(-108,110),B+g.randrange(-134,-70)
            if 0<=a<s.w-1 and 1<=b<s.h and s.a[b,a,3]: s.px(a,b,R['cream'][6]); s.px(a+1,b,R['pink'][6]); s.px(a,b-1,R['pink'][6])
        hill(s,cx,B,96,64)
        cabin(s,cx-74,B-56,42,28,'violet',4,1); cabin(s,cx+76,B-58,42,28,'red',6,1); cabin(s,cx,B-72,44,28,'gold',7,1)
        rail(s,cx-100,cx-48,B-56); rail(s,cx+50,cx+102,B-58); rail(s,cx-30,cx+30,B-72,'gold')
        port(s,cx,B,40,True,'gold')
        for sg in (-1,1): rwin(s,cx+sg*66,B-28,9)
        for dx,dy,l in ((-108,-84,8),(-40,-106,8),(42,-106,8),(110,-86,8)): lantern(s,cx+dx,B+dy,l,'amber')
        lamp(s,cx-88,B); lamp(s,cx+88,B); bulbs(s,cx-62,B-52,cx+62,B-52,-6); star(s,cx,B-132,8); coil(s,cx+108,B-16,3,'gold')
        for x,h,c in ((cx-106,18,'red'),(cx-96,11,'violet'),(cx+96,12,'violet')): mshr(s,x,B,h,c)
        shrub(s,cx-72,B,22,61,'leaf','pink'); shrub(s,cx+52,B,24,62,'leaf','gold')
        sparks(s,[(cx-116,B-112),(cx+118,B-116),(cx-78,B-130),(cx+76,B-134),(cx+28,B-138)])

def ash(s,cx,B,st):
    def screen(): glassbox(s,cx-22,B-36,44,22,'steel',3)
    def brick(x,w,h,seed=2): wallm(s,x-w//2,B-h,w,h,'brick',seed)
    def chim(x,y,h,w=11):
        q=wall(s,x,y-h,w,h,'brick',7); s.edge(q); trim(s,x-2,y-h-3,w+4,'cream',4)
    if st==1:
        chim(cx+16,B-44,40); brick(cx,62,44); gable(s,cx,B-84,B-42,40,'red',seed=4); rwin(s,cx,B-56,7)
        screen(); awning(s,cx-24,B-46,48,'red',5)
        flowerbed(s,cx-40,B,7,2); lit_door(s,cx+28,B,11,24,'wood') if False else None
        flowerbed(s,cx+38,B,7,5); lamp(s,cx-46,B,20)
    elif st==3:
        chim(cx-44,B-90,56); chim(cx+34,B-90,42)
        brick(cx,104,92,3); 
        q=s.rect(cx-54,B-52,108,4); s.put(q,'cream',np.where(s.Y<B-50,5.4,3.6)); s.edge(q)
        for dx in (-34,0,34): bld.window(s,cx+dx-7,B-80,14,18,'gold',arch=True,sill=True)
        gable(s,cx,B-156,B-90,60,'red',th=10,seed=4); rwin(s,cx,B-112,11)
        screen(); awning(s,cx-32,B-48,64,'red',6); lit_door(s,cx-38,B,18,32,'wood'); rwin(s,cx+38,B-22,7)
        lamp(s,cx-68,B); lamp(s,cx+68,B); flowerbed(s,cx+40,B,10); bulbs(s,cx-52,B-90,cx+52,B-90,6)
    else:
        for sg in (-1,1): twr(s,cx+sg*74,B,30,112,'red','brick',nwin=3,rh=36)
        brick(cx,116,100,3)
        for x in (cx-60,cx+54): q=s.rect(x,B-100,6,100); s.put(q,'gold',4.4-(s.X-x)*.3); s.edge(q)
        trim(s,cx-60,B-56,120)
        for dx in (-36,36): bld.window(s,cx+dx-8,B-90,16,26,'gold',arch=True,sill=True)
        t=s.rect(cx-20,B-178,40,80); s.put(t,'brick',4.6-(s.X-cx+20)/40*2); s.edge(t)
        q=s.ell(cx,B-146,13,13); s.put(q,'gold',5.4-(s.X-cx)*.1,glow=True); s.edge(q); s.flat(s.line([(cx,B-146),(cx,B-155)],1),OUT); s.flat(s.line([(cx,B-146),(cx+7,B-146)],1),OUT)
        cone(s,cx,B-178,28,38,'red')
        for sg in (-1,1): gable(s,cx+sg*38,B-134,B-98,24,'red',seed=6); rwin(s,cx+sg*38,B-108,6)
        screen(); awning(s,cx-32,B-48,64,'gold',6); lit_door(s,cx-40,B,20,34,'teal'); rwin(s,cx+40,B-24,8)
        for sg in (-1,1): lamp(s,cx+sg*100,B); flowerbed(s,cx+sg*44,B,12,5+sg)
        bulbs(s,cx-60,B-98,cx-20,B-120,5); bulbs(s,cx+20,B-120,cx+60,B-98,5)
        sparks(s,[(cx-30,B-214),(cx+32,B-220),(cx-96,B-170),(cx+98,B-166)])

def imp(s,cx,B,st):
    def machine(): core(s,'imp',-108,-60,112,5)
    def hut(x,hw,y0,y1,roofc,seed): croof(x,hw,y0,y1,roofc,seed)
    def croof(x,hw,top,eave,roofc,seed):
        bld2.croof(s,cx+x,B-top,B-eave,int(hw*.5),hw,roofc,up=1,pw=1.0,seed=seed,snow=2)
    if st==1:
        machine()
        croof(-72,32,88,56,'red',33); croof(76,36,88,56,'blue',36); rwin(s,cx-72,B-68,6); rwin(s,cx+76,B-68,6)
        lamp(s,cx-112,B,20); tuft(s,cx+108,cx+118,B,2)
    elif st==3:
        for x,w,k,sd in ((-72,56,'plank',31),(76,60,'plaster',34)):
            wallm(s,cx+x-w//2,B-104,w,52,k,sd); rows(s,cx+x,B-82,2,22,6)
        machine()
        for x,hw,c,sd in ((-72,40,'red',33),(76,44,'blue',36)):
            croof(x,hw,148,100,c,sd); bld2.dormer(s,cx+x,B-130,20,15,c,snow=1)
        q=s.ell(cx+3,B-72,40,38)&~s.ell(cx+3,B-72,31,29)&(s.Y<=B-72); s.put(q,'red',5.2-(s.X-cx+37)/80*2.8); s.edge(q)
        ball(s,cx+3,B-116,7,'violet'); bulbs(s,cx-44,B-102,cx+46,B-102,6); lamp(s,cx-112,B); lamp(s,cx+116,B)
    else:
        for sg,c in ((-1,'red'),(1,'blue')): twr(s,cx+sg*92,B,30,140,c,'stone',nwin=3,rh=40)
        for x,w,k,sd in ((-68,54,'plank',31),(70,58,'plaster',34)):
            wallm(s,cx+x-w//2,B-116,w,64,k,sd); rows(s,cx+x,B-90,2,22,7)
        for r0,r1,c in ((62,54,'gold'),(48,37,'red')):
            q=s.ell(cx+3,B-68,r0,r0)&~s.ell(cx+3,B-68,r1,r1)&(s.Y<=B-68); s.put(q,c,5.2-(s.X-cx+r0)/(r0*2)*2.8); s.edge(q)
        machine()
        for x,hw,c,sd in ((-68,38,'red',33),(70,42,'blue',36)):
            croof(x,hw,166,112,c,sd); bld2.dormer(s,cx+x,B-146,20,15,c,snow=1); star(s,cx+x,B-178,7)
        ball(s,cx+3,B-140,13,'violet'); star(s,cx+3,B-164,9); trim(s,cx-20,B-122,46,h=4)
        for dx in (-22,28): line_(s,[(cx+dx,B-106),(cx+3,B-130)],3,'gold',4.6)
        bulbs(s,cx-92,B-118,cx-42,B-112,5); bulbs(s,cx+44,B-112,cx+92,B-118,5); lamp(s,cx-116,B); lamp(s,cx+118,B)
        sparks(s,[(cx-28,B-182),(cx+34,B-186),(cx-110,B-196),(cx+114,B-194),(cx+3,B-190)])

def ice(s,cx,y,rx,ry):
    m=s.ell(cx-.5,y,rx,ry)&(s.Y<=y); k=(s.X-cx)/rx; j=((y-s.Y)//9).astype(int); i=((s.X-cx+(j%2)*7)//14).astype(int)
    t=5.0-k*1.8-(s.Y-(y-ry))/ry*.9+(h2(i+40,j,4)-.5)*.9; t=np.where((y-s.Y)%9==0,t-1.3,t); t=np.where((s.X-cx+(j%2)*7)%14==0,t-1.0,t); s.put(m,ICE_,np.clip(t,.6,6)); s.edge(m,(62,96,142))
ICE_=[(62,96,142),(98,142,182),(140,186,212),(180,216,234),(212,238,247),(238,250,254),(255,255,255)]
R['ice']=ICE_; ICE_='ice'
def anneal(s,cx,B,st):
    def screen(): glassbox(s,cx-24,B-33,48,22,'steel',3)
    def tunnel(x):
        ice(s,x,B,15,20); q=s.ell(x,B,9,13)&(s.Y<=B); s.put(q,'amber',4.6-(s.Y-B+13)/13,glow=True); s.edge(q)
    def spire(x,y,w,h):
        m=s.rect(x-w//2,y-h,w,h); j=((s.Y-y)//8).astype(int); t=5.0-(s.X-x+w/2)/w*2.4; t=np.where((s.Y-y)%8==0,t-1.2,t); s.put(m,ICE_,t); s.edge(m)
        for k in range(max(1,h//36)): rwin(s,x,y-h+16+k*30,6)
        cone(s,x,y-h,w//2+6,int(w*1.3),'quartz' if False else 'blue')
    if st==1:
        ice(s,cx,B,44,58); screen(); 
        for dx in (-14,14): q=s.ell(cx+dx,B-44,4.5,5); s.put(q,'amber',5,glow=True); s.edge(q)
        tunnel(cx-50); lamp(s,cx+54,B,20); flag(s,cx,B-70,'red'); bld2.snowbase(s,cx-66,cx+60,B,7)
    elif st==3:
        spire(cx+66,B,28,82); ice(s,cx-4,B,66,100); screen()
        for dx,dy in ((-30,-62),(-4,-72),(22,-62)): q=s.ell(cx+dx,B+dy,7,8); s.put(q,'amber',5,glow=True); s.edge(q)
        ice(s,cx-4,B-96,24,28); rwin(s,cx-4,B-110,7); q=wall(s,cx+14,B-132,9,20,'grey',3); s.edge(q)
        tunnel(cx-68); lamp(s,cx-92,B); lamp(s,cx+90,B); bulbs(s,cx-52,B-50,cx+46,B-50,8); flag(s,cx-4,B-134,'red'); bld2.snowbase(s,cx-90,cx+86,B,7)
    else:
        spire(cx-74,B,28,110); spire(cx+74,B,28,124)
        spire(cx,B-70,32,80)
        ice(s,cx,B,66,98); screen()
        q=s.ell(cx,B,67,99)&~s.ell(cx,B,62,94)&(s.Y<=B-44); s.put(q,'gold',5-(s.X-cx)/66)
        for dx,dy in ((-32,-56),(0,-64),(32,-56)): q=s.ell(cx+dx,B+dy,8,9); s.put(q,'amber',5,glow=True); s.edge(q)
        ball(s,cx,B-200,9,'fire' if False else 'red'); 
        for k in range(8):
            a=k*math.pi/4; line_(s,[(cx+math.cos(a)*12,B-200+math.sin(a)*12),(cx+math.cos(a)*18,B-200+math.sin(a)*18)],2,'amber',4.6)
        tunnel(cx-52) if False else None
        lit_door(s,cx+46,B,16,28,'red'); tunnel(cx-48)
        for sg in (-1,1): lamp(s,cx+sg*96,B); bulbs(s,cx+sg*70,B-96,cx+sg*16,B-132,6) if False else None
        bulbs(s,cx-62,B-44,cx+62,B-44,10); bld2.snowbase(s,cx-94,cx+94,B,7)
        sparks(s,[(cx-36,B-196),(cx+38,B-204),(cx-96,B-176),(cx+94,B-190)])

def layer(s,cx,yb,h_,r,ramp,seed,b=0):
    e=r*.17; body=s.rect(int(cx-r),int(yb-h_),2*r,h_)|s.ell(cx-.5,yb,r,e); k=(s.X-cx+.5)/r; s.put(body,ramp,np.interp(k,[-1,-.6,-.2,.5,1],[3,5,5.4,3.8,2.2])+b); s.edge(body)
    top=s.ell(cx-.5,yb-h_,r,e); s.put(top,'snow',5-k*.6); s.edge(top|body)
    d=yb-h_+e*np.sqrt(np.clip(1-k*k,0,1)); L=4+4.5*(np.sin(np.arcsin(np.clip(k,-1,1))*7+seed)*.5+.5)+1.5*np.sin(s.X/2.3+seed); q=(np.abs(k)<=1)&(s.Y>=yb-h_-1)&(s.Y<=d+L); s.put(q,'snow',np.interp(k,[-1,-.4,.5,1],[3.4,5.4,4.6,2.4])); s.put(top,'snow',5.2-k*.5)
def berry(s,x,y):
    q=s.ell(x,y-4,4.4,5); s.put(q,'red',4.8-(s.X-x)*.3-(s.Y-y+4)*.25); s.edge(q); s.px(int(x)-1,int(y)-5,(255,236,170)); s.flat(s.rect(int(x)-2,int(y)-9,5,2),R['leaf'][4])
def candle(s,x,y,h=14):
    q=s.rect(x-2,y-h,4,h); s.put(q,'cream',np.where((s.Y//3)%2==0,5.4,3.4)); s.a[q&((s.Y//3)%2==1),:3]=R['blue'][4]; s.edge(q); f=s.ell(x-.5,y-h-5,2.6,4); s.put(f,'fire',4.8-(s.Y-y+h+5)*.3,glow=True); s.edge(f,(190,90,50))
def depo(s,cx,B,st):
    def screen(): glassbox(s,cx-24,B-42,48,28)
    def cup(x,y,c):
        poly_(s,[(x-13,y-18),(x+13,y-18),(x+9,y),(x-9,y)],'amber',np.where(((s.X-x)%5)==0,2.4,4.2)-(s.X-x+13)/26)
        for r_,dy in ((14,-22),(10,-30),(6,-36)): q=s.ell(x,y+dy,r_,r_*.6); s.put(q,c,5-(s.X-x)/r_*1.2-(s.Y-y-dy)/r_); s.edge(q)
        berry(s,x,y-39)
    if st==1:
        layer(s,cx,B-4,54,42,'cream',3,-.6); screen(); berry(s,cx-18,B-60); berry(s,cx+18,B-60); candle(s,cx,B-60)
        for x in (cx-33,cx+33): rwin(s,x,B-28,4)
        flowerbed(s,cx-52,B,8,2); flowerbed(s,cx+52,B,8,5); lamp(s,cx+66,B,20); bld2.snowbase(s,cx-44,cx-26,B,11); bld2.snowbase(s,cx+28,cx+46,B,12)
    elif st==3:
        o=bld2.depo(3); m=o.a[...,3]>0; ys,xs=np.where(m); X=xs-o.ax+CX; Y=ys-o.ay+BASE; s.a[Y,X]=o.a[ys,xs]; s.g[Y,X]=o.g[ys,xs]
        cup(s if False else s,cx-88,B,'pink') if False else None
        cup(cx-90,B,'pink'); cup(cx+88,B,'teal'); lamp(s,cx-112,B); lamp(s,cx+112,B); bulbs(s,cx-90,B-46,cx-48,B-56,6); bulbs(s,cx+48,B-56,cx+88,B-46,6)
    else:
        for sg,c in ((-1,'violet'),(1,'pink')):
            x=cx+sg*92; layer(s,x,B-3,52,23,'cream',5); layer(s,x,B-55,36,18,c,7); layer(s,x,B-91,26,13,'gold',9); candle(s,x,B-119,16); rwin(s,x,B-28,7); rwin(s,x,B-70,6)
        layer(s,cx,B-4,56,56,'cream',3,-.6); layer(s,cx,B-60,36,45,'pink',5,.2); layer(s,cx,B-96,32,35,'violet',7,.3); layer(s,cx,B-128,28,26,'teal',9,.6); layer(s,cx,B-156,22,17,'gold',11,.4)
        for yb,r_,n in ((B-72,45,4),(B-108,35,3),(B-138,26,2),(B-164,17,1)): 
            for i in range(n): rwin(s,int(cx+(i-(n-1)/2)*(r_*1.3/max(1,n-1) if n>1 else 0)),yb,5)
        q=s.ell(cx,B-60,56,9)&(s.Y>=B-60)&~s.ell(cx,B-63,53,8); s.put(q,'gold',5)
        screen(); poly_(s,[(cx,B-188),(cx-13,B-201),(cx-9,B-210),(cx,B-204),(cx+9,B-210),(cx+13,B-201)],'red',4.8-(s.X-cx+13)/26*2); candle(s,cx-12,B-178,10); candle(s,cx+12,B-178,10)
        for x in (cx-46,cx+38): berry(s,x,B-62)
        lamp(s,cx-126,B); lamp(s,cx+126,B); bulbs(s,cx-92,B-62,cx-52,B-96,6); bulbs(s,cx+52,B-96,cx+92,B-62,6)
        rdoor(s,cx+32,B-32,13,28,'red'); flowerbed(s,cx-44,B,12); bld2.snowbase(s,cx-118,cx-66,B,11); bld2.snowbase(s,cx+66,cx+118,B,12)
        sparks(s,[(cx-40,B-196),(cx+42,B-200),(cx-112,B-150),(cx+114,B-156)])

ALL=dict(coat=coat,dev=dev,etch=etch,ash=ash,imp=imp,anneal=anneal,depo=depo)
