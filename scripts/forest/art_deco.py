"""마을 꾸미기 소품 24종. art_life.py 가 life.png 에 함께 담음 (이름 d_*, 움직이는 것은 둘째 장 *_1)"""
import math
import numpy as np
from kit import *

INK=OUT
def box(s,x,y,w,h,ramp,t=3):
    m=s.rect(x,y,w,h); s.put(m,ramp,t); s.put(s.rect(x,y,w,1),ramp,t+1); s.put(s.rect(x,y+h-1,w,1),ramp,t-1); return m
def done(s): s.outline(INK); return s
def ball(s,cx,cy,rx,ry,ramp,t=3):
    m=s.ell(cx,cy,rx,ry); s.put(m,ramp,t); s.put(m&s.ell(cx-rx*.3,cy-ry*.35,rx*.55,ry*.5),ramp,t+1); s.put(m&~s.ell(cx-rx*.2,cy-ry*.3,rx*1.05,ry*1.05),ramp,t-1); return m

def bench():
    s=S(30,20)
    box(s,3,3,24,4,'wood'); box(s,3,8,24,3,'wood'); box(s,1,12,28,4,'wood',4)
    for x in (4,23): box(s,x,16,3,3,'wood',1); s.put(s.rect(x+1,6,1,6),'wood',2)
    return done(s)
def pot():
    s=S(18,22)
    m=s.poly([(3,13),(15,13),(13,21),(5,21)]); s.put(m,'brick',3); s.put(s.rect(2,11,14,3),'brick',4)
    ball(s,9,8,6,4,'leaf',3)
    for x,y,c in ((5,6,'pink'),(11,4,'gold'),(13,9,'pink'),(8,9,'violet')): ball(s,x,y,2.4,2.4,c,4); s.px(x,y,(255,250,220))
    return done(s)
def lamp():
    s=S(16,34)
    box(s,7,12,2,20,'wood',2); box(s,4,31,8,2,'stone',2)
    s.put(s.poly([(2,7),(8,2),(14,7)]),'red',3)
    m=s.rect(4,7,8,10); s.put(m,'amber',4,True); s.put(s.rect(5,8,3,7),'amber',5,True)
    box(s,4,17,8,2,'wood',2); s.put(s.rect(7,7,1,10),'wood',2); return done(s)
def mailbox():
    s=S(18,24)
    box(s,8,14,3,9,'wood',2)
    m=s.rect(3,7,12,9)|s.ell(9,7,6,5); s.put(m,'red',3); s.put(s.ell(7,6,3,3)&m,'red',4); s.put(s.rect(3,14,12,2),'red',2)
    s.put(s.rect(5,8,8,2),'cream',5); s.put(s.rect(6,11,6,3),'cream',4); s.put(s.line([(6,11),(9,13),(11,11)]),'red',2)
    s.put(s.rect(15,3,2,8),'wood',2); s.put(s.rect(12,3,4,3),'gold',4); return done(s)
def fire(k):
    s=S(24,24)
    for i,(x,y) in enumerate(((4,19),(9,21),(15,21),(20,19),(7,17),(17,17))): ball(s,x,y,2.6,2,'stone',3)
    s.put(s.line([(6,19),(18,16)],3),'wood',2); s.put(s.line([(6,16),(18,19)],3),'wood',3)
    d=1 if k else -1
    s.put(s.poly([(7,17),(9,9),(10+d,12),(12-d,3),(14,10),(16+d,8),(17,17)]),'fire',3,True)
    s.put(s.poly([(9,17),(11,11),(12+d,9),(14,12),(15,17)]),'fire',4,True)
    s.put(s.poly([(11,17),(12,13-d),(14,17)]),'fire',5,True)
    s.px(6+k*2,5-k,(255,200,90),True); s.px(18-k*2,4+k,(255,230,130),True); return done(s)
def parasol():
    s=S(32,32)
    box(s,15,10,2,20,'wood',2)
    m=s.ell(16,13,15,11)&(s.Y<=13); s.put(m,'red',3); s.put(m&(((s.X-1)//6)%2==0),'cream',5)
    for x in range(1,31,6): s.put(s.ell(x+3,13,3,2)&(s.Y>13),'red' if (x//6)%2 else 'cream',3 if (x//6)%2 else 4)
    s.put(s.rect(15,1,2,2),'gold',4)
    box(s,7,23,18,2,'wood',4); box(s,9,25,2,5,'wood',2); box(s,21,25,2,5,'wood',2)
    s.put(s.rect(10,19,4,4),'teal',4); s.put(s.rect(19,20,3,3),'gold',4); return done(s)
def flowerbed():
    s=S(32,18)
    box(s,1,11,30,6,'wood',3)
    for x in range(3,30,4): s.put(s.rect(x,12,1,4),'wood',2)
    s.put(s.rect(2,9,28,3),'olive',1)
    for i,x in enumerate(range(5,29,5)):
        s.put(s.rect(x,5,1,6),'leaf',3); s.put(s.poly([(x,10),(x-3,7),(x-1,10)]),'leaf',4)
        c=('red','gold','pink','violet','red')[i]; s.put(s.poly([(x-2,2),(x-1,4),(x,1),(x+1,4),(x+2,2),(x+2,6),(x-2,6)]),c,4)
    return done(s)
def snowman():
    s=S(22,30)
    ball(s,11,21,8,8,'quartz',4); ball(s,11,10,6,6,'quartz',4)
    s.put(s.rect(5,14,12,3),'red',3); s.put(s.rect(14,16,3,7),'red',2)
    s.put(s.rect(6,2,10,3),'teal',2); s.put(s.rect(8,0,6,3),'teal',3)
    for x in (8,13): s.flat(s.rect(x,8,2,2),INK)
    s.put(s.poly([(11,11),(17,12),(11,13)]),'fire',3)
    for y in (19,23): s.flat(s.rect(10,y,2,2),INK)
    done(s); s.flat(s.line([(3,18),(0,13)]),(110,70,50)); s.flat(s.line([(19,18),(21,12)]),(110,70,50)); return s
def tent():
    s=S(36,28)
    m=s.poly([(18,2),(34,25),(2,25)]); s.put(m,'teal',3); s.put(m&(s.X>18),'teal',2)
    s.put(s.poly([(18,8),(25,25),(11,25)]),'slate',1); s.put(s.poly([(18,8),(14,25),(11,25)]),'gold',4); s.put(s.poly([(18,8),(22,25),(25,25)]),'gold',3)
    s.put(s.line([(18,2),(34,25)]),'cream',5); s.put(s.line([(18,2),(2,25)]),'cream',5)
    s.put(s.rect(17,0,2,3),'wood',3); s.put(s.rect(0,25,36,2),'wood',2)
    s.put(s.rect(16,19,4,5),'amber',4,True); return done(s)
def swing():
    s=S(32,32)
    for x0,x1 in ((2,8),(29,23)): s.put(s.line([(x0,30),(x1,3)],3),'wood',3)
    box(s,4,2,24,3,'wood',4)
    for x in (12,20): s.put(s.rect(x,5,1,17),'cream',3)
    box(s,9,22,15,3,'red',3)
    s.put(s.line([(4,2),(14,4),(22,2),(28,4)]),'leaf',4)
    for x in (8,17,25): ball(s,x,3,2,2,'pink',4)
    return done(s)
def hammock():
    s=S(40,24)
    for x in (2,35): box(s,x,3,3,20,'wood',2); ball(s,x+1.5,3,3,3,'leaf',4)
    m=s.poly([(5,7),(12,13),(20,15),(28,13),(35,7),(32,15),(26,19),(14,19),(8,15)]); s.put(m,'cream',4)
    for x in range(8,34,5): s.put(m&(s.rect(x,6,2,16)),'teal',4)
    s.put(s.line([(5,7),(12,13),(20,15),(28,13),(35,7)]),'wood',5)
    ball(s,12,13,4,2.6,'pink',4); return done(s)
def pond():
    s=S(40,24)
    m=s.ell(20,13,18,9); s.put(m,'blue',3); s.put(s.ell(17,11,11,4)&m,'blue',4)
    for i in range(14):
        a=i/14*6.283; ball(s,20+math.cos(a)*18,13+math.sin(a)*9,3.2,2.6,'stone',3 if i%3 else 4)
    for x,y in ((13,13),(27,16)): s.put(s.ell(x,y,4,2),'leaf',4)
    ball(s,13,11,2,2,'pink',5); s.put(s.ell(25,10,3,1.4),'fire',4); s.put(s.poly([(28,10),(31,8),(31,12)]),'fire',3)
    s.put(s.rect(33,3,1,8),'leaf',3); s.put(s.rect(32,2,3,4),'wood',3); return done(s)
def windmill(k):
    s=S(34,44)
    m=s.poly([(11,18),(23,18),(27,42),(7,42)]); s.put(m,'cream',4); s.put(m&(s.X>19),'cream',3)
    s.put(s.poly([(9,19),(17,8),(25,19)]),'red',3); box(s,14,32,7,10,'wood',3); s.put(s.rect(15,24,4,4),'glass',4)
    cx,cy=17,17; off=math.radians(45) if k else 0
    for i in range(4):
        a=off+i*math.pi/2; ex,ey=cx+math.cos(a)*15,cy+math.sin(a)*15
        nx,ny=-math.sin(a),math.cos(a)
        blade=s.poly([(cx+math.cos(a)*3,cy+math.sin(a)*3),(ex,ey),(ex+nx*5,ey+ny*5),(cx+math.cos(a)*5+nx*5,cy+math.sin(a)*5+ny*5)])
        s.put(blade,'wood',5); s.put(s.line([(cx,cy),(ex,ey)],2),'wood',2)
    ball(s,cx,cy,2.5,2.5,'gold',4); return done(s)
def arch():
    s=S(36,36)
    ring=(s.ell(18,17,16,15)&~s.ell(18,18,11,11)&(s.Y<=18))|s.rect(2,17,5,18)|s.rect(29,17,5,18)
    s.put(ring,'leaf',3); s.put(ring&(h2(s.X//2,s.Y//2,4)>.6),'leaf',4); s.put(ring&(h2(s.X//2,s.Y//2,9)<.2),'leaf',2)
    for i,(x,y) in enumerate(((4,30),(5,20),(8,9),(14,4),(22,4),(29,9),(31,21),(32,31),(18,3))):
        c=('pink','gold','violet','red')[i%4]; ball(s,x,y,2.6,2.6,c,4); s.px(x,y,(255,250,220))
    return done(s)
def birdhouse():
    s=S(20,34)
    box(s,9,18,3,15,'wood',2)
    box(s,4,9,13,10,'wood',4); s.put(s.poly([(1,10),(10,1),(19,10)]),'teal',3); s.flat(s.ell(10,13,2.4,2.4),INK); box(s,7,17,7,1,'wood',2)
    ball(s,16,4,3,2.6,'blue',4); s.px(17,3,INK); s.px(19,4,(240,160,60)); return done(s)
def wafer():
    s=S(34,42)
    box(s,5,34,24,7,'stone',3); box(s,8,30,18,5,'stone',4)
    m=s.ell(17,17,15,15); s.put(m,'steel',3)
    for j in range(2,32,4):
        for i in range(2,32,4):
            q=s.rect(i+1,j+1,3,3)&s.ell(17,17,13,13)
            s.put(q,('blue','violet','teal','blue')[((i+j)//4)%4],4 if (i+j)%8 else 5,(i*j)%24==0)
    s.put(s.ell(11,10,4,3)&m,'steel',6); s.put(s.rect(13,31,8,2),'gold',4); return done(s)
# ---- 친구가 주는 선물 ----
def orelamp():
    s=S(22,30)
    box(s,4,25,14,4,'wood',3)
    for pts,c in (([(5,25),(3,14),(8,8),(10,25)],'violet'),([(9,25),(9,6),(13,1),(16,8),(15,25)],'teal'),([(14,25),(15,15),(19,12),(20,19),(18,25)],'gold')):
        m=s.poly(pts); s.put(m,c,4,True); xs=[p[0] for p in pts]; s.put(m&(s.X<sum(xs)/len(xs)),c,5,True)
    return done(s)
def laundry():
    s=S(38,28)
    for x in (2,34): box(s,x,4,2,23,'wood',2)
    s.put(s.line([(3,6),(12,9),(24,9),(35,6)]),'cream',2)
    s.put(s.poly([(7,8),(14,9),(15,19),(6,18)]),'blue',4); s.put(s.rect(17,10,8,11),'cream',5); s.put(s.rect(17,13,8,2),'red',3)
    s.put(s.poly([(27,9),(33,8),(34,15),(30,14),(30,19),(27,19)]),'pink',4)
    for x in (8,13,18,23,28,32): s.put(s.rect(x,7,1,3),'wood',4)
    return done(s)
def sunflower():
    s=S(22,34)
    m=s.poly([(5,26),(17,26),(15,33),(7,33)]); s.put(m,'brick',3); s.put(s.rect(4,25,14,2),'brick',4)
    s.put(s.rect(10,12,2,14),'leaf',3); s.put(s.poly([(11,21),(3,17),(8,23)]),'leaf',4); s.put(s.poly([(11,18),(19,14),(14,21)]),'leaf',4)
    for a in range(0,360,30):
        x,y=11+math.cos(math.radians(a))*7,9+math.sin(math.radians(a))*7; ball(s,x,y,2.6,2.6,'amber',3)
    ball(s,11,9,5,5,'wood',2)
    for x,y in ((9,7),(12,8),(10,11),(13,11)): s.px(x,y,(230,186,124))
    return done(s)
def crystaltower():
    s=S(26,38)
    box(s,4,32,18,5,'stone',3)
    for pts,c in (([(9,32),(8,8),(13,1),(18,8),(17,32)],'teal'),([(3,32),(2,20),(6,15),(10,22),(10,32)],'violet'),([(16,32),(17,20),(21,16),(24,22),(22,32)],'pink')):
        m=s.poly(pts); s.put(m,c,3,True); xs=[p[0] for p in pts]; s.put(m&(s.X<sum(xs)/len(xs)),c,5,True)
    for x,y in ((5,5),(21,7)):
        for dx,dy in ((0,0),(1,0),(-1,0),(0,1),(0,-1)): s.px(x+dx,y+dy,(255,255,255),True)
    return done(s)
def icecarve():
    s=S(26,32)
    box(s,3,26,20,5,'glass',3)
    ball(s,13,17,7,9,'glass',4); ball(s,13,8,5,5,'glass',5)
    s.put(s.poly([(7,14),(1,19),(7,21)]),'glass',3); s.put(s.poly([(19,14),(25,19),(19,21)]),'glass',3)
    s.flat(s.rect(11,7,1,2),(58,106,140)); s.flat(s.rect(15,7,1,2),(58,106,140)); s.put(s.poly([(12,10),(14,10),(13,12)]),'gold',4)
    s.px(8,13,(255,255,255)); s.px(9,12,(255,255,255)); return done(s)
def lotusjar():
    s=S(28,28)
    m=s.ell(14,19,11,8); s.put(m,'slate',3); s.put(s.ell(10,17,4,4)&m,'slate',4); s.put(s.rect(3,11,22,4),'slate',4); s.put(s.ell(14,12,9,2),'blue',3)
    for x,y in ((8,11),(20,11)): s.put(s.ell(x,y,5,2),'leaf',4)
    for pts,c in (([(14,11),(6,6),(12,5)],3),([(14,11),(22,6),(16,5)],3),([(14,11),(10,3),(14,1),(18,3)],5)): s.put(s.poly(pts),'pink',c)
    ball(s,14,8,2,1.6,'amber',4); return done(s)
def footbath(k):
    s=S(38,28)
    box(s,2,15,34,11,'wood',3)
    for x in range(5,36,5): s.put(s.rect(x,16,1,9),'wood',2)
    m=s.ell(19,15,16,6); s.put(m,'teal',4); s.put(s.ell(16,13,8,3)&m,'teal',5)
    for i,x in enumerate((11,19,27)):
        for j in range(3):
            y=9-j*3-(k*2); s.px(x+(j+k+i)%2*2-1,y,(236,245,245))
    ball(s,26,15,3,2,'fire',4); s.put(s.rect(5,10,7,4),'cream',5); s.put(s.rect(5,11,7,1),'red',3); return done(s)
def yarn():
    s=S(26,36)
    box(s,3,32,20,3,'wood',3)
    for x,y,r,c in ((13,26,8,'red'),(13,16,6,'gold'),(13,8,5,'teal')):
        m=ball(s,x,y,r,r*.85,c,3)
        s.put(m&((s.X+s.Y)%4==0),c,4); s.put(m&((s.X-s.Y)%7==0),c,2)
    s.put(s.line([(18,8),(22,13),(20,19),(24,27)]),'teal',4); s.put(s.poly([(9,4),(10,0),(12,4)]),'teal',3); s.put(s.poly([(14,4),(16,0),(17,4)]),'teal',3); return done(s)

STILL=dict(bench=bench,pot=pot,lamp=lamp,mailbox=mailbox,parasol=parasol,flowerbed=flowerbed,snowman=snowman,tent=tent,swing=swing,hammock=hammock,pond=pond,arch=arch,birdhouse=birdhouse,wafer=wafer,
 orelamp=orelamp,laundry=laundry,sunflower=sunflower,crystaltower=crystaltower,icecarve=icecarve,lotusjar=lotusjar,yarn=yarn)
MOVING=dict(fire=fire,windmill=windmill,footbath=footbath)
def items():
    d={'d_'+k:(f(),0,0) for k,f in STILL.items()}
    for k,f in MOVING.items(): d['d_'+k]=(f(0),0,0); d['d_'+k+'_1']=(f(1),0,0)
    return d
