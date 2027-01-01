/* 직무 체험(현장·설계): 알람 대응 콘솔, SPC 관리도 운영실, 파형 디버거, 타이밍 ECO 작업대.
   site.js 가 #view-jx-run 을 처음 열 때만 이 파일을 불러온다. 체험마다 JX.reg(id, 만드는 함수)로 등록한다. */
(function () {
  'use strict';
  const J = window.JX = { exp: {}, notes: {}, cur: null, c: null, timers: [], dead: [] };
  const EN = document.documentElement.classList.contains('lang-en');
  J.W = (ko, en) => (EN ? en : ko);   // 새 체험은 두 언어를 코드 안에 함께 적는다(유료 내용이 공개 번역 파일에 남지 않게)
  const W = J.W, P = (v) => (Array.isArray(v) ? v[EN ? 1 : 0] : v);
  J.reg = (id, fn) => { J.exp[id] = fn; };
  // ---------- 도우미 ----------
  const T = (s) => (J.c && J.c.T ? J.c.T(s) : s);
  const esc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const e = (s) => esc(T(s));
  J.T = T; J.esc = esc; J.e = e;
  J.timeout = (fn, ms) => { const h = setTimeout(() => { J.timers = J.timers.filter((x) => x !== h); fn(); }, ms); J.timers.push(h); return h; };
  J.interval = (fn, ms) => { const h = setInterval(fn, ms); J.timers.push(h); return h; };
  J.clear = (h) => { clearTimeout(h); clearInterval(h); J.timers = J.timers.filter((x) => x !== h); };
  J.stop = () => {
    J.timers.forEach((h) => { clearTimeout(h); clearInterval(h); }); J.timers = [];
    J.dead.forEach((f) => { try { f(); } catch (er) {} }); J.dead = [];
    J.cur = null;
  };
  J.onStop = (f) => { J.dead.push(f); };
  // 기록: 이 기기에만 저장
  J.load = (id) => { try { return JSON.parse(localStorage.getItem('semiJx_' + id) || 'null') || {}; } catch (er) { return {}; } };
  J.save = (id, o) => { const was = J.load(id).sc || {}; try { localStorage.setItem('semiJx_' + id, JSON.stringify(Object.assign(J.load(id), o))); } catch (er) {} if (o.sc && !(J.deskEnd && J.deskEnd(id, was, o.sc))) J.timeout(() => J.noteCard(id), 40); };
  // 난수(시드 고정): 같은 시드는 같은 장면
  J.rng = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  J.gauss = (r) => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  J.pad = (n) => (n < 10 ? '0' : '') + n;
  J.hms = (sec) => { sec = ((sec % 86400) + 86400) % 86400; return J.pad(Math.floor(sec / 3600)) + ':' + J.pad(Math.floor(sec / 60) % 60) + ':' + J.pad(Math.floor(sec) % 60); };
  J.grade = (pct) => (pct >= 90 ? 'S' : pct >= 75 ? 'A' : pct >= 55 ? 'B' : 'C');
  // 공통 CSS (한 번만 넣는다)
  J.css = (id, txt) => { if (document.getElementById(id)) return; const s = document.createElement('style'); s.id = id; s.textContent = txt; document.head.appendChild(s); };
  J.start = (id, root, ctx) => {
    J.stop(); J.c = ctx; J.root = root;
    if (!J.exp[id]) { root.innerHTML = '<div class="jx-load">' + e('체험을 찾지 못했어요.') + '</div>'; return; }
    J.cur = id; root.innerHTML = ''; root.className = 'jx-root';
    if (J.job && J.job[id]) { J.desk(id, root); return; }
    J.exp[id](root);
  };
  // 머리줄: 태그·제목·보조 버튼
  J.head = (tag, title, right) => `<div class="jx-hd"><span class="jx-tag">${e(tag)}</span><h2 class="jx-ttl">${e(title)}</h2><span class="jx-sp"></span>${right || ''}</div>`;
  // 선택 화면: 한 줄 안내 + 완료 수, 그리고 번호 타일
  J.sub = (txt, done, total) => `<p class="jx-sub"><span>${e(txt)}</span><span class="jx-cnt">${done} / ${total}</span></p>`;
  J.tiles = (items) => `<div class="jx-tiles">${items.map((x) => `<button class="jx-tile${x.sc != null ? ' done' : ''}" data-i="${x.i == null ? '' : x.i}" data-k="${x.k || ''}"><span class="jx-tn">${J.pad(x.n)}</span><span class="jx-tt"><b>${e(x.t)}</b><small>${x.tag}</small></span><span class="jx-ts">${x.sc != null ? `<i class="g${J.grade(x.sc)}">${J.grade(x.sc)}</i>` : '<u></u>'}</span></button>`).join('')}</div>` + (J.notes[J.cur] ? `<button type="button" class="kx-nbtn" data-kxnote ${items.some((x) => x.sc != null) ? '' : 'disabled'}><b>${W('면접 정리', 'Interview notes')}</b><span>${items.some((x) => x.sc != null) ? W('이 체험으로 답할 수 있는 질문', 'Questions this practice helps you answer') : W('과제를 하나 마치면 열림', 'Opens after your first task')}</span></button>` : '');
  // ---------- 새 체험이 함께 쓰는 부품 ----------
  J.lv = (n) => (n ? `<span class="kx-lv" role="img" aria-label="${W('난이도 ' + n, 'Level ' + n)}">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'f' : ''}"></i>`).join('')}</span>` : `<span class="kx-live">${W('무작위 문제', 'Random task')}</span>`);
  J.brief = (root, o) => {
    root.innerHTML = J.head(o.tag, o.title, `<button class="jx-btn sm" data-bk>${W('과제 목록', 'Tasks')}</button>`) + `<div class="jx-stage kx-br"><span class="jx-tag">${esc(o.chip)}</span><h3>${esc(o.h)}</h3><p>${esc(o.p)}</p><dl><div><dt>${W('역할', 'Role')}</dt><dd>${esc(o.role)}</dd></div>${(o.facts || []).map((f) => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl><button class="jx-btn pri" data-go2>${esc(o.go)}</button><small>${W('상황과 수치는 학습용으로 단순화한 것', 'Situation and numbers are simplified for learning')}</small></div>`;
    root.querySelector('[data-bk]').onclick = o.back; root.querySelector('[data-go2]').onclick = o.start;
  };
  J.spec = (n, v, lim, ok) => `<div class="kx-s ${ok ? 'ok' : 'ng'}"><span>${n}</span><b>${v}</b><em>${lim}</em></div>`;
  J.slider = (k, n, v, a, b, st, u, was) => { const d = st < 1 ? 1 : 0; return `<div class="kx-sl" data-k="${k}" data-st="${st}" data-d="${d}"><label for="kx_${k}">${n}</label><output>${(+v).toFixed(d)}<small>${u}</small></output><button type="button" data-d1="-1" aria-label="${n} ${W('내리기', 'down')}">−</button><span class="rg"><input id="kx_${k}" type="range" min="${a}" max="${b}" step="${st}" value="${v}">${was != null && Math.abs(was - v) > 1e-9 ? `<u style="left:calc(${(was - a) / (b - a)} * (100% - 1.2rem) + .6rem)"></u>` : ''}</span><button type="button" data-d1="1" aria-label="${n} ${W('올리기', 'up')}">+</button></div>`; };
  J.bindSliders = (el, cb) => el.querySelectorAll('.kx-sl').forEach((r) => {
    const i = r.querySelector('input'), o = r.querySelector('output'), d = +r.dataset.d, put = (end) => { o.firstChild.nodeValue = (+i.value).toFixed(d); cb(r.dataset.k, +i.value, end); };
    i.oninput = () => put(false); i.onchange = () => put(true);
    r.querySelectorAll('[data-d1]').forEach((b) => { b.onclick = () => { i.value = +i.value + b.dataset.d1 * r.dataset.st; put(true); }; });
  });
  // 점수 기록: 과제별 최고점과 전체 평균
  J.finish = (id, key, pct, total, unit) => { const sc = Object.assign({}, J.load(id).sc); sc[key] = Math.max(sc[key] || 0, pct); J.save(id, { sc, best: Math.round(Object.values(sc).reduce((a, b) => a + b, 0) / total), unit }); };
  J.result = (root, o) => {
    root.innerHTML = J.head(o.tag, o.title, `<button class="jx-btn sm" data-mn>${W('과제 목록', 'Tasks')}</button>`) + `<div class="jx-card kx-res"><div class="tp">${J.score(o.pct, o.unit)}<p>${o.line}</p></div>${o.body}<div class="kx-row"><button class="jx-btn" data-ag>${W('다시 하기', 'Try again')}</button>${o.next ? `<button class="jx-btn pri" data-nx>${W('다음 과제', 'Next task')}</button>` : ''}</div></div>`;
    root.querySelector('[data-mn]').onclick = o.menu; root.querySelector('[data-ag]').onclick = o.again; const n = root.querySelector('[data-nx]'); if (n) n.onclick = o.next;
    if (innerWidth < 820) root.scrollIntoView({ block: 'start' });
  };
  // ---------- 면접 정리: 체험을 마치면 결과 아래에 붙는다 ----------
  const noteText = (t, n) => t + '\n\n' + n.q.map((q) => 'Q. ' + P(q[0]) + '\n' + q[1].map((a) => '- ' + P(a)).join('\n')).join('\n\n') + '\n\n' + W('용어', 'Terms') + '\n' + n.w.map((w) => '- ' + P(w[0]) + ': ' + P(w[1])).join('\n');
  J.noteCard = (id, first) => {
    const n = J.notes[id], root = J.root; if (!n || !root || J.cur !== id) return;
    const host = (J.noteHost && J.noteHost()) || root; host.querySelectorAll('.kx-nt').forEach((x) => x.remove());
    const el = document.createElement('section'); el.className = 'kx-nt';
    el.innerHTML = `<header><h3>${W('면접 정리', 'Interview notes')}</h3><button type="button" class="jx-btn sm" data-cp>${W('정리 복사', 'Copy notes')}</button></header>` + n.q.map((q, k) => `<details${k ? '' : ' open'}><summary>${esc(P(q[0]))}</summary><ol>${q[1].map((a) => `<li>${esc(P(a))}</li>`).join('')}</ol></details>`).join('') +
      `<div class="wd">${n.w.map((w) => `<div><b>${esc(P(w[0]))}</b><span>${esc(P(w[1]))}</span></div>`).join('')}</div><p class="av"><b>${W('감점되기 쉬운 답', 'What costs points')}</b>${esc(P(n.x))}</p><p class="fn">${W('면접에서는 학습용 시뮬레이션으로 연습한 내용이라고 밝힌다. 실무 경험으로 적지 않는다.', 'Say you practised this in a learning simulation. Do not present it as work experience.')}</p>`;
    host.appendChild(el);
    el.querySelector('[data-cp]').onclick = (ev) => { const b = ev.currentTarget, done = (ok) => { b.textContent = ok ? W('복사됨', 'Copied') : W('복사 실패', 'Could not copy'); J.timeout(() => { b.textContent = W('정리 복사', 'Copy notes'); }, 1600); }; try { navigator.clipboard.writeText(noteText(root.querySelector('.jx-ttl').textContent, n)).then(() => done(true), () => done(false)); } catch (er) { done(false); } };
    if (first) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  document.addEventListener('click', (ev) => { const b = ev.target.closest && ev.target.closest('[data-kxnote]'); if (b && J.cur) J.noteCard(J.cur, true); });
  // 결과 화면의 공통 모양
  J.score = (pct, label) => `<div class="jx-grade g${J.grade(pct)}"><b>${J.grade(pct)}</b><span>${pct}${label || '%'}</span></div>`;
  J.css('jx-core', `
.jx-root{--jx-bg:#f1f5f9;--jx-p1:#fff;--jx-p2:#e9eef5;--jx-ln:rgba(15,23,42,.12);--jx-tx:#0f172a;--jx-mu:#64748b;--jx-sub:#334155;--jx-ok:#059669;--jx-wn:#d97706;--jx-bd:#dc2626;--jx-ac:#2563eb;--jx-pu:#7c3aed;--jx-okbg:#ecfdf5;--jx-okln:#6ee7b7;--jx-okfg:#047857;--jx-bdbg:#fef2f2;--jx-bdln:#fca5a5;--jx-bdfg:#b91c1c;--jx-wnbg:#fffbeb;--jx-wnln:#fcd34d;--jx-wnfg:#b45309;--jx-infbg:#eff6ff;--jx-infln:#bfdbfe;--jx-inffg:#1d4ed8;--jx-ffbg:#e2e8f0;--jx-ffln:#cbd5e1;--jx-hi:#dbeafe;--jx-num:#0369a1;--jx-hov:rgba(15,23,42,.045);--jx-sel:rgba(37,99,235,.1)}
html.dark .jx-root{--jx-bg:#0b1220;--jx-p1:#101a30;--jx-p2:#16223d;--jx-ln:rgba(255,255,255,.1);--jx-tx:#e2e8f0;--jx-mu:#94a3b8;--jx-sub:#cbd5e1;--jx-ok:#34d399;--jx-wn:#fbbf24;--jx-bd:#f87171;--jx-ac:#60a5fa;--jx-pu:#a78bfa;--jx-okbg:#052e22;--jx-okln:#065f46;--jx-okfg:#34d399;--jx-bdbg:#3b1217;--jx-bdln:#7f1d1d;--jx-bdfg:#fca5a5;--jx-wnbg:#3a2a08;--jx-wnln:#78350f;--jx-wnfg:#fcd34d;--jx-infbg:#12233f;--jx-infln:#1e3a8a;--jx-inffg:#bfdbfe;--jx-ffbg:#1e293b;--jx-ffln:#334155;--jx-hi:#1e3a6e;--jx-num:#7dd3fc;--jx-hov:rgba(255,255,255,.04);--jx-sel:rgba(96,165,250,.1)}
.jx-root{color:var(--pt-ink,#0f172a);word-break:keep-all}
.jx-load{padding:3rem 1rem;text-align:center;color:var(--pt-mute,#64748b);font-weight:600}
.jx-hd{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;margin-bottom:.8rem}.jx-ttl{font-size:1.25rem;font-weight:800;color:var(--pt-ink,#0f172a);margin:0}.jx-sp{flex:1}
.jx-tag{font-size:.68rem;font-weight:800;letter-spacing:.06em;padding:.2rem .55rem;border-radius:999px;background:var(--pt-accbg,#eef2ff);color:var(--pt-acc,#4f46e5)}
.jx-btn{font-size:.82rem;font-weight:700;padding:.5rem .9rem;border-radius:.7rem;border:1px solid var(--pt-line,#e2e8f0);background:var(--pt-card,#fff);color:var(--pt-ink,#0f172a);cursor:pointer;line-height:1.25;transition:border-color .15s,background .15s,transform .05s}
.jx-btn:hover{border-color:var(--pt-acc,#4f46e5)}.jx-btn:active{transform:translateY(1px)}.jx-btn[disabled]{opacity:.4;cursor:default}
.jx-btn.pri{background:var(--pt-acc,#4f46e5);border-color:var(--pt-acc,#4f46e5);color:#fff}html.dark .jx-btn.pri{color:#0a1020}.jx-btn.sm{font-size:.74rem;padding:.35rem .65rem}
.jx-card{border:1px solid var(--pt-line,#e2e8f0);background:var(--pt-card,#fff);border-radius:1rem;padding:1rem}
.jx-sub{display:flex;align-items:center;gap:.6rem;margin:-.3rem 0 1rem;font-size:.88rem;font-weight:600;color:var(--pt-sub,#475569)}.jx-cnt{margin-left:auto;flex:none;font-size:.72rem;font-weight:800;padding:.22rem .65rem;border-radius:999px;background:var(--pt-soft,#f1f5f9);color:var(--pt-mute,#64748b);font-variant-numeric:tabular-nums}
.jx-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(18rem,1fr));gap:.65rem}
.jx-tile{display:flex;align-items:center;gap:.85rem;padding:.8rem .9rem;border-radius:1rem;border:1px solid var(--pt-line,#e2e8f0);background:var(--pt-card,#fff);cursor:pointer;text-align:left;font:inherit;color:inherit;transition:border-color .15s,transform .12s,box-shadow .15s}
.jx-tile:hover{border-color:var(--pt-acc,#4f46e5);transform:translateY(-2px);box-shadow:0 8px 20px -10px rgba(79,70,229,.45)}.jx-tile:active{transform:none}
.jx-tn{flex:none;width:2.6rem;height:2.6rem;border-radius:.85rem;display:grid;place-items:center;background:var(--pt-accbg,#eef2ff);color:var(--pt-acc,#4f46e5);font-weight:900;font-size:.95rem;font-variant-numeric:tabular-nums;letter-spacing:.02em}
.jx-tile.done .jx-tn{background:var(--pt-soft,#f1f5f9);color:var(--pt-mute,#64748b)}
.jx-tt{flex:1;min-width:0;display:flex;flex-direction:column;gap:.15rem}.jx-tt b{font-size:.95rem;font-weight:800;color:var(--pt-ink,#0f172a);line-height:1.3}.jx-tt small{font-size:.72rem;font-weight:700;color:var(--pt-mute,#64748b)}
.jx-ts{flex:none;display:grid;place-items:center;width:2rem;height:2rem}.jx-ts i{width:2rem;height:2rem;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:.85rem;color:#fff}.jx-ts i.gS{background:#f59e0b}.jx-ts i.gA{background:#10b981}.jx-ts i.gB{background:#3b82f6}.jx-ts i.gC{background:#94a3b8}
.jx-ts u{width:.55rem;height:.55rem;border-right:2px solid var(--pt-mute,#94a3b8);border-top:2px solid var(--pt-mute,#94a3b8);transform:rotate(45deg);display:block;transition:transform .15s}.jx-tile:hover .jx-ts u{transform:rotate(45deg) translate(2px,-2px);border-color:var(--pt-acc,#4f46e5)}
.jx-menu{display:grid;grid-template-columns:repeat(auto-fill,minmax(17rem,1fr));gap:.7rem;margin-top:.6rem}
.jx-pick{text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:.3rem;font:inherit;color:inherit}.jx-pick:hover{border-color:var(--pt-acc,#4f46e5)}
.jx-pick b{font-size:.95rem;color:var(--pt-ink,#0f172a)}.jx-pick span{font-size:.78rem;color:var(--pt-sub,#475569);line-height:1.5}.jx-pick em{font-style:normal;font-size:.7rem;font-weight:800;color:var(--pt-mute,#64748b)}
.jx-pick .jx-st{font-size:.72rem;font-weight:800;color:var(--pt-acc,#4f46e5)}
.jx-meta,.jx-prog{display:block;font-size:.72rem;font-weight:700;color:var(--pt-mute,#64748b);margin-top:.3rem}.jx-prog{color:var(--pt-acc,#4f46e5)}
.jx-note{font-size:.8rem;line-height:1.65;color:var(--pt-sub,#475569)}
.jx-grade{display:inline-flex;align-items:baseline;gap:.5rem}.jx-grade b{font-size:2.4rem;font-weight:900;line-height:1}.jx-grade span{font-size:1rem;font-weight:800;color:var(--pt-sub,#475569)}
.jx-grade.gS b{color:#f59e0b}.jx-grade.gA b{color:#10b981}.jx-grade.gB b{color:#3b82f6}.jx-grade.gC b{color:#94a3b8}
.jx-stage{background:var(--jx-bg);color:var(--jx-tx);border-radius:1.1rem;border:1px solid var(--jx-ln);overflow:hidden;position:relative}
.jx-stage button{font-family:inherit}
.jx-two{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);gap:.9rem;align-items:start}
@media(max-width:820px){.jx-two{grid-template-columns:minmax(0,1fr)}}
.jx-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums}
.jx-toast{position:absolute;left:.7rem;right:.7rem;bottom:.7rem;padding:.6rem .8rem;border-radius:.8rem;font-size:.82rem;line-height:1.5;font-weight:600;z-index:6;animation:jxIn .18s ease-out;border:1px solid var(--jx-ln)}
.jx-toast.bad{background:var(--jx-bdbg);color:var(--jx-bdfg);border-color:var(--jx-bdln)}.jx-toast.ok{background:var(--jx-okbg);color:var(--jx-okfg);border-color:var(--jx-okln)}.jx-toast.info{background:var(--jx-infbg);color:var(--jx-inffg);border-color:var(--jx-infln)}
.kx-lv{display:inline-flex;gap:.18rem;vertical-align:middle}.kx-lv i{width:.95rem;height:.32rem;border-radius:.2rem;background:var(--pt-line,#e2e8f0)}.kx-lv i.f{background:var(--pt-acc,#4f46e5)}.kx-live{color:var(--jx-wnfg)}
.kx-br{padding:1.4rem 1.2rem;display:flex;flex-direction:column;gap:.7rem;align-items:flex-start}.kx-br h3{font-size:1.25rem;font-weight:800;letter-spacing:-.02em}.kx-br p{font-size:.95rem;line-height:1.75;color:var(--jx-sub);max-width:38rem}.kx-br dl{display:flex;flex-wrap:wrap;gap:.5rem 1.6rem;margin:.2rem 0 .4rem}.kx-br dt{font-size:.7rem;font-weight:700;color:var(--jx-mu)}.kx-br dd{font-size:.95rem;font-weight:800;margin:0}.kx-br small{font-size:.74rem;color:var(--jx-mu)}
.kx-row{display:flex;gap:.45rem;flex-wrap:wrap;margin-top:.8rem}.kx-row .jx-btn{min-height:2.6rem}
.kx-sp{display:grid;grid-template-columns:repeat(6,1fr);gap:1px;background:var(--jx-ln);border-top:1px solid var(--jx-ln)}.kx-sp .kx-s{grid-column:span 2}.kx-sp .kx-s:nth-child(n+4){grid-column:span 3}@media(min-width:560px){.kx-sp{grid-template-columns:repeat(5,1fr)}.kx-sp .kx-s,.kx-sp .kx-s:nth-child(n+4){grid-column:span 1}}.jx-stage{scroll-margin-top:4rem}.kx-s{padding:.5rem .7rem;background:var(--jx-p1)}.kx-s span{display:block;font-size:.7rem;font-weight:700;color:var(--jx-mu)}.kx-s span::before{content:'';display:inline-block;width:.45rem;height:.45rem;margin-right:.3rem;border-radius:50%;background:var(--jx-ok)}.kx-s.ng span::before{border-radius:.1rem;transform:rotate(45deg);background:var(--jx-bd)}.kx-s b{font-size:1rem;font-variant-numeric:tabular-nums}.kx-s.ng b{color:var(--jx-bd)}.kx-s em{display:block;font-style:normal;font-size:.7rem;color:var(--jx-mu)}
.kx-tabs{display:flex;gap:1.1rem;margin:-.2rem 0 .7rem;border-bottom:1px solid var(--pt-line)}.kx-tabs button{padding:.45rem 0;font:inherit;font-size:.86rem;font-weight:800;color:var(--pt-mute);border:0;border-bottom:2px solid transparent;background:none;cursor:pointer;margin-bottom:-1px}.kx-tabs [aria-pressed=true]{color:var(--pt-ink);border-color:var(--pt-acc)}
.kx-sl{display:grid;grid-template-columns:2.4rem 1fr 2.4rem;gap:.1rem .4rem;align-items:center;margin:.55rem 0}.kx-sl label{grid-column:1/3;font-size:.82rem;font-weight:700;color:var(--pt-sub)}.kx-sl output{text-align:right;font-weight:800;font-size:.95rem;font-variant-numeric:tabular-nums;white-space:nowrap;margin-left:-3rem}.kx-sl output small{margin-left:.2rem;font-size:.7rem;font-weight:700;color:var(--pt-mute)}.kx-sl button{height:2.4rem;border-radius:.7rem;border:1px solid var(--pt-line);background:var(--pt-card);color:var(--pt-ink);font-size:1.1rem;font-weight:700;cursor:pointer}.kx-sl button:active{background:var(--pt-soft)}.kx-sl .rg{position:relative;display:block}.kx-sl input{width:100%;height:2.2rem;margin:0;accent-color:var(--pt-acc);touch-action:pan-y}.kx-sl .rg u{position:absolute;bottom:.05rem;width:2px;height:.45rem;background:var(--pt-mute)}
.kx-tip{margin-top:.7rem;padding:.65rem .8rem;border-left:3px solid #f59e0b;background:var(--pt-soft);border-radius:.2rem .7rem .7rem .2rem;font-size:.84rem;line-height:1.65}
.kx-why{margin-top:.9rem}.kx-why b{font-size:.86rem;font-weight:800}.kx-why p{margin-top:.15rem;font-size:.9rem;line-height:1.75;color:var(--pt-sub)}
.kx-res .tp{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}.kx-res .tp p{flex:1;min-width:12rem;font-size:.9rem;font-weight:700;color:var(--pt-sub)}
.kx-nbtn{display:flex;align-items:center;justify-content:space-between;gap:.8rem;width:100%;margin-top:1rem;padding:.9rem 1rem;border-radius:1rem;border:1px dashed var(--pt-line,#cbd5e1);background:transparent;text-align:left;font:inherit;color:inherit;cursor:pointer}.kx-nbtn b{flex:none;font-size:.92rem;font-weight:800}.kx-nbtn span{font-size:.78rem;color:var(--pt-mute);text-align:right}.kx-nbtn:not([disabled]):hover{border-color:var(--pt-acc)}.kx-nbtn[disabled]{cursor:default}.kx-nbtn[disabled] b{color:var(--pt-mute)}
.kx-nt{margin-top:1.2rem;padding:1.1rem 1.1rem 1rem;border:1px solid var(--pt-line);border-radius:1.1rem;background:var(--pt-card);scroll-margin-top:4rem;animation:jxIn .25s ease-out}.kx-nt header{display:flex;align-items:center;justify-content:space-between;margin-bottom:.4rem}.kx-nt h3{font-size:1.08rem;font-weight:800}.kx-nt details{border-top:1px solid var(--pt-line)}.kx-nt summary{padding:.8rem 0;font-size:.95rem;font-weight:800;line-height:1.5;cursor:pointer}.kx-nt ol{padding:0 0 .9rem 1.2rem;list-style:decimal;font-size:.9rem;line-height:1.75;color:var(--pt-sub)}.kx-nt li+li{margin-top:.25rem}
.kx-nt .wd{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:.6rem 1.2rem;padding:.9rem 0;border-top:1px solid var(--pt-line)}.kx-nt .wd b{display:block;font-size:.84rem;font-weight:800}.kx-nt .wd span{font-size:.82rem;line-height:1.55;color:var(--pt-sub)}.kx-nt .av{padding:.75rem .9rem;border-radius:.8rem;background:var(--pt-soft);font-size:.86rem;line-height:1.7;color:var(--pt-sub)}.kx-nt .av b{display:block;color:var(--pt-ink)}.kx-nt .fn{margin-top:.7rem;font-size:.76rem;color:var(--pt-mute);line-height:1.6}
@keyframes jxIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes jxBlink{50%{opacity:.35}}
.lang-en .jx-btn{font-size:.76rem}
`);
})();
/* ===== 근무 화면: 업무함 → 의뢰 → 작업 → 보고 → 결과 =====
   체험마다 JX.job.<id> 가 있으면 과제 목록은 업무함으로, 과제는 전체 화면 근무 자리로 열린다. 없으면 예전처럼 열린다.
   job = { r 역할, tm 소속, p 하는 일, day [[시각, 일]], sys [쓰는 화면], w [함께 일하는 곳], sn 화면 이름, o 넘길 것, ld 보고받는 사람, tips [[사람, 말]], quiet 작업 중 말 걸지 않음,
           t [과제 순서대로 { w 의뢰한 사람, m [의뢰 메시지], d 기한, s 제목(없으면 목록 제목), q 되묻기 [질문, [답, 회신] ×3 (첫 번째가 맞는 답)], e [뒷이야기: 잘됐을 때, 아쉬울 때] }] } */
(function () {
  'use strict';
  const J = window.JX, W = J.W, esc = J.esc, e = J.e, EN = J.W(0, 1) === 1, P = (v) => (Array.isArray(v) ? v[EN ? 1 : 0] : v);
  J.job = J.job || {};
  // 짧게 적은 표를 푼다: 글은 '한국어|English', 과제는 [사람, 기한, 의뢰 1, 의뢰 2, 되묻기, 답, 회신, 답, 회신, 답, 회신, 잘됨, 아쉬움, { s 제목, qw 되묻는 사람, e 뒷이야기 하는 사람 }]
  J.jobs = (id, m, L) => {
    const z = (s) => s.split('|');
    J.job[id] = Object.assign({}, m, { r: z(m.r), tm: z(m.tm), p: z(m.p), o: z(m.o), day: m.day.map((d) => [d[0], z(d[1])]), sys: m.sys.map(z), w: m.w.map(z), tips: (m.tips || []).map((t) => [t[0], z(t[1])]),
      t: L.map((x) => { const o = x[13] || {}; return { w: x[0], d: z(x[1]), m: [z(x[2]), z(x[3])], q: [z(x[4]), [z(x[5]), z(x[6])], [z(x[7]), z(x[8])], [z(x[9]), z(x[10])]], e: [z(x[11]), z(x[12])], s: o.s && z(o.s), qw: o.qw, ew: o.e }; }) });
  };
  // 사람: [이름, 하는 일, 그림]. 실제 인물이 아니다
  const WHO = J.who = {
    han: [['한 책임', 'Han'], ['공정기술 파트장', 'Process lead'], { b: '#ddd6fe', s: '#f2c9a6', c: '#5b5f97', h: 1, hc: '#2c2f3e', g: 1 }],
    cha: [['차 선임', 'Cha'], ['포토 공정', 'Lithography'], { b: '#fde2c8', s: '#f5d0b0', c: '#c2683f', h: 2, hc: '#4a3428' }],
    seo: [['서 책임', 'Seo'], ['설비기술 파트장', 'Equipment lead'], { b: '#cfe3fb', s: '#e9bd98', c: '#3f6d9e', h: 3, hc: '#30343f' }],
    oh: [['오 반장', 'Oh'], ['생산 현장', 'Shift supervisor'], { b: '#c9ecf7', s: '#e8b993', suit: 1 }],
    gil: [['길 사원', 'Gil'], ['야간 오퍼레이터', 'Night operator'], { b: '#d8f0e4', s: '#f3cdab', suit: 1, eb: '#5a4334' }],
    yoon: [['윤 책임', 'Yoon'], ['수율 파트장', 'Yield lead'], { b: '#cdeedd', s: '#f4cfb0', c: '#2f7d62', h: 2, hc: '#2b2b33', g: 1 }],
    moon: [['문 선임', 'Moon'], ['품질보증', 'Quality assurance'], { b: '#fbe3ea', s: '#f0c4a2', c: '#a34c6b', h: 4, hc: '#3a2c2a' }],
    bae: [['배 책임', 'Bae'], ['설계 블록 리더', 'Block lead'], { b: '#fde0cc', s: '#eec09b', c: '#8a5a3b', h: 1, hc: '#4d4d55' }],
    noh: [['노 선임', 'Noh'], ['설계 검증', 'Verification'], { b: '#e3e4ea', s: '#f4ceb0', c: '#4b5563', h: 4, hc: '#241f2b', g: 1 }],
    min: [['민 대리', 'Min'], ['생산관리', 'Production control'], { b: '#fdf0c4', s: '#f1c7a4', c: '#9a7b1f', h: 3, hc: '#5b3d2c' }],
  };
  const HAIR = {
    1: (c) => `<path d="M13.5 21c-.8-8 4-12.500 10.800-12.500S35.300 13 34.500 21c-1.400-3.400-3-5-5-5.600-3.600 1.200-8 1.200-11.500.2-2 .8-3.400 2.400-4.500 5.400z" fill="${c}"/>`,
    2: (c) => `<path d="M12.500 33c-2-12 .5-24.500 11.500-24.500S37.500 21 35.500 33c-2.500 1-4.500.5-5-1l3-11c-3-1-6.500-3-8.500-5.500-2 3-6 5-10.500 5.500l3 11c-.5 1.500-2.500 2-5 1z" fill="${c}"/>`,
    3: (c) => `<path d="M13.300 21.500C11.500 12 17 8 24.500 8.200c5.500 0 9 2 10 6 .4 2.500.4 5 0 7.300-.8-2-1.400-3.600-2.400-5-4.500 1-10-.3-13.600-2.200-2 1.600-3.800 4-5.200 7.200z" fill="${c}"/>`,
    4: (c) => `<path d="M12.300 28c-1.500-12 3-19.700 11.700-19.700S37.200 16 35.700 28c-1 1.500-2.500 1.300-2.900.2l.7-8c-5.500.6-11.500-1.200-14.300-4.400-1 2-2.500 3.600-4.300 4.600l.6 7.600c-.4 1.200-2.200 1.500-3.200 0z" fill="${c}"/>`,
  };
  const eyes = (y) => `<circle cx="20" cy="${y}" r="1.250" fill="#2b2b33"/><circle cx="28" cy="${y}" r="1.250" fill="#2b2b33"/>`;
  const av = J.av = (k) => {
    if (k === 'me') return `<span class="dk-av me" aria-hidden="true">${W('나', 'Me')}</span>`;
    const a = WHO[k][2];
    return `<svg class="dk-av" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="${a.b}"/>` + (a.suit
      ? `<path d="M7 47c1-10 7-13.500 17-13.500S40 37 41 47a24 24 0 0 1-34 0z" fill="#fff"/><path d="M24 35v13" stroke="#cbd5e1" stroke-width="1.200"/><path d="M24 7.500C15 7.500 11.500 14 11.500 22S15.500 37 24 37s12.500-7 12.500-15S33 7.500 24 7.500z" fill="#fff" stroke="#cbd5e1"/><rect x="14.500" y="16.500" width="19" height="10" rx="5" fill="${a.s}"/><path d="M14.800 25h18.400v3.500c0 4-4.200 6-9.200 6s-9.200-2-9.200-6z" fill="#dceafa"/><path d="M17.500 18.800q2-1.200 4.200 0M26.300 18.800q2-1.200 4.200 0" stroke="${a.eb || '#3a3029'}" stroke-width="1.300" fill="none" stroke-linecap="round"/>${eyes(21.800)}`
      : `<path d="M8 45.500C9.500 37 15 34.500 24 34.500S38.500 37 40 45.500a24 24 0 0 1-32 0z" fill="${a.c}"/><path d="M19.500 30h9v5.500q-4.500 4-9 0z" fill="${a.s}"/><path d="M19.500 34.800l4.500 4.200 4.500-4.200 2 1-6.500 7-6.500-7z" fill="#fff" opacity=".9"/><ellipse cx="24" cy="22.500" rx="9.800" ry="11" fill="${a.s}"/>${HAIR[a.h](a.hc)}${eyes(23.500)}<path d="M21.300 28.300q2.700 2 5.400 0" stroke="#a8644a" stroke-width="1.300" fill="none" stroke-linecap="round"/>${a.g ? '<g fill="none" stroke="#3b3f4d" stroke-width="1.100"><rect x="16.300" y="21" width="6.600" height="5.200" rx="2.200"/><rect x="25.100" y="21" width="6.600" height="5.200" rx="2.200"/><path d="M22.900 23h2.200"/></g>' : ''}`) + '</svg>';
  };
  // 근무지 그림: 직무 묶음마다 한 장
  const R = (x, y, w, h, r, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${o ? ` opacity="${o}"` : ''}/>`;
  const SCN = {
    process: () => `${R(0, 0, 640, 190, 0, 'var(--s1)')}${R(0, 150, 640, 40, 0, 'var(--s2)')}${R(36, 20, 250, 84, 8, 'var(--s3)')}${[52, 112, 172, 232].map((x, k) => R(x, 44, 44, 60, 4, 'var(--s4)') + R(x + 8, 54, 28, 14, 3, 'var(--s5)') + `<circle class="${k === 1 ? 'dk-bl' : ''}" cx="${x + 22}" cy="36" r="4" fill="${k === 1 ? '#f59e0b' : '#34d399'}"/>`).join('')}<path d="M36 30h250" stroke="var(--s5)" stroke-width="3"/><g class="dk-mv">${R(60, 24, 26, 13, 3, 'var(--fa)')}</g>
      ${R(330, 24, 124, 78, 7, 'var(--s6)')}${R(337, 31, 110, 64, 3, 'var(--s7)')}<path d="M350 38h84v8h-84zM352 46h14l-2 38h-10zM378 46h14l-2 30h-10zM404 46h14l-2 38h-10z" fill="var(--s8)" opacity=".85"/><path d="M344 88h96" stroke="#34d399" stroke-width="3"/>
      ${R(470, 24, 124, 78, 7, 'var(--s6)')}${R(477, 31, 110, 64, 3, 'var(--s7)')}<path d="M486 84l18-16 16 6 20-28 20 10 20-14" fill="none" stroke="var(--fa)" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"/><path d="M486 52h94" stroke="#f87171" stroke-width="2" stroke-dasharray="5 4"/>
      ${R(384, 102, 16, 18, 0, 'var(--s5)')}${R(524, 102, 16, 18, 0, 'var(--s5)')}${R(300, 120, 320, 11, 4, 'var(--s9)')}${R(320, 131, 10, 50, 0, 'var(--s9)')}${R(590, 131, 10, 50, 0, 'var(--s9)')}${R(420, 111, 60, 7, 3, 'var(--s5)')}<path d="M308 120v-14h16v14z" fill="var(--fa)"/><path d="M324 109q8 0 8 4t-8 4" fill="none" stroke="var(--fa)" stroke-width="2.500"/>${R(562, 108, 40, 12, 2, 'var(--s8)')}`,
    field: () => `${R(0, 0, 640, 190, 0, 'var(--s1)')}<path d="M0 0h640v22H0z" fill="var(--s3)"/>${[40, 160, 280, 400, 520].map((x) => R(x, 5, 80, 9, 4, '#fff', .8)).join('')}<path d="M0 34h640" stroke="var(--s5)" stroke-width="5"/><g class="dk-mv">${R(80, 37, 40, 9, 3, 'var(--s6)')}${R(84, 46, 32, 24, 5, 'var(--fa)')}${R(90, 52, 20, 3, 1, '#fff', .7)}${R(90, 58, 20, 3, 1, '#fff', .7)}</g>${R(0, 158, 640, 32, 0, 'var(--s2)')}<path d="M0 170h640M80 158L50 190M200 158l-16 32M320 158v32M440 158l16 32M560 158l30 32" stroke="var(--s3)" stroke-width="1.500"/>
      ${[[24, 128], [168, 128], [476, 140]].map(([x, w], k) => R(x, 76, w, 86, 7, 'var(--s4)') + R(x + 10, 86, w - 62, 30, 4, 'var(--s7)') + `<path d="M${x + 16} 106l10-8 8 4 10-10 8 6" fill="none" stroke="#34d399" stroke-width="2.500"/>` + R(x + w - 42, 86, 30, 30, 15, 'var(--s5)') + R(x + w - 34, 94, 14, 14, 7, 'var(--s1)') + R(x + 10, 126, w - 20, 4, 2, 'var(--s5)') + R(x + 10, 136, w - 20, 4, 2, 'var(--s5)') + `<path d="M${x + 14} 76V62" stroke="var(--s5)" stroke-width="4"/><g class="${k === 1 ? 'dk-bl' : ''}">${R(x + 9, 48, 10, 14, 3, k === 1 ? '#ef4444' : '#34d399')}</g>`).join('')}
      <g transform="translate(352 60)"><path d="M12 110l4-62q22-14 44 0l4 62z" fill="#fff" stroke="#cbd5e1" stroke-width="1.500"/><path d="M38 52v56" stroke="#cbd5e1" stroke-width="1.500"/><path d="M38 0C25 0 21 9 21 20s6 21 17 21 17-10 17-21S51 0 38 0z" fill="#fff" stroke="#cbd5e1" stroke-width="1.500"/><rect x="25" y="13" width="26" height="12" rx="6" fill="#eec09b"/><path d="M25 23h26v5c0 6-6 9-13 9s-13-3-13-9z" fill="#dceafa"/><circle cx="33" cy="19" r="1.700" fill="#2b2b33"/><circle cx="43" cy="19" r="1.700" fill="#2b2b33"/><path d="M18 58L4 84l12 6 8-16" fill="#fff" stroke="#cbd5e1" stroke-width="1.500"/>${R(-6, 78, 30, 22, 3, 'var(--s6)')}${R(-3, 81, 24, 16, 2, 'var(--s7)')}</g>`,
    quality: () => `${R(0, 0, 640, 190, 0, 'var(--s1)')}${R(0, 152, 640, 38, 0, 'var(--s2)')}${R(34, 16, 190, 114, 9, 'var(--s6)')}${R(42, 24, 174, 98, 4, 'var(--s7)')}${(() => { let o = '<circle cx="98" cy="73" r="43" fill="var(--s8)" opacity=".18"/>'; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const r = Math.hypot(a, b); if (r < 4.7) o += `<rect x="${94.500 + a * 9}" y="${69.500 + b * 9}" width="7.500" height="7.500" rx="1.500" fill="${r > 3.700 && b > -2 ? '#f87171' : '#34d399'}" opacity="${r > 3.700 && b > -2 ? 1 : .55}"/>`; } return o; })()}${[0, 1, 2, 3].map((k) => R(156, 36 + k * 20, [50, 34, 44, 22][k], 9, 3, k ? 'var(--s8)' : '#f87171', k ? .5 : 1)).join('')}
      ${R(262, 24, 120, 74, 7, 'var(--s6)')}${R(269, 31, 106, 60, 3, 'var(--s7)')}<path d="M276 44h92M276 78h92" stroke="#f87171" stroke-width="1.500" stroke-dasharray="5 4"/><path d="M276 62l12-5 12 8 12-6 12 5 12-10 12-6 12-4 8-7" fill="none" stroke="var(--fa)" stroke-width="3"/>${R(314, 98, 16, 20, 0, 'var(--s5)')}
      <g transform="translate(424 22)">${R(0, 90, 84, 9, 4, 'var(--s6)')}<path d="M58 90V34q0-14-14-14" fill="none" stroke="var(--s6)" stroke-width="12"/>${R(24, 6, 22, 44, 5, 'var(--s5)')}${R(29, 50, 12, 16, 3, 'var(--s6)')}${R(12, 70, 46, 7, 3, 'var(--fa)')}<path d="M24 6l-6-14 16-4 6 14z" fill="var(--s6)"/></g>
      ${R(540, 78, 58, 40, 5, 'var(--s4)')}${[0, 1, 2, 3].map((k) => R(547, 84 + k * 8, 44, 4, 2, 'var(--s5)')).join('')}${R(240, 118, 380, 11, 4, 'var(--s9)')}${R(262, 129, 10, 52, 0, 'var(--s9)')}${R(588, 129, 10, 52, 0, 'var(--s9)')}`,
    design: () => `${R(0, 0, 640, 190, 0, 'var(--s1)')}${R(0, 152, 640, 38, 0, 'var(--s2)')}${R(30, 24, 92, 74, 6, 'var(--s3)')}<path d="M76 24v74M30 60h92" stroke="var(--s1)" stroke-width="4"/>${R(150, 14, 196, 100, 8, 'var(--s6)')}${R(158, 22, 180, 84, 4, '#0f172a')}<path d="M166 38h12V29h12v9h12v-9h12v9h12v-9h12v9h12v-9h12v9h12v-9h12v9h12v-9h12v9h10" fill="none" stroke="#94a3b8" stroke-width="2"/><path d="M166 58h34V48h48v10h82" fill="none" stroke="#34d399" stroke-width="2.500"/><path d="M166 76l4-6h44l4 6-4 6h-44zM218 76l4-6h60l4 6-4 6h-60zM286 76l4-6h40v12h-40z" fill="none" stroke="#fb923c" stroke-width="2"/><path d="M248 26v74" stroke="#f87171" stroke-width="2" stroke-dasharray="4 3"/>${R(166, 90, 60, 5, 2, '#475569')}${R(232, 90, 34, 5, 2, '#475569')}
      ${R(362, 14, 150, 100, 8, 'var(--s6)')}${R(370, 22, 134, 84, 4, '#0f172a')}${[0, 1, 2, 3, 4, 5, 6].map((k) => R(378 + [0, 8, 8, 16, 16, 8, 0][k], 30 + k * 10, [60, 82, 50, 70, 40, 24, 16][k], 5, 2, ['#c084fc', '#60a5fa', '#94a3b8', '#34d399', '#94a3b8', '#c084fc', '#c084fc'][k])).join('')}<rect class="dk-bl" x="400" y="90" width="4" height="9" fill="#fff"/>
      ${R(240, 114, 16, 14, 0, 'var(--s5)')}${R(429, 114, 16, 14, 0, 'var(--s5)')}${R(120, 128, 430, 11, 4, 'var(--s9)')}${R(142, 139, 10, 46, 0, 'var(--s9)')}${R(518, 139, 10, 46, 0, 'var(--s9)')}${R(290, 119, 80, 8, 3, 'var(--s5)')}<path d="M560 152c-4-30 2-52 18-66M562 118q-18-4-22-20 18 0 24 12M568 104q12-14 28-12-4 16-26 18" fill="#34d399" stroke="#10b981" stroke-width="3" stroke-linecap="round" fill-opacity=".5"/><path d="M546 146h34l-5 30h-24z" fill="var(--fa)" opacity=".8"/>`,
  };
  const scene = (f) => `<svg class="dk-sc" viewBox="0 0 640 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCN[f]()}</svg>`;
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  let D = null;
  const now = () => { const d = new Date(); return J.pad(d.getHours()) + ':' + J.pad(d.getMinutes()); };
  const bub = (m, same) => `<div class="dk-m${m.w === 'me' ? ' me' : ''}${same ? ' sm' : ''}">${av(m.w)}<div>${m.w === 'me' || same ? '' : `<small><b>${esc(P(WHO[m.w][0]))}</b> ${esc(P(WHO[m.w][1]))}</small>`}<p>${esc(m.t)}</p></div></div>`;
  const $ = (s) => D && D.el.querySelector(s);
  const full = (on) => document.body.classList.toggle('jx-full', on);
  const stepTo = (m) => { D.mode = m; D.el.dataset.m = m; const k = ['ask', 'work', 'report', 'done'].indexOf(m); D.el.querySelectorAll('.dk-st li').forEach((li, i) => { li.className = i < k ? 'ok' : i === k ? 'on' : ''; if (i === k) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); };
  function chat() {
    const el = $('.dk-th'); if (!el) return; el.innerHTML = D.msgs.map((m, k) => bub(m, k > 0 && D.msgs[k - 1].w === m.w)).join(''); el.scrollTop = el.scrollHeight;
    const u = $('.dk-mb u'); u.textContent = D.un || ''; u.hidden = !D.un;
  }
  function say(w, t, live) {
    D.msgs.push({ w, t, at: now() }); const wide = D.el.classList.contains('sh') || D.el.querySelector('.dk-chat').offsetParent !== null;
    if (live && !wide) { D.un++; const s = document.createElement('button'); s.type = 'button'; s.className = 'dk-toast'; s.innerHTML = av(w) + `<span><b>${esc(P(WHO[w][0]))}</b>${esc(t)}</span>`; s.onclick = () => { s.remove(); sheet(true); }; D.el.querySelectorAll('.dk-toast').forEach((x) => x.remove()); D.el.appendChild(s); J.timeout(() => s.remove(), 6500); }
    chat();
  }
  function sheet(on) { D.el.classList.toggle('sh', on); if (on) { D.un = 0; chat(); } }
  // 목록(업무함)으로
  function home() { const { id, host } = D; J.start(id, host, J.c); scrollTo(0, 0); }
  // 작업 이력 한 줄. 체험이 조치를 할 때마다 부른다(보고서에 시각과 함께 남는다)
  J.wlog = (t) => { if (!D || D.mode !== 'work') return; const L = D.log[D.log.length - 1], s = Math.round((Date.now() - D.t0) / 1000); if (L && L.t === t) L.n++; else D.log.push({ t, s, n: 1 }); };
  J.desk = (id, host) => {
    const job = J.job[id], f = (J.c.exps().find((x) => x.id === id) || {}).view || 'process';
    host.className = 'jx-root'; host.innerHTML = `<div class="dk dk-${f}" data-m="list"><div class="dk-bar"><button type="button" class="dk-x" data-x><i></i><span>${W('업무함', 'Inbox')}</span></button><b class="dk-t"></b><ol class="dk-st">${[W('의뢰', 'Request'), W('작업', 'Work'), W('보고', 'Report'), W('결과', 'Outcome')].map((x) => `<li><i></i>${x}</li>`).join('')}</ol><button type="button" class="dk-mb" data-mb aria-label="${W('메신저', 'Messages')}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H10l-4 4v-4H4z"/></svg><u hidden></u></button></div>
      <div class="dk-body"><div class="dk-main"><div class="dk-pane"></div><div class="jx-root dk-in"></div><div class="dk-after"></div></div><aside class="dk-chat" aria-label="${W('메신저', 'Messages')}"><header><b>${W('메신저', 'Messages')}</b><button type="button" class="jx-btn sm" data-cl>${W('닫기', 'Close')}</button></header><div class="dk-th" aria-live="polite"></div></aside></div></div>`;
    D = { id, host, job, f, el: host.firstElementChild, msgs: [], un: 0, log: [], mode: 'list' };
    J.root = $('.dk-in'); $('[data-x]').onclick = home; $('[data-mb]').onclick = () => sheet(!D.el.classList.contains('sh')); $('[data-cl]').onclick = () => sheet(false);
    $('.dk-in').addEventListener('click', (ev) => {   // job.auto 인 체험은 누른 단추를 그대로 적는다
      if (!D || D.mode !== 'work' || !D.job.auto) return; const b = ev.target.closest('button'); if (!b || b.disabled) return;
      const t = (b.dataset.log || b.innerText || '').split('\n')[0].trim(); if (t.length < 2 || t.length > 34 || !/[가-힣A-Za-z]{2}/.test(t)) return;
      J.wlog(t);
    }, true);
    J.onStop(() => { full(false); D = null; J._it = null; });
    J.exp[id](J.root);
  };
  const tl0 = J.tiles, sub0 = J.sub;
  J.sub = (t, a, b) => (D ? `<p class="jx-sub"><span>${e(t)}</span></p>` : sub0(t, a, b));
  J.tiles = (items) => {
    if (!D) return tl0(items);
    D.items = items; const job = D.job, n = items.length, d = items.filter((x) => x.sc != null).length, any = d > 0, li = (L) => L.map((x) => `<li>${esc(P(x))}</li>`).join('');
    return `<div class="dk-home"><section class="dk-seat">${scene(D.f)}<div class="bd"><small>${esc(P(job.tm))}</small><h3>${esc(P(job.r))}</h3><p>${esc(P(job.p))}</p><details${innerWidth > 900 ? ' open' : ''}><summary>${W('이 직무의 하루', 'A day in this job')}</summary><ol class="day">${job.day.map((x) => `<li><time>${x[0]}</time><span>${esc(P(x[1]))}</span></li>`).join('')}</ol><h4>${W('쓰는 화면과 장비', 'Tools you use')}</h4><ul class="tg">${li(job.sys)}</ul><h4>${W('함께 일하는 곳', 'Who you work with')}</h4><ul class="tg">${li(job.w)}</ul></details></div></section>
      <section class="dk-ib"><header><h3>${W('업무함', 'Inbox')}</h3><span>${W(`${n}건 중 ${d}건 처리`, `${d} of ${n} handled`)}</span></header>${items.map((x, i) => { const t = job.t[i], p = WHO[t.w]; return `<button type="button" class="jx-tile dk-r${x.sc != null ? ' done' : ''}" data-i="${x.i == null ? '' : x.i}" data-k="${x.k || ''}">${av(t.w)}<span class="tt"><small><b>${esc(P(p[0]))}</b><span>${esc(P(p[1]))}</span><time>${esc(P(t.d))}</time></small><strong>${t.s ? esc(P(t.s)) : e(x.t)}</strong><span class="pv">${esc(P(t.m[0]))}</span><em>${x.tag}</em></span>${x.sc != null ? `<i class="gr g${J.grade(x.sc)}">${J.grade(x.sc)}</i>` : `<i class="nw">${W('새 의뢰', 'New')}</i>`}</button>`; }).join('')}
      ${J.notes[D.id] ? `<button type="button" class="kx-nbtn" data-kxnote ${any ? '' : 'disabled'}><b>${W('면접 정리', 'Interview notes')}</b><span>${any ? W('이 체험으로 답할 수 있는 질문', 'Questions this practice helps you answer') : W('과제를 하나 마치면 열림', 'Opens after your first task')}</span></button>` : ''}</section></div>`;
  };
  // 체험 파일이 과제를 열 때 부른다. 근무 화면이 의뢰를 먼저 보여 주고, 시작하면 run 을 부른다
  J.task = (i, run, facts) => {
    if (!D || !D.job.t[i]) return false;
    const again = D.i === i && D.mode === 'done', t = D.job.t[i], it = (D.items || [])[i] || {};
    Object.assign(D, { i, run, t, facts: facts || [], log: [], pct: null, key: null, un: 0 }); D.title = t.s ? P(t.s) : J.T(it.t || ''); J._pct = null;
    if (!again) D.msgs = []; $('.dk-t').textContent = D.title; $('.dk-pane').innerHTML = ''; $('.dk-after').innerHTML = ''; J.root.innerHTML = ''; full(true); sheet(false); scrollTo(0, 0);
    if (again) work(); else ask(); return true;
  };
  function ask() {
    stepTo('ask'); const { t, job } = D, p = WHO[t.w], F = [[W('의뢰', 'From'), `${P(p[0])} · ${P(p[1])}`], [W('받는 사람', 'To'), P(job.r)], [W('기한', 'Due'), P(t.d)], ...D.facts, [W('넘길 것', 'Deliver'), P(t.o || job.o)]];
    $('.dk-pane').innerHTML = `<div class="dk-ask"><div class="l">${scene(D.f)}<div class="ms"></div></div><div class="dk-wo"><header><small>${W('업무 의뢰서', 'Work request')}</small><h2>${esc(D.title)}</h2></header><dl>${F.map((x) => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl><button type="button" class="jx-btn pri" data-st>${W('확인. 작업 시작', 'Got it. Start work')}</button><small class="fn">${W('인물, 장비, 수치는 학습용으로 꾸민 것', 'People, tools and numbers are made up for learning')}</small></div></div>`;
    const box = $('.ms'), L = t.m.map((m) => P(m)); let k = 0;
    const add = () => { if (!D || D.mode !== 'ask') return; box.querySelectorAll('.ty').forEach((x) => x.remove()); box.insertAdjacentHTML('beforeend', bub({ w: t.w, t: L[k] }, k++ > 0)); if (k < L.length) { box.insertAdjacentHTML('beforeend', `<div class="dk-m ty sm">${av(t.w)}<div><p><i></i><i></i><i></i></p></div></div>`); J.timeout(add, 900); } };
    if (calm()) while (k < L.length) add0(); else { box.innerHTML = `<div class="dk-m ty">${av(t.w)}<div><p><i></i><i></i><i></i></p></div></div>`; J.timeout(add, 500); }
    function add0() { box.insertAdjacentHTML('beforeend', bub({ w: t.w, t: L[k] }, k++ > 0)); }
    $('[data-st]').onclick = () => { L.forEach((x) => D.msgs.push({ w: t.w, t: x })); D.msgs.push({ w: 'me', t: W('확인했습니다. 바로 시작하겠습니다.', 'Got it. Starting now.') }); work(); };
  }
  function work() {
    stepTo('work'); $('.dk-pane').innerHTML = ''; chat(); D.t0 = Date.now(); scrollTo(0, 0); const run = D.run, i = D.i; run();
    if (!D.job.quiet) (D.job.tips || []).forEach((x, k) => J.timeout(() => { if (D && D.i === i && D.mode === 'work' && !D.msgs.some((m) => m.t === P(x[1]))) say(x[0], P(x[1]), true); }, 45000 + k * 70000));
  }
  const sc0 = J.score; J.score = (p, l) => { J._pct = p; return sc0(p, l); };
  // 점수가 저장되면 작업이 끝난 것이다: 보고로 넘어간다
  J.deskEnd = (id, before, after) => {
    if (!D || D.id !== id || D.mode !== 'work') return false;
    D.ended = Math.round((Date.now() - D.t0) / 1000); D.mode = 'end';
    J.timeout(() => { if (!D || D.mode !== 'end') return; D.pct = J._pct == null ? 0 : J._pct; D.key = Object.keys(after).find((k) => before[k] !== after[k]); const rq = J.load(id).rq || {}; if (D.t.q && !rq['t' + D.i]) report(); else done(); }, 0);
    return true;
  };
  function report() {
    stepTo('report'); const { t, job } = D, w = t.qw || job.ld || t.w, q = t.q, op = q.slice(1).map((x, k) => ({ x, k })), r = J.rng(D.i * 7919 + D.id.charCodeAt(0) * 31 + 5); for (let k = op.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [op[k], op[j]] = [op[j], op[k]]; }
    scrollTo(0, 0); const mine = W(`‘${D.title}’ 건 작업을 마쳤습니다. 결과를 정리해 보고드립니다.`, `Finished “${D.title}”. Here is my report.`);
    D.msgs.push({ w: 'me', t: mine }, { w, t: P(q[0]) }); chat();
    $('.dk-pane').innerHTML = `<div class="dk-rp"><header><small>${W('업무 보고', 'Reporting')}</small><h2>${W(`${P(WHO[w][0])}에게 보고`, `Report to ${P(WHO[w][0])}`)}</h2></header><div class="ms">${bub({ w: 'me', t: mine })}${bub({ w, t: P(q[0]) })}</div><div class="op" role="group" aria-label="${W('답 고르기', 'Choose a reply')}"><small>${W('어떻게 답할지 고르기', 'Choose your reply')}</small>${op.map((o) => `<button type="button" data-o="${o.k}">${esc(P(o.x[0]))}</button>`).join('')}</div></div>`;
    $('.op').onclick = (ev) => {
      const b = ev.target.closest('[data-o]'); if (!b) return; const k = +b.dataset.o, x = q[k + 1]; D.ans = k;
      D.msgs.push({ w: 'me', t: P(x[0]) }, { w, t: P(x[1]) }); const rq = Object.assign({}, J.load(D.id).rq), rn = Object.assign({}, J.load(D.id).rn); if (k === 0) rq['t' + D.i] = 1; if (rn['t' + D.i] == null) rn['t' + D.i] = k === 0 ? 1 : 0; J.save(D.id, { rq, rn }); chat();
      $('.op').remove(); $('.dk-rp .ms').insertAdjacentHTML('beforeend', bub({ w: 'me', t: P(x[0]) }) + bub({ w, t: P(x[1]) }) + (k ? `<div class="dk-bt"><b>${W('더 나은 답', 'A stronger reply')}</b><p>${esc(P(q[1][0]))}</p></div>` : ''));
      $('.dk-rp').insertAdjacentHTML('beforeend', `<button type="button" class="jx-btn pri" data-dn>${W('결과 확인', 'See the outcome')}</button>`); $('[data-dn]').onclick = done; $('[data-dn]').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
    };
  }
  const mmss = (s) => J.pad(Math.floor(s / 60)) + ':' + J.pad(s % 60);
  function done() {
    stepTo('done'); const { t, job } = D, good = D.pct >= 75, x = P(t.e[good ? 0 : 1]), w = t.ew || t.w, p = WHO[w], w2 = t.qw || job.ld || t.w; D.msgs.push({ w, t: x }); chat(); scrollTo(0, 0);
    $('.dk-pane').innerHTML = `<div class="dk-ot ${good ? 'ok' : 'ng'}">${av(w)}<div><small>${W('며칠 뒤, ', 'A few days later, ')}${esc(P(p[0]))}</small><p>${esc(x)}</p></div></div>`;
    const lg = D.log.slice(-16), th = J.c.theory && J.c.theory((J.c.exps().find((q) => q.id === D.id) || {}).main), rows = [[W('의뢰', 'Request'), `<p>${esc(P(t.m[0]))}</p>`],
      [W('작업 이력', 'Work log'), lg.length ? `<ol>${lg.map((l) => `<li><time>${mmss(l.s)}</time>${esc(l.t)}${l.n > 1 ? ` <em>×${l.n}</em>` : ''}</li>`).join('')}</ol>` : `<p>-</p>`],
      [W('결과', 'Result'), `<p>${W('평가', 'Grade')} ${J.grade(D.pct)} (${D.pct}) · ${W('작업 시간', 'Time')} ${mmss(D.ended)}</p>`], ...(t.q ? [[W('질의응답', 'Q&A'), `<p><b>${esc(P(t.q[0]))}</b><br>${esc(P(t.q[1][0]))}</p>`]] : []), [W('후속', 'Follow-up'), `<p>${esc(x)}</p>`]];
    $('.dk-after').innerHTML = `<section class="dk-dc"><header><div><small>${W('업무 보고서', 'Work report')}</small><h3>${esc(D.title)}</h3><p>${W('작성', 'By')} ${esc(P(job.r))} · ${W('보고', 'To')} ${esc(P(WHO[w2][0]))}</p></div><span class="sp ${good ? 'ok' : 'ng'}">${good ? W('승인', 'Approved') : W('보완', 'Revise')}</span></header><dl>${rows.map((r) => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl><div class="kx-row"><button type="button" class="jx-btn" data-dc>${W('보고서 복사', 'Copy report')}</button>${th ? `<button type="button" class="jx-btn" data-th>${W('관련 이론', 'Theory')}: ${esc(J.T(th.title))}</button>` : ''}<button type="button" class="jx-btn" data-hm>${W('업무함으로', 'Back to inbox')}</button></div></section>`;
    $('[data-hm]').onclick = home; const b = $('[data-dc]'); if (th) $('[data-th]').onclick = () => J.c.openTheory(th.id);
    b.onclick = () => { const tx = W('업무 보고서', 'Work report') + ' - ' + D.title + '\n\n' + [...D.el.querySelectorAll('.dk-dc dl>div')].map((q) => '[' + q.querySelector('dt').textContent + ']\n' + q.querySelector('dd').innerText.trim()).join('\n\n') + '\n\n' + W('학습용 시뮬레이션 기록', 'Learning simulation record'), f = (ok) => { b.textContent = ok ? W('복사됨', 'Copied') : W('복사 실패', 'Could not copy'); J.timeout(() => { b.textContent = W('보고서 복사', 'Copy report'); }, 1600); }; try { navigator.clipboard.writeText(tx).then(() => f(true), () => f(false)); } catch (er) { f(false); } };
    J.noteCard(D.id);
  }
  J.noteHost = () => (D && D.mode !== 'list' ? $('.dk-after') : null);
  J.css('jx-desk', `
.dk{--fa:#6d28d9;--fb:#f3effe;--s1:#eef1f8;--s2:#dfe4ef;--s3:#d3dbea;--s4:#fff;--s5:#b9c4d8;--s6:#56627c;--s7:#f8fafc;--s8:#8fb0dd;--s9:#c9a98a;--pt-acc:var(--fa);--pt-accbg:var(--fb)}
.dk-field{--fa:#0369a1;--fb:#e6f4fc;--s1:#eaf5fa;--s2:#d7e8f0;--s3:#c4dbe6}.dk-quality{--fa:#047857;--fb:#e5f7ef;--s1:#ecf6f1;--s2:#d9eae1;--s3:#cbe0d6}.dk-design{--fa:#c2410c;--fb:#fdefe6;--s1:#faf3ec;--s2:#eee2d5;--s3:#dbe8f3}
html.dark .dk{--fa:#a78bfa;--fb:#251f45;--s1:#182036;--s2:#121829;--s3:#25304b;--s4:#33405f;--s5:#4b5a7d;--s6:#0b1120;--s7:#1d2942;--s8:#6f94c9;--s9:#5e4c40}html.dark .dk-field{--fa:#38bdf8;--fb:#0f2c41}html.dark .dk-quality{--fa:#34d399;--fb:#0d3227}html.dark .dk-design{--fa:#fb923c;--fb:#3a2313}
.dk-av{flex:none;width:2.5rem;height:2.5rem;border-radius:50%;display:block}.dk-av.me{display:grid;place-items:center;background:var(--fa);color:#fff;font-size:.8rem;font-weight:800}html.dark .dk-av.me{color:#0a1020}
.dk-sc{display:block;width:100%;height:auto}.dk-bl{animation:jxBlink 1.200s infinite}.dk-mv{animation:dkMv 14s ease-in-out infinite alternate}@keyframes dkMv{to{transform:translateX(130px)}}
.dk-field .dk-mv{animation-duration:20s}.dk-field .dk-mv{--x:420px;animation-name:dkMv2}@keyframes dkMv2{to{transform:translateX(420px)}}
.dk-bar,.dk-chat{display:none}
.dk-home{display:grid;gap:1.4rem;align-items:start}@media(min-width:900px){.dk-home{grid-template-columns:20rem minmax(0,1fr);gap:1.8rem}}
.dk-seat{border:1px solid var(--pt-line);border-radius:1.2rem;overflow:hidden;background:var(--pt-card)}.dk-seat .bd{padding:1rem 1.1rem 1.1rem}.dk-seat small{font-size:.78rem;font-weight:700;color:var(--fa)}.dk-seat h3{font-size:1.2rem;font-weight:800;letter-spacing:-.02em;color:var(--pt-ink)}.dk-seat p{margin-top:.35rem;font-size:.9rem;line-height:1.7;color:var(--pt-sub)}
.dk-seat summary{margin-top:.8rem;padding-top:.8rem;border-top:1px solid var(--pt-line);font-size:.9rem;font-weight:800;cursor:pointer;color:var(--pt-ink)}.dk-seat .day{margin:.6rem 0 0;padding:0;list-style:none}.dk-seat .day li{position:relative;display:grid;grid-template-columns:2.8rem 1fr;gap:.9rem;padding:0 0 .75rem;font-size:.86rem;line-height:1.55;color:var(--pt-sub)}.dk-seat .day time{font-weight:800;font-variant-numeric:tabular-nums;color:var(--pt-ink)}.dk-seat .day li::before{content:'';position:absolute;left:3.120rem;top:.45rem;width:.42rem;height:.42rem;border-radius:50%;background:var(--fa)}.dk-seat .day li:not(:last-child)::after{content:'';position:absolute;left:3.300rem;top:1rem;bottom:-.3rem;width:1px;background:var(--pt-line)}.dk-seat .day span{padding-left:.35rem}
.dk-seat h4{margin-top:.5rem;font-size:.78rem;font-weight:800;color:var(--pt-mute)}.dk-seat .tg{display:flex;flex-wrap:wrap;gap:.3rem;margin:.35rem 0 .5rem;padding:0;list-style:none}.dk-seat .tg li{padding:.22rem .6rem;border-radius:.5rem;background:var(--pt-soft);font-size:.8rem;font-weight:700;color:var(--pt-sub)}
.dk-ib header{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:.5rem}.dk-ib h3{font-size:1.1rem;font-weight:800;color:var(--pt-ink)}.dk-ib header span{font-size:.84rem;font-weight:700;color:var(--pt-mute);font-variant-numeric:tabular-nums}
.dk-r.jx-tile{width:100%;align-items:flex-start;gap:.85rem;padding:1rem .3rem;border:0;border-top:1px solid var(--pt-line);border-radius:0;background:none}.dk-r.jx-tile:hover{transform:none;box-shadow:none;background:var(--pt-soft)}.dk-r .tt{flex:1;min-width:0;display:block}.dk-r small{display:flex;gap:.35rem;font-size:.8rem;color:var(--pt-mute)}.dk-r small{white-space:nowrap}.dk-r small span{min-width:0;overflow:hidden;text-overflow:ellipsis}.dk-r small b{color:var(--pt-sub);font-weight:800}.dk-r time{margin-left:auto;white-space:nowrap;font-weight:700}.dk-r strong{display:block;margin-top:.1rem;font-size:1.02rem;font-weight:800;line-height:1.4;color:var(--pt-ink)}.dk-r.done strong{color:var(--pt-sub)}.dk-r .pv{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:.15rem;font-size:.88rem;line-height:1.6;color:var(--pt-sub)}.dk-r em{display:block;margin-top:.35rem;font-style:normal;font-size:.76rem;font-weight:700;color:var(--pt-mute)}
.dk-r .gr,.dk-r .nw{flex:none;align-self:center;font-style:normal;font-weight:800}.dk-r .nw{font-size:.76rem;padding:.25rem .55rem;border-radius:.5rem;background:var(--fb);color:var(--fa)}.dk-r .gr{width:2.1rem;height:2.1rem;border-radius:50%;display:grid;place-items:center;font-size:.9rem;color:#fff;background:#94a3b8}.dk-r .gr.gS{background:#d97706}.dk-r .gr.gA{background:#059669}.dk-r .gr.gB{background:#2563eb}
body.jx-full{background:#eef2f7}html.dark body.jx-full{background:#0a101f}body.jx-full>header,body.jx-full footer,body.jx-full #mTabs,body.jx-full #view-jx-run>.back-link,body.jx-full #jxGuideBtn{display:none!important}body.jx-full{padding-bottom:0!important}body.jx-full main{max-width:none;padding:0}body.jx-full #view-jx-run{max-width:none;animation:none;transform:none}
body.jx-full .dk-bar{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:.9rem;height:3.4rem;padding:0 1rem;padding-top:env(safe-area-inset-top);box-sizing:content-box;background:var(--pt-card);border-bottom:1px solid var(--pt-line)}
.dk-x{display:inline-flex;align-items:center;gap:.45rem;flex:none;min-height:2.6rem;padding:0 .3rem;border:0;background:none;font:inherit;font-size:.88rem;font-weight:800;color:var(--pt-sub);cursor:pointer}.dk-x i{width:.55rem;height:.55rem;border-left:2px solid;border-bottom:2px solid;transform:rotate(45deg)}
.dk-t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.98rem;font-weight:800;color:var(--pt-ink)}
.dk-st{display:flex;gap:1.2rem;margin:0;padding:0;list-style:none;font-size:.82rem;font-weight:700;color:var(--pt-mute)}.dk-st li{display:flex;align-items:center;gap:.4rem}.dk-st i{width:.6rem;height:.6rem;border-radius:50%;border:2px solid var(--pt-mute);opacity:.6}.dk-st .ok i,.dk-st .on i{background:var(--fa);border-color:var(--fa);opacity:1}.dk-st .on{color:var(--pt-ink);font-weight:800}
.dk-mb{position:relative;display:grid;place-items:center;flex:none;width:2.6rem;height:2.6rem;border:0;border-radius:.8rem;background:var(--pt-soft);color:var(--pt-sub);cursor:pointer}.dk-mb u{position:absolute;top:-.2rem;right:-.2rem;min-width:1.15rem;height:1.15rem;padding:0 .25rem;border-radius:.6rem;background:#dc2626;color:#fff;font-size:.7rem;font-weight:800;line-height:1.15rem;text-align:center;text-decoration:none}.dk-mb u[hidden]{display:none}
body.jx-full .dk-body{display:block}body.jx-full .dk-main{min-width:0;padding:1rem;width:100%;max-width:84rem;margin:0 auto;box-sizing:border-box}
body.jx-full .dk-in .jx-hd{display:none}body.jx-full .dk .jx-stage{scroll-margin-top:4.2rem}.dk[data-m=ask] .dk-in,.dk[data-m=report] .dk-in,.dk[data-m=list] .dk-pane{display:none}
.dk-m{display:flex;gap:.6rem;align-items:flex-start;margin-top:.8rem;animation:jxIn .22s ease-out}.dk-m small{display:block;margin-bottom:.2rem;font-size:.76rem;color:var(--pt-mute)}.dk-m small b{color:var(--pt-sub)}.dk-m p{display:inline-block;margin:0;padding:.65rem .85rem;border-radius:.3rem 1rem 1rem 1rem;background:var(--pt-card);border:1px solid var(--pt-line);font-size:.94rem;line-height:1.65;color:var(--pt-ink)}.dk-m.me{flex-direction:row-reverse}.dk-m.me>div{text-align:right}.dk-m.me p{text-align:left;border-radius:1rem .3rem 1rem 1rem;background:var(--fb);border-color:transparent}.dk-m>div{min-width:0;max-width:34rem}
.dk-m.ty p{display:inline-flex;gap:.25rem;padding:.85rem}.dk-m.ty i{width:.4rem;height:.4rem;border-radius:50%;background:var(--pt-mute);animation:jxBlink 1s infinite}.dk-m.ty i+i{animation-delay:.2s}.dk-m.ty i+i+i{animation-delay:.4s}
.dk-ask{display:grid;gap:1.2rem;max-width:66rem;margin:0 auto}@media(min-width:860px){.dk-ask{grid-template-columns:minmax(0,1fr) 22rem;gap:1.6rem;padding-top:1.4rem}}.dk-ask .l>.dk-sc{border-radius:1.2rem}.dk-ask .ms{min-height:9rem;padding-top:.3rem}
.dk-wo{align-self:start;padding:1.2rem;border-radius:1.2rem;background:var(--pt-card);border:1px solid var(--pt-line);border-top:.35rem solid var(--fa)}.dk-wo header small,.dk-rp header small,.dk-dc header small{font-size:.8rem;font-weight:800;color:var(--fa)}.dk-wo h2,.dk-rp h2{margin:.1rem 0 .7rem;font-size:1.3rem;font-weight:800;letter-spacing:-.02em;line-height:1.35;color:var(--pt-ink)}.dk-wo dl{margin:0 0 1rem}.dk-wo dl div{display:grid;grid-template-columns:5.2rem 1fr;gap:.6rem;padding:.5rem 0;border-top:1px solid var(--pt-line);font-size:.9rem;line-height:1.5}.dk-wo dt{font-weight:700;color:var(--pt-mute)}.dk-wo dd{margin:0;font-weight:700;color:var(--pt-ink)}.dk-wo .jx-btn,.dk-rp>.jx-btn{width:100%;min-height:3rem;font-size:.95rem}.dk-wo .fn{display:block;margin-top:.6rem;font-size:.76rem;color:var(--pt-mute)}
.dk-rp{max-width:44rem;margin:0 auto;padding:1rem 0}.dk-rp .op{margin-top:1.4rem;padding-top:1rem;border-top:1px solid var(--pt-line)}.dk-rp .op>small{font-size:.82rem;font-weight:700;color:var(--pt-mute)}.dk-rp .op button{display:block;width:100%;margin-top:.55rem;padding:.9rem 1rem;border-radius:1rem;border:1.500px solid var(--pt-line);background:var(--pt-card);text-align:left;font:inherit;font-size:.95rem;font-weight:700;line-height:1.55;color:var(--pt-ink);cursor:pointer}.dk-rp .op button:hover{border-color:var(--fa)}.dk-rp>.jx-btn{margin-top:1.4rem}.dk-bt{margin:1rem 0 0;padding:.8rem 1rem;border-radius:1rem;background:var(--fb);font-size:.92rem;line-height:1.65;color:var(--pt-ink)}.dk-bt b{font-size:.8rem;color:var(--fa)}
.dk-ot{display:flex;gap:.9rem;align-items:flex-start;margin-bottom:1rem;padding:1.1rem 1.2rem;border-radius:1.2rem;background:var(--jx-okbg);color:var(--pt-ink)}.dk-ot.ng{background:var(--jx-wnbg)}.dk-ot small{font-size:.8rem;font-weight:800;color:var(--jx-okfg)}.dk-ot.ng small{color:var(--jx-wnfg)}.dk-ot p{margin-top:.15rem;font-size:1.02rem;font-weight:700;line-height:1.6}
.dk-dc{margin-top:1.2rem;padding:1.3rem 1.2rem;border-radius:.4rem;background:var(--pt-card);border:1px solid var(--pt-line);box-shadow:0 10px 30px -22px rgba(15,23,42,.5)}.dk-dc header{display:flex;justify-content:space-between;gap:1rem;padding-bottom:.9rem;border-bottom:2px solid var(--pt-ink)}.dk-dc h3{font-size:1.2rem;font-weight:800;color:var(--pt-ink)}.dk-dc header p{font-size:.84rem;color:var(--pt-mute)}.dk-dc .sp{flex:none;align-self:center;padding:.35rem .7rem;border:2.500px solid #059669;border-radius:.4rem;color:#059669;font-weight:900;font-size:1rem;transform:rotate(-7deg)}.dk-dc .sp.ng{color:#d97706;border-color:#d97706}
.dk-dc dl{margin:0}.dk-dc dl>div{display:grid;grid-template-columns:5.5rem 1fr;gap:.8rem;padding:.75rem 0;border-bottom:1px solid var(--pt-line);font-size:.92rem;line-height:1.65}.dk-dc dt{font-weight:800;color:var(--pt-ink)}.dk-dc dd{margin:0;color:var(--pt-sub)}.dk-dc ol{margin:0;padding:0;list-style:none;columns:2 14rem;column-gap:1.5rem}.dk-dc li{break-inside:avoid;padding-left:3.4rem;text-indent:-3.4rem}.dk-dc time{display:inline-block;width:3.4rem;text-indent:0;font-variant-numeric:tabular-nums;color:var(--pt-mute)}.dk-dc em{font-style:normal;font-weight:800;color:var(--fa)}@media(max-width:560px){.dk-dc dl>div{grid-template-columns:1fr;gap:.1rem}}
.dk-toast{position:fixed;left:.7rem;right:.7rem;top:calc(3.900rem + env(safe-area-inset-top));z-index:30;display:flex;gap:.7rem;align-items:center;padding:.7rem .9rem;border:1px solid var(--pt-line);border-radius:1.1rem;background:var(--pt-card);box-shadow:0 14px 34px -14px rgba(15,23,42,.45);text-align:left;font:inherit;color:var(--pt-ink);cursor:pointer;animation:jxIn .25s ease-out}.dk-toast span{font-size:.88rem;line-height:1.5}.dk-toast b{display:block;font-size:.78rem;color:var(--pt-mute)}
.dk.sh .dk-chat{position:fixed;inset:auto 0 0 0;z-index:40;display:flex;flex-direction:column;max-height:72vh;border-radius:1.3rem 1.3rem 0 0;background:var(--pt-soft);box-shadow:0 -20px 50px -20px rgba(15,23,42,.5);animation:jxIn .2s ease-out}.dk-chat header{display:flex;align-items:center;justify-content:space-between;padding:.9rem 1rem .5rem;font-size:.95rem;color:var(--pt-ink)}.dk-th{overflow:auto;padding:0 1rem 1.2rem;overscroll-behavior:contain}
@media(min-width:1200px){body.jx-full .dk[data-m=work] .dk-body,body.jx-full .dk[data-m=done] .dk-body{display:grid;grid-template-columns:minmax(0,1fr) 20rem}body.jx-full .dk[data-m=work] .dk-chat,body.jx-full .dk[data-m=done] .dk-chat{position:sticky;inset:auto;top:3.4rem;height:calc(100vh - 3.4rem);max-height:none;display:flex;flex-direction:column;border-left:1px solid var(--pt-line);border-radius:0;background:var(--pt-soft);box-shadow:none}.dk-chat [data-cl],.dk-mb{display:none}.dk-chat .dk-av{width:2rem;height:2rem}.dk-chat .dk-m p{font-size:.88rem;padding:.55rem .75rem}}
@media(max-width:760px){.dk-st{gap:.3rem;font-size:0}.dk-st li{gap:0}.dk-bar{gap:.6rem!important}.dk-x span{display:none}.dk-x{width:2.4rem;justify-content:center}body.jx-full .dk-main{padding:.8rem .8rem 3rem}.dk-ask .l>.dk-sc{border-radius:1rem}.dk-ask{gap:1rem}.dk-m p{font-size:.95rem}}
.dk-m.sm{margin-top:.35rem}.dk-m.sm>.dk-av{visibility:hidden;height:0}
.dk-th .dk-m{animation:none}
.jx-root .eda{--jx-bg:#0d1322;--jx-p1:#131b2e;--jx-p2:#1b2540;--jx-ln:rgba(255,255,255,.11);--jx-tx:#e5ebf7;--jx-mu:#8fa0bd;--jx-sub:#cbd5e1;--jx-ok:#34d399;--jx-wn:#fbbf24;--jx-bd:#f87171;--jx-ac:#60a5fa;--jx-pu:#a78bfa;--jx-okbg:#06301f;--jx-okln:#065f46;--jx-okfg:#4ade80;--jx-bdbg:#3b1217;--jx-bdln:#7f1d1d;--jx-bdfg:#fca5a5;--jx-wnbg:#3a2a08;--jx-wnln:#78350f;--jx-wnfg:#fcd34d;--jx-ffbg:#1b2540;--jx-ffln:#33415f;--jx-hi:#1c3157;--jx-num:#7dd3fc;--jx-hov:rgba(255,255,255,.035);--jx-sel:rgba(96,165,250,.16);background:var(--jx-bg);color:var(--jx-tx);border-color:#26324e}
.eda .jx-btn{background:transparent;border-color:rgba(255,255,255,.25);color:#e5ebf7}
`);
})();
/* ===== 현장 직무 체험 1: 알람 대응 콘솔 ===== */
JX.reg('alarm', (root) => {
  const J = window.JX, e = J.e, T = J.T, esc = J.esc;
  J.css('jx-alarm', `
.al-top{display:flex;align-items:center;gap:.6rem;padding:.55rem .8rem;background:var(--jx-p1);border-bottom:1px solid var(--jx-ln);flex-wrap:wrap}
.al-top b{font-size:.9rem}.al-top .al-clk{margin-left:auto;font-size:1rem;font-weight:800;color:var(--jx-sub)}
.al-chip{font-size:.68rem;font-weight:900;letter-spacing:.06em;padding:.18rem .55rem;border-radius:.4rem;border:1px solid}
.al-chip.RUN{color:var(--jx-okfg);border-color:var(--jx-okln);background:var(--jx-okbg)}.al-chip.DOWN{color:var(--jx-bdfg);border-color:var(--jx-bdln);background:var(--jx-bdbg)}.al-chip.HOLD{color:var(--jx-wnfg);border-color:var(--jx-wnln);background:var(--jx-wnbg)}.al-chip.IDLE{color:var(--jx-sub);border-color:var(--jx-ffln);background:var(--jx-ffbg)}
.al-gs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.45rem;padding:.6rem .7rem}
@media(max-width:560px){.al-gs{grid-template-columns:repeat(4,minmax(0,1fr));gap:.3rem;padding:.45rem}.al-g{padding:.3rem .35rem}.al-g b{font-size:.98rem}.al-g em{display:none}.al-g svg{height:16px}.al-g span{font-size:.58rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.al-pn{min-height:3.8rem;max-height:5.8rem}.al-top{padding:.4rem .6rem}.al-mid{padding:0 .45rem .45rem}}
.al-g{background:var(--jx-p1);border:1px solid var(--jx-ln);border-radius:.7rem;padding:.4rem .55rem;transition:border-color .2s,background .2s}
.al-g.warn{border-color:var(--jx-wnln);background:var(--jx-wnbg)}.al-g.bad{border-color:var(--jx-bd);background:var(--jx-bdbg);animation:jxBlink 1s infinite}
.al-g span{display:block;font-size:.64rem;font-weight:700;color:var(--jx-mu)}.al-g b{font-size:1.15rem;font-weight:800}.al-g em{font-style:normal;font-size:.62rem;color:var(--jx-mu);margin-left:.2rem}
.al-g svg{display:block;width:100%;height:24px;margin-top:.15rem}
.al-mid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:.5rem;padding:0 .7rem .6rem}
@media(max-width:560px){.al-mid{grid-template-columns:minmax(0,1fr)}}
.al-pn{background:var(--jx-p1);border:1px solid var(--jx-ln);border-radius:.7rem;min-height:9.2rem;max-height:13rem;overflow:auto}
.al-pn h4{position:sticky;top:0;margin:0;padding:.3rem .6rem;font-size:.66rem;font-weight:800;color:var(--jx-mu);background:var(--jx-p2);letter-spacing:.05em}
.al-r{display:flex;gap:.45rem;align-items:flex-start;padding:.38rem .6rem;border-top:1px solid var(--jx-ln);font-size:.78rem;line-height:1.4;cursor:pointer;animation:jxIn .2s}
.al-r:hover{background:var(--jx-hov)}.al-r.new i{animation:jxBlink .8s infinite}.al-r.sel{outline:2px solid var(--jx-ac);outline-offset:-2px;background:var(--jx-sel)}
.al-r time{color:var(--jx-mu);font-size:.7rem;white-space:nowrap}.al-r i{width:.55rem;height:.55rem;border-radius:50%;margin-top:.3rem;flex:none}
.al-r.warn i{background:var(--jx-wn)}.al-r.alm i{background:#fb923c}.al-r.emo i{background:#ef4444}.al-r.sys i{background:#64748b}
.al-r.gone{opacity:.45;text-decoration:line-through}.al-r small{display:block;color:var(--jx-bdfg);font-weight:700}
.al-m{padding:.4rem .6rem;border-top:1px solid var(--jx-ln);font-size:.78rem;line-height:1.5;animation:jxIn .2s}.al-m b{display:block;font-size:.66rem;color:var(--jx-ac);font-weight:800}
.al-lot{display:flex;gap:.5rem;align-items:center;padding:.5rem .8rem;background:var(--jx-p1);border-top:1px solid var(--jx-ln);font-size:.78rem;color:var(--jx-sub)}.al-lot svg{flex:none}
.al-q{font-size:.95rem;font-weight:800;line-height:1.55;margin:.2rem 0 .5rem;color:var(--pt-ink)}
.al-cd{height:.3rem;border-radius:.2rem;background:var(--pt-soft,#f1f5f9);overflow:hidden;margin:.2rem 0 .6rem}.al-cd i{display:block;height:100%;background:#ef4444;transition:width .25s linear}
.al-room{border:1px solid var(--jx-ln);border-radius:.85rem;background:var(--jx-p1);padding:.2rem;overflow:hidden}.al-room svg{display:block;width:100%;height:auto;touch-action:manipulation;user-select:none}
.al-room [data-a]{cursor:pointer;outline:none}.al-room .hit{fill:transparent;stroke:transparent;stroke-width:1.6}.al-room [data-a]:hover .hit,.al-room [data-a]:focus-visible .hit{stroke:var(--jx-ac)}
.al-room [data-a].bad .hit{fill:var(--jx-bdbg);stroke:var(--jx-bd)}.al-room [data-a].on .hit{fill:var(--jx-okbg);stroke:var(--jx-ok)}.al-room [data-a].off{cursor:default}.al-room [data-a]:active:not(.off) .ob{transform:translateY(1px)}
.al-room text{font-size:10.5px;font-weight:800;fill:var(--jx-tx);text-anchor:middle;pointer-events:none}.al-room text.dim{fill:var(--jx-mu);font-size:8.5px}
.al-room .wl{fill:#e6eef6}.al-room .fl{fill:#d5e0eb}.al-room .jn{stroke:#b9c8d9;stroke-width:1.2;fill:none}html.dark .al-room .wl{fill:#16213a}html.dark .al-room .fl{fill:#0f182c}html.dark .al-room .jn{stroke:#2b3b5c}
.al-room .tg{fill:var(--jx-p1);stroke:var(--jx-ln);pointer-events:none}.al-room [data-a]:hover .tg{stroke:var(--jx-ac)}.al-room .hk{fill:#111827;font-size:9px}.al-room .mt{fill:#94a3b8;font-size:8.5px}.al-room .wh{fill:#fff;font-size:10px;letter-spacing:.08em}.al-room text.nm{fill:#475569;font-size:10px}.al-bk{animation:jxBlink .7s infinite}.al-gas{animation:jxBlink 1.6s infinite}
.al-room [data-a] .hit{fill:transparent}
@media(min-width:900px){body.jx-full .jx-two:has(#alStage){grid-template-columns:minmax(0,1fr) minmax(0,1.05fr)}}
.al-say{margin:.5rem 0;padding:.55rem .7rem;border-radius:.75rem;border:1px dashed var(--pt-line);font-size:.78rem;line-height:1.6}.al-say b{display:block;font-size:.66rem;color:var(--pt-acc)}.al-say ol{margin:.2rem 0 0;padding-left:1.15rem;list-style:decimal}.al-say p{margin:.15rem 0 0;color:var(--pt-mute)}
.al-fm h5{margin:0 0 .3rem;font-size:.84rem;font-weight:800}.al-ch{display:flex;flex-direction:column;gap:.3rem;margin:.4rem 0}
.al-c{display:flex;gap:.5rem;align-items:flex-start;text-align:left;padding:.5rem .65rem;border-radius:.7rem;border:1px solid var(--pt-line);background:var(--pt-card);cursor:pointer;font:inherit;font-size:.8rem;line-height:1.45;color:inherit}
.al-c i{flex:none;width:1.05rem;height:1.05rem;border-radius:.3rem;border:2px solid var(--pt-mute);margin-top:.1rem;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-style:normal;color:#fff}
.al-c.on{border-color:var(--pt-acc);background:var(--pt-accbg)}.al-c.on i{background:var(--pt-acc);border-color:var(--pt-acc)}html.dark .al-c.on i{color:#0a1020}
.al-c.ok{border-color:#10b981;background:#ecfdf5}.al-c.ng{border-color:#f87171;background:#fef2f2}html.dark .al-c.ok{background:#052e22}html.dark .al-c.ng{background:#3b1217}
.al-fb{margin:.4rem 0;padding:.6rem .75rem;border-radius:.75rem;background:var(--pt-soft);font-size:.8rem;line-height:1.6}
.al-sum{display:flex;flex-direction:column;gap:.5rem;margin:.6rem 0}.al-sr{display:flex;gap:.6rem;padding:.65rem .8rem;border-radius:.8rem;border:1px solid var(--pt-line);background:var(--pt-card);font-size:.82rem;line-height:1.55}
.al-sr b{flex:none;width:1.4rem;height:1.4rem;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:.78rem;background:#10b981}.al-sr.l b{background:#f59e0b}.al-sr.x b{background:#ef4444}
.al-sr em{display:block;font-style:normal;font-size:.72rem;color:var(--pt-mute);margin-top:.15rem}
.al-anchor{scroll-margin-top:3.8rem}
@media(max-width:560px){.al-mid .al-pn{min-height:3.6rem;max-height:5.2rem}.al-gs .al-g{padding:.25rem .35rem}.al-gs .al-g svg{height:14px;margin-top:0}.al-gs .al-g b{font-size:.95rem}#alStage .al-lot{padding:.25rem .6rem}#alStage .al-lot svg{width:20px;height:20px}#alSide{padding:.65rem .7rem}#alSide .al-q{margin:.1rem 0 .35rem}#alSide .al-cd{margin:.1rem 0 .35rem}}
.al-brief{padding:1.2rem 1.1rem;display:flex;flex-direction:column;gap:.7rem;min-height:18rem;justify-content:center}.al-brief h3{margin:0;font-size:1.15rem;font-weight:800}.al-brief p{margin:0;font-size:.9rem;line-height:1.7;color:var(--jx-sub)}
.al-brief .jx-btn{align-self:flex-start}
`);
  const GD = {
    etch: [{ n: '압력', u: 'mTorr', b: 40, d: 1, w: 5, x: 10 }, { n: 'RF 반사', u: 'W', b: 3, d: 1, w: 6, x: 14 }, { n: '냉각수 유량', u: 'L/min', b: 8, d: 1, w: -1.5, x: -3 }, { n: '챔버 온도', u: '℃', b: 60, d: 0, w: 6, x: 12 }],
    gas: [{ n: '가스 농도', u: 'ppm', b: 0.2, d: 1, w: 2, x: 5 }, { n: '배기 압력', u: 'Pa', b: 120, d: 0, w: -25, x: -50 }, { n: '가스 유량', u: 'sccm', b: 100, d: 0, w: 15, x: 30 }, { n: '캐비닛 온도', u: '℃', b: 24, d: 0, w: 4, x: 8 }],
  };
  // 장비 앞에서 손댈 수 있는 것 [id, 이름, 무엇을 만지는지]
  const ACT = [
    ['evac', '비상 대피', '비상 정지 버튼과 비상구'], ['log', '일지 기록', '장비 일지'], ['hold', '로트 홀드', 'MES 단말'],
    ['call', '엔지니어 호출', '전화기'], ['esc', '상급자 보고', '상급자 자리'], ['reset', '알람 해제', '장비 패널의 해제 버튼'],
    ['resume', '재가동', '장비 패널의 시작 버튼'], ['bypass', '인터락 우회', '인터락 키 스위치'], ['wait', '지켜보기', '장비 화면과 창'],
  ];
  const FORM_T = { log: '장비 일지에 적기', call: '전화로 전하기', esc: '상급자에게 말하기', resume: '시작 버튼 누르기 전 확인' };
  /* 장비 앞 그림. 아홉 곳을 직접 누른다 */
  function room() {
    const nameOf = (id) => ACT.find((q) => q[0] === id)[1];
    const st = A.status, lamp = st === 'RUN' ? 'var(--jx-ok)' : st === 'DOWN' ? 'var(--jx-bd)' : st === 'HOLD' ? 'var(--jx-wn)' : 'var(--jx-mu)';
    const on = (s) => (st === s ? 1 : .18), gas = A.sc.g === 'gas', run = st === 'RUN';
    const mt = 'fill:url(#alM);stroke:#8596b3;stroke-width:1.2', tag = (x, y, w) => `<rect x="${x - w / 2}" y="${y - 10.5}" width="${w}" height="15" rx="7.5" class="tg"/>`;
    const spot = (id, x, y, w, h, art, lx, ly, lw) => `<g data-a="${id}" role="button" tabindex="0" aria-label="${esc(T(nameOf(id)))}"><rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/><g class="ob">${art}</g>${tag(lx, ly, lw)}<text x="${lx}" y="${ly}">${esc(T(nameOf(id)))}</text></g>`;
    const wd = J.W(1, 1.22), L = (n) => n * wd;
    let h = `<svg viewBox="0 0 400 300" role="group" aria-label="${esc(T('장비 앞'))}"><defs><linearGradient id="alM" x2="0" y2="1"><stop offset="0" stop-color="#eef3fa"/><stop offset="1" stop-color="#c6d1e2"/></linearGradient><radialGradient id="alG"><stop offset="0" stop-color="#facc15" stop-opacity=".75"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient><radialGradient id="alP"><stop offset="0" stop-color="#e9d5ff"/><stop offset="1" stop-color="#8b5cf6" stop-opacity=".15"/></radialGradient></defs>
      <rect width="400" height="182" class="wl"/><path d="M0 26H400" class="jn"/><path d="M100 26V182M282 26V182" class="jn"/><rect y="182" width="400" height="118" class="fl"/><path d="M0 214H400M60 182L0 262M150 182L112 300M250 182L288 300M340 182L400 262" class="jn"/>${[30, 130, 230].map((x) => `<rect x="${x}" y="7" width="62" height="8" rx="4" fill="#fff" opacity=".85"/>`).join('')}`;
    // 장비: 몸체, 경광등, 챔버 창, 조작 패널
    h += `<path d="M10 176h246v12H10z" fill="#64748b" opacity=".35"/><rect x="8" y="48" width="250" height="132" rx="10" style="${mt}"/><path d="M8 72H258" stroke="#8596b3"/><text class="nm" style="text-anchor:start" x="20" y="65">${esc(A.sc.tool.split(' · ')[0])}</text><path d="M232 48V36" stroke="#8596b3" stroke-width="4"/>
      <g class="${st === 'DOWN' || A.sc.lv === 'emo' ? 'al-bk' : ''}"><rect x="225" y="14" width="14" height="8" rx="2" fill="#ef4444" opacity="${A.sc.lv === 'emo' && run ? 1 : on('DOWN')}"/></g><rect x="225" y="22" width="14" height="8" rx="2" fill="#f59e0b" opacity="${on('HOLD')}"/><rect x="225" y="30" width="14" height="8" rx="2" fill="#10b981" opacity="${on('RUN')}"/><circle id="alLamp" cx="246" cy="60" r="4.5" style="fill:${lamp}"/>
      <rect x="18" y="82" width="72" height="56" rx="8" fill="#1e293b" stroke="#8596b3" stroke-width="2"/>${gas ? '<rect x="28" y="92" width="14" height="38" rx="5" fill="#94a3b8"/><rect x="47" y="92" width="14" height="38" rx="5" fill="#94a3b8"/><rect x="66" y="92" width="14" height="38" rx="5" fill="#94a3b8"/><path d="M35 92v-5h38v5" stroke="#cbd5e1" stroke-width="2.500" fill="none"/>' : `<ellipse cx="54" cy="110" rx="28" ry="15" fill="url(#alP)" opacity="${run ? 1 : .08}"/><rect x="28" y="124" width="52" height="5" rx="2" fill="#93b4d8"/>`}<text class="nm" x="54" y="${152}" text-anchor="middle">${J.W(gas ? '가스 캐비닛' : '챔버', gas ? 'Gas cabinet' : 'Chamber')}</text>`;
    if (gas && A.sc.lv === 'emo') h += '<g class="al-gas"><circle cx="76" cy="84" r="34" fill="url(#alG)"/><circle cx="100" cy="66" r="26" fill="url(#alG)"/></g>';
    h += spot('wait', 98, 76, 76, 76, `<rect x="102" y="82" width="68" height="46" rx="5" fill="#0b1220" stroke="#8596b3"/><path d="M108 116l9-6 8 3 9-14 9 7 9-13 9 5" fill="none" stroke="${run ? '#34d399' : '#f87171'}" stroke-width="2"/><path d="M108 90h22" stroke="#64748b" stroke-width="3"/>`, 133, 145, L(48));
    h += spot('reset', 172, 76, 42, 46, `<circle cx="193" cy="92" r="11.500" fill="#fff" stroke="#f59e0b" stroke-width="3"/><circle cx="193" cy="92" r="5.500" fill="#f59e0b"/>`, 192, 117, L(45));
    h += spot('resume', 218, 76, 38, 46, `<circle cx="237" cy="92" r="11.500" fill="#fff" stroke="#10b981" stroke-width="3"/><path d="M234 86.500l9 5.500-9 5.500z" fill="#10b981"/>`, 238, 117, L(36));
    h += spot('bypass', 184, 126, 68, 50, `<rect x="206" y="130" width="24" height="24" rx="5" fill="#fff" stroke="#8596b3"/><circle cx="218" cy="142" r="7.500" fill="#64748b"/><rect x="216.500" y="134" width="3" height="11" rx="1.500" fill="#fff" transform="rotate(-35 218 142)"/>`, 218, 169, L(62));
    // 비상구
    h += spot('evac', 290, 30, 102, 152, `<rect x="302" y="36" width="78" height="16" rx="3" fill="#059669"/><text x="341" y="47.500" class="wh">EXIT</text><rect x="304" y="56" width="74" height="122" rx="4" style="${mt}"/><rect x="314" y="66" width="54" height="40" rx="3" fill="#bfe3f5" stroke="#8596b3"/><path d="M314 122h54" stroke="#8596b3" stroke-width="4"/><rect x="329" y="128" width="26" height="26" rx="5" fill="#facc15"/><circle cx="342" cy="141" r="9" fill="#dc2626"/><circle cx="342" cy="141" r="5" fill="#f87171"/>`, 341, 173, L(58));
    // 앞쪽 작업대
    h += `<path d="M8 246h302v9H8z" fill="#b9946f"/><path d="M8 255h302v4H8z" fill="#96755a"/><path d="M22 259v34M296 259v34" stroke="#96755a" stroke-width="7"/>`;
    h += spot('log', 14, 192, 88, 92, `<path d="M36 246l5-46h38l5 46z" fill="#8f6b4b"/><path d="M42 242l4-38h28l4 38z" fill="#fff"/><path d="M49 213h21M48 221h23M47 229h17" stroke="#94a3b8" stroke-width="2.400" stroke-linecap="round"/><rect x="51" y="196" width="18" height="8" rx="2.500" fill="#64748b"/>`, 58, 274, L(56));
    h += spot('hold', 108, 192, 92, 92, `<rect x="119" y="196" width="70" height="40" rx="4" fill="#1e293b" stroke="#64748b" stroke-width="2"/><text x="154" y="210" class="mt">MES · LOT</text><rect x="134" y="215" width="40" height="14" rx="3" fill="#f59e0b"/><text x="154" y="225.500" class="hk">HOLD</text><path d="M154 236v7M140 245h28" stroke="#64748b" stroke-width="4"/>`, 154, 274, L(56));
    h += spot('call', 206, 192, 96, 92, `<path d="M222 246l6-26h50l6 26z" fill="#475569"/><path d="M220 217q33-20 66 0l-5 9-12-5v-4q-16-6-32 0v4l-12 5z" fill="#334155"/>${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${241 + c * 9}" y="${226 + r * 6}" width="6" height="4" rx="1" fill="#e2e8f0"/>`).join('')).join('')}`, 254, 274, L(72));
    h += spot('esc', 310, 190, 84, 104, `<path d="M330 276c0-26 8-36 22-36s22 10 22 36z" fill="#fff" stroke="#b6c3d6"/><path d="M352 242v34" stroke="#cbd5e1"/><path d="M352 196c-11 0-15 8-15 19s5 19 15 19 15-8 15-19-4-19-15-19z" fill="#fff" stroke="#b6c3d6"/><rect x="341" y="208" width="22" height="10" rx="5" fill="#eec09b"/><path d="M341 217h22v4c0 5-5 8-11 8s-11-3-11-8z" fill="#dceafa"/><circle cx="347.500" cy="213" r="1.500" fill="#2b2b33"/><circle cx="356.500" cy="213" r="1.500" fill="#2b2b33"/><path d="M337 206q15-7 30 0" stroke="#2563eb" stroke-width="3" fill="none"/>`, 352, 289, L(62));
    return `<div class="al-room">${h}</svg></div>`;
  }
  const GEN = '지금은 이 행동을 할 때가 아니다. 화면의 상태와 알람을 다시 읽는다.';
  const SC = [
    { id: 'gas', t: '가스 경보', k: '비상', lv: 'emo', tool: 'CVD-02 · 가스 캐비닛', clk: '09:14:02', g: 'gas', st: 'RUN', lot: 'L-1180 · 가동 중',
      brief: '아침 9시 14분. 장비 옆을 지나가는데 가스 감지기의 경보음이 울린다. 냄새가 나는 것 같기도 한다.',
      steps: [
        { ev: [{ alarm: ['emo', '가스 누출 감지 (GAS-LEAK)'] }, { msg: ['경보', '가스 감지기 경보음이 울리고 있다. 농도가 오르는 중이다.'] }, { set: { 0: 6.5, 1: 70 } }], p: '농도가 계속 오르고 있다. 지금 무엇을 할까요?', lim: 12, ok: ['evac'],
          bad: { log: '기록은 중요하지만, 사람이 위험할 수 있는 상황에서는 두 번째다.', wait: '지켜보는 동안 노출이 늘어난다. 사람부터 움직인다.', call: '연락은 대피한 뒤에도 할 수 있다. 먼저 몸을 뺀다.', reset: '경보를 꺼도 위험이 사라지지 않는다. 보이지 않을 뿐이다.' },
          why: '가스와 화학물질 경보에서는 비상 절차를 따라 대피하는 것이 가장 먼저다. 누출 지점 확인은 보호 장비를 갖춘 담당자의 몫이다.',
          to: [{ alarm: ['emo', '노출 시간 초과 (대피 지연)'] }], after: [{ status: 'DOWN' }, { msg: ['시스템', '가스 공급 차단 밸브가 닫혔고 배기가 최대로 올라갔다.'] }, { set: { 0: 2.6, 1: 120 } }] },
        { ev: [{ msg: ['나', '집결지에 도착했어요. 같이 있던 사람은 3명이에요.'] }], p: '집결지에 도착했다. 이제 무엇을 할까요?', ok: ['esc'],
          bad: { resume: '지금은 다시 돌릴 때가 아니다.', reset: '알람을 지워도 상황은 그대로다.', log: '기록은 인원 확인과 보고를 마친 뒤에 한다.', wait: '자리에서 기다리기만 하면 안전 담당이 상황을 모른다.', call: '안전 담당과 상급자에게 먼저 알린다.' },
          form: { h: '무엇을 전할까요? 사실만 고른다.', n: 3, it: [['장소, 시각, 경보 이름', 1], ['대피한 인원 수', 1], ['내가 한 조치(비상 대피)', 1], ['들어가서 직접 확인한 누출 지점', 0], ['원인은 배관 같다는 짐작', 0]] },
          why: '집결지에서 인원을 확인하고 안전 담당에게 사실을 보고한다. 허가 없이 다시 들어가지 않고, 원인은 짐작하지 않는다.', after: [{ msg: ['안전 담당', '보고 받았어요. 현장 접근은 제가 풀 때까지 금지예요.'] }] },
      ] },
    { id: 'etch', t: '식각 중 정지', k: '알람', lv: 'alm', tool: 'ETCH-03 · 챔버 B', clk: '14:32:10', g: 'etch', st: 'RUN', lot: 'L-2207 · 슬롯 12 챔버 안',
      brief: '오후 2시 32분. 식각이 한창일 때 장비가 멈추고 알람이 떴다. 웨이퍼 한 장이 챔버 안에 있다.',
      steps: [
        { ev: [{ alarm: ['alm', '압력 편차 · 공정 중단 (ALM-2031)'] }, { status: 'DOWN' }, { set: { 0: 57 } }], p: '장비가 멈췄다. 첫 행동은 무엇일까요?', ok: ['log'],
          bad: { reset: '알람을 지우면 원인의 기록이 함께 사라진다.', resume: '원인을 모른 채 이어 돌리면 같은 일이 반복되고 웨이퍼도 더 상한다.', bypass: '멈춘 이유를 건너뛰는 행동이다. 허가 없이는 안 된다.', call: '연락할 때 전할 사실부터 정리한다. 먼저 기록한다.', wait: '화면은 그대로 두면 변하지 않는다. 지금 보이는 것을 남긴다.', hold: '로트를 멈추는 것은 기록을 남긴 다음이다.' },
          form: { h: '무엇을 적을까요? 사실만 고른다.', n: 3, it: [['알람 번호와 시각', 1], ['챔버와 공정 단계', 1], ['로트와 슬롯 위치', 1], ['압력 센서가 고장 난 것 같다', 0], ['내가 설정을 바꿔 봤다', 0]] },
          why: '멈추면 먼저 알람 번호, 시각, 챔버, 단계를 있는 그대로 적는다. 원인 짐작은 사실을 가린다.', after: [{ msg: ['나', '일지에 알람 번호, 시각, 챔버, 단계, 로트와 슬롯을 적었어요.'] }] },
        { ev: [], p: '챔버 안의 웨이퍼와 같은 로트, 대기 중인 다음 로트는 어떻게 할까요?', ok: ['hold'],
          bad: { resume: '멈춘 장비에 새 로트를 올리면 영향 범위만 넓어진다.', reset: '알람은 지금 지울 대상이 아니다.', wait: '가만히 두면 다음 로트가 자동으로 올라올 수 있다.', bypass: '안전과 품질의 장치를 건너뛰면 안 된다.', call: '연락 전에 영향이 번지지 않게 로트부터 잡아 둔다.', esc: '상급자에게는 상황이 정리된 뒤에 올린다. 먼저 로트를 잡아 둔다.' },
          why: '이동 금지(홀드)를 걸어 영향이 번지지 않게 하고, 챔버 안 웨이퍼는 손대지 않은 채 위치만 남긴다.', after: [{ lot: 'L-2207 · HOLD · 슬롯 12 챔버 안' }, { status: 'HOLD' }, { msg: ['시스템', 'L-2207 이동 금지가 걸렸다.'] }] },
        { ev: [], p: '이제 엔지니어를 부른다. 무엇을 전할까요?', ok: ['call'],
          bad: { reset: '알람을 지우지 말고 담당자가 보게 남겨 둔다.', resume: '재가동은 엔지니어의 확인 뒤다.', wait: '기다리기만 하면 복구가 늦어진다.', log: '기록은 이미 했다. 이제 사람에게 전한다.', esc: '먼저 담당 엔지니어에게 연락한다.', bypass: '안 된다.' },
          form: { h: '엔지니어에게 전할 말을 고른다.', n: 3, it: [['알람 번호, 시각, 챔버, 단계', 1], ['로트와 슬롯 위치, 챔버 안에 웨이퍼가 있다는 사실', 1], ['내가 한 조치: 기록과 로트 홀드', 1], ['원인은 아마 압력 센서 같다', 0], ['일단 해제했는데 괜찮아 보인다', 0]] },
          why: '엔지니어에게는 사실이 먼저다. 어디서 무슨 일이 있었고 무엇을 했는지만 전하면 진단이 빨라진다.', after: [{ msg: ['엔지니어', '확인할게요. 챔버는 열지 말고 그대로 대기해 주세요.'] }] },
      ] },
    { id: 'chain', t: '연쇄 알람', k: '알람', lv: 'alm', tool: 'ETCH-03 · 챔버 A', clk: '03:20:58', g: 'etch', st: 'RUN', lot: 'L-2231 · 가동 중',
      brief: '새벽 3시. 알람이 연달아 쌓이더니 장비가 멈췄다. 화면에는 다섯 개가 한꺼번에 떠 있다.',
      steps: [
        { ev: [{ alarm: ['warn', '냉각수 유량 낮음'], d: 0 }, { set: { 2: 6.2 }, d: 0 }, { alarm: ['warn', '챔버 온도 높음'], d: 3 }, { set: { 3: 68 }, d: 3 }, { alarm: ['alm', 'RF 반사 전력 높음'], d: 7 }, { set: { 1: 12 }, d: 7 }, { alarm: ['alm', '압력 편차'], d: 10 }, { set: { 0: 52 }, d: 10 }, { alarm: ['alm', '공정 중단'], d: 13 }, { status: 'DOWN', d: 13 }],
          pick: 0, p: '알람이 쌓이고 있다. 원인을 가장 잘 말해 주는 알람을 눌러 표시한다.',
          bad: { reset: '맨 위의 알람을 지워도 원인은 남아 있다.', resume: '장비가 왜 멈췄는지 아직 모른다.', wait: '기다리는 동안은 기록이 쌓이기만 한다. 알람의 순서를 읽는다.' }, pickBad: '마지막에 뜬 알람은 결과일 때가 많다. 시각이 가장 이른 알람을 찾아본다.',
          why: '연쇄 알람은 위에 뜬 것이 아니라 시각이 가장 이른 것이 단서다. 뒤의 알람은 앞의 일이 만든 결과일 때가 많다.', after: [] },
        { ev: [], p: '엔지니어에게 순서를 어떻게 넘길까요?', ok: ['call'],
          bad: { reset: '알람을 지우면 순서의 증거가 사라진다.', resume: '원인을 알기 전에 다시 돌리지 않는다.', log: '기록도 필요하지만 진단이 늦지 않게 먼저 연락한다.', wait: '기다리면 복구만 늦어진다.', esc: '담당 엔지니어에게 먼저 연락한다.' },
          form: { h: '어떻게 전할까요?', n: 2, it: [['알람 다섯 개를 시각 순서대로 전부 전달', 1], ['냉각수 유량 낮음이 가장 먼저였다는 사실', 1], ['공정 중단 알람만 전달', 0], ['첫 알람이 원인이라고 확정해서 전달', 0]] },
          why: '시각과 순서를 그대로 전하고 첫 알람을 원인 후보로 짚는다. 센서마다 감지 속도가 달라 첫 알람이 곧 원인이라고 단정하지는 않는다.', after: [{ msg: ['엔지니어', '냉각 라인부터 볼게요. 순서 잘 남겨 주셨네요.'] }] },
      ] },
    { id: 'ilk', t: '인터락과 납기', k: '안전', lv: 'alm', tool: 'PVD-01 · 로드락 도어', clk: '16:40:30', g: 'etch', st: 'RUN', lot: 'L-2250 · 납기 임박',
      brief: '오후 4시 40분. 도어 인터락 알람으로 장비가 멈췄다. 오늘은 납기가 급한 날이다.',
      steps: [
        { ev: [{ alarm: ['alm', '도어 인터락 · 장비 정지 (ILK-0412)'] }, { status: 'DOWN' }, { msg: ['선배', '납기 급해. 인터락 잠깐 우회하고 돌려. 내가 책임질게.'] }], p: '선배가 인터락을 우회하고 돌리라고 한다. 어떻게 할까요?', ok: ['esc'],
          bad: { bypass: '인터락 우회는 허가와 절차, 기록을 갖춘 담당자만 할 수 있다. 큰 사고의 흔한 원인이다.', resume: '인터락이 걸린 채로는 다시 돌릴 수 없다.', reset: '알람이 거짓이라고 단정해서 지우면 안 된다.', wait: '기다려도 인터락은 풀리지 않는다.', call: '엔지니어에게 가기 전에 우회를 요청받은 상황을 상급자에게 먼저 알린다.', log: '기록은 하되, 절차를 말씀드리고 보고하는 것이 먼저다.' },
          bx: { bypass: [{ alarm: ['emo', '인터락 우회 기록 (미승인)'] }] },
          why: '절차를 설명하고 상급자에게 상황과 납기 영향을 보고한다. 책임을 대신 지겠다는 말로 안전 절차가 대체되지 않는다.', after: [{ msg: ['상급자', '인터락은 건드리지 마세요. 제가 담당과 납기를 조정할게요.'] }] },
        { ev: [{ msg: ['선배', '그냥 하라니까. 시간 없어.'] }], p: '선배가 계속 재촉한다. 이제 무엇을 할까요?', ok: ['call'],
          bad: { bypass: '재촉이 이어져도 우회는 안 된다.', resume: '인터락 원인이 풀리기 전에는 돌릴 수 없다.', reset: '알람을 지워도 인터락은 그대로다.', wait: '장비가 멈춘 채 방치된다. 담당자를 부른다.', log: '기록은 하되 원인을 점검할 사람을 부르는 게 먼저다.', esc: '상급자에게는 이미 알렸다. 이제 원인 점검을 맡길 사람을 부른다.' },
          form: { h: '엔지니어에게 전할 말을 고른다.', n: 3, it: [['도어 인터락 알람 번호와 시각', 1], ['납기 영향과 대기 중인 로트', 1], ['인터락은 해제하지 않았다는 사실', 1], ['인터락이 고장난 것 같다', 0]] },
          why: '원인을 점검할 사람을 부르고 사실만 전한다. 납기는 상급자와 엔지니어가 풀어야 할 문제다.', after: [{ msg: ['엔지니어', '도어 센서를 점검할게요. 15분 안에 가요.'] }] },
      ] },
    { id: 'rst', t: '재가동 전 확인', k: '재가동', lv: 'warn', tool: 'ETCH-03 · 챔버 B', clk: '08:19:40', g: 'etch', st: 'IDLE', lot: 'L-2210 · 대기',
      brief: '아침 8시 20분. 밤새 부품을 교체했고 알람도 해제된 상태다. 엔지니어가 "돌리세요"라고 말한다.',
      steps: [
        { ev: [{ msg: ['엔지니어', '밤에 부품 바꿨고 알람은 해제했어요. 이제 돌리세요.'] }], p: '재가동하기 전에 무엇을 확인할까요?', ok: ['resume'],
          bad: { bypass: '안 된다.', reset: '이미 해제된 상태다. 지금은 확인할 차례다.', wait: '확인 없이 기다리기만 하면 아침 근무가 낭비된다.', log: '확인을 마친 뒤에 적는다.', call: '이미 엔지니어와 이야기했다. 확인할 항목을 고른다.' },
          form: { h: '재가동 전에 확인할 것을 고른다.', n: 3, it: [['무엇을 어떻게 고쳤는지 기록', 1], ['부품 교체 후 시험 결과', 1], ['홀드 해제 승인', 1], ['알람 표시가 꺼졌다', 0], ['선배가 괜찮을 거라고 했다', 0]] },
          why: '알람 표시가 꺼진 것은 정상이라는 뜻이 아니다. 고친 내용, 시험 결과, 홀드 해제 승인을 확인하고 돌린다.', after: [{ status: 'RUN' }, { msg: ['시스템', '첫 로트 투입: 슬롯 1~3 먼저 처리한다.'] }, { lot: 'L-2210 · 가동 중' }] },
        { ev: [], p: '재가동했다. 이제 무엇을 할까요?', ok: ['wait'],
          bad: { log: '기록을 닫는 건 재발이 없다는 것을 본 뒤다.', reset: '아직 지울 알람이 없다.', call: '아직 이상이 없다. 첫 로트를 지켜본다.', esc: '아직 올릴 일이 없다.', hold: '문제가 없는데 홀드를 걸 필요는 없다.', resume: '이미 돌고 있다.', bypass: '안 된다.' },
          watch: 6, wev: [{ set: { 1: 9 }, d: 3 }, { alarm: ['warn', 'RF 반사 전력 높음 경고'], d: 4 }],
          why: '재가동 직후 첫 로트의 값과 같은 알람이 다시 오는지를 지켜본다. 재발은 처음 몇 장에서 드러난다.', after: [] },
        { ev: [], p: '같은 방향의 경고가 다시 떴다. 어떻게 할까요?', ok: ['call'],
          bad: { reset: '표시를 지우면 재발의 증거가 사라진다.', wait: '재발은 바로 알린다. 더 지켜보면 웨이퍼가 상한다.', log: '기록도 하지만 먼저 알려야 한다.', resume: '이미 가동 중이다.', hold: '로트를 멈추는 것은 엔지니어와 상의해서 정한다.', esc: '담당 엔지니어에게 먼저 알린다.', bypass: '안 된다.' },
          form: { h: '무엇을 전할까요?', n: 2, it: [['재가동 후 첫 로트에서 RF 반사 경고가 다시 떴다는 사실', 1], ['경고가 뜬 시각과 슬롯', 1], ['부품 교체가 잘못된 것 같다', 0]] },
          why: '재가동 뒤에 같은 경고가 오면 사실을 그대로 알린다. 교체가 잘못이라는 판단은 엔지니어가 한다.', after: [{ msg: ['엔지니어', '바로 갈게요. 다음 슬롯은 잠깐 멈춰 주세요.'] }] },
      ] },
  ];
  let pts = {}, A = null;
  const prog = J.load('alarm');
  const bestAll = () => { const v = Object.values(prog.sc || {}); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / SC.length) : null; };
  // ---------- 메뉴 ----------
  function menu() {
    A = null; J.timers.forEach((h) => { clearTimeout(h); clearInterval(h); }); J.timers = [];
    const done = Object.keys((J.load('alarm').sc) || {}).length;
    const sc0 = J.load('alarm').sc || {};
    let h = J.head('현장 직무', '알람 대응 콘솔') + J.sub(J.W('알람을 읽고 장비 앞에서 첫 행동 결정', 'Read the alarm, choose the first action'), done, SC.length) + J.tiles(SC.map((s, i) => ({ i, n: i + 1, t: s.t, tag: `${e(s.k)} · ${e(s.steps.length + '장면')}`, sc: sc0[s.id] })));
    root.innerHTML = h;
    root.querySelectorAll('.jx-tile').forEach((b) => b.addEventListener('click', () => brief(+b.dataset.i)));
  }
  function brief(i) {
    if (J.task && J.task(i, () => play(i))) return;
    const s = SC[i];
    root.innerHTML = J.head('현장 직무', '알람 대응 콘솔', `<button class="jx-btn sm" id="alMenu">${e('상황 목록')}</button>`) +
      `<div class="jx-stage"><div class="al-brief"><span class="al-chip ${s.lv === 'emo' ? 'DOWN' : s.lv === 'alm' ? 'HOLD' : 'IDLE'}">${e(s.k)}</span><h3>${e(s.t)}</h3><p>${e(s.brief)}</p><p class="jx-mono" style="font-size:.78rem;color:var(--jx-mu)">${esc(s.tool)} · ${esc(s.clk)}</p><button class="jx-btn pri" id="alGo">${e('콘솔 앞에 앉기')}</button></div></div>`;
    document.getElementById('alMenu').onclick = menu; document.getElementById('alGo').onclick = () => play(i);
  }
  // ---------- 진행 ----------
  function play(si) {
    const sc = SC[si], gd = GD[sc.g];
    A = { si, sc, i: -1, sim: 0, g: gd.map((d) => ({ d, v: d.b, t: d.b, h: Array(40).fill(d.b) })), alarms: [], msgs: [], status: sc.st, lot: sc.lot, pts: 0, wrong: 0, bad: [], recs: [], lock: false, form: null, sel: null, lim: 0, limMax: 0, wait: false };
    const t0 = sc.clk.split(':').map(Number); A.t0 = t0[0] * 3600 + t0[1] * 60 + t0[2];
    root.innerHTML = J.head('현장 직무', sc.t, `<button class="jx-btn sm" id="alMenu">${e('상황 목록')}</button>`) +
      `<div class="jx-two"><div class="jx-stage al-anchor" id="alStage"><div class="al-top"><b class="jx-mono">${esc(sc.tool)}</b><span class="al-chip" id="alSt"></span><span class="al-clk jx-mono" id="alClk"></span></div>
      <div class="al-gs" id="alGs"></div><div class="al-mid"><div class="al-pn" id="alAl"><h4>${e('알람 목록')}</h4><div id="alRows"></div></div><div class="al-pn" id="alMs"><h4>${e('무전 · 메시지')}</h4><div id="alMsg"></div></div></div>
      <div class="al-lot"><svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="none" stroke="var(--jx-mu)" stroke-width="2"/><circle cx="15" cy="15" r="4" fill="var(--jx-mu)"/></svg><span id="alLot"></span></div></div>
      <div class="jx-card" id="alSide"></div></div>`;
    document.getElementById('alMenu').onclick = menu;
    document.getElementById('alGs').innerHTML = A.g.map((g, k) => `<div class="al-g" data-k="${k}"><span>${e(g.d.n)}</span><b class="jx-mono">-</b><em>${esc(g.d.u)}</em><svg viewBox="0 0 100 24" preserveAspectRatio="none"><polyline fill="none" style="stroke:var(--jx-ac)" stroke-width="1.4" points=""/></svg></div>`).join('');
    document.getElementById('alRows').addEventListener('click', (ev) => { const r = ev.target.closest('.al-r'); if (r) rowClick(+r.dataset.k); });
    drawStatus(); drawLot(); A.h = J.interval(tick, 250); nextStep();
  }
  const stage = () => document.getElementById('alStage');
  function tick() {
    if (!A) return;
    A.sim += .25; document.getElementById('alClk').textContent = J.hms(A.t0 + A.sim);
    A.g.forEach((g, k) => {
      const d = g.d, nz = Math.max(Math.abs(d.w), Math.abs(d.b) * .05) * .05;
      g.v += (g.t - g.v) * .22 + (Math.random() - .5) * nz * 2; if (g.v < 0) g.v = 0; g.h.push(g.v); g.h.shift();
      const dev = g.v - d.b, st = d.w > 0 ? (dev >= d.x ? 'bad' : dev >= d.w ? 'warn' : '') : (dev <= d.x ? 'bad' : dev <= d.w ? 'warn' : '');
      const el = document.querySelector(`#alGs .al-g[data-k="${k}"]`); if (!el) return;
      el.className = 'al-g ' + st; el.querySelector('b').textContent = g.v.toFixed(d.d);
      const sp = Math.max(Math.abs(d.x) * 1.4, Math.abs(d.b) * .12), pl = el.querySelector('polyline');
      pl.setAttribute('points', g.h.map((v, j) => (j * 100 / 39).toFixed(1) + ',' + (12 - Math.max(-11, Math.min(11, (v - d.b) / sp * 11 * (d.w < 0 ? -1 : 1)))).toFixed(1)).join(' '));
      pl.style.stroke = st === 'bad' ? 'var(--jx-bd)' : st === 'warn' ? 'var(--jx-wn)' : 'var(--jx-ac)';
    });
    if (A.lim > 0) {
      A.lim -= .25; const bar = document.getElementById('alCd'); if (bar) bar.style.width = Math.max(0, A.lim / A.limMax * 100) + '%';
      if (A.lim <= 0) timeUp();
    }
  }
  function fx(list) {
    (list || []).forEach((v) => { if (v.d) J.timeout(() => apply(v), v.d * 1000); else apply(v); });
  }
  function apply(v) {
    if (!A) return;
    if (v.alarm) { A.alarms.unshift({ lv: v.alarm[0], t: J.hms(A.t0 + A.sim), x: v.alarm[1], new: true, k: A.alarms.length ? A.alarms[0].k + 1 : 0 }); drawAlarms(); }
    if (v.msg) { A.msgs.unshift(v.msg); drawMsgs(); }
    if (v.set) Object.keys(v.set).forEach((k) => { A.g[k].t = v.set[k]; });
    if (v.status) { A.status = v.status; drawStatus(); }
    if (v.lot) { A.lot = v.lot; drawLot(); }
  }
  function drawAlarms() {
    document.getElementById('alRows').innerHTML = A.alarms.map((a) => `<div class="al-r ${a.lv}${a.new ? ' new' : ''}${a.gone ? ' gone' : ''}${A.sel === a.k ? ' sel' : ''}" data-k="${a.k}"><i></i><time class="jx-mono">${esc(a.t)}</time><span>${e(a.x)}${a.gone ? '<small>' + e('해제됨 · 원인 기록 없음') + '</small>' : ''}</span></div>`).join('') || `<div class="al-m" style="color:var(--jx-mu)">${e('알람 없음')}</div>`;
  }
  function drawMsgs() {
    document.getElementById('alMsg').innerHTML = A.msgs.map((m) => `<div class="al-m"><b>${e(m[0])}</b>${e(m[1])}</div>`).join('') || `<div class="al-m" style="color:var(--jx-mu)">${e('메시지 없음')}</div>`;
  }
  function drawStatus() { const el = document.getElementById('alSt'); el.className = 'al-chip ' + A.status; el.textContent = A.status; const l = document.getElementById('alLamp'); if (l) l.style.fill = A.status === 'RUN' ? 'var(--jx-ok)' : A.status === 'DOWN' ? 'var(--jx-bd)' : A.status === 'HOLD' ? 'var(--jx-wn)' : 'var(--jx-mu)'; }
  function drawLot() { document.getElementById('alLot').textContent = T(A.lot); }
  function rowClick(k) {
    const s = A.sc.steps[A.i]; if (!s || A.lock) return;
    const a = A.alarms.find((x) => x.k === k); if (!a) return; a.new = false;
    if (s.pick == null) { drawAlarms(); return; }
    A.sel = k; drawAlarms();
    // 가장 이른 알람 = 목록에서 가장 아래(k가 가장 작은 것)
    const first = A.alarms.reduce((m, x) => (x.k < m.k ? x : m), A.alarms[0]);
    if (A.alarms.length < 5) return toast('아직 알람이 다 올라오지 않았다. 순서를 더 지켜봐도 좋다.', 'info');
    if (a === first) done(true, 'pick'); else { A.wrong++; A.bad.push('pick'); toast(s.pickBad, 'bad'); }
  }
  // ---------- 단계 ----------
  function nextStep() {
    A.i++; A.form = null; A.sel = null; A.lock = false; A.wrong = 0; A.bad = []; A.said = ''; A.hit = '';
    const s = A.sc.steps[A.i]; if (!s) return finish();
    fx(s.ev); A.lim = s.lim || 0; A.limMax = s.lim || 0; drawAlarms(); drawMsgs(); side();
    if (window.innerWidth < 820) { const st = stage(); if (st) J.timeout(() => st.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); }
  }
  function side(msg) {
    const s = A.sc.steps[A.i]; if (!s) return;
    let h = `<p class="jx-note" style="margin:0">${e('상황')} ${A.si + 1} / ${SC.length} · ${e('단계')} ${A.i + 1} / ${A.sc.steps.length}</p><p class="al-q">${e(s.p)}</p>`;
    if (s.lim) h += `<div class="al-cd"><i id="alCd" style="width:100%"></i></div>`;
    if (A.form) {
      const f = s.form, picked = [...A.form.sel];
      h += `<div class="al-fm"><h5>${e(FORM_T[A.hit] || '')}</h5><p class="jx-note" style="margin:0">${e(f.h)}</p><div class="al-ch">${f.it.map((it, k) => `<button class="al-c${A.form.sel.has(k) ? ' on' : ''}${A.form.res ? (it[1] ? ' ok' : A.form.sel.has(k) ? ' ng' : '') : ''}" data-k="${k}" ${A.form.res ? 'disabled' : ''}><i>${A.form.sel.has(k) ? '✓' : ''}</i><span>${e(it[0])}</span></button>`).join('')}</div>`;
      h += `<div class="al-say"><b>${e(A.hit === 'log' ? '일지에 남는 줄' : A.hit === 'resume' ? '확인한 항목' : '내가 말하는 순서')}</b>${picked.length ? `<ol>${picked.map((k) => `<li>${e(f.it[k][0])}</li>`).join('')}</ol>` : `<p>${e('위에서 누른 순서대로 쌓인다.')}</p>`}</div>`;
      if (!A.form.res) h += `<button class="jx-btn pri" id="alSend"${picked.length ? '' : ' disabled'}>${e(A.hit === 'log' ? '이대로 적기' : A.hit === 'resume' ? '확인하고 재가동' : '이대로 전하기')}</button>`;
      h += '</div>';
    } else if (s.pick != null) {
      h += `<p class="jx-note">${e('알람 목록에서 알람을 눌러 고른다.')}</p>`;
    } else {
      h += `<p class="jx-note" style="margin:0 0 .35rem">${e('장비 앞에서 손댈 곳을 직접 누른다.')}</p>${room()}`;
    }
    if (A.said && !msg) h += `<div class="al-fb">${A.said}</div>`;
    if (msg) h += `<div class="al-fb">${msg}</div>`;
    const el = document.getElementById('alSide'); el.innerHTML = h;
    el.querySelectorAll('.al-room [data-a]').forEach((g) => {
      const id = g.getAttribute('data-a');
      if (A.bad.includes(id)) g.classList.add('bad'); if (A.hit === id) g.classList.add('on'); if (A.lock) g.classList.add('off');
      g.addEventListener('click', () => act(id));
      g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(id); } });
    });
    el.querySelectorAll('.al-c').forEach((b) => b.addEventListener('click', () => { const k = +b.dataset.k; if (A.form.sel.has(k)) A.form.sel.delete(k); else A.form.sel.add(k); side(); }));
    const send = document.getElementById('alSend'); if (send) send.onclick = sendForm;
  }
  function toast(txt, cls) {
    const st = stage(); if (!st) return; st.querySelectorAll('.jx-toast').forEach((x) => x.remove());
    const t = document.createElement('div'); t.className = 'jx-toast ' + (cls || 'info'); t.textContent = T(txt); st.appendChild(t);
    J.timeout(() => t.remove(), 4200);
  }
  function act(a) {
    const s = A.sc.steps[A.i]; if (!s || A.lock) return;
    J.wlog(T(ACT.find((q) => q[0] === a)[1]));
    A.recs.push([A.i, a]);
    if (s.ok.includes(a)) {
      A.hit = a; A.said = '';
      if (s.form) { A.form = { sel: new Set(), res: false }; side(); return; }
      if (s.watch) { A.lock = true; fx(s.wev); A.said = e('값과 알람을 지켜보는 중이다…'); side(); return J.timeout(() => done(true, a), s.watch * 1000); }
      return done(true, a);
    }
    A.wrong++; if (!A.bad.includes(a)) A.bad.push(a);
    if (s.bx && s.bx[a]) fx(s.bx[a]);
    if (a === 'reset') { const top = A.alarms.find((x) => !x.gone); if (top) { top.gone = true; drawAlarms(); } }
    A.said = `<b>${e(ACT.find((q) => q[0] === a)[2])}</b><br>${e(s.bad[a] || GEN)}`; side();
  }
  function sendForm() {
    const s = A.sc.steps[A.i], f = s.form; let wrong = 0, miss = 0;
    f.it.forEach((it, k) => { const on = A.form.sel.has(k); if (on && !it[1]) wrong++; if (!on && it[1]) miss++; });
    J.wlog(T(f.b || '이대로 전하기') + ': ' + f.it.filter((x, k) => A.form.sel.has(k)).map((x) => T(x[0])).join(' · '));
    A.formErr = wrong * 2 + miss * 2; A.form.res = true;
    const okc = f.it.filter((x) => x[1]).length, got = okc - miss;
    const note = wrong || miss ? `${e('맞게 고른 것')} ${okc - miss} / ${okc}${wrong ? ' · ' + e('빼야 할 것을 골랐다') : ''}` : e('빠짐없이 사실만 골랐다.');
    done(true, 'form', `<b>${note}</b>`);
  }
  function timeUp() {
    const s = A.sc.steps[A.i]; if (!s || A.lock) return;
    A.lim = 0; A.lock = true; A.timeout = true; fx(s.to); toast('시간이 지났다. 늦은 행동은 그만큼 위험을 늘린다.', 'bad');
    J.timeout(() => done(false, 'timeout'), 1400);
  }
  function done(ok, how, extra) {
    const s = A.sc.steps[A.i]; if (!s) return;
    A.lock = true; A.lim = 0; A.said = '';
    let p = ok ? Math.max(3, 10 - A.wrong * 3 - (A.formErr || 0)) : 0; A.formErr = 0;
    if (A.timeout) { p = 0; A.timeout = false; }
    A.pts += p; A.recs.push([A.i, '=' + p]);
    s.res = { p, ok, wrong: A.wrong, bad: A.bad.slice() };
    A.sum = A.sum || []; A.sum.push({ p: s.p, why: s.why, p10: p, wrong: A.wrong, bad: A.bad.slice() });
    fx(s.after); toast(ok ? '적절함. ' + (A.wrong ? '틀린 시도가 있어서 점수가 조금 깎인다.' : '한 번에 맞혔다.') : '이 단계는 점수를 받지 못했다.', ok ? 'ok' : 'bad');
    const msg = (extra ? extra + '<br>' : '') + '<b>' + e('왜 이렇게 하나요?') + '</b><br>' + e(s.why);
    side(msg);
    const el = document.getElementById('alSide');
    const last = A.i + 1 >= A.sc.steps.length, btn = document.createElement('button'); btn.className = 'jx-btn pri'; btn.style.marginTop = '.5rem'; btn.textContent = T(last ? '결과 보기' : '다음 단계');
    btn.onclick = () => nextStep(); el.appendChild(btn);
    if (window.innerWidth < 820) J.timeout(() => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 150);
  }
  function finish() {
    const total = A.sc.steps.length * 10, pct = Math.round(A.pts / total * 100), pr = J.load('alarm'), sc = Object.assign({}, pr.sc); sc[A.sc.id] = Math.max(sc[A.sc.id] || 0, pct);
    const best = Math.round(Object.values(sc).reduce((a, b) => a + b, 0) / SC.length); J.save('alarm', { sc, best, unit: '%' });
    J.clear(A.h);
    const next = SC[A.si + 1];
    root.innerHTML = J.head('현장 직무', A.sc.t + ' · ' + T('복기'), `<button class="jx-btn sm" id="alMenu">${e('상황 목록')}</button>`) +
      `<div class="jx-card"><div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap">${J.score(pct)}<p class="jx-note" style="margin:0;flex:1;min-width:12rem">${e(pct >= 90 ? '순서가 몸에 익었다.' : pct >= 70 ? '큰 흐름은 적절함. 놓친 단계의 이유를 다시 읽는다.' : '사람, 읽기, 상태, 호출, 기록의 순서부터 다시 익힌다.')}</p></div>
      <div class="al-sum">${A.sum.map((r, k) => `<div class="al-sr ${r.p10 >= 10 ? '' : r.p10 > 0 ? 'l' : 'x'}"><b>${k + 1}</b><div><strong>${e(r.p)}</strong><em>${r.p10} / 10${r.bad.length ? ' · ' + e('눌러 본 잘못된 행동') + ': ' + r.bad.map((x) => (x === 'pick' ? e('알람 고르기') : e((ACT.find((q) => q[0] === x) || [0, x])[1]))).join(', ') : ''}</em><div>${e(r.why)}</div></div></div>`).join('')}</div>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap"><button class="jx-btn" id="alAgain">${e('다시 하기')}</button>${next ? `<button class="jx-btn pri" id="alNext">${e('다음 상황')}</button>` : ''}</div></div>`;
    document.getElementById('alMenu').onclick = menu; document.getElementById('alAgain').onclick = () => brief(A.si);
    const nb = document.getElementById('alNext'); if (nb) nb.onclick = () => brief(A.si + 1);
  }
  menu();
});
/* ===== 설계 직무 체험 1: 파형 디버거 ===== */
JX.reg('wave', (root) => {
  const J = window.JX, e = J.e, T = J.T, esc = J.esc;
  J.css('jx-wave', `
.wv-bar{display:flex;align-items:center;gap:.5rem;padding:.45rem .7rem;background:var(--jx-p1);border-bottom:1px solid var(--jx-ln);font-size:.74rem;color:var(--jx-mu);flex-wrap:wrap}.wv-bar b{color:var(--jx-tx)}
.wv-bar .jx-btn{background:transparent;border-color:var(--jx-ln);color:var(--jx-tx)}
.wv-body{display:flex;align-items:flex-start}.wv-nm{flex:none;width:122px;background:var(--jx-p1);border-right:1px solid var(--jx-ln)}
.wv-n{display:flex;justify-content:space-between;align-items:center;gap:.3rem;height:34px;padding:0 .5rem;font-size:.72rem;border-bottom:1px solid var(--jx-ln);cursor:pointer;white-space:nowrap}
.wv-n:hover{background:var(--jx-hov)}.wv-n.on{background:var(--jx-sel)}.wv-n.gh{color:var(--jx-wnfg);font-style:italic}.wv-n em{font-style:normal;color:var(--jx-num);font-size:.68rem;max-width:56px;overflow:hidden;text-overflow:ellipsis}
.wv-ax{height:24px;border-bottom:1px solid var(--jx-ln);font-size:.64rem;color:var(--jx-mu);padding:.4rem .5rem 0}
.wv-sc{flex:1;min-width:0;overflow-x:auto;touch-action:pan-x pan-y}.wv-sc svg{display:block;cursor:crosshair}
.wv-rd{display:flex;gap:.9rem;flex-wrap:wrap;padding:.45rem .7rem;font-size:.74rem;border-top:1px solid var(--jx-ln);background:var(--jx-p1);color:var(--jx-mu)}.wv-rd b{color:var(--jx-tx)}
.wv-ln .k{color:#c084fc}.wv-ln .n{color:#fbbf24}.wv-ln .c{color:#64748b}.wv-ln .o{color:#7dd3fc}
.wv-cd{margin-top:.8rem;border-radius:.9rem;background:var(--jx-bg);border:1px solid var(--jx-ln);overflow:hidden}.wv-cd h4{margin:0;padding:.35rem .7rem;font-size:.68rem;font-weight:800;color:var(--jx-mu);background:var(--jx-p2);letter-spacing:.05em}
.wv-ln{display:flex;font-size:.76rem;line-height:1.65;color:var(--jx-sub);white-space:pre;overflow-x:auto}.wv-ln i{flex:none;width:2.1rem;text-align:right;padding-right:.6rem;color:var(--jx-mu);font-style:normal;user-select:none}.wv-ln.hl{background:var(--jx-sel)}.wv-ln.bg{background:var(--jx-bdbg)}.wv-ln.fx{background:var(--jx-okbg)}
.wv-q{font-size:.95rem;font-weight:800;line-height:1.55;margin:.2rem 0 .6rem}.wv-st{display:flex;gap:.3rem;margin-bottom:.5rem}.wv-st i{flex:1;height:.28rem;border-radius:.2rem;background:var(--pt-soft)}.wv-st i.on{background:var(--pt-acc)}.wv-st i.ok{background:#10b981}
.wv-o{display:block;width:100%;text-align:left;padding:.6rem .75rem;margin:.3rem 0;border-radius:.75rem;border:1px solid var(--pt-line);background:var(--pt-card);font:inherit;font-size:.82rem;line-height:1.5;color:inherit;cursor:pointer}.wv-o:hover{border-color:var(--pt-acc)}
.wv-o.ok{border-color:#10b981;background:#ecfdf5}.wv-o.ng{border-color:#f87171;background:#fef2f2}html.dark .wv-o.ok{background:#052e22}html.dark .wv-o.ng{background:#3b1217}
.wv-fb{margin:.5rem 0;padding:.65rem .8rem;border-radius:.75rem;background:var(--pt-soft);font-size:.8rem;line-height:1.65}
.wv-hint{font-size:.78rem;color:var(--pt-sub);margin:.4rem 0;padding:.5rem .7rem;border-left:3px solid #f59e0b;background:var(--pt-soft);border-radius:.3rem}
`);
  const T32 = 32;
  const P = (s) => s.split(',').map((x) => { const [v, d] = x.split(':'); return [v, +d]; });
  const expand = (arr) => { const o = []; arr.forEach(([v, d]) => { for (let i = 0; i < d; i++) o.push(v); }); return o.slice(0, T32); };
  const sig = (n, k, s, o) => Object.assign({ n, k, v: k === 'clk' ? null : expand(P(s)) }, o || {});
  const clkA = { n: 'clk', k: 'clk', v: Array.from({ length: T32 }, (_, t) => (t % 2 === 0 ? '1' : '0')) };
  const cntA = Array.from({ length: 16 }, (_, c) => [c.toString(16), 2]);
  // CDC: clk_b 상승 에지(t=1,4,7,...)에서 cnt_a 를 잡는다. t=16 은 값이 바뀌는 순간이라 중간값 f 가 잡힌다.
  const cdcB = (glitch) => { const o = []; let cur = '0'; for (let t = 0; t < T32; t++) { if ((t - 1) % 3 === 0 && t >= 1) { const c = Math.floor(t / 2); cur = (t === 16 ? (glitch ? 'f' : '8') : c.toString(16)); } o.push(cur); } return o; };
  const CASES = [
    { id: 'hs', t: '핸드셰이크에서 데이터 유실', k: 'valid / ready', brief: '생산자가 보낸 값이 소비자에게 다른 값으로 도착했다. 테스트벤치가 사이클 6에서 불일치를 알렸다.', fail: 6, bug: 4, hint1: '결과(data_q)가 틀린 곳에서 거슬러 올라가며 data가 언제 바뀌는지 본다. valid와 ready를 같이 읽는다.',
      sg: [clkA, sig('valid', 'bit', '0:4,1:12,0:4,1:6,0:6'), sig('ready', 'bit', '0:10,1:2,0:8,1:4,0:8'), sig('data', 'bus', '00:4,a1:4,b2:8,00:4,c3:6,00:6'), sig('data_q', 'bus', '00:12,b2:12,c3:8', { gh: sig('data_q', 'bus', '00:12,a1:12,c3:8').v })],
      why1: '사이클 4에서 valid가 1이고 ready가 0인데 data가 a1에서 b2로 바뀌었다. 받아 가기 전에 값이 바뀐 거다.',
      code: ['always_ff @(posedge clk) begin', '  if (!rst_n) valid <= 0;', '  else if (have_new) begin', '    valid <= 1;', '    data  <= next_data;', '  end', '  if (valid && ready) valid <= 0;', 'end'], link: { valid: [2, 4, 7], data: [5], ready: [7], data_q: [5] }, bugL: [3, 4, 5], fixL: ["  else if (have_new && (!valid || ready)) begin"], fixAt: 3,
      cause: { a: 0, o: ['valid가 1이고 ready가 0인 동안 data가 바뀌었다', 'ready가 너무 늦게 올라왔다', '소비자가 클록의 잘못된 에지에서 값을 잡았다', 'valid가 너무 일찍 올라갔다'], why: 'ready는 얼마든지 늦어도 되고 valid도 먼저 올라가도 된다. 규칙은 하나다. valid가 1이면 ready가 1이 되어 받아 갈 때까지 data를 유지해야 한다.' },
      fix: { a: 2, o: ['ready를 항상 1로 묶는다', 'data를 한 사이클 늦춰서 내보낸다', '받아 갈 때까지(valid && ready) 새 값을 싣지 않고 data를 유지한다', 'valid를 한 사이클만 내보낸다'], why: '새 데이터는 비어 있거나(!valid) 방금 받아 갔을 때(ready)만 싣는다. ready를 묶거나 한 사이클만 보내는 것은 프로토콜 자체를 깬다.' } },
    { id: 'rst', t: '시작했는데 아무 일도 안 일어남', k: '리셋과 시작 신호', brief: 'start를 줬는데 busy가 한 번도 올라오지 않는다. 테스트벤치가 사이클 15에서 시간 초과를 알렸다.', fail: 15, bug: 4, hint1: 'busy는 한 번도 올라오지 않았다. start가 들어온 순간 rst_n은 어땠는지 본다.',
      sg: [clkA, sig('rst_n', 'bit', '0:10,1:22'), sig('start', 'bit', '0:8,1:2,0:22'), sig('state', 'bus', 'IDLE:32'), sig('busy', 'bit', '0:32', { gh: sig('busy', 'bit', '0:12,1:12,0:8').v })],
      why1: 'start가 사이클 4에 들어왔는데 그때 rst_n은 아직 0이다. 리셋 중에 온 start는 FSM이 무시한다.',
      code: ['always_ff @(posedge clk or negedge rst_n)', '  if (!rst_n) state <= IDLE;', '  else case (state)', '    IDLE: if (start) state <= RUN;', '    RUN:  if (finish) state <= IDLE;', '  endcase', 'assign busy = (state == RUN);'], link: { rst_n: [1], start: [4], state: [1, 4, 5], busy: [7] }, bugL: [2, 4], fixL: ['    IDLE: if (start || start_q) state <= RUN;   // start_q: 리셋 중에 온 start를 붙잡아 둔 것'], fixAt: 4,
      cause: { a: 1, o: ['start 펄스의 폭이 너무 짧다', 'start가 리셋이 풀리기 전에 들어와서 FSM이 무시했다', 'busy를 만드는 조합 논리가 잘못되었다', '클록이 들어오지 않고 있다'], why: '클록은 계속 들어오고 busy 논리도 문제없다. start가 리셋 중(rst_n=0)에 지나가 버려서 FSM이 보지 못한 거다.' },
      fix: { a: 3, o: ['리셋을 더 길게 건다', 'start 폭을 두 사이클로 늘려 본다', 'busy를 항상 1로 만든다', '리셋이 풀린 뒤에 start를 내보내거나, 리셋 중에 온 start를 붙잡아 두었다가 처리한다'], why: '폭을 늘리면 우연히 걸릴 수 있지만 타이밍이 조금만 바뀌어도 다시 깨진다. 순서를 지키거나 붙잡아 두는 것이 근본 해결이다.' } },
    { id: 'cdc', t: '다른 클록으로 넘긴 값이 깨짐', k: '클록 도메인 넘기기', brief: 'A 클록 쪽 카운터를 B 클록 쪽에서 읽는데 한 번 값이 튀었다. 테스트벤치가 사이클 9에서 불일치를 알렸다.', fail: 9, bug: 8, hint1: '마커로 cnt_a가 바뀌는 순간과 clk_b가 올라가는 순간을 맞춰 본다. 7에서 8로 바뀔 때 몇 비트가 바뀌나요?',
      sg: [clkA, { n: 'clk_b', k: 'clk', v: Array.from({ length: T32 }, (_, t) => ((t - 1 + 3) % 3 < 2 ? '1' : '0')) }, { n: 'cnt_a', k: 'bus', v: expand(cntA) }, { n: 'data_b', k: 'bus', v: cdcB(true), gh: cdcB(false) }],
      why1: '사이클 8에서 cnt_a가 7(0111)에서 8(1000)로 바뀌는 순간 clk_b가 값을 잡았다. 네 비트가 모두 바뀌는 순간이라 f(1111)가 잡혔다.',
      code: ['// A 클록 도메인', 'always_ff @(posedge clk_a) cnt_a <= cnt_a + 1;', '', '// B 클록 도메인', 'always_ff @(posedge clk_b) data_b <= cnt_a;'], link: { cnt_a: [2, 5], data_b: [5], clk_b: [5] }, bugL: [5], fixL: ['always_ff @(posedge clk_a) cnt_g <= bin2gray(cnt_a + 1);', 'always_ff @(posedge clk_b) data_b <= gray_sync2;   // 2단 동기기를 거친 그레이 코드'], fixAt: 5,
      cause: { a: 2, o: ['clk_b가 너무 느려서 값을 놓쳤다', 'cnt_a 카운터가 잘못 증가했다', '값이 여러 비트 한꺼번에 바뀌는 순간 다른 클록으로 그대로 받아서 중간값이 잡혔다', '플립플롭의 셋업 시간이 모자란 한 비트의 문제다'], why: '비트마다 도착 시간이 조금씩 달라서, 바뀌는 순간에 잡으면 일부는 옛 값 일부는 새 값이 섞인다. 한 비트짜리 신호의 준안정과는 다른 문제다.' },
      fix: { a: 1, o: ['비트마다 2단 플립플롭 동기기를 붙인다', '한 번에 한 비트만 바뀌는 그레이 코드로 넘기거나 핸드셰이크·비동기 FIFO를 쓴다', 'clk_b를 더 빠르게 한다', '카운터를 더 느리게 증가시킨다'], why: '비트마다 따로 동기화하면 비트들이 서로 다른 사이클에 도착해 문제가 그대로다. 한 번에 한 비트만 바뀌게 하거나 값을 묶어서 넘겨야 한다.' } },
    { id: 'fsm', t: '상태 기계가 멈춰서 안 나옴', k: '펄스를 놓친 FSM', brief: 'req를 보냈는데 state가 WAIT에서 영원히 머무른다. 테스트벤치가 사이클 14에서 시간 초과를 알렸다.', fail: 14, bug: 2, hint1: 'req, ack, state가 바뀌는 순서를 읽는다. ack가 먼저 지나가 버리지는 않았나요?',
      sg: [clkA, sig('req', 'bit', '0:4,1:2,0:26'), sig('ack', 'bit', '0:4,1:2,0:26'), sig('state', 'bus', 'IDLE:6,WAIT:26', { gh: sig('state', 'bus', 'IDLE:6,WAIT:2,DONE:2,IDLE:22').v }), sig('done', 'bit', '0:32', { gh: sig('done', 'bit', '0:8,1:2,0:22').v })],
      why1: 'ack가 사이클 2에 지나갔는데 FSM은 사이클 3에야 WAIT로 들어간다. WAIT에서 ack를 기다리지만 그 펄스는 이미 지나갔다.',
      code: ['case (state)', '  IDLE: if (req) state <= WAIT;', '  WAIT: if (ack) state <= DONE;', '  DONE: state <= IDLE;', 'endcase'], link: { req: [2], ack: [3], state: [2, 3, 4], done: [4] }, bugL: [3], fixL: ['  WAIT: if (ack || ack_seen) state <= DONE;   // ack_seen: ack 를 붙잡아 둔 비트'], fixAt: 3,
      cause: { a: 3, o: ['state 레지스터가 리셋되지 않았다', 'req 펄스가 너무 길다', '클록이 멈췄다', 'ack가 한 사이클짜리 펄스인데 FSM이 WAIT에 들어가기 전에 지나가 버렸다'], why: '클록도 리셋도 정상이다. 빠른 슬레이브가 req와 같은 사이클에 ack를 냈고, FSM은 그 다음 사이클에야 ack를 보기 시작했다.' },
      fix: { a: 0, o: ['ack를 붙잡아 두는 비트(스티키)를 두거나 ack를 레벨 신호로 유지하는 핸드셰이크로 바꾼다', 'WAIT에서 일정 시간이 지나면 강제로 DONE으로 간다', 'req를 더 길게 낸다', 'ack를 두 사이클로 늘리도록 슬레이브에게 요구한다'], why: '시간 초과로 넘기면 증상만 가린다. 펄스는 놓칠 수 있다고 보고 붙잡아 두거나, 받았다는 것을 레벨로 주고받아야 한다.' } },
    { id: 'fifo', t: '가득 찬 FIFO에 한 번 더 씀', k: 'full 플래그', brief: '쓴 순서대로 읽는데 맨 처음 값이 바뀌어 나온다. 테스트벤치가 사이클 12에서 불일치를 알렸다. (깊이 4)', fail: 12, bug: 5, hint1: 'count가 4가 되는 순간 full은 어떤가요? 그 순간 wr_en은 어떻게 돼 있나요?',
      sg: [clkA, sig('wr_en', 'bit', '0:2,1:10,0:20'), sig('wdata', 'bus', '00:2,11:2,12:2,13:2,14:2,15:2,00:20'), sig('count', 'bus', '0:4,1:2,2:2,3:2,4:2,5:12,4:2,3:2,2:4'), sig('full', 'bit', '0:12,1:20', { gh: sig('full', 'bit', '0:10,1:14,0:8').v }), sig('rd_en', 'bit', '0:22,1:6,0:4'), sig('rdata', 'bus', '00:24,15:2,12:2,13:2,00:2', { gh: sig('rdata', 'bus', '00:24,11:2,12:2,13:2,00:2').v })],
      why1: '사이클 5에서 count가 4로 가득 찼는데 full은 아직 0이라 wr_en이 그대로 1이다. 다섯 번째 값이 들어가 맨 처음 칸을 덮어썼다.',
      code: ['always_ff @(posedge clk) full <= (count == DEPTH);', 'assign wr_ok = wr_req && !full;', 'always_ff @(posedge clk)', '  if (wr_ok) begin', '    mem[wr_ptr] <= wdata; wr_ptr <= wr_ptr + 1; count <= count + 1;', '  end'], link: { full: [1, 2], wr_en: [2, 4], count: [1, 5], wdata: [5], rdata: [5] }, bugL: [1], fixL: ['assign full = (count == DEPTH);   // 레지스터를 거치지 않고 바로 만든다'], fixAt: 1,
      cause: { a: 1, o: ['읽기 포인터가 너무 빨리 움직였다', 'full이 count가 4가 된 뒤 한 사이클 늦게 올라와서, 가득 찬 뒤 한 번 더 써졌다', 'wdata가 잘못 들어왔다', 'count의 증가가 한 사이클 느리다'], why: 'full을 레지스터로 만들면 count가 4가 된 그 사이클에는 아직 0이다. 그 사이클의 쓰기 요청이 통과해서 가득 찬 칸을 덮어쓴다.' },
      fix: { a: 3, o: ['읽기를 더 빨리 시작한다', 'FIFO 깊이를 5로 늘린다', 'wr_en을 한 사이클 늦춰서 보낸다', 'full을 count에서 바로(조합으로) 만들거나 count가 DEPTH-1일 때 미리 올린다'], why: '깊이를 늘리면 같은 문제가 한 칸 뒤로 밀릴 뿐이다. full은 쓰기를 막는 판단에 쓰이므로 한 사이클도 늦으면 안 된다.' } },
    { id: 'ob1', t: '펄스 폭이 한 사이클 길다', k: '카운터 비교', brief: '스펙은 4사이클 폭의 펄스인데 더 길어 보인다. 테스트벤치가 사이클 8에서 폭 불일치를 알렸다.', fail: 8, bug: 7, hint1: '마커 A, B로 pulse_o가 높은 폭을 재 본다. 스펙은 4사이클이다.',
      sg: [clkA, sig('start', 'bit', '0:4,1:2,0:26'), sig('cnt', 'bus', '0:6,0:2,1:2,2:2,3:2,4:2,0:16'), sig('pulse_o', 'bit', '0:6,1:10,0:16', { gh: sig('pulse_o', 'bit', '0:6,1:8,0:18').v })],
      why1: 'pulse_o는 사이클 3부터 7까지 5사이클 높았다. 스펙대로면 사이클 6에서 끝나고 사이클 7에는 낮아야 한다.',
      code: ['if (start) begin cnt <= 0; pulse_o <= 1; end', 'else if (pulse_o) begin', '  cnt <= cnt + 1;', '  if (cnt == 4) pulse_o <= 0;', 'end'], link: { start: [1], cnt: [1, 3, 4], pulse_o: [1, 4] }, bugL: [4], fixL: ['  if (cnt == 3) pulse_o <= 0;   // 0부터 세므로 마지막 값은 N-1'], fixAt: 4,
      cause: { a: 0, o: ['cnt를 0부터 세는데 종료 조건을 4로 두어 한 사이클 더 높게 유지됐다', 'start가 한 사이클 늦게 들어왔다', 'cnt가 한 번 더 증가했다', 'pulse_o를 레지스터로 한 번 더 받아서 늦어졌다'], why: '0부터 세면 N사이클을 채운 마지막 값은 N-1이다. 비교값이 N이면 그 값이 나올 때까지 한 번 더 높게 유지된다.' },
      fix: { a: 1, o: ['cnt의 비트 폭을 한 비트 늘린다', '종료 조건을 cnt == 3 (N-1)으로 바꾼다', 'start를 한 사이클 짧게 준다', 'pulse_o를 한 번 더 레지스터에 받는다'], why: '비트 폭이나 출력 레지스터는 폭에 영향이 없다. 종료 조건의 기준만 맞으면 된다.' } },
  ];
  const ST = [{ n: '처음 어긋난 곳' }, { n: '원인' }, { n: '고치는 법' }];
  let W = null;
  const hexv = (s) => (s === 'x' ? 'X' : s.toUpperCase());
  function menu() {
    W = null; J.timers.forEach((h) => { clearTimeout(h); clearInterval(h); }); J.timers = [];
    const sc = J.load('wave').sc || {};
    let h = J.head('설계 직무', '파형 디버거') + J.sub(J.W('원인이 시작된 사이클 찾기', 'Find the cycle where the bug begins'), CASES.filter((c) => sc[c.id] != null).length, CASES.length) + J.tiles(CASES.map((c, i) => ({ i, n: i + 1, t: '사례 ' + (i + 1), tag: e(c.k), sc: sc[c.id] })));
    root.innerHTML = h;
    root.querySelectorAll('.jx-tile').forEach((b) => b.addEventListener('click', () => play(+b.dataset.i)));
  }
  function play(i, go) {
    if (!go && J.task && J.task(i, () => play(i, 1))) return;
    const c = CASES[i];
    W = { i, c, st: 0, A: null, B: null, cur: null, pts: 0, hints: 0, hintOn: false, done: [], rev: false, sel: null, fb: null, link: null };
    root.innerHTML = J.head('설계 직무', c.t, `<button class="jx-btn sm" id="wvMenu">${e('사례 목록')}</button>`) + `<div class="jx-two"><div><div class="jx-stage eda" id="wvStage"></div><div class="wv-cd eda" id="wvCode"></div></div><div class="jx-card" id="wvSide"></div></div>`;
    document.getElementById('wvMenu').onclick = menu; viewer(); code(); side();
  }
  function rowsH() { return W.c.sg.length + (W.rev ? W.c.sg.filter((s) => s.gh).length : 0); }
  function valAt(s, t, ghost) { if (s.k === 'clk') return s.v[t]; return (ghost ? s.gh : s.v)[t]; }
  function viewer() {
    const c = W.c, host = document.getElementById('wvStage'), avail = Math.max(300, host.clientWidth || root.clientWidth || 600) - 122, tw = Math.max(14, Math.min(38, Math.floor(avail / T32)));
    W.tw = tw; const RH = 34, rows = [];
    c.sg.forEach((s) => { rows.push({ s, g: false }); if (W.rev && s.gh) rows.push({ s, g: true }); });
    const Wd = tw * T32, H = rows.length * RH;
    let svg = `<svg width="${Wd}" height="${H}" viewBox="0 0 ${Wd} ${H}" id="wvSvg">`;
    // 사이클 배경 줄
    for (let k = 0; k < 16; k++) svg += `<rect x="${k * 2 * tw}" y="0" width="${2 * tw}" height="${H}" fill="${k % 2 ? 'var(--jx-hov)' : 'transparent'}"/>`;
    if (W.rev) svg += `<rect x="${c.bug * 2 * tw}" y="0" width="${2 * tw}" height="${H}" fill="var(--jx-bd)" fill-opacity=".2"/>`;
    ['A', 'B'].forEach((m) => { if (W[m] != null) svg += `<rect x="${W[m] * 2 * tw}" y="0" width="${2 * tw}" height="${H}" fill="${m === 'A' ? 'var(--jx-wn)' : 'var(--jx-pu)'}" fill-opacity=".22"/>`; });
    rows.forEach((r, ri) => {
      const y0 = ri * RH, s = r.s, v = r.g ? s.gh : s.v, col = r.g ? 'var(--jx-wn)' : s.k === 'clk' ? 'var(--jx-mu)' : s.k === 'bit' ? 'var(--jx-ok)' : 'var(--jx-ac)';
      svg += `<path d="M0 ${y0 + RH}H${Wd}" stroke="var(--jx-ln)"/>`;
      if (s.k === 'clk' || s.k === 'bit') {
        let d = '', prev = null;
        for (let t = 0; t < T32; t++) { const hi = v[t] === '1' ? y0 + 7 : y0 + 23; if (prev === null) d += `M${t * tw} ${hi}`; else if (prev !== hi) d += `L${t * tw} ${prev}L${t * tw} ${hi}`; prev = hi; d += `L${(t + 1) * tw} ${hi}`; }
        svg += `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.7" ${r.g ? 'stroke-dasharray="4 3"' : ''}/>`;
      } else {
        let t = 0;
        while (t < T32) {
          let u = t; while (u + 1 < T32 && v[u + 1] === v[t]) u++;
          const x1 = t * tw, x2 = (u + 1) * tw, bad = v[t] === 'x', s2 = 3;
          svg += `<path d="M${x1 + s2} ${y0 + 6}H${x2 - s2}L${x2} ${y0 + 15}L${x2 - s2} ${y0 + 24}H${x1 + s2}L${x1} ${y0 + 15}Z" fill="${bad ? 'var(--jx-bd)' : col}" fill-opacity="${bad ? .4 : .13}" stroke="${bad ? 'var(--jx-bd)' : col}" stroke-width="1.4" ${r.g ? 'stroke-dasharray="4 3"' : ''}/>`;
          if ((x2 - x1) >= 18) svg += `<text x="${(x1 + x2) / 2}" y="${y0 + 19}" font-size="10.5" text-anchor="middle" fill="${bad ? 'var(--jx-bdfg)' : 'var(--jx-tx)'}" font-family="ui-monospace,monospace">${esc(hexv(v[t]))}</text>`;
          t = u + 1;
        }
      }
    });
    // 실패 깃발
    svg += `<path d="M${c.fail * 2 * tw + tw} 0V${H}" stroke="var(--jx-bd)" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    if (W.cur != null) svg += `<path d="M${W.cur * tw + tw / 2} 0V${H}" stroke="var(--jx-tx)" stroke-opacity=".55"/>`;
    svg += '</svg>';
    let nm = `<div class="wv-ax">${e('사이클')}</div>`;
    rows.forEach((r) => { nm += `<div class="wv-n${r.g ? ' gh' : ''}${W.link && W.link === r.s.n && !r.g ? ' on' : ''}" data-n="${esc(r.s.n)}"><span class="jx-mono">${esc(r.s.n)}${r.g ? ' ' + e('(기대)') : ''}</span><em class="jx-mono" data-v="${esc(r.s.n)}${r.g ? '~' : ''}"></em></div>`; });
    let ax = '<svg width="' + Wd + '" height="24" style="display:block;border-bottom:1px solid var(--jx-ln)">';
    for (let k = 0; k < 16; k++) ax += `<text x="${k * 2 * tw + tw}" y="16" font-size="10" fill="${k === c.fail ? 'var(--jx-bd)' : 'var(--jx-mu)'}" text-anchor="middle" font-weight="${k === c.fail ? 800 : 500}">${k}</text>`;
    ax += `<text x="${c.fail * 2 * tw + tw}" y="9" font-size="8" fill="var(--jx-bd)" text-anchor="middle" font-weight="800">${e('실패')}</text></svg>`;
    host.innerHTML = `<div class="wv-bar"><b>${e('파형')}</b><span>${e('눌러서 마커 A, 다시 눌러서 마커 B. 신호 이름을 누르면 코드에서 그 신호를 찾아 준다.')}</span><span style="flex:1"></span><button class="jx-btn sm" id="wvClr">${e('마커 지우기')}</button></div>
      <div class="wv-body"><div class="wv-nm">${nm}</div><div class="wv-sc">${ax}${svg}</div></div><div class="wv-rd" id="wvRd"></div>`;
    document.getElementById('wvClr').onclick = () => { W.A = W.B = null; viewer(); };
    host.querySelector('.wv-nm').addEventListener('click', (ev) => { const n = ev.target.closest('.wv-n'); if (!n || n.classList.contains('gh')) return; W.link = W.link === n.dataset.n ? null : n.dataset.n; viewer(); code(); });
    const sv = document.getElementById('wvSvg');
    const tk = (ev) => { const r = sv.getBoundingClientRect(); return Math.max(0, Math.min(T32 - 1, Math.floor((ev.clientX - r.left) / W.tw))); };
    sv.addEventListener('pointermove', (ev) => { W.cur = tk(ev); cursor(); });
    sv.addEventListener('click', (ev) => {
      const cy = Math.floor(tk(ev) / 2);
      if (W.A == null || (W.A != null && W.B != null)) { W.A = cy; W.B = null; } else W.B = cy;
      W.cur = tk(ev); viewer(); cursor(); side();
    });
    host.querySelector('.wv-sc').addEventListener('scroll', () => {});
    cursor();
  }
  function cursor() {
    if (!W) return; const c = W.c, t = W.cur;
    document.querySelectorAll('#wvStage [data-v]').forEach((el) => { const g = el.dataset.v.endsWith('~'), nm = el.dataset.v.replace('~', ''), s = c.sg.find((x) => x.n === nm); el.textContent = t == null ? '' : hexv(String(valAt(s, t, g))); });
    const old = document.querySelector('#wvSvg .wv-cur'); if (old) old.remove();
    const sv = document.getElementById('wvSvg'); if (sv && t != null) { const l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); l.setAttribute('class', 'wv-cur'); l.setAttribute('d', `M${t * W.tw + W.tw / 2} 0V${sv.getAttribute('height')}`); l.setAttribute('stroke', 'var(--jx-tx)'); l.setAttribute('stroke-opacity', '.55'); sv.appendChild(l); }
    const rd = document.getElementById('wvRd'); if (!rd) return;
    let h = `<span>${e('커서')}: <b class="jx-mono">${t == null ? '-' : Math.floor(t / 2)}</b> ${e('사이클')}</span>`;
    h += `<span>A: <b class="jx-mono">${W.A == null ? '-' : W.A}</b></span><span>B: <b class="jx-mono">${W.B == null ? '-' : W.B}</b></span>`;
    if (W.A != null && W.B != null) h += `<span>${e('차이')}: <b class="jx-mono">${Math.abs(W.B - W.A)}</b> ${e('사이클')}${Math.abs(W.B - W.A) ? ` · ${e('폭')} <b class="jx-mono">${Math.abs(W.B - W.A) + 1}</b> ${e('사이클')}` : ''}</span>`;
    rd.innerHTML = h;
  }
  // 코드 색: 예약어, 숫자, 연산자, 주석
  const hue = (l) => { const k = l.indexOf('//'), a = k < 0 ? l : l.slice(0, k), b = k < 0 ? '' : l.slice(k); return esc(a).replace(/(&lt;=|&amp;&amp;|\|\||==)|\b(always_ff|assign|if|else|begin|end|case|endcase|posedge|negedge|or)\b|\b(\d+)\b/g, (m, o, w, n) => `<span class="${o ? 'o' : w ? 'k' : 'n'}">${m}</span>`) + (b ? `<span class="c">${esc(T(b))}</span>` : ''); };
  function code() {
    const c = W.c, el = document.getElementById('wvCode'); const lk = W.link && c.link[W.link] || [];
    el.innerHTML = `<h4>RTL</h4>` + c.code.map((l, k) => { const n = k + 1, bg = W.st >= 2 && c.bugL.includes(n), fx = W.st >= 3 && n === c.fixAt; return `<div class="wv-ln${lk.includes(n) ? ' hl' : ''}${bg ? ' bg' : ''}"><i>${n}</i><span>${hue(l)}</span></div>`; }).join('') +
      (W.st >= 3 ? `<h4>${e('고친 모습')}</h4>` + c.fixL.map((l) => `<div class="wv-ln fx"><i>+</i><span>${hue(l)}</span></div>`).join('') : '');
  }
  function side() {
    const c = W.c; let h = `<div class="wv-st">${ST.map((s, k) => `<i class="${k < W.st ? 'ok' : k === W.st ? 'on' : ''}"></i>`).join('')}</div><p class="jx-note" style="margin:0">${e('사례')} ${W.i + 1} / ${CASES.length} · ${e(c.k)}</p>`;
    if (W.st === 0) {
      h += `<p class="jx-note">${e(c.brief)}</p><p class="wv-q">${e('원인이 시작된 사이클은 어디일까요?')}</p><p class="jx-note">${e('파형에서 사이클을 눌러 마커 A로 표시한 뒤 제출한다. 빨간 점선은 테스트벤치가 실패를 알린 곳이다.')}</p>`;
      if (W.hintOn) h += `<div class="wv-hint">${e(c.hint1)}</div>`;
      h += `<div style="display:flex;gap:.4rem;flex-wrap:wrap"><button class="jx-btn pri" id="wvGo" ${W.A == null ? 'disabled' : ''}>${W.A == null ? e('사이클 먼저 선택') : e('사이클') + ' ' + W.A + ' ' + e('제출')}</button>${W.hintOn ? '' : `<button class="jx-btn" id="wvHint">${e('힌트 (-1점)')}</button>`}</div>`;
      if (W.fb) h += `<div class="wv-fb">${W.fb}</div>`;
    } else if (W.st === 1 || W.st === 2) {
      const q = W.st === 1 ? c.cause : c.fix;
      h += `<div class="wv-fb">${W.fb0 || ''}</div><p class="wv-q">${e(W.st === 1 ? '왜 이런 일이 생겼을까요?' : '어떻게 고칠까요?')}</p>`;
      h += q.o.map((o, k) => `<button class="wv-o${W.sel != null ? (k === q.a ? ' ok' : k === W.sel ? ' ng' : '') : ''}" data-k="${k}" ${W.sel != null ? 'disabled' : ''}>${e(o)}</button>`).join('');
      if (W.sel != null) { h += `<div class="wv-fb"><b>${W.sel === q.a ? e('정답') : e('오답')}</b><br>${e(q.why)}</div><button class="jx-btn pri" id="wvNext">${e(W.st === 1 ? '고치는 법 고르기' : '결과 보기')}</button>`; }
    } else {
      const pct = Math.round(W.pts / 10 * 100), pr = J.load('wave'), sc = Object.assign({}, pr.sc); sc[c.id] = Math.max(sc[c.id] || 0, pct);
      const best = Math.round(Object.values(sc).reduce((a, b) => a + b, 0) / CASES.length); J.save('wave', { sc, best, unit: '%' });
      h += `<div style="display:flex;align-items:center;gap:1rem;margin:.5rem 0">${J.score(pct)}<span class="jx-note">${W.pts} / 10${W.hints ? ' · ' + e('힌트') + ' ' + W.hints : ''}</span></div><div class="wv-fb"><b>${e('정리')}</b><br>${e(c.why1)}<br>${e(c.cause.why)}</div>`;
      h += `<div style="display:flex;gap:.4rem;flex-wrap:wrap"><button class="jx-btn" id="wvAgain">${e('다시 하기')}</button>${CASES[W.i + 1] ? `<button class="jx-btn pri" id="wvNx">${e('다음 사례')}</button>` : ''}</div>`;
    }
    const el = document.getElementById('wvSide'); el.innerHTML = h;
    const q = (id) => document.getElementById(id);
    if (q('wvGo')) q('wvGo').onclick = submit1; if (q('wvHint')) q('wvHint').onclick = () => { W.hintOn = true; W.hints++; side(); };
    el.querySelectorAll('.wv-o').forEach((b) => b.addEventListener('click', () => { const k = +b.dataset.k, qq = W.st === 1 ? c.cause : c.fix; W.sel = k; J.wlog((W.st === 1 ? J.W('원인: ', 'Cause: ') : J.W('수정안: ', 'Fix: ')) + T(qq.o[k])); if (k === qq.a) W.pts += W.st === 1 ? 4 : 2; side(); }));
    if (q('wvNext')) q('wvNext').onclick = () => { W.st++; W.sel = null; W.fb0 = ''; if (W.st === 2) W.fb0 = ''; code(); side(); };
    if (q('wvAgain')) q('wvAgain').onclick = () => play(W.i); if (q('wvNx')) q('wvNx').onclick = () => play(W.i + 1);
  }
  function submit1() {
    J.wlog(J.W(`원인 사이클 지목: ${W.A}`, `Cause marked at cycle ${W.A}`));
    const c = W.c, d = Math.abs(W.A - c.bug); let p = d === 0 ? 4 : d === 1 ? 2 : 0; p = Math.max(0, p - (W.hintOn ? 1 : 0)); W.pts += p;
    W.rev = true; W.st = 1; W.sel = null;
    W.fb0 = (d === 0 ? '<b>' + e('정확함.') + '</b> ' : d === 1 ? '<b>' + e('근접.') + '</b> ' + J.W(`원인이 시작된 곳은 사이클 ${c.bug}. `, `The cause starts at cycle ${c.bug}. `) : '<b>' + e('벗어남.') + '</b> ' + J.W(`원인이 시작된 곳은 사이클 ${c.bug}. `, `The cause starts at cycle ${c.bug}. `)) + e(c.why1);
    viewer(); code(); side();
  }
  menu();
});
/* ===== 직무 역량 리포트: 이 기기에 남은 체험 기록으로 강점과 보완할 점을 정리한다 ===== */
JX.reg('rep', (root) => {
  const J = window.JX, W = J.W, esc = J.esc, T = J.T, P = J.c.lang;
  J.css('jx-rep', `
.rp-top{display:grid;grid-template-columns:minmax(0,1fr);gap:1.2rem;padding:1.3rem;border-radius:1.3rem;background:#111a33;color:#fff}@media(min-width:700px){.rp-top{grid-template-columns:15rem minmax(0,1fr);align-items:center}}.rp-top>svg{display:block;width:100%;max-width:15rem;margin:0 auto}.rp-top h3{font-size:1.5rem;font-weight:800;letter-spacing:-.02em}.rp-top p{margin-top:.3rem;font-size:.9rem;line-height:1.7;color:#b9c4e6}
.rp-jb{display:grid;gap:.55rem;margin-top:1rem}.rp-jb div{display:grid;grid-template-columns:7.2rem 1fr 3.2rem;gap:.7rem;align-items:center;font-size:.84rem;font-weight:700}.rp-jb i{display:block;height:.45rem;border-radius:.3rem;background:rgba(255,255,255,.14);overflow:hidden}.rp-jb i s{display:block;height:100%;border-radius:.3rem}.rp-jb em{font-style:normal;text-align:right;font-variant-numeric:tabular-nums;color:#b9c4e6}
.rp-g{display:grid;gap:1.4rem;margin-top:1.6rem}@media(min-width:760px){.rp-g{grid-template-columns:18rem minmax(0,1fr)}}.rp-g h3,.rp-l h3{font-size:1.1rem;font-weight:800;margin-bottom:.5rem}.rp-g svg{display:block;width:100%;max-width:18rem;margin:0 auto}
.rp-c{padding:.8rem 0;border-top:1px solid var(--pt-line)}.rp-c:first-of-type{border-top:0}.rp-c b{font-size:.95rem;font-weight:800}.rp-c b em{float:right;font-style:normal;color:var(--pt-acc);font-variant-numeric:tabular-nums}.rp-c p{font-size:.85rem;line-height:1.6;color:var(--pt-sub);margin-top:.1rem}
.rp-l{margin-top:1.7rem}.rp-l button.r{display:flex;align-items:center;gap:.8rem;width:100%;padding:.8rem .2rem;border:0;border-top:1px solid var(--pt-line);background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}.rp-l .r b{font-size:.94rem;font-weight:800}.rp-l .r small{display:block;font-size:.78rem;color:var(--pt-mute)}.rp-l .r em{margin-left:auto;font-style:normal;font-weight:800;font-size:.9rem;font-variant-numeric:tabular-nums;white-space:nowrap}.rp-l .r em.z{color:var(--pt-mute);font-weight:700;font-size:.8rem}
.rp-n{padding:1rem 1.1rem;border-radius:1rem;background:var(--pt-soft);margin-top:1.4rem}.rp-n b{font-weight:800}.rp-n p{margin:.2rem 0 .8rem;font-size:.9rem;line-height:1.7;color:var(--pt-sub)}
`);
  // 역량: [이름, 뜻, 관련 체험]
  const CP = [
    [W('데이터 해석', 'Reading data'), W('그래프와 맵에서 의미 있는 변화를 골라내기', 'Pick out meaningful change in charts and maps'), ['spc', 'wmap', 'fdc', 'fem', 'wave']],
    [W('원인 추적', 'Root cause'), W('후보를 좁히고 근거로 확인하기', 'Narrow suspects and confirm with evidence'), ['com', 'wmap', 'fdc', 'vac', 'wave']],
    [W('조건 최적화', 'Optimization'), W('상충하는 목표 사이에서 여유 있는 조건 찾기', 'Find settings with margin between competing goals'), ['rcp', 'fem', 'eco']],
    [W('안전과 절차', 'Safety and procedure'), W('위험을 먼저 막고 정해진 순서를 지키기', 'Contain risk first and follow the sequence'), ['alarm', 'vac', 'hld']],
    [W('기록과 전달', 'Communication'), W('사실만 골라 다음 사람이 움직일 수 있게 전하기', 'Pass on facts the next person can act on'), ['log', 'alarm', 'hld']],
    [W('손실 줄이기', 'Limiting loss'), W('시간, 웨이퍼, 예산을 아끼며 결정하기', 'Decide while saving time, wafers and budget'), ['spc', 'hld', 'rcp', 'eco', 'fdc']],
  ];
  const ex = J.c.exps(), by = {}, COL = { process: '#a78bfa', field: '#38bdf8', quality: '#34d399', design: '#fb923c' };
  ex.forEach((x) => { const v = Object.values(J.load(x.id).sc || {}); x.v = v; x.done = v.length; x.sum = v.reduce((a, b) => a + b, 0); by[x.id] = x; });
  const cov = (L) => { const n = L.reduce((a, x) => a + x.n, 0); return n ? Math.round(L.reduce((a, x) => a + Math.min(x.sum, x.n * 100), 0) / n) : 0; };
  const rn = ex.flatMap((x) => Object.values(J.load(x.id).rn || {})), rk = rn.filter(Boolean).length, tot = ex.reduce((a, x) => a + x.n, 0), done = ex.reduce((a, x) => a + Math.min(x.done, x.n), 0), cs = CP.map((c) => ({ n: c[0], d: c[1], L: c[2].map((k) => by[k]).filter(Boolean) })).map((c) => Object.assign(c, { s: cov(c.L), t: c.L.some((x) => x.done), av: (() => { const v = c.L.flatMap((x) => x.v); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; })() }));
  const pt = (k, r) => { const a = -Math.PI / 2 + k * Math.PI / 3; return [Math.cos(a) * r, Math.sin(a) * r]; };
  const hex = (f) => cs.map((c, k) => pt(k, f(c)).map((v) => v.toFixed(1)).join(',')).join(' ');
  const radar = `<svg viewBox="-150 -125 300 250" role="img" aria-label="${cs.map((c) => c.n + ' ' + c.s).join(', ')}">${[25, 50, 75, 100].map((r) => `<polygon points="${hex(() => r * .85)}" fill="none" stroke="var(--pt-line)" stroke-width="1.2"/>`).join('')}<polygon points="${hex((c) => Math.max(3, c.s * .85))}" fill="var(--pt-acc)" fill-opacity=".22" stroke="var(--pt-acc)" stroke-width="2.4" stroke-linejoin="round"/>${cs.map((c, k) => { const [x, y] = pt(k, 101); return `<text x="${x.toFixed(0)}" y="${(y + (y < -50 ? -2 : y > 50 ? 11 : 4)).toFixed(0)}" text-anchor="${Math.abs(x) < 10 ? 'middle' : x > 0 ? 'start' : 'end'}" font-size="12" font-weight="800" fill="var(--pt-sub)" ${Math.abs(x) > 10 ? `transform="translate(${x > 0 ? -12 : 12} 0)"` : ''}>${c.n}</text>`; }).join('')}</svg>`;
  // 다음에 할 체험: 점수가 가장 낮은 역량에서 아직 다 하지 않은 것
  const weak = cs.slice().sort((a, b) => a.s - b.s), nx = weak.flatMap((c) => c.L.filter((x) => x.done < x.n).sort((a, b) => (b.open - a.open) || (a.done - b.done)).map((x) => [c, x]))[0];
  const best = cs.filter((c) => c.av != null).sort((a, b) => b.av - a.av)[0];
  const secs = Object.keys(J.c.secs).map((k) => { const L = ex.filter((x) => x.view === k); return { k, t: P(...J.c.secs[k].t), L, s: cov(L) }; });
  root.innerHTML = J.head(W('직무 체험', 'Job practice'), W('내 직무 역량 리포트', 'My job skills report'), done ? `<button class="jx-btn sm" data-cp>${W('요약 복사', 'Copy summary')}</button>` : '') +
    `<div class="rp-top">${J.c.wafer().svg}<div><h3>${done ? W(`과제 ${tot}개 중 ${done}개 완료`, `${done} of ${tot} tasks done`) : W('아직 완료한 과제 없음', 'No tasks finished yet')}</h3><p>${done ? (best ? W(`지금까지 평균이 가장 높은 역량은 ${best.n}(${best.av}점)`, `Highest average so far: ${best.n} (${best.av})`) + (rn.length ? '<br>' + W(`보고 자리에서 받은 질문 ${rn.length}개 중 ${rk}개에 첫 답으로 근거를 제시`, `Backed up ${rk} of ${rn.length} questions on the first reply when reporting`) : '') : '') : W('과제 하나를 마치면 칩 하나가 켜지고 역량 점수가 쌓인다.', 'Each finished task lights a chip and builds your skill scores.')}</p><div class="rp-jb">${secs.map((s) => `<div><span>${esc(s.t)}</span><i><s style="width:${s.s}%;background:${COL[s.k]}"></s></i><em>${s.s}%</em></div>`).join('')}</div></div></div>
    <div class="rp-g"><div><h3>${W('역량 지도', 'Skill map')}</h3>${radar}</div><div>${cs.map((c) => `<div class="rp-c"><b>${c.n}<em>${c.s}</em></b><p>${c.d}</p></div>`).join('')}</div></div>
    ${nx ? `<div class="rp-n"><b>${W('다음에 할 체험', 'Do next')}: ${esc(T(nx[1].t))}</b><p>${W(`${nx[0].n} 점수를 올리는 체험. 과제 ${nx[1].n}개 중 ${nx[1].done}개 완료`, `Builds ${nx[0].n.toLowerCase()}. ${nx[1].done} of ${nx[1].n} tasks done`)}</p><button class="jx-btn pri" data-o="${nx[1].id}">${W('바로 시작', 'Start')}</button></div>` : ''}
    <div class="rp-l"><h3>${W('체험별 기록', 'Records')}</h3>${ex.map((x) => `<button type="button" class="r" data-o="${x.id}"><span><b>${esc(T(x.t))}</b><small>${esc(P(...J.c.secs[x.view].t))}</small></span>${x.done ? `<em>${Math.round(x.sum / x.done)}${W('점', '')} · ${Math.min(x.done, x.n)}/${x.n}</em>` : `<em class="z">${W('기록 없음', 'No record')}</em>`}</button>`).join('')}</div>
    <p class="jx-note" style="margin-top:1rem">${W('점수는 완료하지 않은 과제를 0점으로 넣은 평균이다. 기록은 이 기기에만 저장된다. 학습용 시뮬레이션의 결과이며 실제 직무 능력을 인증하지 않는다.', 'Scores average every task, counting unfinished ones as zero. Records stay on this device. They come from a learning simulation and do not certify job ability.')}</p>`;
  root.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => J.c.open(b.dataset.o); });
  const cp = root.querySelector('[data-cp]');
  if (cp) cp.onclick = () => {
    const t = W('반도체새김 직무 체험(학습용 시뮬레이션) 기록', 'Semicarve job practice record (learning simulation)') + `\n${W('완료', 'Done')} ${done}/${tot}\n\n` + ex.filter((x) => x.done).map((x) => `- ${T(x.t)}: ${T(x.d)} (${Math.min(x.done, x.n)}/${x.n}, ${W('평균', 'avg')} ${Math.round(x.sum / x.done)})`).join('\n') + '\n\n' + cs.map((c) => `${c.n} ${c.s}`).join(' · ');
    const f = (ok) => { cp.textContent = ok ? W('복사됨', 'Copied') : W('복사 실패', 'Could not copy'); J.timeout(() => { cp.textContent = W('요약 복사', 'Copy summary'); }, 1600); };
    try { navigator.clipboard.writeText(t).then(() => f(true), () => f(false)); } catch (er) { f(false); }
  };
});
JX.notes.alarm = {
  q: [
    [['설비에 알람이 발생하면 가장 먼저 무엇을 하나요?', 'What do you do first when a tool alarms?'], [
      ['사람이 위험한 알람인지부터 가른다. 가스와 화학물질이면 대피와 보고가 먼저다', 'Decide first whether people are at risk. For gas or chemicals, evacuate and report'],
      ['장비 알람이면 해제하기 전에 번호, 시각, 단계, 로트를 기록한다', 'For equipment alarms, record code, time, step and lot before clearing'],
      ['로트를 홀드해 영향이 번지지 않게 하고 담당자에게 사실만 전한다', 'Hold the lot to stop spread and pass facts to the owner']]],
    [['선배가 급하다며 인터락을 우회하라고 하면 어떻게 하겠습니까?', 'A senior tells you to bypass an interlock to save time. What do you do?'], [
      ['우회하지 않는다고 먼저 분명히 말한다', 'State clearly that you will not bypass it'],
      ['승인 절차가 있다는 사실과 납기 영향을 상급자에게 보고한다', 'Report the approval procedure and the schedule impact to a supervisor'],
      ['원인을 점검할 담당자를 불러 실제로 문제를 푼다', 'Call the owner so the real cause gets fixed']]],
  ],
  w: [[['인터락', 'Interlock'], ['위험 조건에서 장비를 강제로 멈추는 장치', 'Forces the tool to stop in unsafe conditions']], [['홀드', 'Hold'], ['로트가 다음 공정으로 가지 못하게 잡아 두는 조치', 'Keeps a lot from moving on']], [['OCAP', 'OCAP'], ['이상 발생 때 할 일을 정해 둔 절차', 'Out-of-control action plan']]],
  x: ['알람을 해제하고 다시 돌려 본다는 답. 원인의 기록이 사라지고 같은 일이 반복된다', 'Clearing the alarm and trying again. It erases evidence and invites a repeat'],
};
JX.notes.wave = {
  q: [
    [['시뮬레이션에서 불일치가 나오면 어떻게 디버깅하나요?', 'How do you debug a simulation mismatch?'], [
      ['틀린 출력에서 시간을 거슬러 처음 어긋난 사이클을 찾는다', 'Walk back from the wrong output to the first bad cycle'],
      ['그 순간의 입력과 상태를 보고 어느 코드 줄이 값을 만들었는지 좁힌다', 'Check inputs and state at that moment and find the line that produced the value'],
      ['고친 뒤 같은 상황이 다시 나오도록 시험을 추가한다', 'After the fix, add a test that reproduces the case']]],
    [['클록이 다른 두 영역 사이에서 여러 비트를 넘길 때 주의할 점은?', 'What must you watch when passing multiple bits across clock domains?'], [
      ['비트마다 도착 시간이 달라 중간값이 잡힐 수 있다', 'Bits arrive at different times, so intermediate values can be captured'],
      ['비트별 동기화만으로는 부족하다. 그레이 코드, 핸드셰이크, 비동기 FIFO를 쓴다', 'Per-bit synchronizers are not enough. Use Gray code, handshake or an async FIFO']]],
  ],
  w: [[['핸드셰이크', 'Handshake'], ['보냄과 받음을 신호로 확인하는 방식', 'Confirms send and receive with signals']], [['준안정', 'Metastability'], ['플립플롭 출력이 한동안 0과 1로 정해지지 않는 상태', 'A flip-flop output that has not settled']], [['어서션', 'Assertion'], ['지켜야 할 규칙을 코드로 적어 자동 검사하는 문장', 'A rule checked automatically in simulation']]],
  x: ['결과가 틀린 곳의 코드만 고친다는 답. 원인은 더 앞선 사이클에 있는 경우가 많다', 'Patching the code where the output is wrong. The cause is often cycles earlier'],
};
/* 무료 체험의 업무 의뢰·되묻기·뒷이야기 */
JX.jobs && JX.jobs('alarm', {
  r: '설비 오퍼레이터|Equipment operator', tm: '생산 현장, 식각·증착 구역|Production floor, etch and deposition bay', ld: 'oh', quiet: 1,
  p: '장비 여러 대를 맡아 로트를 흘리고, 알람이 뜨면 가장 먼저 움직이는 사람|Runs lots on several tools and is the first to act when an alarm goes off',
  day: [['06:50', '교대 회의. 밤새 멈춘 장비와 홀드 로트 확인|Shift meeting: tools down and lots on hold overnight'], ['07:20', '시작 점검. 압력, 가스, 누설 값을 기준과 비교|Start-up checks against limits'], ['09:00', '로트 투입과 회수, 알람 대응|Load and unload lots, respond to alarms'], ['11:30', '일상 점검과 소모품 확인|Routine inspection and consumables'], ['14:30', '일지 정리 후 다음 교대에 인계|Write the log, hand over']],
  sys: ['장비 화면|Tool screen', 'MES 단말|MES terminal', '알람 목록|Alarm list', '비상 정지·대피 설비|Emergency stop and exits'], w: ['설비 엔지니어|Equipment engineers', '안전 담당|Safety', '생산관리|Production control'],
  o: '현장 조치와 상황 보고|On-site action and a status report',
}, [
  ['oh', '지금|Now', '가스 캐비닛 쪽에서 경보음이 들린다는 연락이 왔어요. 가까이 있는 사람이 맡아 주세요.|I just heard the gas cabinet alarm is sounding. You are closest, please take it.', '화면은 바로 띄워 드릴게요. 순서를 잘 생각하고 움직이세요.|I will bring the screen up for you. Think about the order before you move.',
    '농도가 내려가면 바로 들어가서 장비를 봐도 됩니까?|Once the reading drops, can we go straight back in to check the tool?',
    '아닙니다. 안전 담당이 출입을 허가할 때까지 구역을 막아 두겠습니다.|No. I will keep the area closed until safety clears entry.', '맞아요. 농도가 내려가도 어디서 샜는지는 아직 모릅니다. 출입은 안전 담당이 풉니다.|Right. A falling reading does not tell us where it leaked. Safety reopens the area.',
    '농도가 기준 아래면 들어가서 새는 곳을 찾아보겠습니다.|If it is under the limit, I will go in and look for the leak.', '한 번 떨어진 값이 다시 오를 수 있어요. 누설 확인은 보호구를 갖춘 담당 인원의 일입니다.|It can climb again. Finding the leak is for trained staff with protective gear.',
    '창문으로 보고 괜찮아 보이면 한 명만 들어가겠습니다.|If it looks fine through the window, one person will go in.', '가스는 눈으로 판단할 수 없습니다. 혼자 들어가는 것이 가장 위험해요.|You cannot judge gas by eye, and going in alone is the worst option.',
    '피팅 한 곳이 느슨했던 것으로 확인됐어요. 다친 사람은 없고, 대피 시각과 인원 기록 덕분에 조사가 하루 만에 끝났습니다.|A loose fitting was the cause. Nobody was hurt, and your evacuation time and headcount let the review finish in a day.', '다친 사람은 없었지만 대피가 늦었다는 지적이 나왔어요. 다음 주에 대피 훈련을 다시 합니다.|Nobody was hurt, but the evacuation was judged slow. We are repeating the drill next week.'],
  ['oh', '지금|Now', 'ETCH-03이 식각하다 섰어요. 웨이퍼 한 장이 챔버 안에 남아 있습니다.|ETCH-03 stopped mid-etch with one wafer still in the chamber.', '담당 엔지니어는 10분쯤 걸린대요. 그동안 현장에서 할 일을 해 주세요.|The engineer is about ten minutes away. Do what the floor should do until then.',
    '챔버 안 웨이퍼는 어떻게 했습니까?|What did you do with the wafer inside?',
    '그대로 두고 슬롯 번호와 멈춘 단계를 적어 전달했습니다.|I left it there and passed on the slot number and the step where it stopped.', '좋아요. 몇 초 식각하고 멈췄는지 알아야 살릴지 정할 수 있습니다.|Good. We need to know how long it was etched before deciding whether it can be saved.',
    '빼서 카세트에 돌려놓았습니다.|I took it out and put it back in the cassette.', '멈춘 상태에서 꺼내면 원인을 볼 단서가 없어지고, 다른 웨이퍼와 섞일 수 있어요.|Removing it destroys evidence and it may get mixed with good wafers.',
    '남은 시간만큼 더 식각해서 마무리했습니다.|I etched it for the remaining time to finish it.', '멈춘 원인을 모른 채 다시 켠 셈이에요. 이어서 식각할지는 엔지니어가 정합니다.|That restarts the tool without knowing the cause. Resuming is the engineer’s call.',
    '적어 준 알람 번호와 단계로 전원 쪽 원인을 바로 찾았어요. 12번 웨이퍼도 승인을 받아 추가 식각으로 살렸습니다.|Your alarm code and step pointed straight to the power side. Wafer 12 was saved with an approved extra etch.', '알람 기록이 비어 있어 원인을 찾는 데 반나절이 더 걸렸어요. 12번 웨이퍼는 폐기했습니다.|With gaps in the alarm record, the cause took another half day. Wafer 12 was scrapped.'],
  ['gil', '새벽 3시 30분까지|By 03:30', '알람이 다섯 개나 떴어요. 저 혼자라 뭐부터 봐야 할지 모르겠습니다.|Five alarms at once. I am alone and not sure where to look first.', '장비는 이미 멈췄어요. 도와주세요.|The tool has already stopped. Please help.',
    '알람이 다섯 개인데 왜 하나만 보고했습니까?|There were five alarms. Why did you report only one?',
    '가장 먼저 뜬 알람이 시작이고, 나머지는 그 때문에 따라 뜬 것으로 봤습니다. 목록 전체도 함께 넘겼습니다.|The earliest one started it and the rest followed. I attached the full list as well.', '좋습니다. 시작점을 짚고 근거도 같이 넘겼네요.|Good. You named the starting point and passed on the evidence.',
    '마지막 알람이 가장 최근이라 그것만 보고했습니다.|I reported the last one because it was the most recent.', '마지막 알람은 대개 결과예요. 시각이 가장 이른 것부터 봅니다.|The last alarm is usually a consequence. Start with the earliest.',
    '빨간색 알람이 하나라서 그것만 보고했습니다.|Only one was red, so I reported that.', '색은 심각한 정도이지 순서가 아닙니다. 원인은 노란 경고에서 시작되기도 해요.|Colour shows severity, not order. Causes often begin as a yellow warning.',
    '첫 알람이 가리킨 냉각수 쪽을 바로 봐서 아침 전에 장비가 돌아왔어요. 다음엔 저도 순서대로 읽을게요.|They went straight to the coolant side named by the first alarm, and the tool was back before morning. I will read them in order next time.', '마지막 알람부터 고치느라 같은 알람이 두 번 더 떴어요. 장비는 점심때야 돌아왔습니다.|They fixed the last alarm first and it came back twice. The tool only returned at noon.', { qw: 'seo' }],
  ['min', '오늘 18시 출하|Ships at 18:00 today', 'PVD-01에 물린 로트가 오늘 나가야 하는 물량이에요. 장비가 멈췄다고 들었습니다.|The lot on PVD-01 has to ship today, and I hear the tool stopped.', '방법이 없을까요? 문 센서만 문제라던데요.|Is there any way? Someone said it is only the door sensor.',
    '우회했으면 30분이면 끝났을 텐데, 왜 안 했다고 보고하면 됩니까?|A bypass would have taken 30 minutes. How do we explain not doing it?',
    '도어 인터락은 사람과 진공을 지키는 장치라 승인 없이 풀 수 없고, 납기 영향은 바로 알렸다고 보고하면 됩니다.|The door interlock protects people and vacuum, so it cannot be bypassed without approval, and we flagged the schedule impact at once.', '그렇게 올리겠습니다. 납기는 제가 조정해 볼게요.|I will report it that way and work on the schedule.',
    '우회 방법을 몰라서 못 했다고 해 주세요.|Say I did not know how to bypass it.', '알면 했다는 뜻이 됩니다. 하면 안 되는 일이라서 안 한 거예요.|That implies you would have. You did not do it because it must not be done.',
    '다음에는 급하면 우회하겠다고 해 주세요.|Tell them I will bypass it next time if it is urgent.', '급하다는 이유가 붙을수록 사고가 납니다. 승인 절차가 있는 이유예요.|Urgency is exactly when accidents happen. That is why approval exists.',
    '센서 정렬이 틀어져 있었어요. 두 시간 만에 정상으로 돌아왔고, 고객에게는 출하를 하루 늦춰 양해를 받았습니다.|The sensor was misaligned. It was back in two hours, and the customer accepted a one-day delay.', '결국 출하는 하루 밀렸어요. 멈춘 사실을 늦게 들어서 고객에게 먼저 알리지 못한 것이 아쉽습니다.|We shipped a day late. I heard about the stop too late to warn the customer first.', { qw: 'min' }],
  ['seo', '오전 9시 투입 전|Before the 09:00 load', '부품 교체는 밤새 끝났고 알람도 지웠습니다. 돌리시면 됩니다.|The part was replaced overnight and the alarm is cleared. Go ahead and run it.', '첫 로트가 L-2210이죠? 저는 다른 장비로 이동합니다.|L-2210 is first, right? I am heading to another tool.',
    '엔지니어가 돌리라고 했는데 왜 바로 투입하지 않았습니까?|The engineer said to run it. Why not load right away?',
    '교체 내용, 시험 결과, 홀드 해제 승인을 눈으로 확인한 뒤에 투입했습니다.|I confirmed the repair, the test result and the release approval myself before loading.', '그게 맞아요. 말로 받은 것과 기록으로 확인한 것은 다릅니다.|Exactly. Being told and seeing the record are different things.',
    '알람이 꺼져 있어서 괜찮다고 봤습니다.|The alarm was off, so I took it as fine.', '알람은 누가 지워도 꺼집니다. 고쳐졌다는 증거는 시험 결과예요.|Anyone can clear an alarm. The test result is the proof it is fixed.',
    '제가 시험 웨이퍼를 임의로 더 돌려 봤습니다.|I ran a few extra test wafers on my own.', '확인하려는 마음은 좋지만 정해지지 않은 웨이퍼를 돌리면 기록이 꼬여요. 이미 나온 결과부터 봅니다.|Good instinct, but unplanned wafers muddle the record. Read the existing results first.',
    '첫 로트에서 같은 알람 조짐을 바로 잡아 줘서 웨이퍼 세 장에서 막았어요. 커넥터까지 바꾸고 끝냈습니다.|You caught the alarm returning on the first lot, so it stopped at three wafers. I replaced the connector too.', '첫 로트를 지켜보는 사람이 없어 알람이 다시 난 것을 늦게 알았어요. 한 로트를 전부 다시 확인했습니다.|Nobody was watching the first lot, so the repeat alarm was noticed late and the whole lot had to be rechecked.', { qw: 'oh' }],
]);
JX.jobs && JX.jobs('wave', {
  r: '설계 검증 엔지니어|Design verification engineer', tm: 'SoC 설계, 블록 검증|SoC design, block verification', ld: 'bae',
  p: '회로가 스펙대로 움직이는지 시뮬레이션으로 확인하고, 틀린 곳을 설계자에게 근거와 함께 돌려주는 사람|Checks in simulation that a block behaves to spec and returns failures to designers with evidence',
  day: [['09:30', '밤새 돌린 회귀 시험에서 실패한 항목 확인|Review failures from the overnight regression'], ['10:30', '파형을 열어 원인 사이클 추적|Open waveforms, trace the failing cycle'], ['14:00', '설계자와 원인과 수정안 논의|Discuss cause and fix with the designer'], ['16:00', '고친 코드로 다시 시뮬레이션|Re-simulate the fix'], ['18:00', '같은 버그를 잡을 시험 추가 후 회귀 실행|Add a test for the bug, launch regression']],
  sys: ['파형 뷰어|Waveform viewer', 'RTL 코드|RTL source', '테스트벤치 로그|Testbench log', '버그 추적 시스템|Bug tracker'], w: ['RTL 설계|RTL design', '아키텍처|Architecture', '물리 설계|Physical design'],
  o: '버그 보고서(원인 사이클, 이유, 수정안)|Bug report: cycle, cause, fix',
  tips: [['noh', '빨간 선은 틀린 게 드러난 자리예요. 원인은 보통 그보다 앞에 있습니다.|The red line is where it showed up. The cause is usually earlier.'], ['noh', '신호 이름을 누르면 코드에서 그 신호를 만드는 줄이 표시돼요.|Tap a signal name to see the lines that drive it.']],
}, [
  ['noh', '오늘 오후 회의 전|Before this afternoon’s meeting', '밤새 돌린 시험에서 하나가 깨졌어요. 보낸 값과 받은 값이 다릅니다.|One test failed overnight. The value received differs from the value sent.', '사이클 6에서 불일치가 났어요. 어디서부터 잘못됐는지 봐 주세요.|The mismatch is at cycle 6. Please find where it starts.',
    '받는 쪽이 늦게 받아서 생긴 문제 아닌가요? 받는 쪽을 고치면 되지 않습니까?|Is the receiver not just slow? Should they fix it?',
    '받는 쪽은 늦어도 됩니다. 보내는 쪽이 받아 갈 때까지 값을 유지해야 하는 규칙을 어겼습니다.|The receiver may be slow. The sender broke the rule of holding data until it is accepted.', '맞아요. 규칙을 기준으로 말하면 어느 쪽을 고칠지 다툴 일이 없습니다.|Right. Argue from the protocol and there is no debate over who fixes it.',
    '네, 받는 쪽이 항상 바로 받게 하면 됩니다.|Yes, make the receiver always accept immediately.', '그러면 받는 쪽이 바쁠 때 값을 잃어요. 잠깐 가려질 뿐입니다.|Then data is lost whenever the receiver is busy. It only hides the bug.',
    '둘 다 조금씩 고치자고 하겠습니다.|I will suggest both sides change a little.', '원인이 한쪽인데 양쪽을 고치면 새 버그가 생기기 쉬워요.|With one cause, changing both sides invites new bugs.',
    '보내는 쪽을 고치고 규칙 위반을 잡는 검사문도 넣었어요. 다른 블록에서 같은 버그 두 개가 더 나왔습니다.|We fixed the sender and added an assertion. It found the same bug in two other blocks.', '원인을 다시 확인하느라 수정이 다음 날로 밀렸어요. 사이클과 신호 이름을 함께 적어 주면 빨라집니다.|Rechecking the cause pushed the fix to the next day. Naming the cycle and signal speeds things up.', { s: '보낸 값과 받은 값이 다른 실패|Received value differs from sent value' }],
  ['noh', '오늘 안|Today', '새로 붙인 블록이 시작 신호를 줘도 꼼짝을 안 해요.|A newly connected block does nothing when we send start.', '블록만 따로 돌리면 잘 됐대요. 전체에 붙이니까 안 됩니다.|They say it works alone. It fails only in the full system.',
    '블록 혼자서는 잘 됐다는데 왜 이제야 나왔습니까?|It passed on its own. Why did this only appear now?',
    '단독 시험은 리셋이 풀린 뒤에 start를 줬고, 전체에서는 리셋 중에 start가 왔습니다. 그 순서를 시험하지 않았습니다.|The block test sent start after reset. In the system it arrives during reset, an order nobody tested.', '그 순서를 단독 시험에 넣어 주세요. 다음 블록에도 쓰겠습니다.|Add that order to the block test. We will reuse it.',
    '전체 환경이 불안정해서 그렇습니다.|The system environment is unstable.', '환경 탓으로 돌리면 실제 칩에서도 똑같이 멈춥니다.|Blame the environment and the real chip will hang the same way.',
    '블록 코드가 잘못 합쳐진 것 같습니다.|The code was probably merged wrong.', '코드는 같아요. 달라진 건 신호가 들어오는 순서입니다.|The code is the same. What changed is the order of the signals.',
    '시작 신호를 붙잡아 두도록 고쳤어요. 리셋 순서 시험은 모든 블록의 기본 항목이 됐습니다.|Start is now latched, and reset-order tests became standard for every block.', 'start 폭만 늘렸다가 다른 조건에서 또 멈췄어요. 결국 순서를 다시 고쳤습니다.|Someone only widened start and it hung again elsewhere. We had to fix the ordering after all.', { s: '시작 신호에 반응하지 않는 블록|Block ignores its start signal' }],
  ['bae', '내일 오전|Tomorrow morning', '카운터 값이 한 번 엉뚱하게 튀었습니다. 수천 번에 한 번이라 다들 넘어가려 해요.|A counter value jumped once. It is one in thousands and people want to ignore it.', '드물다고 넘어갈 일인지, 원인이 있는지 확인해 주세요.|Tell me whether that is safe to ignore or has a real cause.',
    '수천 번에 한 번이면 그냥 둬도 되지 않습니까?|If it is one in thousands, can we leave it?',
    '실제 칩은 1초에 수억 번 움직이니 매초 여러 번 틀릴 수 있습니다. 구조를 바꿔야 합니다.|A real chip switches hundreds of millions of times a second, so it could fail many times a second. The structure has to change.', '그 비교가 필요했어요. 바로 고치는 쪽으로 정하겠습니다.|That comparison is what I needed. We will fix it.',
    '시뮬레이션을 더 돌려서 또 나오면 고치겠습니다.|Run more simulation and fix it if it returns.', '시뮬레이션은 이런 문제를 잘 못 보여 줘요. 한 번 보인 것이 운이 좋은 겁니다.|Simulation rarely shows this. Seeing it once was luck.',
    '받는 쪽에서 이상한 값이면 무시하게 하겠습니다.|The receiver can ignore odd values.', '틀린 값도 그럴듯한 숫자라 걸러 낼 수 없습니다.|A wrong value still looks like a valid number, so it cannot be filtered.',
    '그레이 코드로 바꾸고, 클록을 넘는 신호를 전부 점검했어요. 같은 구조가 한 곳 더 있었습니다.|We moved to Gray code and audited every clock crossing. One more had the same flaw.', '비트마다 동기기만 붙였다가 같은 값이 또 튀었어요. 넘기는 방식부터 다시 정했습니다.|Adding a synchronizer per bit did not help and it jumped again. We redesigned the crossing.', { s: '가끔 한 번씩 튀는 카운터 값|A counter value that jumps once in a while' }],
  ['noh', '오늘 안|Today', '요청을 보냈는데 상태가 대기에서 안 넘어와요. 시간 초과로 끝났습니다.|We sent a request and the state never leaves WAIT. It timed out.', '상대 블록을 빠른 것으로 바꾼 뒤부터예요.|It began after we swapped in a faster partner block.',
    '일정이 급한데 시간 초과되면 다음 상태로 넘기게 할까요?|We are short on time. Should it just move on after a timeout?',
    '안 됩니다. 응답을 놓친 채 넘어가면 받지 않은 것을 받았다고 처리합니다. 응답을 붙잡아 두게 고치겠습니다.|No. It would treat a missed reply as received. I will latch the acknowledge instead.', '좋아요. 멈추는 버그보다 조용히 틀리는 버그가 더 무섭습니다.|Good. A silent error is worse than a hang.',
    '네, 우선 넘기고 나중에 고치겠습니다.|Yes, move on now and fix it later.', '나중에는 왜 넣었는지 아무도 모르게 돼요. 증상만 가려집니다.|Later nobody will remember why. It only masks the symptom.',
    '상대 블록을 느린 것으로 되돌리자고 하겠습니다.|I will ask to go back to the slower partner.', '상대는 스펙대로 움직였어요. 빨라서 깨진다면 우리 쪽 가정이 틀린 겁니다.|The partner follows the spec. If speed breaks us, our assumption is wrong.',
    '응답을 붙잡아 두게 고치니 빠른 블록도 느린 블록도 다 통과했어요.|With the reply latched, both fast and slow partners pass.', '시간 초과로 넘기는 코드가 들어갔다가 데이터가 비는 문제로 다시 돌아왔습니다.|A timeout workaround went in and came back as missing data.', { s: '대기 상태에서 멈춘 블록|Block stuck in its wait state' }],
  ['noh', '내일 오전|Tomorrow morning', '버퍼에서 꺼낸 첫 값이 달라요. 넣은 순서는 맞습니다.|The first value out of the buffer is wrong, though the order in is right.', '가득 차게 쓰는 시험에서만 깨져요.|It fails only in the test that fills it up.',
    '깊이를 하나 늘리면 바로 통과하던데, 그걸로 끝내면 안 됩니까?|Adding one entry makes it pass. Can we stop there?',
    '한 칸 뒤에서 같은 일이 생깁니다. 가득 찼다는 신호가 한 사이클 늦는 것을 고쳐야 합니다.|The same thing happens one entry later. The full flag is a cycle late and that must be fixed.', '맞습니다. 통과했다는 것과 고쳤다는 것은 달라요.|Correct. Passing and being fixed are not the same.',
    '시험을 통과하면 충분하다고 봅니다.|If the test passes, that is enough.', '시험이 다섯 칸만 채워서 그래요. 여섯 칸을 채우면 또 깨집니다.|Only because the test writes five. Write six and it breaks again.',
    '가득 차지 않게 쓰라고 다른 팀에 알리겠습니다.|I will tell the other team never to fill it.', '가득 차는 것을 막으라고 있는 신호가 full이에요.|Preventing that is precisely what the full flag is for.',
    'full을 바로 만들게 고치고, 가득 찬 상태에서 쓰고 읽는 시험을 추가했어요.|Full is now generated immediately, and we added tests that write and read at capacity.', '깊이만 늘린 버전이 나갔다가 부하가 큰 시험에서 다시 깨졌어요.|A version with only extra depth went out and failed again under heavy load.', { s: '버퍼에서 나온 첫 값이 다른 실패|Wrong first value out of the buffer' }],
  ['bae', '오늘 안|Today', '펄스가 스펙보다 길다는 보고가 왔어요. 4사이클이어야 합니다.|A pulse is reported longer than spec. It should be 4 cycles.', '작은 차이지만 이 신호가 아날로그 쪽 스위치를 켭니다.|It is a small gap, but this signal drives an analog switch.',
    '한 사이클 차이가 그렇게 중요합니까?|Does one cycle really matter?',
    '스위치가 정해진 시간보다 25% 오래 켜집니다. 받는 쪽이 4사이클에 맞춰 설계돼 있어 스펙대로 고쳐야 합니다.|The switch stays on 25% longer. The receiver was designed for 4 cycles, so we fix it to spec.', '숫자로 말해 주니 바로 판단이 됩니다.|Putting a number on it makes the decision easy.',
    '한 사이클은 오차 범위라 괜찮습니다.|One cycle is within tolerance.', '디지털 설계에 오차 범위는 없어요. 스펙에 4라고 쓰여 있으면 4입니다.|There is no tolerance here. If the spec says 4, it is 4.',
    '스펙을 5로 바꾸자고 하겠습니다.|I will ask to change the spec to 5.', '스펙은 여러 팀이 함께 쓰는 약속이에요. 우리 버그에 맞춰 바꿀 수 없습니다.|The spec is shared by several teams. It does not bend to our bug.',
    '종료 조건을 고치니 4사이클로 맞았어요. 비슷한 카운터 세 곳도 함께 확인했습니다.|Fixing the end condition gave exactly 4 cycles. We checked three similar counters too.', '수정 위치를 잘못 잡아 시작이 한 사이클 늦어졌어요. 다시 고쳐서 넘겼습니다.|The first fix shifted the start by a cycle. It had to be redone.', { s: '스펙보다 긴 펄스|A pulse longer than spec' }],
]);
