/* 수식 암기창: 수식 → 의미 → 적용 → 설명 → 면접을 카드 한 장에 묶어 외우는 화면
   - 화면(#view-formula)을 처음 열 때만 site.js 가 불러온다. 데이터는 data/formulas.json.
     공개 파일에는 맛보기(free) 수식만 내용이 있고 나머지는 이름·식 표기뿐이다. 전체는 이용권이 있을 때 서버(ctx.premium)에서 받는다.
     원본과 공개 파일 만드는 스크립트는 비공개 레포 semicbt-api(premium-fm, scripts/build-premium-fm.mjs)에 있다.
   - 수식은 KaTeX 로 그리고, 조각마다 \htmlClass 로 색을 입힌다. 같은 조각을 빈칸으로 가려 연습한다.
   - 카드의 세부 내용은 단어장처럼 아래에서 올라오는 창으로 연다. 열린 창은 learnState.fm.sheet 에 담겨 뒤로가기로 닫힌다.
   - 이론 글에서는 화면을 옮기지 않고 FM.over() 로 같은 카드를 글 위에 띄운다(#fxOv). 여닫는 일과 방문 기록은 site.js 의 fx* 가 맡는다.
   - 학습 기록은 localStorage 'semiCbtFormula': { c: { 수식id: {b 칸, d 다음 복습일, l 마지막, m 외움, x: {유형: [맞힘, 전체]}} }, days: { 날짜: 푼 수 } } */
(function () {
  'use strict';
  const KEY = 'semiCbtFormula', DAYS = [1, 3, 7, 14, 30];
  const TYPE_NAME = { cloze: '빈칸 채우기', trend: '방향 감각', scene: '상황 → 수식', recall: '떠올리기', say: '말하기', look: '새 수식' };
  const UD = ['증가', '감소', '변화 없음'];
  const SHEETS = { vars: '변수', trend: '변수 변화', scope: '적용 범위', say: '설명 순서', iv: '면접 질문', mem: '암기 포인트' };
  let ctx = null, root = null, data = null, loading = null, full = null, fullLoading = null, S = null, sess = null, openIv = {}, cardTab = 'vars';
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
    const box = el.closest('.fm-big'); if (!box) return;
    el.style.fontSize = '';
    const cs = getComputedStyle(box), room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), k = el.querySelector('.katex'); if (!k || room <= 0) return;
    const w = Math.max(k.getBoundingClientRect().width, k.scrollWidth); if (w > room) el.style.fontSize = Math.max(.6, room / w * .97).toFixed(3) + 'em';
  }
  function paint(scope) {
    mathReady(() => {
      (scope || root).querySelectorAll('[data-tex]').forEach((el) => {
        if (el.dataset.done === el.dataset.tex) return;
        tex(el, el.dataset.tex, el.dataset.disp === '1'); el.dataset.done = el.dataset.tex; fit(el);
      });
      // 수식 글꼴이 늦게 오면 너비가 달라지므로 그때 다시 맞춘다
      if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => (scope || root).querySelectorAll('.fm-big [data-tex]').forEach(fit));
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
#fmRoot,.fm-host{--fm-ink:#14181f;--fm-sub:#525c6b;--fm-mute:#7b8594;--fm-line:#e6e8ec;--fm-card:#fff;--fm-soft:#f5f6f8;--fm-acc:#4f46e5;--fm-accbg:#eef1fd;--fm-onacc:#fff;--fm-ok:#2f7a55;--fm-okbg:#eef6f1;--fm-no:#b4443f;--fm-nobg:#fbefee;--fm-c1:#3b6ea5;--fm-c2:#b0651f;--fm-c3:#4d7c5a;--fm-c4:#7a5a8c;color:var(--fm-ink);word-break:keep-all}
#fmRoot{max-width:560px;margin:0 auto;width:100%;padding-bottom:6rem}
html.dark #fmRoot,html.dark .fm-host{--fm-ink:#e8eaee;--fm-sub:#a3acb9;--fm-mute:#8390a2;--fm-line:#262d38;--fm-card:#151b24;--fm-soft:#1a212c;--fm-acc:#67e8f9;--fm-accbg:#16293a;--fm-onacc:#10151d;--fm-ok:#6cc29a;--fm-okbg:#14261e;--fm-no:#e58b86;--fm-nobg:#2a1a1b;--fm-c1:#7fa8d6;--fm-c2:#d9a066;--fm-c3:#86b896;--fm-c4:#b99ac9}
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
.fm-chips{display:flex;flex-wrap:wrap;gap:.4rem}
.fm-chip{border:1px solid var(--fm-line);background:var(--fm-card);color:var(--fm-ink);border-radius:999px;padding:.38rem .8rem;font-size:.8rem}
.fm-chip.k{background:var(--fm-accbg);border-color:transparent;color:var(--fm-acc);font-weight:600}
.fm-nav{display:flex;justify-content:space-between;gap:.5rem;margin-top:1.3rem}
.fm-nav button{border:0;background:none;color:var(--fm-sub);font-size:.82rem;padding:.4rem 0;max-width:48%;text-align:left}
.fm-nav button:last-child{text-align:right}
.fm-btn{border:0;border-radius:.9rem;padding:.85rem 1rem;font-weight:700;font-size:.95rem;background:var(--fm-acc);color:var(--fm-onacc)}
.fm-btn.line{background:var(--fm-card);border:1px solid var(--fm-line);color:var(--fm-ink)}
.fm-btn.full{flex:1}.fm-btn:disabled{opacity:.4}
/* 어두운 화면: 넓은 버튼이 눈부시지 않게 가라앉은 색 */
html.dark :is(#fmRoot,.fm-host) .fm-btn:not(.line){background:#173444;color:#b5ecf7;box-shadow:inset 0 0 0 1px #2b5366}
.fm-dock{position:fixed;left:0;right:0;bottom:0;z-index:30;padding:.7rem .9rem calc(.7rem + env(safe-area-inset-bottom));background:linear-gradient(to top,var(--fm-card) 65%,transparent);display:flex;gap:.5rem;justify-content:center}
.fm-dock>*{max-width:520px}
body:not([data-view="view-formula"]) .fm-dock{display:none}
.fm-card{background:var(--fm-card);border:1px solid var(--fm-line);border-radius:1.1rem;padding:1.1rem}
.fm-prog{display:flex;align-items:center;gap:.7rem;margin-bottom:.9rem;font-size:.78rem;color:var(--fm-mute)}.fm-prog div{flex:1;height:3px;background:var(--fm-line);border-radius:9px;overflow:hidden}.fm-prog i{display:block;height:100%;background:var(--fm-acc);transition:width .25s}
.fm-tag{display:block;font-size:.74rem;font-weight:700;color:var(--fm-mute);margin-bottom:.55rem}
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
.fm-end{text-align:center;padding:1.7rem 1rem 1.5rem;border-radius:1.3rem}.fm-end strong{display:block;font-size:2.6rem;font-weight:800;letter-spacing:-.04em;line-height:1.1}.fm-end strong small{font-size:1.2rem;font-weight:600;opacity:.6}.fm-end h3{font-size:.95rem;margin:.25rem 0 0;font-weight:600}.fm-end p{margin:.9rem 0 0;font-size:.8rem;color:var(--fm-sub)}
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
.fm-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:1.6rem;align-items:start}.fm-two>.fm-lside{position:sticky;top:5.5rem}
.fm-hook{font-size:1rem}.fm-big{font-size:1.5rem;padding:1.8rem .8rem}.fm-lg .fm-ld{font-size:.93rem}.fm-lg:hover{background:var(--fm-soft)}
.fm-tabs{display:flex;flex-wrap:wrap;gap:.1rem;margin-bottom:.8rem}.fm-tabs button{border:0;border-radius:999px;padding:.5rem .72rem;font-size:.9rem;font-weight:600;background:none;color:var(--fm-sub)}.fm-tabs button:hover{background:var(--fm-soft)}.fm-tabs button[aria-selected=true]{background:var(--fm-accbg);color:var(--fm-acc)}
.fm-tabb{padding:1.35rem 1.45rem;min-height:19rem}.fm-tabb .fm-var,.fm-tabb .fm-par,.fm-tabb .fm-st li,.fm-tabb .fm-pts,.fm-tabb .fm-tr .fm-a,.fm-tabb .fm-qa>b,.fm-tabb .fm-tr summary,.fm-mem{font-size:.98rem!important}.fm-tabb .fm-note,.fm-sec4{font-size:.88rem}
.fm-card .fm-q{font-size:1.15rem}.fm-opt{font-size:1rem;min-height:3.3rem}.fm-opt:not(:disabled):hover{border-color:var(--fm-acc)}.fm-fb{font-size:.95rem}.fm-prog,.fm-tag{font-size:.86rem}
.fm-dock{position:static;background:none;padding:1rem 0 0}.fm-dock>*{max-width:none}.fm-nav button{font-size:.92rem}
.fm-hint{display:block;margin:.8rem 0 0;text-align:center;font-size:.84rem;color:var(--fm-mute)}
}
@media (prefers-reduced-motion:reduce){.fm-pn,.fm-ov{transition:none}}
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

  // ---------- 화면: 카드 ----------
  function card(p) {
    const f = byId(p.id); if (!f) return home();
    if (!can(f.id)) return locked(f);
    const fo = folder(f.f), fs = F().filter((x) => x.f === f.f), i = fs.findIndex((x) => x.id === f.id);
    const rows = [['vars', T(f.vars.map((v) => v[0]).join(',\\ '))], ['trend', E(f.trends[0].q)], ['scope', E(f.when)], ['say', f.say.map((x) => E(x[0])).join(' › ')], ['iv', E(f.iv[0].q)], ['mem', E(f.mem)]];
    let h = '<div data-page="card" data-id="' + f.id + '">' + (wide() ? '<div class="fm-two"><div class="fm-lside">' : '') + '<div class="fm-h"><div><p class="fm-eb">' + E(fo.name) + '</p><h2>' + E(f.name) + '</h2>' + (f.en.toLowerCase() === f.name.toLowerCase() ? '' : '<div class="fm-en">' + E(f.en) + '</div>') + '</div>' + dots(f.id) + '</div>';
    h += '<p class="fm-hook">' + E(f.hook) + '</p>';
    h += '<div class="fm-big fm-plate" id="fmFormula">' + T(build(f, { color: true }), 1) + '</div><div class="fm-leg">'
      + f.pieces.map((pc) => '<button class="fm-lg sw' + pc.k.slice(1) + '" data-a="piece" data-k="' + pc.k + '"><span class="fm-lt">' + T(pc.tex) + '</span><span class="fm-ld">' + E(pc.role) + '</span></button>').join('') + '</div>';
    const W = wide(), prac = '<div class="fm-dock"><button class="fm-btn full" data-a="one" data-id="' + f.id + '">이 수식 연습</button></div>';
    if (W) {   // PC: 왼쪽에 수식을 두고 오른쪽에서 탭으로 내용을 바꿔 본다
      if (!SHEETS[cardTab]) cardTab = 'vars';
      h += prac;
    } else h += '<div class="fm-lb">상세</div><div class="fm-list">' + rows.map((r) => '<button class="fm-it" data-a="sheet-open" data-k="' + r[0] + '"><span class="fm-t"><b>' + SHEETS[r[0]] + '</b><span class="fm-pv">' + r[1] + '</span></span>' + CHEV + '</button>').join('') + '</div>';
    const th = ctx.theoryId(f.th), rel = related(f);
    h += '<div class="fm-lb">연결</div><div class="fm-chips">'
      + (th ? '<button class="fm-chip k" data-a="theory" data-id="' + th + '">이론 · ' + E(f.th) + '</button>' : '')
      + (ctx.hasInterview(f.th) ? '<button class="fm-chip k" data-a="mini" data-t="' + A(f.th) + '">면접 연습</button>' : '')
      + f.terms.map((t) => '<button class="fm-chip" data-a="term" data-t="' + A(t) + '">' + E(t) + '</button>').join('')
      + rel.map((r) => '<button class="fm-chip" data-a="card" data-id="' + r.id + '">수식 · ' + E(r.name) + lk(r.id) + '</button>').join('') + '</div>';
    if (W) h += '</div><div><div class="fm-tabs" role="tablist">' + Object.keys(SHEETS).map((k) => '<button role="tab" data-a="tab" data-k="' + k + '" aria-selected="' + (k === cardTab) + '">' + SHEETS[k] + '</button>').join('') + '</div><div class="fm-card fm-tabb" id="fmTab">' + sheetBody(f, cardTab) + '</div></div></div>';
    h += '<div class="fm-nav">' + (i > 0 ? '<button data-a="card" data-id="' + fs[i - 1].id + '">← ' + E(fs[i - 1].name) + '</button>' : '<span></span>') + (i < fs.length - 1 ? '<button data-a="card" data-id="' + fs[i + 1].id + '">' + E(fs[i + 1].name) + ' →</button>' : '') + '</div></div>' + (W ? '' : prac);
    root.innerHTML = h;
  }

  function locked(f) {
    root.innerHTML = '<div class="fm-h"><div><p class="fm-eb">' + E(folder(f.f).name) + '</p><h2>' + E(f.name) + '</h2></div></div>'
      + buyBox('이용권으로 열리는 수식', '색으로 나눈 식, 변수, 적용 범위, 설명 순서, 면접 질문') + '<div class="fm-lb">무료 맛보기</div>' + freeChips();
  }

  // ---------- 아래에서 올라오는 창 ----------
  function sheetBody(f, k) {
    if (k === 'vars') return '<div class="fm-vars">' + f.vars.map((v) => '<div class="fm-var">' + T(v[0]) + '<span>' + E(v[1]) + (v[2] && v[2] !== '-' ? ' <span style="color:var(--fm-mute)">(' + E(v[2]) + ')</span>' : '') + '</span></div>').join('') + '</div>' + (f.num ? '<p class="fm-note">' + E(f.num) + '</p>' : '');
    if (k === 'trend') return f.trends.map((t) => { const ch = t.ch || UD; return '<details class="fm-tr"><summary>' + E(t.q) + '</summary><div class="fm-a"><b>' + E(ch[t.a]) + '</b> · ' + E(t.why) + '</div></details>'; }).join('');
    if (k === 'scope') return '<div class="fm-sec4">쓰임</div><p class="fm-par">' + E(f.when) + '</p><div class="fm-sec4">한계</div><p class="fm-par">' + E(f.limits) + '</p>';
    if (k === 'say') return '<ol class="fm-st">' + f.say.map((s) => '<li><span><b>' + E(s[0]) + '</b> · ' + E(s[1]) + '</span></li>').join('') + '</ol>';
    if (k === 'iv') return f.iv.map((q) => '<div class="fm-qa"><b>' + E(q.q) + '</b><ul class="fm-pts">' + q.pts.map((x) => '<li>' + E(x) + '</li>').join('') + '</ul>' + (q.follow && q.follow.length ? '<div class="fm-sec4" style="margin-top:.8rem">꼬리질문</div><p class="fm-par" style="font-size:.86rem;color:var(--fm-sub)">' + q.follow.map(E).join('<br>') + '</p>' : '') + '</div>').join('');
    if (k === 'mem') return '<p class="fm-mem">' + E(f.mem) + '</p>';
    return '';
  }
  function showSheet(f, k) {
    closeSheetDom(true);
    if (!SHEETS[k]) return;
    const ov = document.createElement('div'); ov.className = 'fm-ov'; ov.id = 'fmOv';
    ov.innerHTML = '<div class="fm-pn" role="dialog" aria-modal="true" aria-label="' + A(SHEETS[k]) + '"><div class="fm-gr"><i></i><button class="fm-x" data-a="sheet-x" aria-label="닫기">✕</button></div><div class="fm-pb"><h3>' + SHEETS[k] + '<span>' + E(f.name) + '</span></h3>' + sheetBody(f, k) + '</div></div>';
    root.appendChild(ov); document.body.classList.add('fm-lock');
    ov.addEventListener('click', (e) => { if (e.target === ov) ctx.back(); });
    ctx.drag(ov, '.fm-pn', () => { if (pos().sheet) ctx.back(); }); paint(ov);
    requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('on')));
  }
  function closeSheetDom(quick) {
    const ov = document.getElementById('fmOv'); if (!ov) return;
    if (quick) { ov.remove(); document.body.classList.remove('fm-lock'); return; }
    ov.removeAttribute('id'); ov.classList.remove('on'); document.body.classList.remove('fm-lock'); setTimeout(() => ov.remove(), 260);
  }
  // ---------- 이론 글 위에 뜨는 수식 창 ----------
  // o: { ids: 보여 줄 수식들, i: 처음 고른 것, note: 글에 적힌 식 풀이(HTML), title: 풀이만 있을 때의 제목, sub: 글 제목, close, practice(id) }
  let X = null;
  // 이용권이 없으면 창은 올라오되 잠긴 수식과 그 풀이는 가려 두고, 맛보기 수식으로 가는 단추를 함께 둔다
  function overLock(f) {
    const free = open().filter((r) => !f || r.id !== f.id);
    return '<div class="fx-lock">' + buyBox(f ? '이용권으로 열리는 수식' : '이용권으로 열리는 풀이', f ? '색으로 나눈 식, 변수, 적용 범위, 설명 순서, 면접 질문' : '본문 식의 뜻과 기호 설명').replace('data-a=', 'data-x=') + '</div>'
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
      + f.pieces.map((pc) => '<button class="fm-lg sw' + pc.k.slice(1) + '" data-x="piece" data-k="' + pc.k + '"><span class="fm-lt">' + T(pc.tex) + '</span><span class="fm-ld">' + E(pc.role) + '</span></button>').join('') + '</div>'
      + '<div class="fx-tabs" role="tablist">' + Object.keys(tabs).map((k) => '<button role="tab" data-x="tab" data-k="' + k + '" aria-selected="' + (k === X.tab) + '">' + tabs[k] + '</button>').join('') + '</div>'
      + '<div class="fx-tab">' + (X.tab === 'note' ? note : sheetBody(f, X.tab)) + '</div>'
      + '<div class="fx-end">' + (rel.length ? '<div><div class="fm-sec4">관련 수식</div><div class="fm-chips">' + rel.map((r) => '<button class="fm-chip" data-x="rel" data-id="' + r.id + '">' + E(r.name) + lk(r.id) + '</button>').join('') + '</div></div>' : '')
      + '<button class="fm-btn line" data-x="practice">이 수식 연습</button></div>';
    paint(pb); X.math(pb);
    const on = hd.querySelector('.fx-sw [aria-selected=true]'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 20;
  }
  function overClick(e) {
    const ov = e.currentTarget; if (e.target === ov) return X && X.close();
    const b = e.target.closest('[data-x]'); if (!b || !X) return;
    const a = b.dataset.x, pb = ov.querySelector('.fm-pb');
    if (a === 'close') X.close();
    else if (a === 'buy') X.buy();
    else if (a === 'practice') X.practice(X.ids[X.i]);
    else if (a === 'pick' || a === 'rel') {   // 관련 수식도 창을 닫지 않고 그 자리에서 바꿔 보여 준다
      if (a === 'rel') { X.ids = X.ids.concat(b.dataset.id); X.i = X.ids.length - 1; X.tab = 'vars'; } else X.i = +b.dataset.i;
      overDraw(); pb.scrollTop = 0;
    } else if (a === 'tab') {
      const box = pb.querySelector('.fx-tab'), bar = b.parentNode; X.tab = b.dataset.k;
      bar.querySelectorAll('button').forEach((x) => x.setAttribute('aria-selected', x === b));
      box.style.minHeight = box.offsetHeight + 'px';   // 짧은 내용으로 바꿔도 창이 줄었다 늘었다 하지 않게
      box.innerHTML = X.tab === 'note' ? '<div class="fx-note">' + X.note + '</div>' : sheetBody(byId(X.ids[X.i]), X.tab); paint(box); X.math(box);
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
    ov.addEventListener('click', overClick); ctx.drag(ov, '.fm-pn', () => { if (X) X.close(); });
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
    let h = '<div class="fm-prog"><div><i style="width:' + Math.round(sess.i / sess.steps.length * 100) + '%"></i></div><span>' + (sess.i + 1) + ' / ' + sess.steps.length + '</span></div>';
    h += '<div class="fm-card"><span class="fm-tag">' + TYPE_NAME[s.type] + ' · ' + E(f.name) + '</span><div id="fmStep"></div></div><div class="fm-dock" id="fmDock"></div><p class="fm-hint">숫자 키로 고르기 · Enter로 다음</p>';
    root.innerHTML = h;
    ({ look: stLook, cloze: stCloze, trend: stTrend, scene: stScene, recall: stRecall, say: stSay }[s.type])(s, f, document.getElementById('fmStep'), document.getElementById('fmDock'));
    paint();
  }
  function next(ok) { finishStep(ok); sess.i++; render(); }
  const dockBtn = (dock, label, fn, cls) => { const b = document.createElement('button'); b.className = 'fm-btn full ' + (cls || ''); b.textContent = label; b.onclick = fn; dock.appendChild(b); return b; };
  const legend = (f) => '<div class="fm-leg">' + f.pieces.map((pc) => '<div class="fm-lg sw' + pc.k.slice(1) + '"><span class="fm-lt">' + T(pc.tex) + '</span><span class="fm-ld">' + E(pc.role) + '</span></div>').join('') + '</div>';

  function stLook(s, f, el, dock) {
    el.innerHTML = '<p class="fm-q">' + E(f.hook) + '</p><div class="fm-big fm-plate">' + T(build(f, { color: true }), 1) + '</div>' + legend(f) + '<p class="fm-note" style="border:0;padding:0">' + E(f.mem) + '</p>';
    dockBtn(dock, '다음', () => next(true));
  }
  function stCloze(s, f, el, dock) {
    const ks = shuffle(f.pieces.map((p) => p.k)).slice(0, s.n), filled = [], wrongHit = {};
    let cur = 0, anyWrong = false;
    const draw = () => {
      const k = ks[cur], pc = f.pieces.find((p) => p.k === k), done = cur >= ks.length;
      let h = '<p class="fm-q">' + (done ? '완성' : '빈칸에 들어갈 조각') + '</p><div class="fm-big fm-plate">' + T(build(f, { gaps: ks, filled, active: done ? '' : k, color: true }), 1) + '</div>';
      if (!done) {
        const opts = shuffle([{ t: pc.tex, ok: 1 }].concat(pc.decoys.map((d) => ({ t: d, ok: 0 }))));
        h += '<div class="fm-opts" style="margin-top:.9rem;grid-template-columns:1fr 1fr">' + opts.map((o, i) => '<button class="fm-opt' + (wrongHit[o.t] ? ' no' : '') + '" data-o="' + i + '"' + (wrongHit[o.t] ? ' disabled' : '') + '>' + T(o.t) + '</button>').join('') + '</div>';
        el.innerHTML = h; paint(el);
        el.querySelectorAll('.fm-opt').forEach((b) => { b.onclick = () => { const o = opts[+b.dataset.o]; if (o.ok) { filled.push(k); cur++; draw(); } else { anyWrong = true; wrongHit[o.t] = 1; draw(); } }; });
      } else {
        h += '<div class="fm-fb ' + (anyWrong ? 'no' : 'ok') + '"><b>' + (anyWrong ? '오답 있음' : '정답') + '</b>' + ks.map((q) => { const p = f.pieces.find((x) => x.k === q); return '<div style="margin-top:.35rem"><span class="fm-lt">' + T(p.tex) + '</span> ' + E(p.role) + '</div>'; }).join('') + '</div>';
        el.innerHTML = h; paint(el);
        dock.innerHTML = ''; dockBtn(dock, '다음', () => next(!anyWrong));
      }
    };
    draw();
  }
  function stTrend(s, f, el, dock) {
    const t = s.t, ch = t.ch || UD; let done = false;
    el.innerHTML = '<p class="fm-q">' + E(t.q) + '</p><div class="fm-opts">' + ch.map((c, i) => '<button class="fm-opt l" data-i="' + i + '">' + E(c) + '</button>').join('') + '</div><div id="fmFb"></div><div style="margin-top:.9rem;overflow-x:auto;text-align:center">' + T(build(f, { color: true })) + '</div>';
    el.querySelectorAll('.fm-opt').forEach((b) => { b.onclick = () => {
      if (done) return; done = true; const ok = +b.dataset.i === t.a;
      el.querySelectorAll('.fm-opt').forEach((x) => { if (+x.dataset.i === t.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
      document.getElementById('fmFb').innerHTML = '<div class="fm-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '정답' : '오답 · 정답은 ' + E(ch[t.a])) + '</b>' + E(t.why) + '</div>';
      dockBtn(dock, '다음', () => next(ok));
    }; });
  }
  function stScene(s, f, el, dock) {
    const others = shuffle(F().filter((x) => x.id !== f.id)).sort((a, b) => (b.f === f.f) - (a.f === f.f)).slice(0, 3);
    const opts = shuffle([f].concat(others)); let done = false;
    el.innerHTML = '<p class="fm-q">' + E(s.s) + '</p><div class="fm-opts">' + opts.map((o, i) => '<button class="fm-opt l" data-i="' + i + '">' + E(o.name) + '</button>').join('') + '</div><div id="fmFb"></div>';
    el.querySelectorAll('.fm-opt').forEach((b) => { b.onclick = () => {
      if (done) return; done = true; const ok = opts[+b.dataset.i].id === f.id;
      el.querySelectorAll('.fm-opt').forEach((x) => { if (opts[+x.dataset.i].id === f.id) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
      document.getElementById('fmFb').innerHTML = '<div class="fm-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '정답' : '오답 · 정답은 ' + E(f.name)) + '</b>' + E(f.hook) + '<div class="fm-big fm-plate" style="margin-top:.7rem">' + T(build(f, { color: true }), 1) + '</div><p style="margin:.6rem 0 0">' + E(f.when) + '</p></div>';
      paint(el); dockBtn(dock, '다음', () => next(ok));
    }; });
  }
  function stRecall(s, f, el, dock) {
    el.innerHTML = '<p class="fm-q">' + E(f.name) + '의 식과 각 조각의 의미</p><p class="fm-par" style="color:var(--fm-sub)">' + E(f.hook) + '</p><div class="fm-vars" style="margin-top:.9rem">' + f.vars.map((v) => '<div class="fm-var">' + T(v[0]) + '<span>' + E(v[1]) + '</span></div>').join('') + '</div><div id="fmFb"></div>';
    dockBtn(dock, '정답 보기', () => {
      document.getElementById('fmFb').innerHTML = '<div class="fm-big fm-plate" style="margin-top:.9rem">' + T(build(f, { color: true }), 1) + '</div>' + legend(f);
      paint(el); dock.innerHTML = '';
      dockBtn(dock, '틀림', () => next(false), 'line'); dockBtn(dock, '맞음', () => next(true));
    });
  }
  function stSay(s, f, el, dock) {
    const q = s.q;
    el.innerHTML = '<p class="fm-q">' + E(q.q) + '</p><p class="fm-par" style="color:var(--fm-sub);font-size:.86rem">30초 안에 소리 내어 답한 뒤 뼈대와 비교</p><div id="fmFb"></div>';
    dockBtn(dock, '뼈대 보기', () => {
      document.getElementById('fmFb').innerHTML = '<div class="fm-fb"><b>설명 순서</b><ol class="fm-st" style="margin-top:.4rem">' + f.say.map((x) => '<li><span><b>' + E(x[0]) + '</b> · ' + E(x[1]) + '</span></li>').join('') + '</ol><div class="fm-sec4" style="margin-top:1rem">답변 핵심</div><ul class="fm-pts">' + q.pts.map((x) => '<li>' + E(x) + '</li>').join('') + '</ul>' + (q.follow && q.follow.length ? '<div class="fm-sec4" style="margin-top:.9rem">꼬리질문</div><p class="fm-par" style="font-size:.86rem;color:var(--fm-sub)">' + q.follow.map(E).join('<br>') + '</p>' : '') + '</div>';
      dock.innerHTML = ''; dockBtn(dock, '부족', () => next(false), 'line'); dockBtn(dock, '충분', () => next(true));
    });
  }
  function endView() {
    const tot = sess.right + sess.wrong, c = counts();
    const weak = Object.keys(sess.bad).map(byId).filter(Boolean);
    let h = '<div class="fm-plate fm-end">' + (tot ? '<strong>' + sess.right + '<small> / ' + tot + '</small></strong><h3>정답</h3>' : '<h3>학습 완료</h3>') + '<p>외운 수식 ' + c.mast + ' / ' + c.total + ' · 연속 ' + streak() + '일</p></div>';
    if (weak.length) h += '<div class="fm-lb">다시 볼 수식</div><div class="fm-list">' + weak.map((f) => '<button class="fm-it" data-a="card" data-id="' + f.id + '"><span class="fm-t"><b>' + E(f.name) + '</b><span>' + E(f.hook) + '</span></span>' + CHEV + '</button>').join('') + '</div>';
    h += '<div class="fm-dock"><button class="fm-btn full" data-a="home">홈으로</button></div>';
    root.innerHTML = h;
  }

  // ---------- 진행 ----------
  const waitBox = (msg, more) => '<div class="fm-card" style="text-align:center;color:var(--fm-sub)">' + msg + (more || '') + '</div>';
  function render() {
    if (need()) {
      root.dataset.pass = 'true'; closeSheetDom(true); root.innerHTML = waitBox('불러오는 중');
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
    // 같은 카드에서 창만 열고 닫을 때는 화면을 다시 그리지 않는다(스크롤 유지)
    if (p.p === 'card' && root.querySelector('[data-page="card"][data-id="' + p.id + '"]')) {
      if (p.sheet && byId(p.id) && can(p.id)) showSheet(byId(p.id), p.sheet); else closeSheetDom();
      return;
    }
    closeSheetDom(true); root.dataset.pg = p.p;
    ({ home, list: () => list(p), card: () => card(p), sheet: sheetPage, iv, study }[p.p] || home)();
    if (p.p === 'card' && p.sheet && byId(p.id) && can(p.id)) showSheet(byId(p.id), p.sheet);
    paint();
  }
  function onClick(e) {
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
    else if (a === 'sheet-open') go(Object.assign({}, pos(), { sheet: b.dataset.k }), true);
    else if (a === 'sheet-x') ctx.back();
    else if (a === 'tab') {
      cardTab = b.dataset.k; const box = document.getElementById('fmTab'), f = byId(pos().id);
      root.querySelectorAll('.fm-tabs button').forEach((x) => x.setAttribute('aria-selected', x === b)); box.innerHTML = sheetBody(f, cardTab); paint(box);
    }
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
    if (e.key === 'Escape') { if (pos().sheet) ctx.back(); return; }
    if (pos().p !== 'study' || !sess || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) return;
    if (/^[1-9]$/.test(e.key)) { const b = root.querySelectorAll('.fm-opt')[+e.key - 1]; if (b && !b.disabled) b.click(); }
    else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button'))) { const b = root.querySelector('.fm-dock button:last-child'); if (b) { e.preventDefault(); b.click(); } }
  }
  function init() {
    injectCss(); S = S || load();
    if (!root.__fm) { root.__fm = 1; root.addEventListener('click', onClick); document.addEventListener('keydown', onKey);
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
