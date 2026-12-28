"""숲속의 반도체공장(game/forest/index.html) 조립.

순서: python world.py (지도·스프라이트) → python ui.py (창 테두리) → python build.py
필요한 것: pip install pillow numpy fonttools brotli, 그리고 글꼴
글꼴: npm pack @fontsource/jua @fontsource/do-hyeon @fontsource/bagel-fat-one 을 각각 jua, do-hyeon, bagel-fat-one 폴더에 풀고
그 위 폴더를 환경 변수 FONTS 로 지정
"""
import base64,glob,io,json,math,os,re,tempfile
from PIL import Image
from fontTools import subset
from fontTools.merge import Merger,Options
from fontTools.ttLib import TTFont
s=open('game.html').read(); en=open('en.json').read()
def img(p):
    b=io.BytesIO(); Image.open(p).save(b,'WEBP',lossless=True,quality=100,method=6,exact=True); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
chars={c for c in s+en if ord(c)>31}
F=os.environ.get('FONTS','/tmp/fonts')
def fnt(name,want):
    """나뉜 woff2 조각에서 필요한 글자만 모아 한 파일로"""
    parts=[];left=set(want)
    for f in sorted(glob.glob(f'{F}/{name}/package/files/{name}-*-400-normal*.woff2')):
        t=TTFont(f); hit=left&{chr(c) for c in t.getBestCmap()}
        if not hit: continue
        o=subset.Options(); o.layout_features=[]; o.hinting=False; o.glyph_names=False; o.drop_tables+=['GSUB','GPOS','GDEF','vhea','vmtx','VORG','DSIG','BASE']
        q=subset.Subsetter(o); q.populate(text=''.join(hit)); q.subset(t); t.flavor=None; p=f'{tempfile.gettempdir()}/_{name}{len(parts)}.ttf'; t.save(p); parts.append(p); left-=hit
    m=Merger(Options(drop_tables=['GSUB','GPOS','GDEF'])).merge(parts) if len(parts)>1 else TTFont(parts[0])
    b=io.BytesIO(); m.flavor='woff2'; m.save(b); print(name,len(b.getvalue()),'없는 글자',''.join(sorted(left))); return 'data:font/woff2;base64,'+base64.b64encode(b.getvalue()).decode(),left
JU,left=fnt('jua',chars); DH,left=fnt('do-hyeon',left); BG,_=fnt('bagel-fat-one',chars)
def ring(m):   # 글자 테두리
    w=float(m[1]); n=16 if w>2 else 12
    return ','.join(f'{w*math.cos(2*math.pi*i/n):.2f}px {w*math.sin(2*math.pi*i/n):.2f}px {m[2]}' for i in range(n))
s=re.sub(r'\{\{RING ([\d.]+) (#\w+)\}\}',ring,s)
r={'JU':JU,'DH':DH,'BG':BG,'BASE':img('base.png'),'ATLAS':img('atlas.png'),'WORLD':open('world.json').read(),'UI':open('ui.json').read(),'EN':en}
for k,v in r.items(): s=s.replace('{{'+k+'}}',v)
HEAD='''<title>숲속의 반도체공장 | 반도체새김</title>
<link rel="canonical" href="https://semicarve.com/game/forest/">
<link rel="icon" href="/favicon.ico">'''
s=s.replace('<title>숲속의 반도체공장</title>',HEAD)
open('../../game/forest/index.html','w').write(s); print('index',len(s.encode()))
# 번역 빠진 문구 찾기
E=json.loads(en); src=open('game.html').read()
ko=set(re.findall(r"T\('([^']*[가-힣][^']*)'",src))|{m for m in re.findall(r"(?:n|s|memo|tt):'([^']*[가-힣][^']*)'",src)}|{m for m in re.findall(r"cnt\('\w+','([^']+)'",src)}; print('no EN:',[k for k in ko if k not in E])
