"""숲속의 반도체공장(game/forest/index.html) 조립.

순서: python world.py (지도·스프라이트) → python ui.py (창 테두리) → python build.py
필요한 것: pip install pillow numpy fonttools brotli, 그리고 글꼴
글씨: npm pack galmuri 를 풀고 dist 폴더를 환경 변수 GALMURI 로 지정
로고 바탕 글자: npm pack @fontsource/bagel-fat-one @fontsource/black-han-sans 를 같은 이름 폴더에 풀고 그 위 폴더를 FONTS 로 지정
"""
import base64,io,json,os,re
from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont
s=open('game.html').read(); en=open('en.json').read()
JS={'LABCORE':open('lab_core.js').read().split("if(typeof module")[0],'LAB':open('lab.js').read(),'WOODS':open('woods.js').read(),'FRIENDS':open('friends.js').read()}
for k,v in JS.items(): assert '{{'+k+'}}' in s; s=s.replace('{{'+k+'}}',v)
SRC=s
def img(p):
    b=io.BytesIO(); Image.open(p).save(b,'WEBP',lossless=True,quality=100,method=6,exact=True); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
chars={c for c in s+en if ord(c)>31}
D=os.environ.get('GALMURI','/tmp/package/dist').rstrip('/')+'/'
def fnt(p):
    f=TTFont(D+p); o=subset.Options(); o.layout_features=[]; o.hinting=False; q=subset.Subsetter(o); q.populate(text=''.join(chars)); q.subset(f)
    b=io.BytesIO(); f.flavor='woff2'; f.save(b); print(p,len(b.getvalue()),'없는 글자',''.join(sorted(c for c in chars if ord(c)>126 and ord(c) not in f.getBestCmap()))); return 'data:font/woff2;base64,'+base64.b64encode(b.getvalue()).decode()
i=s.index('<style>'); j=s.index('</style>'); s=s[:i]+re.sub(r'(?<![\w#.])(-?\d+(?:\.\d+)?)u\b',lambda m:'calc(var(--u)*'+m[1]+')',s[i:j])+s[j:]
r={'GB':fnt('Galmuri11-Bold.ttf'),'GR':fnt('Galmuri11.ttf'),'BASE':img('base.png'),'ATLAS':img('atlas.png'),'WORLD':open('world.json').read(),'UI':open('ui.json').read(),'EN':en,'LIFE':img('life.png'),'LIFEJ':open('life.json').read()}
for k,v in r.items(): s=s.replace('{{'+k+'}}',v)
HEAD='''<title>숲속의 반도체공장 | 반도체새김</title>
<link rel="canonical" href="https://semicarve.com/game/forest/">
<link rel="icon" href="/favicon.ico">'''
s=s.replace('<title>숲속의 반도체공장</title>',HEAD)
open('../../game/forest/index.html','w').write(s); print('index',len(s.encode()))
# 번역 빠진 문구 찾기
E=json.loads(en); src=open('game.html').read()+JS['LAB']+JS['WOODS']+JS['FRIENDS']
# 새 파일은 따옴표 안의 한글 문구를 모두 확인
extra=set(re.findall(r"'([^'\n]*[가-힣][^'\n]*)'",re.sub(r'/\*.*?\*/','',JS['LAB']+JS['LABCORE']+JS['WOODS']+JS['FRIENDS'],flags=re.S)))
ko=set(re.findall(r"T\('([^']*[가-힣][^']*)'",src))|{m for m in re.findall(r"(?:n|s|memo|tt):'([^']*[가-힣][^']*)'",src)}|{m for m in re.findall(r"cnt\('\w+','([^']+)'",src)}; print('no EN:',[k for k in ko|extra if k not in E and '<' not in k and '${' not in k])
