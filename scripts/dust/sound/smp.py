"""악기 녹음 읽기, 실제 음높이 측정, 연주(렌더) 도구"""
import numpy as np, os, re, json, glob, subprocess
from scipy.signal import resample_poly, fftconvolve, butter, sosfilt, get_window
V=os.path.join(os.environ.get('VSCO','vsco-2-ce'),'') # git clone https://github.com/sgossner/VSCO-2-CE
SR=44100
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
_c={}
def load(p,mono=False):
    if p in _c: return _c[p]
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    a=np.frombuffer(r,dtype=np.float32).reshape(-1,2).astype(np.float64)
    _c[p]=a; return a
def onset(a,th=.02):
    m=np.abs(a).max(1); pk=m.max() or 1
    i=np.argmax(m>pk*th); return max(0,i-int(.002*SR))
INS={ # 이름:(폴더, 정규식(음이름,옥타브,세기))
 'pno':('Keys/Upright Nr1',r'UR1_([A-G]#?)(\d)_(pp|mf|f)_RR(\d)'),
 'harp':('Strings/Harp',r'KSHarp_([A-G]#?)(\d)_(\w+)'),
 'vcs':('Strings/Cello Section/susvib',r'susvib_([A-G]#?)(\d)_v(\d)'),
 'vct':('Strings/Cello Section/trem',r'([A-G]#?)(\d)_v(\d)'),
 'vcp':('Strings/Cello Section/pizzT',r'([A-G]#?)(\d)_v(\d)_(?:rr)?(\d)'),
 'vcc':('Strings/Cello Section/spic',r'([A-G]#?)(\d)_v(\d)_(?:rr)?(\d)'),
 'vas':('Strings/Viola Section/susvib',r'([A-G]#?)(\d)_v(\d)'),
 'vat':('Strings/Viola Section/trem',r'([A-G]#?)(\d)_v(\d)'),
 'vac':('Strings/Viola Section/spic',r'([A-G]#?)(\d)_v(\d)_(?:rr)?(\d)'),
 'vns':('Strings/Violin Section/susVib',r'([A-G]#?)(\d)_v(\d)'),
 'vnt':('Strings/Violin Section/Trem',r'([A-G]#?)(\d)_v(\d)'),
 'vnp':('Strings/Violin Section/Pizz',r'([A-G]#?)(\d)_v(\d)_(?:rr)?(\d)'),
 'vnc':('Strings/Violin Section/Spic',r'([A-G]#?)(\d)_v(\d)_(?:rr)?(\d)'),
 'sv':('Strings/Solo Violin/Arco Vib',r'ArcoVib_([A-G]#?)(\d)_(p|f)'),
 'cbs':('Strings/Solo Contrabass/SusVib',r'SusVib_([A-G]#?)(\d)_v(\d)'),
 'cbn':('Strings/Solo Contrabass/SusNV',r'([A-G]#?)(\d)_v(\d)'),
 'cbt':('Strings/Solo Contrabass/Trem',r'([A-G]#?)(\d)_v(\d)'),
 'cbp':('Strings/Solo Contrabass/Pizz',r'([A-G]#?)(\d)_v(\d)_rr(\d)'),
 'cbc':('Strings/Solo Contrabass/Spic',r'([A-G]#?)(\d)_v(\d)_rr(\d)'),
 'hn':('Brass/F Horn/sus',r'sus_([A-G]#?)(\d)_v(\d)'),
 'hns':('Brass/F Horn/stac',r'([A-G]#?)(\d)_v(\d)_(?:rr)?(\d)'),
 'hnm':('Brass/F Horn/mute',r'([A-G]#?)(\d)_v(\d)'),
 'tb':('Brass/Tenor Trombone/sus',r'([A-G]#?)(\d)_v(\d)'),
 'tbs':('Brass/Tenor Trombone/stac',r'([A-G]#?)(\d)_v(\d)_(?:rr)?(\d)'),
 'tu':('Brass/Tuba/sus',r'([A-G]#?)(\d)_v(\d)'),
 'tus':('Brass/Tuba/stac',r'([A-G]#?)(\d)_v(\d)_(?:rr)?(\d)'),
 'cl':('Woodwinds/Clarinet/susLong',r'([A-G]#?)(\d)_v(\d)'),
 'cls':('Woodwinds/Clarinet/stac',r'([A-G]#?)(\d)_v(\d)_(?:rr)?(\d)'),
 'fl':('Woodwinds/Flute/susvib',r'([A-G]#?)(\d)_v(\d)'),
 'bn':('Woodwinds/Bassoon/sus',r'([A-G]#?)(\d)_v(\d)'),
 'bns':('Woodwinds/Bassoon/stac',r'([A-G]#?)(\d)_v(\d)_(?:rr)?(\d)'),
 'ob':('Woodwinds/Oboe/Vib',r'([A-G]#?)(\d)_v(\d)'),
 'orgq':('Keys/Organ/Quiet',r'Man3Quiet_(1\d\d)'),
 'orgp':('Keys/Organ/Quiet',r'PedalQuiet_(0\d\d)'),
 'orgl':('Keys/Organ/Loud',r'Open_(\d\d)'),
 'mar':('Percussion/Marimba',r'([A-G]#?)(\d)'),
 'xyl':('Percussion/Xylo',r'([A-G]#?)(\d)'),
 'glk':('Percussion/Glock',r'([A-G]#?)(\d)'),
}
VL={'pp':0,'p':0,'mp':0,'mf':1,'f':2}
def f0(a,lo,hi):
    """후보 음(주파수 비율)마다 배음 합을 재서 가장 그럴듯한 기본음을 고름"""
    x=a.mean(1); n=min(len(x),SR); s=int(.12*SR) if len(x)>SR*.5 else int(.03*SR)
    x=x[s:s+n]
    if len(x)<4096: return None
    N=1<<18; X=np.abs(np.fft.rfft(x*np.hanning(len(x)),N)); return X,SR/N
def refine(X,df,f,width=60):
    a,b=int(f*2**(-width/1200)/df),int(f*2**(width/1200)/df)+2
    if b<=a+2 or b>=len(X): return f,1e-9
    if a<1: a=1
    k=a+np.argmax(X[a:b]); 
    if 0<k<len(X)-1:
        l,c,r=np.log(X[k-1:k+2]+1e-12); d=(l-r)/(2*(l-2*c+r)+1e-12); k=k+np.clip(d,-1,1)
    return k*df,X[int(k)]
if __name__=='__main__':
    out={}
    for name,(d,rx) in INS.items():
        rows=[]
        for p in sorted(glob.glob(V+glob.escape(d)+'/*.wav')):
            m=re.search(rx,os.path.basename(p),re.I)
            if not m: continue
            if name[:3]=='org': rows.append([p,int(m[1]) if name=='orgl' else int(m[1])-100 if m[1][0]=='1' else int(m[1])-64,-1,'1']);continue
            pc=(PC[m[1][0]]+(1 if '#' in m[1] else 0)); o=int(m[2]); v=m[3] if m.lastindex>=3 else '1'
            rows.append([p,pc,o,v])
        # 옥타브 어긋남: 폴더 전체에서 기본음 세기로 투표
        votes={-1:0,0:0,1:0,2:0} if name[:3]!='org' else {k/12:0 for k in range(0,48)}
        spec={}
        for p,pc,o,v in rows:
            r=f0(load(p),0,0)
            if r is None: continue
            X,df=r; spec[p]=r
            sc={}
            for s in votes:
                f=440*2**((pc+12*(o+1+s)-69)/12)
                h=0
                for q in range(1,9):
                    if f*q>9000: break
                    _,mg=refine(X,df,f*q,45); h+=np.log1p(mg/ (np.median(X[int(20/df):int(6000/df)])+1e-9))*(1 if q<4 else .6)
                # 반 배음에 힘이 있으면 한 옥타브 아래가 맞음
                od=0
                for q in (1,3,5): od+=np.log1p(refine(X,df,f*q/2,45)[1]/(np.median(X[int(20/df):int(6000/df)])+1e-9))
                sc[s]=h-od*.9
            votes[max(sc,key=sc.get)]+=1
        sh=max(votes,key=votes.get)
        if name in('cbp','cbc','glk','vnp','vcp','tus'): sh=1
        L=[]
        for p,pc,o,v in rows:
            if p not in spec: cents=0
            else:
                X,df=spec[p]; f=440*2**((pc+12*(o+1+sh)-69)/12); cs=[];ws=[]
                for q in range(1,7):
                    if f*q>8000: break
                    g,mg=refine(X,df,f*q,70); cs.append(1200*np.log2(g/(f*q))); ws.append(mg)
                i=np.argsort(cs); w=np.cumsum(np.array(ws)[i]); cents=float(np.array(cs)[i][np.searchsorted(w,w[-1]/2)])
            L.append([p[len(V):],round(pc+12*(o+1+sh)),v,round(cents,1)])
        out[name]=L; c=[abs(r[3]) for r in L]
        print(f"{name:5s} n={len(L):3d} oct{sh:+.2f} votes={ {k:v for k,v in votes.items() if v} } midi {min(r[1] for r in L) if L else 0}-{max(r[1] for r in L) if L else 0} |cents| med {np.median(c) if c else 0:.0f} max {max(c) if c else 0:.0f} vel {sorted(set(r[2] for r in L))}")
        _c.clear()
    json.dump(out,open('tune.json','w'))
