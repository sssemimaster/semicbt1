"""Dust of Mind 보스 배경음악. 게임의 주제 선율(E-G-B-A)을 보스마다 다른 악기와 박자로 풀어 씀."""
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
    K=0 # 곡 전체 옮김(반음). 약점을 때릴 때 나는 E-G-B-A 와 조를 맞춤
    def n(s,k,ins,n,b,d,v=.6,**o): n=N(n)+s.K; t=s.t(b); s.m[k].note(ins,n,t,s.t(b+d)-t,v,**o)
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
def drum(s,k,b,g,big=1): s.h(k,GI+('ff_1' if big else 'mf_1'),b,g,wet=.3,dur=4)
def bd(s,k,b,v,g=.5): s.h(k,PR+f'BDrumNewhit_v{v}_rr{1+int(b*2)%2}_Sum',b,g,wet=.35,dur=5)
def tim(s,k,n,b,v,g=.5,far=0):
    """팀파니 다섯 개의 실제 음에서 가까운 것을 골라 조율"""
    n=N(n)+s.K; n-=12 if n>57 else 0
    c=min(TIM,key=lambda q:abs(q[1]-N(n))); a=PR+f'Timpani/Timpani{c[0]}_Hit_v{v if not(c[0]==1 and v==4) else 3}_rr{1+int(b)%2}_Sum'; s.h(k,a,b,g,rate=2**((N(n)-c[1])/12),wet=.35,far=far,dur=5)
def timroll(s,k,n,b,d,g=.4):
    n=N(n)+s.K
    c=min(TIM,key=lambda q:abs(q[1]-N(n))); s.h(k,PR+f'Timpani/Rolls/Timpani{c[0]}_Roll_v{4 if c[0]==5 else 5}_rr1_Sum',b,g,rate=2**((N(n)-c[1])/12),wet=.35,dur=d,atk=d*.6)
TIM=[]
def timtune(): TIM[:]=[(1,41.5),(2,46.8),(3,49.5),(4,52.4),(5,54.6)] # 가죽의 으뜸 진동 실측
def b1():
    s=Trk('b1',74,64,'abc',41); s.K=2; R=['D','D','Bb','Bb','G','G','A','A','D','D','F','F','Eb','Eb','A','A']; F=['A','A','F','F','D','D','E','E','A','A','C','C','Bb','Bb','E','E']
    lo=lambda n,o=1: N(n+str(o)) if N(n+str(o))>=28 else N(n+str(o+1))
    for i,r in enumerate(R):
        b=i*4; drum(s,'a',b,.62); s.h('a',GI+'mf_1',b+1.5,.3,dur=3,wet=.3); drum(s,'a',b+2,.42,0)
        if i%4==3: s.h('a',GI+'f_1',b+3,.4,dur=3,wet=.3); s.h('a',GI+'ff_2',b+3.5,.5,dur=3,wet=.3)
        s.n('a','cbs',lo(r),b,4,.72,atk=.05,rel=.3,wet=.3,g=.95,leg=1); s.n('a','cbt',lo(r)+12,b,4,.4,wet=.35,g=.22,sw=.4)
        if i%2==0: s.n('a','tu',lo(r)+0 if lo(r)>=29 else lo(r)+12,b,3.4,.62,wet=.35,g=.5)
    for b,t in[(0,'D3:1 F3:1 A3:1 G3:4'),(16,'D3:1 F3:1 A3:1 G3:4'),(24,'E3:1 G3:1 Bb3:1 A3:4'),(32,'D3:1 F3:1 A3:1 G3:4'),(40,'D3:1 F3:1 A3:1 C4:4'),(48,'D3:1 F3:1 A3:1 G3:4'),(56,'E3:1 G3:1 A3:1 C#3:4')]: s.q('a','tb',t,b,.62,wet=.45,far=.1,g=.62,leg=1,pan=.25)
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
# ---- 긴장감 공통 재료 ----
def ost(s,k,ins,notes,b,step,v,acc=(0,),dur=.8,**o):
    for j,n in enumerate(notes.split() if isinstance(notes,str) else notes):
        if n!='-': s.n(k,ins,n,b+j*step,step*dur,min(1,v*(1.35 if j in acc else .78)),hum=.004,**o)
def stab(s,k,b,d,low,mid,v=.85,g=.5):
    """금관이 짧게 내리찍음"""
    for n in low.split(): s.n(k,'tbs',n,b,d,v,wet=.35,g=g,pan=.3)
    for n in mid.split(): s.n(k,'hns',n,b,d,v,wet=.4,g=g*.8,pan=-.3)
def tick(s,k,b,g,i=0): s.h(k,PR+f'Claves1_Hit_v{2 if i%2==0 else 1}_rr{1+i%2}_Sum',b,g,wet=.18,pan=.35,dur=.4,hum=.001)
def snare(s,k,b,g,v=3,i=0,p=-.1): s.h(k,PR+f'Snare2-HitNS_v{v}_rr{1+i%2}_Sum',b,g,wet=.22,pan=p,dur=.7,hum=.004)
def swell(s,k,b,d,g=.13): s.h(k,CY+'susp_hit_softmall_roll2_cresc',b,g,wet=.4,dur=d,atk=d*.3)
def mv(n,k): return N(n)+k
def mvs(txt,k): return [w if w=='-' else N(w)+k for w in txt.split()]
def b2():
    # 포토실: 쉬지 않는 초침과 뜯는 현. 반음씩 조여 올라감
    s=Trk('b2',140,128,'abc',51,'room')
    UP=[0,0,1,1,3,3,6,7]
    for q in range(8):
        k=UP[q]; b0=q*16
        for i in range(4):
            b=b0+i*4
            for j in range(8): tick(s,'a',b+j*.5,.15 if j%2==0 else .08,j)
            ost(s,'a','vcp',mvs('E3 B3 F3 B3 E3 C4 F3 B3',min(k,6)),b,.5,.66,(0,4),g=.85,pan=-.3,wet=.25)
            ost(s,'a','cbc',mvs('E2 E2 - E2 - E2 F2 -',min(k,6)),b,.5,.8,(0,),g=.9,wet=.2)
            tim(s,'a','E2',b,4,.34); tim(s,'a','E2',b+.75,3,.2)
            ost(s,'b','vcc',mvs('E3 E3 B3 E3 E3 C4 E3 B3 E3 E3 B3 E3 F3 E3 B3 F3',min(k,6)),b,.25,.6,(0,3,6,10,12),dur=.85,g=.55,pan=.3,wet=.22)
            snare(s,'b',b+1,.17,3,0); snare(s,'b',b+3,.19,3,1); snare(s,'b',b+3.75,.08,1,0); bd(s,'b',b,5,.36); bd(s,'b',b+2.5,4,.26)
            if i%2: stab(s,'c',b+3.5,.3,'E3 F3','B3 C4',.9,.46)
            stab(s,'c',b,.35,'E2 B2','E3 G3',.85,.44); bd(s,'c',b+2,7,.3)
            ost(s,'c','vac',mvs('B4 C5 B4 G4 B4 C5 D#5 C5',min(k,6)),b,.5,.66,(0,3,6),g=.45,pan=-.35,wet=.3)
        # 탐조등처럼 차오르는 현의 떨림
        s.n('a','vct',mv('B3',k),b0,16,.62,sw=.8,wet=.4,g=.5,leg=1,pan=.2); s.n('a','vat',mv('C4',k),b0+8,8,.66,sw=.85,wet=.45,g=.46,leg=1,pan=-.2)
        s.n('b','vnt',mv('B4',k),b0,16,.6,sw=.75,wet=.45,g=.45,leg=1,pan=-.45)
        if q%2==0: s.q('a','pno','E5:.5 G5:.5 B5:.5 A5:2.5',b0+2,.72,wet=.55,far=.25,g=.55,pan=.25); s.q('a','pno','E1+E2:4',b0,.8,wet=.4,g=.8)
        else: s.q('c','hn',tp('E3:1 G3:1 B3:1 A3:5',min(k,6)),b0+4,.92,wet=.45,g=.7,leg=1,pan=-.2)
        timroll(s,'c','E2',b0+13,3*60/140,.3); swell(s,'b',b0+13,1.4)
    s.done(-18)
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
    s.q('b','bn','E3:1.75 G3:1.75 B3:1.75 A3:1.75 | B3:7 | E3:1.75 G3:1.75 B3:1.75 A3:1.75 | F#3:7 | E3:1.75 G3:1.75 B3:1.75 A3:1.75 | D4:7 | C4:3.5 A3:3.5 | D#4:3.5 F#3:3.5 |',56,.7,wet=.4,g=.5,pan=.1,leg=1)
    s.q('a','fl','E5:1 G5:1 B5:1 A5:4 | -:7 | E5:1 G5:1 B5:1 A5:4 | -:7 |',14,.55,wet=.5,far=.3,g=.42,pan=-.3); s.q('a','fl','E5:1 G5:1 B5:1 A5:4 | -:7 | E5:1 G5:1 B5:1 C6:4 |',70,.6,wet=.5,far=.3,g=.42,pan=-.3)
    s.done(-17.5)
TEN=sorted(os.listdir(V+P+'drums/tenor/tenor_lower')); TEN=[t[:-4] for t in TEN if t.endswith('.wav')]
NMS=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B']
def tp(t,k): return ' '.join(w if w[0] in'-|' else (lambda n:f'{NMS[n%12]}{n//12-1}:'+w.split(':')[1])(N(w.split(':')[0])+k) for w in t.split())
def b4():
    # 배선실: 기계처럼 몰아치는 16분음표와 3+3+2 악센트
    s=Trk('b4',148,128,'abc',71,'room')
    UP=[0,0,1,0,3,3,5,6]; R='E2 E2 F2 E2 E2 G2 E2 F2 E2 E2 F2 E2 A#2 A2 G2 F2'; AC=(0,3,6,8,11,14)
    for q in range(8):
        k=UP[q]; b0=q*16
        for i in range(4):
            b=b0+i*4
            ost(s,'a','cbc',mvs(R,k),b,.25,.68,AC,dur=.85,g=.78,wet=.18); ost(s,'a','vcc',mvs(R,k+12),b,.25,.64,AC,dur=.8,g=.56,pan=.25,wet=.2)
            drum(s,'a',b,.4,0); bd(s,'a',b+1.5,5,.3); bd(s,'a',b+3,4,.26)
            for o in(.5,2.5,3.5): s.h('a',PR+f'BrakeDrum1_Hammer_v{2 if o<3 else 3}_Sum',b+o,.085,wet=.3,pan=.4,dur=1.2)
            for j in range(16): s.h('b',PR+f'Snare2-HitNS_v{3 if j in AC else 1}_rr{1+j%2}_Sum',b+j*.25,.16 if j in AC else .045,wet=.2,pan=-.2,dur=.5,hum=.003)
            ost(s,'b','vac',mvs('E4 F4 E4 B4 E4 F4 E4 C5',k),b,.5,.66,(0,3,6),g=.55,pan=-.35,wet=.25)
            for o in(0,.75,1.5): stab(s,'c',b+o,.22,f'{NMS[(4+k)%12]}2',f'{NMS[(4+k)%12]}3 {NMS[(10+k)%12]}3',.9 if o==0 else .75,.46)
            if i%2: s.h('c',PR+f'Anvil_Hit1_v2_Sum',b+2,.11,wet=.4,pan=.5,dur=2); stab(s,'c',b+3,.3,'F2 B2','F3 B3',.92,.5)
            tim(s,'c',f'{NMS[(4+k)%12]}2',b,4,.34)
        s.n('b','vnt',mv('E4',k),b0,8,.6,sw=.8,wet=.4,g=.45,leg=1,pan=.45); s.n('b','vnt',mv('F4',k),b0+8,8,.72,sw=.85,wet=.4,g=.45,leg=1,pan=.45)
        if q%2: s.q('a','bn',tp('E3:.75 G3:.75 B3:.5 A#3:2 -:4',min(k,8)),b0,.85,wet=.3,g=.6,pan=-.15)
        else: s.q('a','vct',tp('E3:.75 G3:.75 B3:.5 A3:6',min(k,8)),b0+8,.8,wet=.45,g=.62,pan=-.1,leg=1)
        s.n('c','vnc',mv('E5',min(k,8)),b0+15,.5,.9,wet=.35,g=.45)
        timroll(s,'c','E2',b0+14,2*60/148,.3); swell(s,'a',b0+14,.85,.11)
    s.done(-17.5)
def b5():
    # CMP실: 갈아 내는 셋잇단 질주. 소용돌이처럼 점점 감아 올라감 (12/8)
    s=Trk('b5',116,96,'abc',81)
    UP=[0,1,2,3,5,6]; T=1/3
    for q in range(6):
        k=UP[q]; b0=q*16
        for i in range(4):
            b=b0+i*4; up=i  # 마디마다 반음씩 감김
            fig=mvs('E3 G3 B3 E3 G3 C4 E3 G3 B3 F3 G3 B3',k)
            ost(s,'a','vcc',fig,b,T,.66,(0,3,6,9),dur=.85,g=.7,pan=.3*np.sin(i*1.6),wet=.22)
            for j in range(4):
                s.n('a','cbc',mv('E2',k),b+j,T*.9,.85,hum=.004,g=.85,wet=.2); s.n('a','cbc',mv('E2',k),b+j+2*T,T*.9,.55,hum=.004,g=.7,wet=.2)
                tim(s,'a','E2',b+j,4 if j%2==0 else 3,.27 if j%2==0 else .14)
            drum(s,'a',b,.36,0); s.h('a',PR+'Anvil_Hit1_v3_Sum',b+2,.07,wet=.35,dur=2,rate=.8)
            ost(s,'b','vac',mvs('B4 C5 B4 G4 B4 C5 B4 G4 B4 D5 C5 B4',k+up//2),b,T,.6,(0,3,6,9),g=.5,pan=-.35,wet=.28)
            for j in(0,2,3,5,6,8,9,10,11): snare(s,'b',b+j*T,.16 if j%3==0 else .07,3 if j%3==0 else 1,j)
            bd(s,'b',b,6,.38); bd(s,'b',b+2,5,.32)
            stab(s,'c',b+2*T if i%2 else b,T*1.6,f'{NMS[(4+k)%12]}2 {NMS[(11+k)%12]}2',f'{NMS[(4+k)%12]}3 {NMS[(5+k)%12]}3',.88,.48)
            stab(s,'c',b+2+2*T,T,f'{NMS[(4+k)%12]}3',f'{NMS[(11+k)%12]}3',.8,.4)
        s.n('a','vct',mv('B3',k),b0,16,.6,sw=.8,wet=.4,g=.46,leg=1,pan=-.2)
        s.n('b','vnt',mv('E4',k),b0,8,.62,sw=.8,wet=.4,g=.46,leg=1,pan=.4); s.n('b','vnt',mv('F#4',k),b0+8,8,.74,sw=.85,wet=.4,g=.46,leg=1,pan=.4)
        s.q('c','hn',tp('E3:2 G3:2 B3:2 A3:6 -:4',min(k,6)),b0,.92,wet=.45,g=.75,leg=1,pan=-.25)
        s.q('c','tb',tp('-:8 F3:4 E3:4',min(k,6)),b0,.85,wet=.4,g=.5,leg=1,pan=.25)
        timroll(s,'c','E2',b0+14,2*60/116,.3); swell(s,'a',b0+13.5,1.3,.12)
    s.done(-17.5,lo=.5)
def b6():
    # 검사실: 추격. 한 박 뒤에서 똑같이 따라붙는 목소리
    s=Trk('b6',156,128,'abc',91,'room')
    UP=[0,0,3,3,1,1,5,6]
    CALL='E5 G5 B5 A5 - A#5 A5 -'
    for q in range(8):
        k=UP[q]; b0=q*16
        for i in range(4):
            b=b0+i*4
            ost(s,'a','cbc',mvs('E2 E2 E2 F2 E2 E2 A#2 A2',k),b,.5,.74,(0,4),dur=.75,g=.8,wet=.2)
            ost(s,'a','vcc',mvs('E3 E3 E3 F3 E3 E3 A#3 A3',k),b,.5,.66,(0,4),dur=.7,g=.55,pan=.25,wet=.22)
            ost(s,'a','vnc',mvs(CALL,k-12 if k else 0),b,.5,.72,(0,3),g=.62,pan=-.45,wet=.3)
            ost(s,'a','vac',mvs(CALL,k-12),b+1,.5,.6,(0,3),g=.55,pan=.45,wet=.35)
            for j in range(4): tick(s,'a',b+j,.11,j)
            bd(s,'a',b,6,.34); tim(s,'a','E2',b+2,3,.22)
            for o,v in((0,3),(.75,1),(1,3),(1.5,1),(2,3),(2.75,1),(3,3),(3.25,1),(3.5,3),(3.75,1)): snare(s,'b',b+o,.16 if v==3 else .07,v,int(o*4))
            ost(s,'b','vcc',mvs('E3 B3 E3 B3 F3 C4 F3 C4 E3 B3 E3 B3 F3 C4 G3 D4',k),b,.25,.52,(0,4,8,12),g=.45,pan=.3,wet=.2)
            bd(s,'b',b+2.5,5,.3)
            stab(s,'c',b+(1.5 if i%2 else 0),.3,f'{NMS[(4+k)%12]}2 {NMS[(10+k)%12]}2',f'{NMS[(4+k)%12]}3 {NMS[(5+k)%12]}3',.9,.48)
            stab(s,'c',b+3.5,.25,f'{NMS[(4+k)%12]}3',f'{NMS[(10+k)%12]}3',.75,.4); drum(s,'c',b,.3,0)
        s.n('b','vnt',mv('B4',k),b0,16,.62,sw=.8,wet=.45,g=.44,leg=1,pan=-.3); s.n('b','vat',mv('C4',k),b0+8,8,.7,sw=.85,wet=.45,g=.42,leg=1,pan=.2)
        s.q('c','hn',tp('E3:1 G3:1 B3:1 A3:5 -:8',min(k,6)),b0,.9,wet=.4,g=.66,leg=1,pan=-.3)
        s.q('c','tb',tp('-:2 E3:1 G3:1 B3:1 A3:5 -:6',min(k,6)),b0,.85,wet=.4,g=.55,leg=1,pan=.3)
        timroll(s,'c','E2',b0+14,2*60/156,.3); swell(s,'b',b0+14,.8,.12)
    s.done(-18)
def src():
    # 모든 것의 근원: 심장처럼 두드리는 저음 위에 같은 말이 서로 어긋나며 쌓임 (심장 소리는 게임이 따로 냄)
    s=Trk('src',96,64,'abcd',101)
    UP=[0,1,0,3]
    for q in range(4):
        k=UP[q]; b0=q*16
        for i in range(4):
            b=b0+i*4
            ost(s,'a','cbc',mvs('E2 E2 F2 E2 E2 E2 A#2 E2',k),b,.5,.66,(0,4),dur=.8,g=.85,wet=.25)
            ost(s,'a','vcc',mvs('E3 B3 F3 B3 E3 C4 F3 B3 E3 B3 F3 B3 E3 C4 A#3 B3',k),b,.25,.46,(0,6,12),g=.5,pan=.25,wet=.3)
            tim(s,'a','E2',b,4,.3); tim(s,'a','E2',b+1,3,.16); bd(s,'a',b+2,4,.24)
            snare(s,'c',b+1,.11,3,0); snare(s,'c',b+3,.13,3,1); snare(s,'c',b+3.5,.06,1,0); drum(s,'c',b,.4); bd(s,'c',b+2.5,6,.3)
            stab(s,'c',b+(0 if i%2==0 else 1.5),.5,f'{NMS[(4+k)%12]}2 {NMS[(10+k)%12]}2',f'{NMS[(4+k)%12]}3 {NMS[(5+k)%12]}3',.9,.5)
        s.n('a','vct',mv('E3',k),b0,16,.6,sw=.8,wet=.4,g=.46,leg=1); s.n('a','vct',mv('F3',k),b0+8,8,.66,sw=.85,wet=.4,g=.44,leg=1)
        s.n('c','vnt',mv('B4',k),b0,16,.68,sw=.8,wet=.45,g=.44,leg=1,pan=-.45); s.n('c','vnt',mv('C5',k),b0+8,8,.76,sw=.85,wet=.45,g=.44,leg=1,pan=.45)
        s.n('c','vat',mv('F4',k),b0+4,12,.66,sw=.8,wet=.45,g=.42,leg=1)
        timroll(s,'c','E2',b0+13,3*60/96,.3); swell(s,'c',b0+13,1.9,.14)
    # 주제 선율이 서로 다른 길이로 되풀이되며 엉킴
    for o,sp,ev,st,pan,v,ins,g in((0,.5,5,0,-.55,.62,'pno',.8),(12,.75,7,2,.55,.55,'pno',.7),(0,1/3,4.5,5,.1,.5,'vac',.55),(-12,.5,6.5,9,-.3,.58,'vnc',.55)):
        b=st;i=0
        while b<62:
            for j,n in enumerate(['E4','G4','B4','A4' if i%3 else 'A#4']):
                if b+j*sp<63.5: s.n('b',ins,N(n)+o+(12 if ins!='pno' else 0),b+j*sp,sp*.9 if ins!='pno' else 1.6,v,wet=.4,far=.15,g=g,pan=pan,hum=.006)
            b+=ev;i+=1
    for i in range(16): tick(s,'b',i*4+1.25,.09,i); tick(s,'b',i*4+2.75,.07,i+1)
    # d: 가장 거셀 때. 온 악기가 주제 선율을 한꺼번에 외침
    for q in range(4):
        k=UP[q]; b0=q*16
        for bt,w in((0,'E3:1 G3:1 B3:1 A3:5'),(8,'E3:1 G3:1 B3:1 A#3:5')):
            s.q('d','hn',tp(w,k),b0+bt,.95,wet=.45,g=.72,leg=1,pan=-.3); s.q('d','tb',tp(w,k),b0+bt,.92,wet=.45,g=.56,leg=1,pan=.3); s.q('d','vnt',tp(w,k+24),b0+bt,.9,wet=.45,g=.5,leg=1,pan=-.1)
        s.n('d','tu',mv('E2',k),b0,7.8,.9,wet=.35,g=.6); s.n('d','tu',mv('F2',k),b0+8,7.8,.95,wet=.35,g=.6)
        for i in range(4):
            b=b0+i*4
            for j in range(8): tim(s,'d','E2' if j%4<2 else 'B2',b+j*.5,4 if j%3==0 else 3,.24 if j%3==0 else .12)
            ost(s,'d','vac',mvs('E5 F5 E5 B4 E5 F5 E5 C5 E5 F5 E5 B4 G5 F5 E5 D#5',k),b,.25,.7,(0,3,6,8,11,14),g=.46,pan=.4,wet=.3)
            s.h('d',PR+'Anvil_Hit1_v3_Sum',b+2,.09,wet=.45,dur=3,rate=.75); drum(s,'d',b,.3)
        s.h('d',CY+'susp_hit_softmall_roll3_ff',b0,.16,wet=.45,dur=3.5); s.h('d',GO+'gong_roll_medium_f',b0+8,.18,wet=.45,dur=5); timroll(s,'d','E2',b0+12,4*60/96,.34)
    s.done(-16.8,lo=.5,rel={'a':0,'b':-1.5,'c':-1,'d':.5})
# ---- 근원: 화면을 하나씩 끈 뒤 ----
ESC=[104,112,122,134,146]
def esc(lv):
    # 화면을 lv개 끈 상태. 단계마다 반음 오르고 빨라지며 악기가 하나씩 더해져 마지막 하나에서 가장 거셈
    bpm=ESC[lv-1]; s=Trk(f'e{lv}',bpm,32,'a',130+lv); s.K=lv
    for i in range(8):
        b=i*4
        ost(s,'a','cbc','E2 E2 F2 E2 E2 E2 A#2 E2',b,.5,.72,(0,4),dur=.8,g=.85,wet=.22)
        ost(s,'a','vcc','E3 B3 F3 B3 E3 C4 F3 B3 E3 B3 F3 B3 E3 C4 A#3 B3',b,.25,.5+.03*lv,(0,6,12),g=.55,pan=.25,wet=.26)
        tim(s,'a','E2',b,4,.36); tim(s,'a','E2',b+1,3,.18); bd(s,'a',b+2,5,.3); drum(s,'a',b,.36+.02*lv)
        if lv>=1:
            ost(s,'a','vac','E5 F5 E5 B4 E5 F5 E5 C5 E5 F5 E5 B4 G5 F5 E5 D#5',b,.25,.56+.03*lv,(0,3,6,8,11,14),g=.42,pan=.4,wet=.3)
            snare(s,'a',b+1,.12,3,0); snare(s,'a',b+3,.14,3,1); snare(s,'a',b+3.5,.07,1,0)
        if lv>=2:
            stab(s,'a',b+(0 if i%2==0 else 1.5),.5,'E2 A#2','E3 F3',.9,.46)
            s.h('a',PR+'Anvil_Hit1_v3_Sum',b+2,.08,wet=.45,dur=3,rate=.75); bd(s,'a',b+1,4,.24); bd(s,'a',b+3,4,.24)
        if lv>=3:
            for j in range(8): tim(s,'a','E2' if j%4<2 else 'B2',b+j*.5,4 if j%3==0 else 3,.2 if j%3==0 else .09)
            for j in range(8): s.n('a','pno','E1+E2'.split('+')[j%2],b+j*.5,.4,.8 if j%4==0 else .55,wet=.3,g=.6)
        if lv>=4:
            for j in range(16): snare(s,'a',b+j*.25,.035+.006*j if i%4==3 else .04,1,j,.15)
            stab(s,'a',b+3,.25,'F2 B2','F3 B3',.95,.5); s.n('a','glk','B6' if i%2 else 'C7',b+.5,1,.5,wet=.5,g=.34,pan=.4)
        if lv>=5:
            drum(s,'a',b+2,.4); drum(s,'a',b+3.5,.28,0); ost(s,'a','vnt','B5 C6 B5 C6 B5 C6 B5 C6',b+2,.25,.8,(0,4),g=.4,pan=-.4,wet=.35)
    # 주제 선율: 호른이 앞서고, 뒤로 갈수록 트롬본이 한 박 늦게 따라붙고 바이올린이 위에서 덮음
    for q in range(4):
        b=q*8; end='A#3' if q%2 else 'A3'
        s.q('a','hn',f'E3:1 G3:1 B3:1 {end}:5',b,.85+.02*lv,wet=.45,g=.7,leg=1,pan=-.3)
        if lv>=2: s.n('a','tu','F2' if q%2 else 'E2',b,7.8,.9,wet=.35,g=.55)
        if lv>=3:
            s.q('a','tb',f'E3:1 G3:1 B3:1 {end}:4',b+1,.9,wet=.45,g=.56,leg=1,pan=.3)
            s.q('a','vnt',f'E5:1 G5:1 B5:1 {end[:-1]}5:5',b,.82,wet=.45,g=.46,leg=1,pan=-.1)
    s.n('a','vct','E3',0,16,.6,sw=.8,wet=.4,g=.44,leg=1); s.n('a','vct','F3',16,16,.72,sw=.85,wet=.4,g=.44,leg=1)
    s.n('a','vnt','B4',0,16,.64,sw=.8,wet=.45,g=.4,leg=1,pan=-.45); s.n('a','vnt','C5',16,16,.76,sw=.85,wet=.45,g=.42,leg=1,pan=.45)
    if lv>=2: swell(s,'a',14,2*60/bpm,.12); timroll(s,'a','E2',14,2*60/bpm,.26)
    if lv>=4: s.h('a',GO+'gong_roll_medium_f',16,.18,wet=.45,dur=5); s.h('a',CY+'susp_hit_softmall_roll3_ff',0,.16,wet=.45,dur=3.5)
    timroll(s,'a','E2',29,3*60/bpm,.34); swell(s,'a',29,3*60/bpm,.14+.02*lv)
    s.done([-16.8,-16.2,-15.6,-15,-14.4][lv-1],lo=.5)
# ---- 마지막 장면에 한 번만 나는 소리 ----
def one(name,sec,seed): return Trk(name,60,sec,'a',seed,loop=False)
def rin():
    # 등장: 1.6초 동안 차오른 뒤 한꺼번에 터지고 길게 남음
    s=one('rin',8,111)
    timroll(s,'a','E2',0,1.65,.55); s.h('a',CY+'susp_hit_softmall_roll2_cresc',0,.3,wet=.45,dur=1.9,atk=1.3)
    for n,i in(('E2','cbt'),('F3','vct'),('B3','vat'),('C5','vnt')): s.n('a',i,n,0,1.6,.8,sw=.95,wet=.4,g=.6,atk=.2)
    T0=1.6
    drum(s,'a',T0,1.0); bd(s,'a',T0,7,.9); tim(s,'a','E2',T0,4,.7); s.h('a',GO+'gong_hit_fff',T0,.55,wet=.45,dur=7); s.h('a',CY+'susp_hit_softmall_roll3_ff',T0,.25,wet=.4,dur=3)
    s.h('a',PR+'Anvil_Hit1_v3_Sum',T0,.16,wet=.5,dur=4,rate=.7)
    for n in('E2','B2','E3','F3'): s.n('a','tbs',n,T0,.6,.98,wet=.45,g=.6,pan=.25); 
    for n in('E3','B3','F4'): s.n('a','hns',n,T0,.6,.98,wet=.45,g=.55,pan=-.25)
    for n,i,g in(('E2','tu',.6),('E2','cbs',.9),('B2','tb',.45),('E3','hn',.5),('F3','hn',.4),('E5','vnt',.3),('F5','vnt',.3)): s.n('a',i,n,T0+.05,4.6,.85,sw=-.75,wet=.45,g=g,leg=1)
    s.done(-14,fade=2)
def rimp():
    s=one('rimp',1.6,113)
    drum(s,'a',0,.9); tim(s,'a','E2',0,4,.6); bd(s,'a',0,6,.6); s.h('a',GO+'gong_hit_mf',0,.25,wet=.4,dur=2.4)
    for n in('E2','F2'): s.n('a','tbs',n,0,.22,.9,wet=.45,g=.45)
    s.done(-18,fade=1.2)
def roff():
    # 화면 하나가 꺼짐: 깊게 내려앉고, 높은 종이 하나씩 잦아듦
    s=one('roff',4,115)
    drum(s,'a',0,.9); bd(s,'a',0,7,.7); s.h('a',GO+'gong_hit_mf_2',0,.5,wet=.55,dur=5)
    s.n('a','pno','E1',0,3,.85,wet=.45,g=1); s.n('a','pno','E2',0,3,.7,wet=.45,g=.8); s.n('a','cbs','E2',0,2.6,.8,sw=-.8,wet=.4,g=.8,leg=1)
    for i,n in enumerate(['B6','G6','E6','B5']): s.n('a','glk',n,.12+i*.17,1.2,.55-.06*i,wet=.6,far=.25,g=.7,pan=-.4+.27*i)
    s.done(-17,fade=1.5)
def rend():
    # 모두 끈 뒤: 조용한 현. 선율은 게임의 주제(E-G-B-A)가 위에서 따로 울림
    s=one('rend',13,117)
    for t,d,chord in((0,4.4,('E2','B2','G3','B3')),(4,4.4,('C2','G2','E3','B3')),(8,5,('G2','D3','G3','B3'))):
        for n,i,g in zip(chord,('cbs','vcs','vas','vns'),(.7,.6,.5,.35)): s.n('a',i,n,t,d,.42,atk=.9,wet=.5,far=.15,g=g,leg=1)
    s.q('a','harp','E3:.5 B3:.5 G4:.5 B4:2.5',0,.45,wet=.55,far=.2,g=.7); s.q('a','harp','C3:.5 G3:.5 E4:.5 B4:2.5',4,.4,wet=.55,far=.2,g=.7); s.q('a','harp','G2:.5 D3:.5 B3:.5 D4:3.5',8,.38,wet=.55,far=.2,g=.7)
    s.done(-22,fade=2.5)
ALL=dict(b1=b1,b2=b2,b3=b3,b4=b4,b5=b5,b6=b6,src=src,rin=rin,rimp=rimp,roff=roff,rend=rend)
for _k in range(1,6): ALL[f'e{_k}']=(lambda n:lambda:esc(n))(_k)
if __name__=='__main__':
    timtune()
    for k in(sys.argv[1:] or ALL):
        t=time.time(); ALL[k](); print('   ',k,f'{time.time()-t:.0f}s',flush=True)
        import eng; eng._pit.clear()
