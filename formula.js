/* 수식 암기창: 수식 → 의미 → 적용 상황 → 설명 → 면접을 한 장에 묶어 외우는 화면
   - 화면(#view-formula)을 처음 열 때만 site.js 가 불러온다. 데이터는 data/formulas.json.
   - 수식은 KaTeX 로 그리고, 조각마다 \htmlClass 로 색을 입힌다. 같은 조각을 빈칸으로 가려 연습한다.
   - 문구는 한국어만 둔다(이 화면은 data-noi18n 으로 사전 번역에서 뺀다).
   - 학습 기록은 localStorage 'semiCbtFormula' 에 둔다: { c: { 수식id: {b 칸, d 다음 복습일, l 마지막, m 외움, x: {유형: [맞힘, 전체]}} }, days: { 날짜: 푼 수 } } */
(function () {
  'use strict';
  const KEY = 'semiCbtFormula', DAYS = [1, 3, 7, 14, 30];
  const TYPE_NAME = { cloze: '빈칸 채우기', trend: '방향 감각', scene: '상황 → 수식', recall: '떠올리기', say: '말로 설명하기', look: '먼저 보기' };
  const UD = ['커져요 ↑', '작아져요 ↓', '그대로 ='];
  let ctx = null, root = null, data = null, loading = null, S = null, sess = null, openIv = {};

  // ---------- 저장 ----------
  function load() { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.c) return j; } catch (e) { /* 저장소를 못 쓰면 이번 방문에만 기억한다 */ } return { c: {}, days: {} }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 무시 */ } }
  const pad = (n) => (n < 10 ? '0' : '') + n;
  function ds(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return ds(d); }
  const st = (id) => S.c[id] || { b: 0, d: '', l: '', m: 0, x: {} };
  const isDue = (id) => { const s = S.c[id]; return !!s && s.b > 0 && s.d <= ds(); };
  const isNew = (id) => !S.c[id] || !S.c[id].b;
  const isMastered = (id) => { const s = S.c[id]; return !!s && s.b >= 4; };
  function streak() { let n = 0; const d = new Date(); if (!S.days[ds(d)]) d.setDate(d.getDate() - 1); while (S.days[ds(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
  function grade(id, ok) {
    const s = S.c[id] || (S.c[id] = { b: 0, d: '', l: '', m: 0, x: {} });
    s.b = ok ? Math.min(5, (s.b || 0) + 1) : Math.max(1, (s.b || 1) - 1);
    s.d = addDays(ok ? DAYS[Math.min(s.b, 5) - 1] : 1); s.l = ds(); s.m = s.b >= 4 ? 1 : 0;
    S.days[ds()] = (S.days[ds()] || 0) + 1; save();
  }
  function stat(id, type, ok) { const s = S.c[id] || (S.c[id] = { b: 0, d: '', l: '', m: 0, x: {} }); const r = s.x[type] || (s.x[type] = [0, 0]); r[1]++; if (ok) r[0]++; }

  // ---------- 도우미 ----------
  const A = (s) => ctx.esc(String(s == null ? '' : s));
  // 본문 속 'V_th', 'C_ox' 같은 아래첨자 표기는 보기 좋게 바꾼다(식 자체는 KaTeX 가 그린다)
  const E = (s) => A(s).replace(/([A-Za-z\u0370-\u03ff])_([A-Za-z0-9]+)/g, '$1<sub>$2</sub>');
  const F = () => data.formulas;
  const byId = (id) => F().find((f) => f.id === id);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function mathReady(cb, n) { if (window.katex) return cb(); if ((n || 0) > 40) return; setTimeout(() => mathReady(cb, (n || 0) + 1), 100); }
  const KOPT = { throwOnError: false, strict: 'ignore', trust: (c) => c.command === '\\htmlClass' };
  function tex(el, s, display) { try { window.katex.render(s, el, Object.assign({ displayMode: !!display }, KOPT)); } catch (e) { el.textContent = s; } }
  // 템플릿의 [[pN]] 을 조각으로 바꾼다. mode: 'color'(색) | 'plain' | 'gap'(가림) | 'on'(풀이)
  function build(f, opt) {
    opt = opt || {};
    return f.tex.replace(/\[\[(p\d)\]\]/g, (m, k) => {
      const p = f.pieces.find((x) => x.k === k);
      if (opt.gaps && opt.gaps.indexOf(k) >= 0 && !(opt.filled && opt.filled.indexOf(k) >= 0)) return '\\htmlClass{fm-gap' + (opt.active === k ? ' on' : '') + '}{\\;\\square\\;}';
      if (opt.plain) return '{' + p.tex + '}';
      return '\\htmlClass{fm-p ' + k + (opt.filled && opt.filled.indexOf(k) >= 0 ? ' fm-ok' : '') + '}{' + p.tex + '}';
    });
  }
  function paint(scope) {
    mathReady(() => {
      (scope || root).querySelectorAll('[data-tex]').forEach((el) => {
        if (el.dataset.done === el.dataset.tex) return;
        tex(el, el.dataset.tex, el.dataset.disp === '1'); el.dataset.done = el.dataset.tex;
      });
    });
  }
  const T = (s, disp) => '<span class="fm-tex" data-tex="' + A(s) + '"' + (disp ? ' data-disp="1"' : '') + '></span>';
  const dots = (id) => { const b = st(id).b; let h = ''; for (let i = 1; i <= 5; i++) h += '<i class="' + (i <= b ? 'on' : '') + '"></i>'; return '<span class="fm-dots" title="기억 단계 ' + b + '/5">' + h + '</span>'; };
  const pos = () => ctx.pos() || { p: 'home' };
  const go = (p) => { sess = null; ctx.go(p); };
  function folder(id) { return data.folders.find((x) => x.id === id) || { name: '', icon: '' }; }
  function related(f) { return (f.rel || []).map(byId).filter(Boolean); }

  // ---------- 스타일 ----------
  const CSS = `
#fmRoot{--fm-ink:#0f172a;--fm-sub:#475569;--fm-mute:#94a3b8;--fm-line:#e2e8f0;--fm-card:#fff;--fm-soft:#f8fafc;--fm-acc:#4f46e5;--fm-accbg:#eef2ff;--fm-ok:#059669;--fm-okbg:#ecfdf5;--fm-no:#e11d48;--fm-nobg:#fff1f2;--fm-c1:#2563eb;--fm-c2:#ea580c;--fm-c3:#16a34a;--fm-c4:#9333ea;color:var(--fm-ink);max-width:560px;margin:0 auto;width:100%;padding-bottom:6rem;word-break:keep-all}
html.dark #fmRoot{--fm-ink:#e5e7eb;--fm-sub:#a8b3c4;--fm-mute:#6b7788;--fm-line:#2a3441;--fm-card:#161d27;--fm-soft:#1b2430;--fm-acc:#a5b4fc;--fm-accbg:#242c47;--fm-ok:#34d399;--fm-okbg:#10281f;--fm-no:#fb7185;--fm-nobg:#2d1a20;--fm-c1:#60a5fa;--fm-c2:#fb923c;--fm-c3:#4ade80;--fm-c4:#c084fc}
#fmRoot *{box-sizing:border-box}
#fmRoot button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.fm-h{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin:.25rem 0 .9rem}
.fm-h h2{font-size:1.35rem;font-weight:800;letter-spacing:-.02em;margin:0}
.fm-h .fm-eb{font-size:.7rem;font-weight:700;letter-spacing:.08em;color:var(--fm-acc);margin:0 0 .15rem}
.fm-card{background:var(--fm-card);border:1px solid var(--fm-line);border-radius:1.1rem;padding:1rem}
.fm-sec{margin-top:.8rem}
.fm-sec>h3{font-size:.8rem;font-weight:800;color:var(--fm-sub);margin:0 0 .45rem;display:flex;align-items:center;gap:.4rem}
.fm-sec>h3 b{display:inline-grid;place-items:center;width:1.25rem;height:1.25rem;border-radius:.4rem;background:var(--fm-accbg);color:var(--fm-acc);font-size:.7rem}
.fm-p-t{font-size:.92rem;line-height:1.7;color:var(--fm-ink);margin:0}
.fm-sub{color:var(--fm-sub);font-size:.82rem;line-height:1.6}
.fm-mute{color:var(--fm-mute);font-size:.75rem}
.fm-tex{display:inline-block;max-width:100%;overflow-x:auto;overflow-y:hidden;vertical-align:middle}
.fm-big{display:block;text-align:center;padding:.9rem .4rem;background:var(--fm-soft);border-radius:.9rem;font-size:1.25rem;overflow-x:auto;min-height:3.4rem}
.fm-big .fm-tex{overflow:visible}
.fm-p.p1{color:var(--fm-c1)}.fm-p.p2{color:var(--fm-c2)}.fm-p.p3{color:var(--fm-c3)}.fm-p.p4{color:var(--fm-c4)}
.fm-p{transition:opacity .15s,background .15s;border-radius:.3rem}
.fm-dim .fm-p{opacity:.25}.fm-dim .fm-p.hl{opacity:1;background:rgba(99,102,241,.14)}
.fm-gap{display:inline-block;border-bottom:3px solid var(--fm-mute);color:var(--fm-mute);margin:0 .12rem;border-radius:.2rem}
.fm-gap.on{border-color:var(--fm-acc);color:var(--fm-acc);background:var(--fm-accbg)}
.fm-ok{background:var(--fm-okbg);border-radius:.3rem}
.fm-leg{display:flex;flex-direction:column;gap:.4rem;margin-top:.6rem}
.fm-lg{display:flex;gap:.6rem;align-items:flex-start;width:100%;text-align:left;border:1px solid var(--fm-line);background:var(--fm-card);border-radius:.8rem;padding:.55rem .7rem;color:var(--fm-ink)}
.fm-lg.on{border-color:var(--fm-acc);background:var(--fm-accbg)}
.fm-lg .fm-sw{flex:none;width:.7rem;height:.7rem;border-radius:50%;margin-top:.45rem}
.fm-lg .fm-lt{flex:none;min-width:3rem;max-width:42%;overflow-x:auto;overflow-y:hidden}
.fm-lg .fm-ld{font-size:.82rem;line-height:1.55;color:var(--fm-sub)}
.sw1{background:var(--fm-c1)}.sw2{background:var(--fm-c2)}.sw3{background:var(--fm-c3)}.sw4{background:var(--fm-c4)}
.fm-vars{display:grid;gap:.35rem}
.fm-var{display:flex;gap:.6rem;align-items:center;font-size:.84rem;color:var(--fm-sub)}
.fm-var .fm-tex{flex:none;min-width:2.6rem;color:var(--fm-ink)}
.fm-btn{border:0;border-radius:.9rem;padding:.8rem 1rem;font-weight:800;font-size:.95rem;background:var(--fm-acc);color:#fff}
html.dark .fm-btn{color:#10131a}
.fm-btn.ghost{background:var(--fm-accbg);color:var(--fm-acc)}
.fm-btn.line{background:transparent;border:1px solid var(--fm-line);color:var(--fm-ink)}
.fm-btn.full{width:100%}.fm-btn:disabled{opacity:.4}
.fm-chips{display:flex;flex-wrap:wrap;gap:.4rem}
.fm-chip{border:1px solid var(--fm-line);background:var(--fm-card);color:var(--fm-ink);border-radius:999px;padding:.32rem .75rem;font-size:.8rem}
.fm-chip.acc{background:var(--fm-accbg);color:var(--fm-acc);border-color:transparent;font-weight:700}
.fm-dots{display:inline-flex;gap:2px;vertical-align:middle}.fm-dots i{width:.38rem;height:.38rem;border-radius:50%;background:var(--fm-line)}.fm-dots i.on{background:var(--fm-acc)}
.fm-ring{position:relative;width:5.2rem;height:5.2rem;flex:none}.fm-ring svg{width:100%;height:100%;transform:rotate(-90deg)}.fm-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:1.05rem}
.fm-hero{display:flex;gap:1rem;align-items:center}
.fm-stats{display:flex;gap:.5rem;margin-top:.9rem}
.fm-stat{flex:1;background:var(--fm-soft);border-radius:.8rem;padding:.55rem .4rem;text-align:center}.fm-stat b{display:block;font-size:1.1rem}.fm-stat span{font-size:.7rem;color:var(--fm-sub)}
.fm-tiles{display:grid;grid-template-columns:1fr 1fr;gap:.55rem}
.fm-tile{border:1px solid var(--fm-line);background:var(--fm-card);border-radius:1rem;padding:.75rem;text-align:left;color:var(--fm-ink)}.fm-tile b{display:block;font-size:.9rem}.fm-tile span{display:block;font-size:.75rem;color:var(--fm-sub);margin-top:.15rem;line-height:1.4}
.fm-row{display:flex;align-items:center;gap:.7rem;width:100%;text-align:left;border:1px solid var(--fm-line);background:var(--fm-card);color:var(--fm-ink);border-radius:1rem;padding:.75rem .85rem;margin-top:.5rem}
.fm-row .fm-ic{flex:none;font-size:1.4rem}.fm-row .fm-rt{flex:1;min-width:0}.fm-row .fm-rt b{display:block;font-size:.92rem}.fm-row .fm-rt span{display:block;font-size:.76rem;color:var(--fm-sub);line-height:1.45;margin-top:.1rem}
.fm-bar{height:.3rem;background:var(--fm-line);border-radius:9px;margin-top:.4rem;overflow:hidden}.fm-bar i{display:block;height:100%;background:var(--fm-acc);border-radius:9px}
.fm-dock{position:fixed;left:0;right:0;bottom:0;z-index:30;padding:.6rem .9rem calc(.6rem + env(safe-area-inset-bottom));background:linear-gradient(to top,var(--fm-card) 70%,transparent);display:flex;gap:.5rem;justify-content:center}
.fm-dock>*{max-width:520px}
body:not([data-view="view-formula"]) .fm-dock{display:none}
.fm-q{font-size:1rem;line-height:1.65;font-weight:700;margin:.2rem 0 .8rem}
.fm-opts{display:grid;gap:.45rem}
.fm-opt{border:1.5px solid var(--fm-line);background:var(--fm-card);color:var(--fm-ink);border-radius:.9rem;padding:.7rem .8rem;text-align:left;font-size:.9rem;line-height:1.5;min-height:2.9rem;display:flex;align-items:center;justify-content:center}
.fm-opt.l{justify-content:flex-start}
.fm-opt.ok{border-color:var(--fm-ok);background:var(--fm-okbg)}.fm-opt.no{border-color:var(--fm-no);background:var(--fm-nobg);opacity:.75}
.fm-fb{margin-top:.8rem;border-radius:.9rem;padding:.7rem .85rem;font-size:.86rem;line-height:1.65;background:var(--fm-soft)}
.fm-fb.ok{background:var(--fm-okbg)}.fm-fb.no{background:var(--fm-nobg)}
.fm-fb>b{display:block;margin-bottom:.15rem}
.fm-sub sub,#fmRoot sub{font-size:.75em;line-height:0}
.fm-prog{height:.28rem;background:var(--fm-line);border-radius:9px;overflow:hidden;margin-bottom:.9rem}.fm-prog i{display:block;height:100%;background:var(--fm-acc);transition:width .25s}
.fm-tag{display:inline-block;font-size:.7rem;font-weight:800;color:var(--fm-acc);background:var(--fm-accbg);border-radius:.4rem;padding:.12rem .45rem;margin-bottom:.4rem}
.fm-ans{margin-top:.5rem;padding:.6rem .75rem;border-radius:.8rem;background:var(--fm-soft);font-size:.84rem;line-height:1.65;color:var(--fm-sub)}
.fm-tr{border:1px solid var(--fm-line);border-radius:.9rem;padding:.65rem .75rem;margin-top:.45rem}
.fm-tr summary{cursor:pointer;font-size:.88rem;font-weight:700;line-height:1.55;list-style:none}.fm-tr summary::-webkit-details-marker{display:none}
.fm-tr .fm-a{margin-top:.4rem;font-size:.84rem;line-height:1.65;color:var(--fm-sub)}.fm-tr .fm-a b{color:var(--fm-acc)}
.fm-st{display:grid;gap:.4rem;margin:.5rem 0 0;padding:0;list-style:none;counter-reset:s}
.fm-st li{counter-increment:s;display:flex;gap:.55rem;font-size:.86rem;line-height:1.6;color:var(--fm-sub)}.fm-st li::before{content:counter(s);flex:none;width:1.3rem;height:1.3rem;border-radius:50%;background:var(--fm-accbg);color:var(--fm-acc);font-weight:800;font-size:.72rem;display:grid;place-items:center;margin-top:.15rem}.fm-st li b{color:var(--fm-ink)}
.fm-pts{list-style:disc;margin:.3rem 0 0;padding-left:1.1rem;font-size:.84rem;line-height:1.65;color:var(--fm-sub)}
.fm-end{text-align:center;padding:1.2rem .5rem}.fm-end .fm-em{font-size:2.4rem}
.fm-nav{display:flex;justify-content:space-between;gap:.5rem;margin-top:1rem}
.fm-mem{border-left:3px solid var(--fm-acc);background:var(--fm-accbg);border-radius:.2rem .7rem .7rem .2rem;padding:.55rem .75rem;font-size:.86rem;line-height:1.6}
.fm-sheet{display:grid;gap:.5rem}.fm-sheet .fm-card{padding:.75rem .85rem}.fm-sheet h4{font-size:.86rem;margin:0 0 .3rem}.fm-sheet p{margin:.3rem 0 0;font-size:.78rem;color:var(--fm-sub);line-height:1.55}
`;
  function injectCss() { if (document.getElementById('fmCss')) return; const s = document.createElement('style'); s.id = 'fmCss'; s.textContent = CSS; document.head.appendChild(s); }

  // ---------- 화면: 홈 ----------
  function counts() {
    const ids = F().map((f) => f.id);
    return { total: ids.length, due: ids.filter(isDue).length, fresh: ids.filter(isNew).length, mast: ids.filter(isMastered).length };
  }
  function home() {
    const c = counts(), pct = c.total ? c.mast / c.total : 0, R = 34, L = 2 * Math.PI * R, today = S.days[ds()] || 0;
    const todayN = c.due + Math.min(3, c.fresh);
    let h = '<div class="fm-h"><div><p class="fm-eb">FORMULA</p><h2>수식 암기</h2></div><button class="fm-chip" data-a="sheet">📄 한 장 요약</button></div>';
    h += '<div class="fm-card"><div class="fm-hero"><div class="fm-ring"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="' + R + '" fill="none" stroke="var(--fm-line)" stroke-width="8"/><circle cx="40" cy="40" r="' + R + '" fill="none" stroke="var(--fm-acc)" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (L * pct).toFixed(1) + ' ' + L.toFixed(1) + '"/></svg><b>' + Math.round(pct * 100) + '%</b></div>';
    h += '<div><b style="font-size:1rem">' + (c.mast ? c.mast + '개를 외웠어요' : '이제 시작해 볼까요') + '</b><p class="fm-sub" style="margin:.2rem 0 0">수식만이 아니라 의미, 방향, 쓰이는 곳, 면접 답까지 한 장씩 익혀요.</p></div></div>';
    h += '<div class="fm-stats"><div class="fm-stat"><b>' + c.due + '</b><span>오늘 복습</span></div><div class="fm-stat"><b>' + c.fresh + '</b><span>새 수식</span></div><div class="fm-stat"><b>' + streak() + '일</b><span>연속 학습</span></div></div>';
    h += '<button class="fm-btn full" style="margin-top:.9rem" data-a="today"' + (todayN ? '' : ' disabled') + '>' + (todayN ? '오늘 학습 시작 · ' + todayN + '장' : (today ? '오늘 학습을 마쳤어요 🎉' : '복습할 수식이 없어요')) + '</button></div>';
    h += '<div class="fm-sec"><h3>연습 모드</h3><div class="fm-tiles">'
      + [['cloze', '🔤', '빈칸 채우기', '색깔로 나눈 조각을 맞혀요'], ['trend', '↕️', '방향 감각', '변수를 바꾸면 어떻게 될까'], ['scene', '🧭', '상황 → 수식', '언제 이 식을 꺼내는지'], ['say', '🗣️', '말로 설명하기', '면접처럼 30초 설명']]
        .map((m) => '<button class="fm-tile" data-a="mode" data-m="' + m[0] + '"><b>' + m[1] + ' ' + m[2] + '</b><span>' + m[3] + '</span></button>').join('') + '</div></div>';
    h += '<div class="fm-sec"><h3>분야별 수식</h3>' + data.folders.map((fo) => {
      const ids = F().filter((f) => f.f === fo.id).map((f) => f.id); if (!ids.length) return '';
      const m = ids.filter(isMastered).length;
      return '<button class="fm-row" data-a="folder" data-f="' + E(fo.id) + '"><span class="fm-ic">' + fo.icon + '</span><span class="fm-rt"><b>' + E(fo.name) + ' · ' + ids.length + '</b><span>' + E(fo.desc) + '</span><div class="fm-bar"><i style="width:' + Math.round(m / ids.length * 100) + '%"></i></div></span></button>';
    }).join('') + '<button class="fm-row" data-a="iv"><span class="fm-ic">💬</span><span class="fm-rt"><b>면접 질문 모아보기</b><span>수식마다 이어지는 면접 질문과 답의 뼈대, 꼬리질문</span></span></button></div>';
    h += '<p class="fm-mute" style="margin-top:1rem;text-align:center">지금은 기본 틀과 대표 수식 ' + c.total + '개만 담겨 있어요. 수식은 계속 늘어나요.</p>';
    root.innerHTML = h;
  }

  // ---------- 화면: 목록 ----------
  function list(p) {
    const fo = folder(p.f), fs = F().filter((f) => f.f === p.f);
    let h = '<div class="fm-h"><div><p class="fm-eb">' + E(fo.name) + '</p><h2>' + fo.icon + ' ' + E(fo.name) + '</h2></div></div>';
    h += fs.map((f) => '<button class="fm-row" data-a="card" data-id="' + f.id + '" style="display:block"><div style="display:flex;justify-content:space-between;gap:.5rem;align-items:center"><b style="font-size:.95rem">' + E(f.name) + '</b>' + dots(f.id) + '</div><div class="fm-sub" style="margin:.3rem 0">' + E(f.hook) + '</div><div style="text-align:center;overflow-x:auto">' + T(build(f, { color: true })) + '</div></button>').join('');
    root.innerHTML = h;
  }

  // ---------- 화면: 카드 ----------
  function card(p) {
    const f = byId(p.id); if (!f) return home();
    const fo = folder(f.f), fs = F().filter((x) => x.f === f.f), i = fs.findIndex((x) => x.id === f.id);
    let h = '<div class="fm-h"><div><p class="fm-eb">' + fo.icon + ' ' + E(fo.name) + '</p><h2>' + E(f.name) + '</h2><span class="fm-mute">' + E(f.en) + '</span></div>' + dots(f.id) + '</div>';
    h += '<div class="fm-card">';
    h += '<div class="fm-sec" style="margin-top:0"><h3><b>1</b>한 줄 직관</h3><p class="fm-p-t">' + E(f.hook) + '</p></div>';
    h += '<div class="fm-sec"><h3><b>2</b>색깔로 나눈 수식</h3><div class="fm-big" id="fmFormula">' + T(build(f, { color: true }), 1) + '</div><div class="fm-leg">'
      + f.pieces.map((pc) => '<button class="fm-lg" data-a="piece" data-k="' + pc.k + '"><span class="fm-sw sw' + pc.k.slice(1) + '"></span><span class="fm-lt">' + T(pc.tex) + '</span><span class="fm-ld">' + E(pc.role) + '</span></button>').join('') + '</div><p class="fm-mute" style="margin:.4rem 0 0">조각을 누르면 식에서 그 부분만 밝게 보여요.</p></div>';
    h += '<div class="fm-sec"><h3><b>3</b>변수</h3><div class="fm-vars">' + f.vars.map((v) => '<div class="fm-var">' + T(v[0]) + '<span>' + E(v[1]) + (v[2] && v[2] !== '-' ? ' <span class="fm-mute">(' + E(v[2]) + ')</span>' : '') + '</span></div>').join('') + '</div>' + (f.num ? '<p class="fm-sub" style="margin:.55rem 0 0">📎 ' + E(f.num) + '</p>' : '') + '</div>';
    h += '<div class="fm-sec"><h3><b>4</b>방향 감각 — 변수가 변하면?</h3>' + f.trends.map((t, k) => { const ch = t.ch || UD; return '<details class="fm-tr"><summary>' + E(t.q) + '</summary><div class="fm-a"><b>' + E(ch[t.a]) + '</b> · ' + E(t.why) + '</div></details>'; }).join('') + '</div>';
    h += '<div class="fm-sec"><h3><b>5</b>언제 쓰고, 어디까지 맞나</h3><p class="fm-p-t">' + E(f.when) + '</p><p class="fm-sub" style="margin:.45rem 0 0">⚠️ ' + E(f.limits) + '</p></div>';
    h += '<div class="fm-sec"><h3><b>6</b>말로 풀기 — 이 순서로 설명해요</h3><ol class="fm-st">' + f.say.map((s) => '<li><span><b>' + E(s[0]) + '</b> · ' + E(s[1]) + '</span></li>').join('') + '</ol></div>';
    h += '<div class="fm-sec"><h3><b>7</b>면접에서는 이렇게 나와요</h3>' + f.iv.map((q) => '<div class="fm-tr"><b style="font-size:.88rem;line-height:1.55">Q. ' + E(q.q) + '</b><ul class="fm-pts">' + q.pts.map((x) => '<li>' + E(x) + '</li>').join('') + '</ul>' + (q.follow && q.follow.length ? '<p class="fm-sub" style="margin:.4rem 0 0">꼬리질문 · ' + q.follow.map(E).join(' / ') + '</p>' : '') + '</div>').join('') + '</div>';
    h += '<div class="fm-sec"><h3><b>8</b>외우는 요령</h3><div class="fm-mem">' + E(f.mem) + '</div></div>';
    h += '</div>';
    const th = ctx.theoryId(f.th), rel = related(f);
    h += '<div class="fm-sec"><h3>이어서 보기</h3><div class="fm-chips">'
      + (th ? '<button class="fm-chip acc" data-a="theory" data-id="' + th + '">📖 이론: ' + E(f.th) + '</button>' : '')
      + (ctx.hasInterview(f.th) ? '<button class="fm-chip acc" data-a="mini" data-t="' + E(f.th) + '">🗣️ 면접 연습</button>' : '')
      + f.terms.map((t) => '<button class="fm-chip" data-a="term" data-t="' + E(t) + '">🔖 ' + E(t) + '</button>').join('')
      + rel.map((r) => '<button class="fm-chip" data-a="card" data-id="' + r.id + '">∑ ' + E(r.name) + '</button>').join('') + '</div></div>';
    h += '<div class="fm-nav">' + (i > 0 ? '<button class="fm-btn line" data-a="card" data-id="' + fs[i - 1].id + '">← ' + E(fs[i - 1].name) + '</button>' : '<span></span>') + (i < fs.length - 1 ? '<button class="fm-btn line" data-a="card" data-id="' + fs[i + 1].id + '">' + E(fs[i + 1].name) + ' →</button>' : '') + '</div>';
    h += '<div class="fm-dock"><button class="fm-btn full" data-a="one" data-id="' + f.id + '">이 수식 연습하기</button></div>';
    root.innerHTML = h;
  }

  // ---------- 화면: 한 장 요약 · 면접 ----------
  function sheet() {
    let h = '<div class="fm-h"><div><p class="fm-eb">CHEAT SHEET</p><h2>시험 직전 한 장</h2></div></div><div class="fm-sheet">';
    data.folders.forEach((fo) => {
      const fs = F().filter((f) => f.f === fo.id); if (!fs.length) return;
      h += '<h4 style="margin:.6rem 0 0;font-size:.8rem;color:var(--fm-sub)">' + fo.icon + ' ' + E(fo.name) + '</h4>';
      h += fs.map((f) => '<button class="fm-card" data-a="card" data-id="' + f.id + '" style="text-align:left;width:100%"><h4>' + E(f.name) + '</h4><div style="overflow-x:auto">' + T(build(f, { color: true })) + '</div><p>' + E(f.hook) + '</p></button>').join('');
    });
    root.innerHTML = h + '</div>';
  }
  function iv() {
    let h = '<div class="fm-h"><div><p class="fm-eb">INTERVIEW</p><h2>면접 질문 모아보기</h2></div></div><p class="fm-sub" style="margin:-.4rem 0 .5rem">질문을 눌러 답의 뼈대를 확인하고, 직접 말해 본 뒤 비교해 보세요.</p>';
    F().forEach((f) => f.iv.forEach((q, k) => {
      const key = f.id + k, on = openIv[key];
      h += '<div class="fm-card" style="margin-top:.5rem"><button data-a="ivtog" data-k="' + key + '" style="all:unset;cursor:pointer;display:block;width:100%"><span class="fm-tag">' + E(f.name) + '</span><div style="font-weight:700;font-size:.9rem;line-height:1.55">' + E(q.q) + '</div></button>'
        + (on ? '<ul class="fm-pts">' + q.pts.map((x) => '<li>' + E(x) + '</li>').join('') + '</ul>' + (q.follow && q.follow.length ? '<p class="fm-sub" style="margin:.4rem 0 0">꼬리질문 · ' + q.follow.map(E).join(' / ') + '</p>' : '') + '<div class="fm-chips" style="margin-top:.55rem"><button class="fm-chip acc" data-a="card" data-id="' + f.id + '">∑ 수식 카드</button>' + (ctx.hasInterview(f.th) ? '<button class="fm-chip acc" data-a="mini" data-t="' + E(f.th) + '">🗣️ 면접 연습</button>' : '') + '</div>' : '') + '</div>';
    }));
    root.innerHTML = h;
  }

  // ---------- 학습 세션 ----------
  function stepsFor(id, only) {
    const f = byId(id), b = st(id).b, n = f.pieces.length;
    const cloze = () => ({ id, type: 'cloze', n: n >= 3 && b >= 2 ? 2 : 1 });
    const trend = () => ({ id, type: 'trend', t: pick(f.trends) });
    const scene = () => ({ id, type: 'scene', s: pick(f.scenes) });
    const recall = () => ({ id, type: 'recall' });
    const say = () => ({ id, type: 'say', q: pick(f.iv) });
    if (only) return [{ cloze, trend, scene, say, recall }[only]()];
    if (b === 0) return [{ id, type: 'look' }, cloze()];
    if (b <= 2) return [cloze(), Math.random() < .5 ? trend() : scene()];
    return [recall(), Math.random() < .5 ? scene() : trend(), Math.random() < .4 ? say() : cloze()];
  }
  function startSession(kind, arg) {
    let steps = [];
    if (kind === 'today') {
      const due = shuffle(F().filter((f) => isDue(f.id))).slice(0, 10), fresh = F().filter((f) => isNew(f.id)).slice(0, 3);
      due.concat(fresh).forEach((f) => { steps = steps.concat(stepsFor(f.id)); });
    } else if (kind === 'one') {
      const f = byId(arg), b = st(arg).b;
      steps = [{ id: arg, type: 'look' }, { id: arg, type: 'cloze', n: f.pieces.length >= 3 ? 2 : 1 }, { id: arg, type: 'trend', t: pick(f.trends) }, { id: arg, type: 'scene', s: pick(f.scenes) }, { id: arg, type: 'recall' }, { id: arg, type: 'say', q: pick(f.iv) }];
      if (b >= 0) steps = steps.filter((s, k) => k > 0 || b === 0);
    } else if (kind === 'mode') {
      shuffle(F()).slice(0, 8).forEach((f) => { steps = steps.concat(stepsFor(f.id, arg)); });
    }
    if (!steps.length) return;
    // 카드별 채점 묶음: 같은 수식의 단계가 모두 맞아야 한 칸 올라간다
    const left = {}, bad = {}; steps.forEach((s) => { if (s.type !== 'look') left[s.id] = (left[s.id] || 0) + 1; });
    sess = { steps, i: 0, left, bad, right: 0, wrong: 0, kind, arg };
    ctx.go({ p: 'study' });
  }
  function finishStep(ok) {
    const s = sess.steps[sess.i];
    if (s.type !== 'look') {
      stat(s.id, s.type, ok); if (ok) sess.right++; else { sess.wrong++; sess.bad[s.id] = 1; }
      sess.left[s.id]--; if (sess.left[s.id] === 0) grade(s.id, !sess.bad[s.id]);
      else save();
    }
  }
  function study() {
    if (!sess) return home();
    if (sess.i >= sess.steps.length) return endView();
    const s = sess.steps[sess.i], f = byId(s.id);
    let h = '<div class="fm-prog"><i style="width:' + Math.round(sess.i / sess.steps.length * 100) + '%"></i></div>';
    h += '<div class="fm-card"><span class="fm-tag">' + TYPE_NAME[s.type] + '</span> <span class="fm-mute">' + E(f.name) + '</span><div id="fmStep"></div></div><div class="fm-dock" id="fmDock"></div>';
    root.innerHTML = h;
    ({ look: stLook, cloze: stCloze, trend: stTrend, scene: stScene, recall: stRecall, say: stSay }[s.type])(s, f, document.getElementById('fmStep'), document.getElementById('fmDock'));
    paint();
  }
  function next(ok) { finishStep(ok); sess.i++; render(); }
  const dockBtn = (dock, label, fn, cls) => { const b = document.createElement('button'); b.className = 'fm-btn full ' + (cls || ''); b.textContent = label; b.onclick = fn; dock.appendChild(b); return b; };

  function stLook(s, f, el, dock) {
    el.innerHTML = '<p class="fm-q">새 수식이에요. 먼저 천천히 읽어 보세요.</p><p class="fm-p-t">' + E(f.hook) + '</p><div class="fm-big" style="margin-top:.7rem">' + T(build(f, { color: true }), 1) + '</div><div class="fm-leg">'
      + f.pieces.map((pc) => '<div class="fm-lg"><span class="fm-sw sw' + pc.k.slice(1) + '"></span><span class="fm-lt">' + T(pc.tex) + '</span><span class="fm-ld">' + E(pc.role) + '</span></div>').join('') + '</div><div class="fm-mem" style="margin-top:.7rem">' + E(f.mem) + '</div>';
    dockBtn(dock, '봤어요, 빈칸으로', () => next(true));
  }
  function stCloze(s, f, el, dock) {
    const ks = shuffle(f.pieces.map((p) => p.k)).slice(0, s.n), filled = [], wrongHit = {};
    let cur = 0, anyWrong = false;
    const draw = () => {
      const k = ks[cur], pc = f.pieces.find((p) => p.k === k), done = cur >= ks.length;
      let h = '<p class="fm-q">' + (done ? '완성했어요' : '빈칸에 들어갈 조각을 고르세요') + '</p><div class="fm-big">' + T(build(f, { gaps: ks, filled, active: done ? '' : k, color: true }), 1) + '</div>';
      if (!done) {
        const opts = shuffle([{ t: pc.tex, ok: 1 }].concat(pc.decoys.map((d) => ({ t: d, ok: 0 }))));
        h += '<div class="fm-opts" style="margin-top:.8rem;grid-template-columns:1fr 1fr">' + opts.map((o, i) => '<button class="fm-opt' + (wrongHit[o.t] ? ' no' : '') + '" data-o="' + i + '"' + (wrongHit[o.t] ? ' disabled' : '') + '>' + T(o.t) + '</button>').join('') + '</div>';
        el.innerHTML = h; paint(el);
        el.querySelectorAll('.fm-opt').forEach((b) => { b.onclick = () => { const o = opts[+b.dataset.o]; if (o.ok) { filled.push(k); cur++; draw(); } else { anyWrong = true; wrongHit[o.t] = 1; draw(); } }; });
      } else {
        h += '<div class="fm-fb ' + (anyWrong ? 'no' : 'ok') + '"><b>' + (anyWrong ? '한 번 헷갈렸어요' : '맞았어요') + '</b>' + ks.map((q) => { const p = f.pieces.find((x) => x.k === q); return '<div style="margin-top:.3rem"><span class="fm-lt">' + T(p.tex) + '</span> — ' + E(p.role) + '</div>'; }).join('') + '</div>';
        el.innerHTML = h; paint(el);
        dock.innerHTML = ''; dockBtn(dock, '다음', () => next(!anyWrong));
      }
    };
    draw();
  }
  function stTrend(s, f, el, dock) {
    const t = s.t, ch = t.ch || UD; let done = false;
    el.innerHTML = '<p class="fm-q">' + E(t.q) + '</p><div class="fm-opts">' + ch.map((c, i) => '<button class="fm-opt l" data-i="' + i + '">' + E(c) + '</button>').join('') + '</div><div id="fmFb"></div><div style="margin-top:.7rem;overflow-x:auto;text-align:center">' + T(build(f, { color: true })) + '</div>';
    el.querySelectorAll('.fm-opt').forEach((b) => { b.onclick = () => {
      if (done) return; done = true; const ok = +b.dataset.i === t.a;
      el.querySelectorAll('.fm-opt').forEach((x) => { if (+x.dataset.i === t.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
      document.getElementById('fmFb').innerHTML = '<div class="fm-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '맞았어요' : '정답은 "' + E(ch[t.a]) + '"') + '</b>' + E(t.why) + '</div>';
      dockBtn(dock, '다음', () => next(ok));
    }; });
  }
  function stScene(s, f, el, dock) {
    const others = shuffle(F().filter((x) => x.id !== f.id)).sort((a, b) => (b.f === f.f) - (a.f === f.f)).slice(0, 3);
    const opts = shuffle([f].concat(others)); let done = false;
    el.innerHTML = '<p class="fm-q">' + E(s.s) + '</p><p class="fm-sub" style="margin:-.3rem 0 .6rem">어떤 수식(개념)을 꺼내면 될까요?</p><div class="fm-opts">' + opts.map((o, i) => '<button class="fm-opt l" data-i="' + i + '">' + E(o.name) + '</button>').join('') + '</div><div id="fmFb"></div>';
    el.querySelectorAll('.fm-opt').forEach((b) => { b.onclick = () => {
      if (done) return; done = true; const ok = opts[+b.dataset.i].id === f.id;
      el.querySelectorAll('.fm-opt').forEach((x) => { if (opts[+x.dataset.i].id === f.id) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
      document.getElementById('fmFb').innerHTML = '<div class="fm-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '맞았어요' : '정답은 ' + E(f.name)) + '</b>' + E(f.hook) + '<div class="fm-big" style="margin-top:.6rem">' + T(build(f, { color: true }), 1) + '</div><p class="fm-sub" style="margin:.5rem 0 0">쓰는 때 · ' + E(f.when) + '</p></div>';
      paint(el); dockBtn(dock, '다음', () => next(ok));
    }; });
  }
  function stRecall(s, f, el, dock) {
    el.innerHTML = '<p class="fm-q">「' + E(f.name) + '」의 식을 떠올려 보세요</p><p class="fm-p-t">' + E(f.hook) + '</p><div class="fm-vars" style="margin-top:.6rem">' + f.vars.map((v) => '<div class="fm-var">' + T(v[0]) + '<span>' + E(v[1]) + '</span></div>').join('') + '</div><p class="fm-sub" style="margin:.7rem 0 0">종이나 머릿속에 식과 각 조각의 의미를 써 본 뒤 공개하세요.</p><div id="fmFb"></div>';
    dockBtn(dock, '정답 공개', () => {
      document.getElementById('fmFb').innerHTML = '<div class="fm-big" style="margin-top:.7rem">' + T(build(f, { color: true }), 1) + '</div><div class="fm-leg">' + f.pieces.map((pc) => '<div class="fm-lg"><span class="fm-sw sw' + pc.k.slice(1) + '"></span><span class="fm-lt">' + T(pc.tex) + '</span><span class="fm-ld">' + E(pc.role) + '</span></div>').join('') + '</div><p class="fm-sub" style="margin:.6rem 0 0">내가 떠올린 것과 비교해 보세요.</p>';
      paint(el); dock.innerHTML = '';
      dockBtn(dock, '헷갈렸어요', () => next(false), 'line'); dockBtn(dock, '맞게 떠올렸어요', () => next(true));
    });
  }
  function stSay(s, f, el, dock) {
    const q = s.q;
    el.innerHTML = '<p class="fm-q">면접관: "' + E(q.q) + '"</p><p class="fm-sub" style="margin:-.3rem 0 .6rem">소리 내어 30초 동안 답해 보세요. 끝나면 답의 뼈대와 비교해요.</p><div id="fmFb"></div>';
    dockBtn(dock, '말했어요, 뼈대 보기', () => {
      document.getElementById('fmFb').innerHTML = '<div class="fm-fb"><b>이 순서로 말하면 좋아요</b><ol class="fm-st">' + f.say.map((x) => '<li><span><b>' + E(x[0]) + '</b> · ' + E(x[1]) + '</span></li>').join('') + '</ol><p style="margin:.6rem 0 .1rem"><b>면접 답의 핵심</b></p><ul class="fm-pts">' + q.pts.map((x) => '<li>' + E(x) + '</li>').join('') + '</ul>' + (q.follow && q.follow.length ? '<p class="fm-sub" style="margin:.4rem 0 0">꼬리질문 · ' + q.follow.map(E).join(' / ') + '</p>' : '') + '</div>';
      dock.innerHTML = ''; dockBtn(dock, '놓친 게 많아요', () => next(false), 'line'); dockBtn(dock, '대부분 말했어요', () => next(true));
    });
  }
  function endView() {
    const tot = sess.right + sess.wrong, pct = tot ? Math.round(sess.right / tot * 100) : 100, c = counts();
    const weak = Object.keys(sess.bad).map(byId).filter(Boolean);
    let h = '<div class="fm-card fm-end"><div class="fm-em">' + (pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪') + '</div><h2 style="font-size:1.2rem;margin:.3rem 0">' + (tot ? tot + '문제 중 ' + sess.right + '개 맞혔어요' : '학습을 마쳤어요') + '</h2><p class="fm-sub">외운 수식 ' + c.mast + ' / ' + c.total + ' · 연속 ' + streak() + '일째</p></div>';
    if (weak.length) h += '<div class="fm-sec"><h3>다시 볼 수식</h3>' + weak.map((f) => '<button class="fm-row" data-a="card" data-id="' + f.id + '"><span class="fm-ic">∑</span><span class="fm-rt"><b>' + E(f.name) + '</b><span>' + E(f.hook) + '</span></span></button>').join('') + '</div>';
    h += '<div class="fm-dock"><button class="fm-btn full" data-a="home">수식 암기 홈으로</button></div>';
    root.innerHTML = h;
  }

  // ---------- 진행 ----------
  function render() {
    const p = pos();
    if (p.p === 'study' && !sess) { ctx.set({ p: 'home' }); return home(); }
    ({ home, list: () => list(p), card: () => card(p), sheet, iv, study }[p.p] || home)();
    paint();
    if (ctx.after) ctx.after();
  }
  function onClick(e) {
    const b = e.target.closest('[data-a]'); if (!b || !root.contains(b)) return;
    const a = b.dataset.a;
    if (a === 'today') startSession('today');
    else if (a === 'mode') startSession('mode', b.dataset.m);
    else if (a === 'one') startSession('one', b.dataset.id);
    else if (a === 'folder') go({ p: 'list', f: b.dataset.f });
    else if (a === 'card') go({ p: 'card', id: b.dataset.id });
    else if (a === 'sheet') go({ p: 'sheet' });
    else if (a === 'iv') go({ p: 'iv' });
    else if (a === 'home') { sess = null; go({ p: 'home' }); }
    else if (a === 'theory') ctx.openTheory(b.dataset.id);
    else if (a === 'mini') ctx.mini(b.dataset.t);
    else if (a === 'term') ctx.openTerm(b.dataset.t);
    else if (a === 'ivtog') { openIv[b.dataset.k] = !openIv[b.dataset.k]; iv(); paint(); }
    else if (a === 'piece') {
      const f = byId(pos().id), k = b.dataset.k, box = document.getElementById('fmFormula'), on = !b.classList.contains('on');
      root.querySelectorAll('.fm-lg.on').forEach((x) => x.classList.remove('on'));
      box.classList.toggle('fm-dim', on); box.querySelectorAll('.fm-p').forEach((x) => x.classList.toggle('hl', on && x.classList.contains(k)));
      if (on) b.classList.add('on');
    }
  }
  function init() {
    injectCss(); S = S || load();
    if (!root.__fm) { root.__fm = 1; root.addEventListener('click', onClick); }
  }
  function fetchData() {
    if (data) return Promise.resolve();
    if (loading) return loading;
    loading = fetch(ctx.base + 'data/formulas.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then((j) => { data = j; }).catch((e) => { loading = null; throw e; });
    return loading;
  }
  window.FM = {
    show(r, c) {
      root = r; ctx = c; init();
      if (!data) root.innerHTML = '<div class="fm-card" style="text-align:center;color:var(--fm-sub)">수식을 불러오는 중…</div>';
      fetchData().then(() => { if (root.isConnected) render(); }).catch(() => { root.innerHTML = '<div class="fm-card" style="text-align:center;color:var(--fm-sub)">수식을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.</div>'; });
    },
    render() { if (data && root) render(); },
    title() { const p = ctx && ctx.pos() || {}; if (p.p === 'card' && data) { const f = byId(p.id); return f ? f.name : '수식 암기'; } return '수식 암기'; },
    stats() { return data && S ? counts() : null; }
  };
})();
