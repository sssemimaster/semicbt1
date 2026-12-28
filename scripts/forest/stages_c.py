"""6~8장 건물의 Lv1·7·10 모습"""
from stagekit import *
from bld import cyl, yellow, pipe
from bld2 import awning, dormer, croof

WOOL=R['wool']=[(126,118,150),(170,162,186),(208,202,214),(232,228,230),(247,244,240),(255,253,248),(255,255,255)]
SH=R['shell']=[(28,66,58),(38,94,72),(54,126,84),(82,158,96),(124,190,112),(172,218,138),(220,242,180)]
CH_=R['cheese']=[(150,92,34),(196,130,40),(234,170,54),(250,204,84),(255,226,122),(255,240,168),(255,250,210)]
CUP=R['cu']=CU
CO=R['choco']=[(44,22,30),(70,36,40),(98,54,48),(130,76,58),(166,106,76),(204,148,108),(240,204,166)]

def target(s,x,y,r):
    d=np.hypot(s.X-x+.5,s.Y-y)
    for i in range(10): a=i*.6283; q=s.poly([(x-.5+math.cos(a-.2)*r,y+math.sin(a-.2)*r),(x-.5+math.cos(a)*(r+6),y+math.sin(a)*(r+6)),(x-.5+math.cos(a+.2)*r,y+math.sin(a+.2)*r)]); s.put(q,'gold',4.4); s.edge(q)
    q=d<=r; s.put(q,'cu',4.8-(s.X-x)*.08-(s.Y-y)*.08+np.where(np.abs(d-r*.65)<.8,-1.2,0)+np.where(d<r*.3,1,0)); s.edge(q); star(s,x-r*.35,y-r*.35,3.5)
def fluff(s,x,y,rx,ry,seed,ramp='wool',edge=(92,84,116)):
    o=S(s.w,s.h); puffs(o,int(x),int(y),int(rx),int(ry),ramp,seed,pr=9.5 if rx>30 else 7,lo=1.8,hi=3.2); m=o.a[...,3]>0; s.a[m]=o.a[m]; s.edge(m,edge); return m
def horns(s,cx,y,dx,ramp='sand'):
    for sg in (-1,1):
        x=cx+sg*dx
        for rr,t in ((9,3.4),(6,4.6),(3,3)): q=s.ell(x,y,rr,rr); s.put(q,ramp,t-(s.X-x)*.08-(s.Y-y)*.08); s.edge(q,(120,84,72))
def face(s,cx,y):
    for sg in (-1,1): q=s.poly([(cx+sg*9,y-3),(cx+sg*20,y-7),(cx+sg*21,y-1),(cx+sg*11,y+3)]); s.put(q,'cream',4); s.edge(q,(92,84,116)); s.put(s.poly([(cx+sg*12,y-2),(cx+sg*18,y-5),(cx+sg*18,y-2)]),'pink',4)
    q=s.ell(cx-.5,y,11,10); s.put(q,'cream',5-(s.X-cx)*.07-(s.Y-y)*.08); s.edge(q,(92,84,116))
    for x in (cx-6,cx+4): s.flat(s.rect(x,y-2,2,3),(52,40,60)); s.px(x,y-2,(255,255,255))
    s.flat(s.rect(cx-9,y+3,3,2),R['pink'][4]); s.flat(s.rect(cx+6,y+3,3,2),R['pink'][4]); s.flat(s.rect(cx-2,y+4,4,1),(120,84,92))
    for x,dy,rr in ((cx-6,-11,5),(cx,-13,6),(cx+6,-11,5)): q=s.ell(x,y+dy,rr,rr*.8); s.put(q,'wool',5.4-(s.X-x)*.2-(s.Y-y-dy)*.3); s.put(dil(q)&~q&(s.Y>y+dy+1),'wool',1.4)

def seed(s,cx,B,st):
    def base(x,hw,h,roofc='blue'):
        wallm(s,x-hw,B-h,hw*2,h,'plaster',61); q=wall(s,x-hw-3,B-8,hw*2+6,8,'stone',62); s.edge(q)
        for bx in (x-hw,x+hw-5): beam(s,bx,B-h+4,5,h-12,roofc,3.6,seed=bx)
    def screen(): glassbox(s,cx-26,B-41,52,26)
    def pole(y0,y1): q=s.rect(cx-2,y0,4,y1-y0); s.put(q,'wood',4); s.edge(q)
    if st==1:
        base(cx,36,46); pole(B-116,B-84); fluff(s,cx,B-60,44,22,77); horns(s,cx,B-56,36); face(s,cx,B-50); target(s,cx,B-112,9); screen()
        flowerbed(s,cx-42,B,9,2); flowerbed(s,cx+42,B,9,5); lamp(s,cx-58,B,20); fluff(s,cx+54,B-9,11,9,5); tuft(s,cx+62,cx+72,B,2)
    elif st==3:
        for sg,sd in ((-1,11),(1,12)):
            base(cx+sg*58,22,56,'violet'); rwin(s,cx+sg*58,B-24,7); fluff(s,cx+sg*58,B-64,28,20,sd); cone(s,cx+sg*58,B-76,16,26,'violet')
        base(cx,44,78); 
        for x in (cx-30,cx+30): rwin(s,x,B-58,7)
        pole(B-176,B-140); fluff(s,cx,B-102,58,32,77); horns(s,cx,B-94,48); face(s,cx,B-84); target(s,cx,B-166,13); screen()
        fluff(s,cx,B-134,28,20,78)
        bulbs(s,cx-52,B-52,cx+52,B-52,6,1); lamp(s,cx-92,B); lamp(s,cx+92,B); flowerbed(s,cx-44,B,11); flowerbed(s,cx+44,B,11,5)
    else:
        for sg,sd in ((-1,11),(1,12)):
            twr(s,cx+sg*72,B,32,116,'violet','plaster',nwin=3,rh=34); fluff(s,cx+sg*72,B-118,24,13,sd); cone(s,cx+sg*72,B-128,17,30,'violet')
        base(cx,48,100)
        for x in (cx-34,cx+34): bld.window(s,x-7,B-84,14,20,'gold',arch=True,sill=True); rwin(s,x,B-32,8)
        rail(s,cx-48,cx+47,B-56,'gold')
        fluff(s,cx,B-118,66,34,77); fluff(s,cx,B-148,44,27,78); horns(s,cx,B-112,54,'gold'); face(s,cx,B-104)
        fluff(s,cx,B-168,24,17,79); target(s,cx,B-192,16); screen()
        star(s,cx-48,B-184,8); star(s,cx+48,B-184,8)
        bulbs(s,cx-70,B-86,cx-48,B-96,4); bulbs(s,cx+48,B-96,cx+70,B-86,4)
        lamp(s,cx-98,B); lamp(s,cx+98,B); flowerbed(s,cx-48,B,13); flowerbed(s,cx+48,B,13,5)
        sparks(s,[(cx-28,B-206),(cx+30,B-210),(cx-94,B-182),(cx+96,B-178)])

def shell(s,cx,y,rx,ry,gold=False,head=0):
    d=(s.ell(cx-.5,y,rx,ry)&(s.Y<=y)); k=(s.X-cx+.5)/rx; v=(y-s.Y)/ry; t=np.interp(k,[-1,-.6,-.2,.5,1],[2.4,4,4.6,3,1.4])+v*.6
    s.put(d,'shell',t)
    fx,fy=rx/70,ry/46
    for x,yy,a,b in ((0,-22,17,14),(-30,-18,13,12),(30,-18,13,12),(-15,-39,11,8),(15,-39,11,8),(-52,-10,9,9),(52,-10,9,9)):
        pts=[(cx+x*fx+a*fx*math.cos(i*1.0472),y+yy*fy+b*fy*math.sin(i*1.0472)) for i in range(6)]; q=s.poly(pts)&d; s.put(dil(q)&~q&d,'shell',1); s.put(q,'shell',t+.9-(s.Y-y-yy*fy)/(b*fy)*.5)
    s.edge(d); q=s.rect(cx-rx-2,y-2,rx*2+4,6); s.put(q,'gold' if gold else 'cream',np.where(s.Y<y,5.6,4)-(s.X-cx+rx)/(rx*2)); s.edge(q)
def turtlehead(s,x,y,sg=-1,r=8):
    q=s.ell(x,y,r+.5,r-.5); s.put(q,'shell',5.2-(s.X-x)*.1-(s.Y-y)*.14); s.edge(q); ex=x+sg*4; s.flat(s.rect(ex-1,y-2,2,3),(44,34,48)); s.px(ex-1,y-2,(255,255,255)); s.flat(s.rect(x+sg*7-2,y+3,4,1),SH[1]); s.flat(s.rect(x+sg*2-1,y+2,2,1),R['pink'][4])
def plate(s,cx,B,st):
    def bath():
        q=s.rect(cx-40,B-38,80,32); s.put(q,'copper',np.interp((s.X-cx+40)/80,[0,.2,.6,1],[2.8,4.8,3.4,1.8])); s.edge(q); q=s.rect(cx-43,B-42,86,5); s.put(q,'copper',np.where(s.Y==B-42,6,3.8)); s.edge(q)
        for x in range(cx-37,cx+38,8): s.flat(s.rect(x,B-9,2,2),R['gold'][5])
        q=s.rect(cx-34,B-32,68,21); s.put(q,'violet',.6); s.edge(q)
    def dock(hw): q=s.rect(cx-hw,B-6,hw*2,6); s.put(q,'plank',np.where(s.Y==B-6,5.4,3.4)-((s.X-cx)%12==0)*1.4); s.edge(q)
    def house(hw,h,sd=91):
        m=wall(s,cx-hw,B-h,hw*2,h-6,'plank',sd); s.edge(m); s.shade(s.rect(cx-hw+6,B-h+6,hw*2-12,h-16),(.55,.52,.68))
    def posts(hw,h):
        for x in (cx-hw,cx+hw-7): q=s.rect(x,B-h,7,h-4); s.put(q,'wood',np.where(s.X<x+2,5,3.2)); s.edge(q)
    def drop(y,r):
        p=s.poly([(cx,y-r*1.6),(cx+r,y-r*.3),(cx+r*.85,y+r*.5),(cx,y+r),(cx-r*.85,y+r*.5),(cx-r,y-r*.3)]); s.put(p,'cu',4.6-(s.X-cx)*.2); s.edge(p); s.flat(s.rect(int(cx-r*.45),int(y-r*.4),2,4),R['cu'][6])
    if st==1:
        house(46,58); posts(50,56); bath(); dock(54); shell(s,cx,B-56,54,34); turtlehead(s,cx-58,B-66); drop(B-98,7)
        flowerbed(s,cx-60,B,8,2); flowerbed(s,cx+60,B,8,5); lamp(s,cx+72,B,20); tuft(s,cx-78,cx-70,B,2)
    elif st==3:
        cyl(s,cx+72,B-62,14,56,'teal',4,bands=(B-44,B-24)); dome(s,cx+79,B-62,10,10,'teal')
        house(58,70); posts(62,66); bath(); dock(72); awning(s,cx-48,B-58,96,'teal',5)
        shell(s,cx,B-68,76,48)
        wallm(s,cx-26,B-134,52,24,'plaster',5); rows(s,cx,B-122,2,24,6)
        shell(s,cx,B-132,40,30); turtlehead(s,cx-44,B-140,-1,6); turtlehead(s,cx-78,B-80); drop(B-174,9)
        lamp(s,cx-90,B); lamp(s,cx+96,B); flowerbed(s,cx-54,B,12); flowerbed(s,cx+54,B,12,5); bulbs(s,cx-70,B-62,cx-46,B-56,3); bulbs(s,cx+46,B-56,cx+70,B-62,3)
    else:
        for sg,sd in ((-1,7),(1,9)):
            x=cx+sg*86; wallm(s,x-18,B-70,36,64,'plank',sd); rwin(s,x,B-28,7); rwin(s,x,B-52,7); shell(s,x,B-70,28,24,True); ball(s,x,B-98,4,'gold')
        house(58,78); posts(62,74); bath(); dock(108); awning(s,cx-48,B-64,96,'red',5)
        shell(s,cx,B-76,80,52,True)
        wallm(s,cx-34,B-150,68,30,'plaster',5); rows(s,cx,B-136,3,22,6)
        shell(s,cx,B-148,52,36,True)
        wallm(s,cx-17,B-194,34,18,'plaster',6); rwin(s,cx,B-184,6); shell(s,cx,B-192,28,22,True)
        turtlehead(s,cx-84,B-90,-1,10); turtlehead(s,cx+84,B-90,1,10); drop(B-232,12); 
        for x in (cx-58,cx+58): flag(s,x,B-178,'red') if False else star(s,x,B-168,8)
        lamp(s,cx-116,B); lamp(s,cx+116,B); flowerbed(s,cx-54,B,13); flowerbed(s,cx+54,B,13,5); bulbs(s,cx-86,B-108,cx-50,B-132,5); bulbs(s,cx+50,B-132,cx+86,B-108,5)
        sparks(s,[(cx-34,B-236),(cx+38,B-226),(cx-106,B-136),(cx+108,B-140)])

def platen(s,ox,oy):
    """연마 정반과 팔. 지금 그림과 같은 자리"""
    cx,cy=ox+16,oy-28
    side=s.ell(cx,cy+13,62,20)|s.rect(cx-61,cy,123,13); s.put(side,'stone',np.interp((s.X-cx)/62,[-1,-.5,1],[2.4,4.4,1.2])-(np.floor((np.arcsin(np.clip((s.X-cx)/62,-1,1)))*7)%1<.1)*1); top=s.ell(cx,cy,62,20); s.edge(side|top); s.put(top,'steel',4.6-(s.X-cx)/62*1.4); q=s.ell(cx,cy,56,17); s.put(q,'cream',3.8-(s.X-cx)/62*.8); s.edge(q,(120,92,92)); s.put(top&~s.ell(cx,cy,60,19),'gold',4.8-(s.X-cx)/62*1.4)
    for i in range(9): a=.25+i*.33; x,y=int(cx+math.cos(a)*60),int(cy+11+math.sin(a)*19); s.flat(s.rect(x-1,y,3,2),R['gold'][5],glow=True)
    for r in (.8,.6,.4,.2): d=np.hypot((s.X-cx)/56,(s.Y-cy)/17); s.put(q&(np.abs(d-r)<.022),'cream',2)
    X,Y=ox-88,oy-132
    q=s.rect(X+150,Y+52,11,56); s.put(q,'steel',np.interp((s.X-X-150)/11,[0,.3,1],[4,6,2.4])); s.edge(q); q=s.rect(X+112,Y+48,54,9); s.put(q,'gold',np.where(s.Y<Y+50,5.6,3.6)-(s.X-X-112)/60); s.edge(q); q=s.rect(X+146,Y+106,19,8); s.put(q,'slate',np.where(s.Y==Y+106,5,3)); s.edge(q)
    cyl(s,X+2,Y+96,14,34,'teal',4,bands=(Y+104,Y+122)); pipe(s,[(X+8,Y+96),(X+8,Y+90),(X+46,Y+90),(X+46,Y+97)],2)
    q=s.rect(X+112,Y+50,54,2); s.put(q&((s.X//4)%2==0),'slate',2)
def cmp(s,cx,B,st):
    def house(x,hw,h,roofh,roofc,sd):
        wallm(s,x-hw,B-h,hw*2,h-20,'stone',61); gable(s,x,B-h-roofh,B-h+2,hw+9,roofc,seed=sd)
    if st==1:
        house(cx-36,26,70,34,'violet',62); rwin(s,cx-36,B-86,7); bld.window(s,cx-48,B-60,11,13,'gold',arch=True); bld.window(s,cx-31,B-60,11,13,'gold',arch=True)
        platen(s,cx,B); lamp(s,cx+90,B,20); flowerbed(s,cx-70,B,8,2); shrub(s,cx-72,B-2,20,48,'leaf','violet'); tuft(s,cx+78,cx+88,B,3)
    elif st==3:
        twr(s,cx-70,B,30,108,'violet','stone',nwin=3,rh=32)
        house(cx-26,40,100,52,'violet',62); rwin(s,cx-26,B-122,11)
        for x in (cx-58,cx-34,cx-10): bld.window(s,x,B-84,13,17,'gold',arch=True,sill=True)
        rail(s,cx-66,cx+14,B-56)
        platen(s,cx,B)
        line_(s,[(cx+54,B-84),(cx+54,B-124)],3,'wood',4)
        d=np.hypot(s.X-cx-54,s.Y-B+124); th=np.arctan2(s.Y-B+124,s.X-cx-54); q=d<=20; s.put(q,'cream',5.2); s.a[q&(((th*1.91+d*.06)%1)<.5),:3]=R['violet'][4]; s.edge(q); ball(s,cx+54,B-124,4,'gold')
        bulbs(s,cx-66,B-92,cx+14,B-92,6); lamp(s,cx+98,B); flowerbed(s,cx-70,B,10); shrub(s,cx-92,B-2,22,48,'leaf','violet')
    else:
        twr(s,cx-76,B,32,116,'violet','stone',nwin=3,rh=34); twr(s,cx+84,B,28,100,'violet','stone',nwin=2,rh=32)
        house(cx-24,46,112,58,'blue',62); trim(s,cx-72,B-116,96,h=4)
        q=s.ell(cx-24,B-134,14,14); s.put(q,'gold',5.4,glow=True); s.edge(q); rwin(s,cx-24,B-134,10)
        for x in (cx-62,cx-38,cx-12,cx+10): bld.window(s,x,B-98,13,19,'gold',arch=True,sill=True)
        rail(s,cx-72,cx+26,B-60,'gold')
        platen(s,cx,B)
        line_(s,[(cx+50,B-84),(cx+50,B-132)],4,'gold',4.4)
        poly_(s,[(cx+50,B-170),(cx+67,B-150),(cx+50,B-130),(cx+33,B-150)],'glass',5.2-(s.X-cx-32)/36*2.4); poly_(s,[(cx+50,B-170),(cx+57,B-150),(cx+50,B-130),(cx+43,B-150)],'quartz',5.4)
        s.px(cx+42,B-155,(255,255,255)); s.px(cx+43,B-156,(255,255,255))
        star(s,cx-24,B-180,6) if False else None
        bulbs(s,cx-72,B-108,cx+26,B-108,8); lamp(s,cx+112,B); flowerbed(s,cx-74,B,11); shrub(s,cx-100,B-2,24,48,'leaf','gold')
        sparks(s,[(cx+22,B-176),(cx+80,B-176),(cx+74,B-132),(cx-50,B-180),(cx+2,B-184)])

def teacup(s,x,y,w,c):
    q=s.ell(x,y-1,w*.75,4); s.put(q,'cream',5); s.edge(q)
    q=s.ell(x+w*.58,y-w*.42,w*.26,w*.24)&~s.ell(x+w*.58,y-w*.42,w*.13,w*.11); s.put(q,c,4); s.edge(q)
    q=(s.ell(x,y-w*.66,w*.55,w*.6)&(s.Y>=y-w*.66))|s.rect(int(x-w*.55),int(y-w*.74),int(w*1.1),int(w*.1)+1); s.put(q,c,4.8-(s.X-x)/w*2); s.edge(q)
    q=s.ell(x,y-w*.74,w*.55,w*.14); s.put(q,'cream',5.6); s.edge(q); s.put(s.ell(x,y-w*.74,w*.4,w*.08),'amber',3.6)
    for dx in (-w*.25,w*.22): q=s.ell(x+dx,y-w*.4,w*.09,w*.09); s.put(q,'cream',5.6)
def kettle(s,cx,B,sc,en,gold=False,yc=60):
    rx,ry=int(64*sc),int(44*sc); y=B-yc
    q=s.poly([(cx+44*sc,y+16*sc),(cx+62*sc,y),(cx+74*sc,y-32*sc),(cx+86*sc,y-32*sc),(cx+84*sc,y-18*sc),(cx+72*sc,y+18*sc),(cx+50*sc,y+32*sc)]); s.put(q,en,4.8-(s.X-cx-44*sc)*.05); s.edge(q); q=s.ell(cx+80*sc,y-33*sc,8*sc,3.4); s.put(q,en,5.6); s.edge(q); s.flat(s.ell(cx+80*sc,y-33*sc,5*sc,1.8),(52,40,66))
    d=np.hypot((s.X-cx+.5)/(50*sc),(s.Y-(y-38*sc))/(42*sc)); q=(d<=1)&(d>=.84)&(s.Y<=y-36*sc); s.put(q,'wood',4.6-(s.X-cx)/50*1.2); s.edge(q)
    b=(((s.X-cx+.5)/rx)**2+((s.Y-y)/ry)**2<=1)&(s.Y<=y+ry*.84); k=(s.X-cx+.5)/rx; v=(s.Y-y)/ry; t=np.interp(k,[-1,-.62,-.28,.4,1],[2.4,4.6,5.2,3.6,1.6])-v*.7; s.put(b,en,np.clip(t,.6,6)); s.edge(b)
    for x,yy,r_ in ((-46,-6,5),(-34,-26,4.4),(38,-24,4.6),(48,-2,4.6),(-8,-33,3.6),(16,-32,3.6),(-50,14,3.6),(42,18,3.8)): q=s.ell(cx+x*sc,y+yy*sc,r_*sc,r_*sc)&b; s.put(q,'cream',5.6-(s.X-cx-x*sc)*.12-(s.Y-y-yy*sc)*.14)
    q=b&(np.abs(s.Y-(y+29*sc))<2.4); s.put(q,'gold' if gold else 'cream',5.2-k)
    l=s.ell(cx-.5,y-40*sc,34*sc,8*sc); s.put(l,en,np.interp((s.X-cx)/(34*sc),[-1,-.4,1],[3.4,5.2,2])); s.edge(l); l=s.ell(cx-.5,y-43*sc,30*sc,9*sc)&(s.Y<=y-41*sc); s.put(l,'gold' if gold else en,np.interp((s.X-cx)/(30*sc),[-1,-.4,1],[4,5.6,2.6])); s.edge(l); q=s.ell(cx-.5,y-56*sc,5.4*sc,5*sc); s.put(q,'gold',5-(s.X-cx)*.3); s.edge(q)
def stove(s,cx,B,hw):
    q=wall(s,cx-hw,B-26,hw*2,26,'stone',71); s.edge(q)
    for x in (cx-30,cx,cx+30): q=s.ell(x-.5,B-6,10,13)&(s.Y<=B-3); s.put(q,'slate',.6); s.edge(q); f=s.poly([(x-8,B-4),(x-6,B-12),(x-3,B-8),(x,B-16),(x+4,B-8),(x+6,B-12),(x+8,B-4)]); s.put(f,'fire',5-(B-s.Y)*.22,glow=True)
def burn(s,cx,B,st):
    def screen(): glassbox(s,cx-27,B-80,54,26,'cream',4)
    if st==1:
        stove(s,cx,B,44); kettle(s,cx,B,.78,'red',False,54); screen(); teacup(s,cx-62,B,20,'blue'); flowerbed(s,cx+60,B,9,5); lamp(s,cx-84,B,20)
    elif st==3:
        for x,c,w in ((cx-86,'gold',40),(cx-90,'red',30)): pass
        teacup(s,cx-84,B,42,'gold'); teacup(s,cx-84,B-33,30,'pink'); teacup(s,cx-84,B-57,20,'teal')
        stove(s,cx,B,56); kettle(s,cx,B,1.04,'blue',False,62); screen(); awning(s,cx-32,B-94,64,'red',5)
        lamp(s,cx+92,B); flowerbed(s,cx-52,B,12); flowerbed(s,cx+52,B,12,5); bulbs(s,cx-70,B-70,cx-40,B-98,5); lamp(s,cx-112,B)
    else:
        for sg,cs in ((-1,('gold','pink','teal')),(1,('teal','gold','pink'))):
            x=cx+sg*90; teacup(s,x,B,40,cs[0]); teacup(s,x,B-31,34,cs[1]); teacup(s,x,B-58,28,cs[2]); teacup(s,x,B-81,20,'red'); 
        stove(s,cx,B,60); kettle(s,cx,B,1.06,'violet',True,62); screen(); awning(s,cx-32,B-95,64,'gold',5)
        kettle(s,cx,B,.42,'red',True,128); rwin(s,cx,B-128,7); star(s,cx,B-174,9)
        for sg in (-1,1): lamp(s,cx+sg*114,B); flowerbed(s,cx+sg*54,B,13,5+sg)
        bulbs(s,cx-86,B-112,cx-30,B-118,7); bulbs(s,cx+30,B-118,cx+86,B-112,7)
        sparks(s,[(cx-28,B-170),(cx+30,B-176),(cx-100,B-134),(cx+102,B-138)])

def croofr(s,cx,y0,y1,hw,c1='leaf',c2='cream',gold=False,drape=True):
    """회전목마 줄무늬 지붕"""
    v=np.clip((s.Y-y0)/(y1-y0),0,1); w_=5+(hw-5)*v**.92; sag=7*hw/74; low=y1+sag*np.sqrt(np.clip(1-((s.X-cx)/hw)**2,0,1)); c=(np.abs(s.X-cx+.5)<=w_)&(s.Y>=y0)&(s.Y<=low); u=(s.X-cx+.5)/np.maximum(w_,1); st_=np.floor((np.arcsin(np.clip(u,-1,1))/1.5708+1)*5.5).astype(int); base=np.interp(u,[-1,-.5,0,1],[3.4,5.2,4.8,2.4])
    s.put(c&(st_%2==0),c1,np.clip(base-.4,0,6)); s.put(c&(st_%2==1),c2,np.clip(base+.4,0,6)); s.edge(c)
    if drape:
        n=max(5,int(hw*2/13))|1
        for i in range(n):
            a=(i-n//2)/(n/2); x=cx+a*hw; y=y1+sag*math.sqrt(max(0,1-a*a))+1; q=s.ell(x-.5,y+2,6.4,6)&(s.Y>=y-1); s.put(q,c1 if i%2==0 else c2,4.6-a); s.edge(q); s.flat(s.rect(int(x)-1,int(y)+7,2,2),R['gold'][5])
    if gold: s.put(c&(np.abs(s.Y-low+2)<1.4),'gold',5)
def probehead(s,cx,B):
    q=s.rect(cx-14,B-86,28,10); s.put(q,'leaf',4-(s.X-cx+14)*.06); s.edge(q); q=s.rect(cx-17,B-89,34,5); s.put(q,'gold',np.where(s.Y==B-89,5.6,4)); s.edge(q)
    for i,x in enumerate(range(cx-12,cx+14,5)): q=s.line([(x,B-75),(int(cx+(x-cx)*.8),B-61)],1); s.put(q|np.roll(q,1,1),'gold',4.8 if i%2 else 3.8)
def poles(s,cx,B,xs,top,c='pink'):
    for x in xs: q=s.rect(x,B-top,5,top-20); s.put(q,'cream',np.where(s.X<x+2,5.6,4)); s.a[q&(((s.Y+s.X)//4)%3==0),:3]=R[c][4]; s.edge(q)
def probe(s,cx,B,st):
    def floor(): core(s,'probe',-92,-44,100,16); probehead(s,cx,B)
    if st==1:
        poles(s,cx,B,(cx-44,cx+39),92); floor()
        croofr(s,cx,B-128,B-92,56,'pink','cream'); ball(s,cx,B-132,4,'gold'); flag(s,cx,B-146,'teal')
        flowerbed(s,cx-78,B,7,2); lamp(s,cx-90,B,20)
    elif st==3:
        poles(s,cx,B,(cx-52,cx+47,cx-70,cx+65),106,'leaf'); floor(); poles(s,cx,B,(cx-70,cx+65),106,'leaf')
        croofr(s,cx,B-148,B-104,86,'leaf','cream')
        wallm(s,cx-30,B-178,60,30,'plaster',5); rows(s,cx,B-164,3,19,6)
        croofr(s,cx,B-208,B-176,48,'red','cream',True); ball(s,cx,B-212,5,'gold'); flag(s,cx,B-228,'pink')
        bulbs(s,cx-66,B-90,cx-20,B-90,7); bulbs(s,cx+20,B-90,cx+66,B-90,7,2); lamp(s,cx-96,B); lamp(s,cx+104,B)
    else:
        for sg in (-1,1):
            x=cx+sg*92; wallm(s,x-14,B-74,28,58,'plaster',5); rwin(s,x,B-58,7); rwin(s,x,B-34,7); croofr(s,x,B-108,B-76,24,'violet','cream',True,False); star(s,x,B-112,6)
        poles(s,cx,B,(cx-54,cx+49,cx-72,cx+67),112,'violet'); floor(); poles(s,cx,B,(cx-72,cx+67),112,'violet')
        croofr(s,cx,B-156,B-108,90,'violet','cream',True)
        wallm(s,cx-38,B-190,76,34,'plaster',5); rows(s,cx,B-174,4,18,6)
        croofr(s,cx,B-224,B-188,60,'red','cream',True)
        wallm(s,cx-17,B-240,34,18,'plaster',6); rwin(s,cx,B-231,6)
        croofr(s,cx,B-262,B-240,30,'gold','cream',True,False); star(s,cx,B-268,10)
        for sg in (-1,1): flag(s,cx+sg*52,B-240,'pink')
        bulbs(s,cx-68,B-94,cx-20,B-94,8); bulbs(s,cx+20,B-94,cx+68,B-94,8,2); bulbs(s,cx-92,B-112,cx-54,B-150,5); bulbs(s,cx+54,B-150,cx+92,B-112,5)
        lamp(s,cx+116,B); flowerbed(s,cx-92,B,12)
        sparks(s,[(cx-34,B-262),(cx+36,B-256),(cx-104,B-150),(cx+108,B-156),(cx-70,B-204),(cx+72,B-200)])

def trunk(s,cx,B,top,hw0):
    for y in range(B-top,B+1):
        k=(y-(B-top))/top; hw=hw0+3*math.sin(y/19)+max(0,(k-.72)/.28)**2*20
        for x in range(int(cx-hw),int(cx+hw)+1):
            u=(x-cx+hw)/(2*hw); t=4.8-u*3.4+(h2(x//2,y//7,9)-.5)*1.5-(1.6 if (x+int(3*math.sin(y/11)))%8==0 else 0); s.px(x,y,R['wood'][int(np.clip(round(t),0,6))])
def limb(s,pts): q=s.poly(pts); s.put(q,'wood',3.4-(s.Y-pts[0][1])*.03); s.edge(q)
def deck(s,x0,x1,y,braces=True,cx=None):
    q=s.rect(x0,y,x1-x0,7); s.put(q,'plank',np.where(s.Y==y,5.6,3.6)-((s.X-x0)%10==0)*1.4); s.edge(q)
    if braces:
        for sg in (-1,1): q=s.poly([(cx+sg*(x1-x0)*.4,y+7),(cx+sg*(x1-x0)*.34,y+7),(cx+sg*12,y+30),(cx+sg*12,y+36)]); s.put(q,'wood',2.8); s.edge(q)
    for x in list(range(x0+2,x0+22,8))+list(range(x1-20,x1-2,8)): q=s.rect(x,y-10,2,10); s.put(q,'plank',4.6); s.edge(q)
    for a in (x0+1,x1-20): q=s.rect(a,y-11,19,2); s.put(q,'plank',5.4); s.edge(q)
def ladder(s,x,y0,y1):
    for a in (x,x+12): s.flat(s.rect(a-1,y0,4,y1-y0),OUT); s.put(s.rect(a,y0,2,y1-y0),'sand',4)
    for y in range(y0+5,y1-3,7): q=s.rect(x+1,y,12,2); s.put(q,'plank',5); s.edge(q)
def loupe(s,cx,y):
    q=s.line([(cx+6,y+7),(cx+13,y+14)],3); s.flat(s.line([(cx+6,y+7),(cx+13,y+14)],5),OUT); s.put(q,'wood',4); d=np.hypot(s.X-cx+.5,s.Y-y); q=d<=10; s.put(q,'gold',5-(s.X-cx)*.14); s.edge(q); s.put(d<=7.4,'glass',4.6)
    for i in range(3):
        for j in range(3): s.flat(s.rect(cx-5+i*4,y-4+j*4,3,3),(224,86,70) if (i,j)==(1,1) else (70,104,122))
def hut(s,x,y,roofc,sd,w=24,plat=True):
    if plat: q=s.rect(x-w//2-3,y,w+6,4); s.put(q,'plank',5); s.edge(q)
    m=wall(s,x-w//2,y-22,w,22,'plank',sd); s.edge(m); window(s,x-4,y-16,9,9,'gold',sill=False); gable(s,x,y-42,y-22,w//2+6,roofc,th=6,seed=sd)
def repair(s,cx,B,st):
    def house(c): 
        wallm(s,cx-36,B-112,72,46,'plank',82); glassbox(s,cx-27,B-103,54,26,'wood',3); gable(s,cx,B-154,B-110,48,c,th=9,face='plank',seed=83); loupe(s,cx,B-127)
    def lowers():
        q=s.ell(cx+4,B-22,6,8); s.put(q,'wood',.6); s.edge(q)
    if st==1:
        puffs(s,cx-34,B-138,30,24,'leaf',201,pr=7); puffs(s,cx+36,B-132,28,24,'leaf',202,pr=7); puffs(s,cx,B-156,40,26,'leaf',203,pr=8)
        m=s.a[...,3]>0; s.edge(m,R['leaf'][0])
        trunk(s,cx,B,100,14); lowers(); deck(s,cx-46,cx+46,B-66,True,cx); house('red'); ladder(s,cx-44,B-59,B-3)
        for x,y in ((cx-42,B-146),(cx+40,B-150),(cx-20,B-170),(cx+22,B-166)): q=s.ell(x,y,3,3); s.put(q,'red',4.6-(s.X-x)*.3); s.edge(q)
        flowerbed(s,cx+32,B,11,5); lamp(s,cx+56,B,20); shrub(s,cx-24,B,20,51,'leaf','pink')
    elif st==3:
        puffs(s,cx-54,B-146,46,36,'leaf',201,pr=8); puffs(s,cx+56,B-142,46,36,'leaf',202,pr=8); puffs(s,cx,B-178,64,40,'leaf',203,pr=8.5)
        m=s.a[...,3]>0; s.edge(m,R['leaf'][0])
        trunk(s,cx,B,120,19); lowers()
        limb(s,[(cx-14,B-82),(cx-58,B-108),(cx-54,B-115),(cx-8,B-100)]); limb(s,[(cx+14,B-82),(cx+60,B-112),(cx+55,B-118),(cx+8,B-100)])
        deck(s,cx-62,cx+62,B-66,True,cx); house('red'); ladder(s,cx-54,B-59,B-3)
        hut(s,cx-76,B-102,'blue',84); hut(s,cx+76,B-106,'teal',85); hut(s,cx,B-164,'gold',86,30)
        for x,y in ((cx-50,B-160),(cx+46,B-176),(cx-80,B-136),(cx+86,B-142)): q=s.ell(x,y,3.4,3.4); s.put(q,'red',4.6-(s.X-x)*.3); s.edge(q)
        bulbs(s,cx-62,B-112,cx+62,B-112,-8,2); lamp(s,cx+88,B); flowerbed(s,cx+36,B,13,5); shrub(s,cx-30,B,22,51,'leaf','pink'); lamp(s,cx-84,B)
    else:
        puffs(s,cx-62,B-158,50,42,'ginkgo',201,pr=8.5); puffs(s,cx+64,B-154,50,42,'ginkgo',202,pr=8.5); puffs(s,cx,B-182,74,42,'ginkgo',203,pr=9)
        m=s.a[...,3]>0; s.edge(m,R['ginkgo'][0])
        trunk(s,cx,B,140,23); lowers()
        limb(s,[(cx-16,B-90),(cx-66,B-120),(cx-62,B-127),(cx-8,B-108)]); limb(s,[(cx+16,B-90),(cx+68,B-124),(cx+63,B-130),(cx+8,B-108)])
        deck(s,cx-72,cx+72,B-66,True,cx); house('blue'); trim(s,cx-37,B-68,74,h=4); ladder(s,cx-62,B-59,B-3); ladder(s,cx+48,B-59,B-3)
        hut(s,cx-88,B-112,'red',84,28); hut(s,cx+88,B-116,'violet',85,28); hut(s,cx-46,B-166,'teal',86,26); hut(s,cx+46,B-168,'red',87,26)
        hut(s,cx,B-174,'blue',88,32); star(s,cx,B-222,9)
        for dx,dy in ((-100,-108),(-58,-108),(60,-112),(100,-112),(-22,-164),(22,-166)): lantern(s,cx+dx,B+dy,6,'red' if abs(dx)>50 else 'amber')
        bulbs(s,cx-72,B-66,cx+72,B-66,-10,2); bulbs(s,cx-74,B-150,cx-12,B-188,6); bulbs(s,cx+12,B-188,cx+74,B-150,6)
        lamp(s,cx+100,B); lamp(s,cx-100,B); flowerbed(s,cx+34,B,12,5); flowerbed(s,cx-34,B,12)
        sparks(s,[(cx-36,B-222),(cx+40,B-226),(cx-112,B-178),(cx+114,B-182),(cx-76,B-212),(cx+80,B-214)])

def cheese(s,x0,x1,y,hf,hb,seed=3):
    """앞이 낮고 뒤가 높은 치즈 조각. y는 바닥, hf 왼쪽 높이, hb 오른쪽 높이"""
    w=x1-x0; d=int(w*.16)
    side=s.poly([(x0,y-hf),(x1-d,y-hb),(x1,y-hb+14),(x1,y-2),(x0,y-2)]); s.put(side,'cheese',4.0-(s.X-x0)/w*1.2-(s.Y-y+hb)/hb*.5+(noise(s.w,s.h,7,seed)-.5)*.6); s.edge(side)
    top=s.poly([(x0,y-hf),(x1-d,y-hb),(x1,y-hb+14),(x0+d,y-hf+12)]); s.put(top,'cheese',5.6-(s.X-x0)/w*.8); s.edge(top)
    g=random.Random(seed)
    for i in range(int(w/28)):
        x=x0+d+8+i*24+g.randrange(6); k=(x-x0)/max(1,w-d); yy=y-hf-(hb-hf)*k+6; rx=g.randrange(4,8); q=s.ell(x,yy,rx,rx*.45)&top; s.put(q,'cheese',2.6+(s.Y-yy)*.3)
    for dx,dy,rr in ((w-9,-hb*.68,6),(8,-hf*.25,5),(w-8,-12,4),(w-15,-hb*.42,3.4),(20,-5,2.6),(w*.6,-hb*.66,3.6),(10,-hf*.66,3)):
        x,yy=x0+dx,y+dy; q=s.ell(x,yy,rr,rr)&side; s.put(q,'cheese',1.4+(s.Y-yy+rr)*.16+(s.X-x)*.08); s.put(q&(s.Y>yy+rr-1.6),'cheese',4.8)
def blade(s,x,y,r,hub='red'):
    d=np.hypot(s.X-x+.5,s.Y-y); th=np.arctan2(s.Y-y,s.X-x+.5); q=d<=r+((th*3.82)%1)*2.4; s.put(q,'steel',5.2-(s.X-x)*.06-(s.Y-y)*.06); s.edge(q); s.put((d<=r*.7)&(d>r*.58),'gold',5); q=d<=r*.26; s.put(q,hub,4.6); s.edge(q)
def mouse(s,x,y):
    for sg in (-1,1): q=s.ell(x+sg*5,y-12,4,4); s.put(q,'stone',5); s.edge(q); s.put(s.ell(x+sg*5,y-12,2,2),'pink',4)
    q=s.ell(x,y-5,6.5,6); s.put(q,'stone',5.4-(s.X-x)*.16); s.edge(q)
    for dx in (-3,2): s.flat(s.rect(x+dx,y-7,2,2),(44,34,48))
    s.flat(s.rect(x-1,y-3,2,2),R['pink'][4])
def saw(s,cx,B,st):
    def screen(): glassbox(s,cx-26,B-41,52,26)
    def post(x,y0,y1): q=s.rect(x,y0,3,y1-y0); s.put(q,'wood',4.4); s.edge(q)
    if st==1:
        post(cx-24,B-92,B-55); cheese(s,cx-42,cx+46,B,50,70,3); screen(); blade(s,cx-22,B-94,10); mouse(s,cx+26,B-64)
        flowerbed(s,cx-54,B,8,2); lamp(s,cx+58,B,20); shrub(s,cx-46,B,16,71,'leaf','red'); cheese(s,cx+50,cx+70,B,8,16,5)
    elif st==3:
        post(cx-50,B-170,B-64)
        cheese(s,cx-66,cx+70,B,64,104,3)
        cheese(s,cx-34,cx+46,B-86,40,58,8); rows(s,cx+4,B-106,3,22,6,'wood')
        screen(); rwin(s,cx-46,B-30,8); rdoor(s,cx+38,B-28,15,26,'red')
        blade(s,cx-49,B-166,18); mouse(s,cx+36,B-140); flag(s,cx-4,B-148,'red') if False else None
        bulbs(s,cx-62,B-52,cx+62,B-52,8,1); lamp(s,cx-86,B); lamp(s,cx+86,B); flowerbed(s,cx-48,B,12); shrub(s,cx+46,B,22,72,'leaf','cream'); cheese(s,cx-102,cx-76,B,12,22,5)
    else:
        for sg,h in ((-1,112),(1,124)):
            x=cx+sg*78; cyl(s,x-18,B-h,36,h,'cheese',4,bands=(B-h//2,))
            for dy,dx,rr in ((h*.75,-6,5),(h*.35,7,4),(h*.18,-8,3)): q=s.ell(x+dx,B-dy,rr,rr); s.put(q,'cheese',1.8+(s.Y-B+dy)*.2)
            rwin(s,x,B-h+18,7); cone(s,x,B-h,24,34,'red')
        post(cx-2,B-216,B-160)
        cheese(s,cx-64,cx+66,B,78,112,3)
        cheese(s,cx-44,cx+50,B-94,44,66,8); rows(s,cx+3,B-116,3,24,7)
        cheese(s,cx-24,cx+32,B-148,28,42,11); rwin(s,cx+6,B-165,7)
        screen(); rwin(s,cx-46,B-34,9); rdoor(s,cx+38,B-32,16,30,'red'); trim(s,cx-66,B-52,132,h=4)
        blade(s,cx-1,B-214,24,'violet'); star(s,cx-1,B-250,9)
        mouse(s,cx-34,B-134); mouse(s,cx+40,B-160)
        bulbs(s,cx-62,B-60,cx+62,B-60,9,1); bulbs(s,cx-78,B-146,cx-26,B-200,8); bulbs(s,cx+26,B-200,cx+78,B-158,8)
        for sg in (-1,1): lamp(s,cx+sg*106,B); flowerbed(s,cx+sg*48,B,13,5+sg)
        sparks(s,[(cx-38,B-238),(cx+36,B-232),(cx-100,B-180),(cx+102,B-190)])

def yarn(s,x,y,r,c):
    q=s.ell(x,y,r,r*.94); a=(s.X-x)/r; b=(s.Y-y)/r; w=np.where(a+b*.6<-.15,np.sin((a*1.0-b*1.4)*r*.62),np.where(a-b>.25,np.sin((a+b*1.2)*r*.62),np.sin((b*1.6+a*a*.6)*r*.6))); s.put(q,c,np.clip(4.2-a*1.1-b*1.2+w*.8,.8,6)); s.edge(q)
def needle(s,a,b,cut):
    q=s.line([a,b],3); s.put(q&(s.Y<cut),'gold',4.8); s.edge(q&(s.Y<cut)); q=s.ell(a[0],a[1],3.6,3.6); s.put(q,'gold',5.6-(s.X-a[0])*.3); s.edge(q)
def basket(s,cx,B,hw,h,ramp='plank'):
    m=s.poly([(cx-hw,B-h),(cx+hw,B-h),(cx+hw-6,B-2),(cx-hw+6,B-2)]); j=(s.Y-B+h)//5; i=(s.X-cx+160)//8; t=4.4-(s.X-cx+hw)/(hw*2)*1.6+np.where((i+j)%2==0,.7,-.7); t=np.where((s.Y-B+h)%5==4,t-1.3,t); s.put(m,ramp,np.clip(t,.6,6)); s.edge(m)
def brim(s,cx,y,hw,ramp='plank'):
    q=s.rect(cx-hw,y,hw*2,7); s.put(q,ramp,np.where((s.X+s.Y)%6<3,5.4,3.6)); s.edge(q)
def strand(s,pts,c='pink'): s.flat(s.line(pts,4),OUT); s.put(s.line(pts,2),c,4.6)
def bond(s,cx,B,st):
    def screen(): glassbox(s,cx-26,B-41,52,26)
    if st==1:
        needle(s,(cx-30,B-112),(cx+6,B-72),B-86); needle(s,(cx+32,B-108),(cx-2,B-74),B-86)
        basket(s,cx,B,40,52); yarn(s,cx,B-70,26,'red'); brim(s,cx,B-56,44); screen()
        strand(s,[(cx+40,B-52),(cx+50,B-34),(cx+46,B-18),(cx+56,B-8),(cx+66,B-6)],'red'); yarn(s,cx+66,B-9,7,'red')
        rwin(s,cx-33,B-24,4); flowerbed(s,cx-52,B,8,2); lamp(s,cx-64,B,20); shrub(s,cx+24,B,14,74,'leaf','cream')
    elif st==3:
        for sg,c,hc in ((-1,'teal','red'),(1,'violet','gold')):
            x=cx+sg*76; basket(s,x,B,20,46); rwin(s,x,B-22,6); brim(s,x,B-50,24); yarn(s,x,B-68,21,c); cone(s,x,B-86,13,30,hc)
        needle(s,(cx-48,B-178),(cx+8,B-104),B-130); needle(s,(cx+52,B-174),(cx-2,B-106),B-130)
        basket(s,cx,B,52,66); yarn(s,cx+30,B-82,26,'teal'); yarn(s,cx-28,B-84,29,'red'); yarn(s,cx+4,B-102,28,'pink'); yarn(s,cx-4,B-134,20,'gold')
        brim(s,cx,B-70,56); screen(); rwin(s,cx-38,B-32,7); rwin(s,cx+38,B-32,7)
        bulbs(s,cx-54,B-62,cx+54,B-62,5,2); lamp(s,cx-108,B); lamp(s,cx+108,B); flowerbed(s,cx-46,B,12); flowerbed(s,cx+46,B,12,5)
    else:
        for sg,c,d,hc in ((-1,'teal','gold','red'),(1,'violet','pink','blue')):
            x=cx+sg*84; basket(s,x,B,22,62); rwin(s,x,B-24,7); rwin(s,x,B-46,7); brim(s,x,B-66,26); yarn(s,x,B-86,23,c); yarn(s,x,B-116,17,d); cone(s,x,B-130,14,34,hc)
        needle(s,(cx-60,B-222),(cx+10,B-128),B-160); needle(s,(cx+62,B-218),(cx-2,B-130),B-160)
        basket(s,cx,B,58,82); 
        yarn(s,cx+34,B-100,29,'teal'); yarn(s,cx-32,B-102,31,'red'); yarn(s,cx+2,B-122,32,'pink')
        yarn(s,cx-18,B-152,22,'violet'); yarn(s,cx+20,B-154,22,'gold'); yarn(s,cx,B-180,19,'red')
        star(s,cx,B-208,11)
        brim(s,cx,B-86,62,'gold'); screen()
        for x in (cx-42,cx+42): rwin(s,x,B-32,8); rwin(s,x,B-62,7)
        rows(s,cx,B-62,3,19,7)
        for x0,x1,c in ((cx-84,cx-30,'pink'),(cx+30,cx+84,'teal')): strand(s,[(x0,B-132),((x0+x1)//2,B-102),(x1,B-124)],c)
        bulbs(s,cx-60,B-77,cx+60,B-77,5,2)
        for sg in (-1,1): lamp(s,cx+sg*114,B); flowerbed(s,cx+sg*48,B,13,5+sg)
        sparks(s,[(cx-34,B-210),(cx+36,B-214),(cx-104,B-170),(cx+106,B-178)])

def waffle(s,cx,B,hw,h,seed=93):
    m=wall(s,cx-hw,B-h,hw*2,h-2,'plaster',seed); u=(s.X-cx+hw); v=(s.Y-B+h); s.put(m,'plank',4.6-u/(hw*2)*1.2+np.where((u%12==0)|(v%12==0),-1.8,0)+np.where((u%12==1)|(v%12==1),.8,0)); s.edge(m)
def chocroof(s,cx,eave,top,hw,topw,ramp='choco'):
    r_=s.poly([(cx-hw,eave),(cx-topw,top),(cx+topw,top),(cx+hw,eave)]); k=(s.X-cx)/hw; t=4.0-k*1.5-(s.Y-top)/(eave-top)*.6; gx=(s.X-cx+160)%15; gy=(s.Y-top)%13; t=np.where((gx<1.5)|(gy<1.5),t-1.6,np.where((gx<3)|(gy<3),t+1,t)); s.put(r_,ramp,np.clip(t,.6,6)); s.edge(r_)
    L=5+5*(np.sin(s.X/6.4+1)*.5+.5)+2*np.sin(s.X/3.1); q=(np.abs(s.X-cx)<=hw-1)&(s.Y>=eave-2)&(s.Y<=eave-2+L); s.put(q,ramp,np.interp(k,[-1,-.4,1],[3.2,4.4,2])); s.edge(q); s.put(q&(s.Y<eave+1),ramp,5)
def cream(s,cx,y,pts):
    for x,r_ in pts: q=s.ell(cx+x,y,r_,r_*.8); s.put(q,'cream',5.4-(s.X-cx-x)/r_-(s.Y-y)/r_); s.edge(q,(150,130,150))
def cherry(s,x,y,r=5):
    q=s.ell(x,y,r,r); s.put(q,'red',4.8-(s.X-x)*.3-(s.Y-y)*.3); s.edge(q); s.flat(s.line([(x+1,y-r+1),(x+5,y-r-5)],1),R['leaf'][3]); s.px(int(x)-2,int(y)-2,(255,230,220))
def scoop(s,x,y,r,c):
    q=s.ell(x,y,r,r*.9)&(s.Y<=y+r*.3); q|=s.ell(x-r*.6,y+r*.3,r*.34,r*.3)|s.ell(x,y+r*.36,r*.36,r*.32)|s.ell(x+r*.6,y+r*.3,r*.34,r*.3); s.put(q,c,4.8-(s.X-x)/r*1.4-(s.Y-y)/r); s.edge(q)
def lollipop(s,x,B,h,c):
    q=s.rect(x,B-h,2,h-2); s.put(q,'cream',5); s.edge(q); d=np.hypot(s.X-x-.5,s.Y-B+h+8); q=d<=9; s.put(q,'cream',5.4); s.a[q&(np.sin(np.arctan2(s.Y-B+h+8,s.X-x-.5)*2+d*.7)>0),:3]=R[c][3]; s.edge(q)
def gumdrops(s,cx,B,x0,x1):
    for i,x in enumerate(range(cx+x0,cx+x1,11)): q=s.ell(x,B-4,3.6,3.4); s.put(q,['red','gold','teal','violet','pink'][i%5],5-(s.X-x)*.3-(s.Y-B+4)*.3); s.edge(q)
def mold(s,cx,B,st):
    def screen(): glassbox(s,cx-26,B-41,52,26)
    if st==1:
        waffle(s,cx,B,40,50); chocroof(s,cx,B-48,B-78,50,28); cream(s,cx,B-79,((-16,7),(0,10),(16,7))); cherry(s,cx,B-90)
        screen(); gumdrops(s,cx,B,-34,38); lollipop(s,cx+52,B,26,'pink'); lollipop(s,cx-54,B,20,'teal')
    elif st==3:
        for sg,c in ((-1,'pink'),(1,'teal')):
            x=cx+sg*76; waffle(s,x,B,20,62,7); rwin(s,x,B-24,6,'wood'); rwin(s,x,B-46,6,'wood'); trim(s,x-23,B-66,46,'cream',5); scoop(s,x,B-84,23,c); scoop(s,x,B-108,16,'cream'); cherry(s,x,B-124,4)
        waffle(s,cx,B,52,74); chocroof(s,cx,B-70,B-118,66,36)
        for x in (cx-22,cx+22): rwin(s,x,B-92,9,'wood')
        cream(s,cx,B-119,((-24,9),(-8,11),(10,11),(26,9))); cherry(s,cx,B-134,7)
        screen(); rwin(s,cx-39,B-32,7,'wood'); rwin(s,cx+39,B-32,7,'wood')
        gumdrops(s,cx,B,-48,52); lollipop(s,cx-106,B,32,'pink'); lollipop(s,cx+104,B,28,'violet'); bulbs(s,cx-56,B-56,cx+56,B-56,4,3)
    else:
        for sg,c,c2 in ((-1,'pink','teal'),(1,'violet','gold')):
            x=cx+sg*84; waffle(s,x,B,22,78,7); 
            for k in (22,44,64): rwin(s,x,B-k,6,'wood')
            trim(s,x-25,B-82,50,'gold',5); scoop(s,x,B-100,25,c); scoop(s,x,B-124,19,'cream'); scoop(s,x,B-143,13,c2); cherry(s,x,B-156,4)
        waffle(s,cx,B,58,82); chocroof(s,cx,B-78,B-112,74,46)
        for x in (cx-26,cx,cx+26): rwin(s,x,B-94,8,'wood')
        cream(s,cx,B-113,((-36,9),(-20,10),(20,10),(36,9)))
        waffle(s,cx,B-112,24,22,9) if False else None
        scoop(s,cx,B-124,24,'choco'); scoop(s,cx,B-141,17,'pink'); cherry(s,cx,B-155,6)
        screen(); trim(s,cx-58,B-52,116,'cream',5); rwin(s,cx-42,B-30,8,'wood'); rwin(s,cx+42,B-30,8,'wood')
        for dx in (-54,54): cherry(s,cx+dx,B-62,4)
        gumdrops(s,cx,B,-58,60); lollipop(s,cx-116,B,36,'pink'); lollipop(s,cx+114,B,34,'violet'); bulbs(s,cx-60,B-66,cx+60,B-66,4,3); bulbs(s,cx-60,B-100,cx-38,B-132,3); bulbs(s,cx+38,B-132,cx+60,B-100,3)
        sparks(s,[(cx-42,B-150),(cx+44,B-154),(cx-114,B-112),(cx+116,B-118)])

def gift(s,cx,y,hw,h,c,rib,stripe=True,lid=True):
    """선물 상자. y는 바닥"""
    m=s.rect(cx-hw,y-h,hw*2,h); u=(s.X-cx+hw)/(hw*2); s.put(m,c,np.interp(u,[0,.2,.55,1],[4.4,5.2,4.4,3]))
    if stripe: s.put(m&(((s.X-cx+hw)//12)%2==0),c,np.interp(u,[0,.2,.55,1],[5.2,6,5.2,4]))
    s.edge(m); q=s.rect(cx-int(hw*.17),y-h,int(hw*.34),h); s.put(q,rib,4.8-(s.X-cx+hw*.17)*.1); s.edge(q)
    if lid:
        q=s.rect(cx-hw-6,y-h-13,hw*2+12,14); s.put(q,c,np.where(s.Y<y-h-10,6,4.8)-(s.X-cx+hw)/(hw*2)*1.4); s.edge(q); q=s.rect(cx-int(hw*.19),y-h-13,int(hw*.38),14); s.put(q,rib,np.where(s.Y<y-h-10,6,4.8)); s.edge(q)
def bow(s,cx,y,k,c):
    for sg in (-1,1):
        q=s.poly([(cx,y),(cx+sg*30*k,y-24*k),(cx+sg*36*k,y-10*k),(cx+sg*28*k,y+2*k)])|s.ell(cx+sg*24*k,y-10*k,13*k,10*k); s.put(q,c,5.2-(s.X-cx)*.02*sg-(s.Y-y+20*k)*.08); s.edge(q); q=s.ell(cx+sg*22*k,y-9*k,6*k,4.4*k); s.put(q,c,2); s.edge(q)
        q=s.poly([(cx+sg*4*k,y+2*k),(cx+sg*20*k,y+2*k),(cx+sg*30*k,y+14*k),(cx+sg*18*k,y+14*k)]); s.put(q,c,4.2); s.edge(q)
    q=s.ell(cx-.5,y-4*k,8*k,7.4*k); s.put(q,c,5.8-(s.X-cx)*.14-(s.Y-y+4*k)*.12); s.edge(q)
def smallgift(s,x,y,w,h,c,rib): q=s.rect(x,y-h,w,h); s.put(q,c,4.8-(s.X-x)*.08); s.edge(q); s.put(s.rect(x+w//2-1,y-h,3,h),rib,5); bow(s,x+w//2,y-h-1,.22,rib)
def final(s,cx,B,st):
    def screen(): glassbox(s,cx-26,B-41,52,26,'cream')
    if st==1:
        gift(s,cx,B-2,40,52,'red','cream'); bow(s,cx,B-70,.8,'cream'); screen()
        smallgift(s,cx+48,B,16,15,'teal','gold'); smallgift(s,cx-62,B,16,13,'violet','cream'); flowerbed(s,cx-42,B,6,2); lamp(s,cx+74,B,20)
    elif st==3:
        for sg,c,r_ in ((-1,'pink','cream'),(1,'teal','gold')):
            x=cx+sg*74; gift(s,x,B-2,20,40,c,r_); rwin(s,x,B-20,6,'cream'); gift(s,x,B-55,14,24,r_ if r_!='cream' else 'violet',c,False); bow(s,x,B-94,.42,'red')
        gift(s,cx,B-2,54,70,'blue','gold'); gift(s,cx,B-85,34,36,'red','cream'); rows(s,cx,B-101,2,44,7,'cream'); bow(s,cx,B-136,.95,'gold')
        screen(); rdoor(s,cx+35,B-28,14,26,'red'); rwin(s,cx-41,B-26,7,'cream')
        bulbs(s,cx-52,B-58,cx+52,B-58,6,2); smallgift(s,cx-114,B,18,17,'gold','red'); lamp(s,cx+108,B); flowerbed(s,cx-46,B,11); flowerbed(s,cx+46,B,11,5)
    else:
        for sg,c,r_ in ((-1,'pink','cream'),(1,'teal','gold')):
            x=cx+sg*82; gift(s,x,B-2,23,48,c,r_); rwin(s,x,B-20,7,'cream'); gift(s,x,B-63,18,34,'violet' if sg<0 else 'red',r_); rwin(s,x,B-80,6,'cream'); gift(s,x,B-110,12,20,r_ if sg>0 else 'blue','red',False); bow(s,x,B-145,.46,'gold')
        gift(s,cx,B-2,58,74,'blue','gold'); gift(s,cx,B-89,42,38,'red','gold'); gift(s,cx,B-140,26,26,'violet','cream')
        for x in (cx-28,cx+28): rwin(s,x,B-108,8,'cream')
        rwin(s,cx,B-153,6,'cream'); bow(s,cx,B-180,.62,'gold') if False else bow(s,cx,B-179,.6,'red')
        screen(); rdoor(s,cx+36,B-30,15,28,'red'); rwin(s,cx-43,B-28,8,'cream'); rows(s,cx,B-58,3,30,7,'cream'); trim(s,cx-66,B-76,132,h=3) if False else None
        bulbs(s,cx-58,B-75,cx+58,B-75,7,2); bulbs(s,cx-42,B-128,cx+42,B-128,6,1)
        star(s,cx-52,B-170,8); star(s,cx+52,B-170,8)
        for sg in (-1,1): lamp(s,cx+sg*114,B); flowerbed(s,cx+sg*48,B,13,5+sg)
        smallgift(s,cx-132,B,16,15,'gold','red'); smallgift(s,cx+118,B,16,15,'red','cream')
        sparks(s,[(cx-28,B-190),(cx+30,B-192),(cx-108,B-168),(cx+110,B-172)])

ALL=dict(seed=seed,plate=plate,cmp=cmp,burn=burn,probe=probe,repair=repair,saw=saw,bond=bond,mold=mold,final=final)
