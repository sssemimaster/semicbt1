"""숲속의 반도체공장(game/forest/index.html) 조립.

순서: python world.py (지도·스프라이트) → python ui.py (창 테두리) → python build.py
필요한 것: pip install pillow numpy fonttools brotli, 그리고 npm pack galmuri 로 받은 글꼴 폴더(dist)
글꼴 위치는 환경 변수 GALMURI 로 지정
"""
import base64,io,json,os,re
from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont
s=open('game.html').read(); en=open('en.json').read()
def img(p):
    b=io.BytesIO(); Image.open(p).save(b,'WEBP',lossless=True,quality=100,method=6,exact=True); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
chars=set(s)|{chr(i) for i in range(32,127)}|set(en)
def font(p):
    f=TTFont(p); o=subset.Options(); o.flavor='woff2'; o.layout_features=[]; o.hinting=False; o.name_IDs=[0,1,2,13,14]
    q=subset.Subsetter(o); q.populate(text=''.join(chars)); q.subset(f); b=io.BytesIO(); f.flavor='woff2'; f.save(b)
    miss=[c for c in chars if ord(c)>126 and ord(c) not in f.getBestCmap()]; print(p.split('/')[-1],len(b.getvalue()),'missing',''.join(miss)); return 'data:font/woff2;base64,'+base64.b64encode(b.getvalue()).decode()
D=os.environ.get('GALMURI','/tmp/package/dist').rstrip('/')+'/'
r={'F14':font(D+'Galmuri14.ttf'),'F11':font(D+'Galmuri11.ttf'),'F11B':font(D+'Galmuri11-Bold.ttf'),'BASE':img('base.png'),'ATLAS':img('atlas.png'),'WORLD':open('world.json').read(),'UI':open('ui.json').read(),'EN':en}
for k,v in r.items(): s=s.replace('{{'+k+'}}',v)
HEAD='''<title>숲속의 반도체공장 | 반도체새김</title>
<link rel="canonical" href="https://semicarve.com/game/forest/">
<link rel="icon" href="/favicon.ico">'''
s=s.replace('<title>숲속의 반도체공장</title>',HEAD)
open('../../game/forest/index.html','w').write(s); print('index',len(s.encode()))
# 번역 빠진 문구 찾기
E=json.loads(en); src=open('game.html').read()
ko=set(re.findall(r"T\('([^']*[가-힣][^']*)'",src)); print('no EN:',[k for k in ko if k not in E])
