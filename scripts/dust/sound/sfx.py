"""효과음: 실제 사물·악기 녹음을 여러 겹 섞어 만들고 한 파일로 묶는다"""
import numpy as np, json, os, sys
import eng; from eng import *
K=os.path.join(os.environ.get('GAMESFX','package/public/sounds'),'') # npm pack game-sound-effects@0.2.6
IM=K+'impact-sounds/';OG=K+'opengameart/';FS=K+'freesound/';RP=K+'rpg-audio/';CA=K+'casino-audio/';IF=K+'interface-sounds/'
P=V+'VSCO 1 Percussion/';PR=V+'Percussion/';M1=V+'Miscellania Raw/Misc 1/';M2=V+'Miscellania Raw/Misc 2/';GO=P+'varMetal/Gong/';CY=P+'varMetal/Cymbals/susp/';ME=P+'varMetal/various/';WO=P+'varWood/';GI=P+'drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_'
USED=set();rng=np.random.default_rng(4);_s={}
def src(p):
    if not p.endswith('.wav') and not p.endswith('.mp3'): p+='.mp3' if p.startswith(K) else '.wav'
    if p not in _s:
        assert os.path.exists(p),p
        import smp; a=smp.load(p); smp._c.pop(p,None); a=a-a.mean(0); a=a/(np.abs(a).max()+1e-9); a=a[max(0,np.argmax(np.abs(a).max(1)>.02)-40):]; _s[p]=a.mean(1)
    USED.add(p.replace(K,'game-sound-effects/').replace(V,'VSCO-2-CE/')); return _s[p]
def L(p,g=1,r=1,s=0,d=None,at=0,lp=0,hp=0,rev=0,a=.001,f=None,r2=None,loop=0,am=None,pw=1):
    """녹음 하나: g 크기, r→r2 속도(음높이) 변화, s 시작점, d 길이, a 차오름, f 사라짐, am 떨림(Hz,깊이)"""
    x=src(p)[int(s*SR):]
    if rev: x=x[:int((d or 3)*max(r,r2 or r)*SR)+1][::-1]
    n=int((d or min(len(x)/SR/((r+(r2 or r))/2),8))*SR); u=np.linspace(0,1,n)**pw; rt=r*(1-u)+(r2 or r)*u; pos=np.concatenate([[0],np.cumsum(rt)[:-1]])
    if loop: # 짧은 녹음을 겹쳐 이음
        m=len(x);c=int(min(.12*SR,m*.3)); w=np.linspace(0,1,c); y=x[:m-c].copy(); y[:c]=x[:c]*np.sqrt(w)+x[m-c:]*np.sqrt(1-w); pos=pos%(len(y)-2); x=y
    k=pos<len(x)-2; o=np.zeros(n); i=pos[k].astype(int); q=pos[k]-i; o[k]=x[i]*(1-q)+x[i+1]*q
    if lp: o=sosfilt(butter(2,lp,fs=SR,output='sos'),o)
    if hp: o=sosfilt(butter(2,hp,'high',fs=SR,output='sos'),o)
    if am: o*=1-am[1]*(.5+.5*np.sin(2*np.pi*am[0]*np.arange(n)/SR+1))
    A=int(a*SR); o[:A]*=np.linspace(0,1,A)**1.5; F=int((f if f is not None else min(.08,n/SR*.25))*SR); o[n-F:]*=np.linspace(1,0,F)**1.8
    pk=np.abs(o).max()+1e-9
    return np.concatenate([np.zeros(int(at*SR)),o/pk*g])
def mix(*ls,rm=0,kind='room',dur=None,drv=0,lo=0,hi=0):
    n=max(map(len,ls)); y=np.zeros(n+int((1.3 if rm else 0)*SR))
    for l in ls: y[:len(l)]+=l
    if drv: y=np.tanh(y*(1+drv))/(1+drv*.4)
    if rm: h=ir(kind)[:,0]; y=y+fftconvolve(y,h)[:len(y)]*rm
    if lo or hi: y=shelf(y[:,None],lo,hi)[:,0]
    if dur: n=int(dur*SR); y=y[:n].copy(); F=int(min(.3,dur*.3)*SR); y[-F:]*=np.linspace(1,0,F)**1.5
    else: # 들리지 않는 꼬리 자름
        m=np.sqrt(np.maximum(0,uniform_filter1d(y**2,1000))); k=np.nonzero(m>m.max()*.006)[0]; y=y[:min(len(y),(k[-1] if len(k) else 0)+2500)]; F=min(1500,len(y)//4); y[-F:]*=np.linspace(1,0,F)
    return y
B={} # 이름: (목표 크기 dB, [변형들])
def S(n,db,*v): B[n]=(db,list(v))
gl=lambda i:M1+f'glass_break{i}' if i>1 else M1+'glass_break'
mh=lambda i:M1+f'metal_hit{i}'
def build():
    # ---- 주인공 ----
    S('slash',-23,*[mix(L(OG+'whoosh-1',.9,1.9+.15*i,s=.12+.05*i,d=.2,a=.02,f=.12),L(RP+f'drawKnife{i+1}',.22,1.3,d=.16,f=.1),L(RP+f'cloth{i+1}',.3,1.2,d=.14)) for i in range(3)])
    S('roll',-25,*[mix(L(RP+f'cloth{i+2}',1,.95,d=.34),L(IM+f'footstep_concrete_00{i}',.4,.9,at=.02),L(IM+f'footstep_concrete_00{i+2}',.3,1.05,at=.27),L(RP+'handleSmallLeather',.4,1.1,at=.05,d=.25)) for i in range(2)])
    S('stepP',-31,*[mix(L(IM+f'footstep_concrete_00{i}',1,1+.04*i),L(IM+f'footstep_carpet_00{i}',.3)) for i in range(5)])
    S('hurt',-18,*[mix(L(IM+f'impactPunch_heavy_00{i}',1,.95),L(PR+'BDrumNewhit_v5_rr1_Sum',.6,1.2,d=.5),L(RP+f'cloth{i+1}',.25),L(IM+f'impactPlate_light_00{i}',.2,.8),L(OG+f'breath-{i+1}',.12,.9,at=.05,d=.35),dur=.75) for i in range(3)])
    S('thud',-22,*[mix(L(IM+f'impactPunch_medium_00{i}',1),L(IM+f'impactSoft_medium_00{i}',.6,.9),L(IM+f'impactWood_light_00{i}',.25,.8)) for i in range(4)])
    S('hit',-17,*[mix(L(IM+f'impactPunch_heavy_00{i}',.8,1.1),L(IM+f'impactBell_heavy_00{i}',.5,1+.12*i,d=1),L(IM+f'impactGlass_medium_00{i}',.6,1),L(PR+'Triangle3-Hit_v2_rr1_Sum' if 0 else P+'varMetal/triangle/1/'+TR1[i%len(TR1)],.12,1,d=.8),L(PR+'BDrumNewhit_v4_rr1_Sum',.6,1.25,d=.35),rm=.25) for i in range(4)])
    S('bodyhit',-18,*[mix(L(PR+'BDrumNewhit_v6_rr1_Sum',.9,1,d=.8),L(M1+'brick_scrape',.35,.6,d=.5),L(OG+f'ground_slam-{i+2}',.5,.8),L(V+f'Keys/Upright Nr1/UR1_{n}_f_RR1',.5,.5,d=1.2),rm=.4,kind='hall',dur=1.3) for i,n in enumerate(['C2','C3','C1'])])
    S('ting',-24,*[mix(L(P+'varMetal/triangle/1/'+TR1[0],1,.5,d=3.2,f=2),L(M2+'NepaleseBells/fx_med_main',.35,1,d=3,a=.01,f=2),L(V+'Percussion/Glock/glock_medium_C6',.25,1,d=2.4,f=1.6),rm=.4,kind='hall',dur=3.2)])
    # ---- 공통 충격 ----
    S('boom',-18.5,*[mix(L(PR+f'BDrumNewhit_v7_rr{i+1}_Sum',1,.8,d=1.4),L(OG+f'ground_slam-{[1,4,3][i]}',.7,.7),L(OG+'thunder-1',.45,.8,s=.5+.4*i,d=1.3,f=.9),L(IM+f'impactMining_00{i}',.6,.7),L(M1+'timpsnare_tenor_fff',.35,.7,d=1),rm=.5,kind='hall',dur=1.9,drv=.4) for i in(0,1)])
    S('step',-21,*[mix(L(GI+'ff_1',.9,.8+.08*i,d=.9),L(OG+f'ground_slam-{i+2}',.45,.7),L(IM+f'impactMining_00{i}',.5,.6),rm=.3,kind='hall',dur=1) for i in range(3)])
    S('crack',-19,*[mix(L(IM+f'impactMining_00{i}',1),L(OG+f'ice-{i+1}',.6,.9),L(OG+f'wood_chop-{i+1}',.5,.8),L(IM+f'impactPlate_medium_00{i}',.3,.7),rm=.2,dur=.75) for i in range(4)])
    S('glass',-19,*[mix(L(gl(k),1,1,d=1.1,f=.6),L(IM+f'impactGlass_heavy_00{i}',.5),rm=.25,dur=1.3) for i,k in enumerate((1,3,5,7))])
    S('glassS',-25,*[mix(L(IM+f'impactGlass_light_00{i}',1,1+.1*i),L(FS+f'porcelain-{i+1}',.5,1.2)) for i in range(3)])
    S('crumble',-25,*[mix(L(M1+'brick_scrape2',.6,.9,s=.1+.2*i,d=.5),L(IM+f'impactMining_00{i+1}',.7,1.2),L(IM+f'footstep_snow_00{i}',.8,.7),L(IM+f'impactGeneric_light_00{i}',.4,.8,at=.12),L(IM+f'impactGeneric_light_00{i+1}',.3,1,at=.23)) for i in range(3)])
    S('dustS',-34,mix(L(OG+'leaves-2',.5,1.2,d=.4,hp=1500,a=.05),L(M2+'sleighbell1_hit_quiet',.4,1.1,d=.5,hp=2500)))
    # ---- 거인(돌가루) ----
    S('roar0',-18,*[mix(L(OG+'roar-3',.9,.62,r2=.5,d=2.8,f=1.2,a=.08),L(OG+'thunder-1',.5,.7,s=.4,d=2.6,a=.2,f=1.4),L(M1+'brick_scrape',.45,.5,d=2.4,a=.1,f=1,loop=1),L(V+'Strings/Solo Contrabass/Trem/'+CBT,.5,.7,r2=.6,d=2.6,a=.15,f=1.2),rm=.5,kind='hall',dur=3.2,drv=1.2) ,
        mix(L(OG+'roar-2',.9,.6,r2=.52,d=2.8,f=1.2,a=.08),L(OG+'thunder-1',.5,.6,s=.7,d=2.6,a=.2,f=1.4),L(M1+'brick_scrape2',.45,.5,d=2.4,a=.1,f=1,loop=1),L(GO+'gong_scrape_1',.3,.4,d=2.4,a=.2,f=1),rm=.5,kind='hall',dur=3.2,drv=1.2)])
    # ---- 메두사(유리 같은 울음) ----
    S('roar1',-19,*[mix(L(V+'Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_'+n+'_f',.8,1.5,r2=.55,d=2.4,a=.12,f=1,pw=.8),L(V+'Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_'+n+'_f',.6,1.56,r2=.5,d=2.4,at=.05,a=.12,f=1,pw=.9),L(ME+'flexatone_extralong',.4,.7,r2=.45,d=2,a=.1,f=.9),L(CY+'susp_FX_scrape_2',.4,.8,r2=.6,d=2,a=.1,f=1),L(GO+'gong_scrape_2',.4,.8,r2=.5,d=2.2,a=.1,f=1),rm=.8,kind='hall',dur=3) for n in('C5','A4')])
    # ---- 망령(플라즈마) ----
    S('roar2',-20,*[mix(L(OG+'electric-1',.9,.8,r2=.55,s=.4+i,d=2.2,a=.06,f=1),L(OG+f'hiss-{i+1}',.5,.45,d=1.8,a=.05,f=.9,loop=1),L(V+'Strings/Viola Section/trem/'+VAT,.5,1.6,r2=.7,d=2.2,a=.08,f=1),L(CY+'susp_FX_scrape_rapid',.5,.7,r2=.5,d=1.8,a=.05,f=.9),L(OG+'zombie-1',.35,.55,r2=.42,d=2.2,a=.1,f=.9),rm=.6,kind='hall',dur=2.8,drv=.6) for i in(0,1)])
    # ---- 구리 뱀 ----
    S('roar3',-19,*[mix(L(OG+f'hiss-{i+2}',.9,.55,r2=.4,d=2,a=.05,f=.9,loop=1),L(WO+'maraca_shake',.7,1.1,d=1.9,a=.1,f=.7,loop=1),L(ME+f'cabasa_roll{i+1}',.6,1,d=1.8,a=.05,f=.7,loop=1),L(OG+'roar-1',.5,.6,r2=.45,d=2.1,a=.1,f=.9),L(M1+'chain_grind',.35,.6,d=1.9,a=.1,f=.8,loop=1),rm=.4,dur=2.4,drv=.6) for i in(0,1)])
    # ---- 연마판 거신 ----
    S('roar4',-18,*[mix(L(V+'Brass/Tuba/sus/'+TUB,.9,.66,r2=.56,d=2.8,a=.12,f=1.2,am=(17,.35)),L(V+'Brass/Tuba/sus/'+TUB,.7,.7,r2=.6,d=2.8,a=.12,f=1.2),L(GO+'gong_roll_medium_f',.5,.6,d=2.6,a=.3,f=1.2),L(FS+'gate-2',.45,.5,d=2.4,a=.1,f=1),L(M1+'chain_grind',.25,.5,d=2.4,a=.1,f=1,loop=1),rm=.6,kind='hall',dur=3.3,drv=1)])
    # ---- 판정자(기계 경보) ----
    S('roar5',-20,*[mix(L(V+'Brass/F Horn/mute/'+HNM,.8,.94,r2=.9,d=1.7,a=.02,f=.6),L(V+'Brass/F Horn/mute/'+HNM,.8,1.33,r2=1.27,d=1.7,a=.02,f=.6),L(V+'Brass/F Horn/mute/'+HNM,.6,1.5,r2=1.42,d=1.7,a=.02,f=.6),L(M1+'vibraring2',.3,.8,d=1.6,f=.8),rm=.5,kind='hall',dur=2.3)])
    S('siren',-29,mix(L(M1+'vibraring1',.7,1,d=.45,f=.3),L(FS+'fridge-1',.5,2,d=.35,a=.02,hp=300),L(IM+'impactTin_medium_001',.25,.9)),mix(L(M1+'vibraring3',.7,1,d=.45,f=.3),L(FS+'fridge-1',.5,2.1,s=2,d=.35,a=.02,hp=300),L(IM+'impactTin_medium_003',.25,.9)))
    # ---- 전기 ----
    S('zap',-17,*[mix(L(OG+'electric-1',.9,1,s=.3+1.3*i,d=.7,f=.4),L(M1+f'zap{i*4+3}',.6,.9),L(PR+'BDrumNewhit_v6_rr1_Sum',.6,1,d=.7),L(IM+f'impactPlate_heavy_00{i}',.4),rm=.3,drv=.6) for i in range(3)])
    S('zap2',-21,*[mix(L(OG+'electric-1',.9,1.4,s=.8+1.1*i,d=.22,f=.12),L(M1+f'zap{i*3+2}',.8,1.2,d=.4),L(IM+f'impactMetal_light_00{i}',.3,1.2)) for i in range(3)])
    S('spark',-30,*[mix(L(OG+'electric-1',1,1.8,s=1+.7*i,d=.1,f=.05,hp=1200),L(IM+f'impactGlass_light_00{i}',.15,1.8)) for i in range(3)])
    S('arc',-30,mix(L(OG+'electric-1',.8,.9,s=.2,d=2.5,loop=1,a=.001,f=.001),L(FS+'fridge-1',.8,1.6,s=1,d=2.5,a=.001,f=.001)))
    S('rf',-24,mix(L(FS+'fridge-1',1,.9,r2=1.5,d=3.6,a=1.4,f=.7),L(FS+'generator-1',.5,.6,r2=.95,d=3.6,a=1.6,f=.7),L(OG+'electric-1',.25,.8,d=2.2,at=1.3,a=.6,f=.5,loop=1)))
    # ---- 액체·점액 ----
    S('goo',-24,*[mix(L(OG+f'squish-{i+1}',1,.6),L(OG+f'squish-{i+2}',.5,.45,at=.04),L(IM+f'impactSoft_medium_00{i}',.4)) for i in range(4)])
    S('drip',-28,*[mix(L(OG+f'pop-{i+1}',.4,.8),L(FS+f'drip-{i+2}',1,.9,s=0,d=.5,f=.3),rm=.4,dur=.7) for i in range(2)])
    S('splash',-16,mix(L(OG+'splash-3',1,.75,d=1.8,f=.9),L(OG+'splash-1',.8,.7),L(OG+'splash-5',.6,.6,at=.12),L(IM+'impactSoft_heavy_001',.8,.7),L(PR+'BDrumNewhit_v6_rr2_Sum',.5,.9,d=.8),L(FS+'frying_sizzle-1',.35,.8,s=1,d=1.7,a=.3,f=1),rm=.3,dur=2.2))
    S('pour',-25,mix(L(OG+'water_flow-1',1,.8,d=1.9,a=.15,f=.7),L(OG+'pour-1',.6,.8,d=1.7,a=.1,f=.6)))
    S('spray',-30,mix(L(OG+'spray-1',.5,.7,d=.5),L(OG+'hiss-2',.6,.6,d=.4,a=.03,f=.2)),mix(L(OG+'hiss-4',.8,.6,d=.45,a=.03,f=.25)))
    # ---- 바람·움직임 ----
    S('gust',-23,*[mix(L(OG+'whoosh-3',1,1.8+.2*i,s=.6,d=.55,a=.08,f=.3),L(OG+'whoosh-1',.5,1.1,d=.5,a=.05,f=.3)) for i in(0,1)])
    S('gustL',-20,*[mix(L(OG+'whoosh-3',1,1.1+.1*i,s=.8,d=.8,a=.1,f=.4),L(OG+'thunder-1',.35,1.2,s=.6,d=.7,a=.1,f=.4),L(M1+'brick_scrape',.2,.8,d=.6,a=.1,f=.3)) for i in(0,1)])
    S('gustS',-29,*[mix(L(OG+'wing_flap-1' if i else OG+'wing_flap-2',.7,.8),L(OG+'whoosh-1',.5,1.4,d=.3,a=.05,f=.2),dur=.5) for i in(0,1)])
    S('suck',-19,mix(L(OG+'whoosh-3',1,.7,r2=1.3,s=.2,d=2.9,a=1.4,f=.3,loop=1),L(CY+'susp_hit_softmall_roll2_cresc',.5,.8,d=2.9,a=1,f=.2),L(OG+'thunder-1',.35,.6,s=.5,d=2.9,a=1,f=.3,loop=1)))
    S('windL',-28,mix(L(OG+'wind-4',.6,.7,s=2,d=4.4,a=1,f=2),L(OG+'leaves-3',.4,.7,d=3.5,a=.6,f=1.8,loop=1),L(OG+'ocean_wave-1',.4,.6,d=4.4,a=.8,f=2)))
    S('burst',-19,mix(L(OG+'whoosh-1',.8,1,d=.6,f=.4),L(gl(4),.5,1.2,d=.6),L(PR+'BDrumNewhit_v5_rr1_Sum',.6,1.1,d=.6),L(CY+'susp_hit_hardmall_f',.4,1.1,d=1,f=.7),rm=.3,dur=1.3))
    S('fall',-24,mix(L(OG+'whoosh-3',1,1.6,r2=.9,s=.5,d=.6,a=.03,f=.3),L(RP+'cloth3',.5),L(IM+'impactSoft_heavy_002',.7,.8,at=.42),rm=.5,kind='hall',dur=1.2))
    # ---- 기계 ----
    S('warn',-29,*[mix(L(V+'Percussion/Xylo/Xylo_Medium_C5_ff_01_far',.6,1,d=.22,f=.15),L(IF+'tick_001',.3),L(IM+f'impactMetal_light_00{i}',.25,1.3)) for i in(0,1)])
    S('beep',-31,mix(L(V+'Percussion/Glock/glock_medium_G4',1,1.25,d=.22,f=.12),L(IF+'click_002',.2)))
    S('tick',-33,*[mix(L(WO+f'wood_click_pp_{i+1}',1,1.2),L(IF+f'tick_00{[1,2,4][i]}',.4)) for i in range(3)])
    S('txt',-37,*[mix(L(WO+f'wood_click_pp_{i+1}',1,1.7,d=.05,f=.03),L(OG+f'typewriter-{i+2}',.35,1.5,d=.05,f=.03,lp=3500)) for i in range(3)])
    S('click',-28,*[mix(L(OG+f'lever-{i+1}',.8,1.1),L(K+f'ui-audio/switch{i+3}',.6,.9)) for i in(0,1)])
    S('clank',-22,*[mix(L(mh(i+2),1,1,d=.9,f=.6),L(IM+f'impactMetal_heavy_00{i}',.6),rm=.3) for i in range(3)])
    S('servo',-26,mix(L(OG+'drill-2',.6,.35,r2=.6,d=.55,a=.05,f=.12,lp=2400),L(PR+'Ratchet1-Fast_v1_rr1_Sum',.4,.7,d=.5,a=.03),L(M1+'chain_loop',.4,.8,d=.55,a=.05)))
    S('rise',-20,mix(L(FS+'gate-2',.8,.6,d=1.1,a=.08,f=.4),L(M1+'brick_scrape',.6,.6,d=1,a=.05,f=.4),L(PR+'BDrumNewhit_v5_rr2_Sum',.5,.8,d=.9),L(IM+'impactMetal_heavy_002',.5,.7,at=.8),rm=.3))
    S('door',-19,mix(L(FS+'gate-2',.7,.7,d=1.3,f=.5,a=.04),L(OG+'hiss-1',.35,.5,d=.9,a=.05,f=.5),L(IM+'impactMetal_heavy_001',1,.55,at=1.05),L(PR+'BDrumNewhit_v6_rr1_Sum',.7,.8,d=.9,at=1.05),L(RP+'metalLatch',.4,.7,at=1.2),rm=.5,kind='hall',dur=2.4))
    S('doorS',-25,mix(L(RP+'doorOpen_1',.8,.9),L(RP+'metalLatch',.3,.8),L(RP+'creak2',.25,.8,at=.25)),mix(L(RP+'doorOpen_2',.8,.9),L(RP+'metalClick',.3,.8)))
    S('shutterL',-21,mix(L(PR+'Ratchet1-Fast_v1_rr1_Sum',.6,.6,d=.5),L(M1+'chain_grind',.5,.9,d=.5),L(IM+'impactMetal_heavy_003',.9,.6,at=.42),L(IM+'impactPlate_heavy_001',.5,.7,at=.42),rm=.35,dur=1.3))
    S('shutter',-28,mix(L(OG+'camera-3',1),L(OG+'lever-1',.4)),mix(L(OG+'camera-2',1),L(OG+'lever-2',.4)))
    S('vac',-23,mix(L(OG+'hiss-3',.6,.6,r2=.3,d=2.7,a=.15,f=1.4,loop=1),L(FS+'generator-2',.8,.9,r2=.4,d=2.8,a=.2,f=1.2),L(OG+'whoosh-3',.4,.6,s=1,d=2.6,a=.3,f=1.4)))
    S('spin',-21,mix(L(FS+'generator-2',.9,.5,r2=1.5,d=2.6,a=.3,f=.6),L(M1+'chaingrindLoop',.35,.5,r2=1.3,d=2.6,a=.3,f=.6,loop=1),L(CY+'susp_hit_softmall_roll2_cresc',.4,.7,d=2.6,a=.5,f=.4)))
    S('spindown',-20,mix(L(FS+'generator-2',.8,1.4,r2=.25,d=2.6,a=.02,f=1),L(M1+'chaingrindLoop',.5,1.4,r2=.2,d=2.4,a=.02,f=.9,loop=1),L(FS+'tire_skid-1',.4,.5,d=1.2,a=.02,f=.6),L(FS+'gate-2',.4,.4,d=2.6,a=.2,f=1)))
    S('platen',-24,mix(L(FS+'generator-2',.9,.45,s=1,d=3,a=.001,f=.001),L(M1+'brick_scrape',.35,.45,d=3,a=.001,f=.001,loop=1,lp=700),L(FS+'fridge-3',.5,1.2,s=2,d=3,a=.001,f=.001)))
    S('grind',-18,mix(L(M1+'chain_grind',.7,1.1,d=1.1,a=.03,f=.3,loop=1),L(OG+'sawing-2',.6,.8,d=1.1,a=.03,f=.3,loop=1),L(OG+'drill-1',.5,.7,r2=1.1,d=1.1,a=.03,f=.3),L(CY+'susp_FX_scrape_continuous',.5,1.2,d=1.1,a=.03,f=.3),drv=.6))
    S('grindS',-25,mix(L(CY+'susp_FX_scrape_1',.8,1.6,d=.55,a=.02,f=.25),L(FS+'tire_skid-2',.5,1.1,d=.5,a=.02,f=.25)))
    S('scrape',-23,mix(L(M1+'brick_scrape',.8,1,d=1.5,a=.05,f=.5,loop=1),L(CY+'susp_FX_scrape_3',.5,1,d=1.5,a=.05,f=.5),L(OG+'sawing-1',.4,.7,d=1.5,a=.05,f=.5)))
    S('slide',-27,mix(L(M1+'brick_scrape2',.7,.7,d=2,a=.001,f=.001,loop=1),L(M1+'chain_loop',.6,.7,d=2,a=.001,f=.001,loop=1),L(WO+'maraca_shake',.25,.8,d=2,a=.001,f=.001,loop=1)))
    S('eat',-28,mix(L(M1+'chain_loop',.6,1.4,d=.22),L(IM+'impactMetal_light_002',.7,.9),L(OG+'eat-1',.4,.7,d=.3)))
    S('riser',-20,mix(L(CY+'susp_hit_softmall_roll2_cresc',.8,1,d=.95,a=.4,f=.03),L(OG+'electric-1',.4,.8,r2=1.9,d=.95,a=.5,f=.03),L(FS+'generator-1',.5,.7,r2=1.8,d=.95,a=.4,f=.03)))
    S('down',-20,mix(L(FS+'generator-2',.8,1.5,r2=.15,d=1.6,a=.01,f=.7),L(FS+'fridge-1',.5,2,r2=.3,d=1.5,a=.01,f=.7),L(IM+'impactMetal_heavy_004',.5,.6),L(PR+'BDrumNewhit_v5_rr1_Sum',.5,.7,d=1.2),rm=.3,kind='hall',dur=2))
    S('sub',-21,mix(L(GO+'gong_hit_pp',.8,.5,d=2.6,f=1.8),L(GI+'mf_1',.7,.6,d=1.6,f=1),L(V+'Strings/Solo Contrabass/SusNV/'+CBN,.6,.7,d=2.4,a=.2,f=1.4),rm=.5,kind='hall',dur=3))
    S('gong',-16,mix(L(GO+'gong_hit_fff',1,.75,d=5,f=3.4),L(GI+'ff_2',.7,.7,d=1.6,f=1),L(PR+'BDrumNewhit_v7_rr2_Sum',.6,.75,d=1.6),L(V+'Keys/Upright Nr1/UR1_C1_f_RR1',.5,.75,d=4,f=2.4),rm=.5,kind='hall',dur=5))
    S('swell',-20,mix(L(CY+'susp_hit_softmall_roll5_long_p',.5,.8,d=3.8,a=1.5,f=.8),L(V+'Strings/Solo Contrabass/Trem/'+CBT,.9,.8,d=3.8,a=1.8,f=.8),L(GO+'gong_roll_long_f',.6,.7,d=3.8,a=2,f=.8),rm=.4,kind='hall',dur=4.4))
    S('lamp',-22,*[mix(L(OG+'lever-1',.6,.6),L(IM+f'impactMetal_medium_00{i}',.9,.6),L(M1+f'zap{i+5}',.25,.7),L(IM+f'impactSoft_heavy_00{i}',.6,.7),rm=.7,kind='hall',dur=1.4) for i in(0,1)])
    S('lock',-19,mix(L(RP+'metalLatch',.7,.6),L(IM+'impactMetal_medium_003',.7,.6),L(PR+'BDrumNewhit_v4_rr1_Sum',.5,.9,d=.6),L(OG+'unlock-1',.4,.8),rm=.4,kind='hall',dur=1.3))
    S('iris',-28,mix(L(PR+'Ratchet1-Slow_v1_rr1_Sum',.6,1.2,d=.5),L(RP+'drawKnife2',.3,.8,d=.4),L(OG+'camera-1',.4,.7),dur=.8))
    S('scan',-26,mix(L(FS+'fridge-1',.7,1.2,r2=2.2,s=1,d=2.2,a=.3,f=.7,hp=150),L(M1+'vibraring4',.4,.6,r2=.9,d=2.2,a=.4,f=.8),L(OG+'wind-1',.4,1.5,r2=2.2,d=2.2,a=.4,f=.7)))
    S('needle',-28,*[mix(L(RP+'knifeSlice',.4,1.6,d=.14),L(IM+f'impactMetal_light_00{i+1}',.7,1.5,d=.15),L(IF+'tick_002',.3)) for i in(0,1)])
    S('print',-28,mix(L(OG+'typewriter-2',.4,1.4,d=.3),L(M1+'vibraring1',.6,1.3,d=.7,f=.5),L(OG+'electric-1',.2,1.6,d=.4,a=.05)))
    S('pad',-28,mix(L(V+'Percussion/Marimba/Marimba_hit_Outrigger_C4_loud_01',1,1,d=.7,f=.5),L(OG+'lever-2',.3)))
    # ---- 관제실·현실의 사물 ----
    S('static',-29,mix(L(OG+'rain-3',.8,1.6,s=.5,d=.32,hp=900,a=.005,f=.1),L(OG+'electric-1',.4,1.5,d=.25,hp=800),L(OG+'lever-2',.3)),mix(L(OG+'rain-3',.8,1.7,s=1.4,d=.28,hp=900,a=.005,f=.1),L(OG+'electric-1',.4,1.4,s=2,d=.25,hp=800)))
    S('flick',-32,mix(L(OG+'electric-1',.7,1.7,s=1.7,d=.09,hp=900),L(IF+'click_003',.3)),mix(L(OG+'electric-1',.7,1.9,s=3,d=.08,hp=900),L(IF+'click_001',.3)))
    S('crtoff',-21,mix(L(OG+'lever-1',.8,.7),L(FS+'fridge-1',.6,3,r2=.3,d=.6,a=.005,f=.35),L(OG+'electric-1',.35,1.4,d=.3,f=.2),L(IM+'impactSoft_heavy_003',.6,.8),rm=.4,kind='hall',dur=1.3))
    S('thump',-19,mix(L(OG+'heartbeat-1',.5,.6,s=.55,d=.7),L(GI+'f_1',.9,.55,d=1.3,f=.9),L(OG+'thunder-1',.4,.5,s=.7,d=1.4,a=.03,f=1),rm=.5,kind='hall',dur=1.8,drv=.3))
    S('heart',-21,mix(L(OG+'heartbeat-1',1,1,lp=900),L(PR+'BDrumNewhit_v2_rr1_Sum',.4,.8,at=.05,d=.5)))
    S('ear',-37,mix(L(V+'Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_A6_p',1,1.2,s=.5,d=3.4,a=.9,f=1.6),L(GO+'gong_scrape_3',.15,2,d=2.5,a=.6,f=1.4)))
    S('deep',-22,mix(L(FS+'fridge-3',.8,1,s=2,d=5.5,a=1.8,f=2),L(V+'Strings/Solo Contrabass/SusNV/'+CBN,.9,.6,d=5.5,a=1.6,f=2),L(GO+'gong_roll_long_f',.35,.45,d=5.5,a=2.4,f=1.8)))
    S('rumble',-24,mix(L(OG+'thunder-1',.9,.55,s=.5,d=2.4,a=.4,f=1.2),L(M1+'brick_scrape',.3,.4,d=2.2,a=.3,f=1,loop=1,lp=600)))
    S('vent',-30,mix(L(OG+'wind-1',.5,.6,d=3.4,a=.8,f=1.4),L(FS+'generator-1',.4,.5,d=3.4,a=.8,f=1.2,lp=900)))
    S('air',-22,mix(L(OG+'spray-2',.4,.35,d=4.2,a=.3,f=1,loop=1),L(OG+'rain-3',.6,1.1,d=4.2,a=.35,f=1.1,loop=1,hp=300),L(OG+'whoosh-3',.7,.7,d=4.2,a=.4,f=1.1)))
    S('buzz',-27,mix(*[l for t in(0,.34) for l in(L(FS+'bee-1',.8,.62,s=.2,d=.25,at=t,a=.015,f=.03,lp=2600,loop=1),L(WO+'guiro_short',.12,.6,d=.24,at=t),L(IM+'impactWood_light_002',.12,.7,at=t))]))
    S('ringp',-26,mix(L(OG+'phone_ring-1',1,1,d=2.6,f=.3,lp=5000),rm=.2,dur=3))
    S('noti',-28,mix(L(V+'Percussion/Marimba/Marimba_hit_Outrigger_C6_loud_01',.8,1,d=.5,f=.35),L(V+'Percussion/Marimba/Marimba_hit_Outrigger_G4_loud_01',.7,1.5,d=.6,f=.4,at=.09)))
    S('pop',-29,*[mix(L(V+f'Percussion/Marimba/Marimba_hit_Outrigger_{n}_loud_01',1,r,d=.4,f=.3),L(OG+f'pop-{i+1}',.25,.9)) for i,(n,r) in enumerate((('F5',1),('F5',1.12)))])
    S('send',-29,mix(L(OG+'whoosh-1',.5,2.2,d=.2,a=.03,f=.12),L(V+'Percussion/Marimba/Marimba_hit_Outrigger_B4_loud_01',.6,1,d=.35,at=.06,f=.25)))
    S('stamp',-20,*[mix(L(IM+f'impactWood_medium_00{i}',1,.7),L(RP+f'bookPlace{i+1}',.8,.9),L(OG+f'paper-{i+1}',.25,1.1,d=.2),L(IM+f'impactPlank_medium_00{i}',.4,.6)) for i in range(3)])
    S('slip',-26,mix(L(RP+'bookPlace1',.7,1.3),L(OG+'paper-3',.6,.9,d=.5),L(IM+'impactWood_light_002',.4,.8,at=.3)))
    S('paperfall',-25,mix(*[L(OG+f'paper-{1+i%5}',.6,.8+.07*i,at=.3*i+.05*(i%3),d=.5) for i in range(8)],*[L(CA+f'card-slide-{1+i}',.5,.8,at=.2+.38*i) for i in range(7)],L(OG+'leaves-1',.3,.7,d=3,a=.4,f=1.2,loop=1)))
    S('pencil',-33,*[mix(L(OG+'pencil-1',1,1,s=.1+.3*i,d=.24,f=.06)) for i in range(4)])
    S('page',-27,*[mix(L(OG+f'page_turn-{i+1}',1),L(RP+f'bookFlip{i+1}',.4)) for i in range(3)])
    S('wipe',-28,*[mix(L(RP+f'cloth{i+1}',1,.9),L(OG+'squish-3',.12,1.4)) for i in range(3)])
    S('cloth',-29,*[mix(L(RP+f'cloth{i+3}',1,.85),L(RP+'clothBelt',.4,.8)) for i in(0,1)])
    S('chair',-27,mix(L(RP+'creak1',.6,.7),L(RP+'handleSmallLeather2',.6,.8),L(IM+'impactSoft_medium_002',.6,.8)))
    S('clink',-31,*[mix(L(OG+f'dishes-{i+1}',.7,1,d=.35),L(FS+f'porcelain-{i+1}',.6)) for i in range(4)])
    S('rattle',-29,mix(L(RP+'metalPot1',.6,1,d=.3),L(M2+'spoons_fun',.5,1,d=.35),L(RP+'handleCoins',.3,.8,d=.3)))
    S('boxfall',-23,mix(L(IM+'impactPlank_medium_001',.9,.7),L(RP+'bookPlace2',.7,.8,at=.05),L(IM+'impactTin_medium_002',.4,.8,at=.12),L(OG+'paper-2',.4,.9,at=.15)))
    S('tapdial',-32,*[mix(L(K+f'ui-audio/click{i+1}',1,.9),L(IM+'impactGeneric_light_001',.3)) for i in(0,1)])
    S('busP',-23,mix(L(FS+'traffic-1',.6,.8,s=5,d=9,a=3,f=3),L(FS+'generator-2',.8,.55,r2=.42,d=9,a=2.4,f=3.2),L(OG+'hiss-1',.25,.6,at=6.6,d=.8,a=.05,f=.5)))
    S('bird',-31,mix(L(OG+'bird-2',1,1.05,s=.4,d=1.6,a=.05,f=.4,hp=900),rm=.4,kind='hall',dur=2.2),mix(L(OG+'bird-3',1,1.05,d=1.8,a=.05,f=.4,hp=900),rm=.4,kind='hall',dur=2.4))
    S('valve',-24,mix(L(PR+'Ratchet1-Slow_v1_rr1_Sum',.6,.8,d=.6),L(FS+'gate-2',.5,.8,d=.8),L(OG+'hiss-1',.5,.5,d=1.6,at=.4,a=.1,f=.9,loop=1),L(OG+'water_flow-1',.6,.7,d=1.9,at=.5,a=.2,f=.9)))
    # 종소리(정해진 음): 하프와 글로켄을 겹침
    for m in(55,60,65,70,75,80,85,90):
        h=min(T['harp'],key=lambda q:abs(q[1]-m)); gk=min(T['glk'],key=lambda q:abs(q[1]-(m+12 if m+12>=79 else m+24)))
        S(f'bell{m}',-25,mix(L(V+h[0],.8,2**((m-h[1]-h[3]/100)/12),d=2.4,f=1.6),L(V+gk[0],.3,2**((((m+12 if m+12>=79 else m+24))-gk[1])/12),d=2.2,f=1.6),rm=.35,kind='hall',dur=2.6))
ls=lambda d,k='':sorted(f[:-4] for f in os.listdir(V+d) if f.endswith('.wav') and k in f)
TR1=ls('VSCO 1 Percussion/varMetal/triangle/1');CBT=ls('Strings/Solo Contrabass/Trem','E1')[0] if ls('Strings/Solo Contrabass/Trem','E1') else ls('Strings/Solo Contrabass/Trem')[0]
CBN=ls('Strings/Solo Contrabass/SusNV','_E0_')[0] if ls('Strings/Solo Contrabass/SusNV','_E0_') else ls('Strings/Solo Contrabass/SusNV')[0]
VAT=ls('Strings/Viola Section/trem','C3')[0] if ls('Strings/Viola Section/trem','C3') else ls('Strings/Viola Section/trem')[0];TUB=ls('Brass/Tuba/sus','v3')[2] if len(ls('Brass/Tuba/sus','v3'))>2 else ls('Brass/Tuba/sus')[-3];HNM=ls('Brass/F Horn/mute','v3')[0] if ls('Brass/F Horn/mute','v3') else ls('Brass/F Horn/mute')[0]
def loud(y):
    a=np.stack([y,y],1)*.707; b=shelf(sosfilt(butter(2,60,'high',fs=SR,output='sos'),a,axis=0),0,4,f2=1600); e=uniform_filter1d((b**2).sum(1),min(len(y),int(.12*SR))); return -.691+10*np.log10(e.max()+1e-12)
if __name__=='__main__':
    build(); mk=np.zeros(int(.3*SR)); mk[int(.1*SR)]=.95; out=[mk]; pos=len(mk); MAP={}
    for n,(db,vs) in B.items():
        MAP[n]=[]
        for y in vs:
            g=10**((db+8-loud(y))/20); y=y*g; pk=np.abs(y).max()
            if pk>.93: y=np.tanh(y/pk*1.6)/np.tanh(1.6)*.93 if pk<2.2 else np.tanh(y/pk*2.4)/np.tanh(2.4)*.93
            loopy=n in('arc','platen','slide')
            if loopy: c=int(.25*SR); w=np.linspace(0,1,c); z=y[:-c].copy(); z[:c]=y[:c]*np.sqrt(w)+y[-c:]*np.sqrt(1-w); y=np.concatenate([z[-2205:],z,z[:2205]]); MAP[n].append([round((pos+2205)/SR,4),round(len(z)/SR,4)])
            else: MAP[n].append([round(pos/SR,4),round(len(y)/SR,4)])
            out+= [y,np.zeros(int(.06*SR))]; pos+=len(y)+int(.06*SR)
    a=np.concatenate(out); print('길이',round(len(a)/SR,1),'초, 소리',len(B),'종, 변형',sum(len(v[1]) for v in B.values()),'peak',np.abs(a).max().round(2))
    np.save('/tmp/sfx.npy',a.astype(np.float32)); save(np.stack([a,a],1),'../../../game/dust/audio/sfx.mp3',64,mono=True); json.dump(MAP,open('sfxmap.json','w'),separators=(',',':')); json.dump(sorted(USED),open('sfxused.json','w'),indent=0); print('녹음',len(USED),'개', os.path.getsize('../../../game/dust/audio/sfx.mp3')//1024,'KB')
