import numpy as np, math, random
from PIL import Image
R=dict(
 leaf=[(22,46,50),(27,72,58),(38,102,60),(66,138,58),(110,170,58),(164,203,76),(212,230,116)],
 pine=[(17,40,52),(22,60,62),(31,84,68),(48,112,74),(82,144,80),(134,180,94),(184,212,122)],
 olive=[(44,56,44),(66,86,46),(98,122,48),(140,158,52),(186,194,70),(224,220,108),(246,240,160)],
 pink=[(84,40,70),(132,60,92),(188,92,118),(226,134,148),(246,176,178),(254,212,206),(255,238,230)],
 grass=[(70,128,64),(86,150,66),(104,170,70),(124,186,76),(150,204,88),(184,222,110)],
 rock=[(48,34,50),(76,55,64),(110,82,78),(146,113,94),(182,149,118),(214,187,150),(238,220,188)],
 stone=[(48,46,66),(78,78,98),(112,115,132),(150,153,163),(188,191,193),(222,223,216),(246,244,232)],
 wood=[(50,30,40),(82,49,47),(120,75,55),(160,107,67),(198,145,88),(230,186,124),(250,220,166)],
 steel=[(40,48,76),(68,85,117),(108,130,158),(154,176,195),(200,217,225),(236,245,245),(255,255,255)],
 cream=[(112,84,86),(160,130,116),(200,176,148),(230,212,180),(247,236,208),(255,249,232),(255,255,248)],
 brick=[(70,34,46),(110,50,54),(150,72,62),(186,98,76),(214,132,98),(236,170,130),(248,204,168)],
 red=[(82,26,48),(128,36,52),(174,50,52),(212,76,58),(238,116,76),(252,164,108),(255,208,152)],
 teal=[(20,48,72),(26,76,96),(34,108,120),(52,142,142),(92,178,166),(150,212,192),(206,238,218)],
 blue=[(34,38,84),(46,60,122),(62,88,160),(88,124,194),(126,164,220),(174,204,238),(220,236,250)],
 violet=[(50,34,78),(78,52,112),(110,76,148),(146,108,180),(184,148,208),(218,190,230),(242,226,246)],
 gold=[(96,50,44),(148,84,46),(196,124,48),(230,166,60),(248,204,92),(255,232,146),(255,248,206)],
 copper=[(28,56,66),(38,86,84),(58,120,106),(90,154,130),(134,188,156),(184,218,186),(224,240,214)],
 glass=[(38,70,104),(58,106,140),(90,146,176),(132,186,206),(178,218,228),(218,240,242),(250,255,255)],
 sand=[(168,126,86),(196,156,104),(220,186,128),(236,208,150),(246,224,172),(254,240,200)],
 slate=[(26,28,46),(42,46,70),(60,70,98),(86,100,128),(122,138,162),(168,184,200),(214,226,232)],
 amber=[(140,74,22),(198,118,26),(236,164,40),(255,200,66),(255,224,112),(255,242,170),(255,253,226)],
 fire=[(120,30,40),(190,54,40),(236,102,44),(252,156,60),(255,206,96),(255,240,170),(255,255,235)],
 quartz=[(92,78,118),(136,120,158),(178,166,194),(212,204,222),(236,232,242),(252,250,254),(255,255,255)],
)
OUT=(44,30,46)
def h2(x,y,s=0):
    x=np.asarray(x,dtype=np.int64);y=np.asarray(y,dtype=np.int64)
    n=(x*374761393+y*668265263+s*1274126177)&0xffffffff
    n=((n^(n>>13))*1274126177)&0xffffffff
    return ((n^(n>>16))&0xffff)/65535.0
def noise(w,h,s,seed):
    g=np.random.RandomState(seed).rand(int(h/s)+3,int(w/s)+3).astype(np.float32)
    im=Image.fromarray(g).resize((int((int(w/s)+3)*s),int((int(h/s)+3)*s)),Image.BICUBIC)
    return np.asarray(im)[:h,:w]
class S:
    def __init__(s,w,h):
        s.w,s.h=w,h; s.a=np.zeros((h,w,4),np.uint8); s.g=np.zeros((h,w,4),np.uint8)
        s.Y,s.X=np.mgrid[0:h,0:w]
    def put(s,m,ramp,t,glow=False):
        r=np.array(R[ramp] if isinstance(ramp,str) else ramp,np.uint8)
        i=np.clip(np.rint(np.broadcast_to(t,m.shape)).astype(int),0,len(r)-1)
        s.a[m,:3]=r[i[m]]; s.a[m,3]=255
        if glow: s.g[m,:3]=r[i[m]]; s.g[m,3]=255
        else: s.g[m]=0
    def flat(s,m,c,glow=False):
        s.a[m,:3]=c; s.a[m,3]=255
        if glow: s.g[m,:3]=c; s.g[m,3]=255
        else: s.g[m]=0
    def rect(s,x,y,w,h): return (s.X>=x)&(s.X<x+w)&(s.Y>=y)&(s.Y<y+h)
    def ell(s,cx,cy,rx,ry): return ((s.X-cx)/rx)**2+((s.Y-cy)/ry)**2<=1
    def poly(s,pts):
        from PIL import ImageDraw
        im=Image.new('L',(s.w,s.h),0); ImageDraw.Draw(im).polygon([tuple(p) for p in pts],fill=255); return np.asarray(im)>0
    def line(s,pts,w=1):
        from PIL import ImageDraw
        im=Image.new('L',(s.w,s.h),0); ImageDraw.Draw(im).line([tuple(p) for p in pts],fill=255,width=w); return np.asarray(im)>0
    def px(s,x,y,c,glow=False):
        if 0<=x<s.w and 0<=y<s.h:
            s.a[y,x]=(*c,255); s.g[y,x]=(*c,255) if glow else (0,0,0,0)
    def edge(s,m,c=OUT):  # outer outline of mask m
        o=dil(m)&~m; s.flat(o,c)
    def outline(s,c=OUT):
        m=s.a[...,3]>0; s.flat(dil(m)&~m,c)
    def shade(s,m,f):
        s.a[m,:3]=np.clip(s.a[m,:3]*np.array(f if hasattr(f,'__len__') else (f,f,f)),0,255).astype(np.uint8)
        g=m&(s.g[...,3]>0); s.g[g,:3]=s.a[g,:3]
    def blit(s,o,x,y):
        x0,y0=max(0,x),max(0,y); x1,y1=min(s.w,x+o.w),min(s.h,y+o.h)
        if x1<=x0 or y1<=y0: return
        sa=o.a[y0-y:y1-y,x0-x:x1-x]; sg=o.g[y0-y:y1-y,x0-x:x1-x]; m=sa[...,3]>0
        s.a[y0:y1,x0:x1][m]=sa[m]; s.g[y0:y1,x0:x1][m]=sg[m]
    def img(s): return Image.fromarray(s.a,'RGBA')
    def flip(s):
        o=S(s.w,s.h); o.a=s.a[:,::-1].copy(); o.g=s.g[:,::-1].copy(); return o
    def crop(s):
        m=s.a[...,3]>0; ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]
        o=S(xs[-1]-xs[0]+1,ys[-1]-ys[0]+1); o.a=s.a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1].copy(); o.g=s.g[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1].copy()
        o.ox,o.oy=int(xs[0]),int(ys[0]); return o
def dil(m,d8=False):
    o=m.copy(); o[1:]|=m[:-1]; o[:-1]|=m[1:]; o[:,1:]|=m[:,:-1]; o[:,:-1]|=m[:,1:]
    return dil(o)&dil8(m) if d8 else o
def dil8(m):
    o=dil(m); o[1:,1:]|=m[:-1,:-1]; o[:-1,:-1]|=m[1:,1:]; o[1:,:-1]|=m[:-1,1:]; o[:-1,1:]|=m[1:,:-1]; return o
def ero(m): return ~dil(~m)

# ---------- 나뭇잎 덩어리 ----------
def puffs(s,cx,cy,rx,ry,ramp,seed,pr=7.0,dens=1.0,lo=.7,hi=3.2):
    g=random.Random(seed); pts=[]
    for _ in range(4000):
        a=g.random()*6.283; q=math.sqrt(g.random())*.92
        x,y=cx+math.cos(a)*rx*q,cy+math.sin(a)*ry*q
        if all((x-u)**2+((y-v)*1.25)**2>(pr*.86/dens)**2 for u,v in pts): pts.append((x,y))
    n=max(10,int(2.2*math.pi*max(rx,ry)/pr/1.6))
    pts.sort(key=lambda p:p[1])
    s.put(s.ell(cx,cy,rx*.92,ry*.92),ramp,1)
    nz=h2(s.X//2,s.Y,seed)
    for (x,y) in pts:
        r=pr*g.uniform(.9,1.25); ph=g.random()*6.283; k=g.choice([5,6,7])
        dx,dy=s.X-x,(s.Y-y)*1.12; d=np.hypot(dx,dy); th=np.arctan2(dy,dx)
        lim=r*(1+.16*np.sin(k*th+ph)); m=d<=lim
        gl=.5+(-(x-cx)/rx*.34-(y-cy)/ry*.62)*.62
        l=(-dx*.5-dy*.9)/r
        t=lo+gl*hi+l*2.0+(nz-.5)*.8+g.uniform(-.25,.25)
        t=np.where((l<-.5)&(d>lim-1.6),t-1.3,t); t=np.where((l>.55)&(d>lim-1.5),t+.5,t)
        s.put(m,ramp,np.clip(t,.6,6))
def trunk(s,cx,y0,y1,w,seed=0):
    for y in range(y0,y1+1):
        k=(y-y0)/max(1,y1-y0); f=0 if k<.62 else ((k-.62)/.38)**2*w*.55
        a,b=int(round(cx-w/2-f)),int(round(cx+w/2+f))
        for x in range(a,b+1):
            u=(x-a)/max(1,b-a); t=4.2-u*3.4-(1.3 if k<.25 else 0)+(h2(x,y//3,seed)-.5)*1.2
            s.px(x,y,R['wood'][int(np.clip(round(t),0,6))])
def tree(seed,rx,ry,ramp='leaf',tw=6):
    w,h=int(rx*2+16),int(ry*2+26); s=S(w,h); cx=w/2-.5; cy=ry+5
    trunk(s,cx,int(cy+ry*.5),int(cy+ry+11),tw,seed)
    m0=s.a[...,3]>0
    puffs(s,cx,cy,rx,ry,ramp,seed)
    s.outline(R[ramp][0]); return s.crop()
def pine(seed,h=52,ramp='pine'):
    w=int(h*.78)|1; s=S(w+8,h+12); cx=(w+8)//2; g=random.Random(seed)
    trunk(s,cx-.5,h-8,h+7,5,seed)
    n=5
    for i in range(n-1,-1,-1):
        top=int(3+i*h*.155); bot=int(h*.33+i*h*.158); half=w*(.2+.076*i)
        for y in range(top,bot+4):
            k=(y-top)/(bot-top)
            for x in range(s.w):
                u=(x-cx)/half
                lim=k**.85
                tip=2.6*abs(math.sin((x-cx)*.62+i*1.3))-(abs(u)**2)*3.2
                if abs(u)>lim or y>bot+tip: continue
                t=1.1+k*2.3-u*1.5+(h2(x,(y+x//2)//2,seed+i)-.5)*1.5
                if k<.22 and i>0: t-=1.3
                if y>bot+tip-1.2: t+=.7
                s.px(x,y,R[ramp][int(np.clip(round(t),1,6))])
    s.outline(R[ramp][0]); return s.crop()
def bush(seed,rx,ry,ramp='leaf',fl=None):
    s=S(int(rx*2+12),int(ry*2+12)); cx,cy=s.w/2-.5,s.h/2-.5
    puffs(s,cx,cy,rx,ry,ramp,seed,pr=4.4)
    if fl:
        g=random.Random(seed)
        for _ in range(int(rx*1.1)):
            a=g.random()*6.283;q=math.sqrt(g.random())*.8; x,y=int(cx+math.cos(a)*rx*q),int(cy+math.sin(a)*ry*q-1)
            for i,j in((0,-1),(-1,0),(1,0),(0,1)): s.px(x+i,y+j,R[fl][5 if j<=0 and i<=0 else 4])
            s.px(x,y,R['gold'][4])
    s.outline(R[ramp][0]); return s.crop()
def boulders(s,m,ramp,seed,cw=15,ch=20,base=3.0,ylight=0.0,y0=0,y1=1):
    """보로노이 바위 면: 세로로 긴 덩어리"""
    g=random.Random(seed); ys,xs=np.where(m)
    if len(xs)==0: return
    pts=[]
    X0,X1,Y0,Y1=xs.min()-cw,xs.max()+cw,ys.min()-ch,ys.max()+ch
    j=0
    y=Y0
    while y<Y1:
        x=X0+(j%2)*cw/2
        while x<X1:
            pts.append((x+g.uniform(-.34,.34)*cw,y+g.uniform(-.3,.3)*ch,g.uniform(-.55,.55))); x+=cw
        y+=ch*.82; j+=1
    P=np.array(pts); px=xs[:,None]-P[None,:,0]; py=(ys[:,None]-P[None,:,1])*(cw/ch)
    d=np.sqrt(px**2+py**2)+0.06*cw*np.sin(ys[:,None]*.7+P[None,:,0]); o=np.argsort(d,1)[:,:2]; ii=np.arange(len(xs))
    f1,f2=d[ii,o[:,0]],d[ii,o[:,1]]
    lx=px[ii,o[:,0]]/(cw*.55); ly=py[ii,o[:,0]]/(cw*.55); jit=P[o[:,0],2]
    n=h2(xs//2,ys//2,seed)*.9-.45+(h2(xs//5,ys//3,seed+3)-.5)*.7
    t=base+jit-lx*.85-ly*1.05+n-ylight*(ys-y0)/(y1-y0)
    t=np.where(f2-f1<1.5,np.minimum(t-2.2,.9),t); t=np.where((f2-f1<3)&(f2-f1>=1.5)&(-lx-ly>.35),t+1.1,t)
    T=np.zeros(m.shape); T[ys,xs]=t; s.put(m,ramp,np.clip(T,0,6))
def rock(seed,rx,ry,ramp='stone'):
    s=S(int(rx*2+6),int(ry*2+6)); cx,cy=s.w/2-.5,s.h/2-.5
    th=np.arctan2(s.Y-cy,s.X-cx); g=random.Random(seed); p=g.random()*6
    q=np.hypot((s.X-cx)/rx,(s.Y-cy)/ry); m=q<=1+.07*np.sin(3*th+p)+.05*np.sin(5*th+p*2)
    nx,ny=(s.X-cx)/rx,(s.Y-cy)/ry; t=3.1-nx*1.5-ny*2.1+(h2(s.X//2,s.Y//2,seed)-.5)*1.0
    cr=np.abs(np.sin(nx*2.4+ny*1.6+p))<.09; t=np.where(cr,t-1.7,t)
    s.put(m,ramp,np.clip(t,.6,6)); s.outline(R[ramp][0]); return s.crop()

# ---------- 건축 ----------
def roof(s,pts,ramp,rh=5,tw=7,seed=1,lit=4.0,fall=1.5):
    m=s.poly(pts); ys,xs=np.where(m); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    j=(s.Y-y0)//rh; fy=(s.Y-y0)%rh; X=s.X-x0+(j%2)*(tw//2); i=X//tw; fx=X%tw
    t=lit-fall*(s.X-x0)/max(1,x1-x0)-.7*(s.Y-y0)/max(1,y1-y0)+(h2(i,j,seed)-.5)*1.1
    t=np.where(fy==0,t+.8,t); t=np.where(fy==rh-1,t-1.7,t); t=np.where(fx==0,t-1.0,t); t=np.where((fx==1)&(fy<rh-1),t+.5,t)
    t=np.where((fy==rh-2)&((fx==0)|(fx==tw-1)|(fx==1)),t-.9,t)
    s.put(m,ramp,np.clip(t,.4,6)); return m
def beam(s,x,y,w,h,ramp='wood',base=3.2,seed=0):
    m=s.rect(x,y,w,h)
    if w>=h: t=base+np.where(s.Y==y,1.2,0)-np.where(s.Y==y+h-1,1.3,0)+(h2(s.X//4,s.Y,seed)-.5)*.8
    else: t=base+np.where(s.X==x,1.1,0)-np.where(s.X==x+w-1,1.2,0)+(h2(s.X,s.Y//4,seed)-.5)*.8
    s.put(m,ramp,t); return m
def wall(s,x,y,w,h,kind='stone',seed=1,base=None):
    m=s.rect(x,y,w,h); u=(s.X-x)/w; v=(s.Y-y)/h
    if kind=='plaster':
        t=4.3-u*.9-v*.5+(noise(s.w,s.h,6,seed)-.5)*1.2+(h2(s.X,s.Y,seed)-.5)*.35; r='cream'
    elif kind in('stone','brick'):
        rh=5 if kind=='stone' else 4; tw=9 if kind=='stone' else 8; r='cream' if kind=='stone' else 'brick'
        j=(s.Y-y)//rh; fy=(s.Y-y)%rh; X=s.X-x+(j%2)*(tw//2)+(h2(j,0,seed)*3).astype(int); i=X//tw; fx=X%tw
        t=(3.7 if kind=='stone' else 3.1)-u*.9+(h2(i,j,seed)-.5)*1.5
        t=np.where(fy==0,t+.7,t); t=np.where((fy==rh-1)|(fx==0),t-1.5,t)
    elif kind=='grey':
        rh=6;tw=10;j=(s.Y-y)//rh; fy=(s.Y-y)%rh; X=s.X-x+(j%2)*(tw//2); i=X//tw; fx=X%tw; r='stone'
        t=3.7-u*.8+(h2(i,j,seed)-.5)*1.2; t=np.where(fy==0,t+.9,t); t=np.where((fy==rh-1)|(fx==0),t-1.8,t)
    elif kind=='plank':
        r='wood'; fx=(s.X-x)%6; i=(s.X-x)//6; t=3.3-u*.7+(h2(i,0,seed)-.5)*1.3+(h2(s.X,s.Y//5,seed)-.5)*.6
        t=np.where(fx==0,t-1.8,t); t=np.where(fx==1,t+.6,t)
    elif kind=='panel':
        r='steel'; fx=(s.X-x)%12; t=4.5-u*1.1-v*.4; t=np.where(fx==0,t-1.6,t); t=np.where(fx==1,t+.8,t)
    if base: t=t+base
    t=np.where(s.Y-y<3,t-1.5+.4*(s.Y-y),t)
    s.put(m,r,np.clip(t,0,6)); return m
def window(s,x,y,w,h,glow='gold',arch=False,sill=True,frame='wood'):
    m=s.rect(x,y,w,h)
    if arch: m=m&~(s.rect(x,y,1,1)|s.rect(x+w-1,y,1,1))
    fr=dil8(m); s.flat(dil(fr)&~fr,OUT); s.put(fr&~m,frame,np.where((s.X<=x)|(s.Y<y),4.6,2.8))
    t=5.2-(s.Y-y)/h*2.0-((s.X-x)/w)*.8
    s.put(m,glow,t,glow=True)
    bars=m&((s.X==x+w//2)|(s.Y==y+h//2-(0 if h<12 else 1))); s.put(bars,frame,2.4)
    if w>=7:
        for i,(a,b) in enumerate(((0,0),(1,0),(0,1))): s.px(x+a,y+b,(255,255,250),True)
    if sill:
        q=s.rect(x-2,y+h+1,w+4,2); s.put(q,'cream',np.where(s.Y==y+h+1,5,2.6)); s.flat(s.rect(x-2,y+h+3,w+4,1),OUT)
def door(s,x,y,w,h,ramp='wood',step=True):
    m=s.rect(x,y,w,h)&~(s.rect(x,y,2,1)|s.rect(x+w-2,y,2,1)|s.rect(x,y,1,2)|s.rect(x+w-1,y,1,2))
    fr=dil8(m); s.flat(dil(fr)&~fr,OUT); s.put(fr&~m,'cream',np.where(s.X<x,5,3.2))
    fx=(s.X-x)%3; s.put(m,ramp,np.where(fx==2,1.6,3.3-(s.Y-y)/h*.6+np.where(fx==0,.8,0)))
    s.put(s.rect(x,y+4,w-1,1)|s.rect(x,y+h-5,w-1,1),'steel',1.2)
    s.px(x+w-3,y+h//2,R['gold'][5]); s.px(x+w-3,y+h//2+1,R['gold'][2])
    if step:
        q=s.rect(x-3,y+h,w+6,3); s.put(q,'stone',np.where(s.Y==y+h,5.4,3.2)); s.flat(s.rect(x-3,y+h+3,w+6,1),OUT)
def chimney(s,x,y,w,h):
    m=wall(s,x,y,w,h,'grey',seed=x); s.edge(m); c=s.rect(x-1,y-3,w+2,3); s.put(c,'stone',np.where(s.Y==y-3,5,2.6)); s.edge(c)
    s.flat(s.rect(x+2,y-3,w-4,1),(40,30,44))
def flowers(s,x,y,w,seed=0,box=True):
    g=random.Random(seed+x*7)
    if box: q=s.rect(x,y,w,4); s.put(q,'wood',np.where(s.Y==y,4.4,2.6)); s.flat(s.rect(x,y+4,w,1),OUT)
    for k in range(x,x+w):
        s.px(k,y-1,R['leaf'][3+(k%2)]); 
        if g.random()<.6: s.px(k,y-2,R['leaf'][4])
    for k in range(x+1,x+w-1,3):
        c=g.choice(['pink','gold','red','violet','cream']); s.px(k,y-3,R[c][5]); s.px(k-1,y-2,R[c][4]); s.px(k+1,y-2,R[c][4]); s.px(k,y-2,R['gold'][5])
def cyl(s,x,y,w,h,ramp='steel',cap=4,bands=(),base=0):
    """원통 탱크/탑"""
    u=(s.X-x+.5)/w; body=s.rect(x,y,w,h)
    prof=np.interp(u,[0,.12,.3,.45,.7,.9,1],[2.4,4.2,5.6,4.6,3.2,2.0,2.4])+base
    bot=s.ell(x+w/2-.5,y+h-1,w/2,cap); s.put(bot,ramp,prof-.6); s.put(body,ramp,prof)
    for by in bands:
        q=body&(np.abs(s.Y-by-np.sqrt(np.clip(1-((u-.5)*2)**2,0,1))*cap*.8)<1.1); s.put(q,ramp,prof-1.6)
    top=s.ell(x+w/2-.5,y,w/2,cap); s.put(top,ramp,4.8-u*1.3+base)
    s.put(top&~s.ell(x+w/2-.3,y+.6,w/2-1.2,cap-1),ramp,5.9+base)
    m=body|bot|top; s.edge(m); return m
def pipe(s,pts,w=3,ramp='steel'):
    s.flat(s.line(pts,w+2),OUT)
    for k,(dw,t) in enumerate(((w,2.4),)): s.put(s.line(pts,w),ramp,t)
    s.put(s.line([(a-0,b-0) for a,b in pts],1),ramp,5)
def ivy(s,x,y,rx,ry,seed):
    """벽을 타고 오르는 담쟁이: 아래가 넓고 위로 갈수록 성긴 잎"""
    g=random.Random(seed); y1=y+ry
    for k in range(int(rx*ry*2.6)):
        v=g.random()**1.25; yy=int(y1-v*ry*2); sp=rx*(1-.62*v)*(1+.25*math.sin(v*9+seed)); xx=int(x+g.gauss(0,sp*.5))
        if abs(xx-x)>sp+1: continue
        t=2.4+(-(xx-x)/rx)*.9+g.uniform(-.9,1.1)+v*.8
        for i,j,d in ((0,0,1),(1,0,.3),(0,1,-.9),(1,1,-1.3)): 
            if 0<=xx+i<s.w and 0<=yy+j<s.h and s.a[yy+j,xx+i,3]: s.px(xx+i,yy+j,R['leaf'][int(np.clip(round(t+d),0,6))])
def lampglow(s,x,y):
    s.flat(s.rect(x-1,y-1,4,5),OUT); s.put(s.rect(x,y,2,3),'gold',5,glow=True); s.flat(s.rect(x-1,y-2,4,1),OUT)
