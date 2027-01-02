/* 수식 암기창: 수식 → 의미 → 적용 → 설명 → 면접을 카드 한 장에 묶어 외우는 화면
   - 화면(#view-formula)을 처음 열 때만 site.js 가 불러온다. 데이터는 data/formulas.json.
     공개 파일에는 맛보기(free) 수식만 내용이 있고 나머지는 이름·식 표기뿐이다. 전체는 이용권이 있을 때 서버(ctx.premium)에서 받는다.
     원본과 공개 파일 만드는 스크립트는 비공개 레포 semicbt-api(premium-fm, scripts/build-premium-fm.mjs)에 있다.
   - 수식은 KaTeX 로 그리고, 조각마다 \htmlClass 로 색을 입힌다. 같은 조각을 빈칸으로 가려 연습한다.
   - 카드는 한 화면에 펼쳐 둔다: 식 → 값 넣어 보기(data 의 sim) → 유도(derive) → 주의(traps) → 쓰임 → 면접. 위의 바로가기 줄로 오간다.
   - sim 의 계산식은 문자열이고 compile() 이 읽는다(eval 없음). 결과·증감 화살표·그래프는 모두 이 식에서 계산하므로 따로 적지 않는다.
   - 이론 글에서는 화면을 옮기지 않고 FM.over() 로 같은 카드를 글 위에 띄운다(#fxOv). 여닫는 일과 방문 기록은 site.js 의 fx* 가 맡는다.
   - 학습 기록은 localStorage 'semiCbtFormula': { c: { 수식id: {b 칸, d 다음 복습일, l 마지막, m 외움, x: {유형: [맞힘, 전체]}} }, days: { 날짜: 푼 수 } } */
(function () {
  'use strict';
  const KEY = 'semiCbtFormula', DAYS = [1, 3, 7, 14, 30];
  const UD = ['증가', '감소', '변화 없음'];
  let ctx = null, root = null, data = null, loading = null, full = null, fullLoading = null, S = null, sess = null, openIv = {};
  const wideQ = window.matchMedia('(min-width:1024px)'), wide = () => wideQ.matches;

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
  const E = (s) => A(s).replace(/([A-Za-z\u0370-\u03ff])_([A-Za-z0-9]+?)(?=[A-Za-z]_|[^A-Za-z0-9]|$)/g, '$1<sub>$2</sub>');
  const F = () => (data ? (full && ctx.pass() ? full : data).formulas : []);
  const byId = (id) => F().find((f) => f.id === id);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function mathReady(cb, n) { if (window.katex) return cb(); if ((n || 0) > 40) return; setTimeout(() => mathReady(cb, (n || 0) + 1), 100); }
  const KOPT = { throwOnError: false, strict: 'ignore', trust: (c) => c.command === '\\htmlClass' };
  function tex(el, s, display) { try { window.katex.render(s, el, Object.assign({ displayMode: !!display }, KOPT)); } catch (e) { el.textContent = s; } }
  // 템플릿의 [[pN]] 을 조각으로 바꾼다. gaps: 가릴 조각, filled: 맞혀서 채운 조각, active: 지금 고르는 빈칸
  function build(f, opt) {
    opt = opt || {};
    return f.tex.replace(/\[\[(p\d)\]\]/g, (m, k) => {
      const p = f.pieces.find((x) => x.k === k);
      if (opt.gaps && opt.gaps.indexOf(k) >= 0 && !(opt.filled && opt.filled.indexOf(k) >= 0)) return '\\htmlClass{fm-gap' + (opt.active === k ? ' on' : '') + '}{\\;\\square\\;}';
      if (opt.plain) return '{' + p.tex + '}';
      return '\\htmlClass{fm-p ' + k + (opt.filled && opt.filled.indexOf(k) >= 0 ? ' fm-ok' : '') + '}{' + p.tex + '}';
    });
  }
  // 큰 수식이 판보다 넓으면 잘리지 않을 만큼만 줄인다
  function fit(el) {
    const box = el.closest('.fm-big, .fm-eq, .fp-ot, .fm-lt'); if (!box) return;
    el.style.fontSize = '';
    const cs = getComputedStyle(box), room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), k = el.querySelector('.katex'); if (!k || room <= 0) return;
    const w = Math.max(k.getBoundingClientRect().width, k.scrollWidth); if (w > room) el.style.fontSize = Math.max(.45, room / w * .97).toFixed(3) + 'em';
  }
  // 몇 px 넘치는 것은 글자 끝 여백이라 가리고, 실제로 잘릴 만큼 긴 식만 밀 수 있게 한다
  const BOXES = '.fm-tex, .fm-big, .fm-eq, .fm-strip, .fm-lt, .eq';
  function settle(scope) {
    const boxes = [...scope.querySelectorAll(BOXES)];
    boxes.forEach((b) => b.classList.remove('fm-wide'));
    boxes.filter((b) => b.clientWidth && b.scrollWidth - b.clientWidth > 4).forEach((b) => b.classList.add('fm-wide'));
  }
  function paint(scope) {
    mathReady(() => {
      (scope || root).querySelectorAll('[data-tex]').forEach((el) => {
        if (el.dataset.done === el.dataset.tex) return;
        tex(el, el.dataset.tex, el.dataset.disp === '1'); el.dataset.done = el.dataset.tex; fit(el);
      });
      settle(scope || root);
      // 수식 글꼴이 늦게 오면 너비가 달라지므로 그때 다시 맞춘다
      if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { (scope || root).querySelectorAll('.fm-big [data-tex], .fm-eq [data-tex], .fp-ot [data-tex], .fm-lt [data-tex]').forEach(fit); settle(scope || root); });
    });
  }
  const T = (s, disp) => '<span class="fm-tex" data-tex="' + A(s) + '"' + (disp ? ' data-disp="1"' : '') + '></span>';
  const dots = (id) => { const b = st(id).b; let h = ''; for (let i = 1; i <= 5; i++) h += '<i class="' + (i <= b ? 'on' : '') + '"></i>'; return '<span class="fm-dots" title="기억 단계 ' + b + '/5">' + h + '</span>'; };
  const pos = () => ctx.pos() || { p: 'home' };
  const go = (p, keep) => { if (!keep) sess = null; ctx.go(p, keep); };
  const folder = (id) => data.folders.find((x) => x.id === id) || { name: '', desc: '' };
  const related = (f) => (f.rel || []).map(byId).filter(Boolean);
  // 내용이 있는 수식만 열린다. 이용권이 없으면 data.free 의 맛보기뿐이고, 나머지는 이름과 잠금 표시만 보인다
  const can = (id) => { const f = byId(id); return !!(f && f.tex) && (!!ctx.pass() || (data.free || []).indexOf(id) >= 0); };
  const need = () => !!ctx.pass() && !full;   // 이용권이 있는데 전체 자료를 아직 안 받음
  const open = () => F().filter((f) => can(f.id));
  const lk = (id) => (can(id) ? '' : ' ' + ctx.lock);
  const shut = (id) => !ctx.pass() && !can(id);   // 이용권이 없어 잠긴 수식 (이용권이 있는데 자료를 못 받은 것은 아님)
  const freeChips = () => '<div class="fm-chips">' + open().map((f) => '<button class="fm-chip k" data-a="card" data-id="' + f.id + '">' + E(f.name) + '</button>').join('') + '</div>';
  // 잠긴 수식 자리: 수식 카드의 색판에 글자 없는 식 모양만 두어 내용을 짐작할 수 없게 한다
  const buyBox = (title, text) => '<div class="fm-card fm-buy"><div class="fm-plate fm-veil" aria-hidden="true"><i></i><em>=</em><span><i></i><i></i></span></div><p class="fm-q">' + ctx.lock + title + '</p><p class="fm-par">' + text + '</p><button type="button" class="fm-btn full" data-a="buy">이용권 보기</button>' + ctx.price() + '</div>';
  const CHEV = '<svg class="fm-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  // ---------- 스타일 ----------
  const CSS = `
#fmRoot,.fm-host{--fm-ink:#14181f;--fm-sub:#525c6b;--fm-mute:#7b8594;--fm-line:#e6e8ec;--fm-card:#fff;--fm-soft:#f5f6f8;--fm-page:#f8fafc;--fm-acc:#4f46e5;--fm-accbg:#eef1fd;--fm-onacc:#fff;--fm-ok:#2f7a55;--fm-okbg:#eef6f1;--fm-no:#b4443f;--fm-nobg:#fbefee;--fm-c1:#3b6ea5;--fm-c2:#b0651f;--fm-c3:#4d7c5a;--fm-c4:#7a5a8c;color:var(--fm-ink);word-break:keep-all}
#fmRoot{max-width:560px;margin:0 auto;width:100%;padding-bottom:6rem}
html.dark #fmRoot,html.dark .fm-host{--fm-ink:#e8eaee;--fm-sub:#a3acb9;--fm-mute:#8390a2;--fm-line:#262d38;--fm-card:#151b24;--fm-soft:#1a212c;--fm-page:#0a1020;--fm-acc:#67e8f9;--fm-accbg:#16293a;--fm-onacc:#10151d;--fm-ok:#6cc29a;--fm-okbg:#14261e;--fm-no:#e58b86;--fm-nobg:#2a1a1b;--fm-c1:#7fa8d6;--fm-c2:#d9a066;--fm-c3:#86b896;--fm-c4:#b99ac9}
#fmRoot *,.fm-host *{box-sizing:border-box}
#fmRoot button,.fm-host button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#fmRoot sub,.fm-host sub{font-size:.75em;line-height:0}
.fm-h{display:flex;align-items:flex-end;justify-content:space-between;gap:.6rem;margin:.1rem 0 1.1rem}
.fm-h h2{font-size:1.45rem;font-weight:800;letter-spacing:-.03em;line-height:1.25;margin:0}
.fm-eb{font-size:.74rem;font-weight:600;color:var(--fm-mute);margin:0 0 .2rem;letter-spacing:.01em}
.fm-en{font-size:.78rem;color:var(--fm-mute);margin-top:.15rem}
.fm-lb{font-size:.76rem;font-weight:700;color:var(--fm-mute);margin:1.5rem 0 .55rem;letter-spacing:.02em}
.fm-tex{display:inline-block;max-width:100%;overflow-x:auto;overflow-y:hidden;vertical-align:middle}
.fm-plate{color:var(--fm-ink);background:linear-gradient(165deg,#eceffc,#f7f8fe 70%);box-shadow:inset 0 0 0 1px #dde2f6}
html.dark .fm-plate{--fm-c1:#93bdee;--fm-c2:#eab884;--fm-c3:#9ed1af;--fm-c4:#cdb0e0;--fm-line:rgba(255,255,255,.14);--fm-mute:#8796b3;color:#f3f6fb;background:radial-gradient(120% 140% at 88% 0%,#2a3a5e 0%,rgba(42,58,94,0) 55%),linear-gradient(165deg,#1a2540,#111a2c);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
.fm-big{display:block;text-align:center;padding:1.35rem .6rem;border-radius:1.1rem;font-size:1.3rem;overflow-x:auto;min-height:4rem}
.fm-big .fm-tex{overflow:visible}
.fm-p.p1{color:var(--fm-c1)}.fm-p.p2{color:var(--fm-c2)}.fm-p.p3{color:var(--fm-c3)}.fm-p.p4{color:var(--fm-c4)}
.fm-p{transition:opacity .15s;border-radius:.3rem}
.fm-dim .fm-p{opacity:.38}.fm-dim .fm-p.hl{opacity:1}
.fm-gap{display:inline-block;border-bottom:3px solid var(--fm-line);color:var(--fm-mute);margin:0 .12rem}
.fm-gap.on{border-color:var(--fm-acc);color:var(--fm-acc)}
.fm-ok{background:color-mix(in srgb,var(--fm-acc) 13%,transparent);border-radius:.3rem}
.fm-hero{position:relative;overflow:hidden;border-radius:1.4rem;padding:1.15rem 1rem 1rem}
.fm-hh{position:relative;display:flex;align-items:center;justify-content:space-between;margin:0 .1rem 1rem}
.fm-hh h2{font-size:1.5rem;font-weight:800;letter-spacing:-.03em;margin:0}
.fm-link{border:0;border-radius:999px;background:#fff;color:var(--fm-acc);box-shadow:inset 0 0 0 1px #dde2f6;font-size:.78rem;font-weight:600;padding:.42rem .8rem}
.fm-tiles{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:.55rem}
.fm-tile{display:flex;flex-direction:column;justify-content:flex-start;border:0;background:#fff;box-shadow:0 1px 2px rgba(30,41,90,.05),0 6px 16px -10px rgba(49,46,129,.22);border-radius:1rem;padding:.85rem .9rem .9rem;text-align:left;color:var(--fm-ink);transition:transform .15s,box-shadow .15s}
.fm-tile:hover{box-shadow:0 1px 2px rgba(30,41,90,.05),0 10px 22px -10px rgba(49,46,129,.32)}.fm-tile:active{transform:scale(.98)}
.fm-tile svg{display:block;width:100%;height:2.1rem;margin-bottom:.6rem;fill:none;stroke:#64748b;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.fm-tile svg .h{stroke:var(--fm-acc)}.fm-tile svg .w{stroke-opacity:.45}
.fm-tile b{display:block;font-size:.97rem;font-weight:700;letter-spacing:-.01em}
.fm-tile span{display:block;font-size:.75rem;color:var(--fm-sub);margin-top:.15rem;line-height:1.4}
html.dark .fm-link{background:rgba(255,255,255,.1);color:#e6ecf7;box-shadow:none}
html.dark .fm-tile{background:rgba(255,255,255,.065);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}html.dark .fm-tile:active{background:rgba(255,255,255,.12)}html.dark .fm-tile svg{stroke:#c4d2ea}html.dark .fm-tile span{color:#a9b6cf}
.fm-sum{border:1px solid var(--fm-line);background:var(--fm-card);border-radius:1.1rem;margin-top:.7rem;padding:.9rem 1rem}
.fm-sum p{display:flex;align-items:baseline;gap:.35rem;margin:0;font-size:.8rem;color:var(--fm-sub)}
.fm-sum p b{font-size:1.15rem;font-weight:800;color:var(--fm-ink)}.fm-sum p em{margin-left:auto;font-style:normal;color:var(--fm-mute);font-size:.78rem}
.fm-seg{display:flex;gap:2px;margin-top:.65rem}.fm-seg i{flex:1;height:.42rem;border-radius:2px;background:var(--fm-line);position:relative;overflow:hidden}
.fm-seg i::after{content:'';position:absolute;inset:0;background:var(--fm-acc);opacity:var(--o,0)}
.fm-sym{flex:none;display:grid;place-items:center;width:2.7rem;height:2.7rem;border-radius:.8rem;background:var(--fm-accbg);color:var(--fm-acc);font-size:.98rem}
.fm-sym .fm-tex{overflow:visible}
.fm-list{border:1px solid var(--fm-line);background:var(--fm-card);border-radius:1rem;overflow:hidden}
.fm-it{display:flex;align-items:center;gap:.6rem;width:100%;text-align:left;border:0;background:none;color:var(--fm-ink);padding:.85rem 1rem}
.fm-it+.fm-it{border-top:1px solid var(--fm-line)}
.fm-it:active{background:var(--fm-soft)}
.fm-it .fm-t{flex:1;min-width:0}.fm-it .fm-t>b{display:block;font-size:.93rem;font-weight:600}.fm-it .fm-t>span{display:block;font-size:.76rem;color:var(--fm-mute);margin-top:.12rem;line-height:1.4}
.fm-it .fm-m{font-size:.78rem;color:var(--fm-mute);flex:none}
.fm-chev{flex:none;width:1rem;height:1rem;fill:none;stroke:var(--fm-mute);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.fm-it .fm-seg{width:3.6rem;flex:none;margin:0;gap:1px}.fm-it .fm-seg i{height:.3rem;border-radius:1px}.fm-it .fm-n{flex:none;font-size:.78rem;font-weight:600;color:var(--fm-mute)}
.fm-it .fm-pv{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fm-it .fm-pv .fm-tex{font-size:.92em;max-width:none;overflow:visible}
.fm-strip{display:block;margin:.6rem 0 .55rem;padding:.75rem .85rem;border-radius:.8rem;background:var(--fm-soft);overflow-x:auto;font-size:.98rem;color:var(--fm-ink)}
.fm-dots{display:inline-flex;gap:3px;vertical-align:middle}.fm-dots i{width:.34rem;height:.34rem;border-radius:50%;background:var(--fm-line)}.fm-dots i.on{background:var(--fm-acc)}
.fm-hook{font-size:.93rem;line-height:1.7;color:var(--fm-sub);margin:0 0 1rem}
.fm-leg{display:flex;flex-direction:column;margin-top:.7rem;border:1px solid var(--fm-line);border-radius:1rem;background:var(--fm-card);overflow:hidden}
.fm-plate+.fm-leg{margin-top:0;border-top:0;border-radius:0 0 1.1rem 1.1rem}.fm-plate:has(+.fm-leg){border-radius:1.1rem 1.1rem 0 0}
.fm-lg{display:flex;gap:.8rem;align-items:center;width:100%;text-align:left;border:0;background:none;color:var(--fm-ink);padding:.75rem 1rem}
.fm-lg+.fm-lg{border-top:1px solid var(--fm-line)}
.fm-lg .fm-lt{flex:none;min-width:3.2rem;max-width:40%;text-align:center;font-size:1.05rem;overflow-x:auto;overflow-y:hidden}
.fm-lg .fm-ld{font-size:.82rem;line-height:1.6;color:var(--fm-sub)}
.fm-lg.on{background:var(--fm-soft)}
.fm-lg.sw1 .fm-lt{color:var(--fm-c1)}.fm-lg.sw2 .fm-lt{color:var(--fm-c2)}.fm-lg.sw3 .fm-lt{color:var(--fm-c3)}.fm-lg.sw4 .fm-lt{color:var(--fm-c4)}
.fm-lg .fm-ld b{display:block;font-size:.93rem;font-weight:700;color:var(--fm-ink);margin-bottom:.1rem}
.fm-memline{overflow-wrap:anywhere;margin:.8rem 0 0;padding:.75rem .9rem;border-radius:.9rem;background:var(--fm-accbg);font-size:.88rem;line-height:1.6;font-weight:600}
.fm-memline b,.fm-ex b{margin-right:.5rem;font-size:.72rem;font-weight:800;color:var(--fm-acc)}
.fm-jump{position:sticky;top:var(--fm-top,0px);z-index:5;display:flex;gap:.3rem;overflow-x:auto;scrollbar-width:none;margin:1rem 0 0;padding:.55rem 0;background:var(--fm-page)}.fm-jump::-webkit-scrollbar{display:none}
.fm-jump button{flex:1 0 auto;border:1px solid var(--fm-line);background:var(--fm-card);color:var(--fm-sub);border-radius:999px;padding:.4rem .75rem;font-size:.8rem;font-weight:700}
.fm-sec{scroll-margin-top:calc(var(--fm-top,0px) + 3.6rem);margin-top:.8rem;padding:1.05rem 1rem 1.1rem;border:1px solid var(--fm-line);border-radius:1.1rem;background:var(--fm-card)}
.fm-sec>h3{font-size:1.05rem;font-weight:800;letter-spacing:-.02em;margin:0 0 .85rem}
.fm-sec .fm-sec4:first-of-type{margin-top:0}
.fm-ex{overflow-wrap:anywhere;margin:0 0 .85rem;font-size:.86rem;line-height:1.65;color:var(--fm-sub)}
.fm-pre{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem;margin-bottom:.7rem}.fm-pre>span{font-size:.74rem;font-weight:700;color:var(--fm-mute);margin-right:.15rem}
.fm-res{border-radius:1rem;padding:.9rem 1rem}.fm-res .fm-rl{font-size:.8rem;font-weight:700;color:var(--fm-mute)}
.fm-res>p{display:flex;align-items:baseline;flex-wrap:wrap;gap:.35rem;margin:.15rem 0 0}.fm-res>p b{font-size:1.9rem;font-weight:800;letter-spacing:-.03em;line-height:1.25;font-variant-numeric:tabular-nums}.fm-res small,.fm-sim small{font-size:.76rem;font-weight:600;color:var(--fm-mute);margin-left:.2rem}
.fm-bars{display:grid;gap:.4rem;margin-top:.7rem;padding-top:.7rem;border-top:1px solid var(--fm-line)}
.fm-bar{display:grid;grid-template-columns:minmax(0,7.4rem) 1fr 3.6rem;gap:.5rem;align-items:center;font-size:.75rem;color:var(--fm-sub)}
.fm-bar i{position:relative;height:.6rem;border-radius:99px;background:color-mix(in srgb,var(--fm-mute) 16%,transparent);overflow:hidden}.fm-bar u{position:absolute;top:0;bottom:0;border-radius:99px;background:currentColor;transition:left .12s,width .12s}
.fm-bar em{font-style:normal;text-align:right;font-weight:700;color:var(--fm-ink);font-variant-numeric:tabular-nums}
.fm-bar.p1 u{color:var(--fm-c1)}.fm-bar.p2 u{color:var(--fm-c2)}.fm-bar.p3 u{color:var(--fm-c3)}.fm-bar.p4 u{color:var(--fm-c4)}
.fm-sls{display:grid;gap:.85rem;margin-top:1rem}.fm-sl{display:block}
.fm-sh{display:flex;align-items:baseline;gap:.5rem;font-size:.86rem}.fm-sh .fm-tex{flex:none;color:var(--fm-acc);overflow:visible}.fm-sh em{font-style:normal;color:var(--fm-sub);font-size:.8rem;min-width:0}.fm-sh b{margin-left:auto;white-space:nowrap;font-weight:800;font-variant-numeric:tabular-nums}.fm-sh small{margin-left:-.3rem}
.fm-sl input{display:block;width:100%;height:1.9rem;margin:0;accent-color:var(--fm-acc);background:transparent;touch-action:pan-y}
.fm-steps{display:grid;margin-top:1rem;border:1px solid var(--fm-line);border-radius:.9rem;overflow:hidden}
.fm-steps>div{display:grid;grid-template-columns:1fr auto;gap:.15rem .7rem;align-items:center;padding:.6rem .8rem}.fm-steps>div+div{border-top:1px solid var(--fm-line)}
.fm-steps span:first-child{font-size:.74rem;font-weight:700;color:var(--fm-mute);grid-column:1/-1}.fm-steps .fm-tex{position:relative;font-size:1rem;color:var(--fm-ink);justify-self:start}.fm-steps p{margin:0;font-size:.9rem;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
.fm-dir{margin-top:1rem}.fm-dir .fm-sec4{display:block;margin:0 0 .4rem}.fm-dir>div{display:flex;flex-wrap:wrap;gap:.4rem}
.fm-dir>div>span{display:inline-flex;align-items:center;gap:.25rem;padding:.35rem .6rem;border-radius:.7rem;background:var(--fm-soft);font-size:.82rem}.fm-dir i,.fm-dir u{font-style:normal;text-decoration:none;color:var(--fm-mute)}.fm-dir u{margin:0 .15rem}.fm-dir b{font-size:1rem;font-weight:800;color:var(--fm-mute)}.fm-dir b.up{color:var(--fm-c2)}.fm-dir b.down{color:var(--fm-c1)}
.fm-graph{position:relative;margin-top:1rem}.fm-gl{display:flex;justify-content:space-between;align-items:baseline;font-size:.82rem;margin-bottom:.25rem}.fm-gl>span:last-child{font-size:.72rem;color:var(--fm-mute)}
.fm-graph svg{display:block;width:100%;height:7.5rem;overflow:visible;fill:none}.fm-graph .ax{stroke:var(--fm-line);stroke-width:1.5;vector-effect:non-scaling-stroke}.fm-graph .ln{stroke:var(--fm-acc);stroke-width:2.2;vector-effect:non-scaling-stroke;stroke-linejoin:round}.fm-graph .cur{stroke:var(--fm-mute);stroke-width:1;stroke-dasharray:3 4;vector-effect:non-scaling-stroke}
.fm-graph{--gh:7.5rem}.fm-dot{position:absolute;width:.65rem;height:.65rem;margin:-.33rem 0 0 -.33rem;border-radius:50%;background:var(--fm-acc);box-shadow:0 0 0 3px var(--fm-card);pointer-events:none}
.fm-gb{position:relative}
.fm-gx{display:flex;justify-content:space-between;align-items:center;font-size:.72rem;color:var(--fm-mute);margin-top:.25rem}
.fm-how{list-style:none;margin:0;padding:0;counter-reset:d;display:grid;gap:1rem}
.fm-how li{counter-increment:d;position:relative;padding-left:2rem;min-width:0}.fm-how li::before{content:counter(d);position:absolute;left:0;top:.1rem;width:1.35rem;height:1.35rem;border-radius:50%;background:var(--fm-accbg);color:var(--fm-acc);font-weight:800;font-size:.72rem;display:grid;place-items:center}
.fm-how li:not(:last-child)::after{content:'';position:absolute;left:.66rem;top:1.65rem;bottom:-.8rem;width:1.5px;background:var(--fm-line)}
.fm-how p{margin:0;font-size:.89rem;line-height:1.7}.fm-eq{margin-top:.45rem;padding:.65rem .6rem;border-radius:.8rem;background:var(--fm-soft);text-align:center;overflow-x:auto;overflow-y:hidden}.fm-eq{position:relative}.fm-eq .fm-tex{overflow:visible;max-width:none}
.fm-traps{list-style:none;margin:0 0 1rem;padding:0;display:grid;gap:.55rem}.fm-traps li{position:relative;padding:.7rem .85rem .7rem 2.1rem;border-radius:.85rem;background:var(--fm-soft);font-size:.87rem;line-height:1.65}.fm-traps li::before{content:'!';position:absolute;left:.7rem;top:.85rem;width:1rem;height:1rem;border-radius:50%;background:var(--fm-c2);color:var(--fm-card);font-size:.7rem;font-weight:900;display:grid;place-items:center}
.fx-tab .fm-sim .fm-res{margin-top:0}
.fm-chips{display:flex;flex-wrap:wrap;gap:.4rem}
.fm-chip{border:1px solid var(--fm-line);background:var(--fm-card);color:var(--fm-ink);border-radius:999px;padding:.38rem .8rem;font-size:.8rem}
.fm-chip.k{background:var(--fm-accbg);border-color:transparent;color:var(--fm-acc);font-weight:600}
.fm-nav{display:flex;justify-content:space-between;gap:.5rem;margin-top:1.3rem}
.fm-nav button{border:0;background:none;color:var(--fm-sub);font-size:.82rem;padding:.4rem 0;max-width:48%;text-align:left}
.fm-nav button:last-child{text-align:right}
.fm-btn{border:0;border-radius:.9rem;padding:.85rem 1rem;font-weight:700;font-size:.95rem;background:var(--fm-acc);color:var(--fm-onacc)}
.fm-btn.line{background:var(--fm-card);border:1px solid var(--fm-line);color:var(--fm-ink)}
.fm-btn.full{flex:1}.fm-btn:disabled{opacity:.4}
.fm-dock{position:fixed;left:0;right:0;bottom:0;z-index:30;padding:.7rem .9rem calc(.7rem + env(safe-area-inset-bottom));background:linear-gradient(to top,var(--fm-card) 65%,transparent);display:flex;gap:.5rem;justify-content:center}
.fm-dock>*{max-width:520px}
body:not([data-view="view-formula"]) .fm-dock{display:none}
.fm-card{background:var(--fm-card);border:1px solid var(--fm-line);border-radius:1.1rem;padding:1.1rem}
.fm-q{font-size:1rem;line-height:1.65;font-weight:700;margin:.1rem 0 .9rem;letter-spacing:-.01em}
.fm-opts{display:grid;gap:.45rem}
.fm-opt{border:1.5px solid var(--fm-line);background:var(--fm-card);color:var(--fm-ink);border-radius:.85rem;padding:.7rem .8rem;text-align:left;font-size:.9rem;line-height:1.5;min-height:2.9rem;display:flex;align-items:center;justify-content:center}
.fm-opt.l{justify-content:flex-start}
.fm-opt.ok{border-color:var(--fm-ok);background:var(--fm-okbg)}.fm-opt.no{border-color:var(--fm-no);background:var(--fm-nobg);opacity:.7}
.fm-fb{margin-top:.9rem;border-radius:.85rem;padding:.75rem .9rem;font-size:.85rem;line-height:1.65;background:var(--fm-soft);color:var(--fm-sub)}
.fm-fb.ok{background:var(--fm-okbg)}.fm-fb.no{background:var(--fm-nobg)}
.fm-fb>b{display:block;margin-bottom:.2rem;color:var(--fm-ink)}.fm-fb.ok>b{color:var(--fm-ok)}.fm-fb.no>b{color:var(--fm-no)}
.fm-fb .fm-lt{display:inline-block;vertical-align:middle;margin-right:.3rem}
.fm-vars{display:grid;gap:.5rem}
.fm-var{display:flex;gap:.8rem;align-items:center;font-size:.86rem;color:var(--fm-sub);line-height:1.5}
.fm-var .fm-tex{flex:none;min-width:3.3rem;padding:.4rem .5rem;border-radius:.6rem;background:var(--fm-accbg);text-align:center;color:var(--fm-acc)}
.fm-note{margin:1rem 0 0;font-size:.82rem;line-height:1.6;color:var(--fm-sub);padding-top:.8rem;border-top:1px solid var(--fm-line)}
.fm-st{display:grid;gap:.55rem;margin:.2rem 0 0;padding:0;list-style:none;counter-reset:s}
.fm-st li{counter-increment:s;display:flex;gap:.65rem;font-size:.88rem;line-height:1.65;color:var(--fm-sub)}
.fm-st li::before{content:counter(s);flex:none;width:1.3rem;height:1.3rem;border-radius:50%;background:var(--fm-accbg);color:var(--fm-acc);font-weight:700;font-size:.72rem;display:grid;place-items:center;margin-top:.2rem}
.fm-st li b{color:var(--fm-ink);font-weight:600}
.fm-pts{list-style:disc;margin:.35rem 0 0;padding-left:1.1rem;font-size:.86rem;line-height:1.7;color:var(--fm-sub)}
.fm-sec4{font-size:.74rem;font-weight:700;color:var(--fm-mute);margin:1.1rem 0 .3rem}.fm-sec4:first-child{margin-top:0}
.fm-par{font-size:.9rem;line-height:1.75;color:var(--fm-ink);margin:0}
.fm-qa{border-top:1px solid var(--fm-line);padding:.8rem 0}.fm-qa:first-child{border-top:0;padding-top:0}
.fm-qa>b{display:block;font-size:.9rem;line-height:1.6;font-weight:600}
.fm-tr{border-top:1px solid var(--fm-line)}.fm-tr:first-child{border-top:0}
.fm-tr summary{cursor:pointer;font-size:.9rem;font-weight:600;line-height:1.6;list-style:none;padding:.8rem 1.4rem .8rem 0;position:relative}
.fm-tr summary::-webkit-details-marker{display:none}
.fm-tr summary::after{content:'';position:absolute;right:.2rem;top:1.15rem;width:.45rem;height:.45rem;border-right:2px solid var(--fm-mute);border-bottom:2px solid var(--fm-mute);transform:rotate(45deg);transition:transform .15s}
.fm-tr[open] summary::after{transform:rotate(-135deg);top:1.3rem}
.fm-tr .fm-a{padding:0 0 .9rem;font-size:.86rem;line-height:1.7;color:var(--fm-sub)}.fm-tr .fm-a b{color:var(--fm-ink)}
.fm-mem{font-size:.92rem;line-height:1.75;margin:0}
.fm-sheet-g{display:grid;gap:.5rem}
.fm-sheet-g .fm-card{padding:.8rem .9rem;text-align:left;width:100%;color:var(--fm-ink)}.fm-sheet-g h4{font-size:.88rem;margin:0 0 .35rem;font-weight:600}.fm-sheet-g p{margin:.35rem 0 0;font-size:.78rem;color:var(--fm-sub);line-height:1.55}
.fm-ov{position:fixed;inset:0;z-index:140;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,14,22,0);transition:background .2s}
.fm-ov.on{background:rgba(10,14,22,.5)}
.fm-pn{width:100%;max-width:560px;max-height:84vh;display:flex;flex-direction:column;background:var(--fm-card);border-radius:1.3rem 1.3rem 0 0;transform:translateY(100%);transition:transform .26s cubic-bezier(.2,.8,.2,1);box-shadow:0 -8px 30px rgba(0,0,0,.12)}
.fm-ov.on .fm-pn{transform:none}
.fm-gr{position:relative;flex:none;padding:.55rem 0 .2rem;touch-action:none}.fm-gr>i{display:block;width:2.4rem;height:4px;border-radius:2px;background:var(--fm-line);margin:0 auto}
.fm-x{position:absolute;right:.8rem;top:.5rem;width:2rem;height:2rem;border:0;border-radius:50%;background:var(--fm-soft);color:var(--fm-sub);font-size:.85rem}
.fm-pb{overflow-y:auto;overscroll-behavior:contain;padding:.3rem 1.25rem calc(1.4rem + env(safe-area-inset-bottom))}
.fm-pb h3{font-size:1.1rem;font-weight:800;letter-spacing:-.02em;margin:.2rem 0 1rem}.fm-pb h3 span{font-size:.78rem;font-weight:500;color:var(--fm-mute);margin-left:.5rem}
body.fm-lock{overflow:hidden}
/* 이론 글 위에 뜨는 수식 창 */
.fx-hd{position:relative;flex:none;padding:.95rem 0 .55rem;touch-action:none}.fx-hd>i{position:absolute;left:50%;top:.45rem;width:2.4rem;height:4px;margin-left:-1.2rem;border-radius:2px;background:var(--fm-line)}.fx-hd .fm-x{top:.85rem}
.fx-hd h3,.fm-host .fm-pb h3{font-size:1.1rem;font-weight:800;letter-spacing:-.02em;line-height:1.4;margin:.2rem 0 .35rem}.fx-hd h3{padding:.15rem 3.4rem 0 1.25rem;margin:0}.fx-hd h3 span{font-size:.78rem;font-weight:500;color:var(--fm-mute);margin-left:.5rem}.fm-host .fm-big{padding:.55rem .6rem;min-height:0}.fm-host .fm-hook{font-size:.88rem;line-height:1.65;margin:0 0 .85rem}
.fx-sw{display:flex;gap:.4rem;overflow-x:auto;scrollbar-width:none;margin:.15rem 3.2rem 0 0;padding:0 .6rem 0 1.25rem}.fx-sw::-webkit-scrollbar{display:none}
.fx-sw .fm-chip{flex:none;font-weight:600;color:var(--fm-sub)}.fx-sw .fm-chip[aria-selected=true]{background:var(--fm-accbg);border-color:transparent;color:var(--fm-acc)}
.fx-tabs{position:sticky;top:-1px;z-index:2;display:flex;gap:1.15rem;overflow-x:auto;scrollbar-width:none;margin:.9rem -1.25rem 1rem;padding:0 1.25rem;background:var(--fm-card);border-bottom:1px solid var(--fm-line)}.fx-tabs::-webkit-scrollbar{display:none}
.fx-tabs button{flex:none;border:0;background:none;padding:.7rem 0 .6rem;font-size:.88rem;font-weight:600;color:var(--fm-mute);border-bottom:2px solid transparent;margin-bottom:-1px}
.fx-tabs button[aria-selected=true]{color:var(--fm-ink);border-color:var(--fm-acc)}
.fx-note{display:grid;gap:.65rem;font-size:.9rem;line-height:1.75;color:var(--fm-sub)}.fx-note p{margin:0;min-width:0}
.fx-note .katex{color:var(--fm-ink)}.fx-note .eq{overflow-x:auto;overflow-y:hidden;padding:.7rem .85rem;border-radius:.8rem;background:var(--fm-soft)}.fx-note .eq .katex{font-size:1.12em}
.fx-end{margin-top:1.4rem;padding-top:1rem;border-top:1px solid var(--fm-line);display:grid;gap:.8rem}.fx-end .fm-sec4{margin:0 0 .45rem}.fx-end .fm-btn{width:100%;font-size:.9rem;padding:.75rem 1rem}
.fm-host :is(button,summary):focus-visible{outline:2px solid var(--fm-acc);outline-offset:2px}
@media (min-width:768px){.fx-tabs{gap:1.35rem}.fx-hd>i{visibility:hidden}.fm-ov{align-items:center;padding:1.5rem}.fm-pn{border-radius:1.3rem;transform:translateY(1.5rem);max-height:80vh}.fm-gr>i{visibility:hidden}}
.fm-hint{display:none}
#fmRoot .ic{width:.95em;height:.95em;flex:none;vertical-align:-.12em;color:var(--fm-mute)}
.fm-free .fm-chips{margin:.6rem 0 .7rem}.fm-free .fm-btn{width:100%;font-size:.9rem;padding:.7rem 1rem}
.fm-lkd b,.fm-lkd h4{color:var(--fm-sub)}
.fx-lock{margin:.2rem 0 1.1rem}.fm-host .fm-buy>.ic{width:1.6rem;height:1.6rem}
.fm-buy{display:grid;justify-items:center;text-align:center;margin-bottom:1rem;padding:.6rem .6rem .8rem}.fm-buy .fm-q{display:flex;align-items:center;gap:.4rem;margin:.9rem 0 .2rem}#fmRoot .fm-buy .fm-q>.ic,.fm-host .fm-buy .fm-q>.ic{width:1rem;height:1rem;color:var(--fm-acc)}.fm-buy .fm-par{color:var(--fm-sub);font-size:.84rem;padding:0 .4rem}.fm-buy .fm-btn{justify-self:stretch;margin:.9rem .4rem 0}
.fm-veil{justify-self:stretch;display:flex;align-items:center;justify-content:center;gap:.7rem;height:5.6rem;border-radius:.8rem}.fm-veil i{display:block;height:.7rem;width:2.4rem;border-radius:99px;background:currentColor;opacity:.13}.fm-veil em{font-style:normal;font-size:1.3rem;opacity:.3}.fm-veil span{display:grid;justify-items:center;gap:.5rem;position:relative}.fm-veil span::after{content:'';position:absolute;left:0;right:0;top:50%;height:1.5px;background:currentColor;opacity:.22}.fm-veil span i{width:5.2rem}.fm-veil span i+i{width:3.4rem}
.fm-buy .pm-price{display:flex;flex-wrap:wrap;justify-content:center;gap:0;margin:.6rem 0 0;font-size:.76rem;color:var(--fm-mute)}.fm-buy .pm-price i{font-style:normal}.fm-buy .pm-price b{font-weight:700;color:var(--fm-ink)}.fm-buy .pm-price>*+*::before{content:'·';margin:0 .45rem;font-weight:400;color:var(--fm-mute)}.fm-buy .pm-price small{flex-basis:auto;font-size:inherit}
@media (min-width:1024px){
#fmRoot{max-width:64rem;padding-bottom:2rem}#fmRoot[data-pg=study]{max-width:42rem}#fmRoot[data-pg=iv]{max-width:48rem}
.fm-cols{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:1.4rem;align-items:start}.fm-cols .fm-lb:first-child{margin-top:.2rem}
.fm-hero{padding:1.5rem 1.4rem 1.4rem}.fm-hh h2{font-size:1.75rem}.fm-tiles{gap:.8rem}.fm-tile{padding:1.2rem 1.2rem 1.25rem}.fm-tile svg{height:2.8rem;margin-bottom:.9rem}.fm-tile b{font-size:1.1rem}.fm-tile span{font-size:.88rem}
.fm-link,.fm-chip{font-size:.88rem}.fm-sum{padding:1.1rem 1.25rem}.fm-sum p,.fm-sum p em{font-size:.9rem}.fm-lb{font-size:.88rem}
.fm-h h2{font-size:1.75rem}.fm-eb,.fm-en{font-size:.86rem}.fm-it{padding:1rem 1.2rem}.fm-it:hover{background:var(--fm-soft)}.fm-it .fm-t>b{font-size:1.03rem}.fm-it .fm-t>span{font-size:.88rem}
.fm-g2{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;border:0;background:none;overflow:visible;border-radius:0}.fm-g2>.fm-it{border:1px solid var(--fm-line);border-radius:1.1rem;background:var(--fm-card);transition:border-color .15s}.fm-g2>.fm-it:hover{background:var(--fm-card);border-color:var(--fm-acc)}.fm-g2>.fm-it,.fm-sheet-g .fm-card{display:flex!important;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:0}.fm-g2 .fm-strip{font-size:1.1rem}
.fm-sheet-g{grid-template-columns:1fr 1fr;gap:.8rem}.fm-sheet-g .fm-card{padding:1.1rem 1.2rem}.fm-sheet-g .fm-card:hover{border-color:var(--fm-acc)}.fm-sheet-g h4{font-size:1rem}.fm-sheet-g p{font-size:.88rem}
.fm-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:1.6rem;align-items:start}.fm-two>div:last-child>.fm-jump{margin-top:0}
.fm-hook{font-size:1rem}.fm-big{font-size:1.5rem;padding:1.8rem .8rem}.fm-lg .fm-ld{font-size:.93rem}.fm-lg:hover{background:var(--fm-soft)}
.fm-card .fm-q{font-size:1.15rem}.fm-opt{font-size:1rem;min-height:3.3rem}.fm-opt:not(:disabled):hover{border-color:var(--fm-acc)}.fm-fb{font-size:.95rem}.fm-prog,.fm-tag{font-size:.86rem}
.fm-dock{position:static;background:none;padding:1rem 0 0}.fm-dock>*{max-width:none}.fm-nav button{font-size:.92rem}
.fm-hint{display:block;margin:.8rem 0 0;text-align:center;font-size:.84rem;color:var(--fm-mute)}
}
@media (min-width:1024px) and (min-height:860px){.fm-two>.fm-lside{position:sticky;top:5.5rem}}
@media (prefers-reduced-motion:reduce){.fm-bar u,.fm-pn,.fm-ov{transition:none}}
/* 수식 연습 화면 */
/* 수식 연습: 사이트 '문제 풀이' 화면과 같은 카드·보기·버튼 */
.fp-card{padding:1.5rem;border:1px solid #e2e8f0;border-radius:1rem;background:#fff;box-shadow:0 1px 2px rgba(15,23,42,.05)}
html.dark .fp-card{background:#0f1729;border-color:rgba(255,255,255,.1)}
.fp-meta{display:flex;align-items:center;flex-wrap:wrap;gap:.35rem .55rem;margin-bottom:1rem}
.fp-badge{padding:.25rem .625rem;border-radius:.3rem;background:#e0e7ff;color:#4338ca;font-size:.75rem;font-weight:600}html.dark .fp-badge{background:rgba(49,46,129,.5);color:#a5b4fc}
.fp-n{font-size:.75rem;font-weight:500;color:#94a3b8;font-variant-numeric:tabular-nums}
.fp-card .eyebrow{margin:0 0 .5rem}
.fp-q{margin:0 0 1.2rem;font-size:1.22rem;font-weight:700;line-height:1.45;letter-spacing:-.015em}
.fp-sub{margin:-.7rem 0 1rem;font-size:.86rem;line-height:1.7;color:var(--fm-sub)}
#fmRoot .fp .fm-big{margin:0 0 1rem;padding:1.35rem .55rem;border:1px solid var(--fm-line);border-radius:.75rem;background:var(--fm-page);box-shadow:none;font-size:1.35rem;overflow:hidden}
#fmRoot .fp .fm-big.fm-wide{overflow-x:auto}
#fmRoot .fp-stage.done>.fm-big{border-color:#10b981}
.fp-stage.shake{animation:fpShake .34s}@keyframes fpShake{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
.fp-tip{margin:0 0 .8rem;text-align:center}
.fp-opts{display:grid;gap:.75rem}
#fmRoot .fp .opt{display:flex;align-items:center;width:100%;min-height:3.5rem;margin:0;padding:.85rem 1rem;border:1px solid #e2e8f0;border-radius:.75rem;background:#fff;color:#334155;font-size:.94rem;font-weight:400;line-height:1.4;text-align:left;opacity:1}
html.dark #fmRoot .fp .opt{background:#0f1729;border-color:rgba(255,255,255,.15);color:#e2e8f0}
#fmRoot .fp .opt:disabled{cursor:default}
#fmRoot .fp .opt-num{display:flex;flex:none;align-items:center;justify-content:center;width:1.75rem;height:1.75rem;margin-right:.75rem;border-radius:.5rem;background:#f1f5f9;color:#64748b;font-size:.75rem;font-style:normal;font-weight:700}
html.dark #fmRoot .fp .opt-num{background:rgba(255,255,255,.1);color:#cbd5e1}
.fp-ot{display:block;flex:1;min-width:0}.fp-ot u{display:inline-block;width:1.4rem;text-decoration:none;font-weight:700;color:var(--fm-acc)}
.fp-ot b{display:block;margin-bottom:.25rem;font-size:.8rem;font-weight:700;color:var(--fm-sub)}.fp-ot>.fm-tex{display:inline-block;max-width:100%;font-size:1.02rem}.fp-ot .katex{white-space:nowrap}
.fp-exp{margin-top:1.5rem;padding:1.15rem 1.1rem;border:1px solid #e2e8f0;border-radius:.75rem;background:#f8fafc;animation:fpIn .25s ease-out}@keyframes fpIn{from{opacity:0;transform:translateY(.5rem)}}
html.dark .fp-exp{background:#0a1020;border-color:rgba(255,255,255,.15)}
.fp-st{display:flex;align-items:center;gap:.4rem;margin:0 0 .65rem;font-size:.9rem;font-weight:700;color:#059669}.fp-st.no{color:#f43f5e}html.dark .fp-st{color:#818cf8}html.dark .fp-st.no{color:#fb7185}
#fmRoot .fp .fp-st svg{flex:none;width:1.05rem;height:1.05rem;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.fp-exp .ex p{margin:0}.fp-exp .ex p+p{margin-top:.45rem}
#fmRoot .fp .fp-exp .fm-big{margin:.8rem 0 0;padding:1rem .6rem;background:var(--fm-card);font-size:1.15rem}
.fp-piece{display:flex;gap:.7rem;align-items:center}.fp-piece+.fp-piece{margin-top:.55rem}.fp-piece>.fm-lt{flex:none;min-width:3.4rem;max-width:45%;text-align:center}
.fp-exp .fm-sec4:first-child{margin-top:0}.fp-exp .fm-par{font-size:.86rem;color:var(--fm-sub)}
.fp-timer{position:relative;width:7rem;height:7rem;margin:.4rem auto .8rem}.fp-timer svg{width:100%;height:100%;transform:rotate(-90deg);fill:none;stroke-width:4}.fp-timer circle{stroke:color-mix(in srgb,var(--fm-mute) 18%,transparent)}.fp-timer .run{stroke:var(--fm-acc);stroke-linecap:round;stroke-dasharray:100;animation:fpRun 30s linear forwards}@keyframes fpRun{to{stroke-dashoffset:100}}
.fp-timer b{position:absolute;inset:0;display:grid;place-items:center;font-size:1.75rem;font-weight:800;font-variant-numeric:tabular-nums}
.fp-ask{margin:0;text-align:center;font-size:.8rem;color:var(--fm-mute)}
.fp-cover{display:grid;place-items:center;height:6rem;margin-bottom:1rem;border:1px dashed #cbd5e1;border-radius:.75rem;background:var(--fm-page);color:#94a3b8;font-size:1.6rem;font-weight:700}html.dark .fp-cover{border-color:rgba(255,255,255,.2)}
.fp-card .fm-leg{margin:0 0 .2rem}.fp-card .fm-vars{margin:0}
/* 결과 */
.fp-end .fp-card{text-align:center}.fp-end h2{margin:0 0 1rem;font-size:1.3rem;font-weight:800;letter-spacing:-.02em}
.fp-end .wm{width:min(240px,66vw);margin:0 auto}.fp-end .wm-d{cursor:default}.fp-end .wm-sc{display:none}
.fp-pct{display:flex;justify-content:center;align-items:baseline;margin:1.1rem 0 0}.fp-pct b{font-size:3.4rem;font-weight:800;line-height:1;letter-spacing:-.05em;font-variant-numeric:tabular-nums}.fp-pct i{margin-left:.2rem;font-style:normal;font-size:1.4rem;font-weight:700;color:var(--fm-mute)}
.fp-say{margin:.55rem 0 0;font-size:.95rem;font-weight:600;color:var(--fm-sub)}
.fp-kv{display:flex;justify-content:center;gap:2.2rem;margin-top:1.1rem;padding-top:1.1rem;border-top:1px solid var(--fm-line)}.fp-kv span{display:block;font-size:.78rem;color:var(--fm-mute)}.fp-kv b{display:block;font-size:1.12rem;font-weight:800;font-variant-numeric:tabular-nums}
.fp-act{display:grid;grid-template-columns:1.7fr 1fr;gap:.55rem;margin-top:1.3rem}
.fp-end .fm-lb{margin-top:1.2rem}
/* 아래 버튼 줄: 문제 풀이의 '제보 · 다음'과 같은 모양 */
#fmRoot .fp .fm-dock:empty{display:none}
#fmRoot .fp .fm-dock{background:rgba(255,255,255,.96);border-top:1px solid #e2e8f0;padding:.6rem 1rem calc(.6rem + env(safe-area-inset-bottom))}html.dark #fmRoot .fp .fm-dock{background:rgba(10,16,32,.96);border-top-color:rgba(255,255,255,.1)}
:is(#fmRoot,.fm-host) .fm-btn{min-height:3rem;border-radius:.85rem}
:is(#fmRoot,.fm-host) .fm-btn:active:not(:disabled){transform:scale(.98)}
:is(#fmRoot,.fm-host) .fm-btn:not(.line,.no){background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff}
html.dark :is(#fmRoot,.fm-host) .fm-btn:not(.line,.no){background:linear-gradient(90deg,#22d3ee,#818cf8 58%,#e879f9);color:#0a1020}
:is(#fmRoot,.fm-host) .fm-btn.no{background:var(--fm-card);border:1px solid var(--fm-line);color:#e11d48}html.dark :is(#fmRoot,.fm-host) .fm-btn.no{color:#fda4af}
body[data-view="view-formula"]:has(#fmRoot[data-pg=study] .fp:not(.fp-end)) #mTabs{display:none}
/* PC: 왼쪽에 문제·수식·풀이, 오른쪽에 보기 */
@media (min-width:1024px){#fmRoot[data-pg=study]{max-width:64rem}.fp-q{font-size:1.35rem}#fmRoot .fp .opt:not(:disabled):hover{border-color:var(--fm-acc)}
.fp-card{padding:2rem}.fp-card .qbar-wrap{margin:-2rem -2rem 1.6rem}
#fmStep{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);grid-template-rows:auto 1fr;column-gap:2.25rem;align-items:start}
#fmStep>.fp-l{grid-column:1;grid-row:1}#fmStep>.fp-r{grid-column:2;grid-row:1 / span 2}#fmStep>#fmFb:not(.fp-r),#fmStep>.fp-after{grid-column:1;grid-row:2}
#fmStep.fp-solo>.fp-l{grid-column:1 / -1}#fmStep.fp-solo>.fp-r{display:none}#fmStep>.fp-r .fp-exp{margin-top:0}
#fmRoot .fp .fm-dock{background:none;border:0;padding:1rem 0 0;justify-content:flex-end}#fmRoot .fp .fm-dock>*{max-width:18rem}#fmRoot .fp .fm-hint{text-align:right}
.fp-end .fp-card{display:grid;grid-template-columns:1fr 1fr;column-gap:2rem;align-items:center}.fp-end .fp-card>.eyebrow,.fp-end .fp-card>h2{grid-column:1 / -1}.fp-end .wm{width:100%;max-width:300px}.fp-end .fp-card:not(:has(.wm))>.fp-res{grid-column:1 / -1}.fp-end .fp-pct{margin-top:0}}
@media (prefers-reduced-motion:reduce){.fp-stage.shake,.fp-exp{animation:none}}
:is(#fmRoot,.fm-host) :is(.fm-tex,.fm-big,.fm-eq,.fm-strip,.fm-lt,.eq){overflow:hidden}
:is(#fmRoot,.fm-host) :is(.fm-tex,.fm-big,.fm-eq,.fm-strip,.fm-lt,.eq).fm-wide{overflow-x:auto}
:is(#fmRoot,.fm-host) .katex-display{overflow:visible;margin:0!important;padding:.15rem 0}
`;
  function injectCss() { let s = document.getElementById('fmCss'); if (!s) { s = document.createElement('style'); s.id = 'fmCss'; document.head.appendChild(s); } s.textContent = CSS; }

  // 막대 한 칸이 수식 하나, 진하기가 기억 단계
  const seg = (fs) => '<span class="fm-seg" aria-hidden="true">' + fs.map((f) => '<i style="--o:' + (st(f.id).b / 5) + '"></i>').join('') + '</span>';
  // 모드 그림: 무엇을 연습하는지 한눈에 보이게
  const svg = (b) => '<svg viewBox="0 0 120 34" preserveAspectRatio="xMinYMid meet" aria-hidden="true">' + b + '</svg>';
  const ART = {
    cloze: svg('<path d="M2 11l12 13M14 11L2 24M24 14h11M24 21h11"/><rect class="h" x="45" y="5" width="25" height="25" rx="5" stroke-dasharray="4 4"/><path d="M79 17.5h11M84.5 12v11"/><path d="M99 11l5.5 7.5L110 11M104.5 18.5V25"/>'),
    trend: svg('<path class="w" d="M3 3v27h66"/><path d="M8 25c16-1 22-17 52-19"/><path class="w" d="M8 8c14 1 24 14 52 17" stroke-dasharray="3 4"/><path class="h" d="M84 28V8M77 15l7-7 7 7"/><path class="w" d="M105 7v20M98 20l7 7 7-7"/>'),
    scene: svg('<path class="w" d="M3 7h27M3 17h34M3 27h21"/><path d="M47 17h17M58 11l6 6-6 6"/><rect class="h" x="75" y="4" width="41" height="26" rx="6"/><path d="M83 13l7 8M90 13l-7 8M97 15h10M97 20h10"/>'),
    say: svg('<path class="w" d="M4 14v6M12 10v14"/><path d="M20 13v8M28 6v22M36 11v12"/><path class="h" d="M44 3v28M52 9v16"/><path d="M60 13v8M68 7v20M76 12v10"/><path class="w" d="M84 9v16M92 14v6M100 12v10M108 15v4"/>')
  };

  // ---------- 화면: 홈 ----------
  function counts() {
    const ids = F().map((f) => f.id), mine = ctx.pass() ? ids : open().map((f) => f.id);
    return { total: ids.length, due: mine.filter(isDue).length, fresh: mine.filter(isNew).length, mast: ids.filter(isMastered).length };
  }
  function home() {
    const c = counts();
    let h = '<div class="fm-cols"><div><section class="fm-hero fm-plate"><div class="fm-hh"><h2>수식 암기</h2><button class="fm-link" data-a="sheet">한 장 요약</button></div>'
      + '<div class="fm-tiles">' + [['cloze', '빈칸 채우기', '수식 조각 맞히기'], ['trend', '방향 감각', '변수 변화에 따른 증감'], ['scene', '상황 → 수식', '쓰임새로 수식 찾기'], ['say', '말하기', '면접 답변 연습']]
        .map((m) => '<button class="fm-tile" data-a="mode" data-m="' + m[0] + '">' + ART[m[0]] + '<b>' + m[1] + '</b><span>' + m[2] + '</span></button>').join('') + '</div></section>';
    h += '<div class="fm-sum"><p>외운 수식 <b>' + c.mast + '</b>/ ' + c.total + '<em>복습 대기 ' + c.due + ' · 연속 ' + streak() + '일</em></p>' + seg(F()) + '</div>' + (ctx.pass() ? '' : '<div class="fm-sum fm-free"><p><b>무료 맛보기</b><em>전체 수식은 이용권</em></p>' + freeChips() + '<button class="fm-btn line full" data-a="buy">이용권 보기</button></div>') + '</div><div>';
    h += '<div class="fm-lb">분야</div><div class="fm-list">' + data.folders.map((fo) => {
      const fs = F().filter((f) => f.f === fo.id); if (!fs.length) return '';
      return '<button class="fm-it" data-a="folder" data-f="' + A(fo.id) + '"><span class="fm-sym">' + T(fo.sym) + '</span><span class="fm-t"><b>' + E(fo.name) + '</b><span>' + E(fo.desc) + '</span></span><span class="fm-n">' + fs.length + '개</span>' + CHEV + '</button>';
    }).join('') + '</div>';
    h += '<div class="fm-lb">면접</div><div class="fm-list"><button class="fm-it" data-a="iv"><span class="fm-t"><b>면접 질문 모음</b><span>수식별 질문, 답변 뼈대, 꼬리질문</span></span>' + CHEV + '</button></div></div></div>';
    root.innerHTML = h;
  }

  // ---------- 화면: 목록 ----------
  function list(p) {
    const fo = folder(p.f), fs = F().filter((f) => f.f === p.f);
    let h = '<div class="fm-h"><div><p class="fm-eb">수식 암기</p><h2>' + E(fo.name) + '</h2></div></div><div class="fm-list fm-g2">';
    h += fs.map((f) => !can(f.id) ? '<button class="fm-it fm-lkd" data-a="card" data-id="' + f.id + '"><span class="fm-t"><b>' + E(f.name) + '</b></span>' + ctx.lock + '</button>' : '<button class="fm-it" data-a="card" data-id="' + f.id + '" style="display:block"><span class="fm-t" style="display:block"><span style="display:flex;align-items:center;justify-content:space-between;margin:0"><b style="font-size:.97rem;font-weight:700;color:var(--fm-ink)">' + E(f.name) + '</b>' + dots(f.id) + '</span><div class="fm-strip">' + T(build(f, { color: true })) + '</div><span>' + E(f.hook) + '</span></span></button>').join('');
    root.innerHTML = h + '</div>';
  }

  // ---------- 값 넣어 보기 ----------
  // 계산식은 data 의 sim 에 문자열로 있다. eval 없이 사칙연산과 아래 함수만 읽는다
  const CONST = { q: 1.602177e-19, kB: 1.380649e-23, kev: 8.617333e-5, e0: 8.854188e-14, pi: Math.PI, m0: 9.109384e-31 };
  const FN = { exp: Math.exp, ln: Math.log, sqrt: Math.sqrt, min: Math.min, max: Math.max, pow: Math.pow };
  const compiled = {};
  function compile(src) {
    if (compiled[src]) return compiled[src];
    const tk = String(src).match(/\d+\.?\d*(?:e[+-]?\d+)?|[A-Za-z_]\w*|[()+\-*/,]/g) || []; let i = 0;
    const bin = (next, ops) => () => { let a = next(); while (ops[tk[i]]) { const op = ops[tk[i++]], x = a, y = next(); a = (v) => op(x(v), y(v)); } return a; };
    const atom = () => {
      const t = tk[i++];
      if (t === '(') { const a = sum(); i++; return a; }
      if (t === '-') { const a = atom(); return (v) => -a(v); }
      if (/^\d/.test(t)) { const n = +t; return () => n; }
      if (tk[i] === '(') { i++; const args = []; while (tk[i] !== ')' && i < tk.length) { args.push(sum()); if (tk[i] === ',') i++; } i++; const f = FN[t]; return (v) => f.apply(null, args.map((a) => a(v))); }
      return (v) => (t in v ? v[t] : CONST[t]);
    };
    const term = bin(atom, { '*': (a, b) => a * b, '/': (a, b) => a / b });
    const sum = bin(term, { '+': (a, b) => a + b, '-': (a, b) => a - b });
    return (compiled[src] = sum());
  }
  function calc(sim, vals) {
    const v = Object.assign({}, vals);
    sim.steps.forEach((s) => { v[s[0]] = compile(s[3])(v); });
    return { v, out: compile(sim.out[2])(v) };
  }
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function num(x) {
    if (!isFinite(x)) return '—';
    const a = Math.abs(x);
    if (a < 1e-30) return '0';
    if (a >= 1e5 || a < 1e-3) { let e = Math.floor(Math.log10(a)), m = x / Math.pow(10, e); if (Math.abs(+m.toFixed(2)) >= 10) { m /= 10; e++; } return +m.toFixed(2) + '×10' + String(e).split('').map((c) => SUP[c]).join(''); }
    const s = String(+x.toPrecision(a >= 1000 ? 4 : 3)).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return s.join('.').replace(/^-/, '−');
  }
  // 막대 위치(0~1000)와 값 사이. log 는 자릿수 간격으로 움직인다
  const toVal = (d, p) => { const lo = d[4], hi = d[5], k = p / 1000; const x = d[7] === 'log' ? lo * Math.pow(hi / lo, k) : lo + (hi - lo) * k; return d[7] === 'int' ? Math.round(x) : +x.toPrecision(3); };
  const toPos = (d, x) => Math.round(1000 * (d[7] === 'log' ? Math.log(x / d[4]) / Math.log(d[5] / d[4]) : (x - d[4]) / (d[5] - d[4])));
  const simState = {};
  const valsOf = (f) => simState[f.id] || (simState[f.id] = f.sim.in.reduce((o, d) => { o[d[0]] = d[6]; return o; }, {}));
  const unit = (u) => (u ? '<small>' + E(u) + '</small>' : '');
  function simHtml(f) {
    const s = f.sim, vals = valsOf(f);
    let h = '<div class="fm-sim" data-sim="' + f.id + '">';
    if (s.pre) h += '<div class="fm-pre"><span>조건 예</span>' + s.pre.map((p, i) => '<button type="button" class="fm-chip" data-pre="' + i + '">' + E(p[0]) + '</button>').join('') + '</div>';
    h += '<div class="fm-res fm-plate"><span class="fm-rl">' + E(s.out[1]) + ' ' + T(s.out[0]) + '</span><p><b data-out></b>' + unit(s.out[3]) + '</p>';
    if (s.bars) h += '<div class="fm-bars">' + s.bars.map((b) => { const pc = f.pieces.find((p) => p.k === b[0]); return '<div class="fm-bar ' + b[0] + '"><span>' + E(pc.tag) + '</span><i><u></u></i><em></em></div>'; }).join('') + '</div>';
    h += '</div><div class="fm-sls">' + s.in.map((d) => '<label class="fm-sl"><span class="fm-sh">' + T(d[1]) + '<em>' + E(d[2]) + '</em><b data-val="' + d[0] + '"></b>' + unit(d[3]) + '</span><input type="range" min="0" max="1000" step="1" value="' + toPos(d, vals[d[0]]) + '" data-in="' + d[0] + '" aria-label="' + A(d[2]) + '"></label>').join('') + '</div>';
    if (s.steps.length) h += '<div class="fm-steps">' + s.steps.map((x) => '<div><span>' + E(x[1]) + '</span>' + T(x[2]) + '<p><b data-step="' + x[0] + '"></b>' + unit(x[4]) + '</p></div>').join('') + '</div>';
    h += '<div class="fm-dir"><span class="fm-sec4">각 값을 키우면</span><div>' + s.in.map((d) => '<span data-dir="' + d[0] + '">' + T(d[1]) + '<i>↑</i><u>→</u>' + T(s.out[0]) + '<b></b></span>').join('') + '</div></div>';
    const xd = s.in.find((d) => d[0] === s.x);
    h += '<div class="fm-graph"><div class="fm-gl">' + T(s.out[0]) + '<span data-ymax></span></div><div class="fm-gb"><svg viewBox="0 0 320 120" preserveAspectRatio="none" aria-hidden="true"><path class="ax" d="M1 0V119H320"/><path class="ln" data-line/><line class="cur" data-cur y1="0" y2="119"/></svg><i class="fm-dot" data-dot></i></div><div class="fm-gx"><span>' + num(xd[4]) + '</span>' + T(xd[1]) + '<span>' + num(xd[5]) + '</span></div></div>';
    if (s.note) h += '<p class="fm-note">' + E(s.note) + '</p>';
    return h + '</div>';
  }
  function simUpdate(box) {
    const f = byId(box.dataset.sim); if (!f || !f.sim) return;
    const s = f.sim, vals = valsOf(f), r = calc(s, vals), set = (sel, text) => { const el = box.querySelector(sel); if (el) el.textContent = text; };
    set('[data-out]', num(r.out));
    s.in.forEach((d) => set('[data-val="' + d[0] + '"]', num(vals[d[0]])));
    s.steps.forEach((x) => set('[data-step="' + x[0] + '"]', num(r.v[x[0]])));
    if (s.bars) {
      const vs = s.bars.map((b) => compile(b[1])(r.v)), lo = Math.min(0, ...vs), hi = Math.max(0, ...vs), span = hi - lo || 1;
      box.querySelectorAll('.fm-bar').forEach((row, i) => { const u = row.querySelector('u'), v = vs[i]; u.style.left = ((Math.min(0, v) - lo) / span * 100) + '%'; u.style.width = (Math.abs(v) / span * 100) + '%'; row.querySelector('em').textContent = num(v); });
    }
    // 각 값을 조금 키웠을 때 결과가 어느 쪽으로 가는지 (끝에 닿아 있으면 조금 줄여 보고 뒤집는다)
    s.in.forEach((d) => {
      const x = vals[d[0]], step = d[7] === 'int' ? 1 : d[7] === 'log' ? x * 0.05 : (d[5] - d[4]) * 0.02, up = x + step <= d[5];
      const o = calc(s, Object.assign({}, vals, { [d[0]]: up ? x + step : x - step })).out, diff = (up ? 1 : -1) * (o - r.out);
      const flat = !(Math.abs(diff) > Math.abs(r.out) * 1e-7 + 1e-30), b = box.querySelector('[data-dir="' + d[0] + '"] b');
      b.textContent = flat ? '–' : diff > 0 ? '↑' : '↓'; b.className = flat ? '' : diff > 0 ? 'up' : 'down';
    });
    // 그래프: x 하나를 끝에서 끝까지 바꿨을 때의 결과
    const xd = s.in.find((d) => d[0] === s.x), pts = [];
    for (let i = 0; i <= 80; i++) { const o = calc(s, Object.assign({}, vals, { [s.x]: toVal(xd, i * 12.5) })).out; pts.push(o); }
    const ok = pts.filter(isFinite), min = Math.min(...ok), max = Math.max(...ok), lg = min > 0 && max / min > 300;
    const yv = (o) => (lg ? Math.log(o / min) / Math.log(max / min) : (o - Math.min(0, min)) / (max - Math.min(0, min) || 1)), y = (o) => 112 - 104 * yv(o);
    box.querySelector('[data-line]').setAttribute('d', pts.map((o, i) => (isFinite(o) ? (i ? 'L' : 'M') + (1 + i * 3.9875).toFixed(1) + ' ' + y(o).toFixed(1) : '')).join(''));
    const cx = 1 + 319 * toPos(xd, vals[s.x]) / 1000, cur = box.querySelector('[data-cur]'), dot = box.querySelector('[data-dot]');
    cur.setAttribute('x1', cx); cur.setAttribute('x2', cx);
    dot.style.left = (cx / 320 * 100) + '%'; dot.style.top = (y(r.out) / 120 * 100) + '%';
    set('[data-ymax]', '최대 ' + num(max) + (lg ? ' · 로그 눈금' : ''));
  }
  const simInit = (scope) => scope.querySelectorAll('[data-sim]').forEach(simUpdate);
  function simInput(e) {
    const t = e.target, box = t.closest && t.closest('[data-sim]'); if (!box || !t.dataset.in) return;
    const f = byId(box.dataset.sim), d = f.sim.in.find((x) => x[0] === t.dataset.in);
    valsOf(f)[d[0]] = toVal(d, +t.value); simUpdate(box);
  }
  function simPreset(btn) {
    const box = btn.closest('[data-sim]'), f = byId(box.dataset.sim), vals = valsOf(f);
    Object.assign(vals, f.sim.pre[+btn.dataset.pre][1]);
    f.sim.in.forEach((d) => { box.querySelector('[data-in="' + d[0] + '"]').value = toPos(d, vals[d[0]]); });
    box.querySelectorAll('[data-pre]').forEach((x) => x.classList.toggle('k', x === btn));
    simUpdate(box);
  }

  // ---------- 카드의 본문 ----------
  const legendRows = (f, tag, attr) => f.pieces.map((pc) => '<' + tag + ' class="fm-lg sw' + pc.k.slice(1) + '"' + (attr ? ' ' + attr + '="piece" data-k="' + pc.k + '"' : '') + '><span class="fm-lt">' + T(pc.tex) + '</span><span class="fm-ld"><b>' + E(pc.tag) + '</b>' + E(pc.role) + '</span></' + tag + '>').join('');
  const SHEETS = { calc: '값 넣어 보기', how: '유도', trap: '주의', use: '쓰임·기호', iv: '면접' };
  const TITLES = { calc: '값 넣어 보기', how: '식이 나오는 과정', trap: '헷갈리기 쉬운 점', use: '쓰임과 한계', iv: '면접' };
  function sheetBody(f, k) {
    if (k === 'calc') return (f.num ? '<p class="fm-ex"><b>계산 예</b>' + E(f.num) + '</p>' : '') + simHtml(f);
    if (k === 'how') return '<ol class="fm-how">' + f.derive.map((d) => '<li><p>' + E(d[0]) + '</p>' + (d[1] ? '<div class="fm-eq">' + T(d[1], 1) + '</div>' : '') + '</li>').join('') + '</ol>';
    if (k === 'trap') return '<ul class="fm-traps">' + f.traps.map((x) => '<li>' + E(x) + '</li>').join('') + '</ul><div class="fm-sec4">증감 확인</div>' + f.trends.map((t) => { const ch = t.ch || UD; return '<details class="fm-tr"><summary>' + E(t.q) + '</summary><div class="fm-a"><b>' + E(ch[t.a]) + '</b> · ' + E(t.why) + '</div></details>'; }).join('');
    if (k === 'use') return '<div class="fm-sec4">쓰임</div><p class="fm-par">' + E(f.when) + '</p><div class="fm-sec4">한계</div><p class="fm-par">' + E(f.limits) + '</p><div class="fm-sec4">기호와 단위</div><div class="fm-vars">' + f.vars.map((v) => '<div class="fm-var">' + T(v[0]) + '<span>' + E(v[1]) + (v[2] && v[2] !== '-' ? ' <span style="color:var(--fm-mute)">(' + E(v[2]) + ')</span>' : '') + '</span></div>').join('') + '</div>';
    if (k === 'iv') return '<div class="fm-sec4">설명 순서</div><ol class="fm-st">' + f.say.map((s) => '<li><span><b>' + E(s[0]) + '</b> · ' + E(s[1]) + '</span></li>').join('') + '</ol><div class="fm-sec4">질문</div>' + f.iv.map((q) => '<div class="fm-qa"><b>' + E(q.q) + '</b><ul class="fm-pts">' + q.pts.map((x) => '<li>' + E(x) + '</li>').join('') + '</ul>' + (q.follow && q.follow.length ? '<div class="fm-sec4" style="margin-top:.8rem">꼬리질문</div><p class="fm-par" style="font-size:.86rem;color:var(--fm-sub)">' + q.follow.map(E).join('<br>') + '</p>' : '') + '</div>').join('');
    return '';
  }

  // ---------- 화면: 카드 ----------
  function card(p) {
    const f = byId(p.id); if (!f) return home();
    if (!can(f.id)) return locked(f);
    const fo = folder(f.f), fs = F().filter((x) => x.f === f.f), i = fs.findIndex((x) => x.id === f.id), W = wide();
    const th = ctx.theoryId(f.th), rel = related(f);
    let h = '<div data-page="card" data-id="' + f.id + '">' + (W ? '<div class="fm-two"><div class="fm-lside">' : '') + '<div class="fm-h"><div><p class="fm-eb">' + E(fo.name) + '</p><h2>' + E(f.name) + '</h2>' + (f.en.toLowerCase() === f.name.toLowerCase() ? '' : '<div class="fm-en">' + E(f.en) + '</div>') + '</div>' + dots(f.id) + '</div>';
    h += '<p class="fm-hook">' + E(f.hook) + '</p>';
    h += '<div class="fm-big fm-plate" id="fmFormula">' + T(build(f, { color: true }), 1) + '</div><div class="fm-leg">' + legendRows(f, 'button', 'data-a') + '</div>';
    h += '<p class="fm-memline"><b>암기</b>' + E(f.mem) + '</p>';
    if (W) h += '</div><div>';
    h += '<nav class="fm-jump">' + Object.keys(SHEETS).map((k) => '<button type="button" data-a="jump" data-k="' + k + '">' + SHEETS[k] + '</button>').join('') + '</nav>';
    h += Object.keys(SHEETS).map((k) => '<section class="fm-sec" id="fm-s-' + k + '"><h3>' + TITLES[k] + '</h3>' + sheetBody(f, k) + '</section>').join('');
    h += '<div class="fm-lb">연결</div><div class="fm-chips">'
      + (th ? '<button class="fm-chip k" data-a="theory" data-id="' + th + '">이론 · ' + E(f.th) + '</button>' : '')
      + (ctx.hasInterview(f.th) ? '<button class="fm-chip k" data-a="mini" data-t="' + A(f.th) + '">면접 연습</button>' : '')
      + f.terms.map((t) => '<button class="fm-chip" data-a="term" data-t="' + A(t) + '">' + E(t) + '</button>').join('')
      + rel.map((r) => '<button class="fm-chip" data-a="card" data-id="' + r.id + '">수식 · ' + E(r.name) + lk(r.id) + '</button>').join('') + '</div>';
    if (W) h += '</div></div>';
    h += '<div class="fm-nav">' + (i > 0 ? '<button data-a="card" data-id="' + fs[i - 1].id + '">← ' + E(fs[i - 1].name) + '</button>' : '<span></span>') + (i < fs.length - 1 ? '<button data-a="card" data-id="' + fs[i + 1].id + '">' + E(fs[i + 1].name) + ' →</button>' : '') + '</div></div>';
    h += '<div class="fm-dock"><button class="fm-btn full" data-a="one" data-id="' + f.id + '">이 수식 연습</button></div>';
    root.innerHTML = h;
    // 바로가기 줄은 사이트 머리글 바로 아래에 붙는다
    const head = document.querySelector('header.sticky'); root.style.setProperty('--fm-top', (head ? head.offsetHeight : 0) + 'px');
    simInit(root);
  }

  function locked(f) {
    root.innerHTML = '<div class="fm-h"><div><p class="fm-eb">' + E(folder(f.f).name) + '</p><h2>' + E(f.name) + '</h2></div></div>'
      + buyBox('이용권으로 열리는 수식', '색으로 나눈 식, 값 넣어 보기, 유도 과정, 헷갈리기 쉬운 점, 면접 질문') + '<div class="fm-lb">무료 맛보기</div>' + freeChips();
  }

  // ---------- 이론 글 위에 뜨는 수식 창 ----------
  // o: { ids: 보여 줄 수식들, i: 처음 고른 것, note: 글에 적힌 식 풀이(HTML), title: 풀이만 있을 때의 제목, sub: 글 제목, close, practice(id) }
  let X = null;
  // 이용권이 없으면 창은 올라오되 잠긴 수식과 그 풀이는 가려 두고, 맛보기 수식으로 가는 단추를 함께 둔다
  function overLock(f) {
    const free = open().filter((r) => !f || r.id !== f.id);
    return '<div class="fx-lock">' + buyBox(f ? '이용권으로 열리는 수식' : '이용권으로 열리는 풀이', f ? '색으로 나눈 식, 값 넣어 보기, 유도 과정, 헷갈리기 쉬운 점, 면접 질문' : '본문 식의 뜻과 기호 설명').replace('data-a=', 'data-x=') + '</div>'
      + (free.length ? '<div class="fm-sec4">무료 맛보기</div><div class="fm-chips">' + free.map((r) => '<button class="fm-chip" data-x="rel" data-id="' + r.id + '">' + E(r.name) + '</button>').join('') + '</div>' : '');
  }
  function overDraw() {
    const ov = document.getElementById('fxOv'); if (!ov || !X) return;
    const f = byId(X.ids[X.i]), pb = ov.querySelector('.fm-pb'), hd = ov.querySelector('.fx-hd>div');
    const note = X.note ? '<div class="fx-note">' + X.note + '</div>' : '';
    if (!f) { hd.innerHTML = '<h3>' + A(X.title) + '<span>' + A(X.sub) + '</span></h3>'; pb.innerHTML = X.noteShut ? overLock() : note; return X.math(pb); }
    const tabs = Object.assign(note && !X.noteShut ? { note: '본문 설명' } : {}, SHEETS); if (!tabs[X.tab]) X.tab = Object.keys(tabs)[0];
    const rel = related(f).filter((r) => X.ids.indexOf(r.id) < 0);
    const name = '<h3>' + E(f.name) + (window.LANG === 'en' || f.en.toLowerCase() === f.name.toLowerCase() ? '' : '<span>' + E(f.en) + '</span>') + '</h3>', many = X.ids.length > 1;
    hd.innerHTML = many ? '<div class="fx-sw" role="tablist">' + X.ids.map((id, i) => '<button class="fm-chip" role="tab" data-x="pick" data-i="' + i + '" aria-selected="' + (i === X.i) + '">' + E(byId(id).name) + (shut(id) ? ' ' + ctx.lock : '') + '</button>').join('') + '</div>' : name;
    if (shut(f.id)) { pb.innerHTML = (many ? name : '') + overLock(f); return; }
    pb.innerHTML = (many ? name : '') + '<p class="fm-hook">' + E(f.hook) + '</p>'
      + '<div class="fm-big fm-plate">' + T(build(f), 1) + '</div><div class="fm-leg">'
      + legendRows(f, 'button', 'data-x') + '</div>'
      + '<div class="fx-tabs" role="tablist">' + Object.keys(tabs).map((k) => '<button role="tab" data-x="tab" data-k="' + k + '" aria-selected="' + (k === X.tab) + '">' + tabs[k] + '</button>').join('') + '</div>'
      + '<div class="fx-tab">' + (X.tab === 'note' ? note : sheetBody(f, X.tab)) + '</div>'
      + '<div class="fx-end">' + (rel.length ? '<div><div class="fm-sec4">관련 수식</div><div class="fm-chips">' + rel.map((r) => '<button class="fm-chip" data-x="rel" data-id="' + r.id + '">' + E(r.name) + lk(r.id) + '</button>').join('') + '</div></div>' : '')
      + '<button class="fm-btn line" data-x="practice">이 수식 연습</button></div>';
    paint(pb); X.math(pb); simInit(pb);
    const on = hd.querySelector('.fx-sw [aria-selected=true]'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 20;
  }
  function overClick(e) {
    const ov = e.currentTarget; if (e.target === ov) return X && X.close();
    const pre = e.target.closest('[data-pre]'); if (pre) return simPreset(pre);
    const b = e.target.closest('[data-x]'); if (!b || !X) return;
    const a = b.dataset.x, pb = ov.querySelector('.fm-pb');
    if (a === 'close') X.close();
    else if (a === 'buy') X.buy();
    else if (a === 'practice') X.practice(X.ids[X.i]);
    else if (a === 'pick' || a === 'rel') {   // 관련 수식도 창을 닫지 않고 그 자리에서 바꿔 보여 준다
      if (a === 'rel') { X.ids = X.ids.concat(b.dataset.id); X.i = X.ids.length - 1; X.tab = 'calc'; } else X.i = +b.dataset.i;
      overDraw(); pb.scrollTop = 0;
    } else if (a === 'tab') {
      const box = pb.querySelector('.fx-tab'), bar = b.parentNode; X.tab = b.dataset.k;
      bar.querySelectorAll('button').forEach((x) => x.setAttribute('aria-selected', x === b));
      box.style.minHeight = box.offsetHeight + 'px';   // 짧은 내용으로 바꿔도 창이 줄었다 늘었다 하지 않게
      box.innerHTML = X.tab === 'note' ? '<div class="fx-note">' + X.note + '</div>' : sheetBody(byId(X.ids[X.i]), X.tab); paint(box); X.math(box); simInit(box);
      bar.scrollTo({ left: b.offsetLeft - bar.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
      const low = box.getBoundingClientRect().bottom - pb.getBoundingClientRect().bottom;
      if (low > 0) pb.scrollBy({ top: Math.min(low + 16, bar.getBoundingClientRect().top - pb.getBoundingClientRect().top), behavior: 'smooth' });
    } else if (a === 'piece') {
      const big = pb.querySelector('.fm-big'), on = !b.classList.contains('on');
      pb.querySelectorAll('.fm-lg.on').forEach((x) => x.classList.remove('on'));
      big.classList.toggle('fm-dim', on); big.querySelectorAll('.fm-p').forEach((x) => x.classList.toggle('hl', on && x.classList.contains(b.dataset.k)));
      if (on) b.classList.add('on');
    }
  }
  function over(o) {
    overDrop(true);
    const ids = o.ids.filter((id) => can(id) || (!ctx.pass() && byId(id)));
    // 본문 풀이는 딸린 수식이 모두 맛보기일 때만 이용권 없이 보인다
    X = Object.assign({ i: 0, tab: '' }, o, { ids, noteShut: !ctx.pass() && !(o.ids.length && o.ids.every(can)) });
    X.i = Math.max(0, ids.indexOf(o.ids[o.i || 0]));
    const ov = document.createElement('div'); ov.className = 'fm-ov fm-host'; ov.id = 'fxOv';
    ov.innerHTML = '<div class="fm-pn" role="dialog" aria-modal="true" aria-label="수식"><div class="fx-hd"><i></i><div></div><button class="fm-x" data-x="close" aria-label="닫기">✕</button></div><div class="fm-pb"></div></div>';
    document.body.appendChild(ov); document.body.classList.add('fm-lock');
    ov.addEventListener('click', overClick); ov.addEventListener('input', simInput); ctx.drag(ov, '.fm-pn', () => { if (X) X.close(); });
    overDraw(); ov.querySelector('.fm-x').focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('on')));
  }
  function overDrop(quick) {
    X = null; const ov = document.getElementById('fxOv'); if (!ov) return;
    document.body.classList.remove('fm-lock'); if (quick) return ov.remove();
    ov.removeAttribute('id'); ov.classList.remove('on'); setTimeout(() => ov.remove(), 260);
  }
  // ---------- 화면: 한 장 요약 · 면접 ----------
  function sheetPage() {
    let h = '<div class="fm-h"><div><p class="fm-eb">수식 암기</p><h2>한 장 요약</h2></div></div>';
    data.folders.forEach((fo) => {
      const fs = F().filter((f) => f.f === fo.id); if (!fs.length) return;
      h += '<div class="fm-lb">' + E(fo.name) + '</div><div class="fm-sheet-g">' + fs.map((f) => !can(f.id) ? '<button class="fm-card fm-lkd" data-a="card" data-id="' + f.id + '"><h4>' + E(f.name) + lk(f.id) + '</h4></button>' : '<button class="fm-card" data-a="card" data-id="' + f.id + '"><h4>' + E(f.name) + '</h4><div style="overflow-x:auto">' + T(build(f, { color: true })) + '</div><p>' + E(f.hook) + '</p></button>').join('') + '</div>';
    });
    root.innerHTML = h;
  }
  function iv() {
    let h = '<div class="fm-h"><div><p class="fm-eb">수식 암기</p><h2>면접 질문 모음</h2></div></div>';
    data.folders.forEach((fo) => { const fs = open().filter((f) => f.f === fo.id); if (!fs.length) return; let n = 0; h += '<div class="fm-lb">' + E(fo.name) + '</div><div class="fm-list">';
    fs.forEach((f) => f.iv.forEach((q, k) => {
      const key = f.id + k, on = openIv[key];
      h += '<div class="fm-ivw" style="border-top:' + (n++ ? '1px solid var(--fm-line)' : '0') + '"><button class="fm-it" data-a="ivtog" data-k="' + key + '" style="align-items:flex-start"><span class="fm-t"><span style="margin:0 0 .15rem;font-size:.72rem">' + E(f.name) + '</span><b style="line-height:1.55">' + E(q.q) + '</b></span>' + CHEV + '</button>'
        + (on ? '<div style="padding:0 1rem 1rem"><ul class="fm-pts">' + q.pts.map((x) => '<li>' + E(x) + '</li>').join('') + '</ul>' + (q.follow && q.follow.length ? '<div class="fm-sec4" style="margin-top:.8rem">꼬리질문</div><p class="fm-par" style="font-size:.86rem;color:var(--fm-sub)">' + q.follow.map(E).join('<br>') + '</p>' : '') + '<div class="fm-chips" style="margin-top:.8rem"><button class="fm-chip k" data-a="card" data-id="' + f.id + '">수식 카드</button>' + (ctx.hasInterview(f.th) ? '<button class="fm-chip k" data-a="mini" data-t="' + A(f.th) + '">면접 연습</button>' : '') + '</div></div>' : '') + '</div>';
    })); h += '</div>'; });
    root.innerHTML = h;
  }

  // ---------- 학습 세션 ----------
  function stepsFor(id, only) {
    const f = byId(id), n = f.pieces.length, b = st(id).b;
    const mk = {
      cloze: () => ({ id, type: 'cloze', n: n >= 3 && b >= 2 ? 2 : 1 }),
      trend: () => ({ id, type: 'trend', t: pick(f.trends) }),
      scene: () => ({ id, type: 'scene', s: pick(f.scenes) }),
      say: () => ({ id, type: 'say', q: pick(f.iv) })
    };
    return [mk[only]()];
  }
  // 복습 시기가 된 수식, 아직 안 본 수식, 낮은 칸 순으로 골라 8장을 낸다
  function pickCards() {
    const rank = (f) => (isDue(f.id) ? 0 : isNew(f.id) ? 1 : 2 + (6 - st(f.id).b));
    return shuffle(open()).sort((a, b) => rank(a) - rank(b)).slice(0, 8);
  }
  function startSession(kind, arg) {
    let steps = [];
    if (kind === 'one' && !can(arg)) return;
    if (kind === 'one') {
      const f = byId(arg), b = st(arg).b;
      steps = [{ id: arg, type: 'cloze', n: f.pieces.length >= 3 ? 2 : 1 }, { id: arg, type: 'trend', t: pick(f.trends) }, { id: arg, type: 'scene', s: pick(f.scenes) }, { id: arg, type: 'recall' }, { id: arg, type: 'say', q: pick(f.iv) }];
      if (b === 0) steps.unshift({ id: arg, type: 'look' });
    } else if (kind === 'mode') {
      pickCards().forEach((f) => { steps = steps.concat(stepsFor(f.id, arg)); });
    }
    if (!steps.length) return;
    // 같은 수식의 단계를 모두 맞혀야 기억 단계가 한 칸 오른다
    const left = {}, bad = {}; steps.forEach((s) => { if (s.type !== 'look') left[s.id] = (left[s.id] || 0) + 1; });
    sess = { steps, i: 0, left, bad, res: [], right: 0, wrong: 0, kind, arg };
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
    const s = sess.steps[sess.i], f = byId(s.id), n = sess.steps.length;
    const no = (sess.i < 9 ? '0' : '') + (sess.i + 1);
    let h = '<div class="fp"><div class="fp-card qcard"><div class="qbar-wrap"><div class="qbar" style="width:' + (sess.i / n * 100) + '%"></div></div>';
    h += '<div class="fp-meta"><span class="fp-badge">' + E(s.type === 'look' ? folder(f.f).name : f.name) + '</span><span class="fp-n">' + (sess.i + 1) + ' / ' + n + '</span></div>';
    h += '<p class="eyebrow">' + (s.type === 'look' ? 'KEY FORMULA' : 'QUESTION ' + no) + '</p><div id="fmStep"></div></div>';
    h += '<div class="fm-dock" id="fmDock"></div><p class="fm-hint">숫자 키로 고르기 · Enter로 다음</p></div>';
    root.innerHTML = h; window.scrollTo(0, 0);
    ({ look: stLook, cloze: stCloze, trend: stTrend, scene: stScene, recall: stRecall, say: stSay }[s.type])(s, f, document.getElementById('fmStep'), document.getElementById('fmDock'));
    paint();
    if (ctx.bar) ctx.bar();   // 상단 바 제목을 '수식 연습'으로
  }
  // 답한 즉시 위 진행 막대를 채우고, 풀이가 보이게 화면을 내린다
  function mark(ok) {
    sess.res[sess.i] = ok;
    const bar = root.querySelector('.fp .qbar'); if (bar) bar.style.width = ((sess.i + 1) / sess.steps.length * 100) + '%';
    const fb = root.querySelector('#fmFb'); if (fb) setTimeout(() => { if (fb.isConnected) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60);
  }
  function next(ok) { finishStep(ok); sess.i++; render(); }
  const dockBtn = (dock, label, fn, cls) => { const b = document.createElement('button'); b.className = 'fm-btn full ' + (cls || ''); b.textContent = label; b.onclick = fn; dock.appendChild(b); return b; };
  const legend = (f) => '<div class="fm-leg">' + legendRows(f, 'div') + '</div>';
  const ICON = (ok) => '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="' + (ok ? 'M8 12.5l2.7 2.7L16 9.8' : 'M9 9l6 6M15 9l-6 6') + '"/></svg>';
  const plate = (f, o) => '<div class="fm-big">' + T(build(f, o || { color: true }), 1) + '</div>';
  const note = (head, body) => '<div class="ex"><div class="ex-a"><div class="ex-h">' + head + '</div>' + body + '</div></div>';
  const verdict = (ok, title, body) => '<div class="fp-exp"><p class="fp-st' + (ok ? '' : ' no') + '">' + ICON(ok) + '<span>' + title + '</span></p>' + body + '</div>';
  const opt = (i, inner, cls) => '<button type="button" class="opt fm-opt ' + (cls || '') + '" data-i="' + i + '"><span class="opt-num">' + (i + 1) + '</span><span class="fp-ot">' + inner + '</span></button>';
  // 보기를 누르면 정답·오답을 칠하고 풀이를 연다
  function choose(el, dock, answer, explain) {
    let done = false;
    el.querySelectorAll('.fm-opt').forEach((b) => { b.onclick = () => {
      if (done) return; done = true; const ok = +b.dataset.i === answer;
      el.querySelectorAll('.fm-opt').forEach((x) => { x.disabled = true; if (+x.dataset.i === answer) x.classList.add('opt-correct'); else if (x === b) x.classList.add('opt-wrong'); });
      el.querySelector('#fmFb').innerHTML = explain(ok); paint(el); mark(ok);
      dockBtn(dock, '다음', () => next(ok));
    }; });
  }

  function stLook(s, f, el, dock) {
    el.innerHTML = '<div class="fp-l"><h2 class="fp-q">' + E(f.name) + '</h2><p class="fp-sub">' + E(f.hook) + '</p>' + plate(f) + '</div><div class="fp-r">' + legend(f) + '</div><div class="fp-after"><p class="fm-memline"><b>암기</b>' + E(f.mem) + '</p></div>';
    dockBtn(dock, '다음', () => next(true));
  }
  function stCloze(s, f, el, dock) {
    const ks = shuffle(f.pieces.map((p) => p.k)).slice(0, s.n), filled = [], wrongHit = {};
    let cur = 0, anyWrong = false, hint = false, opts = null;
    const draw = (shake) => {
      const k = ks[cur], pc = f.pieces.find((p) => p.k === k), done = cur >= ks.length;
      let h = '<div class="fp-l"><h2 class="fp-q">' + (done ? '완성된 식' : '빈칸에 들어갈 조각은?') + (ks.length > 1 && !done ? ' <span class="fp-n">' + (cur + 1) + ' / ' + ks.length + '</span>' : '') + '</h2>';
      h += '<div class="fp-stage' + (shake ? ' shake' : '') + (done ? ' done' : '') + '">' + plate(f, { gaps: ks, filled, active: done ? '' : k, color: true }) + '</div></div>';
      if (!done) {
        // 보기 순서는 같은 빈칸을 다시 그려도 바뀌지 않는다
        if (!opts) opts = shuffle([{ t: pc.tex, ok: 1 }].concat(pc.decoys.map((d) => ({ t: d, ok: 0 }))));
        h += '<div class="fp-r">' + (pc.tag ? '<p class="fp-tip">' + (hint ? '<span class="fm-chip k">' + E(pc.tag) + '</span>' : '<button type="button" class="fm-chip" data-hint>힌트</button>') + '</p>' : '');
        h += '<div class="fp-opts">' + opts.map((o, i) => opt(i, T(o.t), wrongHit[o.t] ? 'opt-wrong' : '')).join('') + '</div></div>';
        el.innerHTML = h; paint(el);
        const tip = el.querySelector('[data-hint]'); if (tip) tip.onclick = () => { hint = true; draw(); };
        el.querySelectorAll('.fm-opt').forEach((b) => { const o = opts[+b.dataset.i]; b.disabled = !!wrongHit[o.t]; b.onclick = () => { if (o.ok) { filled.push(k); cur++; opts = null; hint = false; draw(); } else { anyWrong = true; wrongHit[o.t] = 1; draw(true); } }; });
      } else {
        h += '<div id="fmFb" class="fp-r">' + verdict(!anyWrong, anyWrong ? '오답 있음' : '정답', note('빈칸 풀이', ks.map((q) => { const p = f.pieces.find((x) => x.k === q); return '<div class="fp-piece"><span class="fm-lt">' + T(p.tex) + '</span><span>' + E(p.role) + '</span></div>'; }).join(''))) + '</div>';
        el.innerHTML = h; paint(el); mark(!anyWrong);
        dock.innerHTML = ''; dockBtn(dock, '다음', () => next(!anyWrong));
      }
    };
    draw();
  }
  function stTrend(s, f, el, dock) {
    const t = s.t, ch = t.ch || UD, arrow = { '증가': '↑', '감소': '↓', '변화 없음': '–', 'Increases': '↑', 'Decreases': '↓', 'No change': '–' };
    el.innerHTML = '<div class="fp-l"><h2 class="fp-q">' + E(t.q) + '</h2>' + plate(f) + '</div><div class="fp-r"><div class="fp-opts">' + ch.map((c, i) => opt(i, (arrow[c] ? '<u>' + arrow[c] + '</u>' : '') + '<span>' + E(c) + '</span>')).join('') + '</div></div><div id="fmFb"></div>';
    choose(el, dock, t.a, (ok) => verdict(ok, ok ? '정답' : '오답 (정답: ' + (t.a + 1) + '번)', note('정답 해설', '<p>' + E(t.why) + '</p>')));
  }
  function stScene(s, f, el, dock) {
    const others = shuffle(F().filter((x) => x.id !== f.id && can(x.id))).sort((a, b) => (b.f === f.f) - (a.f === f.f)).slice(0, 3);
    const opts = shuffle([f].concat(others)), a = opts.findIndex((o) => o.id === f.id);
    el.innerHTML = '<div class="fp-l"><h2 class="fp-q">' + E(s.s) + '</h2><p class="fp-sub">이 상황에서 꺼낼 식</p></div><div class="fp-r"><div class="fp-opts">' + opts.map((o, i) => opt(i, '<b>' + E(o.name) + '</b>' + T(build(o, { plain: true })))).join('') + '</div></div><div id="fmFb"></div>';
    // 보기에 식 이름이 있으므로 위 배지의 이름은 답하기 전까지 가린다
    const badge = root.querySelector('.fp-badge'), name = badge.textContent; badge.textContent = folder(f.f).name;
    choose(el, dock, a, (ok) => { badge.textContent = name; return verdict(ok, ok ? '정답' : '오답 (정답: ' + (a + 1) + '번)', note('정답 해설', '<p>' + E(f.hook) + '</p><p>' + E(f.when) + '</p>') + plate(f)); });
  }
  function stRecall(s, f, el, dock) {
    el.innerHTML = '<div class="fp-l"><h2 class="fp-q">식과 각 조각의 의미 떠올리기</h2><p class="fp-sub">' + E(f.hook) + '</p><div class="fp-cover">?</div></div><div class="fp-r"><div class="fm-vars">' + f.vars.map((v) => '<div class="fm-var">' + T(v[0]) + '<span>' + E(v[1]) + '</span></div>').join('') + '</div></div>';
    dockBtn(dock, '정답 보기', () => {
      el.querySelector('.fp-cover').outerHTML = plate(f); el.querySelector('.fp-r').innerHTML = legend(f);
      paint(el); dock.innerHTML = '';
      dockBtn(dock, '틀림', () => { mark(false); next(false); }, 'no'); dockBtn(dock, '맞음', () => { mark(true); next(true); });
    });
  }
  function stSay(s, f, el, dock) {
    const q = s.q;
    el.classList.add('fp-solo');
    el.innerHTML = '<div class="fp-l"><h2 class="fp-q">' + E(q.q) + '</h2><div class="fp-timer" role="timer"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><circle class="run" cx="40" cy="40" r="36" pathLength="100"/></svg><b>30</b></div><p class="fp-ask">30초 안에 소리 내어 답한 뒤 뼈대와 비교</p></div><div id="fmFb" class="fp-r"></div>';
    const num = el.querySelector('.fp-timer b'), end = Date.now() + 30000;
    const tick = setInterval(() => { if (!num.isConnected) return clearInterval(tick); const left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); num.textContent = left; if (!left) clearInterval(tick); }, 250);
    dockBtn(dock, '뼈대 보기', () => {
      clearInterval(tick); el.querySelector('.fp-timer').remove(); el.querySelector('.fp-ask').remove();
      el.querySelector('#fmFb').innerHTML = '<div class="fp-exp"><div class="fm-sec4">설명 순서</div><ol class="fm-st">' + f.say.map((x) => '<li><span><b>' + E(x[0]) + '</b> · ' + E(x[1]) + '</span></li>').join('') + '</ol><div class="fm-sec4">답변 핵심</div><ul class="fm-pts">' + q.pts.map((x) => '<li>' + E(x) + '</li>').join('') + '</ul>' + (q.follow && q.follow.length ? '<div class="fm-sec4">꼬리질문</div><p class="fm-par">' + q.follow.map(E).join('<br>') + '</p>' : '') + '</div>';
      el.insertAdjacentHTML('beforeend', '<div class="fp-after">' + plate(f) + '</div>'); el.classList.remove('fp-solo');
      paint(el); dock.innerHTML = ''; dockBtn(dock, '부족', () => { mark(false); next(false); }, 'no'); dockBtn(dock, '충분', () => { mark(true); next(true); });
    });
  }
  // 결과: 문제 풀이 결과처럼 문항 하나를 웨이퍼의 칩 하나로 보여 준다
  function endView() {
    const tot = sess.right + sess.wrong, c = counts(), pct = tot ? Math.round(sess.right / tot * 100) : 100;
    const weak = Object.keys(sess.bad).map(byId).filter(Boolean), again = { kind: sess.kind, arg: sess.arg }, first = !sess.shown; sess.shown = true;
    const rows = sess.steps.map((x, k) => ({ x, ok: sess.res[k] })).filter((r) => r.x.type !== 'look').map((r) => ({ ok: r.ok === true, picked: r.ok === undefined ? -1 : 0 }));
    let h = '<div class="fp fp-end"><div class="fp-card qcard"><p class="eyebrow">RESULT</p><h2>수식 연습 결과</h2>' + (rows.length && ctx.wafer ? ctx.wafer(rows) : '');
    h += '<div class="fp-res"><p class="fp-pct"><b>' + pct + '</b><i>%</i></p><p class="fp-say">' + (!weak.length ? '모든 문제 정답' : pct >= 70 ? '틀린 식만 다시 보기 권장' : '수식 카드를 다시 읽고 재도전 권장') + '</p>';
    h += '<div class="fp-kv"><div><span>정답</span><b>' + sess.right + '/' + tot + '</b></div><div><span>외운 수식</span><b>' + c.mast + '</b></div><div><span>연속 학습일</span><b>' + streak() + '</b></div></div>';
    h += '<div class="fp-act">' + (again.kind === 'one' ? '<button class="fm-btn" data-a="one" data-id="' + again.arg + '">다시 풀기</button>' : '<button class="fm-btn" data-a="mode" data-m="' + again.arg + '">한 번 더</button>') + '<button class="fm-btn line" data-a="home">홈으로</button></div></div></div>';
    if (weak.length) h += '<div class="fm-lb">다시 볼 수식</div><div class="fm-list">' + weak.map((f) => '<button class="fm-it" data-a="card" data-id="' + f.id + '"><span class="fm-t"><b>' + E(f.name) + '</b><span class="fm-pv">' + T(build(f, { color: true })) + '</span></span>' + CHEV + '</button>').join('') + '</div>';
    root.innerHTML = h + '</div>';
    if (ctx.bar) ctx.bar();
    if (first && tot && pct >= 80 && ctx.cheer) setTimeout(ctx.cheer, 500);
  }

  // ---------- 진행 ----------
  const waitBox = (msg, more) => '<div class="fm-card" style="text-align:center;color:var(--fm-sub)">' + msg + (more || '') + '</div>';
  function render() {
    if (need()) {
      root.dataset.pass = 'true'; root.innerHTML = waitBox('불러오는 중');
      fetchFull().then(() => { if (root.isConnected) render(); }).catch(() => {
        if (!need()) return render();
        root.innerHTML = waitBox('수식을 불러오지 못했습니다. 연결을 확인한 뒤 다시 열어 주세요.', '<p style="margin:.8rem 0 0"><button class="fm-btn line" data-a="retry">다시 시도</button></p>');
      });
      return;
    }
    const p = pos();
    if (p.p === 'study' && sess && sess.steps.some((s) => !can(s.id))) sess = null;
    if (p.p === 'study' && !sess) { ctx.set({ p: 'home' }); return render(); }
    root.dataset.pass = String(!!ctx.pass());
    // 같은 카드를 보고 있으면 다시 그리지 않는다(스크롤과 넣어 둔 값 유지)
    if (p.p === 'card' && root.querySelector('[data-page="card"][data-id="' + p.id + '"]')) return;
    root.dataset.pg = p.p;
    ({ home, list: () => list(p), card: () => card(p), sheet: sheetPage, iv, study }[p.p] || home)();
    paint();
  }
  function onClick(e) {
    const pre = e.target.closest('[data-pre]'); if (pre && root.contains(pre)) return simPreset(pre);
    const b = e.target.closest('[data-a]'); if (!b || !root.contains(b)) return;
    const a = b.dataset.a;
    if (a === 'mode') startSession('mode', b.dataset.m);
    else if (a === 'one') startSession('one', b.dataset.id);
    else if (a === 'folder') go({ p: 'list', f: b.dataset.f });
    else if (a === 'card') go({ p: 'card', id: b.dataset.id });
    else if (a === 'sheet') go({ p: 'sheet' });
    else if (a === 'buy') ctx.buy();
    else if (a === 'retry') render();
    else if (a === 'iv') go({ p: 'iv' });
    else if (a === 'home') { sess = null; go({ p: 'home' }); }
    else if (a === 'jump') document.getElementById('fm-s-' + b.dataset.k).scrollIntoView({ behavior: 'smooth', block: 'start' });
    else if (a === 'theory') ctx.openTheory(b.dataset.id);
    else if (a === 'mini') ctx.mini(b.dataset.t);
    else if (a === 'term') ctx.openTerm(b.dataset.t);
    else if (a === 'ivtog') { openIv[b.dataset.k] = !openIv[b.dataset.k]; iv(); paint(); }
    else if (a === 'piece') {
      const k = b.dataset.k, box = document.getElementById('fmFormula'), on = !b.classList.contains('on');
      root.querySelectorAll('.fm-lg.on').forEach((x) => x.classList.remove('on'));
      box.classList.toggle('fm-dim', on); box.querySelectorAll('.fm-p').forEach((x) => x.classList.toggle('hl', on && x.classList.contains(k)));
      if (on) b.classList.add('on');
    }
  }
  // PC 문제 풀이: 숫자 키로 보기를 고르고 Enter 로 넘어간다
  function onKey(e) {
    if (!root || !root.offsetParent || e.ctrlKey || e.metaKey || e.altKey) return;
    if (pos().p !== 'study' || !sess || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) return;
    if (/^[1-9]$/.test(e.key)) { const b = root.querySelectorAll('.fm-opt')[+e.key - 1]; if (b && !b.disabled) b.click(); }
    else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button'))) { const b = root.querySelector('.fm-dock button:last-child'); if (b) { e.preventDefault(); b.click(); } }
  }
  function init() {
    injectCss(); S = S || load();
    if (!root.__fm) { root.__fm = 1; root.addEventListener('click', onClick); root.addEventListener('input', simInput); document.addEventListener('keydown', onKey);
      wideQ.addEventListener('change', () => { if (data && root.offsetParent && pos().p !== 'study') { root.innerHTML = ''; render(); } }); }   // 창 크기를 바꾸면 배치도 바꾼다
  }
  // 영어 화면: 데이터의 한국어 문장을 data/en/formulas.json(한국어 → 영어)으로 바꾼다. 이론 제목·용어는 다른 데이터와 이어 주는 열쇠라 그대로 둔다
  function english(x, m, key) {
    if (Array.isArray(x)) return key === 'terms' ? x : x.map((v) => english(v, m));
    if (x && typeof x === 'object') { const o = {}; for (const k in x) o[k] = k === 'th' ? x[k] : english(x[k], m, k); return o; }
    return typeof x === 'string' && m[x] != null ? m[x] : x;
  }
  function fetchData() {
    if (data) return Promise.resolve();
    if (loading) return loading;
    loading = fetch(ctx.base + 'data/formulas.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then((j) => (window.LANG !== 'en' ? j : fetch(ctx.base + 'data/en/formulas.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((m) => english(j, m))))
      .then((j) => { data = j; }).catch((e) => { loading = null; throw e; });
    return loading;
  }
  function fetchFull() {
    if (full) return Promise.resolve();
    if (!fullLoading) fullLoading = ctx.premium().then((j) => { full = j; }).catch((e) => { fullLoading = null; throw e; });
    return fullLoading;
  }
  window.FM = {
    show(r, c) {
      root = r; ctx = c; init();
      if (!data) root.innerHTML = '<div class="fm-card" style="text-align:center;color:var(--fm-sub)">불러오는 중</div>';
      fetchData().then(() => { if (root.isConnected) render(); }).catch(() => { root.innerHTML = '<div class="fm-card" style="text-align:center;color:var(--fm-sub)">수식을 불러오지 못했습니다. 연결을 확인한 뒤 다시 열어 주세요.</div>'; });
    },
    // 이론 글 위에 수식 창을 띄운다. 풀이만 있는 식은 수식 자료를 받지 않아도 열린다
    over(o, c) {
      ctx = ctx || c; injectCss(); S = S || load();
      return (o.ids.length || !ctx.pass() ? fetchData().then(() => (need() ? fetchFull() : null)) : Promise.resolve()).catch((e) => { if (!o.note) throw e; }).then(() => { if (o.live()) over(o); });
    },
    overDrop,
    render() { if (data && root) render(); },
    stats() { return data && S ? counts() : null; }
  };
})();
