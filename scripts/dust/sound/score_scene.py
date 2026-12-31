"""Dust of Mind 배경음악. 하나의 주제 선율(E-D-A / C-Bb-F / G-A-C …)을 모든 곡이 나눠 가짐.
주제는 늘 C5 에서 끊기고, 마지막 곡에서만 F5 로 끝난다."""
import sys, os, time
from eng import *
P='VSCO 1 Percussion/'; PR='Percussion/'; M1='Miscellania Raw/Misc 1/'; GO=P+'varMetal/Gong/'; CY=P+'varMetal/Cymbals/susp/'; GI=P+'drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_'; ME=P+'varMetal/various/'; WO=P+'varWood/'
OUT='../../../game/dust/audio/'; os.makedirs(OUT,exist_ok=True)
REL_={'a':0,'b':-1.5,'c':-1}
def bands(a):
    X=np.abs(np.fft.rfft(a.mean(1)))**2; f=np.fft.rfftfreq(len(a),1/SR); E=[X[(f>=l)&(f<h)].sum() for l,h in((30,90),(90,250),(250,700),(700,2000),(2000,5500),(5500,14000))]; t=sum(E); return '/'.join(f'{10*np.log10(e/t+1e-9):.0f}' for e in E)
class Trk:
    """여러 층을 함께 쓰는 곡. 층은 같은 길이로 저장해 게임에서 겹쳐 재생"""
    def __init__(s,name,bpm,beats,names='a',seed=1,room='hall',rub=0,phr=16,loop=True):
        s.name,s.bpm,s.beats,s.room=name,bpm,beats,room; s.L=beats*60/bpm; s.rub,s.phr=rub,phr
        s.m={k:Mix(s.L,seed+i*7,s.L if loop else None) for i,k in enumerate(names)}
        # 프레이즈 끝에서 조금 늦추고 다음 첫머리에서 되찾는 시간표
        g=np.arange(0,beats+16,1/32); r=1+rub*(np.cos(2*np.pi*((g%phr)/phr))*.5+.5)**3+rub*.35*np.sin(2*np.pi*g/phr*2)
        c=np.concatenate([[0],np.cumsum(r)[:-1]])/32; k=c[int(beats*32)]/beats; s.g,s.c=g,c/k*60/bpm
    def t(s,b): return float(np.interp(b,s.g,s.c))
    def n(s,k,ins,n,b,d,v=.6,**o): t=s.t(b); s.m[k].note(ins,n,t,s.t(b+d)-t,v,**o)
    def q(s,k,ins,txt,b,v=.6,ped=0,**o):
        """ped: 이 박자 단위마다 페달을 갈아 그때까지 울림"""
        for w in txt.replace('|',' ').split():
            nm,ln=w.split(':'); vv=v
            while ln[-1] in '!?': vv*=1.3 if ln[-1]=='!' else .7; ln=ln[:-1]
            d=eval(ln)
            if nm!='-':
                e=(np.floor((b+1e-6)/ped)+1)*ped-b if ped else d*(1.05 if o.get('leg') else .95)
                for i,x in enumerate(nm.split('+')): s.n(k,ins,x,b+i*(.012 if ped else 0),max(e,d*.95),vv,**o)
            b+=d
        return b
    def h(s,k,path,b,g=1,**o): s.m[k].hit(path+('' if path.endswith('.wav') else '.wav'),s.t(b),g,**o)
    def done(s,target=-19,br=88,lo=0,hi=5,fade=0,rel=None):
        S={k:shelf(m.out(s.room),lo,hi) for k,m in s.m.items()}
        if len(S)>1: # 층마다 정한 크기 차이로 맞춤
            l0=lufs(S['a']); S={k:v*10**((l0+(rel or REL_).get(k,0)-lufs(v))/20) for k,v in S.items()}
        A=sum(S.values())
        if fade: # 이어 돌지 않는 곡
            n=int((s.L+fade)*SR); S={k:v[:n]*np.clip((n-np.arange(n))/(fade*SR),0,1)[:,None]**1.5 for k,v in S.items()}; A=sum(S.values())
        g=10**((target-lufs(A))/20); A=np.tanh(A*g*1.05)/1.05*0+A*g; pk=np.abs(A).max(1); w=int(.005*SR); mx=maximum_filter1d(pk,2*w+1,mode='wrap'); G=uniform_filter1d(np.minimum(1,.84/(mx+1e-9)),2*w+1,mode='wrap')[:,None]
        info=[]
        for k,v in S.items():
            v=v*g*G; nm=s.name+('_'+k if len(S)>1 else ''); np.save(f'/tmp/au_{nm}.npy',v.astype(np.float32)); info.append(f'{k}:{lufs(v):.1f}')
            x=v if fade else np.concatenate([v[-int(.25*SR):],v,v[:int(.25*SR)]]); save(x,OUT+nm+'.mp3',br)
        print(f'{s.name:7s} {s.L:6.2f}s sum {lufs(A*G):.1f} LUFS peak {np.abs(A*G).max():.2f} bands {bands(A*G)} limit {20*np.log10(G.min()):.1f}dB', ' '.join(info),flush=True)
TH_A='E5:1 D5:1 A4:2 | C5:1 Bb4:1 F4:2 | G4:1 A4:1 C5:2 | -:4'
TH_B='E5:1 D5:1 A4:1.5 G4:.5 | Bb4:1 A4:1 D4:2 | E4:1 F4:1 A4:2 | G4:4'
TH_C='F5:1.5 E5:.5 C5:2 | D5:1.5 C5:.5 A4:2 | Bb4:1 C5:1 D5:1 E5:1 | C5:4'
HAR=['D2+A2+F3','Bb1+F2+D3','G1+D2+Bb2','C2+G2+F3','D2+A2+F3','G1+D2+Bb2','Bb1+F2+D3','C2+G2+E3','A1+F2+C3','D2+A2+C3','G1+D2+Bb2','C2+G2+Bb2','D2+A2+F3','Bb1+F2+D3','G1+D2+Bb2','C2+G2+D3']
def title():
    s=Trk('title',58,64,'a',11,'room',rub=.16)
    pk=dict(ped=4,wet=.42,far=.06,g=1.0)
    s.q('a','pno',TH_A+' | '+TH_B+' | '+TH_C+' | '+TH_A,0,.34,**pk)
    for i,c in enumerate(HAR):
        a,b,d=c.split('+'); v=.2+.03*np.sin(i/16*3.14)
        if i in(3,15): s.n('a','pno',a,i*4,4,v*.8,wet=.5); s.n('a','pno',b,i*4+2,2,v*.6,wet=.5); continue
        s.q('a','pno',f'{a}:1 {b}:1 {d}:1 {b}:1?',i*4,v,**pk)
    # 뒤쪽 여덟 마디에 첼로가 낮게 겹침
    for i,(n,d) in enumerate([('C3',4),('D3',4),('Bb2',4),('G2',4),('A2',4),('D3',4),('Bb2',4),('G2',3)]): s.n('a','vcs',n,32+i*4,d,.3,g=.42,atk=.5,wet=.6,far=.3,leg=1,rel=.5)
    s.done(-22,hi=8)
def night():
    s=Trk('night',54,56,'a',21,'hall',rub=.08)
    for i,(a,b) in enumerate([('D1','A2'),('D1','Bb2'),('Bb1','F2'),('Bb1','D3'),('G1','D3'),('A1','E3'),('D1','A2')]):
        s.n('a','cbs',N(a)+12,i*8,8,.32,atk=1.2,rel=.9,wet=.5,far=.2,leg=1,g=.9); s.n('a','vcs',b,i*8+2,6,.28,atk=1.,rel=.8,sw=.3,wet=.6,far=.35,g=.5,leg=1)
    for b,n in [(4,'E5'),(5.5,'D5'),(20,'E5'),(21.5,'D5'),(23,'A4'),(36,'G4'),(37.2,'A4'),(38.6,'C5'),(52,'E5')]: s.n('a','pno',n,b,3.5,.24,wet=.5,far=.5,g=.8,lp=3200)
    for b,n in [(12,'A5'),(28,'F5'),(44,'E5')]: s.n('a','harp',n,b,4,.3,wet=.5,far=.6,g=.7,pan=.3)
    s.q('a','hnm','D4:3? C4:1? A3:4?',28,.3,atk=.2,wet=.5,far=.7,g=.45,leg=1,pan=-.3)
    s.h('a',GO+'gong_hit_pppp',0,.05,wet=.4,far=.5,dur=9)
    s.done(-24,hi=8)
def hub():
    s=Trk('hub',56,64,'abc',31,'hall',rub=.1)
    B=['D1','D1','Bb0','G0','D1','Bb0','G0','A0']
    for i,a in enumerate(B):
        n=N(a)+12; n=n if n>=28 else n+12
        s.n('a','cbn',n,i*8,8.3,.3,atk=1.3,rel=1,wet=.45,far=.25,leg=1,g=1.); 
        s.n('a','cbt',n+12,i*8+4,4,.22,atk=1.5,rel=.9,wet=.5,far=.5,g=.18)
    # 앞의 두세 음만 나오고 이어지지 못함
    for b,t,v in[(3,'E5:1 D5:1',.26),(18,'E5:1 D5:1 A4:3',.28),(35,'C5:1 Bb4:1',.24),(50,'G4:1 A4:1.4 C5:3',.27)]: s.q('a','pno',t,b,v,ped=64 if 0 else 4,wet=.5,far=.45,g=.95,lp=3800)
    s.h('a',CY+'susp_FX_scrape_2',28,.05,wet=.5,far=.6,rate=.5,dur=6); s.h('a',GO+'gong_scrape_1',58,.035,wet=.5,far=.6,rate=.6,dur=6)
    s.q('b','vcs','A2:4 D3:3 E3:1 | F3:4 D3:4 | D3:3 C3:1 Bb2:4 | G2:4 A2:4 | A2:2 D3:2 F3:4 | E3:2 D3:2 Bb2:4 | G2:2 A2:2 C3:4 | C3:3 E3:1 -:4',0,.36,atk=.28,leg=1,rel=.45,wet=.5,far=.2,g=.62)
    for i,c in enumerate(['D3 A3 D4 F4 A4 F4 D4 A3','D3 A3 C4 E4 A4 E4 C4 A3','Bb2 F3 Bb3 D4 F4 D4 Bb3 F3','G2 D3 G3 Bb3 D4 Bb3 G3 D3','D3 A3 D4 F4 A4 F4 D4 A3','Bb2 F3 Bb3 D4 A4 D4 Bb3 F3','G2 D3 A3 Bb3 F4 Bb3 A3 D3','A2 E3 A3 D4 E4 D4 A3 E3']):
        for j,n in enumerate(c.split()): s.n('c','harp',n,i*8+j,3,.3+.08*np.sin(j/7*3.14),wet=.4,far=.12,g=.55,pan=-.35)
    s.q('c','cl','-:16 | E4:2 D4:2 A3:4 | C4:2 Bb3:2 F3:4 | -:8 | E4:2 D4:2 A3:3 G3:1 | A3:2 Bb3:2 C4:4 | -:8',0,.34,atk=.12,leg=1,rel=.25,wet=.5,far=.2,g=.6,pan=.25)
    s.q('c','vas','F3:8 E3:8 D3:8 D3:8 F3:8 F3:8 D3:8 C#3:8',0,.26,atk=1.1,leg=1,rel=.7,wet=.5,far=.35,g=.4,pan=.2)
    s.done(-23,hi=8,rel={'a':0,'b':-2,'c':-3.5})
def drum(s,k,b,g,big=1): s.h(k,GI+('ff_1' if big else 'mf_1'),b,g,wet=.3,dur=4)
def bd(s,k,b,v,g=.5): s.h(k,PR+f'BDrumNewhit_v{v}_rr{1+int(b*2)%2}_Sum',b,g,wet=.35,dur=5)
def tim(s,k,n,b,v,g=.5,far=0):
    """팀파니 다섯 개의 실제 음에서 가까운 것을 골라 조율"""
    c=min(TIM,key=lambda q:abs(q[1]-N(n))); a=PR+f'Timpani/Timpani{c[0]}_Hit_v{v if not(c[0]==1 and v==4) else 3}_rr{1+int(b)%2}_Sum'; s.h(k,a,b,g,rate=2**((N(n)-c[1])/12),wet=.35,far=far,dur=5)
def timroll(s,k,n,b,d,g=.4):
    c=min(TIM,key=lambda q:abs(q[1]-N(n))); s.h(k,PR+f'Timpani/Rolls/Timpani{c[0]}_Roll_v{4 if c[0]==5 else 5}_rr1_Sum',b,g,rate=2**((N(n)-c[1])/12),wet=.35,dur=d,atk=d*.6)
TIM=[]
def timtune(): TIM[:]=[(1,41.5),(2,46.8),(3,49.5),(4,52.4),(5,54.6)] # 가죽의 으뜸 진동 실측
def b1():
    s=Trk('b1',74,64,'abc',41); R=['D','D','Bb','Bb','G','G','A','A','D','D','F','F','Eb','Eb','A','A']; F=['A','A','F','F','D','D','E','E','A','A','C','C','Bb','Bb','E','E']
    lo=lambda n,o=1: N(n+str(o)) if N(n+str(o))>=28 else N(n+str(o+1))
    for i,r in enumerate(R):
        b=i*4; drum(s,'a',b,.62); s.h('a',GI+'mf_1',b+1.5,.3,dur=3,wet=.3); drum(s,'a',b+2,.42,0)
        if i%4==3: s.h('a',GI+'f_1',b+3,.4,dur=3,wet=.3); s.h('a',GI+'ff_2',b+3.5,.5,dur=3,wet=.3)
        s.n('a','cbs',lo(r),b,4,.72,atk=.05,rel=.3,wet=.3,g=.95,leg=1); s.n('a','cbt',lo(r)+12,b,4,.4,wet=.35,g=.22,sw=.4)
        if i%2==0: s.n('a','tu',lo(r)+0 if lo(r)>=29 else lo(r)+12,b,3.4,.62,wet=.35,g=.5)
    for b,t in[(0,'E3:1.5 D3:.5 A2:4'),(8,'D3:1.5 C3:.5 F2:4'),(16,'Bb2:1.5 A2:.5 G2:4'),(24,'Bb2:1 A2:1 C#3:4'),(32,'E3:1.5 D3:.5 A2:4'),(40,'G3:1.5 F3:.5 C3:4'),(48,'F3:1.5 Eb3:.5 Bb2:4'),(56,'G2:1 A2:1 C#3:4')]: s.q('a','tb',t,b,.62,wet=.45,far=.1,g=.62,leg=1,pan=.25)
    for i,(r,f) in enumerate(zip(R,F)):
        b=i*4; x=lo(r,2); y=lo(f,2)+(12 if lo(f,2)<x else 0); pat=[(0,x,.95),(.5,x,.45),(1,x+12,.5),(1.5,y,.85),(2,x,.45),(2.5,x+12,.5),(3,x+13 if r in'DA' else x+14,.9),(3.5,y,.55)]
        for o,n,v in pat: s.n('b','vcc',n,b+o,.45,v,wet=.25,g=.72,pan=.28); s.n('b','cbc',n-12 if n-12>=28 else n,b+o,.45,v,wet=.22,g=.6,pan=.35)
        tim(s,'b',r+'2',b,4,.3); tim(s,'b',r+'2',b+2.5,3,.2); tim(s,'b',f+'2',b+3,3,.22)
    s.q('b','hn','A3:6 -:2 F3:6 -:2 D3:4 G3:2 -:2 E3:6 -:2 A3:6 -:2 C4:6 -:2 Bb3:6 -:2 A3:4 C#4:3 -:1',0,.6,wet=.5,far=.12,g=.5,sw=.45,pan=-.35)
    for i,(a,c) in enumerate(zip(['A5','A5','Ab5','F5','G5','Bb5','A5','G5','A5','D5','C5','A5','G5','Bb5','A5','C#5'],R)): s.n('c','vnt',a,i*4,4.1,.55+.03*(i%4),atk=.1,wet=.45,far=.1,g=.62,pan=-.45); s.n('c','vat',N(a)-(9 if i%3 else 8) if 0 else N(c+'4') ,i*4,4.1,.55,wet=.4,g=.5,pan=.1)
    for i in range(16):
        b=i*4; bd(s,'c',b,6,.42); bd(s,'c',b+2.5,4,.3); s.h('c',PR+'Anvil_Hit1_v2_Sum',b+3,.09,wet=.5,far=.2,pan=.5,dur=3)
        for o in(0,.75,1.5,3): s.n('c','hns',lo(R[i],3),b+o,.3,.8 if o==0 else .6,wet=.4,g=.34,pan=-.3); s.n('c','tbs',lo(F[i],2)+(0 if lo(F[i],2)>=40 else 12),b+o,.3,.75,wet=.4,g=.36,pan=.3)
        if i%4==3: s.h('c',CY+'susp_hit_softmall_roll2_cresc',b+1,.13,wet=.4,dur=3,pan=-.2); timroll(s,'c',F[i]+'2',b+2,2*60/74,.3)
    s.done(-17.5,lo=1)
def b2():
    s=Trk('b2',156,120,'abc',51,'room',rub=.03,phr=24)
    C=[('C#2','E3+G#3','B#4'),('C#2','E3+G#3','G#4'),('A1','C#3+F3','A4'),('A1','C#3+F3','F4'),('F#1','D#3+A3','A4'),('F#1','D#3+A3','F#4'),('G#1','B#2+F#3','D#4'),('G#1','D3+F#3','G#4')]
    C=[tuple(x.replace('B#4','C5').replace('B#2','C3') for x in c) for c in C]
    for r in range(5):
        for i,(b,ch,m) in enumerate(C):
            t=(r*8+i)*3; n=N(b); s.n('a','cbp',n if n>=28 else n+12,t,2,.62,wet=.3,g=.85,pan=.15)
            for q in ch.split('+'): 
                for o in(1,2): s.n('a','vcp' if q==ch.split('+')[0] else 'vnp',N(q)+(0 if N(q)>=36 else 12) if q==ch.split('+')[0] else max(55,N(q)+0),t+o,.8,.42 if o==1 else .34,wet=.35,g=.5,pan=-.3 if o==1 else .3)
    ME1='D#6:1 C#6:1 G#5:4 | C#6:1 B5:1 F5:4 | A5:1 G#5:1 D#5:4 | F#5:1 G#5:1 C6:4 |'
    for t,oc in((0,0),(48,0),(96,0)): s.q('a','glk',ME1,t,.55,wet=.5,far=.2,g=.62,pan=.2)
    for r,(v,j) in enumerate([(1,1),(2,2),(3,3),(4,1)]): s.h('a',M1+f'vibraring{v}',24*r+21,.09,wet=.6,far=.3,pan=(-1)**r*.5,dur=5)
    s.q('b','cl','G#4:3 G4:1 G#4:1 A4:1 | F4:4 E4:2 | D#4:2 E4:1 F#4:3 | G#4:2 F#4:2 D4:2 | C#5:3 C5:1 B4:1 Bb4:1 | A4:4 G#4:2 | F#4:2 A4:2 D#5:2 | D5:3 C5:3 |'*2+'G#4:3 G4:1 G#4:1 A4:1 | F4:4 E4:2 | D#4:2 E4:1 F#4:3 | G#4:6 |',0,.55,wet=.4,g=.62,leg=1,pan=-.2)
    AR=['C#4 E4 G#4 C5 G#4 E4','A3 C#4 F4 A4 F4 C#4','F#3 A3 D#4 F#4 D#4 A3','G#3 C4 D4 F#4 D4 C4']
    for r in range(20):
        for j,n in enumerate(AR[r%4].split()): s.n('b','harp',n,r*6+j,1.6,.5,wet=.35,g=.6,pan=-.45+.15*j); 
        for j in range(3): s.n('b','vnc',AR[r%4].split()[2+j%2],r*6+3+j*.5 if r%2 else r*6+3+j,.3,.4+.2*(j==0),wet=.3,g=.32,pan=.4)
    HI=['G#6','A6','F#6','G#6']
    for r in range(20): 
        s.n('c','sv',N(HI[r%4])-(12 if r%8>3 else 0),r*6,6.1,.5,atk=.35,leg=1,wet=.55,far=.2,g=.42,pan=.35,sw=.3); s.n('c','vct',N(C[(r*2)%8][0])+(12 if N(C[(r*2)%8][0])<36 else 0),r*6,6,.62,wet=.35,g=.62,pan=.3); 
        s.n('c','vat',AR[r%4].split()[2],r*6,6,.55,wet=.4,g=.42,sw=.5,pan=-.2); s.n('c','cbc',N(C[(r*2)%8][0]) if N(C[(r*2)%8][0])>=28 else 30,r*6,.5,.85,wet=.3,g=.8); 
        for o in(0,1.5,3,4,5): s.h('c',PR+f'Tumba-HitN_v{3 if o==0 else 2}_rr{1+int(o)%2}_Sum' if 0 else PR+f'Conga-HitN_v{3 if o==0 else 2}_rr{1+int(o)%2}_Sum',r*6+o,.17,wet=.3,pan=.2,rate=.72,dur=1.2)
        if r%4==3: s.h('c',CY+'susp_hit_softmall_roll1',r*6+1,.1,wet=.5,dur=2.2,pan=-.4); s.h('c',M1+'cymbgong_pp',r*6+6-.02 if r<19 else 0,.12,wet=.5,far=.2,dur=5)
    s.done(-18.5)
def b3():
    s=Trk('b3',150,112,'abc',61); # 7/8 32마디
    CH=['E','E','E','E','C','C','D','D','E','E','G','G','F','F','B','B']; Q={'E':'E4 B4 E4 F4 E4 B4 G4','C':'E4 C5 E4 G4 E4 C5 B4','D':'F#4 D5 F#4 A4 F#4 C5 A4','G':'D4 B4 D4 G4 D4 A#4 B4','F':'F4 C5 F4 A4 F4 E5 C5','B':'D#4 B4 D#4 F#4 C5 A4 F#4'}; RT={'E':28,'C':36,'D':38,'G':31,'F':29,'B':35}
    for i in range(32):
        c=CH[i%16]; b=i*3.5; r=RT[c]
        for j,n in enumerate(Q[c].split()): 
            ac=j in(0,2,4); s.n('a','vac',n,b+j*.5,.42,.82 if ac else .46,wet=.28,g=.66,pan=.25,hum=.005)
            if i>=16: s.n('b','vnc',N(n)+12 if j in(1,3,6) else n,b+j*.5,.42,.85 if ac else .5,wet=.3,g=.6,pan=-.4,hum=.005)
        for o,v in((0,.85),(1,.6),(2,.7)): s.n('a','cbc',r,b+o,.6,v,wet=.25,g=.8)
        if i%2==0: s.n('a','cbt',r+12,b,7,.5,sw=.6,wet=.35,g=.42)
        for o,v in((0,.85),(1,.55),(2,.7),(3,.5)): s.n('b','vcc',r+(12 if r<40 else 0)+(12 if r+12<36 else 0),b+o,.4,v,wet=.28,g=.62,pan=.35)
        bd(s,'b',b,5,.36); s.h('b',P+'drums/tenor/tenor_lower/'+TEN[(i*2)%len(TEN)],b+2,.2,wet=.3,pan=.3,dur=1.5)
        if i%4==1: s.h('a',M1+f'zap{1+i%14}',b+2,.05,wet=.5,far=.2,pan=.6*(-1)**(i//4),dur=2)
        if i%8==7: s.h('a',CY+'susp_FX_scrape_1',b,.08,wet=.5,far=.2,dur=3,pan=-.4)
        for o in((0,2) if i%2==0 else (0,1,2,3)): s.n('c','tbs',r+(12 if r+12>=34 else 24),b+o,.35,.82,wet=.35,g=.5,pan=.3); s.n('c','hns',r+(24 if r+24>=50 else 24)+7,b+o,.35,.78,wet=.35,g=.42,pan=-.35)
        for j in range(7): s.h('c',PR+f'Snare2-HitNS_v{3 if j in(0,4) else 1}_rr{1+j%2}_Sum',b+j*.5,.14 if j in(0,4) else .09,wet=.25,pan=-.1,dur=.8,hum=.006)
        if i%4==0: s.n('c','vnt',[88-5,84,86-4,81,83,86,84,87-4][i//4%8] if 0 else ['B5','C6','B5','A5','B5','D6','C6','D#6'][i//4],b,14.2,.66,atk=.15,sw=.35,wet=.4,far=.08,g=.62,pan=-.45)
    s.q('b','bn','B3:3.5 C4:3.5 B3:7 | G3:3.5 A3:3.5 F#3:7 | B3:3.5 E4:3.5 D4:7 | C4:3.5 A3:3.5 D#4:3.5 F#3:3.5 |',56,.7,wet=.4,g=.5,pan=.1,leg=1)
    s.q('a','fl','E5:1 D5:1 A5:5 | -:7 | C5:1 B4:1 G5:5 | -:7 |',14,.55,wet=.5,far=.3,g=.42,pan=-.3); s.q('a','fl','E5:1 D5:1 B5:5 | -:7 | G5:1 A5:1 C6:5 |',70,.6,wet=.5,far=.3,g=.42,pan=-.3)
    s.done(-17.5)
TEN=sorted(os.listdir(V+P+'drums/tenor/tenor_lower')); TEN=[t[:-4] for t in TEN if t.endswith('.wav')]
NMS=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B']
def tp(t,k): return ' '.join(w if w[0] in'-|' else (lambda n:f'{NMS[n%12]}{n//12-1}:'+w.split(':')[1])(N(w.split(':')[0])+k) for w in t.split())
def b4():
    s=Trk('b4',128,96,'abc',71,'room')
    RF=['E2:.5! F2:.5? G#2:.5 E2:.5? B2:.75! A2:.25? G#2:.5 F2:.5','E2:.5! E2:.5? F2:.5 G#2:.5 A2:.75! G#2:.25? F2:.5 D2:.5','E2:.5! F2:.5? G#2:.5 E2:.5? B2:.75! C3:.25? B2:.5 G#2:.5','A2:.5! G#2:.5? F2:.5 E2:.5 D2:.75! E2:.25? F2:.5 D2:.5']
    TR=[0,0,0,0,5,5,0,0]+[3,3,3,3,8,8,3,3]+[0,0,0,0,5,5,0,0]
    for i in range(24):
        b=i*4; tr=TR[i]
        for w in RF[i%4].split():
            nm,ln=w.split(':'); v=.72*(1.3 if '!' in ln else .7 if '?' in ln else 1); d=float(ln.rstrip('!?')); n=N(nm)+tr
            s.n('a','cbp',n if n<=59 else n-12,b,d,v,wet=.2,g=.85); s.n('a','vcc',n,b,d*.8,v*.9,wet=.22,g=.4,pan=.25)
            if n+0>=36: s.n('b','cbc',n,b,d*.8,v,wet=.22,g=.45,pan=.1)
            b+=d
        b=i*4
        for o,g,p in((0,.24,'LogDrumLo_MedM_v3'),(1.5,.17,'LogDrumHi_MedM_v2'),(2.25,.12,'LogDrumHi_MedM_v1'),(2.5,.2,'LogDrumLo_MedM_v2'),(3.5,.17,'LogDrumHi_MedM_v3')): s.h('a',PR+p+f'_rr{1+i%2}_Sum',b+o,g,wet=.25,pan=-.3,dur=1.5)
        for j in range(8): s.h('a',WO+f'maraca{1+(i+j)%5}',b+j*.5,.05 if j%2 else .085,wet=.15,pan=.45,dur=.5)
        s.h('b',PR+f'BrakeDrum1_Hammer_v{2 if i%2 else 3}_Sum',b+1,.13,wet=.35,pan=.35,dur=2); s.h('b',PR+'BrakeDrum1_Hammer_v2_Sum',b+3,.15,wet=.35,pan=.35,dur=2); bd(s,'b',b,5,.4); bd(s,'b',b+2.5,4,.32)
        for o in(.75,1.75,2.75,3.25): s.h('b',PR+f'Conga-HitN_v2_rr{1+int(o)%2}_Sum',b+o,.12,wet=.2,pan=-.4,dur=1)
        bd(s,'c',b,7,.34); s.h('c',PR+f'Anvil_Hit1_v{1+i%3}_Sum',b+(2 if i%2 else 3.5),.09,wet=.4,pan=.5,dur=2.5)
        for o in(0,.75,1.5,2.5): s.n('c','tbs',40+tr if 40+tr>=36 else 52+tr,b+o,.32,.85,wet=.3,g=.52,pan=.3); s.n('c','hns',56+tr if i%4<3 else 53+tr,b+o,.32,.8,wet=.3,g=.38,pan=-.35)
        for j in range(8): s.n('c','vnc',[76,77,80,77,83,80,77,76][j]+tr-(0 if 83+tr<=88 else 12),b+j*.5,.4,.75 if j%4==0 else .5,wet=.28,g=.48,pan=-.4)
        if i%8==7: s.h('b',WO+'vibraslap2',b+2,.12,wet=.35,pan=.5,dur=2.5); s.h('c',CY+'susp_hit_woodmall_roll_cresc',b,.14,wet=.4,dur=1.9)
        if i%8==3: s.h('a',WO+'vibraslap3',b+3,.09,wet=.4,pan=-.5,dur=2)
    SN='-:4 | E3:1.5 F3:.5 G#3:1 F3:1 | E3:2 D3:.5 E3:.5 F3:1 | E3:4 | A3:1.5 Bb3:.5 C#4:1 Bb3:1 | A3:3 G#3:.5 F3:.5 | E3:1 G#3:1 B3:1 C4:1 | B3:4 |'
    s.q('a','bn',SN,0,.72,wet=.35,g=.55,leg=1,pan=-.15); s.q('b','cl',tp(SN,15),32,.68,wet=.35,g=.5,leg=1,pan=-.15); s.q('a','bn',SN,64,.75,wet=.35,g=.5,leg=1,pan=-.15)
    for q_ in range(3): s.q('c','tb',tp('E3:3 F3:1 | G#3:4 | A3:3 G#3:1 | F3:4 | E3:6 -:2 | B2:4 E3:4 |',3 if q_==1 else 0),q_*32,.75,wet=.4,g=.42,leg=1,pan=.2)
    s.done(-17.5)
def b5():
    s=Trk('b5',72,64,'abc',81) # 한 박을 셋으로 나눔(12/8)
    K=[('C',0),('C',0),('Ab',8),('Ab',8),('E',4),('E',4),('C',0),('G',7),('C',0),('C',0),('Ab',8),('F',5),('Db',1),('Db',1),('G',7),('G',7)]; MN={'C':(0,3,7),'Ab':(0,3,7),'E':(0,3,7),'G':(0,4,7),'F':(0,3,7),'Db':(0,4,7)}
    for i,(k,st) in enumerate(K):
        b=i*4; a,c,e=MN[k]; r=36+st; low=r if r<=43 else r-12
        s.n('a','orgp',max(36,low),b,4.05,.7,wet=.35,g=.62,leg=1); s.n('a','cbs',low if low>=30 else low+12,b,4.05,.65,wet=.3,g=.6,leg=1)
        if low-12>=28: s.n('a','cbn',low-12,b,4.05,.7,wet=.3,g=.6,leg=1)
        for n in(r+12+a,r+12+c,r+12+e): s.n('a','orgq',n,b,4.02,.5,wet=.45,far=.1,g=.34,leg=1)
        P1=[0,2,1,2,3,2,1,2,4,2,1,2]; S0=[r+12+a,r+12+c,r+12+e,r+24+a,r+24+c]
        for j,x in enumerate(P1): s.n('a','mar',S0[x],b+j/3,.5,.72 if j%3==0 else .42,wet=.3,g=.62,pan=.5*np.sin(j/12*6.283),hum=.006)
        s.h('a',PR+'Anvil_Hit1_v3_Sum',b,.11,wet=.45,far=.1,dur=4,rate=.8); drum(s,'a',b,.5); drum(s,'a',b+2,.3,0)
        for j in range(12):
            n=[r+a,r+a,r+e,r+a,r+12+c,r+e][j%6]; s.n('b','vcc',n if n<=74 else n-12,b+j/3,.28,.85 if j%3==0 else .5,wet=.25,g=.62,pan=.3); s.n('b','vac',max(48,n+12),b+j/3,.28,.8 if j%3==0 else .48,wet=.25,g=.45,pan=-.05)
        tim(s,'b',['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][st]+'2',b,4,.32); tim(s,'b',['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][(st+7)%12]+'2',b+3,3,.22)
        for o in(1,2+2/3,3): s.h('b',PR+f'BrakeDrum1_Hammer_v{2 if o<3 else 1}_Sum',b+o,.1,wet=.35,pan=.4,dur=2)
        s.n('b','tu',low if low>=34 else low+12,b,1.7,.8,wet=.35,g=.6); s.n('b','tu',low if low>=34 else low+12,b+2,1.7,.65,wet=.35,g=.5)
        for n in(r+12+a,r+12+c,r+12+e,r+24+a): s.n('c','orgl',n,b,4.02,.7,wet=.45,g=.3,leg=1)
        s.n('c','vnt',r+36+c if r+36+c<=88 else r+24+c,b,4.05,.68,wet=.4,g=.5,pan=-.4); bd(s,'c',b,7,.4); bd(s,'c',b+2,5,.34)
        for j in(0,2,3,5,6,8,9,10,11): s.h('c',PR+f'Snare2-HitNS_v{3 if j%3==0 else 1}_rr{1+j%2}_Sum',b+j/3,.13 if j%3==0 else .08,wet=.3,dur=.8)
        if i%4==3: s.h('c',CY+'susp_hit_softmall_roll3_ff',b+1,.14,wet=.4,dur=2.5)
    s.q('c','hn','D4:1.5 C4:.5 G3:4 -:2 | Bb3:1.5 Ab3:.5 Eb3:4 -:2 | F#4:1.5 E4:.5 B3:4 -:2 | G3:1 Bb3:1 D4:4 -:2 | D4:1.5 C4:.5 G3:4 -:2 | Eb4:1.5 C4:.5 Ab3:4 -:2 | F4:1.5 Eb4:.5 Db4:4 -:2 | G3:1 B3:1 D4:5 -:1 |',0,.85,wet=.45,g=.78,leg=1,pan=-.3)
    s.q('b','tb','G3:4 Eb3:4 | Eb3:4 C3:4 | B2:4 G3:4 | Eb3:4 D3:4 | G3:4 Eb3:4 | Eb3:4 C3:4 | F3:4 Ab3:4 | B2:4 D3:4 |',0,.62,wet=.4,g=.42,leg=1,pan=.25,sw=.3)
    s.done(-17.5,lo=.5)
def b6():
    s=Trk('b6',108,80,'abc',91,'room')
    # 뒤따라오는 목소리가 두 마디 뒤에 같은 말을 되풀이함(돌림노래)
    SU='E5:.5 D5:.5 A4:1 C5:.5 B4:.5 F4:1 | F4:.5 A4:.5 D5:.5 F5:.5 E5:1 -:1 | A4:1 C5:.5 E5:.5 D5:.5 C5:.5 A4:1 | A4:.5 F4:.5 D4:1 G#4:.5 B4:.5 E5:1 | C5:1.5 B4:.5 A4:.5 G4:.5 F4:1 | D5:.5 C5:.5 A4:1 B4:.5 A4:.5 G#4:1 | E5:1 -:1 F5:.5 E5:.5 C5:1 | D5:1 F5:1 E5:.5 D5:.5 B4:1 |'
    def tr(o): return ' '.join('|' if w=='|' else w if w[0]=='-' else re.sub(r'(\d):',lambda m:f'{int(m[1])+o}:',w) for w in SU.split())
    GR=[('A',45),('F',41),('D',38),('E',40)]
    for r in range(3): s.q('a','harp',SU if r<2 else ' '.join(SU.split('|')[:4]),r*32,.62,wet=.3,g=.85,pan=-.45)
    for b0 in(0,32,64):
        for ins,o,dl,k,g,p in(('vnp',0,0,'a',.42,-.45),('cls',-1,8,'a',.62,.45),('vnc',0,16,'b',.5,.1),('xyl',1,8,'b',.5,.5),('hns',-1,16,'c',.5,-.3),('vcc',-1,24,'c',.75,.35)):
            b=b0+dl
            for w in tr(o).split():
                if w=='|': continue
                nm,ln=w.split(':'); d=float(ln)
                if nm!='-' and b<b0+dl+32 and b<80: s.n(k,ins,nm,b,d*.8,.62,wet=.3,g=g,pan=p)
                b+=d
    for i in range(20):
        b=i*4
        for j,(k,n) in enumerate([GR[0],GR[1],GR[2],GR[3]] if i%2==0 or 1 else GR):
            pass
        ch=[('A',45,41)] if i%2==0 else [('D',38,40)]; x,y=ch[0][1],ch[0][2]
        s.n('a','cbp',x,b,1.5,.7,wet=.25,g=.8); s.n('a','cbp',y if y>=28 else y+12,b+2,1.5,.62,wet=.25,g=.8)
        for j in range(4): s.h('a',PR+f'Claves1_Hit_v{2 if j==0 else 1}_rr{1+j%2}_Sum',b+j,.07 if j else .1,wet=.3,pan=.0,dur=.6,hum=.001)
        for j in range(8): s.n('b','vcc',(x if j<4 else y)+(12 if j%2 else 0),b+j*.5,.35,.72 if j%4==0 else .42,wet=.25,g=.5,pan=.3)
        s.n('b','vas',{45:60,38:57}[x],b,2,.45,wet=.4,g=.4,leg=1); s.n('b','vas',{41:60,40:56}[y],b+2,2,.45,wet=.4,g=.4,leg=1)
        s.n('c','vnt',{45:76,38:77}[x],b,2.05,.7,wet=.4,g=.5,pan=-.4); s.n('c','vnt',{41:77,40:80}[y],b+2,2.05,.7,wet=.4,g=.5,pan=-.4); s.n('c','cbt',x-12 if x-12>=28 else x,b,2,.75,wet=.3,g=.55); s.n('c','cbt',y-12 if y-12>=28 else y,b+2,2,.75,wet=.3,g=.55)
        bd(s,'c',b,5,.38); 
        for o in(1,1.75,3,3.5): s.h('c',PR+f'Snare2-HitNS_v{3 if o in(1,3) else 1}_rr{1+int(o)%2}_Sum',b+o,.13,wet=.3,dur=.8)
        if i%5==4: s.h('c',CY+'susp_hit_softmall_roll2_cresc',b+1,.12,wet=.4,dur=1.7)
        s.h('b',P+'varMetal/triangle/1/'+TRI[i%len(TRI)],b+3,.03,wet=.4,pan=-.5,dur=2)
    s.done(-18.5)
TRI=[t[:-4] for t in sorted(os.listdir(V+P+'varMetal/triangle/1')) if t.endswith('.wav')]
def src():
    s=Trk('src',60,48,'abc',101)
    for i in range(24): bd(s,'a',i*2,4,.5); bd(s,'a',i*2+.36,2,.34)
    for i,(x,y) in enumerate([(38,39),(38,41),(36,38),(34,33),(38,39),(33,34)]): s.n('a','cbn',x if x>=28 else x+12,i*8,8.2,.6,atk=.6,wet=.35,leg=1,g=.9); s.n('a','cbt',y,i*8+2,6,.42,atk=.8,wet=.4,g=.3,sw=.5)
    for b,t in[(2,'E3:1 D3:1 A2:5'),(12,'C3:1 Bb2:1 F2:5'),(22,'G2:1 A2:1 C3:5'),(34,'E3:1 D3:1 A2:3 G2:3')]: s.q('a','pno',t,b,.5,ped=8,wet=.45,far=.15,g=.95)
    # 같은 말이 서로 다른 빠르기로 겹침
    ph=[('E5','D5','A4'),('C5','Bb4','F4'),('G4','A4','C5')]
    for o,sp,st,pan,v in((0,1,1.,-.6,.42),(12,.75,3.4,.6,.38),(0,1.5,6.2,0,.4),(12,.5,14.,-.3,.34)):
        b=st;i=0
        while b<46:
            for j,n in enumerate(ph[i%3]): s.n('b','pno',N(n)+o,(b+j*sp)%48,2.2,v,wet=.5,far=.35,g=.62,pan=pan)
            b+=sp*3+2.5;i+=1
    for i in range(6): s.n('b','vcs',[50,53,48,46,51,49][i],i*8,8.2,.55,atk=.5,sw=.5,wet=.4,leg=1,g=.6,pan=.3); s.n('b','vat',[63,64,61,62,63,64][i],i*8+4,4.2,.45,wet=.45,g=.42,sw=.6,pan=-.2)
    for i in range(12):
        b=i*4
        for q,n in enumerate([74,75,79,80,81,85][(i%3):(i%3)+3]): s.n('c','vnt',n,b,4.3,.72,wet=.45,g=.42,pan=-.5+.3*q,sw=.4)
        for n in([50,51,56] if i%2 else [53,54,48]): s.n('c','vat',n,b,4.3,.7,wet=.4,g=.4,pan=.1)
        s.n('c','tb',[41,40,43,38][i%4],b+1,3,.82,sw=.7,wet=.4,g=.6,pan=.35); s.n('c','hn',[57,58,54,60][i%4],b+1,3,.85,sw=.7,wet=.4,g=.6,pan=-.35); s.n('c','tu',[38,37,36,34][i%4],b,3.6,.8,wet=.4,g=.5)
        for j in range(8): s.n('c','cbc',[38,39,38,41,38,39,36,37][j],b+j*.5,.4,.85 if j%4==0 else .55,wet=.25,g=.55); s.n('c','vcc',[50,51,50,53,50,51,48,49][j],b+j*.5,.4,.8 if j%4==0 else .5,wet=.25,g=.5,pan=.3)
        if i%3==2: s.h('c',GO+'gong_roll_medium_f',b,.16,wet=.4,dur=4); s.h('c',CY+'susp_hit_softmall_roll2_cresc',b+1,.12,wet=.4,dur=3)
        bd(s,'c',b+2,6,.3)
    s.done(-18,lo=.5)
def mem():
    # 이른 기억: 아직 밝은 왈츠
    s=Trk('mem1',84,60,'a',111,'room',rub=.14,phr=12); C=['F2 C3 A3','D2 A2 F3','Bb1 F2 D3','C2 G2 E3']
    for i in range(20): x=C[i%4].split(); s.q('a','pno',f'{x[0]}:1 {x[1]}:1? {x[2]}:1?',i*3,.27,ped=3,wet=.4,g=.95)
    s.q('a','pno','E5:1 D5:1 A4:1 | C5:1 Bb4:1 F4:1 | G4:1 A4:1 C5:1 | D5:2 C5:1 | F5:1 E5:1 C5:1 | D5:1 C5:1 A4:1 | Bb4:1 C5:1 D5:1 | E5:3 |',0,.38,ped=3,wet=.42,g=1)
    s.q('a','cl','E4:1 D4:1 A3:1 | C4:1 Bb3:1 F3:1 | G3:1 A3:1 C4:1 | D4:2 C4:1 | F4:1 E4:1 C4:1 | D4:1 C4:1 A3:1 | Bb3:1 A3:1 G3:1 | C4:3 |',24,.4,leg=1,wet=.45,far=.1,g=.62,pan=.2,atk=.05); s.q('a','pno','-:3 A4:1 G4:2 | -:3 E4:1 F4:2 | -:3 A4:1 F4:2 | -:3 G4:3 | E5:1 D5:1 A4:1 | C5:1 Bb4:1 F4:1 | G4:1 A4:1 C5:4',24,.28,ped=3,wet=.42)
    s.done(-22,hi=8)
    # 가운데 기억: 첼로가 대신 말함
    s=Trk('mem2',60,48,'a',121,'room',rub=.14,phr=16); C=['D2 A2 F3 A3','Bb1 F2 D3 F3','G1 D2 Bb2 D3','A1 E2 C#3 E3','D2 A2 E3 A3','C2 G2 E3 G3','Bb1 F2 D3 A3','G1 D2 Bb2 F3','A1 E2 D3 E3','D2 A2 F3 E3','Bb1 F2 D3 F3','A1 E2 C#3 E3']
    for i,c in enumerate(C): x=c.split(); s.q('a','pno',' '.join(f'{n}:.5?' for n in(x[0],x[1],x[2],x[3],x[2],x[3],x[2],x[1])),i*4,.32,ped=4,wet=.4,g=.95)
    s.q('a','vcs','-:4 | E3:1 D3:1 A2:2 | C3:1 Bb2:1 F2:2 | G2:1 A2:1 C#3:2 | -:4 | E3:1 D3:1 A3:2 | G3:1 F3:1 D3:2 | Bb2:1 A2:1 G2:2 | A2:4 | -:2 A3:1 G3:1 | F3:1.5 E3:.5 D3:2 | E3:3 -:1',0,.45,leg=1,atk=.12,rel=.35,wet=.45,far=.05,g=.78,pan=.15)
    s.done(-22,hi=8)
    # 가까운 기억: 음이 거의 남지 않음
    s=Trk('mem3',52,40,'a',131,'room',rub=.12,phr=8)
    for i,(l,h) in enumerate([('D2','A3+E4'),('D2','A3+D4'),('Bb1','F3+D4'),('G1','D3+Bb3'),('A1','E3+C#4'),('D2','A3+E4'),('Bb1','F3+C4'),('G1','F3+A3'),('A1','D3+G3'),('A1','E3+G3')]): s.n('a','pno',l,i*4,4,.24,wet=.45,g=.95); s.q('a','pno',f'-:1 {h}:3',i*4,.24,ped=4,wet=.45,g=.9)
    s.q('a','pno','-:2 E5:1 D5:1 | -:4 | -:2 C5:1 Bb4:1 | -:4 | -:2 G4:1 A4:1 | -:4 | -:3 E5:1 | D5:4 | -:8',0,.27,ped=4,wet=.5,far=.1)
    s.q('a','sv','-:12 A4:4 G4:4 | A4:8 | -:4 F4:4 | E4:4',0,.3,leg=1,atk=.7,rel=.6,wet=.55,far=.35,g=.42,pan=-.2)
    s.done(-23,hi=8)
    # 일지: 같은 음을 날마다 찍음
    s=Trk('mem7',92,64,'ab',141,'room')
    H=['D','D','Bb','Bb','G','G','A','A','D','D','F','F','Bb','Bb','A','A']; Q={'D':(50,57,65),'Bb':(46,53,62),'G':(43,50,58),'A':(45,52,61),'F':(41,48,57)}
    for i,k in enumerate(H):
        b=i*4; a,c,e=Q[k]
        for j in range(8): s.n('a','pno',69,b+j*.5,.45,.34 if j%4==0 else .24,wet=.3,g=.8,hum=.004)
        s.n('a','pno',a-12,b,3.9,.36,wet=.35,g=.95); s.n('a','pno',e,b+2,1.9,.24,wet=.35)
        s.n('b','vcs',a if a>=36 else a+12,b,4.05,.5,leg=1,wet=.4,g=.55,pan=.3); s.n('b','vas',e if e>=48 else e+12,b,4.05,.42,leg=1,wet=.4,g=.42)
        for j in range(4): s.n('b','vcp',a,b+j,.8,.45,wet=.3,g=.45,pan=.3)
        s.n('b','vat',69,b,4,.4+.02*i,wet=.4,g=.3)
    s.q('a','pno','-:32 E5:2 D5:2 A4:4 | C5:2 Bb4:2 F4:4 | G4:2 A4:2 C5:4 |',0,.34,ped=4,wet=.4)
    s.done(-21,rel={'a':0,'b':-3})
def dawn():
    s=Trk('dawn',60,72,'a',151,'hall',rub=.13)
    for i in range(18):
        c=(['F2+C3+A3','F2+C3+G3']+[ 'D2+A2+F3','Bb1+F2+D3','G1+D2+Bb2','C2+G2+E3','D2+A2+F3','G1+D2+Bb2','Bb1+F2+D3','C2+G2+E3','A1+F2+C3','D2+A2+C3','G1+D2+Bb2','C2+G2+Bb2','D2+A2+F3','Bb1+F2+D3','G1+D2+Bb2','C2+G2+D3'])[i]; a,b,d=c.split('+')
        s.q('a','pno',f'{a}:.5 {b}:.5? {d}:.5 {b}:.5? {N(d)+ (0)}:.5 {b}:.5? {d}:.5 {b}:.5?'.replace(f'{N(d)}:',d+':'),i*4,.29,ped=4,wet=.4,g=.95)
    s.q('a','pno',TH_A+' | '+TH_B+' | '+TH_C+' | '+TH_A,8,.42,ped=4,wet=.42)
    lin=[('vcs','A2 Bb2 G2 G2 A2 Bb2 F2 G2 F2 A2 Bb2 G2 A2 Bb2 G2 G2'),('vas','F3 D3 D3 E3 F3 D3 D3 E3 C3+12 C3+12 D3 E3 F3 F3 D3 F3')]
    for i in range(16):
        if i<4: continue
        s.n('a','vcs',lin[0][1].split()[i],8+i*4,4.1,.36,leg=1,atk=.5,rel=.5,wet=.5,far=.1,g=.55,pan=.25); w=lin[1][1].split()[i]; n=N(w.split('+')[0])+(12 if '+' in w else 0); s.n('a','vas',n if n>=48 else n+12,8+i*4,4.1,.34,leg=1,atk=.6,rel=.5,wet=.5,far=.15,g=.42,pan=-.1)
        if i>=8: s.n('a','vns',[72,69,70,67,69,65,67,65][i-8]+0,8+i*4,4.1,.36,leg=1,atk=.6,rel=.5,wet=.5,far=.15,g=.42,pan=-.4)
    s.done(-21.5,hi=7)
    # 집: 끊기던 선율이 처음으로 끝까지 감
    s=Trk('home',62,104,'a',161,'hall',rub=.12,loop=False)
    s.q('a','pno','G4:1 A4:1 C5:2',0,.4,ped=4,wet=.45); s.n('a','pno','G2',0,4,.3,wet=.4); s.n('a','pno','C3',2,2,.26,wet=.4)
    s.n('a','pno','F5',4,4,.5,wet=.45); s.q('a','pno','F2:.5 C3:.5 A3:.5 C4:.5 F4:.5 C4:.5 A3:.5 C3:.5',4,.36,ped=4,wet=.42)
    PRG=['F2+C3+A3','E2+C3+G3','D2+A2+F3','Bb1+F2+D3','F2+C3+A3','C2+G2+E3','Bb1+F2+D3','C2+G2+E3','F2+C3+A3','E2+C3+G3','D2+A2+F3','Bb1+F2+D3','G1+D2+Bb2','C2+G2+E3','F2+C3+A3','F2+C3+A3']
    for i,c in enumerate(PRG):
        a,b,d=c.split('+'); s.q('a','pno',f'{a}:.5 {b}:.5 {d}:.5 {b}:.5? {d}:.5 {b}:.5? {d}:.5 {b}:.5?',8+i*4,.36 if i<14 else .28,ped=4,wet=.4)
        for j,n in enumerate((N(a)+12,N(b)+12,N(d)+12,N(d)+12+ (5 if 0 else 0))): s.n('a','harp',n,8+i*4+j*.5,3,.4,wet=.4,g=.42,pan=-.5) if i%2==0 else 0
        v=.42 if i<8 else .55 if i<13 else .4
        s.n('a','cbs',N(a) if N(a)>=28 else N(a)+12,8+i*4,4.1,v,leg=1,atk=.3,rel=.5 if i<15 else 1.8,wet=.4,g=.5); s.n('a','vcs',N(b),8+i*4,4.1,v,leg=1,atk=.3,rel=.5 if i<15 else 1.8,wet=.45,g=.5,pan=.3); s.n('a','vas',N(d)+(0 if N(d)>=48 else 12),8+i*4,4.1,v,leg=1,atk=.35,rel=.5 if i<15 else 1.8,wet=.45,g=.45)
    ML='A5:1.5 G5:.5 F5:2 | G5:1.5 F5:.5 E5:2 | F5:1 E5:1 D5:1 C5:1 | D5:3 C5:1 | F5:1.5 E5:.5 C5:2 | E5:1 D5:1 C5:2 | D5:1 C5:1 A4:1 Bb4:1 | G4:3 -:1 |'
    s.q('a','vns',ML,8,.42,leg=1,atk=.12,rel=.35,wet=.5,far=.08,g=.62,pan=-.35)
    s.q('a','vns','E5:1 D5:1 A5:2 | C6:1 Bb5:1 G5:2 | F5:1 E5:1 A5:2 | F5:2 D5:2 | G4:1 A4:1 Bb4:1 D5:1 | C5:2 E5:2',40,.58,leg=1,atk=.1,rel=.4,wet=.5,far=.08,g=.62,pan=-.35); s.q('a','hn','-:4 C4:4 A3:4 F3:3 G3:1 | Bb3:4 G3:4 | A3:8?',40,.5,leg=1,atk=.1,wet=.5,far=.2,g=.5,pan=-.2); s.q('a','fl','-:16 | -:4 | -:2 G5:1 A5:1 | C6:4 A5:4',40,.4,leg=1,wet=.5,far=.15,g=.42,pan=.3)
    s.n('a','vns','F5',64,7,.5,leg=1,atk=.1,rel=1.6,sw=-.5,wet=.5,far=.1,g=.62,pan=-.35)
    # 잔잔하게 가라앉음
    s.q('a','pno','E5:1 D5:1 A4:2 | C5:1 Bb4:1 F4:2 | G4:1 A4:1 C5:2 | F5:4 | -:4 | -:2 A4:1 C5:1 | F5:8',72,.33,ped=4,wet=.48); 
    for i,c in enumerate(['D2+A2+F3','Bb1+F2+D3','G1+D2+Bb2','F2+C3+A3','Bb1+F2+D3','C2+G2+E3','F2+C3+A3']): a,b,d=c.split('+'); s.q('a','pno',f'{a}:1 {b}:1? {d}:2?',72+i*4,.28,ped=4 if i<6 else 8,wet=.45); s.n('a','vcs',N(b),72+i*4,4.1,.3,leg=1,atk=.6,rel=.8,wet=.5,far=.2,g=.4,pan=.2)
    s.done(-20.5,hi=6,fade=6)
def bloom():
    """정화 순간"""
    s=Trk('bloom',60,11,'a',171,'hall',loop=False); m='a'
    for j,n in enumerate('C2 F2 A2 C3 F3 G3 A3 C4 D4 F4 G4 A4 C5 D5 F5 G5 A5 C6 F6'.split()): s.n(m,'harp',n,.02+j*.045,5,.6+.02*j,wet=.5,g=.62,pan=-.6+j*.06)
    for n,i,g in((29,'cbs',.8),(41,'vcs',.6),(48,'vcs',.55),(53,'vas',.5),(57,'vas',.45),(65,'vns',.5),(69,'vns',.5),(72,'vns',.45)): s.n(m,i,n,0.05,6.4,.55,atk=.5,rel=1.4,wet=.55,far=.12,g=g,pan={'cbs':0,'vcs':.3,'vas':0,'vns':-.4}[i])
    for n in(46,53,58,62,70,74): s.n(m,'vcs' if n<50 else 'vas' if n<60 else 'vns',n,5.6,4.2,.42,atk=.9,rel=1.8,wet=.6,far=.2,g=.45,pan=.2 if n<60 else -.3)
    s.q(m,'hn','C4:3.4 F4:2.6 D4:4',.3,.5,leg=1,atk=.25,rel=1.,wet=.55,far=.25,g=.55,pan=-.2)
    s.q(m,'glk','A5:.5 C6:.5 F6:2',.9,.4,wet=.6,far=.3,g=.42); s.q(m,'pno','G4:1 A4:1 C5:4',4.6,.42,wet=.55,ped=20); 
    s.h(m,CY+'susp_hit_softmall_f',0,.16,wet=.5,dur=6); bd(s,m,0,5,.42); s.h(m,ME+'windchimes_asc1',.1,.05,wet=.5,dur=5,pan=.4); timtune() if not TIM else 0; tim(s,m,'F2',0,3,.3)
    s.done(-17.5,fade=5,br=96)
ALL=dict(title=title,night=night,hub=hub,b1=b1,b2=b2,b3=b3,b4=b4,b5=b5,b6=b6,src=src,mem=mem,dawn=dawn,bloom=bloom)
if __name__=='__main__':
    timtune()
    for k in(sys.argv[1:] or ALL):
        t=time.time(); ALL[k](); print('   ',k,f'{time.time()-t:.0f}s',flush=True)
        import eng; eng._pit.clear()
