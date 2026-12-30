"""Dust of Mind(game/dust/index.html) 조립.

python scripts/dust/build.py
필요한 것: pip install fonttools brotli, 그리고 글꼴(npm pack galmuri@2.40.3 을 풀고 dist 폴더를 환경 변수 GALMURI 로 지정)
게임 코드는 game.html 한 파일. 여기서는 글꼴에서 쓰는 글자만 골라 넣고 머리말을 붙인다.
"""
import base64, io, os, pathlib
from fontTools import subset
from fontTools.ttLib import TTFont

HERE = pathlib.Path(__file__).parent
OUT = HERE.parent.parent / "game" / "dust" / "index.html"
D = pathlib.Path(os.environ.get("GALMURI", "/tmp/package/dist"))
s = (HERE / "game.html").read_text(encoding="utf-8")
chars = {c for c in s if ord(c) > 31} | {chr(i) for i in range(32, 127)}


def font(name):
    f = TTFont(D / name)
    o = subset.Options()
    o.layout_features, o.hinting = [], False
    q = subset.Subsetter(o)
    q.populate(text="".join(chars))
    q.subset(f)
    b = io.BytesIO()
    f.flavor = "woff2"
    f.save(b)
    print(name, len(b.getvalue()))
    return "data:font/woff2;base64," + base64.b64encode(b.getvalue()).decode()


LINK = '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/galmuri@2.40.3/dist/galmuri.css">'
TITLE = "<title>Dust of Mind</title>"
assert LINK in s and TITLE in s
face = "".join(
    f"@font-face{{font-family:{fam};font-weight:{w};src:url({font(file)}) format('woff2')}}"
    for fam, w, file in (("Galmuri11", 700, "Galmuri11-Bold.ttf"), ("Galmuri9", 400, "Galmuri9.ttf"))
)
s = s.replace(LINK, f"<style>{face}</style>").replace(
    TITLE,
    "<title>Dust of Mind | 반도체새김</title>\n"
    '<meta name="description" content="먼지에 묻힌 반도체 공장을 구역별로 되살리는 도트 보스전 미니게임">\n'
    '<link rel="canonical" href="https://semicarve.com/game/dust/">\n'
    '<meta property="og:type" content="website"><meta property="og:site_name" content="반도체 새김">\n'
    '<meta property="og:url" content="https://semicarve.com/game/dust/">\n'
    '<meta property="og:title" content="Dust of Mind | 반도체 새김">\n'
    '<meta property="og:description" content="먼지에 묻힌 반도체 공장을 되살리는 도트 보스전">\n'
    '<meta property="og:image" content="https://semicarve.com/game/thumbs/dust-share.jpg">\n'
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n'
    '<meta name="twitter:card" content="summary_large_image">\n'
    '<link rel="icon" href="/favicon.ico">\n<meta name="theme-color" content="#0c0a10">',
)
s = s.replace("const h=window.claude&&window.claude.hot,", "const h=null,")
i = s.index('<meta name="claude:search"')
s = s[:i] + s[s.index("\n", i) + 1 :]
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(s, encoding="utf-8")
print("index", len(s.encode()))
