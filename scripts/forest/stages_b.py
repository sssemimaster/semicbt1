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

def etch(s,cx,B,st):
    hill,port,coil,mshr,cabin=draft.hill,draft.port,draft.coil,draft.mshr,draft.cabin
    if st==1:
        hill(s,cx,B,54,68); port(s,cx,B,34,True,'copper')
        q=bld.wall(s,cx+18,B-80,11,22,'stone',9); s.edge(q); coil(s,cx-8,B-66,1)
        for x,h,c in ((cx-46,13,'red'),(cx-38,8,'amber'),(cx+46,11,'red')): mshr(s,x,B,h,c)
        shrub(s,cx-60,B,14,61,'leaf','pink'); shrub(s,cx+28,B,18,62,'leaf','gold'); lamp(s,cx+60,B,20)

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

def imp(s,cx,B,st):
    def machine(): core(s,'imp',-108,-60,112,5)
    def hut(x,hw,y0,y1,roofc,seed): croof(x,hw,y0,y1,roofc,seed)
    def croof(x,hw,top,eave,roofc,seed):
        bld2.croof(s,cx+x,B-top,B-eave,int(hw*.5),hw,roofc,up=1,pw=1.0,seed=seed,snow=2)
    if st==1:
        machine()
        croof(-72,32,88,56,'red',33); croof(76,36,88,56,'blue',36); rwin(s,cx-72,B-68,6); rwin(s,cx+76,B-68,6)
        lamp(s,cx-112,B,20); tuft(s,cx+108,cx+118,B,2)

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

ALL=dict(coat=coat,dev=dev,etch=etch,ash=ash,imp=imp,anneal=anneal,depo=depo)
