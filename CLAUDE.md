## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `python scripts/graphify_sync.py` (not bare `graphify update .`) to keep the graph current (AST-only, no API cost). It first mirrors the inline `<script>` of root *.html into `.graphify-src/*.inline.js`; graph nodes with `src=.graphify-src/index.inline.js loc=L123` are `index.html:123` (line numbers are identical), so Read/Edit index.html at that line.
- The app's main script lives in `site.js` (it was split out of index.html so each page stays well under 1 MB for crawlers/AI readers such as Glean). Graph nodes in `site.js` are read/edited there directly. Keep index.html small: do not put large scripts or data back inline; Tailwind scans `site.js` too (see `tailwind_config.js` and `build_pages.yml`).
- Diagram code is not in `site.js`: basic-theory figures and shared helpers live in `figs.js`, equipment/job/practice figures in `figs-adv.js`. `figLoad()` in `site.js` fetches them only when an article needs one. Their English strings are in `i18n/en-figs.js` and `i18n/en-figs-adv.js`. Whenever any of these four files changes, raise `FIG_V` in `site.js`, or returning visitors keep the old copy.
- Formula sheet in theory articles (opens for everyone; without a pass only the ids in `free` of `data/formulas.json` show content, other cards and their article explanations show a lock; screen-only lock for the explanations, which are part of the public article text): `fx*` in `site.js` opens it, `FM.over()` in `formula.js` draws it. A formula in an article is linked to a card by comparing TeX; if an article writes the same formula differently, add that spelling to the card's `eq` list (both languages when the TeX contains words).
- `data/formulas.json` and `data/en/formulas.json` are generated: only the `free` cards have content here, the rest are name + TeX stubs. The full cards are paid and must not be committed to this public repo. Edit them in the private repo `semicbt-api` (`premium-fm/`), run `node scripts/build-premium-fm.mjs --site <this repo>` there, and merge the server first (its deploy uploads the full cards to KV; pass holders get them from `GET /content/formulas`).
- Major roadmap: course layout, uses and interview links are in `roadmap.js`; key concepts, figures, prerequisites and per-major guides are in `data/track.json`, looked up by the Korean course name (shared across majors). Concept ids are saved in users' progress (`semiCbtTrack`), so never rename or reuse them. Raise `roadmap.js?v=` in `site.js` after editing `roadmap.js`.
- Before pushing, run `python scripts/smoke_test.py` (opens every screen and article with outside hosts blocked). `.github/workflows/check_site.yml` runs the same check.
- graphify-out/ and .graphify-src/ are git-ignored on purpose: the graph is local to this PC and is not committed. Rebuild it locally with the sync script above; do not add these folders to git.

## 업데이트 내역

- 이용자가 느낄 수 있는 변경(새 기능, 콘텐츠 추가·수정, 버그 수정)을 올릴 때는 같은 PR에서 `data/updates.json` 맨 앞 날짜 묶음에 한 줄을 추가한다. 라운지의 '업데이트 내역' 칸에 그대로 보인다.
- 날짜는 반영하는 날, `ko`·`en` 두 언어를 같은 순서로 적는다.
- 문구는 짧은 명사형. 파일 이름, PR 번호, 서버 내부 사정, 아직 반영되지 않은 일은 적지 않는다.
