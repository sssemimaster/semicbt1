"""숲 생활 그림: 물고기 24종, 채집물 18종 (24×24). art_life.py 가 life.png 에 함께 담음"""
import math
import numpy as np
from kit import *

INK=(44,30,46)
def c3(c): return tuple(int(max(0,min(255,v))) for v in c)
def mix(a,b,t): return c3([a[i]+(b[i]-a[i])*t for i in range(3)])

def fish(back,side,belly,rx=8.5,ry=4.2,stripe=None,spots=None,fin=None,whisk=False,mouth=False,bars=None,glow=None):
    s=S(24,24); cx,cy=11,12
    fin=fin or mix(back,side,.5)
    tail=s.poly([(cx+rx-2,cy),(cx+rx+4,cy-ry-.5),(cx+rx+2.5,cy),(cx+rx+4,cy+ry+.5)]); s.flat(tail,fin)
    dors=s.poly([(cx-3,cy-ry+1),(cx+1,cy-ry-3),(cx+4,cy-ry+1)]); s.flat(dors,fin)
    vent=s.poly([(cx-1,cy+ry-1),(cx+2,cy+ry+2.5),(cx+4,cy+ry-1)]); s.flat(vent,fin)
    body=s.ell(cx,cy,rx,ry); s.flat(body,side)
    s.flat(body&(s.Y<cy-ry*.25),back); s.flat(body&(s.Y>cy+ry*.3),belly)
    s.flat(body&(s.Y==int(cy-ry*.5))&(s.X<cx+rx-3)&(s.X>cx-rx+3),mix(back,(255,255,255),.45))
    if stripe: s.flat(body&(np.abs(s.Y-cy)<1)&(s.X>cx-rx+4),stripe)
    if bars:
        for k in (-2,2,6): s.flat(body&(np.abs(s.X-cx-k)<1)&(s.Y<cy+2),bars)
    if spots:
        for i,(dx,dy) in enumerate(((-2,-2),(1,-1),(4,-2),(3,1),(6,0),(0,2))):
            if body[cy+dy,cx+dx]: s.px(cx+dx,cy+dy,spots)
    g=s.ell(cx-rx+4.2,cy,3.2,ry)&body&~s.ell(cx-rx+3,cy,3,ry); s.flat(g,mix(side,INK,.25))
    ex=int(cx-rx+2.6); s.flat(s.rect(ex,cy-2,3,3),(255,255,255)); s.flat(s.rect(ex,cy-1,2,2),INK)
    s.outline(INK)
    if whisk:
        for pts in ([(ex-2,cy+1),(ex-4,cy+4),(ex-3,cy+7)],[(ex+1,cy+2),(ex+1,cy+6)]): s.flat(s.line(pts),INK)
    if mouth: s.px(int(cx-rx),cy+1,INK); s.px(int(cx-rx)+1,cy+1,INK)
    if glow:
        for x,y in ((3,3),(20,5),(18,20),(5,19)): s.px(x,y,glow); s.px(x+1,y,glow); s.px(x,y+1,glow)
    return s
def eel(back,belly,glow=None):
    s=S(24,24); pts=[(3,10),(7,8),(11,11),(15,15),(19,14),(22,10)]
    m=s.line(pts,5); s.flat(m,back); s.flat(s.line([(x,y+1) for x,y in pts],2),belly)
    h=s.ell(4.5,10,3.4,3); s.flat(h,back); s.outline(INK)
    s.flat(s.rect(3,8,2,2),(255,255,255)); s.px(3,9,INK)
    if glow:
        for x,y in ((10,4),(17,8),(8,18),(20,19),(13,20)): s.px(x,y,glow); s.px(x-1,y,glow); s.px(x+1,y,glow); s.px(x,y-1,glow); s.px(x,y+1,glow)
    return s
def squid():
    s=S(24,24); c,d,l=(240,170,160),(200,110,110),(255,218,204)
    m=s.poly([(12,1),(18,8),(16,15),(8,15),(6,8)]); s.flat(m,c); s.flat(m&(s.X>13),d); s.flat(m&(s.X<9),l)
    for i,x in enumerate((8,10,12,14,16)): s.flat(s.line([(x,14),(x+(i-2),18),(x+(i-2)+(1 if i%2 else -1),22)],2),c if i%2==0 else d)
    s.outline(INK)
    for x in (9,14): s.flat(s.rect(x,11,2,3),INK); s.px(x,11,(255,255,255))
    return s
def seahorse():
    s=S(24,24); c,d,l=(248,180,70),(200,120,50),(255,224,140)
    s.flat(s.ell(11,6,4.5,4),c); s.flat(s.rect(4,6,5,2),c)
    for pts,w in (([(12,8),(14,12),(13,16)],5),([(13,16),(10,19),(11,22),(14,21),(13,19)],3)): s.flat(s.line(pts,w),c)
    s.flat(s.poly([(16,10),(20,12),(16,15)]),d)
    for y in (10,13,16): s.flat(s.rect(11,y,4,1),l)
    s.flat(s.poly([(10,2),(12,0),(14,3)]),d); s.outline(INK); s.flat(s.rect(10,5,2,2),INK); s.px(10,5,(255,255,255))
    return s
def puffer():
    s=S(24,24); c,b=(150,170,100),(248,240,214)
    for a in range(0,360,30):
        x,y=11+math.cos(math.radians(a))*9.4,12+math.sin(math.radians(a))*8.4; s.px(int(round(x)),int(round(y)),INK)
    m=s.ell(11,12,8,7); s.flat(m,c); s.flat(m&(s.Y>13),b); s.flat(s.poly([(18,12),(23,7),(23,17)]),(200,170,80))
    for x,y in ((10,7),(14,9),(8,8),(15,12)): s.px(x,y,(90,100,60))
    s.outline(INK); s.flat(s.rect(6,9,3,3),(255,255,255)); s.flat(s.rect(6,10,2,2),INK); s.flat(s.rect(3,13,2,2),(214,110,110))
    return s

FISH=dict(
 pirami=lambda:fish((60,120,150),(190,214,224),(250,246,236),8,3.2,stripe=(90,170,200)),
 songsari=lambda:fish((130,130,100),(206,200,160),(244,238,210),5.5,2.6),
 beodeul=lambda:fish((110,100,70),(200,180,130),(246,232,196),7.5,3.3,stripe=(80,68,56)),
 bungeo=lambda:fish((110,100,60),(190,164,90),(240,220,150),8,5.6),
 ssogari=lambda:fish((150,110,40),(228,184,80),(248,226,150),8.5,4.8,spots=(80,56,30),bars=(120,86,36)),
 gold=lambda:fish((214,130,30),(252,194,60),(255,238,160),8.5,5.2,fin=(255,150,60),glow=(255,250,200)),
 swiri=lambda:fish((80,110,70),(212,190,110),(250,236,190),8,2.9,stripe=(52,62,70),fin=(230,110,80)),
 galgyeoni=lambda:fish((70,110,100),(176,196,160),(246,206,150),8,3.6,stripe=(50,80,90)),
 kkeokji=lambda:fish((90,80,60),(160,130,90),(214,188,140),8,4.8,bars=(70,56,44),spots=(250,230,190)),
 sancheoneo=lambda:fish((70,100,90),(178,184,176),(250,214,200),8.5,3.8,bars=(100,110,130),spots=(230,110,110)),
 bingeo=lambda:fish((120,160,180),(214,234,244),(255,255,255),7,2.4),
 euneo=lambda:fish((86,128,100),(200,216,190),(250,246,220),8.5,3.3,spots=(240,200,80)),
 ingeo=lambda:fish((90,80,56),(176,140,80),(232,206,140),9,5.2,whisk=True),
 megi=lambda:fish((56,60,72),(96,100,110),(190,184,170),9,3.8,whisk=True,mouth=True),
 gamulchi=lambda:fish((50,66,46),(110,124,80),(206,200,150),9.5,3.6,bars=(40,48,36),mouth=True),
 eel=lambda:eel((70,66,110),(186,176,220),glow=(230,240,255)),
 miggu=lambda:eel((140,110,70),(222,196,140)),
 doctor=lambda:fish((150,100,100),(214,156,140),(246,206,180),6.5,3.0,stripe=(120,70,80),mouth=True),
 godeung=lambda:fish((40,100,130),(120,180,200),(240,244,250),9,3.5,bars=(30,66,100)),
 ureok=lambda:fish((60,52,66),(110,96,100),(190,170,160),8.5,5.0,spots=(180,160,150),mouth=True),
 dom=lambda:fish((220,96,100),(250,150,140),(255,222,210),8.5,5.6,spots=(130,190,230)),
 ojing=squid, haema=seahorse, bok=puffer,
)

def acorn():
    s=S(24,24)
    m=s.ell(12,15,6,7); s.flat(m,(200,130,60)); s.flat(m&(s.X<10),(238,172,90)); s.flat(m&(s.X>14),(160,94,48))
    c=s.ell(12,9,7.5,4.5)&(s.Y<12); s.flat(c,(126,86,56)); s.flat(c&((s.X+s.Y)%3==0),(160,116,76)); s.flat(s.rect(11,2,2,3),(100,70,46)); s.outline(INK); s.px(9,14,(255,232,180)); return s
def berry():
    s=S(24,24)
    for x,y in ((8,14),(15,13),(12,18)):
        m=s.ell(x,y,4,4); s.flat(m,(222,62,84)); s.flat(m&s.ell(x-1,y-1,1.8,1.8),(255,140,150))
    for pts in ([(12,11),(5,6),(11,7)],[(12,11),(19,5),(13,6)],[(12,11),(12,3),(15,8)]): s.flat(s.poly(pts),(90,160,80))
    s.outline(INK); return s
def shroom():
    s=S(24,24)
    s.flat(s.rect(9,12,6,9),(246,232,206)); s.flat(s.rect(13,12,2,9),(214,190,160))
    c=s.ell(12,12,9,8)&(s.Y<=13); s.flat(c,(222,82,70)); s.flat(c&(s.Y>11),(180,56,56))
    for x,y in ((8,7),(14,6),(17,10),(10,11)): s.flat(s.ell(x,y,1.6,1.4),(255,250,240))
    s.outline(INK); return s
def clover():
    s=S(24,24); s.flat(s.line([(12,13),(13,18),(16,22)],2),(70,130,66))
    for x,y in ((8,7),(16,7),(8,14),(16,14)):
        m=s.ell(x,y,4.2,4); s.flat(m,(96,180,86)); s.flat(s.ell(x,y,1.6,1.6),(160,222,130))
    s.outline(INK); s.px(20,3,(255,246,180)); s.px(21,3,(255,246,180)); s.px(20,4,(255,246,180)); return s
def pebble():
    s=S(24,24); m=s.ell(12,15,9,6); s.flat(m,(150,170,190)); s.flat(m&s.ell(10,13,5,3),(204,222,236)); s.flat(m&(s.Y>18),(110,126,150))
    s.outline(INK); [s.px(x,y,(255,255,255)) for x,y in ((8,12),(9,12),(8,13),(18,7),(17,7),(19,7),(18,6),(18,8))]; return s
def flower(pet,core):
    s=S(24,24); s.flat(s.line([(12,12),(11,22)],2),(80,140,70)); s.flat(s.poly([(11,19),(5,15),(10,15)]),(110,170,80))
    for a in range(0,360,72):
        x,y=12+math.cos(math.radians(a-90))*5,9+math.sin(math.radians(a-90))*5; m=s.ell(x,y,3.6,3.6); s.flat(m,pet); s.flat(s.ell(x-.8,y-.8,1.4,1.4),mix(pet,(255,255,255),.5))
    s.flat(s.ell(12,9,2.6,2.6),core); s.outline(INK); return s
def ginkgo():
    s=S(24,24); m=s.ell(12,10,10,8)&(s.Y<=s.X*0+17); fan=s.poly([(12,19),(2,9),(6,3),(12,7),(18,3),(22,9)]); s.flat(fan,(248,204,70)); s.flat(fan&(s.X>13),(222,164,50))
    for x in (6,9,15,18): s.flat(s.line([(12,18),(x,7)]),(255,232,130))
    s.flat(s.line([(12,18),(12,23)],2),(160,120,50)); s.outline(INK); return s
def nut():
    s=S(24,24)
    for x,y in ((9,15),(15,11)):
        m=s.ell(x,y,4.6,5.6); s.flat(m,(246,214,120)); s.flat(m&s.ell(x-1.5,y-2,2,2.4),(255,240,180)); s.edge(m,INK)
    s.flat(s.line([(9,9),(12,3),(15,6)]),(130,96,60)); s.outline(INK); return s
def crystal():
    s=S(24,24)
    for pts,c in (([(8,21),(5,11),(9,6),(12,12),(12,21)],(170,150,226)),([(11,21),(11,7),(15,2),(18,8),(17,21)],(120,200,232)),([(16,21),(17,13),(20,10),(22,15),(20,21)],(232,150,200))):
        m=s.poly(pts); s.flat(m,c); xs=[p[0] for p in pts]; s.flat(m&(s.X<sum(xs)/len(xs)),mix(c,(255,255,255),.45)); s.edge(m,INK)
    s.px(6,3,(255,255,255)); s.px(5,3,(255,255,255)); s.px(7,3,(255,255,255)); s.px(6,2,(255,255,255)); s.px(6,4,(255,255,255)); return s
def moss():
    s=S(24,24); r=s.ell(12,16,10,6); s.flat(r,(122,124,140)); s.flat(r&(s.Y>18),(92,92,112))
    for x,y,rr in ((8,12,4),(14,11,5),(18,14,3)): m=s.ell(x,y,rr,rr*.7); s.flat(m,(100,160,70)); s.flat(m&(s.Y<y),(150,200,90))
    s.outline(INK); s.flat(s.line([(14,9),(16,4)]),(150,200,90)); s.px(16,3,(255,236,150)); return s
def cone():
    s=S(24,24); m=s.ell(12,13,7,9); s.flat(m,(150,98,62))
    for j,y in enumerate(range(6,22,4)):
        for x in range(6+(j%2)*2,19,4): q=s.ell(x,y,2.4,2)&m; s.flat(q,(188,134,84)); s.flat(q&(s.Y>y),(110,70,50))
    s.outline(INK); s.flat(s.rect(8,4,8,2),(240,246,255)); s.flat(s.rect(10,3,4,1),(240,246,255)); return s
def snow():
    s=S(24,24); c=(150,214,246)
    for a in range(0,180,60):
        dx,dy=math.cos(math.radians(a+90))*10,math.sin(math.radians(a+90))*10
        s.flat(s.line([(12-dx,12-dy),(12+dx,12+dy)]),c)
        for t in (-.6,.6):
            px,py=12+dx*t,12+dy*t
            for b in (-55,55):
                ex,ey=px+math.cos(math.radians(a+90+b))*3*(1 if t>0 else -1),py+math.sin(math.radians(a+90+b))*3*(1 if t>0 else -1); s.flat(s.line([(px,py),(ex,ey)]),c)
    s.flat(s.ell(12,12,2,2),(255,255,255)); s.outline((60,80,140)); return s
def lotus():
    s=S(24,24); pad=s.ell(12,18,10,4); s.flat(pad,(80,150,100)); s.flat(s.poly([(12,18),(22,17),(22,20)]),(60,110,84))
    for pts,c in (([(12,17),(3,11),(9,9)],(236,130,170)),([(12,17),(21,11),(15,9)],(236,130,170)),([(12,17),(7,6),(12,8)],(248,170,200)),([(12,17),(17,6),(12,8)],(248,170,200)),([(12,17),(9,7),(12,3),(15,7)],(255,206,224))):
        m=s.poly(pts); s.flat(m,c)
    s.flat(s.ell(12,12,2,1.6),(255,220,90)); s.outline(INK); return s
def feather():
    s=S(24,24); m=s.poly([(4,20),(8,10),(15,4),(21,3),(19,10),(13,16)]); s.flat(m,(130,170,230)); s.flat(m&((s.X+s.Y)<23),(196,220,250)); s.flat(m&((s.X-s.Y*1)%5==0),(96,130,200))
    s.flat(s.line([(3,22),(19,5)]),(255,250,244)); s.outline(INK); return s
def camellia():
    s=S(24,24); s.flat(s.poly([(12,14),(2,17),(8,21)]),(64,130,80)); s.flat(s.poly([(12,14),(22,17),(16,21)]),(64,130,80))
    for a in range(0,360,72):
        x,y=12+math.cos(math.radians(a-90))*4.6,11+math.sin(math.radians(a-90))*4.6; m=s.ell(x,y,4.4,4.4); s.flat(m,(214,56,82)); s.flat(s.ell(x-1,y-1,1.8,1.8),(244,110,126))
    s.flat(s.ell(12,11,3,3),(255,212,80)); s.px(11,10,(255,246,180)); s.px(13,12,(190,120,40)); s.outline(INK); return s
def shell():
    s=S(24,24); m=s.ell(12,13,10,9)&(s.Y<=17); m|=s.rect(8,16,8,4); s.flat(m,(252,206,190))
    for x in (4,8,12,16,20): s.flat(s.line([(12,18),(x,6)])&m,(222,150,150))
    s.flat(s.rect(8,19,8,2),(230,170,160)); s.outline(INK); return s
def conch():
    s=S(24,24); m=s.poly([(3,18),(8,8),(14,4),(20,6),(22,13),(17,19),(9,21)]); s.flat(m,(232,180,120))
    for k in range(3): s.flat((np.abs(np.hypot(s.X-16,s.Y-11)-3-k*4)<1)&m,(186,120,80))
    s.flat(s.ell(9,17,4,3)&m,(255,190,180)); s.outline(INK); s.px(18,5,(255,240,210)); return s
def star():
    s=S(24,24); pts=[]
    for i in range(10):
        r=11 if i%2==0 else 4.8; a=math.radians(-90+i*36); pts.append((12+math.cos(a)*r,13+math.sin(a)*r))
    m=s.poly(pts); s.flat(m,(244,130,90)); s.flat(m&s.ell(10,10,5,5),(255,170,120))
    for x,y in ((12,6),(12,10),(8,13),(16,13),(10,17),(14,17),(12,13)): s.px(x,y,(255,224,190))
    s.outline(INK); return s
def bottle():
    s=S(24,24); m=s.poly([(4,16),(13,7),(18,12),(9,21)]); s.flat(m,(130,206,200)); n=s.poly([(13,7),(17,3),(22,8),(18,12)]); s.flat(n,(130,206,200))
    s.flat(s.poly([(17,3),(19,1),(23,5),(22,8)]),(170,110,70)); s.flat(s.poly([(8,15),(13,10),(16,13),(11,18)]),(250,238,206)); s.flat(s.line([(10,15),(13,12)]),(180,120,110))
    s.flat(s.line([(6,16),(12,10)]),(214,248,240)); s.outline(INK); return s

HERB=dict(dotori=acorn,berry=berry,shroom=shroom,clover=clover,pebble=pebble,
 mulmang=lambda:flower((110,160,240),(255,224,90)), ginkgo=ginkgo, nut=nut, crystal=crystal, moss=moss, cone=cone, snow=snow,
 lotus=lotus, feather=feather, camellia=camellia, shell=shell, conch=conch, star=star, bottle=bottle)

def mini(o):
    """마을 바닥에 놓는 작은 그림: 테두리를 벗기고 줄인 뒤 다시 두름"""
    from PIL import Image
    a=o.a.copy(); ink=(a[...,0]==INK[0])&(a[...,1]==INK[1])&(a[...,2]==INK[2])&(a[...,3]>0); m=(a[...,3]>0)
    edge=ink&dil(~m); a[edge]=0
    ys,xs=np.where(a[...,3]>0); crop=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
    h,w=crop.shape[:2]; k=13/max(w,h); nw,nh=max(1,round(w*k)),max(1,round(h*k))
    pre=crop.astype(np.float32); pre[...,:3]*=pre[...,3:]/255
    im=np.stack([np.asarray(Image.fromarray(pre[...,i]).resize((nw,nh),Image.BOX)) for i in range(4)],axis=2)
    al=im[...,3]; rgb=np.clip(im[...,:3]*255/np.maximum(al,1)[...,None],0,255)
    r=S(16,16); x0,y0=(16-nw)//2,15-nh
    keep=al>110
    r.a[y0:y0+nh,x0:x0+nw][keep]=np.dstack([rgb,np.full(al.shape,255)]).astype(np.uint8)[keep]
    r.outline(INK); return r

def items():
    d={'f_'+k:(f(),0,0) for k,f in FISH.items()}
    for k,f in HERB.items(): o=f(); d['h_'+k]=(o,0,0); d['m_'+k]=(mini(o),0,0)
    return d
