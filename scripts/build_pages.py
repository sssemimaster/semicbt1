"""이론마다 고유 주소를 가진 페이지를 만든다. (검색 노출·링크 공유용, AI 호출 없음)

각 페이지는 별도 디자인이 아니라 '이 사이트(index.html) 그대로'다. index.html 에 그 이론의 글을 미리 넣어 두기만 하므로
같은 헤더·메뉴·다크모드·문제 풀이 버튼이 그대로 동작하고, 검색엔진은 미리 들어 있는 글을 읽는다.
브라우저에서는 앱이 켜지면서 같은 이론 화면을 이어받는다.

만드는 것
  theory/<id>/index.html   이론 한 편 = 한 페이지
  theory/index.html        이론 전체 목록 (검색 로봇이 모든 이론 링크를 따라가는 입구)
  data/theory_pages.json   이론 id -> 주소 조각 (앱이 이론을 읽는 동안 주소창을 그 이론의 주소로 바꿈)
  sitemap.xml, robots.txt  사이트 주소를 알 수 있을 때만 (SITE_URL, CNAME, 또는 GitHub Actions 의 저장소 이름으로 계산)
  theory/.manifest.json    내용이 바뀐 이론만 sitemap 의 수정일이 바뀌게 하는 기록

index.html 의 구조가 바뀌어 미리 넣을 자리를 못 찾으면, 엉뚱한 페이지를 만들지 않고 오류로 멈춘다.

사용법 (저장소 루트에서):  pip install markdown  →  python scripts/build_pages.py
  SITE_URL=https://example.com/semicbt python scripts/build_pages.py   (주소를 직접 지정할 때)
"""
import hashlib
import html
import json
import os
import re
import shutil
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone

try:
    import markdown
except ImportError:
    sys.exit("markdown 패키지가 필요합니다:  pip install markdown")

SITE_NAME = "반도체 새김"
CAT_ORDER = ["반도체 기초 이론", "반도체 소자", "반도체 8대 공정", "차세대 첨단 기술", "심화 이론", "기타"]
OUT_DIR = "theory"
MANIFEST = os.path.join(OUT_DIR, ".manifest.json")
TEASERS = "data/teasers.json"            # 유료 글의 공개 미리보기(서버 /preview 응답)를 받아 둔 것
QUESTIONS = "data/guide_questions.json"  # 유료 글마다 붙이는 면접 대비 질문
TEASER_API = "https://semicbt-api.semicarve.workers.dev"
PRICE_LINE = "30일 4,900원 · 90일 11,900원 · 자동 결제 없음"   # 실제 금액은 서버가 정한다. 바꾸면 site.js 의 PAY.passes 와 함께
esc = html.escape


# ---------------------------------------------------------------- 사이트 주소
def site_url():
    u = (os.environ.get("SITE_URL") or "").strip().rstrip("/")
    if u:
        return u
    if os.path.exists("CNAME"):
        c = open("CNAME", encoding="utf-8").read().strip()
        if c:
            return "https://" + c.splitlines()[0].strip()
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    if "/" in repo:
        owner, name = repo.split("/", 1)
        return f"https://{owner}.github.io" if name.lower() == f"{owner}.github.io".lower() else f"https://{owner}.github.io/{name}"
    return ""


# ---------------------------------------------------------------- 유료 글의 공개 미리보기
def read_json(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return default


def load_teasers(ids):
    """서버가 로그인 없이 주는 것(잠긴 글은 첫 절, 무료 맛보기는 전체)만 받는다. 못 받으면 저장해 둔 것을 그대로 쓴다."""
    old = read_json(TEASERS, {})
    new = {i: old[i] for i in ids if i in old}
    api = os.environ.get("TEASER_API", TEASER_API).rstrip("/")
    failed = 0
    for i in ids if api else []:
        req = urllib.request.Request(f"{api}/preview/{urllib.parse.quote(i)}", headers={"User-Agent": "semicarve-build"})
        try:
            with urllib.request.urlopen(req, timeout=15) as r:
                got = json.load(r)
            if got.get("body"):
                new[i] = {"body": got["body"], "full": bool(got.get("full"))}
            failed = 0
        except Exception as e:   # 네트워크·서버 오류: 페이지 생성은 계속한다
            failed += 1
            print(f"⚠️ 미리보기를 못 받음 {i}: {e}")
            if failed >= 3:
                break
    if new != old:
        with open(TEASERS, "w", encoding="utf-8") as f:
            json.dump(new, f, ensure_ascii=False, indent=1, sort_keys=True)
    return new


def paid_extra_html(questions, locked):
    out = ""
    if questions:
        lis = "".join(f"<li>{esc(q)}</li>" for q in questions)
        out += f'<section class="gq"><h2>{"면접 대비 질문" if locked else "읽고 답해 보기"}</h2><ol>{lis}</ol><small>본문 내용으로 만든 연습 질문</small></section>'
    if locked:
        out += f'<div class="paywall gq-pay"><p><b>이 글의 나머지는 이용권으로 열립니다.</b></p><p>{PRICE_LINE}</p></div>'
    return out


# ---------------------------------------------------------------- 마크다운 → HTML (index.html 의 렌더링과 같은 규칙)
BADGES = [(r"정의|개념|정체", "📘"), (r"배경|필요|왜", "🌱"), (r"원리|동작|작동", "⚙️"), (r"메커니즘|세부|상세|구조", "🔬"), (r"분류|종류|유형", "🗂️"),
          (r"변수|영향|요인", "🎚️"), (r"장단점|한계", "⚖️"), (r"실무|이슈|응용|활용", "🛠️"), (r"암기|체크|정리|요약", "🧠")]


def badge_emoji(t):
    for pat, e in BADGES:
        if re.search(pat, t):
            return e
    return "✏️"


def inline_md(text):
    out = markdown.markdown(text.strip(), extensions=["sane_lists"])
    return re.sub(r"^<p>|</p>$", "", out.strip())


def side_note(text):
    """기초 이론의 옆 주석(> 💡 [제목] 내용). site.js 가 만드는 모양과 같다."""
    m = re.match(r"^\[([^\]]+)\]\s*([\s\S]*)$", text.strip())
    return f'<aside class="th-note">{"<b>" + esc(m.group(1)) + "</b>" if m else ""}{inline_md(m.group(2) if m else text)}</aside>'


def render_markdown(src, adv=False):
    stash = []

    def hold(m):
        stash.append(m.group(0))
        return f"@@MATH{len(stash) - 1}@@"

    src = re.sub(r"<(?=[A-Za-z/!?])", "&lt;", src)   # 글에 섞인 HTML 태그는 글자로만 보이게 막는다 (아래에서 사이트가 만드는 태그는 영향 없음)
    t = re.sub(r"\$\$[\s\S]+?\$\$", hold, src)
    t = re.sub(r"\$[^$\n]+?\$", hold, t)
    t = re.sub(r"\*\*([^*\n]+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"\{\{\s*val:([^|}\n]+)\|([^}\n]+)\}\}", lambda m: f'<button type="button" class="th-term th-val" data-t="정확한 값" data-def="{esc(m.group(2).strip())}">{esc(m.group(1).strip())}</button>', t)
    t = re.sub(r"\{\{\s*term:([^|}\n]+)\|([^}\n]+)\}\}", lambda m: f'<button type="button" class="th-term" data-def="{esc(m.group(2).strip())}">{esc(m.group(1).strip())}</button>', t)
    t = re.sub(r"^[ \t]*\{\{\s*toggle:([^|}\n]+)\|([^}\n]+)\}\}[ \t]*$",
               lambda m: f'\n\n<details class="th-toggle"><summary>{esc(m.group(1).strip())}</summary><div class="th-tg-body">{inline_md(m.group(2))}</div></details>\n\n', t, flags=re.M)
    t = re.sub(r"^[ \t]*\{\{\s*gist:([^}\n]+)\}\}[ \t]*$", lambda m: f'\n\n<p class="th-gist">{inline_md(m.group(1))}</p>\n\n', t, flags=re.M)   # 절의 핵심 문장
    t = re.sub(r"^[ \t]*\{\{\s*diagram:([a-z0-9-]+)(?:\|([^}\n]*))?\}\}[ \t]*$",
               lambda m: f'\n\n<figure class="dg" data-dg="{m.group(1)}" data-cap="{esc((m.group(2) or "").strip())}"></figure>\n\n', t, flags=re.M)
    t = re.sub(r"^[ \t]*\{\{\s*try:(lab|jx):([a-z0-9-]+)\|([^|}\n]+)(?:\|([^}\n]*))?\}\}[ \t]*$",
               lambda m: f'\n\n<div class="th-try"><p><strong>{"직무 체험" if m.group(1) == "jx" else "장비 체험"}</strong>: {esc(m.group(3).strip())}{(" — " + esc(m.group(4).strip())) if m.group(4) else ""}</p></div>\n\n', t, flags=re.M)
    def adv_block(cls, title, rows):   # 심화 이론의 상황별 대처 (앱은 같은 모양을 .adv-case 로 그린다)
        dl = "".join(f'<dt{" class=" + chr(34) + "act" + chr(34) if a else ""}>{k}</dt><dd{" class=" + chr(34) + "act" + chr(34) if a else ""}>{inline_md(v)}</dd>' for k, v, a in rows)
        return f'\n\n<div class="{cls}"><div class="adv-case-h">{inline_md(title)}</div><dl>{dl}</dl></div>\n\n'
    t = re.sub(r"^[ \t]*\{\{\s*case:([^|}\n]+)\|([^|}\n]+)\|([^|}\n]+)\|([^|}\n]+)\|([^}\n]+)\}\}[ \t]*$",
               lambda m: adv_block("adv-case", m.group(1), [("증상", m.group(2), 0), ("원인 후보", m.group(3), 0), ("확인 순서", m.group(4), 0), ("조치", m.group(5), 1)]), t, flags=re.M)
    t = re.sub(r"^[ \t]*\{\{\s*live:([a-z0-9-]+)\}\}[ \t]*$", lambda m: f'\n\n<figure class="lv-fig" data-lv="{m.group(1)}"></figure>\n\n', t, flags=re.M)   # 움직이는 그림(live.js)
    def quiz(m):   # 확인 문제: 정적 페이지에서는 질문과 펼쳐 보는 정답만 둔다
        items = re.findall(r"\{\{\s*quiz:(ox|pick|order)\|([^|\n]+)\|([^|\n]+)\|([^\n]+?)\}\}[ \t]*(?=\n|$)", m.group(0))
        out = []
        for kind, q, ans, ex in items:
            a = ans.strip() if kind == "ox" else (ans.split(";")[0] if kind == "pick" else " → ".join(ans.split(";")))
            opts = "" if kind == "ox" else "<ul>" + "".join(f"<li>{inline_md(o)}</li>" for o in sorted(ans.split(";"))) + "</ul>"
            out.append(f'<li><p>{inline_md(q)}</p>{opts}<details><summary>정답</summary><p>{inline_md(a)} · {inline_md(ex)}</p></details></li>')
        return f'\n\n<figure class="th-qz"><figcaption class="qz-head"><b>확인 문제</b></figcaption><ol>{"".join(out)}</ol></figure>\n\n'
    t = re.sub(r"(?:^[ \t]*\{\{\s*quiz:(?:ox|pick|order)\|[^\n]*\}\}[ \t]*(?:\n|$))+", quiz, t, flags=re.M)
    t = re.sub(r">\s*💡\s*(.*?)(?=\n\n|\n###|$)", lambda m: f'\n\n<div class="custom-highlight-box">{inline_md(m.group(1))}</div>\n\n' if adv else f'\n\n{side_note(m.group(1))}\n\n', t, flags=re.S)
    t = re.sub(r"###\s*\[(.*?)\]\s*(.*)", lambda m: f'\n\n<div class="custom-badge-heading"><span class="custom-badge">{badge_emoji(m.group(1)) + " " if adv else ""}{esc(m.group(1))}</span>{m.group(2)}</div>\n\n', t)
    out = markdown.markdown(t, extensions=["tables", "sane_lists"])
    out = out.replace("<table>", '<div class="table-wrap"><table>').replace("</table>", "</table></div>")
    return re.sub(r"@@MATH(\d+)@@", lambda m: esc(stash[int(m.group(1))], quote=False), out)


def plain_description(content, limit=118):
    keep = []
    for ln in re.sub(r"\{\{\s*(?:term|val):([^|}\n]+)\|[^}\n]+\}\}", r"\1", content).splitlines():
        s = ln.strip()
        if not s or s.startswith(("#", ">", "|", "-", "*", "$", "!", "{{")) or re.match(r"^\d+\.", s):
            continue
        keep.append(s)
        if sum(len(x) for x in keep) > limit * 2:
            break
    text = re.sub(r"\*\*|`|\$[^$]*\$|\[[^\]]*\]\([^)]*\)", "", " ".join(keep))
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit]
    m = max(cut.rfind(". "), cut.rfind("다. "))
    return (cut[:m + 1] if m > 50 else cut.rstrip() + "…")


def slugify(i, used):
    s = re.sub(r"[^a-z0-9-]+", "-", str(i).lower()).strip("-") or "t"
    base, n = s, 2
    while s in used:
        s = f"{base}-{n}"; n += 1
    used.add(s)
    return s


# ---------------------------------------------------------------- 앱(index.html)에 글 미리 넣기
def must_replace(text, old, new, what):
    if text.count(old) != 1:
        sys.exit(f"index.html 에서 '{what}' 자리를 찾지 못했습니다. (index.html 구조가 바뀌었다면 scripts/build_pages.py 도 맞춰 고쳐야 합니다)")
    return text.replace(old, new, 1)


def must_replace_re(text, pattern, new, what):
    """must_replace 와 같지만 정확한 글자 대신 정규식으로 찾는다. 캐시 버전(?v=숫자)처럼 자주 바뀌는 값에 쓴다. new 에 \\1 을 쓰면 찾은 값이 들어간다."""
    found = list(re.finditer(pattern, text))
    if len(found) != 1:
        sys.exit(f"index.html 에서 '{what}' 자리를 찾지 못했습니다. (index.html 구조가 바뀌었다면 scripts/build_pages.py 도 맞춰 고쳐야 합니다)")
    m = found[0]
    return text[:m.start()] + m.expand(new) + text[m.end():]


def make_shell(tpl, *, title, desc, canonical, ld, root, depth, boot_js, container_html, og_type="article"):
    h = re.sub(r"<!--share-->.*?<!--/share-->", "", tpl, count=1, flags=re.S)   # 첫 화면용 공유 정보는 빼고 아래에서 글마다 새로 넣는다
    site = canonical.split(f"/{OUT_DIR}/")[0] if canonical else ""
    if not re.search(r"<title>.*?</title>", h, re.S) or not re.search(r'<meta name="description" content="[^"]*">', h):
        sys.exit("index.html 의 <title> 또는 description 자리를 찾지 못했습니다.")
    h = re.sub(r"<title>.*?</title>", lambda m: f"<title>{esc(title)}</title>", h, count=1, flags=re.S)
    og = (f'<meta property="og:type" content="{og_type}"><meta property="og:site_name" content="{SITE_NAME}"><meta property="og:locale" content="ko_KR">'
          f'<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">'
          + (f'<meta property="og:image" content="{site}/icons/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">' if site else '<meta name="twitter:card" content="summary">')
          + (f'<meta property="og:url" content="{esc(canonical)}">' if canonical else ""))
    can = f'<link rel="canonical" href="{esc(canonical)}">' if canonical else ""
    h = re.sub(r'<meta name="description" content="[^"]*">', lambda m: f'<meta name="description" content="{esc(desc)}">{can}{og}', h, count=1)
    h = must_replace(h, "</head>", "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld) + "</head>", "</head>")
    h = must_replace(h, '<script id="twLoader">', f"<script>if(!/(\\/|\\.html)$/.test(location.pathname)){{location.replace(location.pathname+'/'+location.search+location.hash)}}window.DEPTH={depth};{boot_js}</script>\n  <script id=\"twLoader\">", "스타일 로더(twLoader)")
    # 처음부터 홈이 아니라 이론 화면이 보이게 (검색엔진은 숨겨진 글을 낮게 본다)
    h = must_replace(h, '<div id="view-lobby" class="w-full flex flex-col gap-6 lg:gap-7">', '<div id="view-lobby" class="hidden w-full flex flex-col gap-6 lg:gap-7">', "홈 화면(view-lobby)")
    h = must_replace(h, '<div id="view-learning" class="hidden w-full flex flex-col">', '<div id="view-learning" class="w-full flex flex-col">', "이론 화면(view-learning)")
    h = must_replace(h, '<div id="learningContainer" class="grid grid-cols-1 gap-4"></div>', f'<div id="learningContainer" class="flex flex-col space-y-4">{container_html}</div>', "이론 영역(learningContainer)")
    # i18n.js 는 사이트 맨 위에 있어서, theory/<id>/ 처럼 아래 주소에서는 root 를 붙여야 불러와진다.
    # (못 불러오면 앱이 데이터를 읽는 도중 멈춰 미리 넣어 둔 글만 남는다 → 심화 이론이 새로고침하면 기초 이론 모양으로 보임)
    h = must_replace_re(h, r'<script src="i18n\.js\?v=(\d+)"></script>', rf'<script src="{root}i18n.js"></script>', "i18n.js 스크립트")
    # 본 스크립트(site.js)도 같은 이유로 root 를 붙인다. (index.html 이 1MB 를 넘지 않게 따로 뺀 파일)
    h = must_replace_re(h, r'<script src="site\.js\?v=(\d+)"></script>', rf'<script src="{root}site.js"></script>', "site.js 스크립트")  # 글 페이지에는 버전 숫자를 넣지 않는다(넣으면 site.js 가 바뀔 때마다 글 페이지가 전부 바뀐다)
    # 마크다운·수식 라이브러리(vendor/)도 사이트 안에 있어서 root 를 붙인다. 못 불러오면 본문이 빈 화면이 된다.
    if h.count('src="vendor/') < 2 or h.count('href="vendor/') < 1:
        sys.exit("index.html 에서 vendor/ 라이브러리 자리를 찾지 못했습니다.")
    h = h.replace('src="vendor/', f'src="{root}vendor/').replace('href="vendor/', f'href="{root}vendor/')
    h = must_replace(h, 'id="theoryHubLink" href="theory/"', f'id="theoryHubLink" href="{root}theory/"', "푸터의 이론 목록 링크")
    h = must_replace(h, 'id="privacyFooterLink" href="privacy.html"', f'id="privacyFooterLink" href="{root}privacy.html"', "푸터의 개인정보 처리방침 링크")
    return h


LINK_CARD = 'class="block rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f1729] px-4 py-3 hover:border-indigo-300 dark:hover:border-cyan-400/40 transition"'


def detail_html(it, body, minutes, rel, extra=""):
    t = it["t"]
    tags = "".join(f'<span class="bg-indigo-50 dark:bg-white/5 text-indigo-700 dark:text-cyan-300 text-[11px] px-2.5 py-1 rounded-full font-bold">#{esc(str(x))}</span>' for x in (t.get("tags") or []))
    rel_html = ""
    if rel:
        rel_html = ('<nav aria-label="같이 보면 좋은 이론" class="mt-2"><p class="text-xs font-bold text-slate-400 dark:text-slate-500 mb-3">같이 보면 좋은 이론</p><ul class="grid gap-2 sm:grid-cols-2">'
                    + "".join(f'<li><a href="../{r["slug"]}/" {LINK_CARD}><span class="font-bold text-sm text-slate-900 dark:text-white">{esc(r["t"]["title"])}</span><span class="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">{esc(r["cat"])} · {esc(r["sub"])}</span></a></li>' for r in rel)
                    + "</ul></nav>")
    return ('<div class="bg-white dark:bg-[#0f1729] rounded-2xl shadow-sm border border-slate-200 dark:border-white/10 overflow-hidden"><div class="p-6 md:p-8">'
            f'<p class="eyebrow mb-2">{esc(it["cat"])} <span class="opacity-50">/</span> {esc(it["sub"])} <span class="opacity-50">·</span> 약 {minutes}분 읽기</p>'
            f'<h1 class="page-title text-slate-900 dark:text-white mb-3">{esc(t["title"])}</h1>'
            f'<div class="flex flex-wrap gap-1.5 mb-6 pb-6 border-b border-slate-100 dark:border-white/10">{tags}</div>'
            f'<div class="custom-table-container theory-body prose prose-slate dark:prose-invert max-w-none">{body}</div>{extra}</div></div>{rel_html}')


def hub_html(items, cats):
    out = ['<div class="space-y-8">']
    for c in cats:
        out.append(f'<section><h2 class="text-lg font-bold text-slate-900 dark:text-white mb-3">{esc(c)}</h2><ul class="grid gap-2 sm:grid-cols-2">')
        for i in items:
            if i["cat"] == c:
                out.append(f'<li><a href="{i["slug"]}/" {LINK_CARD}><span class="font-bold text-sm text-slate-900 dark:text-white">{esc(i["t"]["title"])}</span><span class="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">{esc(i["sub"])} · {esc(i["desc"][:60])}</span></a></li>')
        out.append("</ul></section>")
    out.append("</div>")
    return "".join(out)


# ---------------------------------------------------------------- 본 작업
def main():
    try:
        theories = json.load(open("data/theories.json", encoding="utf-8"))
        tpl = open("index.html", encoding="utf-8").read()
    except (FileNotFoundError, json.JSONDecodeError) as e:
        sys.exit(f"data/theories.json 또는 index.html 을 읽을 수 없습니다: {e}")
    theories = [t for t in theories if isinstance(t, dict) and t.get("title") and "채워질 예정" not in str(t.get("content", ""))]
    base = site_url()
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    try:
        manifest = json.load(open(MANIFEST, encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        manifest = {}

    teasers = load_teasers([str(t.get("id")) for t in theories if t.get("premium") and t.get("id")])
    questions = read_json(QUESTIONS, {})
    used, items = set(), []
    for t in theories:
        tid = t.get("id") or t["title"]
        pv = teasers.get(str(tid)) if t.get("premium") else None
        text = pv["body"] if pv else str(t.get("content", ""))   # 유료 글은 공개 데이터에 안내문만 있으므로 미리보기를 쓴다
        items.append(dict(t=t, id=tid, slug=slugify(tid, used), cat=t.get("category") or "기타", sub=t.get("subject") or "일반", desc=plain_description(text), text=text,
                          q=(questions.get(str(tid)) or {}).get("ko") if t.get("premium") else None, locked=bool(t.get("premium")) and not (pv and pv["full"])))

    os.makedirs(OUT_DIR, exist_ok=True)
    new_manifest = {}
    for it in items:
        t = it["t"]; slug = it["slug"]
        h = hashlib.sha1(json.dumps([t.get("title"), t.get("category"), t.get("subject"), t.get("content"), t.get("tags")] + ([it["text"], it["q"], it["locked"]] if t.get("premium") else []), ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:12]
        old = manifest.get(slug, {})
        it["lastmod"] = old["lastmod"] if old.get("hash") == h else today
        new_manifest[slug] = {"hash": h, "lastmod": it["lastmod"]}
        url = f"{base}/{OUT_DIR}/{slug}/" if base else ""
        minutes = int(t["mins"]) if t.get("mins") else max(1, round(len(str(t.get("content", ""))) / 650))   # 유료 글은 본문을 비워 두므로 미리 잰 분량(mins)을 쓴다
        rel = [r for r in items if r is not it and r["sub"] == it["sub"]][:4] or [r for r in items if r is not it and r["cat"] == it["cat"]][:4]
        ld = [{"@context": "https://schema.org", "@type": "Article", "headline": t["title"], "description": it["desc"], "inLanguage": "ko", "articleSection": it["cat"],
               "dateModified": it["lastmod"], "publisher": {"@type": "Organization", "name": SITE_NAME}},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": SITE_NAME, "item": base + "/" if base else "../../"},
                  {"@type": "ListItem", "position": 2, "name": "이론 백과사전", "item": f"{base}/{OUT_DIR}/" if base else "../"},
                  {"@type": "ListItem", "position": 3, "name": t["title"]}]}]
        if url:
            ld[0]["mainEntityOfPage"] = url
        if it["locked"]:   # 검색엔진에 유료 구간이 있음을 알린다(가려 놓고 다른 내용을 보여 주는 것과 구분)
            ld[0]["isAccessibleForFree"] = False
            ld[0]["hasPart"] = {"@type": "WebPageElement", "isAccessibleForFree": False, "cssSelector": ".paywall"}
        page = make_shell(tpl, title=f'{t["title"]} 정리 — {it["sub"] if it["sub"] != "일반" else it["cat"]} | {SITE_NAME}', desc=it["desc"], canonical=url, ld=ld, root="../../", depth=2,
                          boot_js=f"window.BOOT_THEORY={json.dumps(str(it['id']), ensure_ascii=False)};",
                          container_html=detail_html(it, render_markdown(it["text"], it["cat"] == "심화 이론"), minutes, rel, paid_extra_html(it["q"], it["locked"]) if t.get("premium") else ""))
        d = os.path.join(OUT_DIR, slug); os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
            f.write(page)

    cats = sorted({i["cat"] for i in items}, key=lambda c: (CAT_ORDER.index(c) if c in CAT_ORDER else 99, c))
    hub_url = f"{base}/{OUT_DIR}/" if base else ""
    hub_ld = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": f"이론 백과사전 | {SITE_NAME}", "inLanguage": "ko",
               "hasPart": [{"@type": "Article", "headline": i["t"]["title"], **({"url": f"{base}/{OUT_DIR}/{i['slug']}/"} if base else {})} for i in items]}]
    hub = make_shell(tpl, title=f"반도체 이론 백과사전 — 기초·소자·8대 공정·첨단 기술 | {SITE_NAME}",
                     desc=f"반도체 기초 이론부터 소자, 8대 공정, 차세대 첨단 기술까지 {len(items)}편. 하루 5분, 쉬운 말로 정리한 반도체 학습 노트.",
                     canonical=hub_url, ld=hub_ld, root="../", depth=1, boot_js="window.BOOT_HUB=true;", container_html=hub_html(items, cats), og_type="website")
    with open(os.path.join(OUT_DIR, "index.html"), "w", encoding="utf-8") as f:
        f.write(hub)

    # 사라진 이론의 옛 페이지 정리 (이전에 이 스크립트가 만든 것만)
    for slug in set(manifest) - set(new_manifest):
        shutil.rmtree(os.path.join(OUT_DIR, slug), ignore_errors=True)
    with open(MANIFEST, "w", encoding="utf-8") as f:
        json.dump(new_manifest, f, ensure_ascii=False, indent=1, sort_keys=True)
    with open("data/theory_pages.json", "w", encoding="utf-8") as f:
        json.dump({str(i["id"]): i["slug"] for i in items}, f, ensure_ascii=False, indent=1, sort_keys=True)

    if base:
        newest = max((i["lastmod"] for i in items), default=today)
        urls = [(f"{base}/", newest), (f"{base}/{OUT_DIR}/", newest)] + [(f"{base}/{OUT_DIR}/{i['slug']}/", i["lastmod"]) for i in items]
        with open("sitemap.xml", "w", encoding="utf-8") as f:
            f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{esc(u)}</loc><lastmod>{m}</lastmod></url>\n" for u, m in urls) + "</urlset>\n")
        with open("robots.txt", "w", encoding="utf-8") as f:
            f.write(f"User-agent: *\nAllow: /\n\nSitemap: {base}/sitemap.xml\n")
        print(f"✅ 이론 {len(items)}편 + 목록 페이지 + sitemap.xml 생성 (사이트 주소: {base})")
    else:
        print(f"✅ 이론 {len(items)}편 + 목록 페이지 생성. ⚠️ 사이트 주소를 알 수 없어 sitemap.xml/robots.txt 는 만들지 않았습니다. (SITE_URL 환경변수로 지정)")


if __name__ == "__main__":
    main()
