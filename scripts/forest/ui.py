"""창·버튼 테두리와 로고. 게임 그림과 같은 도트 크기로 쓴다."""
from kit import *
import base64,io,json,os
from PIL import ImageFont,ImageDraw
def uri(s):
    b=io.BytesIO(); s.img().save(b,'PNG'); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
INK=(43,26,36); PAPER=(255,246,220)
def cut(s,n=1):  # 모서리 깎기
    m=np.zeros((s.h,s.w),bool); X,Y=s.X,s.Y; dx=np.minimum(X,s.w-1-X); dy=np.minimum(Y,s.h-1-Y); return dx+dy<n
def panel():
    s=S(40,40); s.flat(~cut(s,3),INK); q=s.rect(1,1,38,38)&~cut(s,4)
    d=np.minimum(np.minimum(s.X,39-s.X),np.minimum(s.Y,39-s.Y))
    horiz=np.minimum(s.Y,39-s.Y)<np.minimum(s.X,39-s.X); lit=np.where(horiz,s.Y<20,s.X<20)
    s.put(q,'wood',np.where(d==1,np.where(lit,5.4,3.4),np.where(d==6,1.4,np.where(lit,4.2,3.1)-(d==3)*.8-(d==5)*.5)))
    s.flat(s.rect(7,7,26,26),INK); s.flat(s.rect(8,8,24,24),PAPER); s.flat(s.rect(8,8,24,1),(236,214,172)); s.flat(s.rect(8,8,1,24),(244,226,190))
    for x,y in((3,3),(34,3),(3,34),(34,34)):
        s.put(s.rect(x-1,y-1,5,5)&~(s.rect(x-1,y-1,1,1)|s.rect(x+3,y-1,1,1)|s.rect(x-1,y+3,1,1)|s.rect(x+3,y+3,1,1)),'gold',np.where((s.X+s.Y)<x+y+2,5,2.6)); s.px(x+1,y+1,INK)
    return s
def btn(ramp,down=False):
    s=S(18,18); s.flat(~cut(s,2),INK); q=s.rect(1,1,16,16)&~cut(s,3)
    s.put(q,ramp,3); s.put(q&(s.Y==1),ramp,5.2); s.put(q&(s.Y==2),ramp,4.1); s.put(q&(s.X==1)&(s.Y<13),ramp,4.2); s.put(q&(s.Y>=13),ramp,1.6); s.put(q&(s.Y==13),ramp,.9); s.put(q&(s.X==16)&(s.Y<13),ramp,2.2); return s
def card(on=False):
    s=S(14,14); s.flat(~cut(s,2),(196,150,104) if not on else (208,138,62)); s.flat(s.rect(1,1,12,12)&~cut(s,3),(255,252,240) if not on else (255,240,186)); s.flat(s.rect(2,12,10,1),(236,216,180) if not on else (250,214,134)); return s
def chip():
    s=S(14,14); s.flat(~cut(s,2),INK); q=s.rect(1,1,12,12)&~cut(s,3); s.flat(q,(92,56,56)); s.flat(q&(s.Y==1),(150,100,84)); s.flat(q&(s.Y==12),(62,36,44)); return s
def plate():
    s=S(28,28); s.flat(~cut(s,3),INK); q=s.rect(1,1,26,26)&~cut(s,4); g=h2(s.X//9,s.Y//1,7)
    s.put(q,'wood',np.where(s.Y==1,5.4,np.where(s.Y==2,4.2,np.where(s.Y>=25,1.2,np.where(s.Y%6==0,1.7,2.7+(g-.5)*.7)))))
    for x in(4,22): s.px(x,4,R['gold'][5]); s.px(x+1,4,R['gold'][3]); s.px(x,5,R['gold'][3]); s.px(x+1,5,R['gold'][1])
    return s
def slot(c):
    s=S(9,9); s.flat(~cut(s,1),INK); C={'n':((226,204,160),(244,228,190)),'q':((222,116,44),(255,186,92)),'o':((92,150,58),(172,216,96))}[c]; s.flat(s.rect(1,1,7,7),C[0]); s.flat(s.rect(1,1,7,2)|s.rect(1,1,2,5),C[1]); return s
FN=os.environ.get('FONTS','/tmp/fonts')
def glyphs(text,font,size,gap=1,fat=0):
    """두꺼운 글자를 1비트 도트로"""
    f=ImageFont.truetype(font,size); im=[]; 
    for ch in text:
        if ch==' ': im.append(np.zeros((size+14,9),bool)); continue
        b=f.getbbox(ch); w,h=b[2]-b[0]+2,size+14; g=Image.new('L',(w,h),0); ImageDraw.Draw(g).text((1-b[0],2),ch,font=f,fill=255); q=np.asarray(g)>118; q=np.pad(q,((0,0),(fat,fat))); k=q
        for _ in range(fat): k=k|np.roll(k,1,1)
        im.append(k)
    W=sum(a.shape[1]+gap for a in im); H=max(a.shape[0] for a in im); m=np.zeros((H,W),bool); x=0; spans=[]
    for a in im: m[:a.shape[0],x:x+a.shape[1]]|=a; spans.append((x,x+a.shape[1])); x+=a.shape[1]+gap
    ys=np.where(m.any(1))[0]; return m[ys[0]:ys[-1]+1],spans
def logo(l1,l2,z1,z2,font,f1=None,fat=0):
    a,_=glyphs(l1,f1 or font,z1,2,fat); b,sp=glyphs(l2,font,z2,2); W=max(a.shape[1],b.shape[1])+44; H=a.shape[0]+b.shape[0]+46; s=S(W,H)
    def word(m,x,y,ramp,seed):
        M=np.zeros((H,W),bool); M[y:y+m.shape[0],x:x+m.shape[1]]=m; o=dil8(dil8(M)); sh=o.copy()
        for k in range(1,5): sh|=np.roll(o,k,0)
        s.flat(sh,INK); lo=np.zeros_like(M)
        for k in range(1,4): lo|=np.roll(M,k,0)
        s.put(lo&~M,'wood',1.6)
        v=(s.Y-y)/m.shape[0]; t=4.7-v*2.0+(h2(s.X//3,s.Y//2,seed)-.5)*.5
        up=M&~np.roll(M,1,0); lf=M&~np.roll(M,1,1); dn=M&~np.roll(M,-1,0); rt=M&~np.roll(M,-1,1)
        t=np.where(up|np.roll(up,1,0),t+1.3,t); t=np.where(lf,t+.7,t); t=np.where(rt,t-.8,t); t=np.where(dn,t-1.5,t); s.put(M,ramp,np.clip(t,1.5,6))
        return M
    x1=(W-a.shape[1])//2-2; x2=(W-b.shape[1])//2; y1=14; y2=y1+a.shape[0]+11
    word(a,x1,y1,'cream',2); M=word(b,x2,y2,'olive',5)
    # 새싹과 잎
    def leaf(x,y,d,r='leaf'):
        q=s.poly([(x,y),(x+4*d,y-6),(x+11*d,y-7),(x+9*d,y-1),(x+4*d,y+2)]); s.put(q,r,4.6-((s.Y-y)*.3+(s.X-x)*d*.12)); s.edge(q,INK); s.put(s.line([(x+1*d,y),(x+8*d,y-5)],1),r,2)
    s.put(s.rect(x1+8,y1-7,2,8),'leaf',2.6); leaf(x1+8,y1-5,-1); leaf(x1+9,y1-3,1)
    ex=x1+a.shape[1]
    from bld import wafer
    wafer(s,ex+15,y1+a.shape[0]//2-1,12)
    for (x,y,d) in ((x2-2,y2+8,-1),(x2+b.shape[1]+1,y2+b.shape[0]-9,1),(x2+b.shape[1]//2-6,y2-1,1)): leaf(x,y,d)
    def flower(x,y,c):
        for i,j in((0,-2),(-2,0),(2,0),(0,2)): s.flat(s.rect(x+i-1,y+j-1,3,3),INK)
        for i,j in((0,-2),(-2,0),(2,0),(0,2)): s.flat(s.rect(x+i-1,y+j-1,2,2),R[c][5])
        s.flat(s.rect(x-1,y-1,2,2),R['gold'][4])
    flower(x2+6,y2+b.shape[0]+1,'pink'); flower(x2+b.shape[1]-16,y2+1,'cream'); flower(x1+a.shape[1]//2,y1-1,'pink')
    return s.crop()
def cross():
    s=S(12,12); 
    for k in range(8): s.flat(s.rect(k+1,k+1,3,3)|s.rect(8-k,k+1,3,3),INK)
    o=s.a.copy(); m=s.a[...,3]>0; s.flat(dil8(m)&~m,(92,20,38)); 
    s.put(m,'cream',5.4-(s.Y>7)*1.2); return s
UI=dict(cross=cross(),panel=panel(),plate=plate(),green=btn('leaf'),teal=btn('teal'),gold=btn('gold'),grey=btn('stone'),red=btn('red'),blue=btn('blue'),card=card(),cardon=card(True),chip=chip(),sn=slot('n'),sq=slot('q'),so=slot('o'))
if __name__=='__main__':
    import glob
    from fontTools.ttLib import TTFont
    # 로고 바탕 글자: 베이글 팻 원의 윤곽만 빌려 도트로 바꿈
    def one(txt,fam='bagel-fat-one'):
        from fontTools.merge import Merger,Options
        from fontTools import subset
        ps=[];left=set(txt)
        for f in sorted(glob.glob(f'{FN}/{fam}/package/files/*-400-normal*.woff2')):
            t=TTFont(f); h=left&{chr(c) for c in t.getBestCmap()}
            if h:
                o=subset.Options(); o.drop_tables+=['GSUB','GPOS','GDEF','vhea','vmtx','VORG','BASE']; q=subset.Subsetter(o); q.populate(text=''.join(h)); q.subset(t); t.flavor=None; p=f'/tmp/_{fam}{len(ps)}.ttf'; t.save(p); ps.append(p); left-=h
        if len(ps)>1: m=Merger(Options(drop_tables=['GSUB','GPOS','GDEF'])).merge(ps); m.save(f'/tmp/_{fam}.ttf'); return f'/tmp/_{fam}.ttf'
        return ps[0]
    fo=one('반도체공장FORESTCHIPWORKS'); f1=one('숲속의','black-han-sans')
    L=dict(ko=logo('숲속의','반도체공장',40,49,fo,f1,1),en=logo('FOREST','CHIP WORKS',40,39,fo))
    out={k:uri(v) for k,v in UI.items()}; out['logo']={k:[uri(v),int(v.w),int(v.h)] for k,v in L.items()}
    json.dump(out,open('ui.json','w'))
    sh=Image.new('RGBA',(300,330),(84,150,60,255)); sh.alpha_composite(L['ko'].img(),(10,4)); sh.alpha_composite(L['en'].img(),(10,130)); x=6
    for k,v in UI.items(): sh.alpha_composite(v.img(),(x,280)); x+=v.w+3
    sh.convert('RGB').resize((1200,1320),0).save('/tmp/ui.png'); print({k:(v.w,v.h) for k,v in L.items()})
