#!/usr/bin/env python3
"""파일 주소 뒤의 ?v=숫자 를 파일 내용으로 만든 10자리 숫자로 맞춘다. 손으로 버전을 올릴 필요가 없다.

    python scripts/stamp_versions.py           # 맞춰 쓰기
    python scripts/stamp_versions.py --check   # 맞는지만 확인(다르면 실패)

서비스 워커(sw.js)는 10자리 버전이 붙은 주소를 '바뀌지 않는 파일'로 보고 저장해 둔 것을 바로 쓴다.
그래서 내용이 바뀌었는데 숫자가 그대로면 이용자에게 옛 파일이 계속 남는다. 점검 워크플로가 --check 로 막는다.
불러 쓰는 쪽도 내용이 바뀌므로, 안쪽 파일부터 차례로 맞춘다.
"""
import hashlib, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def ver(*names):
    h = hashlib.sha1()
    for n in names:
        h.update((ROOT / n).read_bytes().replace(b"\r\n", b"\n"))
    return str(10**9 + int(h.hexdigest()[:12], 16) % (9 * 10**9))


def vendor():
    return ver(*sorted(str(p.relative_to(ROOT)) for p in (ROOT / "vendor").rglob("*") if p.is_file()))


# (고칠 파일, 찾을 모양, 새 값) — 위에서부터 차례로
STEPS = [
    ("site.js", r"(roadmap\.js\?v=)\d+", lambda: ver("roadmap.js")),
    ("site.js", r"(formula\.js\?v=)\d+", lambda: ver("formula.js")),
    ("site.js", r"(board\.js\?v=)\d+", lambda: ver("board.js")),
    ("site.js", r"('live\.js\?v=)\d+", lambda: ver("live.js")),
    ("site.js", r"('live-fet\.js\?v=)\d+", lambda: ver("live-fet.js")),
    ("site.js", r"('live-phys\.js\?v=)\d+", lambda: ver("live-phys.js")),
    ("site.js", r"('live-dev\.js\?v=)\d+", lambda: ver("live-dev.js")),
    ("site.js", r"('live-mem\.js\?v=)\d+", lambda: ver("live-mem.js")),
    ("site.js", r"('live-wafer\.js\?v=)\d+", lambda: ver("live-wafer.js")),
    ("site.js", r"('live-ox\.js\?v=)\d+", lambda: ver("live-ox.js")),
    ("site.js", r"('live-litho\.js\?v=)\d+", lambda: ver("live-litho.js")),
    ("site.js", r"('live-etch\.js\?v=)\d+", lambda: ver("live-etch.js")),
    ("site.js", r"('live-dep\.js\?v=)\d+", lambda: ver("live-dep.js")),
    ("site.js", r"('live-metal\.js\?v=)\d+", lambda: ver("live-metal.js")),
    ("site.js", r"('live-eds\.js\?v=)\d+", lambda: ver("live-eds.js")),
    ("site.js", r"('live-pkg\.js\?v=)\d+", lambda: ver("live-pkg.js")),
    ("site.js", r"('live-cmos\.js\?v=)\d+", lambda: ver("live-cmos.js")),
    ("site.js", r"('live-fab\.js\?v=)\d+", lambda: ver("live-fab.js")),
    ("site.js", r"('live-qa\.js\?v=)\d+", lambda: ver("live-qa.js")),
    ("site.js", r"('live-dsn\.js\?v=)\d+", lambda: ver("live-dsn.js")),
    ("site.js", r"('live-apk\.js\?v=)\d+", lambda: ver("live-apk.js")),
    ("site.js", r"('live-ng\.js\?v=)\d+", lambda: ver("live-ng.js")),
    ("site.js", r"('jx\.js\?v=)\d+", lambda: ver("jx.js")),
    ("site.js", r"(biz-info\.js\?v=)\d+", lambda: ver("biz-info.js")),
    ("site.js", r"(const FIG_V = )\d+", lambda: ver("figs.js", "figs-adv.js", "i18n/en-figs.js", "i18n/en-figs-adv.js")),
    ("site.js", r"(const PARTS_V = )\d+", lambda: ver("parts/parts.js", "parts/etch.js", "parts/parts.css")),
    ("i18n.js", r"(i18n/en\.js\?v=)\d+", lambda: ver("i18n/en.js")),
    ("index.html", r'(src="site\.js\?v=)\d+', lambda: ver("site.js")),
    ("index.html", r'(src="i18n\.js\?v=)\d+', lambda: ver("i18n.js")),
    ("sw.js", r"(const VERSION = 'semicbt-v\d+-)\d+", vendor),
]


def main():
    check, bad = "--check" in sys.argv, []
    for name, pat, new in STEPS:
        p = ROOT / name
        s = p.read_bytes().decode("utf-8")
        hits = re.findall(pat, s)
        if len(hits) != 1:
            sys.exit(f"{name}: {pat} 가 {len(hits)}곳에서 발견됨 (1곳이어야 함)")
        v = new()
        t = re.sub(pat, lambda m: m.group(1) + v, s)
        if t != s:
            bad.append(f"{name}: {pat}")
            if not check:
                p.write_bytes(t.encode("utf-8"))
    if check and bad:
        sys.exit("버전 숫자가 파일 내용과 다름. python scripts/stamp_versions.py 를 실행하고 함께 커밋할 것\n  " + "\n  ".join(bad))
    print("버전 숫자 " + ("모두 맞음" if not bad else f"{len(bad)}곳 갱신"))


if __name__ == "__main__":
    main()
