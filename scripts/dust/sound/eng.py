"""연주 엔진: 녹음을 골라 음높이를 맞추고, 사람이 치는 것처럼 시간과 세기를 흔들고, 방 울림을 더한다"""
import numpy as np, json, re, zlib, subprocess, os
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from smp import load, onset, V, SR
T=json.load(open('tune.json'))
for r in T['glk']: r[1]=[k for k in(79,84,91,96,103,108)][['G4','C5','G5','C6','G6','C7'].index(re.search(r'_([GC]\d)',r[0])[1])];r[3]=0
VELS={'pp':.25,'p':.3,'mp':.4,'mf':.55,'f':.9,'1':.3,'2':.6,'3':.85,'4':1.}
PCN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def N(n):
    if isinstance(n,(int,float)): return n
    m=re.match(r'([A-G])([#b]?)(-?\d)',n); return PCN[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)
_raw={};_pit={}
def raw(p):
    if p not in _raw:
        a=load(V+p); a=a[onset(a,.015):].copy(); a-=a.mean(0)
        m=np.sqrt(np.maximum(0,uniform_filter1d((a**2).mean(1),int(.12*SR)))); a/= (m[:int(2.5*SR)].max()+1e-9)
        if len(a)>16*SR: a=a[:16*SR]
        # 고음 보간 손실을 줄이려고 2배로 올려 둠
        _raw[p]=resample_poly(a,2,1,axis=0).astype(np.float32)
        import smp; smp._c.pop(V+p,None)
    return _raw[p]
_ris={}
def rise(p):
    if p not in _ris:
        a=raw(p)[:int(1.2*SR)]; m=np.sqrt(np.maximum(0,uniform_filter1d((a**2).mean(1),int(.02*SR)))); _ris[p]=min(.14,np.argmax(m>.5*m.max())/(2*SR))
    return _ris[p]
def pitched(p,ratio,n):
    k=(p,round(ratio,5)); a=raw(p); m=int(min(n,(len(a)-4)/(2*ratio)))
    if k in _pit and len(_pit[k])>=m: return _pit[k][:m]
    x=np.arange(m)*2*ratio; i=x.astype(np.int64); f=(x-i)[:,None].astype(np.float32); i=np.maximum(i,1)
    y0,y1,y2,y3=a[i-1],a[i],a[i+1],a[i+2]
    o=y1+.5*f*(y2-y0+f*(2*y0-5*y1+4*y2-y3+f*(3*(y1-y2)+y3-y0)))
    _pit[k]=o; return o
class Mix:
    def __init__(s,dur,seed=1,loop=None):
        s.n=int((dur+15)*SR); s.dry=np.zeros((s.n,2),np.float32); s.wet=np.zeros((s.n,2),np.float32); s.far=np.zeros((s.n,2),np.float32)
        s.rng=np.random.default_rng(seed); s.loop=int(loop*SR) if loop else None; s.last={}
    def put(s,a,t,g=1,pan=0,wet=.3,far=0):
        i=int(t*SR)
        if i<0: i=i+s.loop if s.loop else 0
        a=a[:max(0,s.n-i)]; th=(pan+1)*np.pi/4; G=np.array([np.cos(th),np.sin(th)],np.float32)*1.414*g
        # 좌우 위치는 녹음의 폭을 조금 남긴 채로
        m=a.mean(1,keepdims=True); b=(a*.55+m*.45)*G
        s.dry[i:i+len(a)]+=b*(1-far); s.wet[i:i+len(a)]+=b*wet; s.far[i:i+len(a)]+=b*far
    def note(s,ins,n,t,d,v=.6,pan=0,g=1,wet=.3,far=0,rel=None,atk=.0,leg=0,hum=.008,skip=0,sw=0,lp=None):
        """ins 악기, n 음, t 시작(초), d 길이, v 세기(0~1), sw>0 이면 점점 세게, sw<0 이면 점점 여리게"""
        r=s.rng; n=N(n); v=float(np.clip(v*(1+r.normal(0,.045)),.05,1)); t=t+r.normal(0,hum)
        L=T[ins]; best=min(abs(q[1]-n) for q in L); C=[q for q in L if abs(q[1]-n)<=best+.1]
        dv=min(abs(VELS.get(q[2],.5)-v) for q in C); C=[q for q in C if abs(VELS.get(q[2],.5)-v)<=dv+.01]
        c=[q for q in C if q[0]!=s.last.get((ins,n))] or C; q=c[int(r.integers(len(c)))]; s.last[(ins,n)]=q[0]
        cents=(n-q[1])*100-q[3]+r.normal(0,2.2); ratio=2**(cents/1200)
        rel=rel if rel is not None else REL.get(ins,.3)
        m=int((d+rel*4)*SR); a=pitched(q[0],ratio,m+int(skip*SR))[int(skip*SR):].copy()
        if len(a)<m and ins in SUS: # 짧은 녹음은 같은 음을 겹쳐 이어 붙임(활 바꿈)
            while len(a)<int((d+rel)*SR):
                b=pitched(q[0],ratio,m)[int(.25*SR):]; x=int(.45*SR)
                if len(a)<x*2 or len(b)<x*2: break
                w=np.linspace(0,1,x)[:,None]; a=np.concatenate([a[:-x],a[-x:]*np.sqrt(1-w)+b[:x]*np.sqrt(w),b[x:]])
        e=np.ones(len(a),np.float32); k=int(d*SR)
        if k<len(a): e[k:]=np.exp(-np.arange(len(a)-k)/(rel*SR))
        z=int(max(atk,.012 if leg or skip else .001)*SR); z=min(z,len(a)); e[:z]*=np.sin(np.linspace(0,np.pi/2,z))**2
        if sw:
            u=np.clip(np.arange(len(a))/max(1,k),0,1); e*=(1-abs(sw)+abs(sw)*(u if sw>0 else 1-u))**1.3
        # 활과 관악기는 소리가 차오르는 만큼 미리 시작해 박에 맞춤
        t-=rise(q[0])*.8
        a*=e[:,None]; f=min(600,len(a)); a[-f:]*=np.linspace(1,0,f)[:,None]
        if lp: a=sosfilt(butter(2,lp,fs=SR,output='sos'),a,axis=0)
        s.put(a,t,g*GN.get(ins,1)*(.12+.88*v**1.35),pan,wet,far)
    def seq(s,ins,txt,t,bpm,v=.6,**k):
        """'E5:1 D5:1 A4:2 -:1 C4+E4+G4:2!'  박 단위. ! 는 세게, ? 는 여리게, ~ 는 다음 음과 이어서"""
        b=60/bpm
        for w in txt.split():
            if w=='|': continue
            nm,ln=w.split(':'); vv=v
            while ln[-1] in '!?~.':
                c=ln[-1]; ln=ln[:-1]; vv=vv*1.28 if c=='!' else vv*.72 if c=='?' else vv
                if c=='.': k2='st'
            d=eval(ln) if '/' in ln else float(ln)
            if nm!='-':
                for q in nm.split('+'): s.note(ins,q,t,d*b*(1.04 if k.get('leg') else .94),vv,**k)
            t+=d*b
        return t
    def hit(s,path,t,g=1,pan=0,wet=.3,far=0,rate=1,dur=None,rev=0,lp=None,hp=None,hum=.004,atk=0):
        a=pitched(path,rate,int((dur or 14)*SR)).copy()
        if rev: a=a[::-1].copy()
        if lp: a=sosfilt(butter(2,lp,fs=SR,output='sos'),a,axis=0)
        if hp: a=sosfilt(butter(2,hp,'high',fs=SR,output='sos'),a,axis=0)
        if dur: f=int(min(.25,dur*.4)*SR); a[-f:]*=np.linspace(1,0,f)[:,None]**2
        if atk: z=int(atk*SR);a[:z]*=np.linspace(0,1,z)[:,None]**2
        s.put(a.astype(np.float32),t+s.rng.normal(0,hum),g,pan,wet,far)
    def out(s,room='hall',wet=1,tail=True):
        o=s.dry+conv(s.wet,room)*wet+conv(s.far,'far')*1.25*wet
        if s.loop: # 끝의 울림을 처음으로 감아 이음새를 없앰
            L=s.loop; p=o[:L].copy(); q=o[L:]
            while len(q): m=min(L,len(q)); p[:m]+=q[:m]; q=q[m:]
            return p
        return o
SUS={'vcs','vct','vas','vat','vns','vnt','sv','cbs','cbn','cbt','hn','hnm','tb','tu','cl','fl','bn','ob','orgq','orgp','orgl'}
REL={'pno':.22,'harp':.7,'vcs':.28,'vct':.22,'vas':.26,'vat':.22,'vns':.26,'vnt':.22,'sv':.22,'cbs':.3,'cbn':.3,'cbt':.25,'hn':.2,'hnm':.18,'tb':.18,'tu':.18,'cl':.14,'fl':.14,'bn':.14,'ob':.14,'orgq':.18,'orgp':.25,'orgl':.2,'mar':.8,'xyl':.6,'glk':1.6,'cbp':.5,'vcp':.45,'vnp':.35,'vcc':.2,'vac':.18,'vnc':.18,'cbc':.22}
GN={'pno':1.,'harp':.8,'cbs':1.1,'cbn':1.1,'glk':.35,'xyl':.35,'mar':.8,'cl':.6,'fl':.55,'ob':.5,'bn':.7,'sv':.6,'vns':.6,'vas':.7,'vcs':.8,'hn':.75,'hnm':.6,'tb':.75,'tu':.85,'orgq':.5,'orgl':.55,'orgp':.8,'vnt':.55,'vat':.6,'vct':.7,'cbt':.9,'vnp':.6,'vcp':.8,'cbp':1.1,'vnc':.6,'vac':.65,'vcc':.8,'cbc':1.,'hns':.75,'tbs':.75,'tus':.85,'cls':.6,'bns':.7}
_ir={}
def ir(kind):
    if kind in _ir: return _ir[kind]
    rt,pre,bright,early={'hall':(2.1,.022,1.,.8),'far':(3.6,.045,.55,.25),'room':(.75,.007,.9,1.),'close':(.45,.004,.7,1.)}[kind]
    r=np.random.default_rng({'hall':3,'far':5,'room':7,'close':9}[kind]); n=int((rt*1.25+pre)*SR); o=np.zeros((n,2)); t=np.arange(n)/SR
    bands=[(60,160,1.12),(160,400,1.08),(400,1000,1.),(1000,2500,.86),(2500,5500,.6),(5500,11000,.36)]
    for i,(a,b,k) in enumerate(bands):
        sos=butter(2,[a,b],'band',fs=SR,output='sos'); w=r.normal(0,1,(n,2)); w[:,1]=.25*w[:,0]+.97*w[:,1]; w=sosfilt(sos,w,axis=0); w/=np.sqrt((w**2).mean())
        o+=w*np.exp(-6.9*t/(rt*k))[:,None]*[.55,.8,1.,.75,.42,.18][i]*(bright if i>2 else 1)
    b=np.clip(t/(.03 if kind in('room','close') else .07),0,1)[:,None]; o*=.35+.65*b
    p=int(pre*SR); o=np.concatenate([np.zeros((p,2)),o])[:n]
    for _ in range(14 if early>.5 else 6):
        d=int((pre+r.uniform(.002,.06 if kind!='room' else .025))*SR); c=int(r.integers(2)); o[d,c]+=r.choice([-1,1])*early*r.uniform(2,7)*np.exp(-d/SR/.04)
    o/=np.sqrt((o**2).sum(0)).mean(); _ir[kind]=o; return o
def conv(x,kind):
    if not np.any(x): return 0
    h=ir(kind); return np.stack([fftconvolve(x[:,c],h[:,c])[:len(x)] for c in(0,1)],1)
def shelf(a,lo=0,hi=0,f1=140,f2=2600):
    L=sosfilt(butter(1,f1,fs=SR,output='sos'),a,axis=0); H=sosfilt(butter(1,f2,'high',fs=SR,output='sos'),a,axis=0)
    return a+L*(10**(lo/20)-1)+H*(10**(hi/20)-1)
def limit(a,ceil=.89):
    pk=np.abs(a).max(1); w=int(.004*SR); m=maximum_filter1d(pk,w*2+1,mode='wrap'); g=np.minimum(1,ceil/(m+1e-9)); g=uniform_filter1d(g,w*2+1,mode='wrap'); return a*g[:,None]
def lufs(a):
    b=sosfilt(butter(2,60,'high',fs=SR,output='sos'),a,axis=0); b=shelf(b,0,4,f2=1600); w=int(.4*SR); e=uniform_filter1d((b**2).sum(1),w)[w//2::w//4]; l=-.691+10*np.log10(e+1e-12); l=l[l>-70]
    if not len(l): return -99
    m=-.691+10*np.log10(np.mean(10**((l[l>-70]+.691)/10))); l=l[l>m-10]; return -.691+10*np.log10(np.mean(10**((l+.691)/10)))
def save(a,name,br=96,mono=False):
    r=np.random.default_rng(0); a=np.clip(a,-1,1).astype(np.float32)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-']+(['-ac','1'] if mono else [])+['-c:a','libmp3lame','-b:a',f'{br}k','-ar','44100',name],input=a.tobytes(),check=True)
