    function toggleTheme() { document.documentElement.classList.toggle('dark'); localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light'); document.getElementById('themeToggleBtn').innerText = document.documentElement.classList.contains('dark') ? '☀️' : '🌙';  if (currentViewId === 'view-lobby') renderHome(); }
    window.addEventListener('DOMContentLoaded', () => { document.getElementById('themeToggleBtn').innerText = document.documentElement.classList.contains('dark') ? '☀️' : '🌙'; });
    function toggleSidebar() { document.getElementById('sidebar').classList.toggle('-translate-x-full'); document.getElementById('sidebarOverlay').classList.toggle('hidden'); }

    // 수식 렌더링
    let mathTimer = 0;
    // 수식 스크립트(KaTeX, 약 280KB)는 처음 필요할 때 받는다. 홈을 띄운 뒤 한가할 때도 미리 받아 둔다
    let mathP = null;
    function mathLoad() {
      if (!mathP) {
        const add = (f) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = ROOT + 'vendor/katex/' + f; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(f)); }; document.head.appendChild(s); });
        mathP = add('katex.min.js').then(() => add('auto-render.min.js')); mathP.catch(() => { mathP = null; });
      }
      return mathP;
    }
    function applyMathRendering() {
      clearTimeout(mathTimer);
      mathTimer = setTimeout(() => {
        const need = [...document.querySelectorAll('[id^="view-"]:not(.hidden)')].filter(el => el.textContent.indexOf('$') !== -1);
        if (need.length && typeof renderMathInElement !== 'function') { mathLoad().then(applyMathRendering, () => {}); return; }
        const opt = { delimiters: [ {left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false} ], throwOnError: false };
        // 숨겨진 화면은 건너뛰고, '$'가 없는 화면은 훑지도 않는다.
        need.forEach(el => renderMathInElement(el, opt));
        fxLink();
      }, 50);
    }

    const SUPABASE_URL = "https://hyqsrajudsymexxuekfb.supabase.co"; 
    const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5cXNyYWp1ZHN5bWV4eHVla2ZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQxMzA0MDEsImV4cCI6MjEwOTcwNjQwMX0.6OPx9ClxjCnIfGcCFwYhgbWICcpgBI1cvx1QcAyVvIY"; 
    // 서버(Supabase) 연결은 오류 제보를 보낼 때만 필요해서, 그때 불러온다. (처음 화면을 여는 동안 스크립트를 기다리지 않도록)
    let supabaseClient = null, supabaseLoading = null;
    function ensureSupabase() {
      if (supabaseClient) return Promise.resolve(supabaseClient);
      if (!supabaseLoading) supabaseLoading = new Promise((resolve) => {
        const make = () => { try { supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); } catch (e) {} resolve(supabaseClient); };
        if (window.supabase) return make();
        const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0'; sc.onload = make; sc.onerror = () => { supabaseLoading = null; resolve(null); };
        document.head.appendChild(sc);
      });
      return supabaseLoading;
    }

    let allQuizData = []; let allInterviewData = []; let allTheories = []; let filteredSession = [];   
    let currentIndex = 0; let correctCount = 0; let currentMode = 'quiz'; let currentKeyword = null;
    let starredIds = JSON.parse(localStorage.getItem('semiCbtStarred')) || [];
    // 📒 오답 노트: 틀린 문제는 자동 저장 { 문제ID: {wrong, right, last, memo} } — ★ 즐겨찾기(starredIds)와 별개
    let wrongNotes = {}; try { wrongNotes = JSON.parse(localStorage.getItem('semiCbtWrong')) || {}; } catch (e) { wrongNotes = {}; }
    let sessionLog = []; let noteTab = 'wrong';
    // 📊 통계: 문제를 풀 때마다 과목/주제별 맞힌 수·푼 수를 누적 { cats:{과목:{r,t}}, topics:{'과목||주제':{r,t}}, total:{r,t} }
    let stats = { cats: {}, topics: {}, total: { r: 0, t: 0 } };
    try { const sv = JSON.parse(localStorage.getItem('semiCbtStats')); if (sv && sv.cats) stats = sv; } catch (e) {}
    function recordStat(q, ok) {
      const bump = (o, k) => { const x = o[k] || (o[k] = { r: 0, t: 0 }); x.t++; if (ok) x.r++; };
      const tk = (q.category || '기타') + '||' + (q.topic || '기타');
      bump(stats.cats, q.category || '기타'); bump(stats.topics, tk); stats.total.t++; if (ok) stats.total.r++;
      stats.topics[tk].h = ((stats.topics[tk].h || '') + (ok ? '1' : '0')).slice(-6);   // 최근 6번의 결과 (1=정답, 0=오답)
      // 일별 [맞힌 수, 푼 수](최근 120일)와 문제별 마지막 결과: 학습 통계의 추이·풀어 본 문제·난이도별에 쓴다
      const days = stats.days || (stats.days = {}), today = dateStr(), d = days[today] || (days[today] = [0, 0]); d[1]++; if (ok) d[0]++;
      const ks = Object.keys(days); if (ks.length > 120) ks.sort().slice(0, ks.length - 120).forEach(k => delete days[k]);
      if (q.id) (stats.seen || (stats.seen = {}))[q.id] = ok ? 1 : 0;
      try { localStorage.setItem('semiCbtStats', JSON.stringify(stats)); } catch (e) {}
    }
    function saveWrong() { try { localStorage.setItem('semiCbtWrong', JSON.stringify(wrongNotes)); } catch (e) {} }
    // 지운 오답·해제한 즐겨찾기를 남겨 둔다. 이게 없으면 계정 동기화가 두 기록을 합치면서 지운 항목을 되살린다
    //  { w: { 문제ID: [1=지움|0=되살림, 시각] }, s: { 같은 모양 } }
    const GONE_KEY = 'semiCbtGone';
    const goneGet = () => { try { return JSON.parse(localStorage.getItem(GONE_KEY)) || {}; } catch (e) { return {}; } };
    function markGone(kind, id, gone) { const g = goneGet(); (g[kind] || (g[kind] = {}))[id] = [gone ? 1 : 0, Date.now()]; try { localStorage.setItem(GONE_KEY, JSON.stringify(g)); } catch (e) {} }
    // 합친 결과에서 지운 항목을 뺀다. 지운 뒤에 다시 틀린 오답은 남긴다
    function pruneGone(key, m) {
      const g = goneGet();
      if (key === 'semiCbtWrong') Object.entries(g.w || {}).forEach(([id, [on, at]]) => { if (on && m[id] && (m[id].last || 0) <= at) delete m[id]; });
      if (key === 'semiCbtStarred') return m.filter(id => !(g.s && g.s[id] && g.s[id][0]));
      return m;
    }
    // 이론 글(마크다운 변환 결과)은 화면에 넣기 전에 걸러서, 글에 섞인 스크립트·이벤트 속성이 실행되지 않게 한다.
    const safeHtml = (h) => (window.DOMPurify ? DOMPurify.sanitize(String(h), { ADD_ATTR: ['data-dg', 'data-cap', 'data-pr'] }) : String(h).replace(/<[^>]*>/g, ''));
    const escH = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    
    let pmGateId = null, pmGateOpener = null;   // 잠금 팝업: 이번 방문에서 이미 띄운 콘텐츠 / 닫을 때 돌아갈 곳
    const ADV_CAT = "심화 이론";   // 장비 사용 가이드 등 실무 심화 글. 다른 분류와 다른 테마(.adv-*)로 보인다
    const FIXED_CATEGORIES = ["반도체 기초 이론", "반도체 소자", "반도체 8대 공정", "차세대 첨단 기술", ADV_CAT, "기타"];
    // 📁 백과사전 폴더 구조 (문서가 없어도 항상 보임 / 새 이론은 category·subject 가 일치하는 폴더에 들어감)
    const CATEGORY_TREE = {
      "반도체 기초 이론": ["입문 · 한눈에 보기", "반도체 물리"],
      "반도체 소자": ["트랜지스터 소자", "메모리 반도체"],
      "반도체 8대 공정": ["1. 웨이퍼 제조 공정", "2. 산화 공정 (Oxidation)", "3. 포토 공정 (Photo)", "4. 식각 공정 (Etching)", "5. 박막 증착 공정 (Deposition)", "6. 금속 배선 공정 (Metallization)", "7. EDS 공정 (Testing)", "8. 패키징 공정 (Packaging)", "9. 공정 통합 (Integration)"],
      "차세대 첨단 기술": ["차세대 소자 기술", "어드밴스드 패키징"],
      [ADV_CAT]: ["장비 사용", "현장 직무", "분석·품질 직무", "설계 직무"]
    };
    const FIXED_SUBJECTS = Object.values(CATEGORY_TREE).flat().concat(["일반"]);
    
    let currentViewId = 'view-lobby'; let learnState = { level: 'home', category: '', subject: '', theoryId: '' };
    let navLog = [], navIdx = 0, returnCtx = null;

    // 이론 페이지(theory/<id>/)도 이 앱 그대로(index.html 에 글을 미리 넣은 것)라서, 데이터·링크는 ROOT 기준으로 찾는다.
    // 사이트 맨 위 주소(예: /저장소이름/)를 주소창에서 계산한다. theory/<id>/ 페이지는 DEPTH=2, theory/ 목록은 DEPTH=1.
    // 주소 끝의 슬래시나 index.html 유무, 하위 경로 배포와 상관없이 항상 같은 곳의 data/ 를 찾는다.
    const ROOT = (() => {
      try {
        const parts = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean), d = window.DEPTH || 0;
        const keep = d ? parts.slice(0, Math.max(0, parts.length - d)) : parts;
        return '/' + (keep.length ? keep.join('/') + '/' : '');
      } catch (e) { return './'; }
    })();
    const APP_BASE = ROOT;
    // 📲 앱처럼 설치(PWA): 서비스 워커로 한 번 열어 본 화면과 문제 데이터를 저장해 두어 오프라인에서도 열린다.
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', () => { setTimeout(() => navigator.serviceWorker.register(ROOT + 'sw.js').catch(() => {}), 2500); });   // 첫 화면을 띄우는 동안에는 저장 작업을 시작하지 않는다
    }
    let installEvt = null;
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; ['pwaInstall', 'mnPwa'].forEach(id => { const b = document.getElementById(id); if (b) b.classList.remove('hidden'); }); });
    window.addEventListener('appinstalled', () => { installEvt = null; ['pwaInstall', 'mnPwa'].forEach(id => { const b = document.getElementById(id); if (b) b.classList.add('hidden'); }); });
    function installApp() { if (!installEvt) return; installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; ['pwaInstall', 'mnPwa'].forEach(id => { const b = document.getElementById(id); if (b) b.classList.add('hidden'); }); }); }
    let theoryPages = {};   // 이론 id -> 정적 페이지 주소 조각 (data/theory_pages.json). 이론을 읽는 동안 주소창이 그 이론의 고유 주소가 된다.
    function urlForState() {
      try {
        const slug = currentViewId === 'view-learning' && learnState.level === 'detail' && learnState.theoryId ? theoryPages[learnState.theoryId] : '';
        if (currentViewId === 'view-parts') return `${APP_BASE}?parts=${encodeURIComponent(learnState.part || '1')}`;
        return slug ? `${APP_BASE}theory/${slug}/` : APP_BASE;
      } catch (e) { return location.pathname; }
    }

    // ===== 💼 직무 지도 =====
    // 건물 모양과 회사 유형은 여기(코드)에 있고, 직무 내용은 data/careers.json (검수소에서 등재한 것만) 에서 읽는다.
    const CAREER_G = 440;
    const CAREER_BLD = [
      { id: 'design', name: '설계센터', x: 40, w: 160, h: 320, z: 1, tag: 'top', no: 1, win: 'glass', one: '칩의 설계도를 그리는 곳. 무엇을 할지 정하고, 회로로 옮기고, 맞게 동작하는지 확인한다.',
        parts: [{ dx: 78, dy: -42, w: 4, h: 42 }, { dx: 60, dy: -14, w: 40, h: 14 }] },
      { id: 'rnd', name: 'R&D센터', x: 215, w: 170, h: 225, z: 1, tag: 'top', win: 'grid', one: '새 공정과 소자를 먼저 만들어 보는 곳. 설계 키트와 포토마스크도 여기서 만들고, 완성된 공정은 FAB로 넘어간다.',
        parts: [{ dx: 35, dy: -26, w: 100, h: 26 }] },
      { id: 'fab', name: 'FAB (웨이퍼 제조)', short: 'FAB · 웨이퍼 제조', x: 215, w: 360, h: 125, z: 2, tag: 'bottom', no: 2, win: 'plain', one: '웨이퍼 위에 회로를 만드는 클린룸. 웨이퍼는 공정 구역을 수십 번 돌며 층을 쌓는다.',
        parts: [{ dx: 0, dy: -36, w: 360, h: 36, k: 'saw' }, { dx: 40, dy: -92, w: 16, h: 56 }, { dx: 100, dy: -92, w: 16, h: 56 }, { dx: 160, dy: -92, w: 16, h: 56 }],
        bays: ['포토', '식각', '박막(증착)', '확산·이온주입', 'CMP·세정', '계측·검사'] },
      { id: 'hq', name: '본사 사무동', x: 540, w: 200, h: 345, z: 0, tag: 'top', win: 'grid', one: '팔고, 기획하고, 지키고, 운영하는 조직이 모인 곳.', parts: [] },
      { id: 'sub', name: '서브팹·유틸리티', short: '서브팹 · 유틸리티', x: 590, w: 130, h: 85, z: 2, tag: 'bottom', win: 'plain', one: '팹에 공기, 초순수, 전력, 가스와 화학물질을 공급하는 곳.',
        parts: [{ dx: 14, dy: -34, w: 38, h: 34, k: 'tower' }, { dx: 70, dy: -34, w: 38, h: 34, k: 'tower' }] },
      { id: 'pkg', name: '후공정동', short: '후공정 · 패키징·테스트', x: 735, w: 150, h: 125, z: 2, tag: 'bottom', no: 3, win: 'band', one: '웨이퍼를 잘라 칩으로 만들고, 조립하고, 제대로 동작하는지 걸러 내는 곳.', parts: [] },
      { id: 'supply', name: '장비·소재 구역', short: '장비 · 소재 구역', x: 900, w: 165, h: 95, z: 2, tag: 'bottom', win: 'plain', one: 'FAB에 들어가는 장비와 재료를 만드는 회사들의 구역. 장비는 고객의 FAB에서 설치되고 정비된다.',
        parts: [{ dx: 125, dy: -130, w: 6, h: 130 }, { dx: 57, dy: -130, w: 80, h: 6 }, { dx: 63, dy: -124, w: 2, h: 40 }] },
      { id: 'it', name: 'IT·데이터센터', x: 895, w: 150, h: 240, z: 1, tag: 'top', win: 'led', one: '설비를 자동으로 돌리고, 쏟아지는 데이터를 분석하고, 시스템을 지키는 곳.', parts: [] },
      { id: 'lab', name: '분석·품질 랩', x: 1080, w: 160, h: 300, z: 1, tag: 'top', win: 'grid', one: '제품을 완성하고, 불량의 이유를 밝히고, 오래 써도 괜찮은지 확인하는 곳.',
        parts: [{ dx: 25, dy: -34, w: 110, h: 34, k: 'dome' }] }
    ];
    // 회사 유형. has = 그 유형에 있는 건물, core = 그중 중심 건물, tag = 다른 회사의 건물이지만 일이 이어지는 곳(꼬리표 글자), at = 그곳에 나가서 일하는 직무, mx = 비교표의 [설계, 제조, 후공정] (2 직접 · 1 일부 · 0 안 함)
    // 자세한 설명은 data/career_types.json 에 있다. 특정 회사 이름이나 회사별 정보는 넣지 않는다(운영자 방침).
    const CAREER_TYPES = [
      { id: 'all', label: '전체', blurb: '칩 하나가 태어나는 단지 전체. 회사 유형을 고르면 그 회사에 있는 건물이 켜진다.', has: null },
      { id: 'fabless', label: '팹리스', blurb: '설계만 하고 제조와 후공정은 맡기는 회사.', has: ['design', 'lab', 'it', 'hq'], core: ['design'], tag: { fab: '위탁', pkg: '위탁' }, mx: [2, 0, 0], who: '완제품 회사' },
      { id: 'dsp', label: '디자인하우스', blurb: '고객의 설계를 파운드리 공정에 맞는 도면으로 완성해 생산까지 이어 주는 회사.', has: ['design', 'it', 'hq'], core: ['design'], tag: { fab: '파운드리', pkg: '위탁' }, mx: [1, 0, 0], who: '팹리스·IT 회사' },
      { id: 'foundry', label: '파운드리', blurb: '다른 회사가 설계한 칩을 위탁받아 만드는 회사.', has: ['rnd', 'fab', 'sub', 'lab', 'it', 'hq'], core: ['fab', 'rnd'], tag: { design: '고객사', pkg: '일부 직접' }, mx: [0, 2, 1], who: '팹리스' },
      { id: 'idm', label: '메모리·IDM', blurb: '설계부터 제조, 후공정까지 한 회사가 하는 회사.', has: ['design', 'rnd', 'fab', 'sub', 'pkg', 'lab', 'it', 'hq'], core: ['design', 'rnd', 'fab', 'pkg'], tag: { supply: '협력사' }, mx: [2, 2, 2], who: '완제품 회사' },
      { id: 'equip', label: '장비사', blurb: '제조 장비를 만들어 팔고, 고객의 FAB에서 설치와 정비를 하는 회사.', has: ['supply', 'hq'], core: ['supply'], tag: { fab: '고객사 근무', pkg: '고객사' }, at: { fab: ['install', 'cs', 'fae'], pkg: ['install', 'cs', 'fae'] }, mx: '제조 장비 공급', who: '칩을 만드는 회사' },
      { id: 'material', label: '소재사', blurb: '웨이퍼, 감광액, 가스 같은 재료를 만들어 FAB에 공급하는 회사.', has: ['supply', 'hq'], core: ['supply'], tag: { fab: '고객사', sub: '납품' }, at: { fab: ['matqa'], sub: ['matqa'] }, mx: '재료 공급', who: '칩을 만드는 회사' },
      { id: 'osat', label: 'OSAT', blurb: '칩의 조립(패키징)과 테스트를 맡는 회사.', has: ['pkg', 'lab', 'it', 'hq'], core: ['pkg'], tag: { fab: '고객사' }, mx: [0, 0, 2], who: '팹리스·파운드리·메모리' }
    ];
    const careerType = () => CAREER_TYPES.find(t => t.id === careerState.type) || CAREER_TYPES[0];
    // 고른 유형에서 건물의 역할: core 중심 · also 함께 있음 · tag 다른 회사(일이 이어짐) · off 없음 · '' 유형을 고르지 않음
    const careerRole = (id, t = careerType()) => { return !t.has ? '' : t.core.includes(id) ? 'core' : t.has.includes(id) ? 'also' : t.tag && t.tag[id] ? 'tag' : 'off'; };
    const careerHas = (j, tid) => { if (j.types) return j.types.includes(tid); const t = CAREER_TYPES.find(x => x.id === tid); return !!(t && t.has && t.has.includes(j.building)); };
    // pv: 지도 아래(PC는 오른쪽) 칸에 무엇을 보여 주나 — type 회사 유형 설명 · bld 건물의 직무
    let careerState = { sel: 'fab', type: 'all', job: null, view: 'map', pv: 'type' };
    let careerInfo = null, careerTab = 0;
    let careersData = null, careersLoad = null, careersFailed = false, careerBuilt = false;

    // 직무 데이터는 이 화면(또는 이론 아래 '쓰이는 직무')을 처음 열 때 한 번만 받는다.
    function loadCareers() {
      if (careersLoad) return careersLoad;
      careersFailed = false;
      const enC = window.LANG === 'en' ? fetch(`${ROOT}data/en/careers.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null);
      careersLoad = Promise.all([fetch(`${ROOT}data/careers.json`, { cache: 'no-cache' })
        .then(r => { if (r.status === 404) return []; if (!r.ok) throw new Error('http ' + r.status); return r.json(); }), enC,
        fetch(`${ROOT}data/career_types.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null)])
        .then(([a, en, ti]) => {
          careerInfo = {}; ((ti && ti.types) || []).forEach(t => { careerInfo[t.id] = { jobs: t.jobs, ...(window.LANG === 'en' ? t.en : t.ko) }; });
          if (en && Array.isArray(a)) a = window.i18nOverlay(a, en, 'careers');
          careersData = (Array.isArray(a) ? a : []).filter(j => j && j.id && j.building && j.name)
            .map((j, i) => ({ ...j, _i: i })).sort((x, y) => ((x.order == null ? 1e9 : x.order) - (y.order == null ? 1e9 : y.order)) || (x._i - y._i));
          return careersData;
        })
        .catch(() => { careersFailed = true; careersLoad = null; careersData = careersData || []; return careersData; });
      return careersLoad;
    }
    const careerJobs = (bid) => (careersData || []).filter(j => j.building === bid);
    const careerBld = (id) => CAREER_BLD.find(b => b.id === id) || CAREER_BLD.find(b => b.id === 'fab');
    const jsq = (s) => escH(String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"));

    // '알아야 할 지식'의 theory_hint 를 실제 이론(또는 폴더)로 바꾼다. 못 찾으면 null (글자만 보여 준다).
    function careerTheoryRef(hint) {
      const h = String(hint || '').trim(); if (h.length < 2) return null;
      let t = allTheories.find(x => x.title === h) || allTheories.find(x => String(x.title).includes(h)) || allTheories.find(x => String(x.title).length >= 3 && h.includes(x.title));
      if (t) return { kind: 'theory', id: t.id };
      t = allTheories.find(x => x.subject === h || String(x.subject).includes(h));
      if (t) return { kind: 'subject', category: t.category, subject: t.subject };
      if (allTheories.some(x => x.category === h)) return { kind: 'category', category: h };
      return null;
    }
    function openCareerRef(kind, a, b) {
      if (kind === 'theory') return openTheory(a);
      returnCtx = { view: 'view-careers', label: RETURN_LABEL['view-careers'] };
      if (kind === 'subject') navTo('view-learning', { level: 'subject', category: a, subject: b });
      else navTo('view-learning', { level: 'category', category: a });
    }
    function openCareerJob(id) {
      loadCareers().then(() => {
        const j = (careersData || []).find(x => x.id === id); if (!j) return;
        careerState = { ...careerState, sel: j.building, job: j.id, type: 'all', pv: 'bld' };
        navTo('view-careers'); csOpenSheet(j.id);
      });
    }
    // 직무 상세는 창으로 연다(폰은 아래에서, PC는 오른쪽에서). 방문 기록에 한 칸 쌓아서 뒤로가기로 닫히고, 이론을 보고 돌아오면 다시 열린다.
    function csOpenSheet(id) {
      if (learnState.cj === id) return csSheetSync();
      if (navLog[navIdx]) navLog[navIdx].y = window.scrollY;
      learnState = { ...learnState, cj: id }; pushNav('view-careers'); csSheetSync();
    }
    // 창을 닫지 않고 다른 직무로 바꾼다 (방문 기록은 늘리지 않는다)
    function csSwap(id) { careerState.job = id; learnState = { ...learnState, cj: id }; if (navLog[navIdx]) navLog[navIdx].l = { ...learnState }; csSheetSync(); }
    function csCloseSheet() {
      const p = prevNav(); if (p && p.v === 'view-careers' && !p.l.cj) return history.back();
      delete learnState.cj; if (navLog[navIdx]) navLog[navIdx].l = { ...learnState }; csSheetSync();
    }
    function csSheetSync() {
      const el = document.getElementById('cSheet'); if (!el) return;
      const j = currentViewId === 'view-careers' && learnState.cj && (careersData || []).find(x => x.id === learnState.cj);
      el.classList.toggle('on', !!j); document.body.classList.toggle('cs-lock', !!j);
      if (!j) { el.dataset.id = ''; return; }
      if (el.dataset.id === j.id) return;
      el.dataset.id = j.id; sheetDrag(el, '.cs-sh', () => { if (learnState.cj) csCloseSheet(); });
      document.getElementById('cSheetTitle').textContent = careerBld(j.building).name;
      const body = document.getElementById('cSheetBody'); body.innerHTML = careerDetailHtml(j); body.scrollTop = 0;
    }

    function enterCareers() {
      if (!careerBuilt) buildCareerStage();
      paintCareerStage(); renderCareerTypes(); renderCareerPanels(); cmEnter();
      loadCareers().then(() => { if (currentViewId === 'view-careers') { renderCareerPanels(); renderCareerChips(); csSheetSync(); } });
    }
    // ----- 입체 지도: 건물마다 상자(x, y, 폭, 깊이, 높이)를 쌓아 비스듬히 내려다본 모습을 SVG 로 그린다. 그림 파일은 없다 -----
    const CI = { K: 10, S: .56, W: 680, H: 548, OX: 285, OY: 172 };
    const ciP = (x, y, z = 0) => [CI.OX + (x - y) * CI.K, CI.OY + (x + y) * CI.K * CI.S - z * CI.K];
    const ciPoly = (pts, c) => `<path class="${c}" d="M${pts.map(p => p.map(n => +n.toFixed(1)).join(' ')).join('L')}Z"/>`;
    // 상자 하나. win: [줄, 칸, 종류] 이면 앞쪽 두 면에 창을 낸다
    function ciBox(x, y, w, d, h, z = 0, win, cls = '') {
      const Z = z + h, a = [];
      a.push(ciPoly([ciP(x, y + d, z), ciP(x + w, y + d, z), ciP(x + w, y + d, Z), ciP(x, y + d, Z)], 'fl ' + cls));
      a.push(ciPoly([ciP(x + w, y, z), ciP(x + w, y + d, z), ciP(x + w, y + d, Z), ciP(x + w, y, Z)], 'fr ' + cls));
      a.push(ciPoly([ciP(x, y, Z), ciP(x + w, y, Z), ciP(x + w, y + d, Z), ciP(x, y + d, Z)], 'ft ' + cls));
      if (win) {
        const [rows, cols, kind] = win, L = [], R = [], gu = kind === 'band' ? 0 : .22, gv = kind === 'glass' ? .12 : .3, n = (d / w) * cols, cr = Math.max(1, Math.round(n));
        for (let r = 0; r < rows; r++) {
          const z0 = z + h * (.08 + .86 * (r + gv) / rows), z1 = z + h * (.08 + .86 * (r + 1 - gv * .4) / rows);
          const face = (cnt, len, f, out) => { for (let c = 0; c < cnt; c++) { const u0 = len * (.06 + .88 * (c + gu) / cnt), u1 = len * (.06 + .88 * (c + 1 - gu) / cnt); out.push('M' + [f(u0, z0), f(u1, z0), f(u1, z1), f(u0, z1)].map(p => p.map(v => +v.toFixed(1)).join(' ')).join('L') + 'Z'); } };
          face(kind === 'band' ? 1 : cols, w, (u, v) => ciP(x + u, y + d, v), L); face(kind === 'band' ? 1 : cr, d, (u, v) => ciP(x + w, y + u, v), R);
        }
        const lit = (arr) => arr.map((p, i) => `<path class="wn${(i * 7 + arr.length) % 5 < 2 ? ' on' : ''}${kind === 'y' ? ' y' : ''}" d="${p}"/>`).join('');
        a.push(kind === 'grid' || kind === 'y' ? lit(L) + lit(R) : `<path class="wn" d="${L.join('')}"/><path class="wn r" d="${R.join('')}"/>`);
      }
      return a.join('');
    }
    // 원통(저장 탱크·냉각탑)
    function ciCyl(x, y, r, h, z = 0) {
      const [cx, cy] = ciP(x, y, z), rx = r * CI.K * 1.3, ry = rx * CI.S, t = cy - h * CI.K, n = (v) => +v.toFixed(1);
      return `<path class="fl" d="M${n(cx - rx)} ${n(t)}V${n(cy)}A${n(rx)} ${n(ry)} 0 0 0 ${n(cx + rx)} ${n(cy)}V${n(t)}Z"/><path class="fr" d="M${n(cx + rx * .25)} ${n(t)}V${n(cy + ry * .97)}A${n(rx)} ${n(ry)} 0 0 0 ${n(cx + rx)} ${n(cy)}V${n(t)}Z"/><ellipse class="ft" cx="${n(cx)}" cy="${n(t)}" rx="${n(rx)}" ry="${n(ry)}"/>`;
    }
    // 건물별 자리(plot)와 모양. top = 이름표를 띄울 높이
    const CI_BLD = {
      hq: { plot: [0, 0, 7, 7], top: 15, at: [3.5, 3.5], draw: () => ciBox(.8, .8, 5.4, 5.4, 13, 0, [9, 4, 'grid']) + ciBox(2, 2, 2.4, 2.4, .8, 13) },
      it: { plot: [9, 0, 9, 7], top: 8.6, at: [13.5, 3.5], draw: () => ciBox(9.8, 1, 7.4, 5, 6.6, 0, [6, 1, 'band']) + ciBox(10.6, 1.8, 1.6, 3.2, .9, 6.6) + ciBox(13, 1.8, 1.6, 3.2, .9, 6.6) + ciBox(15.200, 1.8, 1.4, 3.2, .9, 6.6) },
      lab: { plot: [20, 0, 7, 7], top: 12, at: [23.5, 3.5], draw: () => ciBox(20.8, .9, 5.4, 5.2, 9, 0, [6, 4, 'grid']) + ciCyl(23.4, 3.4, 1.35, 1.300, 9) },
      design: { plot: [0, 9, 7, 7], top: 15.6, at: [3, 12.3], draw: () => ciBox(3.6, 9.9, 2.8, 5.2, 8.6, 0, [7, 3, 'glass']) + ciBox(.7, 9.9, 2.9, 5.2, 12.6, 0, [10, 3, 'glass']) + ciBox(1.300, 11.4, 1.6, 1.8, .9, 12.6) },
      rnd: { plot: [0, 18, 7, 7], top: 9.6, at: [3.5, 21.5], draw: () => ciBox(.7, 18.7, 5.6, 5.600, 6.400, 0, [4, 5, 'grid']) + ciBox(1.300, 19.300, 1.2, 4.2, 1.400, 6.4) + ciBox(3.6, 19.4, 1, 1, 2.4, 6.4) + ciBox(3.6, 21.6, 1, 1, 2.4, 6.4) },
      fab: { plot: [9, 9, 9, 16], top: 6.8, at: [13.5, 16], draw: () => ciBox(9.7, 9.8, 7.6, 14.200, 4.200, 0, [1, 5, 'y'])
        + [10.6, 13.4, 16.2, 19, 21.8].map(y => ciBox(10.3, y, 6.4, 1.5, .8, 4.2)).join('') + ciBox(10.5, 23, 1, .8, 2.200, 4.2) + ciBox(12.6, 23, 1, .8, 2.2, 4.2) + ciBox(14.7, 23, 1, .8, 2.2, 4.2) },
      pkg: { plot: [20, 9, 7, 7], top: 6.6, at: [23.5, 12.5], draw: () => ciBox(20.6, 9.7, 5.8, 5.6, 4.8, 0, [3, 1, 'band']) + ciBox(21.4, 10.5, 2, 2, .9, 4.8) },
      sub: { plot: [20, 18, 7, 7], top: 5.8, at: [23.5, 21.5], draw: () => ciCyl(22, 19.700, .95, 4.2) + ciCyl(24.8, 19.7, .95, 4.2) + ciBox(20.8, 21.6, 5.4, 2.7, 2.8, 0, [1, 4, 'grid']) },
      supply: { plot: [29, 0, 7, 16], top: 6.4, at: [32.5, 7], draw: () => ciBox(29.8, .9, 5.2, 6, 4.4, 0, [2, 4, 'grid']) + ciBox(29.8, 8.8, 5.2, 4, 3.2, 0, [1, 4, 'grid']) + ciBox(30.4, 13.9, 1.300, 1.4, 1.2) + ciBox(32.2, 13.9, 1.3, 1.4, 1.2) + ciBox(30.4, 13.9, 1.3, 1.4, 1.1, 1.2) }
    };
    const ciBase = (p, z, c) => ciPoly([ciP(p[0], p[1], z), ciP(p[0] + p[2], p[1], z), ciP(p[0] + p[2], p[1] + p[3], z), ciP(p[0], p[1] + p[3], z)], c);
    // 건물 하나만 작게 (패널·직무 창 머리에 쓴다)
    function careerMini(id) {
      const b = CI_BLD[id]; if (!b) return '';
      const [x, y, w, d] = b.plot, xs = [ciP(x, y + d)[0], ciP(x + w, y)[0]], y0 = Math.min(ciP(x, y, b.top)[1], ciP(...b.at, b.top)[1]) - 4, y1 = ciP(x + w, y + d)[1] + 6;
      return `<svg class="ci ci-mini" viewBox="${xs[0] - 4} ${y0} ${xs[1] - xs[0] + 8} ${y1 - y0}" aria-hidden="true">${ciBase(b.plot, 0, 'pl')}<g class="bd lit">${b.draw()}</g></svg>`;
    }
    let careerEls = null;
    // 단지 지도 그림 전체 (직무 지도 화면과 사이트 가이드가 함께 쓴다)
    function ciCampus() {
      const line = (a, b, c) => { const p = ciP(...a), q = ciP(...b); return `<path class="${c}" d="M${p.map(n => n.toFixed(1)).join(' ')}L${q.map(n => n.toFixed(1)).join(' ')}"/>`; };
      const tree = (x, y, r = 5.5) => { const [a, b] = ciP(x, y); return `<ellipse class="tsh" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${r}" ry="${(r * .5).toFixed(1)}"/><circle class="tr" cx="${a.toFixed(1)}" cy="${(b - r * 1.2).toFixed(1)}" r="${r}"/>`; };
      let h = ciBox(-1.6, -1.6, 39.2, 28.2, 1.1, -1.1, null, 'gd');
      Object.values(CI_BLD).forEach(b => { h += ciBase(b.plot, 0, 'pl'); });
      h += ciBase([29, 18, 7, 7], 0, 'pk') + line([8, -1], [8, 26], 'rd') + line([19, -1], [19, 26], 'rd') + line([28, -1], [28, 26], 'rd') + line([-1, 8], [37, 8], 'rd') + line([19, 17], [37, 17], 'rd') + line([-1, 17], [8, 17], 'rd');
      const order = Object.keys(CI_BLD).sort((a, b) => { const p = CI_BLD[a].plot, q = CI_BLD[b].plot; return (p[0] + p[1] + (p[2] + p[3]) / 2) - (q[0] + q[1] + (q[2] + q[3]) / 2); });
      h += order.map((id, i) => `<g class="bd" data-b="${id}" style="--i:${i}">${ciBase(CI_BLD[id].plot, 0, 'hit')}<g class="up">${CI_BLD[id].draw()}</g></g>`).join('');
      h += [[30.500, 19.500], [33, 19], [35, 21], [31.500, 22.500], [34, 24], [30, 24.2]].map(p => tree(...p)).join('') + [[-.8, 7.400], [7.500, 25.700], [18.500, 25.800], [36.800, 17.400]].map(p => tree(p[0], p[1], 4)).join('');
      // 칩의 여정: 설계 → FAB → 후공정 지붕을 잇는 길
      const roof = (id, dz = 0) => ciP(...CI_BLD[id].at, CI_BLD[id].top - 1.6 + dz), arc = (a, b, up) => { const m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - up]; return `Q${m.map(n => n.toFixed(1)).join(' ')} ${b.map(n => n.toFixed(1)).join(' ')}`; };
      const A = roof('design'), B = roof('fab'), C = roof('pkg'), J = `M${A.map(n => n.toFixed(1)).join(' ')}${arc(A, B, 34)}${arc(B, C, 46)}`;
      const slow = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      h += `<g class="jn"><path class="jl" d="${J}"/>${[A, B, C].map(p => `<circle class="jo" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4"/>`).join('')}${slow ? '' : `<g class="jc"><rect x="-6" y="-6" width="12" height="12" rx="2.500"/><path d="M-9 -2.500h3M-9 2.500h3M6 -2.500h3M6 2.500h3M-2.500 -9v3M2.500 -9v3M-2.500 6v3M2.500 6v3"/><animateMotion dur="7s" repeatCount="indefinite" path="${J}" keyPoints="0;.5;.5;1;1" keyTimes="0;.4;.52;.92;1" calcMode="spline" keySplines=".4 0 .3 1;0 0 1 1;.4 0 .3 1;0 0 1 1"/></g>`}</g>`;
      // --y 지붕 위 자리, --g 바닥 자리(그 유형에 없는 건물은 이름표가 바닥으로 내려간다)
      const lb = CAREER_BLD.map(b => { const c = CI_BLD[b.id], p = ciP(...c.at, c.top), q = c.plot, g = ciP(q[0] + q[2] / 2 - .8, q[1] + q[3] / 2 - .8), pc = (v, m) => (v / m * 100).toFixed(2) + '%'; return `<button type="button" class="ci-lb" data-b="${b.id}" style="--x:${pc(p[0], CI.W)};--y:${pc(p[1], CI.H)};--gx:${pc(g[0], CI.W)};--g:${pc(g[1], CI.H)}">${b.no ? `<i>${b.no}</i>` : ''}<span>${escH(CI_SHORT[b.id] || b.name)}</span><em></em></button>`; }).join('');
      return `<svg class="ci" viewBox="0 0 ${CI.W} ${CI.H}" aria-hidden="true">${h}</svg>${lb}`;
    }
    function buildCareerStage() {
      const st = document.getElementById('cStage'); if (!st) return;
      st.innerHTML = ciCampus();
      careerEls = Array.from(st.querySelectorAll('.bd,.ci-lb'));
      st.addEventListener('click', e => { const n = e.target.closest('[data-b]'); if (n) selectCareerBuilding(n.dataset.b); });
      careerBuilt = true;
    }
    const CI_SHORT = window.LANG === 'en' ? { design: 'Design', rnd: 'R&D', fab: 'FAB', hq: 'HQ', sub: 'Subfab', pkg: 'Back-end', supply: 'Suppliers', it: 'IT', lab: 'Lab' } : { fab: 'FAB', pkg: '후공정동', sub: '서브팹', supply: '장비·소재', it: 'IT센터', lab: '분석 랩', hq: '본사' };
    // 유형을 고르면 있는 건물은 불이 켜지고(core 진하게 · also 연하게), 없는 건물은 바닥 자리만 남는다. 건물을 누르면 그 건물(lit)이 떠오른다
    function paintCareerStage() {
      if (!careerEls) return;
      const ty = careerType(), typed = ty.has !== null, bl = careerState.pv === 'bld';
      careerEls.forEach(n => {
        const id = n.dataset.b, on = bl && id === careerState.sel, r = careerRole(id);
        n.dataset.role = r; n.classList.toggle('lit', on);
        if (n.tagName === 'BUTTON') { n.setAttribute('aria-pressed', on); n.querySelector('em').textContent = r === 'tag' ? ty.tag[id] : ''; }
      });
      const st = document.getElementById('cStage'); st.classList.toggle('typed', typed);
      st.classList.toggle('jy', !typed || ['design', 'fab', 'pkg'].every(b => careerRole(b) === 'core'));
      clearTimeout(careerLbT); careerLbT = setTimeout(() => careerLbFit(), 380);
      const lg = document.getElementById('cLegend'); if (!lg) return;
      const n = (r) => CAREER_BLD.filter(b => careerRole(b.id) === r).length;
      lg.innerHTML = typed ? [['core', '중심 건물'], ['also', '함께 있는 건물'], ['tag', '다른 회사의 건물'], ['off', '없는 건물']].filter(x => n(x[0])).map(x => `<span class="${x[0]}">${x[1]}</span>`).join('') : '';
    }
    // 바닥 이름표가 다른 이름표와 겹치면 숨긴다 (건물 자리는 그대로 누를 수 있다)
    let careerLbT = 0;
    function careerLbFit(st = document.getElementById('cStage')) {
      const all = Array.from(st.querySelectorAll('.ci-lb')); all.forEach(n => n.classList.remove('hd'));
      const rc = all.map(n => n.getBoundingClientRect()), off = (n) => n.dataset.role === 'off' && !n.classList.contains('lit');
      all.forEach((n, i) => { if (off(n) && all.some((m, k) => k !== i && !off(m) && rc[i].left < rc[k].right + 3 && rc[i].right > rc[k].left - 3 && rc[i].top < rc[k].bottom + 1 && rc[i].bottom > rc[k].top - 1)) n.classList.add('hd'); });
    }
    function renderCareerTypes() {
      const box = document.getElementById('cTypes'); if (!box) return;
      box.innerHTML = CAREER_TYPES.map(t => `<button type="button" onclick="pickCareerType('${t.id}')" aria-pressed="${careerState.type === t.id}">${t.label}</button>`).join('');
      const ty = careerType(); document.getElementById('cTypeInfo').textContent = ty.has ? ty.blurb : '회사 유형을 고르면 그 회사에 있는 건물에 불이 켜진다.';
      renderCareerChips();
    }
    // 이름표에 '내 전공에 맞는 직무가 있는 건물' 별표를 단다
    function renderCareerChips() {
      document.querySelectorAll('#cStage .ci-lb').forEach(n => n.classList.toggle('star', cmBld(n.dataset.b)));
      if (careerState.view === 'list') renderCareerList();
    }
    function pickCareerType(id) {
      careerState.type = id; careerState.pv = 'type';
      const st = document.getElementById('cStage'); if (st) { st.classList.remove('pop'); void st.offsetWidth; st.classList.add('pop'); }
      paintCareerStage(); renderCareerTypes(); renderCareerPanels(true);
    }
    function careerBack() { careerState.pv = 'type'; paintCareerStage(); renderCareerPanels(true); }
    function selectCareerBuilding(id) {
      careerState.sel = id; careerState.job = null; careerState.pv = 'bld';
      paintCareerStage(); renderCareerPanels(true);
      const n = document.getElementById('cPanel'); if (!n || window.innerWidth >= 1024) return;
      const over = n.getBoundingClientRect().top - window.innerHeight * .62; if (over > 0) window.scrollBy({ top: over, behavior: 'smooth' });   // 지도는 그대로 보이게 두고, 직무가 화면 밖일 때만 조금 올린다
    }
    function selectCareerJob(id) { careerState.job = id; csOpenSheet(id); }
    const careerRow = (j, sub) => `<button type="button" class="cp-job" onclick="selectCareerJob('${jsq(j.id)}')"><span><b>${escH(j.name)}${cmTag(j.id)}</b><small>${escH(sub || j.one)}</small></span><i aria-hidden="true"></i></button>`;
    // 회사 유형 비교표 (전체를 골랐을 때)
    function careerCompareHtml() {
      const dot = (v) => `<i class="m${v}">${['안 함', '일부', '직접'][v]}</i>`;
      return `<div class="cp-th"><h3>회사 유형 비교</h3><p>같은 칩도 여러 회사의 손을 거친다. 어디까지 직접 하느냐로 유형이 나뉜다.</p></div>
        <div class="cp-tb" role="table" aria-label="회사 유형 비교"><div role="row" class="hd"><span role="columnheader">유형</span><span role="columnheader">설계</span><span role="columnheader">제조</span><span role="columnheader">후공정</span></div>${CAREER_TYPES.filter(t => t.has).map(t => `<button type="button" role="row" onclick="pickCareerType('${t.id}')"><span role="cell"><b>${t.label}</b><small>고객 <u>${t.who}</u></small></span>${Array.isArray(t.mx) ? t.mx.map(v => `<span role="cell">${dot(v)}</span>`).join('') : `<span role="cell" class="sp">${t.mx}</span>`}</button>`).join('')}</div>
        <p class="cp-hint">유형을 누르면 지도에 그 회사의 건물이 켜지고, 건물을 누르면 직무가 나온다.</p>`;
    }
    const careerJobName = (id) => { const j = (careersData || []).find(x => x.id === id); return j ? j.name : ''; };
    function careerTypeHtml(ty) {
      const t = careerInfo && careerInfo[ty.id];
      if (!t) return `<div class="cp-th"><h3>${ty.label}</h3><p>${ty.blurb}</p></div>${careersData === null ? '<p class="cp-msg">불러오는 중…</p>' : ''}`;
      const jb = (id, body) => `<button type="button" onclick="selectCareerJob('${jsq(id)}')"><b>${escH(careerJobName(id))}${body ? '' : cmTag(id)}</b>${body ? `<span>${escH(body)}</span>` : ''}</button>`;
      return `<div class="cp-th"><h3>${ty.label}</h3><p>${escH(t.d)}</p></div>
        <dl class="cp-f">${t.f.map(([k, v]) => `<div><dt>${escH(k)}</dt><dd>${escH(v)}</dd></div>`).join('')}</dl>
        <section class="cp-s"><h4>중심이 되는 직무</h4><div class="cp-jc">${t.jobs.filter(careerJobName).map(id => jb(id)).join('')}</div></section>
        <section class="cp-s"><h4>같은 직무, 다른 점</h4><div class="cp-df">${t.diff.filter(x => careerJobName(x[0])).map(x => jb(x[0], x[1])).join('')}</div></section>
        <section class="cp-s"><h4>맞는 사람</h4><p>${escH(t.fit)}</p></section>
        <section class="cp-s"><h4>지원 전 확인할 것</h4><p>${escH(t.chk)}</p></section>`;
    }
    function renderCareerPanels(swap) {
      const box = document.getElementById('cPanel'); if (!box) return;
      const b = careerBld(careerState.sel), ready = careersData !== null, ty = careerType(), role = careerRole(b.id);
      let h;
      if (careerState.pv === 'type') h = ty.has ? careerTypeHtml(ty) : careerCompareHtml();
      else {
        const jobs = careerJobs(b.id), mine = ty.has ? jobs.filter(j => careerHas(j, ty.id)) : jobs, here = ((ty.at && ty.at[b.id]) || []).map(id => (careersData || []).find(j => j.id === id)).filter(Boolean), rest = jobs.filter(j => !mine.includes(j)), rows = (a) => `<div class="cp-jobs">${a.map(j => careerRow(j)).join('')}</div>`;
        let jl;
        if (!ready) jl = '<p class="cp-msg">불러오는 중…</p>';
        else if (careersFailed) jl = '<p class="cp-msg">직무 정보를 불러오지 못했어요.</p><button type="button" onclick="retryCareers()" class="cp-retry">다시 시도</button>';
        else if (!jobs.length) jl = `<p class="cp-msg">${(careersData || []).length ? '이 건물의 직무는 아직 검수 중이에요.' : '직무 백과는 지금 준비 중이에요. 검수를 마친 직무부터 차례로 열려요.'}</p>`;
        else jl = (here.length ? `<p class="cp-rt">이곳에 나와 일하는 직무</p>${rows(here)}` : '') + (mine.length ? rows(mine) : '') + (rest.length ? `<p class="cp-rt">다른 회사 유형의 직무</p>${rows(rest)}` : '');
        const note = !ty.has ? '' : role === 'off' ? `<p class="cp-no">${T(ty.label)}: <span>이 건물이 없는 유형</span></p>` : role === 'tag' ? `<p class="cp-no">${T(ty.label)}: <span>다른 회사의 건물</span> (<span>${ty.tag[b.id]}</span>)</p>` : '';
        h = `<button type="button" class="cp-bk" onclick="careerBack()"><i aria-hidden="true"></i><span>${ty.has ? ty.label : '회사 유형 비교'}</span></button>
          <div class="cp-h">${careerMini(b.id)}<div><p>${b.no ? `칩의 여정 ${b.no}단계` : '지원 조직'}</p><h3>${escH(b.name)}</h3></div></div>
          <p class="cp-one">${escH(b.one)}</p>${note}
          ${b.bays ? `<div class="cp-bay">${b.bays.map(x => `<span>${escH(x)}</span>`).join('')}</div>` : ''}${jl}`;
      }
      box.innerHTML = h;
      if (swap) { box.classList.remove('cp-in'); void box.offsetWidth; box.classList.add('cp-in'); }
    }
    // 목록으로 보기: 직무 이름을 이미 아는 사람은 지도 대신 여기서 찾는다
    function careerView(v) {
      careerState.view = v;
      document.querySelectorAll('#cViews button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
      document.getElementById('cMapView').classList.toggle('hidden', v !== 'map'); document.getElementById('cListView').classList.toggle('hidden', v !== 'list');
      if (v === 'list') renderCareerList();
    }
    function renderCareerList() {
      const box = document.getElementById('cList'); if (!box) return;
      const q = document.getElementById('cFind').value.trim().toLowerCase(), hit = (j) => !q || [j.name, j.one, ...(j.todo || []), ...(j.know || []).map(k => k.label || k), ...(j.more ? [j.more.names, j.more.tools] : [])].some(x => String(x).toLowerCase().includes(q));
      if (!careersData) { box.innerHTML = '<p class="cp-msg">불러오는 중…</p>'; return; }
      const h = CAREER_BLD.map(b => { const js = careerJobs(b.id).filter(hit); return js.length ? `<section><h3>${careerMini(b.id)}<span>${escH(b.name)}</span><em>${js.length}</em></h3><div class="cp-jobs">${js.map(j => careerRow(j)).join('')}</div></section>` : ''; }).join('');
      box.innerHTML = h || '<p class="cp-msg">맞는 직무가 없어요. 다른 낱말로 찾아보세요.</p>';
    }
    // ===== 🎓 내 전공으로 직무 찾기 =====
    // 전공 → 직무 연결은 data/majors.json (core = 잘 맞는 직무, also = 넓게 보면 가능한 직무). 이 화면을 열 때 한 번만 받는다.
    let cmData = null, cmLoad = null, cmSel = null, cmGroup = null, cmWide = false, cmQ = '', cmBuilt = false;
    try { cmSel = localStorage.getItem('semiCbtMajor') || null; } catch (e) { }
    function cmFetch() {
      if (cmLoad) return cmLoad;
      const enM = window.LANG === 'en' ? fetch(`${ROOT}data/en/majors.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null);
      cmLoad = Promise.all([fetch(`${ROOT}data/majors.json`, { cache: 'no-cache' })
        .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }), enM])
        .then(([j, en]) => {
          if (en && j) { const gn = {}; (en.groups || []).forEach(g => { gn[g.id] = g.name; }); j.groups = (j.groups || []).map(g => gn[g.id] ? { ...g, name: gn[g.id] } : g); j.majors = window.i18nOverlay(j.majors || [], en.majors || [], 'majors'); }
          cmData = { groups: (j && j.groups) || [], majors: ((j && j.majors) || []).filter(m => m && m.id && m.name) }; if (!cmData.majors.some(m => m.id === cmSel)) cmSel = null; return cmData; })
        .catch(() => { cmLoad = null; return null; });
      return cmLoad;
    }
    const cmMajor = () => (cmData && cmSel && cmData.majors.find(m => m.id === cmSel)) || null;
    const cmTag = (jid) => { const m = cmMajor(); if (!m) return ''; return m.core.includes(jid) ? '<span class="cm-tag">★ 내 전공</span>' : m.also.includes(jid) ? '<span class="cm-tag lite">○ 가능</span>' : ''; };
    const cmBld = (bid) => { const m = cmMajor(); return !!(m && careersData && careersData.some(j => j.building === bid && m.core.includes(j.id))); };
    function cmEnter() { cmFetch().then(() => { if (currentViewId === 'view-careers') { cmRender(); renderCareerChips(); renderCareerPanels(); } }); cmRender(); }
    function cmToggle() {
      const box = document.getElementById('cmBox'), on = !box.classList.contains('open');
      box.classList.toggle('open', on); box.querySelector('.cm-bar').setAttribute('aria-expanded', on);
      if (on) { if (!cmBuilt) cmBuild(); cmRender(); }
    }
    function cmBuild() {
      document.getElementById('cmPanel').innerHTML = '<input id="cmSearch" class="cm-search" type="text" placeholder="전공 검색 (예: 전자, 신소재, 경영)" autocomplete="off" oninput="cmSearch(this.value)"><div id="cmTabs" class="cm-tabs"></div><div id="cmList" class="cm-majors"></div><div id="cmRes"></div>';
      cmBuilt = true;
    }
    function cmSearch(v) { cmQ = v.trim().toLowerCase(); cmRender(); }
    function cmPickGroup(g) { cmGroup = g; cmQ = ''; const i = document.getElementById('cmSearch'); if (i) i.value = ''; cmRender(); }
    function cmPick(id) {
      cmSel = cmSel === id ? null : id; cmWide = false;
      try { cmSel ? localStorage.setItem('semiCbtMajor', cmSel) : localStorage.removeItem('semiCbtMajor'); } catch (e) { }
      cmRender(); renderCareerChips(); renderCareerPanels();
    }
    function cmGo(jid) {
      const j = (careersData || []).find(x => x.id === jid); if (!j) return;
      careerState.sel = j.building; careerState.job = j.id; careerState.pv = 'bld';
      paintCareerStage(); renderCareerChips(); renderCareerPanels(); csOpenSheet(j.id);
    }
    function cmMore() { cmWide = !cmWide; cmRender(); }
    function cmRender() {
      const sub = document.getElementById('cmSub'); if (!sub) return;
      const m = cmMajor();
      sub.textContent = m ? `${m.name} · 잘 맞는 직무 ${m.core.length}개` : '전공을 고르면 잘 맞는 직무를 보여 줘요';
      if (!cmBuilt) return;
      const tabs = document.getElementById('cmTabs'), list = document.getElementById('cmList'), res = document.getElementById('cmRes');
      if (!cmData) { tabs.innerHTML = ''; list.innerHTML = '<p class="cm-empty">전공 목록을 불러오는 중이에요…</p>'; res.innerHTML = ''; return; }
      if (!cmGroup || !cmData.groups.some(g => g.id === cmGroup)) cmGroup = (m && m.g) || (cmData.groups[0] && cmData.groups[0].id);
      let shown;
      if (cmQ) { shown = cmData.majors.filter(x => (x.name + ' ' + (x.alias || []).join(' ')).toLowerCase().includes(cmQ)); tabs.innerHTML = ''; }
      else { shown = cmData.majors.filter(x => x.g === cmGroup); tabs.innerHTML = cmData.groups.map(g => `<button type="button" class="cm-tab${g.id === cmGroup ? ' on' : ''}" onclick="cmPickGroup('${g.id}')">${escH(g.icon || '')} ${escH(g.name)}</button>`).join(''); }
      list.innerHTML = shown.length ? shown.map(x => `<button type="button" class="cm-major${x.id === cmSel ? ' on' : ''}" onclick="cmPick('${x.id}')" aria-pressed="${x.id === cmSel}">${escH(x.name)}</button>`).join('') : '<p class="cm-empty">찾는 전공이 없어요. 가장 가까운 전공을 골라 보세요.</p>';
      if (!m) { res.innerHTML = ''; return; }
      const chip = (jid, core) => { const j = (careersData || []).find(x => x.id === jid); if (!j) return ''; return `<button type="button" class="cm-job${core ? ' core' : ''}" onclick="cmGo('${jsq(jid)}')"><b>${escH(j.name)}</b><span>${escH(careerBld(j.building).short || careerBld(j.building).name)}</span></button>`; };
      if (!careersData) { res.innerHTML = '<div class="cm-res"><p class="cm-empty">직무 정보를 불러오는 중이에요…</p></div>'; loadCareers().then(() => { if (currentViewId === 'view-careers') cmRender(); }); return; }
      res.innerHTML = `<div class="cm-res"><div class="cm-rh"><span>🎓 ${escH(m.name)}</span><button type="button" class="cm-x" onclick="cmPick('${m.id}')">선택 해제 ✕</button></div>
        <p class="cm-why">${escH(m.why)}</p>
        <div class="cm-lab">★ 잘 맞는 직무 ${m.core.length}개 · 눌러서 보기</div><div class="cm-jobs">${m.core.map(x => chip(x, true)).join('')}</div>
        ${m.also.length ? `<button type="button" class="cm-more" onclick="cmMore()">${cmWide ? '▲ 접기' : `▼ 넓게 보면 가능한 직무 ${m.also.length}개`}</button>${cmWide ? `<div class="cm-jobs">${m.also.map(x => chip(x, false)).join('')}</div>` : ''}` : ''}
        <p class="cm-foot">반도체 업계의 신입 직무 소개와 채용 공고에 적힌 지원 전공을 참고해 정리했어요. 같은 직무도 회사와 해마다 달라질 수 있으니 실제 공고를 꼭 확인해 보세요.</p></div>`;
    }
    function retryCareers() { careersFailed = false; careersData = null; renderCareerPanels(); loadCareers().then(() => { if (currentViewId === 'view-careers') { renderCareerPanels(); renderCareerChips(); } }); }

    function careerDetailHtml(j) {
      const b = careerBld(j.building), sec = (t, body) => body ? `<section class="jd-s"><h4>${t}</h4>${body}</section>` : '';
      const owners = CAREER_TYPES.filter(t => t.has && careerHas(j, t.id)).map(t => `<span>${t.label}</span>`).join('');
      const know = (j.know || []).map(k => {
        const lab = escH(k.label || k), ref = careerTheoryRef(k.theory_hint);
        if (!ref) return `<span class="jd-k">${lab}</span>`;
        const call = ref.kind === 'theory' ? `openCareerRef('theory','${jsq(ref.id)}')` : ref.kind === 'subject' ? `openCareerRef('subject','${jsq(ref.category)}','${jsq(ref.subject)}')` : `openCareerRef('category','${jsq(ref.category)}')`;
        return `<button type="button" onclick="${call}" class="jd-k go"><span>${lab}</span><em>이론 보기</em></button>`;
      }).join('');
      let iv = '';
      for (const k of (j.know || [])) {
        const ref = careerTheoryRef(k.theory_hint); if (!ref || ref.kind !== 'theory') continue;
        const t = allTheories.find(x => x.id === ref.id), n = t ? Math.min(2, matchItems(ivOpenList(), t.title).length) : 0;
        if (n) { iv = `<button type="button" onclick="startMiniInterview('${jsq(t.title)}')" class="jd-iv"><span><b>관련 면접 문항 연습</b><small>${escH(t.title)} · ${n}문항</small></span><i aria-hidden="true"></i></button>`; break; }
      }
      const sib = careerJobs(j.building).filter(x => x.id !== j.id), m = j.more, li = (a) => a.map(x => `<li>${escH(x)}</li>`).join('');
      const vs = m ? (j.vs || []).map((id, i) => careerJobName(id) && m.vs[i] ? `<button type="button" onclick="csSwap('${jsq(id)}')"><b>${escH(careerJobName(id))}</b><span>${escH(m.vs[i])}</span></button>` : '').join('') : '';
      const deep = (j.links || []).map(g => {
        const [k, id] = g.split(':'), t = k === 'th' && allTheories.find(x => x.id === id), row = (nm, kind, lock) => `<button type="button" data-go="${g}" class="jd-k go"><span>${escH(nm)}<small>${kind}</small></span>${lock ? pmLk(lock) : ''}<em>${k === 'th' ? '읽기' : '해 보기'}</em></button>`;
        return t ? row(t.title, t.premium ? '심화 이론' : '기초 이론', t.premium ? t.id : '') : k === 'lab' && LABS[id] ? row(LABS[id].title, '장비 체험', 'lab-' + id) : k === 'jx' && EXP_JX[id] ? row(EXP_JX[id].t, EXP_JX[id].tag, JX_PAID[id] || '') : '';
      }).join('');
      const work = sec('하는 일', `<ol class="jd-do">${li(j.todo || [])}</ol>`) + (m ? sec('실무 장면', `<div class="jd-cs"><b>${escH(m.case)}</b><ol>${li(m.steps)}</ol></div>`) : '') + sec('앞뒤 직무와의 협업', `<p class="jd-p">${escH(j.flow)}</p>`)
        + (m ? sec('일을 재는 숫자', `<div class="jd-ch">${m.kpi.map(x => `<span>${escH(x)}</span>`).join('')}</div>`) + sec('쓰는 도구', `<p class="jd-p">${escH(m.tools)}</p>`) : '');
      const comp = m ? sec('맞는 점과 힘든 점', `<dl class="jd-gh"><div><dt>맞는 점</dt><dd>${escH(m.good)}</dd></div><div><dt>힘든 점</dt><dd>${escH(m.hard)}</dd></div></dl>`) + sec('비슷한 직무와의 차이', vs && `<div class="jd-vs">${vs}</div>`) : '';
      const sibs = sib.length ? sec('같은 건물의 다른 직무', `<div class="jd-sib">${sib.map(x => `<button type="button" onclick="csSwap('${jsq(x.id)}')">${escH(x.name)}</button>`).join('')}</div>`) : '';
      const prep = sec('알아야 할 지식', know && `<div class="jd-ks">${know}</div>`) + (m ? sec('준비하면 좋은 것', `<ul class="jd-pr">${li(m.prep)}</ul>`) : '') + sec('직무에 가까운 글과 체험', deep && `<div class="jd-ks">${deep}</div>`) + sec('면접에서 묻는 것', (j.ask || []).map(x => `<p class="jd-q">${escH(x)}</p>`).join('') + iv);
      const tabs = m ? [['업무', work], ['비교', comp + sibs], ['준비', prep]] : null;
      return `<div class="jd" data-t="${m ? careerTab : ''}">
          <header class="jd-h">${careerMini(b.id)}<h3>${escH(j.name)}${cmTag(j.id)}</h3></header>
          <p class="jd-one">${escH(j.one)}</p>
          <dl class="jd-fx"><div><dt>있는 회사</dt><dd class="jd-ty">${owners}</dd></div>${m ? `<div><dt>근무</dt><dd>${escH(m.work)}</dd></div><div><dt>공고 이름</dt><dd>${escH(m.names)}</dd></div>` : ''}</dl>
          ${tabs ? `<div class="jd-tb" role="tablist">${tabs.map((t, i) => `<button type="button" role="tab" aria-selected="${i === careerTab}" onclick="careerTabSet(${i})">${t[0]}</button>`).join('')}</div>${tabs.map((t, i) => `<div class="jd-pn" role="tabpanel" data-i="${i}">${t[1]}</div>`).join('')}` : work + sibs + prep}
          <footer class="jd-f"><p>회사마다 직무 이름, 업무 범위, 근무 형태가 다르므로 지원할 때는 공고를 확인해야 한다. 실무 장면은 이해를 돕기 위한 예시다. AI로 정리하고 사이트에서 검수한 내용.</p></footer>
        </div>`;
    }
    function careerTabSet(i) {
      careerTab = i; const d = document.querySelector('#cSheetBody .jd'); if (!d) return; d.dataset.t = i;
      d.querySelectorAll('.jd-tb button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
      const box = document.getElementById('cSheetBody'), tb = d.querySelector('.jd-tb'); if (box.scrollTop > tb.offsetTop) box.scrollTop = tb.offsetTop;
    }
    // 이론 화면 아래: 이 이론의 지식이 쓰이는 직무
    function appendTheoryCareers(t, card) {
      loadCareers().then(list => {
        if (!card.isConnected || learnState.theoryId !== t.id) return;
        const jobs = (list || []).filter(j => (j.know || []).some(k => { const r = careerTheoryRef(k.theory_hint); return r && r.kind === 'theory' && r.id === t.id; }));
        if (!jobs.length) return;
        const box = document.createElement('div');
        box.className = 'bg-white dark:bg-[#0f1729] rounded-2xl border border-slate-200 dark:border-white/10 p-5';
        box.innerHTML = `<p class="text-xs font-bold text-slate-400 dark:text-slate-500 mb-3">💼 이 지식이 쓰이는 직무</p><div class="flex flex-wrap gap-2">${jobs.map(j => `<button type="button" onclick="openCareerJob('${jsq(j.id)}')" class="text-xs font-semibold px-3 py-1.5 rounded-full border border-indigo-300 dark:border-cyan-300/50 text-indigo-700 dark:text-cyan-300 hover:bg-indigo-50 dark:hover:bg-white/5">${escH(j.name)} <span class="opacity-60">· ${escH(careerBld(j.building).name)}</span></button>`).join('')}</div>`;
        const ex = card.nextElementSibling; (ex && ex.classList.contains('exp-rel') ? ex : card).after(box);   // 체험 버튼 묶음이 있으면 그 뒤에 둔다
      });
    }

    // 푸터: 약관 링크와 사업자 정보 (전자상거래법상 사이트에 표시해야 하는 항목). 값은 biz-info.js 한 곳에서 고친다
    function bizFooterInit() {
      [['termsFooterLink', 'terms.html'], ['refundFooterLink', 'refund.html']].forEach(([id, f]) => { const a = document.getElementById(id); if (a) a.href = ROOT + f; });
      const sc = document.createElement('script'); sc.src = ROOT + 'biz-info.js?v=6240242858';
      sc.onload = () => {
        const B = window.LANG === 'en' && window.BIZ ? Object.assign({}, window.BIZ, window.BIZ.en) : window.BIZ, box = document.getElementById('bizInfo'); if (!B || !box) return;
        const it = (k, v) => v ? `<span class="inline-block mr-3"><span>${k}</span> <span data-noi18n>${escH(v)}</span></span>` : '';
        const bb = document.getElementById('bizBox'); if (bb && matchMedia('(min-width:768px)').matches) bb.open = true;
        box.innerHTML = it('상호', B.name) + it('대표', B.rep) + it('사업자등록번호', B.regNo) + it('통신판매업 신고', B.mailOrderNo) + it('주소', B.address) + it('전화', B.tel) + it('문의', B.email) + it('호스팅', B.host);
        const fl = document.getElementById('ftcFooterLink'); if (fl && B.regNo) { fl.href = 'https://www.ftc.go.kr/bizCommPop.do?wrkr_no=' + B.regNo.replace(/\D/g, ''); fl.parentElement.hidden = false; }   // 공정위 사업자정보 공개페이지(전자상거래법 시행규칙 제7조 제2항)
      };
      document.head.appendChild(sc);
    }

    // 계속 도는 움직임은 화면에 보일 때만 돌린다. 안 보이는 그림이 뒤에서 계속 그려지면 스크롤이 끊긴다
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('ani-off', !e.isIntersecting)), { rootMargin: '120px 0px' }), seen = new WeakSet();
      document.addEventListener('animationstart', (ev) => {
        const t = ev.target, box = t.closest && (t.closest('svg') || t); if (!box || seen.has(box)) return;
        const n = (getComputedStyle(t, ev.pseudoElement || null).animationIterationCount || '');
        if (!n.includes('infinite')) return;
        seen.add(box); io.observe(box);
      });
    }

    async function initApp() {
      try {
        const hubLink = document.getElementById('theoryHubLink'); if (hubLink) hubLink.href = ROOT + 'theory/';
        bizFooterInit();
        // 파일이 바뀌었는지만 확인하고(바뀌지 않았으면 내려받지 않음), 바뀌었으면 새로 받는다.
        const getJson = (name) => fetch(`${ROOT}data/${name}`, { cache: 'no-cache' }).catch(() => null);
        const data = Promise.all([getJson('questions.json'), getJson('interviews.json'), getJson('theories.json'), getJson('theory_pages.json')]);   // 받기는 먼저 시작해 두고
        // 지연된 스크립트(marked 등)가 모두 준비된 뒤에 화면을 그린다.
        if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
        const [qRes, iRes, tRes, pRes] = await data;
        try { if (pRes && pRes.ok) theoryPages = await pRes.json() || {}; } catch (e) {}
        // 영어 모드: data/en/ 의 번역을 원본 위에 덮어쓴다(없거나 낡은 항목은 한국어 원본 그대로)
        const enJ = (name) => window.LANG === 'en' ? getJson('en/' + name).then(r => (r && r.ok) ? r.json() : null).catch(() => null) : Promise.resolve(null);
        const [qEn, iEn, tEn] = await Promise.all([enJ('questions.json'), enJ('interviews.json'), enJ('theories.json')]);
        if(qRes && qRes.ok) allQuizData = window.i18nOverlay(await qRes.json(), qEn, 'questions'); if(iRes && iRes.ok) allInterviewData = window.i18nOverlay(await iRes.json(), iEn, 'interviews'); ivSync();
        if(tRes && tRes.ok) {
          const raw = window.i18nOverlay(await tRes.json(), tEn, 'theories');
          allTheories = raw.filter(t => !String(t.content || '').includes('채워질 예정')).map((t, idx) => ({ ...t, id: t.id || "T-" + idx, category: t.category || "기타", subject: t.subject || "일반" }));
        }
        gdLate();
        // 이론 페이지(theory/<id>/)로 들어왔으면 그 이론을, 이론 목록(theory/)이면 백과사전 첫 화면을 바로 연다. 그 외에는 홈.
        const boot = window.BOOT_THEORY && allTheories.find(x => x.id === window.BOOT_THEORY);
        if (boot || window.BOOT_HUB) {
          learnState = { ...learnState, ...(boot ? { level: 'detail', category: boot.category, subject: boot.subject, theoryId: boot.id } : { level: 'home' }) };
          applyState('view-learning', learnState);
        } else applyState('view-lobby', learnState);
        try { history.scrollRestoration = 'manual'; } catch (e) {}
        navLog = [{ v: currentViewId, l: { ...learnState } }]; navIdx = 0; history.replaceState({ i: 0 }, '');
        if (!boot && !window.BOOT_HUB) handleDeepLink();
        idle(() => mathLoad().catch(() => {}), 4000);
      } catch (e) {}
    }

    // =====================================================
    // 💳 이용권 결제 · 결제 내역 · 환불 (나이스페이먼츠 결제창)
    //  - 금액·기간·결제 확인은 전부 서버가 한다. 화면은 상품 이름만 보내고, 결제창을 띄우고,
    //    결제 후 돌아오면 서버에 "승인 확인"을 요청할 뿐이다. (성공 주소의 값은 서버가 PG에 다시 물어 검증한다)
    //  - 결제창은 카드 인증이 끝나면 서버(API)의 /pay/return 으로 결과를 보내고, 서버가 승인까지 마친 뒤 이 화면 주소(?pay=success&orderId=…)로 돌려보낸다.
    //  - 클라이언트 키는 nicepay-config.js 에만 둔다. 시크릿 키는 이 저장소에 절대 두지 않는다.
    // =====================================================
    // 아이콘: index.html 맨 위의 SVG 스프라이트(#i-…)를 가리킨다. 이모지 대신 쓰는 선 아이콘(ico)
    const MIN_CH = window.LANG === 'en' ? 1400 : 650;   // 1분에 읽는 글자 수. 같은 글도 영어는 글자 수가 두 배쯤 많다
    const ico = (n, c) => `<svg class="ic ln${c ? ' ' + c : ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
    const PAY = { view: 'store', policy: null, rf: null, passes: [{ id: 'pass30', days: 30, amount: 4900 }, { id: 'pass90', days: 90, amount: 11900 }], orders: null, busy: false, busyPack: '', faqOpen: false, err: '', note: '', sdkP: null, cfgP: null, key: undefined, resuming: false };   // 금액은 화면 안내용일 뿐, 실제 금액은 서버가 정한다
    const PAY_PENDING = 'semiPayPending', PAY_BACK = 'semiPayBack';
    // 구글 플레이 앱(TWA) 안에서는 결제를 보여 주지 않는다(플레이 결제 정책). 웹에서 산 이용권은 로그인하면 그대로 열린다.
    // 앱은 시작 주소에 ?app=android 를 붙여 연다. 저장은 sessionStorage 만 쓴다(localStorage 는 크롬 브라우저와 함께 써서 웹까지 앱으로 보인다)
    const IN_PLAY_APP = (() => {
      let on = new URLSearchParams(location.search).get('app') === 'android' || document.referrer.startsWith('android-app://com.semicarve.app');
      try { if (on) sessionStorage.setItem('semiPlayApp', '1'); else on = sessionStorage.getItem('semiPlayApp') === '1'; } catch (e) {}
      return on;
    })();
    // 영어 화면에서는 달러 환산액을 같이 보여 준다(실제 결제는 원화, 카드사가 환산). 환율은 표시용 고정값
    const USD_KRW = 1500;
    const usd = (n) => '$' + (Number(n) / USD_KRW).toFixed(2);
    const won = (n) => window.LANG === 'en' ? '₩' + Number(n).toLocaleString('en-US') + ' (≈ ' + usd(n) + ')' : Number(n).toLocaleString('ko-KR') + '원';
    const payDate = (ms) => { const d = new Date(ms); return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`; };
    // 내 이용권 상태 한 줄 (사용 중이 아니면 빈 문자열)
    // unlimited: 운영자 계정(서버가 정한다). 만료일 대신 '무기한'
    const passLine = (cls) => PRM.pass.active && (PRM.pass.until || PRM.pass.unlimited) ? `<p class="${cls}">${ico('unlock')} <b>이용권 사용 중</b> <span>${PRM.pass.unlimited ? '무기한' : payDate(PRM.pass.until) + '까지'}</span></p>` : '';
    const priceLine = () => IN_PLAY_APP ? '' : `<p class="pm-price">${PAY.passes.map((p) => `<span><i>${p.days}일 이용권</i> <b>${won(p.amount)}</b></span>`).join('')}<small>자동 결제 없음</small></p>`;
    // 이용권으로 열리는 항목. 개수와 이름은 화면이 가진 목록에서 센다(심화 이론은 premium 글, 체험은 LABS·JX_PAID). full 이면 이름까지 펼쳐 볼 수 있다
    function passScope(full) {
      let adv = [], labs = [], jxs = [];
      try { adv = allTheories.filter((t) => t.premium); labs = Object.keys(LABS).map((k) => LABS[k].title); jxs = Object.keys(JX_PAID).map((k) => (JX_META[JX_PAID[k]] || {}).t).filter(Boolean); } catch (e) {}
      const names = (list) => `<ul>${list.map((x) => `<li>${escH(x)}</li>`).join('')}</ul>`;
      const groups = ['장비 사용', '현장 직무', '분석·품질 직무', '설계 직무'].map((g) => [g, adv.filter((t) => t.subject === g).map((t) => t.title)]).filter((g) => g[1].length);
      const row = (name, n, unit, sub, body) => full
        ? `<li><details><summary><span><b>${name}</b><small>${sub}</small></span><em>${n}${unit}</em></summary>${body}</details></li>`
        : `<li class="ps-row"><span><b>${name}</b></span><em>${n}${unit}</em></li>`;
      return `<div class="pass-scope${full ? '' : ' mini'}"><p class="ps-h">${ico('unlock')}<b>기간 중 무제한</b><span>횟수·편수 제한 없음</span></p><ul class="ps-l">`
        + row('심화 이론', adv.length, '편', '장비 사용 · 현장 직무 · 분석·품질 · 설계', groups.map(([g, list]) => `<h5>${g}</h5>${names(list)}`).join(''))
        + row('장비 체험', labs.length, '개', '공정 장비를 직접 조작', names(labs))
        + row('직무 체험', jxs.length, '개', '현장에서 하는 판단 연습', names(jxs))
        + row(jW('분해 도감', 'Teardown atlas'), PARTS_PAID.length, jW('종', ''), jW('3D로 분해하는 장비·소자·패키지', '3D exploded views, Korean only for now'), jW(names(PARTS_PAID.map((x) => x[1])), '<ul><li>Equipment, devices and packages taken apart in 3D (text in Korean)</li></ul>'))
        + row('면접 질문·답안', allInterviewData.filter((q) => q.category === '직무 실무' || q.category === '인성·경험').length, '문항', '직무 실무 · 인성·경험', '<ul><li>질문·모범 답안·꼬리 질문·핵심어 점검</li></ul>')
        + `<li class="ps-row"><span><b>전공 로드맵 해설</b>${full ? '<small>전 전공 핵심 개념과 개념 카드</small>' : ''}</span></li>`
        + `<li class="ps-row"><span><b>수식 암기</b>${full ? '<small>전체 수식 카드·연습과 이론 글 속 수식 창</small>' : ''}</span></li>`
        + `</ul>${full ? '<p class="ps-f">기간 중 새로 올라오는 유료 콘텐츠도 포함돼요. 기초 이론·문제·전공 면접·단어장은 이용권 없이 무료예요.</p>' : ''}</div>`;
    }
    function payClientKey() {
      if (!PAY.cfgP) PAY.cfgP = new Promise((res) => { if (typeof window.NICEPAY_CLIENT_ID === 'string') return res(); const s = document.createElement('script'); s.src = ROOT + 'nicepay-config.js?v=' + Date.now(); s.onload = s.onerror = res; document.head.appendChild(s); });
      return PAY.cfgP.then(() => { const k = window.NICEPAY_CLIENT_ID; PAY.key = typeof k === 'string' && /^[A-Za-z0-9_-]{8,100}$/.test(k) ? k : ''; return PAY.key; });
    }
    function paySdk() {
      if (window.AUTHNICE) return Promise.resolve();
      if (!PAY.sdkP) PAY.sdkP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://pay.nicepay.co.kr/v1/js/'; s.onload = () => (window.AUTHNICE ? res() : rej(new Error('sdk'))); s.onerror = () => rej(new Error('sdk')); document.head.appendChild(s); }).catch((e) => { PAY.sdkP = null; throw e; });
      return PAY.sdkP;
    }
    function payLogin() { PAY.after = Date.now(); payClose(); openAcct(); }   // 로그인한 뒤 이용권 화면으로 돌아온다
    function payOpen(view) {
      closeAcct();
      let o = document.getElementById('payM');
      if (!o) { o = document.createElement('div'); o.id = 'payM'; o.className = 'pmg'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', '이용권'); o.addEventListener('click', (e) => { if (e.target === o) payClose(); }); document.body.appendChild(o); }
      PAY.view = view === 'history' ? 'history' : 'store'; PAY.err = ''; PAY.note = ''; payRender(); requestAnimationFrame(() => o.classList.add('on'));
      payClientKey().then(() => payRender()); if (acct.user) payLoadOrders();
    }
    // 결제 내역은 이용권 화면에 늘어놓지 않고 따로 연다 (이용권 화면 ⇄ 결제 내역 화면)
    function payView(v) { PAY.view = v === 'history' || v === 'refund' ? v : 'store'; PAY.err = ''; PAY.note = ''; payRender(); const c = document.querySelector('#payM .pay-card'); if (c) c.scrollTop = 0; }
    function payClose() { const o = document.getElementById('payM'); if (!o) return; o.classList.remove('on'); setTimeout(() => o.remove(), 220); }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.getElementById('payM')) payClose(); });
    async function payLoadOrders() {
      try { const r = await apiJson('/orders'); if (r.status === 200) { PAY.orders = (r.body.orders || []).filter((x) => x.kind === 'pass'); PAY.policy = r.body.refundPolicy || null; } else if (r.status !== 503) PAY.err = '결제 내역을 불러오지 못했어요.'; } catch (e) { PAY.err = '결제 내역을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.'; }
      payRender();
    }
    function payRender() {
      const o = document.getElementById('payM'); if (!o) return;
      const ready = !!PAY.key;
      const passes = PAY.passes.map((p) => {
        const busy = PAY.busy && PAY.busyPack === p.id;
        return `<button type="button" class="pay-pack${busy ? ' busy' : ''}" ${!acct.user || (ready && PRM.passOk && !PAY.busy) ? '' : 'disabled'} onclick="${acct.user ? `payStart('${p.id}')` : 'payLogin()'}">`
          + `<span class="pp-l">${ico('unlock', 'pp-tk')}<span><b>${p.days}일 이용권</b><small>무제한 열람 · 하루 약 ${Math.round(p.amount / p.days)}원</small></span></span>`
          + `<span class="pp-r"><b>${won(p.amount)}</b><small>${busy ? '결제창 여는 중…' : !acct.user ? '로그인 후 결제' : PRM.pass.active ? '이어서 결제' : '결제하기'}</small></span></button>`;
      }).join('');
      const pill = { paid: ['결제 완료', 'ok'], refunding: ['환불 처리 중', 'wait'], refunded: ['환불 완료', 'off'] };
      const rows = PAY.orders === null ? '<li class="pay-empty">불러오는 중…</li>' : !PAY.orders.length ? '<li class="pay-empty">아직 결제 내역이 없어요</li>' : PAY.orders.map((x) => {
        const pl = pill[x.status] || ['', 'off'];
        const until = x.status === 'paid' && x.endsAt ? `<small>${x.endsAt > Date.now() ? '이용 기간' : '기간 종료'} <span>${payDate(x.startsAt)} ~ ${payDate(x.endsAt)}</span></small>` : '';
        return `<li class="pay-row"><div class="pay-row-h"><div><b>${ico('unlock')}${x.days}일 이용권</b><small>${x.paidAt ? payDate(x.paidAt) + ' · ' : ''}${won(x.amount)}</small>${until}</div><span class="pay-pill ${pl[1]}">${pl[0]}</span></div></li>`;
      }).join('');
      // 환불은 눈에 띄는 버튼이 아니라 '환불 문의' 안쪽(접힌 상태)에서만 신청한다
      const refundable = (PAY.orders || []).filter(payCanRefund);
      const rfList = PAY.orders === null ? '' : refundable.length
        ? `<ul class="pay-rfl">${refundable.map((x) => `<li><span>${payDate(x.paidAt)} 결제 · ${x.days}일 이용권<small>${x.unused ? '아직 열어 보지 않음' : `남은 ${x.daysLeft}일`} · ${won(x.refundAmount)} 환불 가능${x.refundUntil ? ` <span>(${payDate(x.refundUntil)}까지)</span>` : ''}</small></span><button type="button" class="pay-rf" ${PAY.busy ? 'disabled' : ''} onclick="payRefundOpen('${x.orderId}')">환불 신청</button></li>`).join('')}</ul>`
        : `<p class="pay-rfn">지금 환불할 수 있는 결제가 없어요. (이용권은 남은 기간이 있어야 해요)</p>`;
      const pend = (() => { try { return !!sessionStorage.getItem(PAY_PENDING); } catch (e) { return false; } })();
      const pendMsg = pend ? '<p class="pay-msg ok"><b>결제를 마무리하는 중이에요.</b> 오래 걸리면 <button type="button" class="underline" onclick="payResume()">다시 확인</button>을 눌러 주세요.</p>' : '';
      const msgs = `${PAY.err ? `<p class="pay-msg err">${escH(PAY.err)}</p>` : ''}${PAY.note ? `<p class="pay-msg ok">${escH(PAY.note)}</p>` : ''}`;
      // 앱 안: 가격·구매 버튼·결제 안내 없이 이용권 상태만. 다른 결제 경로를 알리는 문구도 넣지 않는다
      if (IN_PLAY_APP) {
        o.innerHTML = `<div class="pmg-card pay-card"><button type="button" class="pmg-x" aria-label="닫기" onclick="payClose()">✕</button>
          <span class="pmg-tick"><i></i>PASS</span><h3>이용권</h3>
          ${passLine('pay-pass-on') || `<p class="pay-desc">앱에서는 이용권을 구매할 수 없어요. 이용권이 있는 계정으로 로그인하면 바로 열려요.</p>`}
          ${passScope(true)}
          ${acct.user ? '' : '<button type="button" class="pay-open" onclick="payClose(); openAcct()">로그인</button>'}</div>`;
        return;
      }
      const FAQ = `<details class="pay-faq"${PAY.faqOpen ? ' open' : ''} ontoggle="PAY.faqOpen = this.open"><summary>환불 문의</summary><div class="pay-faq-b">
          <ul class="pmg-pts pay-pts"><li>결제 후 7일 이내에 한 번도 열어 보지 않았으면 <b>전액</b> 환불받을 수 있어요</li><li>그 밖에는 <b>남은 날만큼</b> 환불받을 수 있어요</li><li>환불은 30일에 2번까지 바로 처리돼요. 신청할 때 환불 이유를 적어 주세요</li><li>카드 취소가 반영되기까지는 카드사에 따라 며칠 걸릴 수 있어요</li><li>한도를 넘었거나 화면에서 안 될 때는 semicarve313@naver.com 으로 문의해 주세요</li></ul>
          ${rfList}</div></details>`;
      if (PAY.view === 'refund') {
        const rf = PAY.rf || {}, x = (PAY.orders || []).find((o) => o.orderId === rf.orderId);
        if (x && payCanRefund(x)) {
          const pol = PAY.policy, left = pol ? pol.left : 2, lim = pol ? pol.limit : 2, blocked = left < 1;
          const radios = PAY_RF_REASONS.map(([v, t]) => `<label class="pay-rsn-o${rf.reason === v ? ' on' : ''}"><input type="radio" name="payRsn" value="${v}" ${rf.reason === v ? 'checked' : ''} onchange="payRfSet('reason','${v}')"><span>${t}</span></label>`).join('');
          o.innerHTML = `<div class="pmg-card pay-card"><button type="button" class="pmg-x" aria-label="닫기" onclick="payClose()">✕</button>
            <button type="button" class="pay-back" onclick="payView('history')">← 결제 내역</button>
            <span class="pmg-tick"><i></i>REFUND</span><h3>환불 신청</h3>
            <dl class="pmc-rows"><div><dt>결제</dt><dd>${x.paidAt ? payDate(x.paidAt) + ' · ' : ''}${x.days}일 이용권 · ${won(x.amount)}</dd></div>
              <div><dt>이용 기간</dt><dd>${payDate(x.startsAt)} ~ ${payDate(x.endsAt)}</dd></div>
              <div><dt>환불 기준</dt><dd>${x.unused ? '아직 열어 보지 않아 전액' : `남은 ${x.daysLeft}일 / 전체 ${x.days}일`}</dd></div>
              <div class="pay-rf-tot"><dt>환불 예정 금액</dt><dd>${won(x.refundAmount)}</dd></div></dl>
            ${PAY.err ? `<p class="pay-msg err">${escH(PAY.err)}</p>` : ''}
            <fieldset class="pay-rsn"><legend>환불 이유를 골라 주세요</legend>${radios}</fieldset>
            <label class="pay-rnote"><span id="payRnL">${rf.reason === 'other' ? '자세한 이유 (필수)' : '자세한 이유 (선택)'}</span><textarea id="payRn" maxlength="200" rows="3" placeholder="어떤 점이 아쉬웠는지 알려 주세요" oninput="payRfSet('note',this.value)">${escH(rf.note || '')}</textarea><small id="payRnC">${(rf.note || '').length}/200</small></label>
            <p class="pay-rf-pol${blocked ? ' off' : ''}">${blocked ? '30일 동안 환불은 2번까지 바로 처리돼요. 추가 환불은 운영자 확인이 필요해요.' : `환불은 30일에 ${lim}번까지 처리돼요 · 남은 횟수 ${left}번`}</p>
            <label class="pay-ack"><input type="checkbox" id="payRfAck" ${rf.ok ? 'checked' : ''} onchange="payRfSet('ok',this.checked)"><span>환불하면 이용권이 바로 닫히고, 이 주문은 다시 환불할 수 없어요</span></label>
            <button type="button" class="pay-open" id="payRfGo" disabled onclick="payRefundSubmit()">${PAY.busy ? '처리 중…' : '환불 신청하기'}</button></div>`;
          payRfSync(); return;
        }
        PAY.view = 'history';   // 주문을 찾을 수 없거나 환불할 게 없으면 내역으로 돌아간다
      }
      if (PAY.view === 'history') {
        o.innerHTML = `<div class="pmg-card pay-card"><button type="button" class="pmg-x" aria-label="닫기" onclick="payClose()">✕</button>
          <button type="button" class="pay-back" onclick="payView('store')">← 이용권</button>
          <span class="pmg-tick"><i></i>PAYMENTS</span><h3>결제 내역</h3>
          ${pendMsg}${msgs}
          <ul class="pay-rows">${rows}</ul>
          ${FAQ}
          <button type="button" class="pay-open" onclick="payView('store')">이용권 보기</button></div>`;
        return;
      }
      o.innerHTML = `<div class="pmg-card pay-card"><button type="button" class="pmg-x" aria-label="닫기" onclick="payClose()">✕</button>
        <span class="pmg-tick"><i></i>PASS</span><h3>이용권</h3>
        ${pendMsg}
        ${ready ? '' : '<p class="pay-test">결제 기능을 준비 중이에요. 곧 열려요!</p>'}
        ${passLine('pay-pass-on')}
        ${passScope(true)}
        <p class="pay-desc">자동 결제는 없고, 이용 중에 사면 남은 기간 뒤에 이어져요.</p>
        <div class="pay-packs">${passes}</div>
        <p class="pay-secure">${ico('shield')}<span>카드 결제 · 나이스페이먼츠 결제창에서 안전하게 진행돼요</span></p>
        <p class="pay-legal"><span>결제하면 아래 내용에 동의한 것으로 봐요</span> <a href="${ROOT}terms.html" target="_blank" rel="noopener">이용약관</a> · <a href="${ROOT}refund.html" target="_blank" rel="noopener">환불정책</a></p>
        <p class="pay-legal"><span>표시된 금액은 부가가치세가 포함된 가격이에요</span></p>
        <p class="pay-legal"><span>이용권은 7일 이내에 열어 보지 않았으면 전액, 그 밖에는 남은 날만큼 환불해요</span></p>
        ${msgs}
        ${acct.user ? `<button type="button" class="earn-link" onclick="payView('history')">${ico('info')} 결제 내역 · 환불 문의</button>` : ''}</div>`;
    }
    async function payStart(packId) {
      if (IN_PLAY_APP || PAY.busy) return; const P = PAY.passes.find((x) => x.id === packId); if (!P) return;
      const key = await payClientKey(); if (!key) { PAY.err = '결제 기능을 준비 중이에요.'; payRender(); return; }
      PAY.busy = true; PAY.busyPack = packId; PAY.err = ''; PAY.note = ''; payRender();
      try {
        const r = await apiJson('/orders', 'POST', { pack: packId });
        if (r.status === 503) throw new Error('unavailable');
        if (r.status !== 200 || !r.body.orderId) throw new Error('order');
        if (r.body.amount !== P.amount) { PAY.err = '가격이 바뀌었어요. 페이지를 새로고침한 뒤 다시 시도해 주세요.'; PAY.busy = false; payRender(); return; }
        await paySdk();
        try { sessionStorage.setItem(PAY_BACK, JSON.stringify(payBackHere())); } catch (e) {}
        const base = location.origin + ROOT;
        // 결제창을 띄운다(PC는 창 위에, 모바일은 화면 이동). 카드 인증이 끝나면 나이스페이가 returnUrl(서버)로 결과를 보내고,
        // 서버가 승인까지 마친 뒤 mallReserved 에 실어 둔 이 화면 주소로 돌려보낸다. 금액은 서버가 정한 값이다.
        window.AUTHNICE.requestPay({
          clientId: key, method: 'card', orderId: r.body.orderId, amount: r.body.amount, goodsName: r.body.orderName,
          returnUrl: API_BASE + '/pay/return', mallReserved: 'b=' + encodeURIComponent(base),
          fnError: () => { PAY.busy = false; PAY.busyPack = ''; PAY.err = '결제창에서 오류가 났어요. 잠시 뒤 다시 시도해 주세요.'; payRender(); },
        });
      } catch (e) {
        const c = e && e.code;
        if (c === 'USER_CANCEL' || c === 'PAY_PROCESS_CANCELED') PAY.note = '결제를 취소했어요.';
        else if (e && e.message === 'unavailable') PAY.err = '결제 기능을 준비 중이에요.';
        else if (e && e.message === 'sdk') PAY.err = '결제창을 불러오지 못했어요. 네트워크를 확인하고 다시 시도해 주세요.';
        else PAY.err = '결제를 시작하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
      }
      PAY.busy = false; PAY.busyPack = ''; payRender();
    }
    function payBackHere() {   // 결제 후 돌아왔을 때 보던 글로 되돌리기 위한 위치
      if (currentViewId === 'view-learning' && learnState.level === 'detail' && learnState.theoryId) return { t: learnState.theoryId };
      if (currentViewId === 'view-lab' && labKind) return { lab: labKind };
      return {};
    }
    // 서버가 결제를 마치고 돌려보낸 주소(?pay=success&orderId=… / ?pay=fail&code=…)를 읽어 보관하고 주소창을 정리한다
    function payHandleReturn() {
      let p; try { p = new URLSearchParams(location.search); } catch (e) { return; }
      const st = p.get('pay'); if (st !== 'success' && st !== 'fail') return;
      try { history.replaceState(history.state, '', location.pathname + location.hash); } catch (e) {}
      if (st === 'fail') {
        const c = p.get('code') || ''; pmToast(c === 'AUTH_FAILED' ? '결제를 취소했거나 카드 인증을 마치지 못했어요. 요금은 청구되지 않았어요.' : '결제가 완료되지 않았어요. 요금은 청구되지 않았어요.' + (/^[A-Z0-9_]{3,40}$/.test(c) ? ` (${c})` : '')); return;
      }
      const orderId = p.get('orderId') || '';
      if (!/^ord_[a-f0-9]{32}$/.test(orderId)) return;
      try { sessionStorage.setItem(PAY_PENDING, JSON.stringify({ orderId, ts: Date.now() })); } catch (e) {}
      if (!acct.user) pmToast('로그인이 확인되면 결제를 마무리해요. 잠시만 기다려 주세요.');
    }
    // 보관해 둔 결제의 결과를 서버에 확인한다(지급은 서버가 승인할 때 이미 끝났다). 로그인·이용권 조회가 끝난 뒤 불린다(여러 번 불려도 한 번에 하나만 처리)
    async function payResume() {
      if (PAY.resuming || !acct.user) return;
      let pend = null; try { pend = JSON.parse(sessionStorage.getItem(PAY_PENDING) || 'null'); } catch (e) {}
      if (!pend) return;
      PAY.resuming = true;
      try {
        const r = await apiJson('/pay/confirm', 'POST', { orderId: pend.orderId });
        if (r.status === 200 && r.body.ok) {
          try { sessionStorage.removeItem(PAY_PENDING); } catch (e) {}
          await meLoad();
          // 서버의 확인 응답은 지급이 끝난 뒤의 값이라, 방금 결제한 사람에게는 결과를 그대로 알려 준다
          pmToast(r.body.pass && r.body.pass.until ? `이용권이 열렸어요. ${payDate(r.body.pass.until)}까지` : '이용권이 열렸어요');
          if (document.getElementById('payM')) payLoadOrders();
          payGoBack();
        } else if (r.status >= 500 || r.status === 429 || r.status === 0) {
          pmToast('결제 확인이 지연되고 있어요. 잠시 뒤 자동으로 다시 확인해요.'); setTimeout(payResume, 15000);
        } else {   // 승인 실패·불일치·남의 주문 등: 다시 시도해도 같으므로 보관을 지운다
          try { sessionStorage.removeItem(PAY_PENDING); } catch (e) {}
          const code = r.body && r.body.code ? ` (${String(r.body.code).replace(/[^A-Z_]/g, '').slice(0, 40)})` : '';
          pmToast(r.status === 402 ? '결제 승인에 실패했어요. 요금이 청구되지 않았다면 다시 시도해 주세요.' + code : '결제를 확인하지 못했어요. 요금이 청구됐다면 문의해 주세요. (주문번호 ' + pend.orderId + ')');
        }
      } catch (e) { pmToast('결제 확인 중 연결이 끊겼어요. 잠시 뒤 자동으로 다시 확인해요.'); setTimeout(payResume, 15000); }
      PAY.resuming = false; payRender();
    }
    function payGoBack() {
      let b = {}; try { b = JSON.parse(sessionStorage.getItem(PAY_BACK) || '{}'); sessionStorage.removeItem(PAY_BACK); } catch (e) {}
      try { if (b.t && allTheories.some((x) => x.id === b.t)) openTheory(b.t); else if (b.lab && LABS[b.lab]) labOpen(b.lab); } catch (e) {}
    }
    const PAY_RF_REASONS = [['changed_mind', '단순 변심'], ['wrong_purchase', '잘못 결제함'], ['not_needed', '필요한 내용이 아님'], ['issue', '서비스 오류·불편'], ['other', '기타']];
    // 환불 버튼을 보여 줄 결제: 돌려줄 금액이 있을 때
    function payCanRefund(x) { return x.status === 'paid' && x.refundAmount > 0; }
    function payRefundOpen(orderId) {
      if (PAY.busy) return; const x = (PAY.orders || []).find((o) => o.orderId === orderId); if (!x || !payCanRefund(x)) return;
      PAY.rf = { orderId, reason: '', note: '', ok: false }; payView('refund');
    }
    // 입력값은 다시 그리지 않고(글 쓰던 칸이 풀리지 않게) 저장하고 버튼 상태만 맞춘다. 이유를 바꿀 때만 안내 문구가 바뀌어 다시 그린다.
    function payRfSet(k, v) {
      if (!PAY.rf) return; PAY.rf[k] = v;
      if (k === 'reason') { payRender(); return; }
      if (k === 'note') { const c = document.getElementById('payRnC'); if (c) c.textContent = v.length + '/200'; }
      payRfSync();
    }
    function payRfSync() {
      const b = document.getElementById('payRfGo'); if (!b || !PAY.rf) return; const rf = PAY.rf;
      const left = PAY.policy ? PAY.policy.left : 2, need = rf.reason === 'other' ? rf.note.trim().length >= 2 : true;
      b.disabled = !(rf.reason && need && rf.ok && left > 0 && !PAY.busy);
    }
    async function payRefundSubmit() {
      if (PAY.busy || !PAY.rf) return; const rf = PAY.rf, x = (PAY.orders || []).find((o) => o.orderId === rf.orderId); if (!x || !payCanRefund(x) || !rf.reason || !rf.ok) return;
      PAY.busy = true; PAY.err = ''; PAY.note = ''; payRender();
      let back = false;   // 처리가 끝났거나 다시 시도해도 소용없을 때만 내역 화면으로 돌아간다
      try {
        const r = await apiJson('/refund', 'POST', { orderId: rf.orderId, reason: rf.reason, note: rf.note.trim() });
        if (r.status === 200 && r.body.ok) { back = true; PAY.note = r.body.already ? '이미 환불된 주문이에요.' : `환불을 요청했어요. 이용권이 닫히고 ${won(r.body.refundAmount)}이 취소돼요.`; await meLoad(); }
        else if (r.status === 429 && r.body.error === 'refund_limit') { back = true; PAY.err = `30일 동안 환불은 ${r.body.limit || 2}번까지 바로 처리돼요.${r.body.resetAt ? ' ' + payDate(r.body.resetAt) + ' 이후에 다시 신청할 수 있어요.' : ''} 그 전에 꼭 필요하면 semicarve313@naver.com 으로 문의해 주세요.`; }
        else if (r.status === 400 && r.body.error === 'not_refundable') { back = true; PAY.err = r.body.reason === 'window_expired' ? '환불 가능 기간(7일)이 지났어요.' : r.body.reason === 'pass_ended' ? '이용 기간이 끝나 환불할 금액이 없어요.' : r.body.reason === 'no_unused_tokens' ? '환불할 수 있는 미사용 유료 토큰이 없어요.' : r.body.reason === 'no_refund_value' ? '쓴 토큰을 정가로 계산하면 돌려드릴 금액이 남지 않아요.' : '이 주문은 환불할 수 없어요.'; }
        else if (r.status === 400 && r.body.error === 'reason_required') PAY.err = '환불 이유를 골라 주세요.';
        else if (r.status === 400 && r.body.error === 'note_required') PAY.err = '‘기타’를 고르셨다면 이유를 적어 주세요.';
        else if (r.status === 409) { back = true; PAY.err = '환불이 이미 진행 중이거나 상태가 방금 바뀌었어요. 내역을 확인한 뒤 다시 시도해 주세요.'; }
        else if (r.status === 502) PAY.err = '카드 취소 요청이 실패해서 이용권은 그대로예요. 잠시 뒤 다시 시도해 주세요.';
        else PAY.err = '환불을 처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
      } catch (e) { back = true; PAY.err = '연결이 끊겨 결과를 확인하지 못했어요. 내역을 새로 불러와 확인해 주세요.'; }
      PAY.busy = false; if (back) PAY.view = 'history'; await payLoadOrders();
    }
    // 스크립트 전체가 끝난 뒤에 실행한다 (여기서 바로 부르면 아래쪽에서 선언되는 acct 등을 아직 못 읽어 사이트 전체가 멈춘다)
    setTimeout(() => { try { payHandleReturn(); } catch (e) {} }, 0);

    // ===== 딥링크: 이론 정적 페이지의 ?theory=ID[&go=quiz|interview], ?job= ?jx= ?lab= =====
    function handleDeepLink() {
      const p = new URLSearchParams(location.search), id = p.get('theory');
      const job = p.get('job'), jx = p.get('jx'), lab = p.get('lab');   // 공유·바로가기 주소
      const rm = p.get('roadmap');   // 전공 로드맵 바로 열기 (?roadmap=1)
      const mg = p.get('games');   // 미니게임 화면 (?games=1)
      const bh = p.get('parts');   // 분해 도감 (?parts=1 목록, ?parts=etch 식각 챔버)
      if (!id && !job && !jx && !lab && !rm && !mg && !bh) return;
      try { history.replaceState(history.state, '', location.pathname + location.hash); } catch (e) {}   // 주소창을 깔끔하게
      if (rm) return navTo('view-roadmap');
      if (mg) return navTo('view-game');
      if (bh) return partsOpen(/^[a-z]{2,12}$/.test(bh) ? bh : '');
      if (job) return openCareerJob(job);
      if (jx && EXP_JX[jx]) return jxOpen(jx);
      if (lab && LABS[lab]) return labOpen(lab);
      if (!id) return;
      const t = allTheories.find(x => x.id === id); if (!t) return;
      const go = p.get('go');
      if (go === 'quiz' && matchItems(allQuizData, t.title).length) return startMiniQuiz(t.title);
      if (go === 'interview' && matchItems(ivOpenList(), t.title).length) return startMiniInterview(t.title);
      openTheory(id);
    }

    // ===== 브라우저 히스토리 연동: 크롬 뒤로가기/앞으로가기가 화면 이동을 그대로 따라간다 =====
    function navTo(viewId, newLearnState = null) {
      if (navLog[navIdx]) navLog[navIdx].y = window.scrollY;   // 떠나는 화면의 스크롤 위치 기억
      if (newLearnState) learnState = { ...learnState, ...newLearnState };
      applyState(viewId, learnState); pushNav(viewId);
    }
    function pushNav(viewId) {
      const s = { v: viewId, l: { ...learnState } }, cur = navLog[navIdx];
      if (cur && cur.v === s.v && JSON.stringify(cur.l) === JSON.stringify(s.l)) return;
      navIdx++; navLog = navLog.slice(0, navIdx); navLog[navIdx] = s;
      const st = { i: navIdx }; try { history.pushState(st, '', urlForState()); } catch (e) { history.pushState(st, ''); }
    }
    window.addEventListener('popstate', (e) => {
      const i = e.state && Number.isInteger(e.state.i) ? e.state.i : 0, s = navLog[i];
      // 시험 중에 뒤로가기를 누르면 실수로 시험이 날아가지 않게 확인
      if (currentViewId === 'view-exam' && exam && !(s && s.v === 'view-exam')) {
        if (!confirm('시험을 중단할까요? 지금까지의 답안은 채점되지 않아요.')) { history.go(navIdx - i); return; }
        stopExamTimer(); exam = null;
      }
      navIdx = i;
      if (s && s.v === 'view-formula' && currentViewId === 'view-formula' && fmPopSheet(s.l)) return;
      if (s && s.v === 'view-glossary' && currentViewId === 'view-glossary' && glPopSheet(s.l)) return;
      if (s && s.v === 'view-learning' && currentViewId === 'view-learning' && fxPop(s.l)) return;
      if (s && s.v === 'view-careers' && currentViewId === 'view-careers') { learnState = { ...s.l }; csSheetSync(); return; }
      if (s && s.v === 'view-roadmap' && currentViewId === 'view-roadmap') { learnState = { ...s.l }; rmSync(); return; }
      if (!s) { applyState('view-lobby', learnState); return; }
      learnState = { ...s.l };
      let v = s.v;
      if ((v === 'view-quiz' || v === 'view-interview') && !filteredSession.length) v = 'view-lobby';
      if (v === 'view-exam' && !exam) v = 'view-lobby';
      applyState(v, learnState);
      if (s.y) requestAnimationFrame(() => window.scrollTo({ top: s.y }));
    });
    const prevNav = () => navLog[navIdx - 1];
    function backOrLobby() { const p = prevNav(); if (p) history.back(); else navTo('view-lobby'); }
    // 앱 안의 ← 뒤로: 이론 화면에서는 폴더를 한 단계씩 거슬러 올라간다
    function goBack() {
      if (currentViewId === 'view-learning') {
        const si = document.getElementById('theorySearchInput');
        if (si.value.trim() !== '') { si.value = ''; applyState('view-learning', learnState); return; }
        const lv = learnState.level;
        if (lv === 'home') { const p = prevNav(); if (p && p.v === 'view-lobby') history.back(); else navTo('view-lobby'); return; }
        const up = lv === 'detail' ? { level: 'subject' } : lv === 'subject' ? { level: 'category' } : lv === 'category' && learnState.category !== ADV_CAT ? { level: 'basic' } : { level: 'home' };   // 기본 이론의 폴더에서는 한 단계 위가 '기본 이론'
        const want = { ...learnState, ...up }, p = prevNav();
        if (p && p.v === 'view-learning' && p.l.level === want.level && (want.level === 'home' || want.level === 'basic' || p.l.category === want.category) && (want.level !== 'subject' || p.l.subject === want.subject)) history.back();
        else navTo('view-learning', up);
        return;
      }
      if (['view-quiz', 'view-interview', 'view-exam', 'view-result'].includes(currentViewId)) return navTo('view-lobby');
      backOrLobby();
    }
    // 이론 화면에서 '풀던 화면'으로 되돌아가기
    function returnToOrigin() {
      const c = returnCtx; if (!c) return;
      const p = prevNav(); if (p && p.v === c.view) history.back(); else navTo(c.view);
    }
    const RETURN_LABEL = { 'view-log': '학습 기록으로 돌아가기', 'view-quiz': '풀던 문제로 돌아가기', 'view-interview': '풀던 면접으로 돌아가기', 'view-result': '결과로 돌아가기', 'view-exam': '시험으로 돌아가기', 'view-note': '오답 노트로 돌아가기', 'view-search': '검색 결과로 돌아가기', 'view-careers': '직무 지도로 돌아가기', 'view-flow': '한눈에 보기로 돌아가기', 'view-lab': '체험으로 돌아가기', 'view-parts': '분해 도감으로 돌아가기', 'view-glossary': '단어장으로 돌아가기', 'view-path': '학습 코스로 돌아가기', 'view-roadmap': '전공 로드맵으로 돌아가기', 'view-formula': '수식 암기로 돌아가기' };
    // 이론을 읽을 때 글을 가리지 않게: 아래로 스크롤하면 숨고, 위로 올리면 다시 나타난다. ✕를 누르면 ↩ 아이콘만 남는다(다음에도 기억).
    let retMini = false; try { retMini = localStorage.getItem('semiCbtRetMini') === '1'; } catch (e) {}
    function returnMini(on) { retMini = !!on; try { localStorage.setItem('semiCbtRetMini', on ? '1' : '0'); } catch (e) {} updateReturnBtn(); }
    function updateReturnBtn() {
      const btn = document.getElementById('returnBtn'), show = !!returnCtx && currentViewId === 'view-learning';
      btn.classList.toggle('hidden', !show); btn.classList.remove('ret-away'); btn.classList.toggle('mini', retMini);
      document.getElementById('view-learning').classList.toggle('pb-24', show && !retMini);
      if (show) { document.getElementById('returnBtnText').textContent = returnCtx.label; const m = btn.querySelector('.rb-main'); m.title = returnCtx.label; m.setAttribute('aria-label', returnCtx.label); }
    }
    (() => { let ly = 0; window.addEventListener('scroll', () => {
      const y = window.scrollY, btn = document.getElementById('returnBtn'); if (!btn || btn.classList.contains('hidden')) { ly = y; return; }
      if (y > ly + 8 && y > 120) btn.classList.add('ret-away'); else if (y < ly - 8 || y <= 120) btn.classList.remove('ret-away');
      ly = y;
    }, { passive: true }); })();
    // 게임 페이지로 나갔다가 뒤로 오면 미니게임 화면이 다시 열리게 주소를 남긴다
    function mgLeave() { try { history.replaceState(history.state, '', `${APP_BASE}?games=1`); } catch (e) {} }
    function applyState(viewId, state) {
      ['view-lobby', 'view-setup', 'view-quiz', 'view-interview', 'view-learning', 'view-note', 'view-result', 'view-exam', 'view-search', 'view-careers', 'view-flow', 'view-lab', 'view-parts', 'view-experience', 'view-equip', 'view-jx-process', 'view-jx-field', 'view-jx-quality', 'view-jx-design', 'view-jx-run', 'view-glossary', 'view-path', 'view-subjects', 'view-guide', 'view-menu', 'view-roadmap', 'view-formula', 'view-board', 'view-game', 'view-log'].forEach(id => document.getElementById(id).classList.add('hidden'));
      const vEl = document.getElementById(viewId); vEl.classList.remove('hidden'); currentViewId = viewId; vEl.classList.remove('view-enter'); void vEl.offsetWidth; vEl.classList.add('view-enter');
      if (viewId !== 'view-exam') stopExamTimer();
      if (viewId !== 'view-learning') returnCtx = null;
      if (viewId === 'view-lobby') { renderResumeBanner(); renderHome(); }
      updateNav(); window.scrollTo({ top: 0 });
      if (viewId === 'view-careers') enterCareers();
      if (viewId !== 'view-flow') fjStop();
      if (viewId !== 'view-lab') labStop();
      if (viewId !== 'view-jx-run') jxStop();
      if (viewId === 'view-parts') enterParts(); else { delete learnState.part; delete learnState.pp; partsStop(); }
      if (viewId === 'view-jx-run') enterJx(state);
      if (viewId === 'view-experience' || (viewId.startsWith('view-jx-') && viewId !== 'view-jx-run')) jxHub(viewId);
      if (!(viewId === 'view-lab' || (viewId === 'view-learning' && state && state.level === 'detail'))) { pmGateId = null; pmGateClose(); }   // 유료 화면을 떠나면 잠금 팝업도 닫는다
      if (viewId === 'view-lab') enterLab();
      if (viewId === 'view-equip') labMarks(); else eqHeroStop();
      if (viewId === 'view-flow') enterFlow();
      if (viewId === 'view-glossary') enterGlossary();
      if (viewId === 'view-path') enterPath();
      if (viewId !== 'view-guide' && !(viewId === 'view-lobby' && document.getElementById('onbM'))) guideStop();   // 홈을 다시 그리는 중에는 떠 있는 첫 방문 안내를 닫지 않는다
      if (viewId === 'view-guide') enterGuide();
      if (viewId === 'view-subjects') renderHomeSubjects();
      if (viewId === 'view-log') enterLog();
      if (viewId === 'view-menu') renderMenu();
      if (viewId === 'view-board') enterBoard();
      if (viewId === 'view-roadmap') enterRoadmap(); else delete learnState.rm;
      if (viewId === 'view-formula') enterFormula(); else { delete learnState.fm; document.body.classList.remove('fm-lock'); }
      rmSync();
      if (viewId === 'view-search') { const si = document.getElementById('globalSearchInput'); runGlobalSearch(); setTimeout(() => si.focus(), 50); }
      if (viewId === 'view-learning') {
        document.getElementById('theorySearchInput').value = '';
        if (state.level === 'home') renderHomeDOM(); else if (state.level === 'courses') renderCoursesDOM(); else if (state.level === 'basic') renderBasicDOM(); else if (state.level === 'category') renderSubjectsDOM(state.category); else if (state.level === 'subject') renderTitlesDOM(state.category, state.subject); else if (state.level === 'detail') renderDetailDOM(state.theoryId);
      } else if (viewId === 'view-note') renderNoteDOM();
      if (viewId !== 'view-careers') delete learnState.cj;
      csSheetSync();
      if (viewId !== 'view-learning' || learnState.level !== 'detail') delete learnState.fx;
      fxSync();
      updateReturnBtn(); applyMathRendering(); mBarSync(true);
    }
    // 폰: 하위 화면의 뒤로 버튼·제목을 상단 바에 둔다. 뒤로 버튼은 그 화면의 .back-link 를 대신 눌러 준다.
    function mBack() { const l = document.querySelector('#' + currentViewId + ' > .back-link'); if (l) l.click(); }
    let mBarQ = 0, mBarOn = null;
    // 화면을 바꾼 직후에는 배치가 끝나기 전에 재지 않도록 다음 프레임으로 미룬다. 스크롤 중에는 제목이 나타나거나 사라지는 순간에만 다시 정한다
    function mBarSync(now) { if (now === true) mBarOn = null; if (!mBarQ) mBarQ = requestAnimationFrame(() => { mBarQ = 0; const on = window.scrollY > 64; if (on !== mBarOn) { mBarOn = on; mBarDraw(on); } }); }
    function mBarDraw(on) {
      const v = currentViewId, el = document.getElementById(v), t = document.getElementById('mTitle'); if (!el || !t) return;
      const sub = !!el.querySelector(':scope > .back-link') && v !== 'view-lab' && !(v === 'view-learning' && learnState.level === 'home');
      const fixed = v === 'view-formula' && el.querySelector('#fmRoot[data-pg=study] .fp:not(.fp-end)') ? '수식 연습' : { 'view-quiz': '문제 풀이', 'view-interview': '면접 연습', 'view-exam': '모의고사' }[v];
      const titled = sub && (!!fixed || on);
      document.body.classList.toggle('m-sub', sub); document.body.classList.toggle('m-titled', titled);
      if (!titled) return;
      let txt = fixed;
      if (!txt) {
        const q = v === 'view-learning' && learnState.level === 'detail' ? '#learningContainer h1, #learningContainer h2' : '.page-title';
        const crumb = v === 'view-learning' && learnState.level !== 'detail' && document.querySelector('#breadcrumbContainer > :last-child');   // 폴더 안에서는 지금 폴더 이름
        const h = crumb || [...el.querySelectorAll(q)].find(e => e.offsetParent);
        txt = h ? h.textContent.trim() : '';
      }
      if (!txt) { document.body.classList.remove('m-titled'); return; }
      if (t.dataset.k !== txt) { t.dataset.k = txt; t.textContent = txt; }
    }
    window.addEventListener('scroll', mBarSync, { passive: true });

    // ===== 이론 폴더 카드: 등각 투영으로 그린 작은 모형. 면 색은 CSS 변수(--a1 윗면 · --a2 왼쪽 면 · --a3 오른쪽 면) =====
    const VF_ART = (() => {
      const C = Math.cos(Math.PI / 6), f = (v) => +v.toFixed(1);
      let oy = 88;
      const P = (x, y, z) => [f(120 + (x - y) * C), f(oy + (x + y) / 2 - z)];
      const poly = (pts, fill, cls = 'e') => `<path class="${cls}" d="M${pts.map((p) => p.join(' ')).join('L')}z" style="fill:${fill}"/>`;
      const line = (pts, cls) => `<path class="${cls}" d="M${pts.map((p) => P(...p).join(' ')).join('L')}"/>`;
      const top = (cx, cy, z, w, d, fill, cls) => poly([P(cx - w / 2, cy - d / 2, z), P(cx + w / 2, cy - d / 2, z), P(cx + w / 2, cy + d / 2, z), P(cx - w / 2, cy + d / 2, z)], fill, cls);
      const box = (cx, cy, z, w, d, h, c = ['var(--a1)', 'var(--a2)', 'var(--a3)']) => { const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2, t = z + h;
        return poly([P(x0, y1, t), P(x1, y1, t), P(x1, y1, z), P(x0, y1, z)], c[1]) + poly([P(x1, y0, t), P(x1, y1, t), P(x1, y1, z), P(x1, y0, z)], c[2]) + top(cx, cy, t, w, d, c[0]); };
      const disc = (cx, cy, z, r, h, c = ['var(--a1)', 'var(--a2)'], cls = 'e') => { const [x, yb] = P(cx, cy, z), yt = f(yb - h), rx = f(r * 1.2247), ry = f(r * .7071);
        return `<path class="${cls}" d="M${f(x - rx)} ${yt}V${yb}A${rx} ${ry} 0 0 0 ${f(x + rx)} ${yb}V${yt}z" style="fill:${c[1]}"/><ellipse class="${cls}" cx="${x}" cy="${yt}" rx="${rx}" ry="${ry}" style="fill:${c[0]}"/>`; };
      const oval = (cx, cy, z, r, cls, st = '') => { const [x, y] = P(cx, cy, z); return `<ellipse class="${cls}" cx="${x}" cy="${y}" rx="${f(r * 1.2247)}" ry="${f(r * .7071)}"${st ? ` style="${st}"` : ''}/>`; };
      const ball = (p, r, cls) => { const [x, y] = P(...p); return `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/><circle class="hl" cx="${f(x - r * .35)}" cy="${f(y - r * .38)}" r="${f(r * .3)}"/>`; };
      const shadow = (z, r) => oval(0, 0, z, r, 'sh');
      const up = (s, d = 0) => `<g class="up"${d ? ` style="animation-delay:-${d}s"` : ''}>${s}</g>`;
      const HI = ['var(--h1)', 'var(--h2)', 'var(--h3)'];
      // 웨이퍼 위의 칩 격자. pick(i, j) 가 돌려주는 클래스로 칩을 구분한다
      const dies = (z, r, pick) => { let o = ''; const g = 13; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.hypot(i, j) * g < r - 7) o += top(i * g, j * g, z, g - 2.6, g - 2.6, pick(i, j) || 'var(--a2)', 'die'); return o; };
      const S = {
        basic() { oy = 100; return shadow(-14, 62) + disc(0, 0, 0, 60, 6) + dies(6, 60, (i, j) => (!i && !j ? 'var(--a3)' : (i + j) % 3 === 0 ? 'var(--a1)' : ''))
          + line([[-9, 9, 6], [-9, 9, 46]], 'dl') + line([[9, 9, 6], [9, 9, 46]], 'dl') + line([[9, -9, 6], [9, -9, 46]], 'dl') + oval(0, 0, 8, 14, 'gl')
          + up(box(0, 0, 46, 28, 28, 7, HI) + top(0, 0, 53.2, 14, 14, 'var(--h1)', 'die')); },
        adv() { oy = 108; let dots = ''; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 6) dots += oval(i * 11, j * 11, 70, 2.2, 'hole');
          return shadow(-14, 62) + box(0, 0, -6, 88, 88, 12) + disc(0, 0, 6, 30, 7, ['var(--a2)', 'var(--a3)']) + disc(0, 0, 13, 36, 3) + oval(0, 0, 32, 32, 'gl') + oval(0, 0, 32, 26, 'gl b')
            + [[-40, 40], [40, 40], [40, -40]].map(([x, y]) => line([[x, y, 6], [x, y, 64]], 'ln')).join('') + [-14, 0, 14].map((x, k) => line([[x, -x / 2, 58], [x, -x / 2, 22]], 'fl' + (k === 1 ? ' w' : ''))).join('')
            + disc(0, 0, 62, 36, 8, ['var(--h1)', 'var(--h3)']) + dots + disc(0, 0, 76, 8, 12, ['var(--a1)', 'var(--a3)']); },
        phys() { oy = 82; const G = [-32, 0, 32]; let L = '', B = [];
          for (const x of G) for (const y of G) { L += line([[x, y, -32], [x, y, 32]], 'bd'); L += line([[x, -32, y], [x, 32, y]], 'bd'); L += line([[-32, x, y], [32, x, y]], 'bd'); }
          for (const x of G) for (const y of G) for (const z of G) B.push([x, y, z]);
          B.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
          return oval(0, 0, -54, 46, 'sh') + L + B.map((p) => (p[0] === 32 && p[1] === 32 && p[2] === 0 ? oval(32, 32, 0, 12, 'gl') + ball(p, 8, 'at hot') : ball(p, 5.6, 'at'))).join('') + up(ball([58, 8, 30], 4, 'el')); },
        dev() { oy = 90; return shadow(-30, 66) + box(0, 0, -22, 112, 72, 26) + box(-38, 0, 4, 30, 72, 5, HI) + box(38, 0, 4, 30, 72, 5, HI)
          + top(0, 0, 4.4, 46, 72, 'var(--a2)') + line([[-22, 36, 5], [22, 36, 5]], 'ch') + box(0, 0, 9, 42, 72, 4, ['var(--gox)', 'var(--a1)', 'var(--a2)'])
          + up(box(0, 0, 20, 40, 72, 20) + line([[0, 0, 40], [0, 0, 62]], 'ln') + ball([0, 0, 64], 3.6, 'el')); },
        proc() { oy = 104; const stripe = (z, c) => [-30, -10, 10, 30].map((x) => box(x, 0, z, 10, 74, 4, c)).join('');
          return shadow(-36, 58) + box(0, 0, -28, 82, 82, 12) + box(0, 0, -2, 82, 82, 7, ['var(--a2)', 'var(--a3)', 'var(--a3)']) + stripe(5, HI)
            + up(box(0, 0, 30, 82, 82, 5, ['var(--a1)', 'var(--a2)', 'var(--a3)']) + [-30, -10, 10, 30].map((x) => top(x, 0, 35.2, 9, 70, 'var(--h2)', 'die')).join(''))
            + up([-20, 0, 20].map((x) => line([[x, -x / 3, 72], [x, -x / 3, 42]], 'fl w')).join('') + disc(0, 0, 74, 14, 5, ['var(--h1)', 'var(--h3)']), .9); },
        next() { oy = 98; let st = ''; for (let k = 0; k < 5; k++) { const z = 6 + k * 11; st += box(-28, 12, z, 42, 42, 6, k === 4 ? HI : undefined); }
          return shadow(-18, 66) + box(0, 0, -6, 118, 92, 9) + box(30, -6, 3, 42, 56, 11) + top(30, -6, 14.2, 26, 38, 'var(--a2)', 'die') + up(st + [-1, 1].flatMap((a) => [-1, 1].map((b) => oval(-28 + a * 11, 12 + b * 11, 56.2, 2.8, 'hole'))).join(''))
            + line([[-7, 33, 3], [-7, 33, 62]], 'dl') + [0, 1, 2].map((k) => line([[-7, -8 + k * 10, 3.4], [9, -8 + k * 10, 3.4]], 'fl')).join(''); },
        tool() { oy = 100; return shadow(-22, 66) + box(0, 0, -12, 86, 72, 54) + poly([P(-34, 36.2, 32), P(14, 36.2, 32), P(14, 36.2, 2), P(-34, 36.2, 2)], 'var(--a1)') + oval(-12, 36, 16, 9, 'gl b') + line([[-28, 36.4, 10], [8, 36.4, 10]], 'ch')
          + [0, 1, 2].map((k) => poly([P(43.2, -22 + k * 16, 30), P(43.2, -12 + k * 16, 30), P(43.2, -12 + k * 16, 22), P(43.2, -22 + k * 16, 22)], k === 1 ? 'var(--h2)' : 'var(--a1)')).join('')
          + box(-24, -16, 42, 26, 26, 8, HI) + [0, 1, 2].map((k) => disc(26, -20, 42 + k * 9, 4.5, 8, k === 2 ? ['var(--h1)', 'var(--h2)'] : ['var(--a1)', 'var(--a2)'])).join('') + up(oval(26, -20, 72, 9, 'gl b')); },
        field() { oy = 104; return oval(0, 0, -54, 44, 'sh') + box(0, 0, 66, 104, 9, 7) + up(box(0, 0, 52, 34, 30, 14, HI) + line([[-9, 9, 52], [-9, 9, 10]], 'ln') + line([[9, -9, 52], [9, -9, 10]], 'ln') + line([[9, 9, 52], [9, 9, 10]], 'ln')
          + box(0, 0, -38, 54, 50, 42) + box(0, 0, 4, 26, 26, 6) + [0, 1, 2, 3, 4, 5].map((k) => line([[-21, 25.3, -32 + k * 6], [21, 25.3, -32 + k * 6]], 'sl')).join('') + poly([P(27.2, -14, -8), P(27.2, 14, -8), P(27.2, 14, -26), P(27.2, -14, -26)], 'var(--a2)')); },
        qa() { oy = 104; const bad = { '2,0': 1, '3,0': 1, '2,1': 1, '1,2': 1, '-2,-1': 1 };
          return shadow(-14, 62) + disc(0, 0, 0, 60, 6) + dies(6, 60, (i, j) => (bad[i + ',' + j] ? 'var(--bad)' : ''))
            + up('<path class="hd" d="M170 56L197 82"/>' + oval(6, -22, 52, 27, 'lens') + top(-2, -30, 52, 11, 11, 'var(--bad)', 'die') + top(11, -30, 52, 11, 11, 'var(--a2)', 'die') + top(-2, -17, 52, 11, 11, 'var(--a2)', 'die') + top(11, -17, 52, 11, 11, 'var(--bad)', 'die')); },
        dsn() { oy = 92; const pins = [-30, -15, 0, 15, 30];
          return shadow(-22, 66) + pins.map((v) => box(v, -50, -4, 6, 14, 4)).join('') + pins.map((v) => box(-50, v, -4, 14, 6, 4)).join('') + box(0, 0, -10, 90, 90, 14) + pins.map((v) => box(v, 50, -4, 6, 14, 4)).join('') + pins.map((v) => box(50, v, -4, 14, 6, 4)).join('')
            + up(box(0, 0, 14, 62, 62, 5, ['var(--a1)', 'var(--a2)', 'var(--a3)']) + box(-14, -14, 19, 22, 22, 3, HI) + top(15, -13, 19.4, 20, 24, 'var(--a2)', 'die') + top(-12, 15, 19.4, 26, 18, 'var(--a2)', 'die') + top(17, 17, 19.4, 16, 16, 'var(--h2)', 'die')
              + line([[-3, -14, 19.6], [6, -14, 19.6]], 'fl') + line([[-14, -3, 19.6], [-14, 6, 19.6]], 'fl w') + line([[15, -1, 19.6], [15, 9, 19.6]], 'fl') + line([[1, 15, 19.6], [9, 15, 19.6]], 'fl w')); },
        etc() { oy = 96; return shadow(-22, 56) + box(0, 0, -14, 72, 88, 6) + box(0, 0, 4, 72, 88, 6) + up(box(0, 0, 26, 72, 88, 6, HI)); }
      };
      const VB = { basic: '-8 10 255 170', adv: '-14 0 268 179', phys: '-17 -1 274 183', dev: '-8 9 256 171', proc: '-25 1 290 193', next: '-12 0 264 176', tool: '-14 4 267 178', field: '-38 -10 316 211', qa: '-8 8 255 170', dsn: '-8 16 255 170', etc: '-8 6 255 170' };   // 그림마다 위아래가 잘리지 않게 맞춘 보기 창 (3:2)
      return (k) => { const id = S[k] ? k : 'etc'; return `<svg viewBox="${VB[id]}">${S[id]()}</svg>`; };
    })();
    // 카드 하나. c = [밝은 화면 색, 어두운 화면 색]
    function vfCard({ art, c, title, desc, n, r, go, chip, big }) {
      return `<button type="button" class="vf-card${big ? ' big' : ''}" style="--hl:${c[0]};--hd:${c[1]}" onclick="${go}"><span class="vf-art" aria-hidden="true">${VF_ART(art)}</span><span class="vf-bd"><b>${escH(title)}</b><em>${escH(desc)}</em><span class="vf-ft"><span>${r ? `읽음 ${r}/${n}편` : `${n}편`}</span><i aria-hidden="true"><i style="width:${n ? Math.round((r / n) * 100) : 0}%"></i></i>${chip ? `<span class="vf-chip">${chip}</span>` : ''}</span></span></button>`;
    }
    const vfRead = (list) => { const rd = (pathState && pathState.read) || {}; return { n: list.length, r: list.filter((t) => rd[t.id]).length }; };
    const VF_COL = { indigo: ['#4f46e5', '#a5b4fc'], amber: ['#b45309', '#fbbf24'], blue: ['#2563eb', '#93c5fd'], cyan: ['#0e7490', '#67e8f9'], violet: ['#7c3aed', '#c4b5fd'], rose: ['#be185d', '#f9a8d4'], orange: ['#c2570c', '#fb923c'], teal: ['#0f766e', '#5eead4'] };

    // 📖 백과사전 뷰 (max-w-2xl 사이즈에 맞춘 레이아웃)
    function renderHomeDOM() {
      renderBreadcrumb(); const container = document.getElementById('learningContainer'); container.className = 'vf-wrap'; container.innerHTML = '';
      // 이론 백과사전 첫 화면: 기본 이론 / 심화 이론 두 갈래. 기본 이론 안에서 분류 폴더를 고른다.
      const basic = vfCard(Object.assign({ art: 'basic', c: VF_COL.indigo, big: true, title: '기본 이론', desc: '기초 · 소자 · 8대 공정 · 차세대 기술', go: "navTo('view-learning',{level:'basic',category:'',subject:''})" }, vfRead(allTheories.filter(t => basicCats().includes(t.category)))));
      const adv = vfRead(allTheories.filter(t => t.category === ADV_CAT));
      const advCard = CATEGORY_TREE[ADV_CAT] || adv.n ? vfCard(Object.assign({ art: 'adv', c: VF_COL.amber, big: true, title: ADV_CAT, desc: '장비 사용 · 현장 · 분석·품질 · 설계 직무', chip: `${ico('lock')} 이용권`, go: `navTo('view-learning',{level:'category',category:'${jsq(ADV_CAT)}'})` }, adv)) : '';
      const link = (go, icon, t, d) => `<button type="button" class="vf-link" onclick="${go}"><span class="vf-li" aria-hidden="true">${ico(icon)}</span><span><b>${t}</b><em>${d}</em></span><i aria-hidden="true">›</i></button>`;
      container.innerHTML = `<div class="vf-grid two">${basic}${advCard}</div><div class="vf-links">${link("navTo('view-learning',{level:'courses'})", 'book', '학습 코스', '순서대로 읽는 하루 분량')}${link('fjOpen()', 'compass', '웨이퍼 한 장의 여정', '모래에서 칩까지 8단계')}</div>`;
    }

    // 학습 코스 고르기: 전체 코스와, 단원을 묶은 짧은 코스들. 고른 코스가 오늘의 학습·코스 지도에 쓰인다 (읽은 기록은 코스와 상관없이 공유).
    const COURSES = [
      { id: 'all', title: '전체 코스', desc: '처음부터 끝까지 한 번에 순서대로', units: null },
      { id: 'intro', title: '입문 코스', desc: '반도체가 뭔지부터 한눈에', units: ['intro', 'physics'] },
      { id: 'device', title: '소자 코스', desc: '트랜지스터와 메모리의 원리', units: ['transistor', 'memory'] },
      { id: 'process', title: '공정 코스', desc: '8대 공정을 순서대로 따라가요', units: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'] },
      { id: 'adv', title: '첨단 기술 코스', desc: '차세대 소자와 어드밴스드 패키징', units: ['nextdev', 'advpkg'] }
    ];
    const CRS_ART = {
      all: '<path class="f" d="M12 3l9 4.5-9 4.5-9-4.5z"/><path class="a" d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/>',
      intro: '<circle class="f" cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 110 18 9 9 0 010-18z"/><path class="a" d="M9.5 4v16M14.5 4v16M4 9.5h16M4 14.5h16"/>',
      device: '<path class="f" d="M7 6h3v12H7z"/><path d="M2.5 12H7M7 6v12M20 3v4.5h-9M20 21v-4.5h-9"/><path class="a" d="M11 5.5v13"/>',
      process: '<rect class="f" x="3" y="14" width="18" height="6" rx="1"/><path d="M3 15a1 1 0 011-1h16a1 1 0 011 1v4a1 1 0 01-1 1H4a1 1 0 01-1-1zM5 14v-3h4v3M15 14v-3h4v3"/><path class="a" d="M12 3v6.5M9.5 7.5L12 10l2.5-2.5"/>',
      adv: '<rect class="f" x="6" y="4" width="12" height="4" rx="1"/><path d="M6 10.5h12v4H6zM3 18h18v3H3zM8 14.5V18M12 14.5V18M16 14.5V18"/><path class="a" d="M7 4h10a1 1 0 011 1v2a1 1 0 01-1 1H7a1 1 0 01-1-1V5a1 1 0 011-1zM8 8v2.5M12 8v2.5M16 8v2.5"/>'
    };
    const courseDef = () => COURSES.find(c => c.id === (pathState.course || 'all')) || COURSES[0];
    function hcStart(id) { pathState.course = id === 'all' ? '' : id; pathState.plan = null; pathOpen = null; pathSave(); ptOpen(); }
    function renderCoursesDOM() {
      renderBreadcrumb(); const box = document.getElementById('learningContainer'); box.className = 'flex flex-col gap-2.5'; box.innerHTML = '';
      const units = pathBuild();
      if (!units) {
        if (!courseData && !courseFailed) loadCourse().then(() => { if (currentViewId === 'view-learning' && learnState.level === 'courses') renderCoursesDOM(); });
        box.innerHTML = `<p class="hc-sub">${courseFailed && !courseData ? '학습 코스를 불러오지 못했어요.' : '학습 코스를 불러오는 중이에요…'}</p>`; return;
      }
      const rd = pathState.read, cur = courseDef().id;
      // 지금 고른 코스는 위에 크게, 나머지는 한 목록으로
      const info = (cs) => {
        const us = cs.units ? units.filter(x => cs.units.includes(x.id)) : units, items = us.flatMap(x => x.items), N = items.length, n = items.filter(x => rd[x.id]).length;
        const m = N * 5, h = Math.floor(m / 60), r = m % 60, tm = m < 60 ? `${N}편 · 약 ${m}분` : r ? `${N}편 · 약 ${h}시간 ${r}분` : `${N}편 · 약 ${h}시간`;
        return { us, N, n, tm, lb: n >= N ? '다시 보기' : n ? '이어하기' : '시작' };
      };
      const now = COURSES.find(cs => cs.id === cur), a = info(now);
      box.insertAdjacentHTML('beforeend', `<button type="button" class="crs-hero" onclick="hcStart('${now.id}')"><small>선택한 코스</small><h3>${now.title}</h3><p>${now.desc}</p>
        <span class="crs-seg" aria-hidden="true">${a.us.map(x => `<i style="--n:${x.items.length};--p:${Math.round(x.items.filter(y => rd[y.id]).length / Math.max(1, x.items.length) * 100)}"></i>`).join('')}</span><span class="crs-cnt"><span>${a.tm}</span><span>${a.n} / ${a.N}</span></span><span class="crs-go">${a.lb}</span></button>
        <p class="crs-lb">다른 코스</p>
        <div class="crs-list">${COURSES.filter(cs => cs.id !== cur).map(cs => { const c = info(cs); return c.N ? `<button type="button" class="crs-card" onclick="hcStart('${cs.id}')"><span class="crs-ic"><svg viewBox="0 0 24 24" class="du" aria-hidden="true">${CRS_ART[cs.id]}</svg></span><span class="crs-b"><b>${cs.title}</b><em>${cs.desc}</em><small><span>${c.tm}</span>${c.n ? `<span> · ${c.n}/${c.N}</span>` : ''}</small></span><u>${c.lb}</u></button>` : ''; }).join('')}</div>`);
    }

    // 기본 이론: 심화 이론을 뺀 분류들. 분류마다 폴더 카드 하나 (심화 이론의 폴더 카드와 같은 크기)
    const basicCats = () => FIXED_CATEGORIES.filter(c => c !== ADV_CAT && (CATEGORY_TREE[c] || allTheories.some(t => t.category === c)));
    const BASIC_FD = {
      '반도체 기초 이론': { art: 'phys', c: VF_COL.indigo, desc: '반도체의 성질과 전류의 원리' },
      '반도체 소자': { art: 'dev', c: VF_COL.cyan, desc: '트랜지스터와 메모리의 동작' },
      '반도체 8대 공정': { art: 'proc', c: VF_COL.violet, desc: '웨이퍼에서 칩까지의 제조 순서' },
      '차세대 첨단 기술': { art: 'next', c: VF_COL.rose, desc: '차세대 소자와 첨단 패키징' },
      '기타': { art: 'etc', c: VF_COL.blue, desc: '분류 밖의 글' }
    };
    function renderBasicDOM() {
      renderBreadcrumb(); const container = document.getElementById('learningContainer'); container.className = 'vf-wrap'; container.innerHTML = '';
      const cats = basicCats(), all = vfRead(allTheories.filter(t => t.category !== ADV_CAT));
      container.insertAdjacentHTML('beforeend', `<div class="gr-top"><span>읽음 ${all.r}/${all.n}편</span></div><div class="vf-grid">${cats.map(cat => vfCard(Object.assign({ title: cat, go: `navTo('view-learning',{level:'category',category:'${jsq(cat)}'})` }, BASIC_FD[cat] || BASIC_FD['기타'], vfRead(allTheories.filter(t => t.category === cat))))).join('')}</div>`);
    }

    const ADV_FD = {
      '장비 사용': { art: 'tool', c: VF_COL.amber, desc: '장비 구조 · 레시피 · 이상 대응' },
      '현장 직무': { art: 'field', c: VF_COL.orange, desc: '안전 · 생산 용어 · 설비 · 알람' },
      '분석·품질 직무': { art: 'qa', c: VF_COL.teal, desc: '이상 감지에서 재발 방지까지' },
      '설계 직무': { art: 'dsn', c: VF_COL.violet, desc: '사양에서 테이프아웃까지' }
    };
    function renderSubjectsDOM(category) {
      renderBreadcrumb(); const container = document.getElementById('learningContainer'); container.className = 'flex flex-col'; container.innerHTML = '';
      const extra = [...new Set(allTheories.filter(t => t.category === category).map(t => t.subject))].filter(sub => !(CATEGORY_TREE[category] || []).includes(sub));
      const activeSubs = (CATEGORY_TREE[category] || []).concat(extra);
      if (category !== ADV_CAT) { renderGenRoadmap(category, activeSubs, container); container.insertAdjacentHTML('beforeend', folderBar(category, null)); return; }   // 일반 이론: 폴더 카드 대신 읽는 순서 로드맵
      container.className = 'vf-wrap';
      const all = vfRead(allTheories.filter(t => t.category === category));
      const cards = activeSubs.map(sub => vfCard(Object.assign({ title: sub, go: `navTo('view-learning',{level:'subject',category:'${jsq(category)}',subject:'${jsq(sub)}'})`, chip: JOB_CFG[sub] ? '무료 · 이용권' : `${ico('lock')} 이용권` }, ADV_FD[sub] || { art: 'etc', c: VF_COL.amber, desc: '' }, vfRead(allTheories.filter(t => t.category === category && t.subject === sub))))).join('');
      container.insertAdjacentHTML('beforeend', `<div class="gr-top"><span>읽음 ${all.r}/${all.n}편</span></div><div class="vf-grid">${cards}</div>${folderBar(category, null)}`);
    }

    // 일반 이론 로드맵: 폴더(주제)를 읽는 순서의 단계로, 글을 그 안의 노드로 보여 준다. 순서·설명·아이콘은 학습 코스(data/course.json)와 같은 것을 쓴다
    const genMins = (t) => t.mins || Math.max(1, Math.round(readLen(t.content) / MIN_CH));
    function genOrdered(category, sub) {
      const list = allTheories.filter(t => t.category === category && t.subject === sub);
      const u = courseData && courseData.units.find(x => (x.match || []).some(m => m.c === category && m.s === sub));
      if (!u) { const ov = list.filter(t => /개요|한눈에/.test(t.title)); return { u: null, items: ov.concat(list.filter(t => !ov.includes(t))) }; }   // 코스를 아직 못 불러왔으면 개요 먼저
      const byId = new Map(list.map(t => [t.id, t])), used = new Set(), items = [];
      (u.order || []).forEach(id => { const t = byId.get(id); if (t && !used.has(id)) { used.add(id); items.push(t); } });
      return { u, items: items.concat(list.filter(t => !used.has(t.id))) };   // 코스에 없는 새 글은 맨 뒤에
    }
    // 기본 이론 장마다 색을 하나씩 (밝은 화면 / 어두운 화면 RGB)
    const GR_HUES = [['79,70,229', '165,180,252'], ['3,105,161', '125,211,252'], ['15,118,110', '94,234,212'], ['109,40,217', '196,181,253'], ['180,83,9', '252,211,77'], ['190,24,93', '249,168,212']];
    const grHue = (i) => { const [l, d] = GR_HUES[Math.max(0, i) % GR_HUES.length]; return `--hl:${l};--hd:${d}`; };
    function renderGenRoadmap(category, subs, container) {
      if (!courseData && !courseFailed) loadCourse().then(j => { if (j && currentViewId === 'view-learning' && learnState.level === 'category' && learnState.category === category) renderSubjectsDOM(category); });
      const rd = (pathState && pathState.read) || {}, steps = subs.map(sub => Object.assign({ sub }, genOrdered(category, sub))).filter(st => st.items.length);
      const total = steps.reduce((a, st) => a + st.items.length, 0), done = steps.reduce((a, st) => a + st.items.filter(t => rd[t.id]).length, 0);
      const html = steps.map((st, si) => {
        const n = st.items.length, r = st.items.filter(t => rd[t.id]).length, mins = st.items.reduce((a, t) => a + genMins(t), 0), full = r === n;
        const items = st.items.map((t, i) => `<li><button type="button" class="gr-it${rd[t.id] ? ' done' : ''}" onclick="navTo('view-learning',{level:'detail',theoryId:'${t.id}'})"><span class="gr-ix" aria-hidden="true">${rd[t.id] ? '✓' : i + 1}</span><span class="gr-tt"><b>${escH(t.title)}${t.premium ? pmLk(t.id) : ''}</b></span><em class="gr-mn">${genMins(t)}분</em><span class="gr-ch" aria-hidden="true">›</span></button></li>`).join('');
        return `<li class="gr-st${full ? ' full' : ''}"><div class="gr-cd" style="${grHue(si)}"><button type="button" class="gr-h" onclick="navTo('view-learning',{level:'subject',category:'${jsq(category)}',subject:'${jsq(st.sub)}'})"><span class="gr-nd" aria-hidden="true">${st.u && st.u.icon ? st.u.icon : '📂'}</span><span class="gr-hx"><b>${escH(st.sub)}</b>${st.u && st.u.desc ? `<em>${escH(st.u.desc)}</em>` : ''}</span><span class="gr-hm"><span>문서 ${n}개</span><span>약 ${mins}분 읽기</span>${r ? `<span class="gr-rd">읽음 ${r}/${n}</span>` : ''}</span><span class="gr-go" aria-hidden="true">›</span></button><div class="gr-bar" aria-hidden="true"><i style="width:${Math.round(r / n * 100)}%"></i></div><ol class="gr-il">${items}</ol></div></li>`;
      }).join('');
      container.insertAdjacentHTML('beforeend', `<div class="gr-rm"><div class="gr-top"><span>읽음 ${done}/${total}편</span></div><ol class="gr-sl">${html}</ol></div>`);
    }

    // 심화 이론 > 현장 직무: 생산·설비 현장에서 하루를 보내는 순서로 묶은 로드맵. 글이 아직 없는 칸은 "준비 중"으로 자리만 보여 주고,
    // 같은 제목의 글이 올라오면 그 칸이 자동으로 열린다 (제목이 곧 열쇠이므로 글 제목을 바꾸면 여기도 같이 바꿀 것)
    // 깊이 막대 + 무료·이용권 칩 (현장 직무 · 장비 사용 가이드 · 장비 체험 목록 공통). 1=무료 / 2=중간 / 3=깊은 글
    const tkBars = (k) => `<span class="tk-dp k${k}" aria-hidden="true"><i></i><i></i><i></i></span>`;
    const tkLevel = (price) => (price > 0 ? 2 : 1);   // 칩 색: 무료 / 유료. 글의 깊이(막대)는 등급의 lv 로 따로 넘긴다
    const tkChip = (price) => `<span class="tk-pr k${tkLevel(price)}">${price ? '이용권' : '무료'}</span>`;
    const tkMeta = (price, bars = true, lv = tkLevel(price)) => `<span class="tk-meta">${bars ? tkBars(lv) : ''}${tkChip(price)}</span>`;
    const tkKey = (bars = true) => bars ? `<p class="tk-key">${tkBars(1)}${tkBars(2)}${tkBars(3)}<span>막대가 길수록 깊은 내용이에요 · 칩은 무료인지 이용권이 필요한지 알려 줘요</span></p>` : `<p class="tk-key"><span>칩은 무료인지 이용권이 필요한지 알려 줘요</span></p>`;
    const FLD_SUB = '현장 직무';
    const FLD_TIER = { l: { n: '가볍게 읽기', c: 'BASIC', d: '개념과 규칙을 한 번에 익히는 짧은 글', p: 0, m: 5 }, m: { n: '실무 이해', c: 'CORE', d: '원리를 그림으로 이해하는 중간 분량의 글', p: 1, m: 12 }, d: { n: '집중 연습', c: 'DEEP', d: '장비 글 수준의 깊이에, 직접 해 보는 체험까지', p: 1, m: 20, lv: 3 } };
    const FLD_MAP = [
      { t: '현장 들어서기', d: '출근 첫날부터 몸에 익혀야 하는 기본 규칙', items: [
        ['l', '반도체 현장 직무 한눈에 보기', '오퍼레이터 · 설비 · 공정 직무가 각각 하는 일'],
        ['l', '클린룸 규칙과 파티클', '가운 · 에어샤워 · 출입 규칙이 왜 필요한지'],
        ['l', '정전기(ESD) 취급', '정전기가 칩을 망가뜨리는 길과 막는 방법']] },
      { t: '안전 지키기', d: '사고를 막는 순서와 비상 때의 행동', items: [
        ['l', '화학물질과 특수가스 안전', '취급 표지 · 보호구 · 누출 시 기본 대응'],
        ['l', '인터락과 비상 대응', '인터락이 하는 일과 알람 · 대피 순서']] },
      { t: '생산 흐름 읽기', d: '웨이퍼가 현장에서 움직이는 방식과 쓰는 말', items: [
        ['l', '생산 용어 (Lot · WIP · Recipe · Cycle time)', '현장 대화에 나오는 말을 한 번에 정리'],
        ['l', 'MES와 설비 상태', 'Run · Idle · Down 상태와 작업 지시의 흐름'],
        ['l', 'FOUP와 웨이퍼 반송', '웨이퍼가 장비 앞까지 오는 길과 다루는 방법'],
        ['l', '교대와 인수인계', '일지에 꼭 남겨야 할 내용'],
        ['l', '작업 표준서(SOP)와 변경 관리', '절차를 지키는 방법과 바꿀 때의 규칙']] },
      { t: '설비 다루기', d: '장비가 돌아가는 바탕 원리와 정비의 기본', items: [
        ['m', '서브팹과 유틸리티 기초', '장비 아래에서 가스 · 전력 · 냉각수를 대는 곳'],
        ['m', '진공과 펌프 기초', '저진공에서 고진공까지 펌프가 맡는 구간'],
        ['m', '가스 · 유량(MFC) · RF 파워 기초', '공정 조건을 만드는 세 가지 손잡이'],
        ['m', '예방정비(PM)와 누설 점검', 'PM이 하는 일과 누설을 찾는 순서'],
        ['m', '정비 후 복귀: 시운전과 시즈닝', '정비를 마친 장비를 생산으로 돌려보내는 순서']] },
      { t: '이상 대응하기', d: '알람이 울린 순간의 확인 순서와 알리는 방법', items: [
        ['m', '설비 에러 코드와 로그 읽기', '알람 뒤에 남은 기록에서 원인의 실마리를 찾는 법'],
        ['d', '알람 대응 시나리오', '알람이 뜬 상황에서 확인 순서를 고르는 연습']] }];
    const FLD_PARTS = [{ t: '현장 기본기', from: 0, to: 3 }, { t: '설비와 대응', from: 3, to: 5 }];
    // 심화 이론 > 설계 직무: 현장 직무와 같은 구조·같은 디자인에 보라색 테마(.fd-v)만 입혔다. 칩이 스펙에서 웨이퍼로 가는 순서대로 묶는다
    const DSN_SUB = '설계 직무';
    const DSN_MAP = [
      { t: '설계 들어서기', d: '칩이 아이디어에서 웨이퍼가 되기까지의 큰 그림', items: [
        ['l', '반도체 설계 직무 한눈에 보기', '아키텍처 · RTL · 검증 · 물리설계 · DFT가 각각 하는 일'],
        ['l', '칩 설계 흐름', '스펙에서 테이프아웃까지 단계와 산출물'],
        ['l', '설계 용어 (RTL · Netlist · GDS · PPA)', '설계 대화에 나오는 말을 한 번에 정리']] },
      { t: '디지털 바탕', d: '회로가 클록에 맞춰 움직이는 방식', items: [
        ['l', '논리회로 복습', '조합회로 · 순차회로 · 플립플롭'],
        ['m', '클록과 타이밍 기초', 'setup · hold와 클록 도메인']] },
      { t: 'RTL 만들기', d: '동작을 코드로 적고 게이트로 바꾸는 과정', items: [
        ['m', 'RTL 설계 기초', '모듈 · FSM · 파이프라인'],
        ['m', '합성과 제약(SDC)', 'RTL이 게이트가 되는 길과 타이밍 제약']] },
      { t: '설계 검증', d: '만든 설계가 맞는지 확인하는 방법', items: [
        ['m', '설계 검증 기초', '테스트벤치 · 커버리지 · 어서션'],
        ['d', '버그 사냥 시나리오', '파형과 커버리지에서 원인을 찾는 연습']] },
      { t: '물리설계', d: '게이트를 실리콘 위의 자리에 놓고 잇는 과정', items: [
        ['m', '플로어플랜 · 배치 · CTS · 라우팅', '물리설계의 흐름과 단계별 목표'],
        ['d', '타이밍 클로저와 STA 읽기', 'slack을 보고 고칠 곳을 고르는 연습']] },
      { t: '전력과 신호', d: '전력 공급과 신호 품질을 지키는 방법', items: [
        ['m', '전력 설계 (IR drop · 전력 게이팅)', '전력이 새고 떨어지는 길과 줄이는 방법']] },
      { t: '공정과 만나는 곳', d: '설계가 제조 현실과 이어지는 접점', items: [
        ['m', '설계 규칙(DRC/LVS)과 DFM', '공정이 설계에 요구하는 규칙과 검사'],
        ['l', '설계가 수율에 미치는 영향', '면적 · 마진 · 반복 패턴이 수율을 바꾸는 방식']] },
      { t: '아날로그 회로', d: '연속 신호를 다루는 회로의 기본', items: [
        ['l', '아날로그 블록 지도 (PLL · ADC · LDO)', '칩 안의 아날로그 블록이 하는 일'],
        ['m', '증폭기와 바이어스 기초', '이득 · 대역폭 · 잡음의 맞바꿈'],
        ['d', '매칭과 레이아웃 기생 성분', '레이아웃이 회로 성능을 바꾸는 방식']] },
      { t: '메모리 설계', d: '셀 하나에서 어레이까지', items: [
        ['m', 'SRAM · DRAM 셀과 주변회로', '셀 구조와 읽기 · 쓰기를 돕는 회로']] },
      { t: '테스트 설계(DFT)', d: '출하 전에 불량을 걸러 내는 구조', items: [
        ['m', '스캔 체인과 ATPG', '칩 안에 테스트 길을 만드는 방법'],
        ['d', '고장 찾기 연습', '고장 모델을 넣고 잡히는 패턴을 고르는 연습']] },
      { t: '양산으로 넘기기', d: '테이프아웃 뒤에 일어나는 일', items: [
        ['m', '테이프아웃에서 포스트 실리콘 디버그까지', '칩이 돌아온 뒤 확인하고 고치는 순서']] }];
    const DSN_PARTS = [{ t: '설계 기본기', from: 0, to: 2 }, { t: '디지털 설계와 검증', from: 2, to: 4 }, { t: '물리설계와 공정 접점', from: 4, to: 7 }, { t: '아날로그와 메모리', from: 7, to: 9 }, { t: '테스트와 출하', from: 9, to: 11 }];
    // 심화 이론 > 분석·품질 직무: 이상을 알아채고(SPC·FDC) 수율에서 확인하고 원인을 밝혀(불량 분석) 재발을 막는(5-Why) 순서로 묶었다. 청록 테마(.fd-t)
    const QA_SUB = '분석·품질 직무';
    const QA_MAP = [
      { t: '분석·품질 들어서기', d: '분석·품질 직무가 하는 일과 쓰는 말', items: [
        ['l', '반도체 분석·품질 직무 한눈에 보기', '수율 · 품질 · 불량 분석 · 신뢰성이 각각 하는 일'],
        ['l', '품질 용어와 지표 (Cpk · DPPM · Excursion)', '품질 대화에 나오는 말을 한 번에 정리']] },
      { t: '숫자 읽는 기초', d: '숫자를 믿고 읽기 위한 통계와 측정의 기본', items: [
        ['l', '품질 통계 기초 (평균 · 산포 · 정규분포)', '관리도와 Cpk 밑에 깔린 통계를 짧게 복습'],
        ['m', '측정을 믿는 법 (Gauge R&R)', '측정값의 흔들림이 공정 탓인지 측정 탓인지 가리는 방법']] },
      { t: '이상 알아채기', d: '평소와 다른 점을 숫자로 먼저 잡는 방법', items: [
        ['d', 'SPC 관리도 읽기', '관리 한계와 쏠림 판정, 직접 판단해 보는 연습'],
        ['m', 'FDC와 OCAP', '설비 데이터가 경고하는 방식과 대응 절차']] },
      { t: '이상 다루기', d: '이상이 보인 뒤 로트를 어떻게 잡고 처리하는지', items: [
        ['m', 'Excursion 대응: Hold · 영향 범위 · 처분', '이상 로트를 잡고, 퍼진 범위를 찾고, 처리 방법을 정하는 순서']] },
      { t: '수율 읽기', d: '어디서 얼마나 잃었는지 숫자와 맵으로 보는 방법', items: [
        ['d', '수율과 결함 밀도', '수율 모델과 결함이 수율을 깎는 방식'],
        ['d', '공통점 분석: 어느 장비가 범인인가', '불량 로트의 이력에서 겹치는 장비를 찾는 방법']] },
      { t: '원인 찾기', d: '불량 칩을 들여다보고 원인을 밝혀 기록하는 방법', items: [
        ['d', '불량 분석: 맵에서 단면까지', '맵에서 SEM · FIB · EDS로 좁혀 들어가는 순서'],
        ['m', '5-Why와 불량 보고서', '원인을 파고드는 질문법과 보고서 구성'],
        ['m', '고객 불량 대응: RMA와 8D 보고서', '고객이 돌려보낸 불량품을 분석하고 답하는 순서']] },
      { t: '오래 써도 괜찮은지', d: '시간이 지나면서 생기는 열화를 미리 확인하는 방법', items: [
        ['m', '신뢰성 시험과 열화 (BTI · HCI · TDDB)', '가속 시험으로 수명을 미리 확인하는 방법']] }];
    const QA_PARTS = [{ t: '품질 기본기', from: 0, to: 2 }, { t: '이상 알아채고 다루기', from: 2, to: 4 }, { t: '수율과 원인 분석', from: 4, to: 6 }, { t: '신뢰성', from: 6, to: 7 }];
    // 직무 폴더마다 다른 것만 모아 둔다 (지도 · 부 구분 · 테마 · 문구). 그리는 코드는 모두 같다
    const JOB_CFG = {
      [FLD_SUB]: { map: FLD_MAP, parts: FLD_PARTS, cls: 'fd-o', tick: 'ON SITE · FIELD GUIDE', flow: '현장의 하루 흐름 순서대로 읽어 보세요', intro: '생산 · 설비 현장에서 바로 쓰는 지식을 출근부터 퇴근까지의 하루 흐름 순서로 묶었어요. 위에서부터 차례대로 읽으면 현장 면접과 입사 첫 달에 필요한 말과 판단 기준이 잡혀요.', folder: '안전 · 생산 용어 · 설비 · 알람 대응까지, 현장의 하루 흐름 순서로 담았어요.' },
      [QA_SUB]: { map: QA_MAP, parts: QA_PARTS, cls: 'fd-t', tick: 'QUALITY · ANALYSIS GUIDE', flow: '이상을 알아채고 원인을 밝히는 순서대로 읽어 보세요', intro: '수율 · 품질 · 불량 분석에서 쓰는 지식을 이상 신호에서 재발 방지까지의 흐름 순서로 묶었어요. 위에서부터 차례대로 읽으면 분석·품질 직무 면접과 입사 첫 달에 필요한 말과 판단 기준이 잡혀요.', folder: '이상 신호 · 수율 · 불량 분석 · 재발 방지까지, 원인을 찾는 순서대로 담았어요.' },
      [DSN_SUB]: { map: DSN_MAP, parts: DSN_PARTS, cls: 'fd-v', tick: 'DESIGN · CHIP GUIDE', flow: '칩이 만들어지는 설계 흐름 순서대로 읽어 보세요', intro: '칩 설계에서 쓰는 지식을 스펙에서 테이프아웃까지의 흐름 순서로 묶었어요. 위에서부터 차례대로 읽으면 설계 직무 면접과 입사 첫 달에 필요한 말과 판단 기준이 잡혀요.', folder: '설계 흐름 · 디지털 · 검증 · 물리설계 · 아날로그 · 테스트까지, 설계 순서대로 담았어요.' }
    };
    const jobTotal = (sub) => JOB_CFG[sub].map.reduce((a, g) => a + g.items.length, 0);
    const fldTotal = () => jobTotal(FLD_SUB);
    // 글 제목으로 그 글의 로드맵 등급 칸(l/m/d)을 찾는다. 직무 폴더 글이 아니면 ''
    const jobKey = (t) => { const c = t && JOB_CFG[t.subject]; return c ? ((c.map.flatMap(g => g.items).find(it => it[1] === t.title) || [])[0] || '') : ''; };
    // 장비 사용 가이드(renderAdvRoadmap)와 같은 도면 디자인에 직무별 테마색(.fd-o 주황 · .fd-v 보라)만 입혔다
    function renderJobRoadmap(sub, list, container) {
      const cfg = JOB_CFG[sub], byT = new Map(list.map(t => [t.title, t])), pad = (n) => String(n).padStart(2, '0');
      const hero = `<div class="adv-hero ${cfg.cls}"><h3>${sub}</h3><p>${cfg.intro}</p></div>`;
      let no = 0;
      const parts = cfg.parts.map((pt, pi) => {
        const stages = cfg.map.slice(pt.from, pt.to), nArt = stages.reduce((a, g) => a + g.items.length, 0);
        const steps = stages.map((g) => {
          no++;
          const rows = g.items.map(([k, title, desc]) => {
            const t = byT.get(title), T = FLD_TIER[k], meta = tkMeta(T.p, true, T.lv);
            if (!t) return `<div class="adv-it soon" aria-disabled="true"><span class="adv-mo" aria-hidden="true">${T.c}</span><span class="adv-tx"><b>${escH(title)}</b><em>${escH(desc)}</em></span>${meta}<span class="fd-sn">준비 중</span></div>`;
            return `<button type="button" class="adv-it" onclick="navTo('view-learning',{level:'detail',theoryId:'${t.id}'})"><span class="adv-mo" aria-hidden="true">${T.c}</span><span class="adv-tx"><b>${escH(title)}${t.premium ? pmLk(t.id) : ''}</b><em>${escH(desc)}</em></span><span class="fd-rt">약 ${genMins(t)}분 읽기</span>${meta}<span class="adv-go" aria-hidden="true">→</span></button>`;
          }).join('');
          return `<li class="adv-st"><div class="adv-sc"><div class="adv-sc-h"><span class="adv-nd">${pad(no)}</span><div><b>${g.t}</b><em>${g.d}</em></div></div><div class="adv-sc-l">${rows}</div></div></li>`;
        }).join('');
        return `<section class="adv-pt"><div class="adv-pt-h"><span class="adv-pt-n">${pad(pi + 1)}</span><div><b>${pt.t}</b><em>단계 ${stages.length}개 · 글 ${nArt}편</em></div></div><ol class="adv-pt-l">${steps}</ol></section>`;
      }).join('');
      container.insertAdjacentHTML('beforeend', `${hero}<div class="adv-rm ${cfg.cls}">${parts}</div>`);
    }

    function renderTitlesDOM(category, subject) {
      renderBreadcrumb(); const container = document.getElementById('learningContainer'); container.className = "flex flex-col space-y-3"; container.innerHTML = '';
      const list = allTheories.filter(t => t.category === category && t.subject === subject);
      if (category === ADV_CAT && JOB_CFG[subject]) { renderJobRoadmap(subject, list, container); container.insertAdjacentHTML('beforeend', folderBar(category, subject)); return; }   // 현장 직무: 하루 흐름 로드맵
      if (category === ADV_CAT) container.insertAdjacentHTML('beforeend', advHero(subject, '읽은 뒤 장비 체험에서 같은 조건으로 바로 따라 해 볼 수 있어요.'));
      if (list.length === 0) container.innerHTML = `<div class="bg-white dark:bg-[#0f1729] border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-slate-400 rounded-xl text-sm">아직 등록된 이론이 없습니다.<br>곧 업데이트될 예정이에요.</div>`;
      if (category === ADV_CAT && list.some(t => t.lab)) renderAdvRoadmap(list, container);   // 장비 사용 가이드는 장비 체험처럼 공정 순서 로드맵으로 보여준다
      else {   // 분류 로드맵과 같은 읽는 순서로 번호를 매긴다
        if (!courseData && !courseFailed) loadCourse().then(j => { if (j && currentViewId === 'view-learning' && learnState.level === 'subject' && learnState.category === category && learnState.subject === subject) renderTitlesDOM(category, subject); });
        const items = genOrdered(category, subject).items;
        if (items.length) {   // 한 장의 목차
          const sheet = document.createElement('div'); sheet.className = 'tc-sheet';
          sheet.setAttribute('style', grHue((CATEGORY_TREE[category] || []).indexOf(subject)));
          const u = genOrdered(category, subject).u;
          sheet.innerHTML = `<div class="tc-h"><span class="gr-nd" aria-hidden="true">${u && u.icon ? u.icon : '📂'}</span><b>${escH(subject)}</b>${u && u.desc ? `<em>${escH(u.desc)}</em>` : ''}<span>문서 ${items.length}개</span></div>`;
          const box = document.createElement('div'); box.className = 'tc-l'; sheet.appendChild(box);
          items.forEach((t, i) => renderTitleCard(t, box, i + 1)); container.appendChild(sheet);
        }
      }
      container.insertAdjacentHTML('beforeend', folderBar(category, subject));
    }

    // 장비 체험 목록(#view-equip)과 같은 공정 순서·문구를 쓴다. 가이드가 아직 없는 장비는 "준비 중"으로 자리만 보여 준다
    const ADV_MAP = [
      { n: 1, c: 'cm-c1', t: '트랜지스터 만들기', steps: [
        { t: '세정', d: '웨이퍼 표면의 먼지·유기물·금속을 씻어 내요', labs: [['wet', 'WET', '습식 세정 장비']] },
        { t: '산화', d: '실리콘 위에 산화막을 키워요', labs: [['furn', 'FURN', '확산로 장비']] },
        { t: '포토', d: '빛으로 회로 패턴을 웨이퍼에 찍어요', labs: [['photo', 'LITH', '노광 장비']] },
        { t: '식각', d: '패턴대로 깎아 내요', labs: [['etch', 'RIE', 'RIE 식각 장비']] },
        { t: '이온 주입', d: '불순물을 넣어 전기가 통하는 영역을 만들어요', labs: [['ion', 'ION', '이온 주입 장비']] }] },
      { n: 2, c: 'cm-c2', t: '막 쌓고 배선 잇기', steps: [
        { t: '박막 증착', d: '절연막·반도체막을 얇게 쌓아요', labs: [['lpcvd', 'LPCVD', 'LPCVD 장비'], ['pecvd', 'PECVD', 'PECVD 장비'], ['ald', 'ALD', 'ALD 장비']] },
        { t: '금속 배선', d: '금속막을 입혀 회로를 이어요', labs: [['pvd', 'PVD', 'PVD 장비'], ['ecp', 'ECP', 'ECP 장비']] },
        { t: '평탄화', d: '울퉁불퉁한 표면을 평평하게 갈아요', labs: [['cmp', 'CMP', 'CMP 장비']] }] },
      { n: 3, c: 'cm-c3', t: '검사', steps: [
        { t: '계측', d: '만든 패턴이 설계대로인지 재요', labs: [['met', 'SEM', 'CD-SEM 계측 장비']] },
        { t: '결함 검사', d: '입자와 패턴 이상을 찾아 정체를 확인해요', labs: [['insp', 'INSP', '결함 검사 장비']] },
        { t: '웨이퍼 테스트', d: '칩마다 전기를 넣어 합격과 불량을 가려요', labs: [['probe', 'EDS', '프로버·테스터']] }] },
      { n: 4, c: 'cm-c4', t: '패키징', steps: [
        { t: '칩 접합', d: '얇은 칩을 열과 압력으로 이어 쌓아요', labs: [['tcb', 'TCB', 'TC 본더']] }] }];
    function renderAdvRoadmap(list, container) {
      const byLab = {}; list.forEach((t) => { if (t.lab) byLab[t.lab] = t; });
      const pad = (n) => String(n).padStart(2, '0');
      let no = 0;
      const parts = ADV_MAP.map((p) => {
        const nSt = p.steps.length, nGuide = p.steps.reduce((a, st) => a + st.labs.filter((l) => byLab[l[0]]).length, 0);
        const steps = p.steps.map((st) => {
          no++;
          const ready = st.labs.some((l) => byLab[l[0]]);
          const items = st.labs.map(([k, mo, nm]) => {
            const g = byLab[k];
            if (!g) return `<div class="adv-it soon" aria-disabled="true"><span class="adv-mo" aria-hidden="true">${mo}</span><span class="adv-tx"><b>${nm}</b><em>가이드 준비 중</em></span></div>`;
            const mins = g.mins || Math.max(1, Math.round(readLen(g.content) / MIN_CH));
            return `<button type="button" class="adv-it" onclick="navTo('view-learning',{level:'detail',theoryId:'${g.id}'})"><span class="adv-mo" aria-hidden="true">${mo}</span><span class="adv-tx"><b>${escH(g.title)}${g.premium ? pmLk(g.id) : ''}</b><em>약 ${mins}분 읽기</em></span>${g.premium ? tkMeta(1, true, 3) : ''}<span class="adv-go" aria-hidden="true">→</span></button>`;
          }).join('');
          return `<li class="adv-st${ready ? '' : ' soon'}"><div class="adv-sc"><div class="adv-sc-h"><span class="adv-nd">${pad(no)}</span><div><b>${st.t}</b><em>${st.d}</em></div></div><div class="adv-sc-l">${items}</div></div></li>`;
        }).join('');
        return `<section class="adv-pt"><div class="adv-pt-h"><span class="adv-pt-n">${pad(p.n)}</span><div><b>${p.t}</b><em>공정 ${nSt}단계 · 가이드 ${nGuide}편</em></div></div><ol class="adv-pt-l">${steps}</ol></section>`;
      }).join('');
      const mapped = new Set(ADV_MAP.flatMap((p) => p.steps.flatMap((st) => st.labs.map((l) => l[0]))));
      container.insertAdjacentHTML('beforeend', `<div class="adv-rm">${parts}</div>`);
      list.filter((t) => !t.lab || !mapped.has(t.lab)).forEach((t) => renderTitleCard(t, container));   // 공정 순서에 없는 글은 아래에 카드로
    }

    const advHero = (title, sub) => `<div class="adv-hero"><h3>${escH(title)}</h3><p>${escH(sub)}</p></div>`;
    // 글 목록에 보여 줄 한 문장: "제목은 …이다"처럼 뜻을 알려 주는 문장을 먼저 찾고, 없으면 첫 문장. 제목·그림·상자·표는 건너뛴다
    function theoryLead(t) {
      if (t._lead != null && t._leadOf === t.content) return t._lead;
      const gs = [...String(t.content || '').matchAll(/^### \[([^\]]*)\].*\n+\{\{gist:([^}\n]+)\}\}/gm)], g0 = gs.find(m => /^(정의|개념|Definition|Concept)$/.test(m[1].trim())) || gs[0];   // 핵심 문장이 있는 글은 뜻을 적은 절의 첫 문장을 쓴다
      if (g0) { t._leadOf = t.content; return (t._lead = (g0[2].match(/.+?[.!?](?=\s|$)/) || [g0[2]])[0].trim()); }
      const clean = (p) => p.replace(/\{\{term:([^|}]*)\|[^}]*\}\}/g, '$1').replace(/\{\{[^}]*\}\}/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<\/?[a-z][^>]*>/gi, '').replace(/\$([^$]*)\$/g, (_, m) => m.replace(/\\(text|mathrm)\{([^}]*)\}/g, '$2').replace(/[\\{}]/g, '')).replace(/[*`]/g, '').replace(/\s+/g, ' ').trim();
      const ss = String(t.content || '').split('\n').map(x => x.trim()).filter(x => x && !/^(#|\{\{|>|\||<|-|\*\s|\d+\.|\$\$|:::)/.test(x)).flatMap(x => clean(x).match(/.+?[.!?](?=\s|$)|.+$/g) || []).map(x => x.trim());
      const bare = (x) => x.toLowerCase().replace(/^(the|an?|how) /, '');
      const key = bare(String(window.T ? T(t.title) : t.title)).split(/[ (·/]|[와과] /)[0];
      const says = (x) => x.length < 170 && !/이러한|이런 |\b(these|this|therefore)\b/i.test(x) && /((이|한|린|낸|킨)다\.$)| (is|are|refers to|means) /.test(x);
      const def = [ss[0] || ''].filter(x => says(x) && x.toLowerCase().includes(key)).concat(ss.slice(0, 14).filter(x => says(x) && bare(x).startsWith(key)))[0];
      t._leadOf = t.content; return (t._lead = def || ss[0] || '');
    }
    function renderTitleCard(t, container, no) {
      const btn = document.createElement('button');
      if (t.category === ADV_CAT) {
        btn.className = 'adv-title-card'; btn.onclick = () => navTo('view-learning', { level: 'detail', theoryId: t.id });
        btn.innerHTML = `<span class="adv-folder-ic" aria-hidden="true">${t.lab ? '🔧' : '📘'}</span><div class="min-w-0 flex-1"><span class="adv-tick"><i></i>${escH(t.equip || 'GUIDE')}${t.premium ? pmLk(t.id) : ''}</span><h3>${escH(t.title)}</h3><p><span>약 ${t.mins || Math.max(1, Math.round(readLen(t.content) / MIN_CH))}분 읽기</span>${t.lab && LABS[t.lab] ? ' · <span>연계 체험:</span> <span>' + escH(LABS[t.lab].title) + '</span>' : ''}</p></div><span class="adv-folder-n">읽기 →</span>`;
        container.appendChild(btn); return;
      }
      const rd = !!((pathState && pathState.read) || {})[t.id], lead = theoryLead(t);
      btn.type = 'button'; btn.className = 'tc' + (rd ? ' done' : ''); btn.onclick = () => navTo('view-learning', { level: 'detail', theoryId: t.id });
      btn.innerHTML = `<span class="gr-ix" aria-hidden="true">${rd ? '✓' : no || ico('book')}</span><span class="tc-b"><b>${escH(t.title)}</b>${lead ? `<em data-noi18n>${escH(lead)}</em>` : ''}${no ? '' : `<small>${escH(t.subject || '')}</small>`}</span><em class="gr-mn">${genMins(t)}분</em>`;
      container.appendChild(btn);
    }

        // 수식($...$, $$...$$)을 marked가 건드리지 못하게 잠시 빼 두었다가 되돌림
    function stashMath(md) {
      const stash = [];
      const hold = (m) => { stash.push(m); return `@@MATH${stash.length - 1}@@`; };
      const text = String(md || '').replace(/\$\$[\s\S]+?\$\$/g, hold).replace(/\$[^$\n]+?\$/g, hold);
      const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return { text, stash, restore: (html) => html.replace(/@@MATH(\d+)@@/g, (_, i) => esc(stash[Number(i)])) };
    }
    
    // 섹션 뱃지에 가벼운 이모지를 붙여 읽는 재미를 더함
    function badgeEmoji(t) {
      const m = [[/정의|개념|정체/, '📘'], [/배경|필요|왜/, '🌱'], [/원리|동작|작동/, '⚙️'], [/메커니즘|세부|상세|구조/, '🔬'], [/분류|종류|유형/, '🗂️'], [/변수|영향|요인/, '🎚️'], [/장단점|한계/, '⚖️'], [/실무|이슈|응용|활용/, '🛠️'], [/암기|체크|정리|요약/, '🧠'],
        [/defin|concept/i, '📘'], [/background|why|need/i, '🌱'], [/how it works|principle|operat/i, '⚙️'], [/mechanism|structure|detail/i, '🔬'], [/type|class|kind/i, '🗂️'], [/variable|effect|factor/i, '🎚️'], [/pros|cons|limit|trade/i, '⚖️'], [/practice|issue|field|appli/i, '🛠️'], [/remember|check|summary|recap/i, '🧠']];
      const f = m.find(([re]) => re.test(t)); return f ? f[1] : '📌'.replace('📌', '✏️');
    }
    // ===== 이론 속 인터랙티브 그림 =====
    // 이론 글에 한 줄로 {{diagram:그림id|캡션}} 을 쓰면 아래 부품이 그 자리에 들어간다. (모르는 id 는 조용히 사라진다)
    // 그림은 사람이 만든 SVG 라서 AI 가 쓰는 글과 달리 틀릴 일이 없다. 새 그림은 DIAGRAMS 에 항목을 추가하고, scripts/generate_all.py 의 DIAGRAMS 목록에도 같은 id 를 적는다.
    const DG_RE = /^[ \t]*\{\{\s*diagram:([a-z0-9-]+)(?:\|([^}\n]*))?\}\}[ \t]*$/gm;
    const PR_RE = /^[ \t]*\{\{\s*practice:([a-z0-9-]+)(?:\|([^}\n]*))?\}\}[ \t]*$/gm;   // 집중 연습 글의 체험 칸
    const TRY_RE = /^[ \t]*\{\{\s*try:(lab|jx):([a-z0-9-]+)\|([^|}\n]+)(?:\|([^}\n]*))?\}\}[ \t]*$/gm;   // 이론 글 속 '직접 해 보기' 버튼 (장비 체험 또는 직무 체험으로 바로가기)
    // 용어 풀이·접는 설명: 비전문가가 모를 말이나 본문에 넣기엔 애매한 곁가지 설명을 눌러서 보게 한다.
    //   문장 속 어디서나  {{term:용어|풀이}}   /   한 줄로  {{toggle:제목|내용}}
    const LIVE_RE = /^[ \t]*\{\{\s*live:([a-z0-9-]+)\}\}[ \t]*$/gm;   // 움직이는 그림(live.js)  {{live:pn-bias}}
    const GIST_RE = /^[ \t]*\{\{\s*gist:([^}\n]+)\}\}[ \t]*$/gm;   // 절의 핵심 문장. 소제목 바로 아래 한 줄로 쓴다  {{gist:핵심 문장}}  → '핵심만' 보기에서는 이 문장과 그림만 보이고 설명은 눌러서 펼친다
    const VAL_RE = /\{\{\s*val:([^|}\n]+)\|([^}\n]+)\}\}/g;   // 글 속 수치·조건: 문장에는 말로만 쓰고 정확한 값은 눌러서 본다  {{val:보이는 말|정확한 값}}
    const TERM_RE = /\{\{\s*term:([^|}\n]+)\|([^}\n]+)\}\}/g, TOGGLE_RE = /^[ \t]*\{\{\s*toggle:([^|}\n]+)\|([^}\n]+)\}\}[ \t]*$/gm;
    // 글 끝 확인 문제. 한 줄에 하나씩 이어서 적는다.  {{quiz:ox|문장|O|해설}}  {{quiz:pick|질문|정답;오답;오답|해설}}  {{quiz:order|질문|첫째;둘째;셋째|해설}}
    const QUIZ_RE = /(?:^[ \t]*\{\{\s*quiz:(?:ox|pick|order)\|[^\n]*\}\}[ \t]*(?:\n|$))+/gm;
    const readLen = (s) => String(s || '').replace(QUIZ_RE, '').length;   // 읽는 시간에는 문제를 세지 않는다
    // 보기 순서는 글마다 늘 같게 섞는다. 원래 순서(정답 먼저 / 차례대로)로는 나오지 않게 한다
    function qzMix(seed, n) {
      let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
      const a = [...Array(n).keys()];
      for (let i = n - 1; i > 0; i--) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
      if (a.every((v, i) => v === i)) a.push(a.shift());
      return a;
    }
    function qzHTML(block) {
      const en = window.LANG === 'en', md = (v) => safeHtml(marked.parseInline(v.trim()));
      const items = [...block.matchAll(/\{\{\s*quiz:(ox|pick|order)\|([^|\n]+)\|([^|\n]+)\|([^\n]+?)\}\}[ \t]*(?=\n|$)/g)];
      const qs = items.map(([, type, q, ans, ex], i) => {
        let opts;
        if (type === 'ox') opts = ['O', 'X'].map((v) => `<button type="button" class="qz-o qz-ox" data-ok="${v === ans.trim() ? 1 : 0}">${v}</button>`).join('');
        else {
          const list = ans.split(';'), mix = qzMix(q, list.length);
          opts = mix.map((k) => `<button type="button" class="qz-o" data-ok="${type === 'pick' ? (k ? 0 : 1) : k}">${type === 'order' ? '<i class="qz-n" aria-hidden="true"></i>' : ''}<span>${md(list[k])}</span></button>`).join('');
        }
        const kind = type === 'ox' ? 'O·X' : type === 'pick' ? (en ? 'Choose' : '고르기') : (en ? 'Tap in order' : '순서대로 누르기');
        return `<div class="qz-item" data-type="${type}"><p class="qz-q"><span class="qz-no">${i + 1}</span>${md(q)}<em>${kind}</em></p><div class="qz-opts">${opts}</div><p class="qz-ex" role="status" hidden><b></b> ${md(ex)}</p></div>`;
      }).join('');
      return `\n\n<figure class="th-qz"><figcaption class="qz-head"><b>${en ? 'Quick check' : '확인 문제'}</b><span class="qz-score" aria-live="polite"></span><button type="button" class="qz-again" hidden>${en ? 'Try again' : '다시 풀기'}</button></figcaption>${qs}</figure>\n\n`;
    }
    function qzTap(b) {
      const fig = b.closest('.th-qz'), en = window.LANG === 'en';
      if (b.classList.contains('qz-again')) {
        fig.querySelectorAll('.qz-item').forEach((it) => { delete it.dataset.done; delete it.dataset.miss; delete it.dataset.step; it.querySelector('.qz-ex').hidden = true; it.querySelectorAll('.qz-o').forEach((o) => { o.className = o.className.replace(/ qz-(yes|no)\b/g, ''); o.disabled = false; const n = o.querySelector('.qz-n'); if (n) n.textContent = ''; }); });
        b.hidden = true; fig.querySelector('.qz-score').textContent = ''; return;
      }
      const it = b.closest('.qz-item'); if (!it || it.dataset.done) return;
      const order = it.dataset.type === 'order', opts = [...it.querySelectorAll('.qz-o')];
      if (order) {
        const step = +it.dataset.step || 0;
        if (+b.dataset.ok !== step) { it.dataset.miss = '1'; b.classList.remove('qz-no'); void b.offsetWidth; b.classList.add('qz-no'); return; }
        b.classList.remove('qz-no'); b.classList.add('qz-yes'); b.disabled = true; b.querySelector('.qz-n').textContent = step + 1; it.dataset.step = step + 1;
        if (step + 1 < opts.length) return;
      } else {
        if (b.dataset.ok !== '1') { it.dataset.miss = '1'; b.classList.add('qz-no'); }
        opts.forEach((o) => { if (o.dataset.ok === '1') o.classList.add('qz-yes'); o.disabled = true; });
      }
      it.dataset.done = '1';
      const ex = it.querySelector('.qz-ex'); ex.hidden = false; ex.classList.toggle('qz-bad', !!it.dataset.miss);
      ex.querySelector('b').textContent = it.dataset.miss ? (order ? (en ? 'Order completed.' : '순서 완성.') : (en ? 'Not quite.' : '오답.')) : (en ? 'Correct.' : '정답.');
      const all = [...fig.querySelectorAll('.qz-item')];
      if (all.every((x) => x.dataset.done)) {
        const n = all.filter((x) => !x.dataset.miss).length;
        fig.querySelector('.qz-score').textContent = en ? `${n} of ${all.length} right` : `${all.length}문제 중 ${n}개 정답`;
        fig.querySelector('.qz-again').hidden = false;
      }
    }
    document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.th-qz button'); if (b) { e.preventDefault(); qzTap(b); } });
    function thTip(btn) {
      let tip = document.getElementById('thTip');
      if (tip && tip._for === btn) return hideThTip();
      hideThTip();
      tip = document.createElement('div'); tip.id = 'thTip'; tip.className = 'th-tip'; tip.setAttribute('role', 'tooltip'); tip._for = btn;
      const h = document.createElement('b'); h.textContent = btn.dataset.t || btn.textContent; const p = document.createElement('span'); p.textContent = btn.dataset.def || '';
      tip.append(h, p);
      const gi = btn.dataset.gl != null ? +btn.dataset.gl : btn.classList.contains('th-val') ? -1 : glFind(btn.textContent);
      if (btn.dataset.gl != null && glData) p.textContent = glData.terms[gi].d;
      if (gi >= 0) { const go = document.createElement('button'); go.type = 'button'; go.className = 'th-tip-go'; go.textContent = '단어장에서 보기 →'; go.onclick = (e) => { e.stopPropagation(); glFromTheory(gi); }; tip.append(go); }
      const fw = gi >= 0 && btn.closest('#learningContainer .theory-body') && fxList ? glNorm(glData.terms[gi].t) : '', fm = fw && fxList.find((f) => glNorm(f.name) === fw);
      if (fm) { const go = document.createElement('button'); go.type = 'button'; go.className = 'th-tip-go'; go.textContent = '수식 보기'; go.onclick = (e) => { e.stopPropagation(); fxOpenId(fm.id, btn); }; tip.append(go); }
      document.body.appendChild(tip); btn.setAttribute('aria-expanded', 'true');
      const r = btn.getBoundingClientRect(), w = tip.offsetWidth, hgt = tip.offsetHeight;
      let top = r.bottom + 8; if (top + hgt > innerHeight - 8 && r.top - hgt - 8 > 8) top = r.top - hgt - 8;
      tip.style.top = Math.max(8, top) + 'px'; tip.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
    }
    function hideThTip() { const t = document.getElementById('thTip'); if (t) { if (t._for) t._for.removeAttribute('aria-expanded'); t.remove(); } }
    document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.th-term'); if (b) { e.preventDefault(); thTip(b); } else if (!(e.target.closest && e.target.closest('#thTip'))) hideThTip(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideThTip(); });
    window.addEventListener('scroll', hideThTip, { passive: true, capture: true }); window.addEventListener('resize', hideThTip);
    // ===== 글 속 그림 불러오기 =====
    // 그림 코드는 글자로만 3 MB 가까이 되어 따로 둔다. figs.js(공통 도우미·기초 이론), figs-adv.js(장비·직무 글과 집중 연습)를 글을 열 때 받는다.
    // 두 파일은 이 파일의 escH·T·glFind 같은 도우미를 그대로 쓰므로 항상 site.js 다음에 불러와야 한다.
    const FIG_V = 5833330862;   // figs.js·figs-adv.js 를 고치면 올린다
    const figFile = {};
    const figGet = (f) => figFile[f] || (figFile[f] = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = ROOT + f + '?v=' + FIG_V; s.async = false; s.onload = ok; s.onerror = () => { delete figFile[f]; s.remove(); no(new Error(f)); }; document.head.appendChild(s);
    }));
    const figLoad = (adv) => Promise.all((window.LANG === 'en' ? ['i18n/en-figs.js'] : []).concat('figs.js', adv ? (window.LANG === 'en' ? ['i18n/en-figs-adv.js'] : []).concat('figs-adv.js') : []).map(figGet));
    function hydrateDiagrams(root, adv) {
      const figs = [...(root || document).querySelectorAll('figure.dg:not([data-ready])')]; if (!figs.length) return;
      figs.forEach((f) => { f.classList.add('dg-wait'); f.textContent = ''; });
      const later = () => figs.some((f) => f.dataset.pr || !DIAGRAMS[f.dataset.dg]);   // 기초 이론 글이 뒤 파일의 그림을 쓸 때
      figLoad(adv || figs.some((f) => f.dataset.pr)).then(() => (later() ? figLoad(true) : 0)).then(() => { figs.forEach((f) => f.classList.remove('dg-wait')); figDraw(root); })
        .catch(() => figs.forEach((f) => { f.innerHTML = '<button type="button" class="dg-retry">그림을 불러오지 못했어요. 다시 불러오기</button>'; f.firstChild.onclick = () => hydrateDiagrams(root, adv); }));
    }
    function figDraw(root) {
      (root || document).querySelectorAll('figure.dg[data-pr]').forEach((fig) => { try { prHydrate(fig); } catch (e) { fig.remove(); } });
      (root || document).querySelectorAll('figure.dg[data-dg]').forEach(fig => {
        const D = DIAGRAMS[fig.dataset.dg]; if (!D) { fig.remove(); return; }
        if (fig.dataset.ready) return; fig.dataset.ready = '1';
        if (D.wide) fig.classList.add('dg-wide');
        const cap = fig.dataset.cap || '';
        fig.innerHTML = `<div class="dg-head"><span class="dg-tag">${escH(typeof T === 'function' ? T('눌러 보는 그림') : '눌러 보는 그림')}</span><span class="dg-title">${escH(typeof T === 'function' ? T(D.title) : D.title)}</span></div>
          <div class="dg-tabs" role="group" aria-label="${escH(typeof T === 'function' ? T('상태 선택') : '상태 선택')}">${D.states.map(s => `<button type="button" class="dg-btn" data-dg-state="${s.id}">${escH(typeof T === 'function' ? T(s.label) : s.label)}</button>`).join('')}</div>
          <button type="button" class="dg-big" aria-pressed="false" onclick="dgBig(this)">크게 보기</button><div class="dg-svg"></div>${D.states.length > 1 ? `<div class="dg-dots" aria-hidden="true">${D.states.map(() => '<i></i>').join('')}</div><p class="dg-hint">← 밀어서 넘겨 보세요 →</p>` : ''}<p class="dg-desc" aria-live="polite"></p>${cap ? `<figcaption>${escH(cap)}</figcaption>` : ''}`;
        dgRender(fig, D.states[0].id, true);
      });
    }
    // 폰: 그림을 넓혀 옆으로 밀어 가며 본다 (작은 글자가 읽히게)
    function dgBig(b) { const v = b.nextElementSibling, on = v.classList.toggle('big'); b.setAttribute('aria-pressed', on); b.textContent = on ? '원래 크기' : '크게 보기'; if (on) v.scrollLeft = (v.scrollWidth - v.clientWidth) / 2; }
    // 화면에서 먼 그림은 가까워질 때 글자 길이를 맞춘다
    const dgFitIo = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { dgFitIo.unobserve(e.target); fitDiagramLabels(e.target); } }), { rootMargin: '900px 0px' }) : null;
    function dgRender(fig, sid, first) {
      const D = DIAGRAMS[fig.dataset.dg]; if (!D) return;
      const s = D.states.find(x => x.id === sid) || D.states[0];
      fig.querySelector('.dg-svg').innerHTML = D.svg(s);
      if (first && dgFitIo) dgFitIo.observe(fig.querySelector('.dg-svg')); else fitDiagramLabels(fig.querySelector('.dg-svg'));
      fig.querySelector('.dg-desc').textContent = typeof T === 'function' ? T(s.desc) : s.desc;
      const di = D.states.indexOf(s); fig.querySelectorAll('.dg-dots i').forEach((d, k) => d.classList.toggle('on', k === di));
      fig.querySelectorAll('[data-dg-state]').forEach(b => { const on = b.dataset.dgState === s.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    }
    function swAnim(el, d) { if (!el) return; el.classList.remove('sw-l', 'sw-r'); void el.offsetWidth; el.classList.add(d > 0 ? 'sw-l' : 'sw-r'); }
    function dgStep(fig, d) {
      const D = DIAGRAMS[fig.dataset.dg], on = fig.querySelector('.dg-btn.on'); if (!D || D.states.length < 2) return;
      const i = Math.max(0, D.states.findIndex(x => on && x.id === on.dataset.dgState));
      dgRender(fig, D.states[(i + d + D.states.length) % D.states.length].id); swAnim(fig.querySelector('.dg-svg'), d);
    }
    function fjSwipe(d) { const before = fjIdx; fjStep(d); if (fjIdx !== before) swAnim(fjEl('fjSvg'), d); }
    // 폰에서 그림·여정을 좌우로 밀어서 넘긴다 (세로 스크롤은 그대로)
    (function () {
      let sx = 0, sy = 0, tgt = null;
      document.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1 || (e.target.closest && e.target.closest('.dg-svg.big'))) { tgt = null; return; }
        tgt = (e.target.closest && e.target.closest('figure.dg .dg-svg, figure.dg .dg-desc, .fj-canvas')) || null; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      }, { passive: true });
      document.addEventListener('touchend', (e) => {
        if (!tgt) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy, el = tgt; tgt = null;
        if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        const d = dx < 0 ? 1 : -1;
        if (el.closest('.fj-canvas')) fjSwipe(d); else { const fig = el.closest('figure.dg'); if (fig) dgStep(fig, d); }
      }, { passive: true });
    })();
    document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-dg-state]'); if (!b) return; const fig = b.closest('figure.dg'); if (fig) dgRender(fig, b.dataset.dgState); });

    const ADV_CASE_RE = /^[ \t]*\{\{\s*case:([^|}\n]+)\|([^|}\n]+)\|([^|}\n]+)\|([^|}\n]+)\|([^}\n]+)\}\}[ \t]*$/gm;
    // 심화 글의 '실물 화면 창': 리포트 같은 현업 화면을 위에 붙여 두고, 본문을 내리면 설명 중인 줄을 강조한다. 화면 데이터는 본문의 {{screen}} 블록에 있다
    const SCR_RE = /^\{\{screen\}\}[ \t]*\n([\s\S]*?)\n\{\{\/screen\}\}[ \t]*$/gm;
    function scrParse(src) {
      const S = { title: '', cols: [], views: [], steps: [] }; let v = null, st = null;
      src.split('\n').forEach((raw) => {
        const l = raw.trim(); if (!l) return;
        if (l.startsWith('@title ')) S.title = l.slice(7);
        else if (l.startsWith('@cols ')) S.cols = l.slice(6).split('|');
        else if (l.startsWith('@view ')) { const [id, name, head] = l.slice(6).split('|'); v = { id, name, head: head || '', rows: [], sum: '', bad: false }; S.views.push(v); st = null; }
        else if (l.startsWith('@step ')) { const [view, rows] = l.slice(6).split('|'); st = { view, rows: rows || '', text: [] }; S.steps.push(st); }
        else if (st) st.text.push(l);
        else if (v && l[0] === '=') { const [t, k] = l.slice(1).split('|'); v.sum = t; v.bad = k === 'bad'; }
        else if (v) { const [id, ...cells] = l.split('|'); v.rows.push({ id, cells }); }
      });
      return S;
    }
    function scrHTML(S) {
      const cells = (a, tag) => a.map((c) => `<${tag}>${escH(c)}</${tag}>`).join('');
      const top = Math.max(0, ...S.views.flatMap((v) => v.rows.map((r) => parseFloat(r.cells[1]) || 0)));   // 둘째 칸이 숫자면 크기만큼 막대를 깐다
      const body = (r) => r.cells.map((c, i) => `<td${i === 1 && parseFloat(c) > 0 ? ` style="--w:${Math.round(parseFloat(c) / top * 100)}%"` : ''}>${escH(c)}</td>`).join('');
      return `<div class="scr not-prose"><div class="scr-win"><p class="scr-title">${escH(S.title)}</p><div class="scr-tabs">${S.views.map((v) => `<button type="button" data-v="${escH(v.id)}">${escH(v.name)}</button>`).join('')}</div><div class="scr-views">${S.views.map((v) => `<div class="scr-view" data-v="${escH(v.id)}">${v.head ? `<p class="scr-head">${escH(v.head)}</p>` : ''}<table><thead><tr>${cells(S.cols, 'th')}</tr></thead><tbody>${v.rows.map((r) => `<tr data-r="${escH(r.id)}">${body(r)}</tr>`).join('')}</tbody></table><p class="scr-sum${v.bad ? ' bad' : ''}">${escH(v.sum)}</p></div>`).join('')}</div></div>${S.steps.map((x) => `<div class="scr-step" data-v="${escH(x.view)}" data-rows="${escH(x.rows)}"><p>${safeHtml(marked.parseInline(x.text.join(' ')))}</p></div>`).join('')}</div>`;
    }
    function scrHydrate(card, list) {
      card.querySelectorAll('.scr-slot').forEach((slot) => {
        const S = list[+slot.dataset.i]; if (!S) return;
        slot.insertAdjacentHTML('beforebegin', scrHTML(S));
        const box = slot.previousElementSibling; slot.remove();
        const win = box.querySelector('.scr-win'), steps = [...box.querySelectorAll('.scr-step')], head = document.querySelector('header');
        const show = (id, rows) => {
          box.querySelectorAll('.scr-tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === id));
          box.querySelectorAll('.scr-view').forEach((v) => v.classList.toggle('on', v.dataset.v === id));
          box.querySelectorAll('.scr-view.on tr[data-r]').forEach((tr) => tr.classList.toggle('on', rows.includes(tr.dataset.r)));
        };
        const pick = (x) => { steps.forEach((y) => y.classList.toggle('on', y === x)); show(x.dataset.v, x.dataset.rows.split(',')); };
        box.querySelectorAll('.scr-tabs button').forEach((b) => { b.onclick = () => { steps.forEach((y) => y.classList.remove('on')); show(b.dataset.v, []); }; });
        steps.forEach((x) => { x.onclick = () => pick(x); });
        if (steps[0]) pick(steps[0]);
        const top = head ? head.offsetHeight : 0, line = top + win.offsetHeight + 8; win.style.top = top + 'px';
        const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) pick(e.target); }), { rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 80)}px 0px` });
        steps.forEach((x) => io.observe(x));
      });
    }
    // 심화 글: 절을 접고 펴는 묶음으로 만들고(폰에서는 첫 절만 펴 둠), 맨 위에 번호 칩 목차를 둔다 (누르면 그 절을 펴서 이동)
    function advIndex(card) {
      try {
        const body = card.querySelector('.adv-body'); if (!body) return;
        const hs = [...body.querySelectorAll(':scope > .custom-badge-heading')]; if (hs.length < 3) return;
        const wide = window.matchMedia('(min-width: 768px)').matches, secs = [];
        body.querySelectorAll('li').forEach(li => { if (li.textContent.trim().startsWith('☐')) li.classList.add('adv-chk'); });   // 체크리스트 항목은 불릿 대신 ☐ 만 보이게
        const titles = hs.map(h => h.querySelector('.custom-badge')?.textContent || '');
        // 폰: 기초 이론 글처럼 접지 않고 쭉 펼쳐 둔다(목차 칩은 해당 절로 이동만)
        if (!wide) hs.forEach(h => secs.push(h)); else
        hs.forEach((h, i) => {
          const d = document.createElement('details'), sm = document.createElement('summary'), bd = document.createElement('div');
          d.className = 'adv-sec'; d.open = wide || i === 0; sm.className = h.className; sm.innerHTML = h.innerHTML; bd.className = 'adv-sec-body';
          body.insertBefore(d, h);
          for (let n = h.nextSibling; n && n !== hs[i + 1];) { const nx = n.nextSibling; bd.appendChild(n); n = nx; }
          h.remove(); d.append(sm, bd); secs.push(d);
        });
        body.querySelectorAll('details.adv-case').forEach(d => { d.open = true; if (!wide) d.classList.add('adv-flat'); });
        const nav = document.createElement('nav'); nav.className = 'adv-index'; nav.setAttribute('aria-label', '이 글의 목차');
        secs.forEach((d, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<i>${String(i + 1).padStart(2, '0')}</i>${escH(titles[i])}`; b.onclick = () => { if (wide) d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; nav.appendChild(b); });
        card.insertBefore(nav, card.querySelector('.adv-bodywrap'));
      } catch (e) {}
    }
    function renderDetailDOM(theoryId) {
      const t0 = allTheories.find(x => x.id === theoryId); let t = t0, locked = false;
      if (t0.premium) {   // 유료 글: 공개 데이터에는 개요만 있다. 열람 권한이 있는 계정만 서버에서 본문을 받는다
        if (PRM.cache[t0.id]) t = Object.assign({}, t0, { content: PRM.cache[t0.id] }); else { locked = true; if (PRM.unlocked.has(t0.id)) premiumFetch(t0.id); }
      }
      if (locked) { t = Object.assign({}, t0, { content: PRM.teaser[t0.id] || '' }); if (!PRM.unlocked.has(t0.id)) teaserFetch(t0.id); }   // 열기 전에는 서버가 주는 첫 절만 그린다
      if (!locked) { addPoints(t.category === ADV_CAT ? 0 : 2, theoryId, { k: 'th', cat: t.category, label: t.title, id: theoryId }); pathMarkRead(theoryId); }   // 심화 이론은 '더 나아가기'라 오늘의 회로 점수에 넣지 않는다
      renderBreadcrumb();
      const container = document.getElementById('learningContainer'); container.className = "flex flex-col space-y-4"; container.innerHTML = '';
      const adv = t.category === ADV_CAT;
      const card = document.createElement('div'); card.className = adv ? (JOB_CFG[t.subject] ? 'adv-doc ' + JOB_CFG[t.subject].cls : 'adv-doc') : "bg-white dark:bg-[#0f1729] rounded-2xl shadow-sm border border-slate-200 dark:border-white/10 overflow-hidden";
      const kwAttr = String(t.title).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
      const qN = Math.min(3, matchItems(allQuizData, t.title).length); const iN = Math.min(2, matchItems(ivOpenList(), t.title).length);
      if (!mdTildeOff && typeof marked !== 'undefined') { marked.use({ tokenizer: { del() { return undefined; } } }); mdTildeOff = true; }   // '800~1100 ... 600~800' 처럼 ~ 가 두 번 나오면 가운데가 취소선이 되므로, 이 사이트는 취소선 문법을 쓰지 않는다
      const math = stashMath(t.content); let rawMarkdown = math.text;
      // '**용어(영문)**는' 처럼 괄호 뒤에 한글이 바로 붙으면 marked가 굵게 처리를 못 해서 ** 가 그대로 보임 -> 직접 변환
      rawMarkdown = rawMarkdown.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
      const screens = [];
      rawMarkdown = rawMarkdown.replace(SCR_RE, (m, body) => `\n\n<div class="scr-slot" data-i="${screens.push(scrParse(body)) - 1}"></div>\n\n`);
      rawMarkdown = rawMarkdown.replace(VAL_RE, (m, w, d) => `<button type="button" class="th-term th-val" data-t="정확한 값" data-def="${escH(d.trim())}">${escH(w.trim())}</button>`);
      rawMarkdown = rawMarkdown.replace(TERM_RE, (m, w, d) => `<button type="button" class="th-term" data-def="${escH(d.trim())}">${escH(w.trim())}</button>`);
      rawMarkdown = rawMarkdown.replace(TOGGLE_RE, (m, ti, body) => !adv && fxHasEq(body, math) ? fxToggle(ti, body) : `\n\n<details class="th-toggle"><summary>${escH(ti.trim())}</summary><div class="th-tg-body">${safeHtml(marked.parseInline(body.trim()))}</div></details>\n\n`);
      rawMarkdown = rawMarkdown.replace(GIST_RE, (m, g) => `\n\n<p class="th-gist">${safeHtml(marked.parseInline(g.trim()))}</p>\n\n`);
      rawMarkdown = rawMarkdown.replace(DG_RE, (m, id, cap) => `\n\n<figure class="dg" data-dg="${id}" data-cap="${escH((cap || '').trim())}"></figure>\n\n`);
      rawMarkdown = rawMarkdown.replace(LIVE_RE, (m, id) => `\n\n<figure class="lv-fig" data-lv="${id}"></figure>\n\n`);
      rawMarkdown = rawMarkdown.replace(QUIZ_RE, qzHTML);
      rawMarkdown = rawMarkdown.replace(PR_RE, (m, id, cap) => `\n\n<figure class="dg" data-pr="${id}" data-cap="${escH((cap || '').trim())}"></figure>\n\n`);
      rawMarkdown = rawMarkdown.replace(TRY_RE, (m, k, id, label, desc) => `\n\n<div class="th-try"><button type="button" class="th-go" data-go="${k}:${id}"><span class="th-go-k">${k === 'jx' ? '직무 체험' : '장비 체험'}</span>${escH(label.trim())}</button>${desc ? `<p>${escH(desc.trim())}</p>` : ''}</div>\n\n`);
      if (adv) {   // 장비 사용 가이드 전용 블록: 상황별 대처(case)
        const adl = (rows) => `<dl>${rows.map(([k, v, a]) => `<dt${a ? ' class="act"' : ''}>${k}</dt><dd${a ? ' class="act"' : ''}>${safeHtml(marked.parseInline(String(v).trim()))}</dd>`).join('')}</dl>`;
        rawMarkdown = rawMarkdown.replace(ADV_CASE_RE, (m, ti, a, b, c, d) => `\n\n<details class="adv-case"><summary class="adv-case-h">${safeHtml(marked.parseInline(ti.trim()))}</summary>${adl([['증상', a], ['원인 후보', b], ['확인 순서', c], ['조치', d, 1]])}</details>\n\n`);
      }
      // 심화 글은 '> ⚠️' 도 '> 💡' 처럼 상자로 보여 준다(⚠️ 는 항상 주의 색). 일반 글은 💡 만
      rawMarkdown = rawMarkdown.replace(adv ? />\s*(💡|⚠\uFE0F?)\s*(.*?)(?=\n\n|\n###|$)/gs : />\s*(💡)\s*(.*?)(?=\n\n|\n###|$)/gs, (match, mk, p1) => {
        const lb = adv && /^\[([^\]]+)\]\s*([\s\S]*)$/.exec(p1.trim());
        if (!adv) { const nt = /^\[([^\]]+)\]\s*([\s\S]*)$/.exec(p1.trim()); return `<aside class="th-note">${nt ? `<b>${escH(nt[1])}</b>` : ''}${safeHtml(marked.parseInline((nt ? nt[2] : p1).trim()))}</aside>\n\n`; }
        if (!lb) return `<div class="custom-highlight-box">${safeHtml(marked.parseInline(p1.trim()))}</div>\n\n`;
        const kind = mk !== '💡' || /주의|실수|caution|warning|mistake/i.test(lb[1]) ? 'warn' : /팁|\btip\b/i.test(lb[1]) ? 'tip' : 'info';
        return `<div class="custom-highlight-box adv-note adv-note-${kind}"><b class="adv-nl">${escH(lb[1])}</b>${safeHtml(marked.parseInline(lb[2].trim()))}</div>\n\n`;
      });
      rawMarkdown = rawMarkdown.replace(/###\s*\[(.*?)\]\s*(.*)/g, (match, badgeText, titleText) => `<div class="custom-badge-heading"><span class="custom-badge">${escH(badgeText)}</span>${titleText}</div>`);
      const labK = t.lab && LABS[t.lab] ? t.lab : '';
      const fldK = adv ? jobKey(t) : '';
      if (adv) {
        card.innerHTML = `
          <header class="adv-head">
            <p class="adv-tick"><i></i>ADVANCED · FIELD GUIDE<span class="adv-tick-sub">${escH(t.subject)}</span></p>
            <h2 class="adv-title">${escH(t.title)}</h2>
            <dl class="adv-meta">
              <div><dt>분류</dt><dd>${escH(t.category)} / ${escH(t.subject)}</dd></div>
              ${fldK ? `<div><dt>등급</dt><dd>${escH(FLD_TIER[fldK].n)} · ${FLD_TIER[fldK].p ? '이용권' : '무료'}</dd></div>` : `<div><dt>대상 장비</dt><dd>${escH(t.equip || '-')}</dd></div>`}
              <div><dt>읽는 시간</dt><dd>약 ${t0.premium && t0.mins ? t0.mins : Math.max(1, Math.round(readLen(t.content) / MIN_CH))}분</dd></div>
              ${fldK ? `<div><dt>눌러 보는 그림</dt><dd>${t0.premium && t0.figs ? t0.figs : (String(t.content).match(/\{\{(?:diagram|live):/g) || []).length}개</dd></div>` : `<div><dt>연계 체험</dt><dd>${labK ? escH(LABS[labK].title) : '준비 중'}</dd></div>`}
            </dl>
          </header>
          ${locked && !t.content ? '' : `<div class="adv-bodywrap"><div class="custom-table-container theory-body adv-body prose prose-slate dark:prose-invert max-w-none">${math.restore(safeHtml(marked.parse(rawMarkdown)))}</div>${locked ? '<p class="adv-tz-end">미리보기 끝</p>' : ''}</div>`}
          ${t0.premium ? `<div id="gqBox" data-id="${escH(t0.id)}"></div>` : ''}
          ${fldK && !locked ? `<div class="adv-cta"><div><b>다음 글로 이어 가기</b><p>${t.subject} 로드맵에서 다음 글을 골라 이어서 읽어 보세요.</p></div><button type="button" onclick="navTo('view-learning',{level:'subject',category:'${ADV_CAT}',subject:'${t.subject}'})">${t.subject} 로드맵 보기 →</button></div>` : ''}
          ${labK && !locked ? `<div class="adv-cta"><div><b>직접 다뤄 보고 싶다면</b><p>${escH(LABS[labK].title)}에서 이 글의 내용을 직접 조작해 볼 수 있어요.</p></div><button type="button" onclick="labOpen('${labK}')">${escH(LABS[labK].title)} 열기 →</button></div>` : ''}`;
        card.dataset.fxo = fxOn() ? '1' : ''; container.appendChild(card); fxPrepare(); appendTheoryExp(t, card); liveLoad(card); hydrateDiagrams(card, true); advIndex(card); scrHydrate(card, screens); if (!locked) appendTheoryArt(t, card); if (!locked) linkTheoryTerms(t, card); applyMathRendering(); if (t0.premium) gqFill(t0.id, locked);
      if (locked) container.appendChild(premiumLock(t0.id, 'theory')); return;
      }
      
      card.innerHTML = `
        <div class="p-6 md:p-8">
          <p class="eyebrow mb-2">${escH(t.category)} <span class="opacity-50">/</span> ${escH(t.subject)}${t.content.includes('{{gist:') ? '' : ` <span class="opacity-50">·</span> 약 ${Math.max(1, Math.round(readLen(t.content) / MIN_CH))}분 읽기`}</p>
          <h2 class="page-title text-slate-900 dark:text-white mb-3">${escH(t.title)}</h2>
          <div class="flex flex-wrap gap-1.5 mb-6 pb-6 border-b border-slate-100 dark:border-white/10">${(t.tags || []).map(tag => `<span class="bg-indigo-50 dark:bg-white/5 text-indigo-700 dark:text-cyan-300 text-[11px] px-2.5 py-1 rounded-full font-bold">#${escH(tag)}</span>`).join('')}</div>
          <div class="custom-table-container theory-body prose prose-slate dark:prose-invert max-w-none">
            ${math.restore(safeHtml(marked.parse(rawMarkdown)))}
          </div>
        </div>
        <div class="th-foot flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-[#0f2233] px-5 md:px-8 py-3 border-t border-slate-200 dark:border-[#1e3a5f]">
          <p class="text-xs font-bold text-slate-400 dark:text-slate-500 w-full sm:w-auto sm:mr-auto">📌 배운 내용 점검하기</p>
          <button onclick="startMiniQuiz('${kwAttr}')" ${qN ? '' : 'disabled'} class="pbtn font-bold text-xs px-3 py-2 rounded-lg transition flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed">
            🧩 실전 문제 풀기 <span class="font-bold opacity-75">${qN ? qN + '문항' : '준비 중'}</span>
          </button>
          <button onclick="startMiniInterview('${kwAttr}')" ${iN ? '' : 'disabled'} class="bg-white dark:bg-[#0a1020] border border-indigo-600 dark:border-[#67e8f9] text-indigo-700 dark:text-[#67e8f9] hover:bg-indigo-50 dark:hover:bg-[#0f2233] font-bold text-xs px-3 py-2 rounded-lg ibtn flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed">
            🗣️ 실전 면접 대비 <span class="font-bold opacity-75">${iN ? iN + '문항' : '준비 중'}</span>
          </button>
        </div>
      `;
      card.dataset.fxo = fxOn() ? '1' : ''; container.appendChild(card);
      fxPrepare();   // 글 속 식을 수식 카드와 잇는다
      appendTheoryExp(t, card);
      appendTheoryCareers(t, card);
      thNotes(card); liveLoad(card); hydrateDiagrams(card);
      linkTheoryTerms(t, card);
      if (t.content.includes('{{term:') || t.content.includes('{{ term:')) loadGlossary();
      buildMobileToc(card);
      theoryView(card, t);
      applyMathRendering();
    }
    // 옆 주석(> 💡 [제목] 내용): PC에서는 글 오른쪽 여백에, 폰에서는 그 문단 바로 아래에 작은 글씨로 둔다.
    // 원고에서는 문단 다음에 적고, 여기서 그 문단과 한 묶음(.th-row)으로 만든다. 주석이 먼저 오는 순서여야 여백에서 문단 첫 줄과 나란히 선다
    function thNotes(card) {
      card.querySelectorAll('.theory-body > .th-note').forEach((n) => {
        const p = n.previousElementSibling; if (!p || !p.matches('p:not(.th-gist), ul, ol')) return;
        const r = document.createElement('div'); r.className = 'th-row'; p.before(r); r.append(n, p);
      });
    }
    const liveP = {};
    function liveLoad(card) {
      const fs = [...card.querySelectorAll('figure[data-lv]')]; if (!fs.length) return;
      const get = (src) => liveP[src] || (liveP[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = ROOT + src; s.onload = ok; s.onerror = () => { delete liveP[src]; s.remove(); no(); }; document.head.appendChild(s); }));
      const more = [[/^(mos|fet|vth)-/, 'live-fet.js?v=6246896535'], [/^(band|fermi|carrier|drift|mass)-/, 'live-phys.js?v=5820532816'], [/^(sub|leak|sce|clm|hci)-/, 'live-dev.js?v=6160836715'], [/^(dram|ref|sram|nand|v3d)-/, 'live-mem.js?v=5360523276'], [/^(ing|cz|cmp|cln|epi)-/, 'live-wafer.js?v=6322181925'], [/^(ox|dg|gox|iso|anl)-/, 'live-ox.js?v=6891908668'], [/^(pho|mp|opc|pr|res|exp|euv)-/, 'live-litho.js?v=5604092936'], [/^(pls|dry|wet|sel|bow)-/, 'live-etch.js?v=8691936131'], [/^(imp|pvd|cvd|ald|sc)-/, 'live-dep.js?v=2753368002'], [/^(rc|lowk|cu|bm|sil|em)-/, 'live-metal.js?v=7376063108'], [/^(eds|rep|burn|yld)-/, 'live-eds.js?v=2461815052'], [/^(hk|bs|fin|gaa)-/, 'live-ng.js?v=4997753494'], [/^(chip|fan|hbm|hyb|ip|tsv)-/, 'live-apk.js?v=4160898796'], [/^fab-/, 'live-fab.js?v=9056062122'], [/^qa-/, 'live-qa.js?v=1725618145'], [/^dsn-/, 'live-dsn.js?v=1332353337'], [/^(inv|tally)-/, 'live-cmos.js?v=1137622664'], [/^(grind|dice|pkg|wire|mold|heat|flip)-/, 'live-pkg.js?v=5782226639']];   // 기본 엔진과 PN 접합 그림은 live.js, 나머지는 주제별 파일
      get('live.js?v=5011005744').then(() => Promise.all(more.filter(([re]) => fs.some((f) => re.test(f.dataset.lv))).map(([, src]) => get(src)))).then(() => fs.forEach((f) => LIVE.mount(f))).catch(() => {});
    }
    // 핵심 문장({{gist:}})이 있는 글은 두 가지로 볼 수 있다. 핵심만: 절마다 핵심 문장·그림·목록만 보이고 설명은 절마다 펼친다 / 전체: 모두 펼친 글.
    // 고른 보기는 기억해서 다음 글에도 쓴다.
    function theoryView(card, t) {
      const body = card.querySelector('.theory-body'), gs = body ? [...body.querySelectorAll(':scope > .th-gist')] : []; if (!gs.length) return;
      const len = (els) => els.reduce((n, e) => n + (e.matches('figure, .th-fmw') ? 0 : e.textContent.trim().length), 0);
      const secs = gs.map((g, i) => {
        const more = [];
        for (let n = g.nextElementSibling; n && !n.classList.contains('custom-badge-heading'); n = n.nextElementSibling) {
          const list = n.matches('ul, ol') && n.textContent.trim().length <= (window.LANG === 'en' ? 560 : 280) && !/^\$\$/.test(n.previousElementSibling.textContent.trim());   // 짧은 목록은 핵심에서도 보인다. 긴 목록과 수식의 기호 풀이는 설명에 넣는다
          if (!list && !n.matches('figure, .table-wrap, table, .th-try, .th-fmw')) more.push(n);
        }
        if (!more.length) return null;
        more.forEach((n, k) => { n.classList.add('th-x'); n.id = n.id || `thx-${i}-${k}`; });
        const b = document.createElement('button'); b.type = 'button'; b.className = 'th-more'; b.setAttribute('aria-controls', more.map(n => n.id).join(' ')); g.after(b);
        const s = { more, set(on) { more.forEach(n => { n.hidden = !on; }); b.setAttribute('aria-expanded', on); b.textContent = on ? '설명 접기' : '설명 펼치기'; } };
        b.onclick = () => s.set(b.getAttribute('aria-expanded') !== 'true');
        return s;
      }).filter(Boolean);
      if (!secs.length) return;
      const all = len([...body.children].filter(n => !n.matches('.th-more'))), core = all - len(secs.flatMap(s => s.more)), full = genMins(t), part = Math.max(1, Math.round(full * core / all));   // 전체 시간은 글 목록에 적힌 시간과 같게
      const bar = document.createElement('div'); bar.className = 'th-mode'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '글 보기 방식');
      const set = (m) => {
        body.classList.toggle('th-core', m === 'core'); secs.forEach(s => s.set(m !== 'core'));
        bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
      };
      [['core', '핵심만', part], ['full', window.LANG === 'en' ? 'Full text' : '전체', full]].forEach(([m, lb, n]) => {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.m = m; b.innerHTML = `<b>${lb}</b><span>${window.LANG === 'en' ? n + ' min' : `약 ${n}분`}</span>`;
        b.onclick = () => { set(m); try { localStorage.setItem('thView', m); } catch (e) {} };
        bar.appendChild(b);
      });
      (card.querySelector('.m-toc') || body).before(bar);
      let m = 'core'; try { if (localStorage.getItem('thView') === 'full') m = 'full'; } catch (e) {}
      set(m);
    }
    // 📱 긴 이론을 폰에서 한 번에 훑고 건너뛰도록, 소제목 칩을 맨 위에 둔다 (좁은 화면에서만 보임)
    function buildMobileToc(card) {
      try {
        const body = card.querySelector('.theory-body'); if (!body || card.querySelector('.m-toc')) return;
        const hs = [...body.querySelectorAll('.custom-badge-heading')]; if (hs.length < 3) return;
        const bar = document.createElement('div'); bar.className = 'm-toc'; bar.setAttribute('aria-label', '이 글의 목차');
        hs.forEach((h) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent.replace(h.querySelector('.custom-badge')?.textContent || '', '').trim() || '목차'; b.onclick = () => h.scrollIntoView({ behavior: 'smooth', block: 'start' }); bar.appendChild(b); });
        body.parentNode.insertBefore(bar, body);
      } catch (e) {}
    }

    // 이론과 관련된 문제/면접 문항 찾기
    //  1순위: theory_id 로 직접 연결된 문항 (새로 생성되는 문항은 모두 이쪽)
    //  2순위: 예전 문항 — 제목이 포함되거나, 제목이 영문 약어로 시작하면(DRAM, EDS …) 같은 대분류 안에서 약어가 단어로 등장하는 문항
    // 🔒 '직무 실무'·'인성·경험' 면접: 공개 파일에는 질문 없이 번호·분류만 있다(locked). 이용권이 있으면 연습을 시작할 때 서버에서 받아 채운다
    let ivPaidP = null; const ivStubs = new Map();   // 채우기 전 모습(이용권이 끝나거나 로그아웃하면 되돌린다)
    const ivOpenList = () => (PRM.pass.active ? allInterviewData : allInterviewData.filter((q) => !q.locked));   // 지금 연습할 수 있는 문항
    function ivPaid() {
      if (!PRM.pass.active || !allInterviewData.some((q) => q.locked)) return Promise.resolve();
      if (!ivPaidP) ivPaidP = apiJson('/content/interviews' + (window.LANG === 'en' ? '?lang=en' : '')).then((r) => {
        if (r.status !== 200 || !r.body.body || !PRM.pass.active) return;
        const m = new Map(JSON.parse(r.body.body).items.map((x) => [x.id, x]));
        allInterviewData.forEach((q) => {
          const full = m.get(q.id); if (!full || !q.locked) return;
          ivStubs.set(q, { ...q }); Object.assign(q, full); delete q.locked;
        });
      }).catch(() => {}).finally(() => { ivPaidP = null; });
      return ivPaidP;
    }
    function ivSync() {
      if (PRM.pass.active) return;   // 질문은 실제로 연습할 때 받는다(받는 순간 '이용권을 쓴 것'으로 남아 전액 환불 기준이 달라진다)
      ivStubs.forEach((stub, q) => { Object.keys(q).forEach((k) => delete q[k]); Object.assign(q, stub); }); ivStubs.clear();
    }
    // 면접 화면으로 들어간다. 아직 받지 않은 문항이 섞였으면 받고 나서 열고, 이용권이 없으면 이용권 화면을 띄운다
    function ivEnter() {
      const list = filteredSession;
      if (!list.some((q) => q.locked)) { navTo('view-interview'); renderInterview(); return; }
      if (!PRM.pass.active) return payOpen();
      const from = currentViewId;
      ivPaid().then(() => {
        if (filteredSession !== list || currentViewId !== from) return;
        if (list.some((q) => q.locked)) return pmToast('질문을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요');
        ivEnter();
      });
    }
    function matchItems(data, keyword) {
      const k = String(keyword || '').trim();
      if (!k) return [];
      const th = allTheories.find(t => t.title === k);
      const linked = th ? (data || []).filter(x => x.theory_id && x.theory_id === th.id && !x.extra) : []; // extra: true 는 '문제 풀이'에만 나오는 추가 문제
      if (linked.length) return linked;
      const low = k.toLowerCase();
      const head = k.split(/\s+/)[0];
      const acro = /^[A-Za-z][A-Za-z0-9\-\/.]*$/.test(head) && head.length >= 2 ? new RegExp('(^|[^a-z0-9])' + head.toLowerCase().replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + '([^a-z0-9]|$)') : null;
      return (data || []).filter(x => {
        if (x.theory_id || x.extra) return false; // 다른 이론에 연결된 문항, 추가 문제는 제외
        if ([x.category, x.topic, x.question].some(v => String(v || '').toLowerCase().includes(low))) return true;
        const sameCat = !th || !x.category || x.category === th.category;
        return !!acro && sameCat && [x.topic, x.question].some(v => acro.test(String(v || '').toLowerCase()));
      });
    }
    function startMiniQuiz(keyword) {
      const list = matchItems(allQuizData, keyword);
      if (list.length === 0) return alert("현재 등록된 관련 문제가 없습니다.");
      currentKeyword = keyword;
      filteredSession = list.sort(() => Math.random() - 0.5).slice(0, 3);
      currentIndex = 0; correctCount = 0; sessionLog = []; currentMode = 'quiz'; navTo('view-quiz'); renderQuiz();
    }
    function startMiniInterview(keyword) {
      const list = matchItems(ivOpenList(), keyword);
      if (list.length === 0) return alert("현재 등록된 관련 면접 문항이 없습니다.");
      currentKeyword = keyword;
      filteredSession = list.sort(() => Math.random() - 0.5).slice(0, 2);
      currentIndex = 0; correctCount = 0; currentMode = 'interview'; ivEnter();
    }
    // 결과 화면에서 '다른 유형으로 이어가기' (이론에서 시작했으면 같은 주제로, 아니면 설정 화면으로)
    function continueTo(mode) {
      if (currentKeyword) return mode === 'quiz' ? startMiniQuiz(currentKeyword) : startMiniInterview(currentKeyword);
      openSetup(mode);
    }
    // ===== 결과 화면 =====
    // 웨이퍼 맵: 문항 하나가 칩(다이) 하나. 맞으면 초록, 틀리면 빨강, 답하지 않았으면 빗금. 문항으로 쓰지 않은 칸은 회색으로 둔다
    function wmHtml(rows) {
      const N = rows.length, R = 100, cells = [];
      let g = 3, full, s;
      for (; g < 14; g++) {   // 문항이 다 들어가는 가장 큰 칸
        s = 2 * R / g; full = [];
        for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) { const cx = -R + (x + .5) * s, cy = -R + (y + .5) * s, far = Math.hypot(Math.abs(cx) + s / 2, Math.abs(cy) + s / 2); if (far <= R * 1.03) full.push({ x: cx, y: cy, d: Math.hypot(cx, cy * 1.01) }); else if (Math.hypot(Math.max(0, Math.abs(cx) - s / 2), Math.max(0, Math.abs(cy) - s / 2)) < R) cells.push({ g, x: cx, y: cy }); }
        if (full.length >= N) break;
      }
      const use = new Set(full.slice().sort((a, b) => a.d - b.d).slice(0, N)), gap = Math.max(1.6, s * .05), w = s - gap; let k = 0;
      const box = (c, cls, more = '') => `<rect class="${cls}" x="${(c.x - w / 2).toFixed(1)}" y="${(c.y - w / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${w.toFixed(1)}" rx="${Math.min(5, s * .09).toFixed(1)}"${more}/>`;
      const dies = full.map(c => { if (!use.has(c)) return box(c, 'wm-e'); const i = k++, r = rows[i], cls = r.ok ? 'ok' : r.picked < 0 ? 'na' : 'no';
        return `<g class="wm-d ${cls}" data-die="${i}" role="button" tabindex="0" aria-label="${i + 1}번 ${r.ok ? '정답' : r.picked < 0 ? '미응답' : '오답'}" style="--i:${i}">${box(c, 'b')}<text x="${c.x.toFixed(1)}" y="${(c.y + s * .125).toFixed(1)}" font-size="${(s * .36).toFixed(1)}">${i + 1}</text></g>`; }).join('');
      return `<svg class="wm" viewBox="-110 -110 220 220" style="--n:${N}"><defs><clipPath id="wmC"><path d="M-7 104.800A105 105 0 1 1 7 104.800L0 97Z"/></clipPath></defs><path class="wm-w" d="M-7 104.800A105 105 0 1 1 7 104.800L0 97Z"/><g clip-path="url(#wmC)">${cells.filter(c => c.g === g).map(c => box(c, 'wm-e')).join('')}<rect class="wm-sc" x="-110" y="-3" width="220" height="6"/></g>${dies}</svg>`;
    }
    // 면접: 문항마다 답변 시간을 막대로, 기준(1분)을 점선으로
    function ivChart(rows) {
      const max = Math.max(90, ...rows.map(r => Math.min(r.sec, 180))), W = 300, H = 130, bw = Math.min(34, W / rows.length * .5), y = (v) => H - v / max * H;
      return `<svg class="ivg" viewBox="0 -14 ${W + 26} ${H + 36}" aria-hidden="true"><rect class="bd" x="0" y="${y(90).toFixed(1)}" width="${W}" height="${(y(40) - y(90)).toFixed(1)}" rx="4"/><path class="ln" d="M0 ${y(60).toFixed(1)}H${W}"/><text class="tx" x="${W + 4}" y="${(y(60) + 3.5).toFixed(1)}">1분</text>`
        + rows.map((r, i) => { const x = W / rows.length * (i + .5), v = Math.min(r.sec, 180), hh = Math.max(3, v / max * H); return `<g style="--i:${i}"><rect class="br${r.sec ? '' : ' na'}" x="${(x - bw / 2).toFixed(1)}" y="${(H - hh).toFixed(1)}" width="${bw.toFixed(1)}" height="${hh.toFixed(1)}" rx="5"/><text x="${x.toFixed(1)}" y="${(H - hh - 5).toFixed(1)}" text-anchor="middle" class="vl">${r.sec ? r.sec : ''}</text><text x="${x.toFixed(1)}" y="${H + 16}" text-anchor="middle" class="tx">Q${i + 1}</text></g>`; }).join('') + '</svg>';
    }
    function showResult(mode) {
      clearResume(); navTo('view-result');
      const fromReview = mode === 'quiz' && reviewCtx && reviewCtx.ref === filteredSession; reviewCtx = null;
      const fromPath = mode === 'quiz' && pathQuizCtx && pathQuizCtx.ref === filteredSession; if (fromPath) pathMarkQuiz(pathQuizCtx.ids); pathQuizCtx = null;
      const hero = document.getElementById('resultHero'), other = mode === 'quiz' ? 'interview' : 'quiz', otherReady = !currentKeyword || matchItems(other === 'interview' ? ivOpenList() : allQuizData, currentKeyword).length > 0;
      const topic = currentKeyword ? `<p class="rs-topic">주제: ${escH(currentKeyword)}</p>` : '', cell = (k, v) => `<div><span>${k}</span><b>${v}</b></div>`;
      const next = other === 'interview' ? '면접 연습으로 이어가기' : '문제 풀이로 이어가기';
      const acts = (main) => `<div class="rs-act">${main}<div><button type="button" onclick="continueTo('${other}')" ${otherReady ? '' : 'disabled'}>${next}</button><button type="button" onclick="navTo('view-lobby')">홈으로</button></div></div>`;
      if (mode === 'quiz') {
        const rows = sessionLog.filter(Boolean), total = filteredSession.length, pct = total ? Math.round(correctCount / total * 100) : 0, wrongN = rows.filter(r => !r.ok).length;
        const em = examMeta; examMeta = null;
        const t0 = stats.total.t - rows.length, avg = t0 >= 10 ? Math.round((stats.total.r - rows.filter(r => r.ok).length) / t0 * 100) : null, d = avg == null ? 0 : pct - avg;   // 이번 것을 뺀 지금까지의 정답률
        const say = fromReview ? '맞힌 문제는 간격을 늘려 다시, 틀린 문제는 내일 다시 나와요' : pct === 100 ? '모든 문제 정답' : pct >= 80 ? '안정권, 틀린 문제만 정리' : pct >= 50 ? '절반 이상 정답, 약한 영역 보충 필요' : '이론을 다시 읽고 재도전 권장';
        hero.innerHTML = `<div class="rs-h"><h2>${em ? '모의고사 결과' : fromReview ? '오늘의 복습 완료' : '문제 풀이 결과'}</h2>${topic}</div>
          <div class="rs-main"><div class="rs-wm">${wmHtml(rows)}</div>
          <div class="rs-sc"><p class="rs-pct"><b data-to="${pct}">${pct}</b><i>%</i></p><p class="rs-say">${say}</p>
          <div class="rs-kv">${cell('정답', `${correctCount}/${total}`)}${em ? cell('소요 시간', `${fmtTime(em.used)}<small> / ${fmtTime(em.limit)}</small>`) : ''}${em && em.blank ? cell('미응답', `${em.blank}개`) : ''}${avg != null ? cell('이전 평균', `${avg}%<small class="${d > 0 ? 'up' : d < 0 ? 'dn' : ''}"> ${d > 0 ? '+' : ''}${d}%p</small>`) : ''}</div>${em && em.auto ? '<p class="rs-topic">시간 종료로 자동 제출</p>' : ''}</div></div>`
          + acts(fromPath ? `<button type="button" class="p" onclick="ptOpen()">학습 코스로 돌아가기</button>${wrongN ? `<button type="button" class="s" onclick="retryWrong()">틀린 ${wrongN}문제 다시 풀기</button>` : ''}` : wrongN ? `<button type="button" class="p" onclick="retryWrong()">틀린 ${wrongN}문제 다시 풀기</button>` : `<button type="button" class="p" onclick="openSetup('quiz')">새 문제 풀기</button>`);
        const b = hero.querySelector('[data-to]'), slow = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!slow && pct) { const t1 = performance.now() + 250, dur = Math.min(1500, 500 + rows.length * 70), f = (t) => { if (!b.isConnected) return; const p = Math.max(0, Math.min(1, (t - t1) / dur)); b.textContent = Math.round(pct * p); if (p < 1) requestAnimationFrame(f); }; b.textContent = 0; requestAnimationFrame(f); }
        renderReview();
      } else {
        const rows = ivLogFor === filteredSession ? ivLog.filter(Boolean) : [], o = ivGet(), again = filteredSession.filter(q => o[q.id]?.[0] === 1).length, ivN = ivAgainN();
        const tm = rows.filter(r => r.sec), av = tm.length ? Math.round(tm.reduce((a, r) => a + r.sec, 0) / tm.length) : 0, ck = rows.filter(r => r.chk), hit = ck.reduce((a, r) => a + r.hit.length, 0), all = ck.reduce((a, r) => a + (r.q.key_points || []).length, 0);
        hero.innerHTML = `<div class="rs-h"><h2>면접 연습 결과</h2>${topic}</div>
          ${tm.length ? `<div class="rs-iv"><p>질문별 답변 시간 <span>(초)</span></p>${ivChart(rows)}</div>` : ''}
          <div class="rs-kv wide">${cell('연습한 질문', `${filteredSession.length}개`)}${av ? cell('평균 답변 시간', ivSec(av)) : ''}${cell('핵심어', all ? `${hit}/${all}` : '점검 안 함')}${cell('다시 연습할 질문', `${again}개`)}</div>`
          + acts(ivN ? `<button type="button" class="p" onclick="ivAgain()">다시 연습할 질문 ${ivN}개 이어서 하기</button>` : `<button type="button" class="p" onclick="openSetup('interview')">새 질문 연습하기</button>`);
        document.getElementById('resultReview').classList.add('hidden');
      }
      renderInsight(mode);
    }

    let mdTildeOff = false;
    function renderBreadcrumb() {
      const bc = document.getElementById('breadcrumbContainer'), lv = learnState.level; if (lv === 'home') { bc.classList.add('hidden'); bc.innerHTML = ''; return; } bc.classList.remove('hidden');
      if (lv === 'courses') { bc.innerHTML = `<button onclick="navTo('view-learning', {level:'home'})" class="text-indigo-700 dark:text-[#67e8f9] font-bold px-2 hover:underline">📚 백과사전</button><span class="text-indigo-200 dark:text-[#1e3a5f]">❯</span><span class="text-slate-600 dark:text-white font-bold px-2">학습 코스</span>`; return; }
      const sep = `<span class="text-indigo-200 dark:text-[#1e3a5f]">❯</span>`, cur = 'text-slate-600 dark:text-white font-bold px-2 hover:underline';
      bc.innerHTML = `<button onclick="navTo('view-learning', {level:'home'})" class="text-indigo-700 dark:text-[#67e8f9] font-bold px-2 hover:underline">📚 백과사전</button>`;
      if (lv === 'basic' || (learnState.category && learnState.category !== ADV_CAT)) bc.innerHTML += `${sep}<button onclick="navTo('view-learning', {level:'basic', category:'', subject:''})" class="${cur}">기본 이론</button>`;
      if (lv !== 'basic') bc.innerHTML += `${sep}<button onclick="navTo('view-learning', {level:'category', category: '${learnState.category}'})" class="${cur}">${learnState.category}</button>`;
      if (lv === 'subject' || lv === 'detail') bc.innerHTML += `${sep}<button onclick="navTo('view-learning', {level:'subject', category: '${learnState.category}', subject: '${learnState.subject}'})" class="${cur}">${learnState.subject}</button>`;
      bc.scrollLeft = bc.scrollWidth;   // 좁은 화면에서 경로가 길면 현재 위치(오른쪽 끝)가 보이게
    }

    function handleTheorySearch() {
      const query = document.getElementById('theorySearchInput').value.trim().toLowerCase();
      if (!query) return applyState('view-learning', learnState);
      document.getElementById('breadcrumbContainer').classList.add('hidden');
      const container = document.getElementById('learningContainer'); container.className = "flex flex-col space-y-3"; container.innerHTML = '';
      const res = allTheories.filter(t => t.title.toLowerCase().includes(query) || pmBody(t).toLowerCase().includes(query));
      if (res.length === 0) container.innerHTML = `<div class="bg-white dark:bg-[#0f1729] p-6 text-center text-slate-400 rounded-xl">검색 결과가 없습니다.</div>`;
      else res.forEach(t => renderTitleCard(t, container));
    }

    // 문항 수 선택지: 문제 5/10/20, 면접 3/5/10 (보유 문항이 적으면 있는 만큼만 출제)
    const COUNT_OPTIONS = { quiz: [5, 10, 20], interview: [3, 5, 10] };
    const COUNT_DEFAULT = { quiz: 10, interview: 5 };
    function openSetup(mode, preExam) {
      currentMode = mode;
      document.getElementById('setupTitle').innerText = mode === 'quiz' ? "문제 풀이 설정" : "면접 연습 설정"; document.getElementById('setupEyebrow').innerText = mode === 'quiz' ? 'PRACTICE' : 'INTERVIEW';
      const sel = document.getElementById('select-count');
      sel.innerHTML = COUNT_OPTIONS[mode].map(n => `<option value="${n}" ${n === COUNT_DEFAULT[mode] ? 'selected' : ''}>${n}개</option>`).join('');
      const ex = document.getElementById('examRow'); document.getElementById('examToggle').checked = !!preExam && mode === 'quiz';
      ex.classList.toggle('hidden', mode !== 'quiz'); ex.classList.toggle('flex', mode === 'quiz');
      const gr = document.getElementById('rvGear'); if (gr) { gr.classList.remove('hidden'); gr.setAttribute('aria-label', mode === 'quiz' ? '복습 문제 비율 설정' : '면접 설정'); }
      document.getElementById('select-subject').value = 'ALL'; setupSubs.clear(); setupType = 'all';
      updateSetupHint();
      navTo('view-setup');
    }
    // 과목은 여러 개 고를 수 있다. 하나도 고르지 않으면 '전체 과목'.
    const setupSubs = new Set();
    // 문제 유형: 전체 / 계산 문제만 (문제 풀이에서만 고른다)
    let setupType = 'all';
    const TYPE_CHIPS = [['all', '전체 문제', '개념과 계산을 섞어서'], ['calc', '계산 문제', '수식으로 값 구하기 · 계산기 필요']];
    const IV_CHIPS = [['직무 실무', '직무 실무', '공정 · 설비 · 품질 · 설계 · 패키지'], ['인성·경험', '인성·경험', '지원 동기 · 협업 · 문제 해결']];
    const setupData = () => currentMode !== 'quiz' ? (setupType === 'again' ? ivOpenList().filter(q => ivGet()[q.id]?.[0] === 1) : ivOpenList()) : setupType === 'calc' ? allQuizData.filter(q => q.type === 'calc') : allQuizData;
    function setupPool() {
      const subs = [...setupSubs];
      const data = setupData();
      return data.filter(q => !subs.length || (q.category && subs.some(s => q.category.includes(s))));
    }
    const SUBJECT_CHIPS = [['ALL', '전체 과목', '모든 분야를 섞어서'], ['반도체 기초 이론', '기초 이론', '밴드 · 캐리어 · 접합'], ['반도체 소자', '소자', '트랜지스터 · 메모리'], ['반도체 8대 공정', '8대 공정', '웨이퍼부터 패키징까지'], ['차세대 첨단 기술', '첨단 기술', '차세대 소자 · 패키징']];
    const ivLockedN = (cat) => (PRM.pass.active ? 0 : allInterviewData.filter((q) => q.locked && q.category === cat).length);
    const ivNeedPass = () => currentMode !== 'quiz' && !PRM.pass.active && IV_CHIPS.some(([v]) => setupSubs.has(v));   // 이용권이 있어야 하는 과목을 골랐는지
    function updateSetupHint() {
      const n = setupPool().length, want = parseInt(document.getElementById('select-count').value || '0'), real = Math.min(n, want);
      const unit = currentMode === 'quiz' ? '문제' : '면접 문항', exam = currentMode === 'quiz' && document.getElementById('examToggle').checked;
      const sel = setupSubs.size > 1 ? `선택한 ${setupSubs.size}개 과목의 ` : '', sp = document.getElementById('subjPick'); if (sp) sp.textContent = setupSubs.size ? `· ${setupSubs.size}개 선택됨` : '· 여러 개 고를 수 있어요';
      document.getElementById('setupHint').textContent = n === 0 ? `선택한 과목에 등록된 ${unit}가 아직 없어요.` : (n < want ? `${sel}${unit} ${n}개뿐이라 모두 출제해요.` : `${sel}${unit} ${n}개 중 ${want}개를 무작위로 출제해요.`);
      const need = ivNeedPass(); if (need) document.getElementById('setupHint').textContent = '직무 실무·인성·경험은 이용권이 있어야 열려요';
      document.getElementById('setupStart').textContent = need ? '이용권 보기 →' : '시작하기 →';
      const min = exam ? Math.ceil(real * 1.5) : Math.max(1, Math.round(real * (currentMode === 'quiz' ? 1 : 2)));
      document.getElementById('setupTime').textContent = real && !need ? `${exam ? '제한' : '약'} ${min}분` : '–';
      document.getElementById('setupMeter').style.width = (want && !need ? Math.min(100, real / want * 100) : 0) + '%';
      const data = setupData(), cnt = document.getElementById('select-count').value, quiz = currentMode === 'quiz';
      const again = quiz ? 0 : ivAgainN(), types = quiz ? TYPE_CHIPS : again ? [['all', '전체 질문', '모든 질문에서'], ['again', '다시 연습할 질문', '답이 막혔던 질문만']] : [];
      document.getElementById('typeRow').classList.toggle('hidden', !types.length);
      document.getElementById('countLabel').textContent = types.length ? '03 · 문항 수' : '02 · 문항 수';
      document.getElementById('typeChips').innerHTML = types.map(([v, name, sub]) => `<button data-type="${v}" aria-pressed="${setupType === v}" class="chip text-left p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1020] ${setupType === v ? 'chip-on' : ''}"><span class="flex items-center justify-between"><b class="text-sm text-slate-900 dark:text-white">${name}</b><span class="font-mono text-xs font-bold text-indigo-600 dark:text-cyan-300">${v === 'calc' ? allQuizData.filter(q => q.type === 'calc').length : v === 'again' ? again : quiz ? allQuizData.length : ivOpenList().length}</span></span><span class="block text-xs text-slate-400 dark:text-slate-500 mt-1" style="word-break:keep-all">${sub}</span></button>`).join('');
      document.getElementById('subjectChips').innerHTML = (quiz ? SUBJECT_CHIPS : [...SUBJECT_CHIPS, ...IV_CHIPS]).map(([v, name, sub]) => { const lockN = quiz || v === 'ALL' ? 0 : ivLockedN(v), c = v === 'ALL' ? data.length : data.filter(q => q.category && q.category.includes(v)).length;
        const on = v === 'ALL' ? setupSubs.size === 0 : setupSubs.has(v), tail = lockN ? `<span class="iv-paid">${ico('lock')} ${lockN}</span>` : `<span class="font-mono text-xs font-bold ${c ? 'text-indigo-600 dark:text-cyan-300' : 'text-slate-400'}">${c}</span>`;
        return `<button data-sub="${v}" aria-pressed="${on}" class="chip text-left p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1020] ${on ? 'chip-on' : ''}"><span class="flex items-center justify-between"><b class="text-sm text-slate-900 dark:text-white">${name}</b>${tail}</span><span class="block text-xs text-slate-400 dark:text-slate-500 mt-1">${v === 'ALL' && !quiz && !PRM.pass.active ? '위 4개 분야를 섞어서' : sub}</span></button>`; }).join('');
      const ln = document.getElementById('ivLockNote'), locked = quiz ? 0 : IV_CHIPS.reduce((a, [v]) => a + ivLockedN(v), 0);
      ln.classList.toggle('hidden', !locked); ln.querySelector('span').textContent = `직무 실무·인성·경험 ${locked}문항은 이용권으로 열려요`;
      document.getElementById('countChips').innerHTML = COUNT_OPTIONS[currentMode].map(c => `<button data-cnt="${c}" class="chip py-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1020] text-center ${String(c) === cnt ? 'chip-on' : ''}"><span class="font-display text-2xl font-bold text-slate-900 dark:text-white">${c}</span><span class="block text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">${unit}\u200b</span></button>`).join('');
    }
    document.getElementById('subjectChips').addEventListener('click', (e) => { const b = e.target.closest('[data-sub]'); if (!b) return; const v = b.dataset.sub; if (v === 'ALL') setupSubs.clear(); else if (setupSubs.has(v)) setupSubs.delete(v); else setupSubs.add(v); updateSetupHint(); });
    document.getElementById('typeChips').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (b) { setupType = b.dataset.type; updateSetupHint(); } });
    document.getElementById('countChips').addEventListener('click', (e) => { const b = e.target.closest('[data-cnt]'); if (b) { document.getElementById('select-count').value = b.dataset.cnt; updateSetupHint(); } });
    function startSession() {
      if (currentMode !== 'quiz') {
        if (acct.user && !PRM.loaded && IV_CHIPS.some(([v]) => setupSubs.has(v))) return pmToast('이용권 확인 중이에요. 잠시 뒤 다시 눌러 주세요');
        if (ivNeedPass()) return payOpen();
      }
      const cnt = parseInt(document.getElementById('select-count').value) || COUNT_DEFAULT[currentMode];
      filteredSession = setupPool(); mixReview = null;
      if (filteredSession.length === 0) return alert("선택한 과목에 등록된 문항이 없습니다.");
      const exam = currentMode === 'quiz' && document.getElementById('examToggle').checked, shuf = a => a.sort(() => Math.random() - 0.5);
      if (currentMode === 'quiz' && !exam) {   // 복습 문제와 새 문제를 설정한 비율로 섞는다. 복습할 문제가 모자라면 새 문제로 채운다.
        const pool = filteredSession, ids = new Set(pool.map(q => q.id)), want = Math.round(cnt * rvShare() / 100);
        const rv = shuf(srsDue().filter(q => ids.has(q.id))).slice(0, want), have = new Set(rv.map(q => q.id));
        const rest = pool.filter(q => !have.has(q.id)), fresh = shuf(rest.filter(q => !wrongNotes[q.id])), old = shuf(rest.filter(q => wrongNotes[q.id]));
        filteredSession = shuf(rv.concat(fresh, old).slice(0, cnt).sort(() => 0));
        const pickedRv = new Set(rv.map(q => q.id)); mixReview = { ref: filteredSession, ids: pickedRv };
      } else if (currentMode === 'interview' && stGet().ivOrder === 'seq') filteredSession = filteredSession.slice(0, cnt);
      else filteredSession = shuf(filteredSession).slice(0, cnt);
      currentKeyword = null; currentIndex = 0; correctCount = 0; sessionLog = [];
      if (currentMode === 'quiz' && document.getElementById('examToggle').checked) return startExam();
      if (currentMode !== 'quiz') return ivEnter();
      navTo('view-quiz'); renderQuiz();
    }
    
    function renderQuiz() {
      const q = filteredSession[currentIndex];
      document.getElementById('qBadge').innerText = `${q.category} (${q.difficulty})`; document.getElementById('qProgress').innerText = `${currentIndex + 1} / ${filteredSession.length}`; document.getElementById('qTitle').innerText = q.question;
      document.getElementById('qBar').style.width = (currentIndex / filteredSession.length * 100) + '%'; document.getElementById('qEyebrow').textContent = `QUESTION ${pad2(currentIndex + 1)}`;
      const star = document.getElementById('starBtn'); star.innerText = starredIds.includes(q.id) ? "★" : "☆"; star.className = starredIds.includes(q.id) ? "text-3xl text-amber-400" : "text-3xl text-slate-300 dark:text-slate-600";
      const opts = document.getElementById('qOptions'); opts.innerHTML = ''; document.getElementById('qExpBox').classList.add('hidden');
      q.options.forEach((opt, idx) => {
        const btn = document.createElement('button'); 
        btn.className = "opt w-full text-left p-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0f1729] text-slate-700 dark:text-slate-200 text-[15px] flex items-center";
        btn.innerHTML = `<span class="opt-num w-7 h-7 shrink-0 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-300 flex items-center justify-center text-xs mr-3 font-bold">${idx + 1}</span><span class="leading-snug">${opt}</span>`;
        btn.onclick = () => checkAnswer(idx, q); opts.appendChild(btn);
      });
      applyMathRendering();
    }
    function checkAnswer(idx, q) {
      Array.from(document.getElementById('qOptions').children).forEach(b => b.disabled = true); document.getElementById('qExpBox').classList.remove('hidden');
      const st = document.getElementById('qStatus');
      const ok = idx === q.answer; sessionLog[currentIndex] = { q, picked: idx, ok };
      const kids = document.getElementById('qOptions').children; kids[q.answer].classList.add('opt-correct'); if (!ok) kids[idx].classList.add('opt-wrong');
      document.getElementById('qBar').style.width = ((currentIndex + 1) / filteredSession.length * 100) + '%';
      gradeRecord(q, ok); saveResume();
      const tb = document.getElementById('qTheoryBtn'), th = theoryFor(q); tb.classList.toggle('hidden', !th); if (th) tb.onclick = () => openTheory(th.id);
      if (ok) { correctCount++; st.className = "font-bold text-emerald-600 dark:text-indigo-400 mb-1"; st.innerText = "⭕ 정답!"; } else { st.className = "font-bold text-rose-500 dark:text-rose-400 mb-1"; st.innerText = `❌ 오답 (정답: ${q.answer + 1}번)`; }
      document.getElementById('qExpText').innerHTML = explainHtml(q, idx);
      const nxt = document.getElementById('qNextBtn');
      if (currentIndex === filteredSession.length - 1) { nxt.innerText = "종료"; nxt.onclick = () => showResult('quiz'); } else { nxt.innerText = "다음"; nxt.onclick = () => { currentIndex++; renderQuiz(); }; }
      applyMathRendering();
    }
    // ----- 면접 연출: 면접관 세 명이 앉은 면접실(SVG). 묻는 사람이 앞으로 나오고, 답하는 동안 받아 적고, 답이 끝나면 고개를 끄덕인다.
    //       '면접 연출 끄기'나 모션 감소 환경에서는 움직임 없이 바로 질문이 뜬다 -----
    let ivT0 = 0, ivIntroFor = null, ivTimers = [], ivTyping = null, ivSkip = null, ivTick = null;
    let ivLog = [], ivLogFor = null;   // 문항별 기록 { q, sec: 답변 시간(초), hit: 말한 핵심어 번호들, chk: 점검했는지 }
    const IV_SEC = 60;   // 답변 시간 기준(초)
    const ivPref = () => { try { return localStorage.getItem('ivAnim') !== 'off'; } catch (e) { return true; } };
    const ivAnimOn = () => ivPref() && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    function updateIvToggle() { const b = document.getElementById('ivAnimToggle'); if (b) b.textContent = ivPref() ? '면접 연출 끄기' : '면접 연출 켜기'; document.getElementById('iScene').classList.toggle('still', !ivAnimOn()); }
    function toggleIvAnim() { try { localStorage.setItem('ivAnim', ivPref() ? 'off' : 'on'); } catch (e) {} updateIvToggle(); }
    const ivClear = () => { ivTimers.forEach(clearTimeout); ivTimers = []; ivTyping = null; clearInterval(ivTick); ivTick = null; };
    const ivLater = (fn, ms) => ivTimers.push(setTimeout(fn, ms));
    const ivPhase = (p) => { document.getElementById('iCard').dataset.ph = p; document.getElementById('iScene').dataset.ph = p; };
    // 면접관 한 명. (0,0) = 얼굴 가운데
    function ivPerson(o) {
      const eye = (x) => `<ellipse class="ey" cx="${x}" cy="1" rx="1.700" ry="2.100" fill="#2b2f3a"/>`;
      return `<g class="ps" data-n="${o.n}" transform="translate(${o.x} ${o.y}) scale(${o.s || 1})"><g class="ps-in">
        <path d="M-49 104C-50 66-40 52-13 43L13 43C40 52 50 66 49 104Z" fill="${o.suit}"/><path d="M-49 104C-50 66-40 52-22 46C-30 62-32 84-30 104Z" fill="#000" opacity=".12"/>
        ${o.top}
        <g class="hd">${o.back || ''}<path d="M-8 14H8V38C8 45-8 45-8 38Z" fill="${o.skin}"/><path d="M-8 24C-3 30 3 30 8 24V31C3 36-3 36-8 31Z" fill="#000" opacity=".13"/>
        <ellipse cx="-19" cy="3" rx="3.200" ry="5" fill="${o.skin}"/><ellipse cx="19" cy="3" rx="3.200" ry="5" fill="${o.skin}"/><path d="M-19-6C-19-24 19-24 19-6V6C19 19 9 27 0 27C-9 27-19 19-19 6Z" fill="${o.skin}"/>
        ${eye(-7.500)}${eye(7.500)}<path d="M-11.500-5.500Q-7.500-7.800-4-5.800M4-5.800Q7.500-7.800 11.500-5.500" fill="none" stroke="${o.brow || '#2b2f3a'}" stroke-width="1.700" stroke-linecap="round"/><path d="M0 3V9.500H-2" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="mo" d="M-4.500 16Q0 18.600 4.500 16" fill="none" stroke="#8d4a45" stroke-width="1.900" stroke-linecap="round"/><ellipse class="mt" cx="0" cy="16.600" rx="3.600" ry="2.600" fill="#7c3b3a"/>
        ${o.hair}${o.gl ? '<g fill="none" stroke="#39414f" stroke-width="1.500"><rect x="-13.500" y="-3.800" width="11" height="9.400" rx="3.600"/><rect x="2.500" y="-3.800" width="11" height="9.400" rx="3.600"/><path d="M-2.500 0H2.500M-13.500-.500L-19-1.500M13.500-.500L19-1.500"/></g>' : ''}</g></g></g>`;
    }
    function ivBuild() {
      const box = document.getElementById('iScene'); if (box.firstElementChild) return;
      const tie = (c) => `<path d="M-13 43L0 62L13 43L8 38H-8Z" fill="#fff"/><path d="M-3.500 50H3.500L2.600 55L5.500 84L0 91L-5.500 84L-2.600 55Z" fill="${c}"/><path d="M-13 43L-22 47L-17 66L-6 98L-3 104H-12L-26 62ZM13 43L22 47L17 66L6 98L3 104H12L26 62Z" fill="#000" opacity=".16"/>`;
      const open = `<path d="M-12 43L0 74L12 43L8 38H-8Z" fill="#f7f3ee"/><path d="M-13 43L-23 47L-18 64L-1 98L1 98L18 64L23 47L13 43L0 78Z" fill="#000" opacity=".16"/>`;
      const men = `<path d="M-20.500 2C-24-22-10-31 3-29C17-29 23-18 20.500 2C19-5 18-10 14-13C6-10-6-10-13-14C-18-10-19-5-20.500 2Z" fill="#23262f"/>`;
      const gray = `<path d="M-20.500 3C-23-18-12-28 0-28C13-28 23-18 20.500 3C19-3 18-8 16-12C10-19-8-20-15-13C-18-8-19-3-20.500 3Z" fill="#8b919e"/>`;
      const bobB = `<path d="M-24 24C-29-6-24-31 0-31C24-31 29-6 24 24C22 32 13 34 9 30V8H-9V30C-13 34-22 32-24 24Z" fill="#3a2b2b"/>`, bobF = `<path d="M-20 4C-22-20-8-27 2-26C14-26 22-18 20 4C18-6 14-12 7-15C1-8-10-5-17-6C-19-3-19.500 0-20 4Z" fill="#3a2b2b"/>`;
      const P = [ivPerson({ n: 0, x: 92, y: 98, s: .95, skin: '#eebf9d', suit: '#3f4a63', top: tie('#a8504e'), hair: men, gl: 1 }), ivPerson({ n: 2, x: 308, y: 98, s: .95, skin: '#e8b694', suit: '#4b4f5c', top: tie('#4c6f8f'), hair: gray, brow: '#7b818e' }), ivPerson({ n: 1, x: 200, y: 92, s: 1.04, skin: '#f3cbab', suit: '#2f3a55', top: open, back: bobB, hair: bobF })];
      const plate = (x, t, n) => `<g data-n="${n}" transform="translate(${x} 214)"><path d="M-24 0H24L21-14H-21Z" class="np"/><text y="-3.600" text-anchor="middle">${t}</text></g>`;
      const note = (x, n) => `<g class="wr" data-n="${n}" transform="translate(${x} 188)"><path d="M-20 6L-15-5H17L21 6Z" fill="#fff"/><path d="M-11 1H8M-10-2H5" stroke="#b8c1d1" stroke-width="1.200"/><g class="pen"><path d="M6 0L16-13" stroke="#39414f" stroke-width="2.600" stroke-linecap="round"/><path d="M13-6C19-14 29-9 28 0C24 5 16 4 13-6Z" fill="${n === 1 ? '#f3cbab' : '#ebba98'}"/></g></g>`;
      box.innerHTML = `<div class="sc-cam"><svg viewBox="0 0 400 236" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs><linearGradient id="ivSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="k1"/><stop offset="1" class="k2"/></linearGradient><linearGradient id="ivDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="d1"/><stop offset="1" class="d2"/></linearGradient><radialGradient id="ivGl" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
        <rect class="wl" x="-200" y="-120" width="800" height="360"/>
        <g><rect x="34" y="6" width="332" height="122" rx="3" fill="url(#ivSky)"/><g class="ct"><path d="M34 128V84H58V70H82V96H100V58H122V128ZM136 128V90H176V78H188V90H226V128ZM240 128V64H262V88H284V74H312V98H336V82H366V128Z"/><path class="ct2" d="M136 90L149 80V90L162 80V90L175 80V90Z"/></g><g class="cl"><path d="M64 78h4M72 78h4M64 88h4M106 68h4M113 68h4M106 80h4M113 92h4M246 74h4M254 84h4M246 96h4M290 84h4M299 84h4M290 98h4M318 106h4M344 92h4M352 104h4M146 102h6M160 102h6M200 102h6"/></g>
        <path class="fm" d="M34 6H366V128H34ZM117 6V128M200 6V128M283 6V128" fill="none"/></g>
        <rect x="34" y="6" width="332" height="122" fill="url(#ivGl)"/>
        ${P.join('')}
        <path class="dk" d="M-200 196H600V240H-200Z" fill="url(#ivDesk)"/><path d="M-200 196H600V200H-200Z" class="de"/>
        ${note(92, 0)}${note(200, 1)}${note(308, 2)}${plate(92, '실무', 0)}${plate(200, '기술', 1)}${plate(308, '인사', 2)}
      </svg></div>`;
    }
    // 묻는 사람: 인성·경험은 인사, 나머지는 실무와 기술이 번갈아 묻는다
    const ivWho = (q) => q.category === '인성·경험' ? 2 : (currentIndex + 1) % 2;
    const IV_WHO = ['실무 면접관', '기술 면접관', '인사 면접관'];
    // 말하는 순서 안내: 기준 시간(1분)을 세 토막으로 나눠 지금 어디쯤인지 짚어 준다
    const IV_STEPS = { intro: [['한 줄 소개', '어떤 사람인지'], ['대표 경험', '근거가 되는 한 가지'], ['직무 연결', '입사 후 할 일']], view: [['결론', '생각을 한 문장으로'], ['이유', '그렇게 생각하는 근거'], ['행동', '실제로 할 일']] };
    const ivSteps = (q) => IV_STEPS[q.steps] || (q.category === '인성·경험' ? [['상황', '언제, 어떤 일이었는지'], ['행동', '내가 한 일과 이유'], ['결과', '달라진 점과 배운 점']] : [['결론', '핵심을 한 문장으로'], ['이유', '원리와 근거'], ['예시', '공정·수치·사례']]);
    function ivFinishTyping() { if (!ivTyping) return false; const t = ivTyping; ivClear(); t.done(); return true; }
    function ivAsk(i) {
      const title = document.getElementById('iTitle'), full = String(i.question || '');
      const done = () => { ivTyping = null; title.textContent = full; applyMathRendering(); ivListen(i); };
      ivPhase('ask');
      if (!ivAnimOn() || /\$/.test(full)) return done();   // 수식이 있는 질문은 한 번에 표시
      const words = full.split(/(\s+)/), gap = Math.max(55, Math.min(130, 1900 / words.length));
      title.innerHTML = words.map((w, k) => w.trim() ? `<span class="iw" style="animation-delay:${Math.round(k * gap / 2)}ms">${escH(w)}</span>` : ' ').join('');
      ivTyping = { done }; ivLater(done, words.length * gap / 2 + 420);
    }
    // 질문이 끝나면 바로 답변 시간을 잰다
    function ivListen(i) {
      ivPhase('answer'); ivT0 = Date.now(); const bt = document.getElementById('iRevealBtn'); bt.disabled = false;
      const ring = document.getElementById('iRing'), clock = document.getElementById('iClock'), st = document.querySelectorAll('#iSteps li');
      const draw = () => {
        const s = Math.floor((Date.now() - ivT0) / 1000), k = Math.min(1, s / IV_SEC);
        clock.textContent = `${Math.floor(s / 60)}:${pad2(s % 60)}`; ring.style.strokeDashoffset = 100 * (1 - k); ring.classList.toggle('ov', s > IV_SEC * 1.5);
        const at = k < .25 ? 0 : k < .75 ? 1 : 2; st.forEach((n, x) => { n.classList.toggle('on', x === at); n.classList.toggle('ok', x < at); });
      };
      draw(); ivTick = setInterval(() => { if (currentViewId !== 'view-interview') { clearInterval(ivTick); ivTick = null; return; } draw(); }, 500);
    }
    function ivIntro(cb) {
      const o = document.getElementById('iIntro'), sc = document.getElementById('iScene'); if (!o) return cb();
      ivPhase('enter'); o.classList.remove('hidden', 'play'); sc.classList.remove('in'); void o.offsetWidth; o.classList.add('play'); sc.classList.add('in');
      let over = false; const end = () => { if (over) return; over = true; ivClear(); ivSkip = null; o.onclick = null; o.classList.add('hidden'); o.classList.remove('play'); cb(); };
      o.onclick = end; ivSkip = () => { sc.classList.remove('in'); end(); }; ivLater(end, 2100);
    }
    function renderInterview() {
      if (filteredSession[currentIndex].locked) { navTo('view-lobby'); return ivEnter(); }   // 도중에 이용권이 끝난 경우
      const i = filteredSession[currentIndex], n = filteredSession.length;
      if (ivLogFor !== filteredSession) { ivLogFor = filteredSession; ivLog = []; }
      ivBuild(); ivClear(); ivSkip = null; updateIvToggle();
      const who = ivWho(i), sc = document.getElementById('iScene'); sc.querySelectorAll('[data-n]').forEach(p => p.classList.toggle('spk', +p.dataset.n === who));
      document.getElementById('iBadge').textContent = i.category; document.getElementById('iWho').textContent = IV_WHO[who];
      document.getElementById('iProgress').textContent = `${currentIndex + 1}/${n}`; document.getElementById('iBar').style.width = (currentIndex / n * 100) + '%';
      document.getElementById('iSteps').innerHTML = ivSteps(i).map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
      document.getElementById('iTitle').textContent = i.question; document.getElementById('iClock').textContent = '0:00'; document.getElementById('iRing').style.strokeDashoffset = 100;
      const bt = document.getElementById('iRevealBtn'); bt.classList.remove('hidden'); bt.disabled = true; document.getElementById('iExpBox').classList.add('hidden');
      const first = ivIntroFor !== filteredSession && currentIndex === 0; ivIntroFor = filteredSession;
      const iv = document.getElementById('iIntro'); if (iv) iv.classList.add('hidden');
      window.scrollTo(0, 0);
      if (first && ivAnimOn()) { document.getElementById('iTitle').textContent = ''; ivIntro(() => ivAsk(i)); } else ivAsk(i);
      applyMathRendering();
    }
    // 면접 답변 자기 평가: 막힌 질문을 표시해 두고 나중에 그 질문만 다시 연습한다. {질문 id: [1 다시 연습 | 2 말할 수 있음, 표시한 때]}
    const IV_KEY = 'semiCbtIv';
    const ivGet = () => { try { return JSON.parse(localStorage.getItem(IV_KEY)) || {}; } catch (e) { return {}; } };
    const ivAgainN = () => { const o = ivGet(); return ivOpenList().filter(q => o[q.id]?.[0] === 1).length; };
    function ivRate(v) { const id = filteredSession[currentIndex].id, o = ivGet(); if (o[id]?.[0] === v) delete o[id]; else o[id] = [v, Date.now()]; try { localStorage.setItem(IV_KEY, JSON.stringify(o)); } catch (e) {} ivRateDraw(id); }
    function ivRateDraw(id) { const r = ivGet()[id]?.[0]; document.querySelectorAll('#iRate [data-v]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === r))); }
    function ivAgain() { currentMode = 'interview'; const o = ivGet(); filteredSession = ivOpenList().filter(q => o[q.id]?.[0] === 1).sort((a, b) => o[a.id][1] - o[b.id][1]).slice(0, 10); if (!filteredSession.length) return; currentKeyword = null; currentIndex = 0; sessionLog = []; ivEnter(); }
    // 핵심어 점검: 답변에 넣은 핵심어를 직접 누른다. 결과 화면에서 빠뜨린 핵심어로 모아 보여 준다
    function ivHit(k) {
      const r = ivLog[currentIndex]; if (!r) return; r.chk = true; r.hit = r.hit.includes(k) ? r.hit.filter(x => x !== k) : r.hit.concat(k); ivHitDraw(); saveResume();
    }
    function ivHitDraw() {
      const r = ivLog[currentIndex], ks = r.q.key_points || [];
      document.querySelectorAll('#iKeywords button').forEach((b, k) => b.setAttribute('aria-pressed', r.hit.includes(k)));
      document.getElementById('iHitN').textContent = `${r.hit.length}/${ks.length}`;
    }
    const ivSec = (s) => s >= 60 ? `${Math.floor(s / 60)}분 ${s % 60}초` : `${s}초`;
    function revealInterview() {
      if (filteredSession[currentIndex].locked) return payOpen();
      const i = filteredSession[currentIndex], n = filteredSession.length, sec = ivT0 ? Math.round((Date.now() - ivT0) / 1000) : 0; ivT0 = 0; ivClear();
      ivLog[currentIndex] = { q: i, sec: sec >= 5 && sec < 1800 ? sec : 0, hit: [], chk: false };
      document.getElementById('iRevealBtn').classList.add('hidden'); document.getElementById('iExpBox').classList.remove('hidden'); ivPhase('review');
      saveResume(); addPoints(1, null, { k: 'iv', cat: i.category, id: i.id }); document.getElementById('iBar').style.width = ((currentIndex + 1) / n * 100) + '%';
      document.getElementById('iKeywords').innerHTML = (i.key_points || []).map((k, x) => `<button type="button" aria-pressed="false" onclick="ivHit(${x})">${escH(k)}</button>`).join(''); ivHitDraw();
      document.getElementById('iAnsText').innerText = i.interview_answer || '';
      const it = document.getElementById('iIntent'); it.classList.toggle('hidden', !i.intent); it.lastElementChild.textContent = i.intent || '';
      document.getElementById('iTime').textContent = ivLog[currentIndex].sec ? `답변 시간 ${ivSec(ivLog[currentIndex].sec)}` : '';
      ivRateDraw(i.id);
      const fu = i.follow_up && stGet().ivFollow !== 0, fw = document.getElementById('iFollow'); fw.classList.toggle('hidden', !fu); fw.classList.remove('open');
      if (fu) { document.getElementById('iFollowQ').innerText = i.follow_up; document.getElementById('iFollowA').innerText = i.follow_up_answer || ''; }
      const nxt = document.getElementById('iNextBtn');
      if (currentIndex === n - 1) { nxt.innerText = '결과 보기'; nxt.onclick = () => showResult('interview'); } else { nxt.innerText = '다음 질문'; nxt.onclick = () => { currentIndex++; renderInterview(); }; }
      applyMathRendering(); window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    // 약점 = 과목별(4가지) 최근 풀이 정답률이 70% 미만인 과목. 최근 풀이는 주제별로 남긴 최근 6번 기록을 과목 단위로 합친 것이고, 기록이 짧으면 전체 기록으로 본다.
    function subjectAcc(cat) {
      const h = Object.entries(stats.topics).filter(([k]) => k.split('||')[0] === cat).map(([, v]) => v.h || '').join('');
      if (h.length >= 3) return [...h].filter(c => c === '1').length / h.length;
      const v = stats.cats[cat]; return v && v.t >= 3 ? v.r / v.t : null;
    }
    function resetStats() { if (!confirm('통계를 초기화할까요? (오답 노트는 유지돼요)')) return; stats = { cats: {}, topics: {}, total: { r: 0, t: 0 }, reset: Date.now() }; try { localStorage.setItem('semiCbtStats', JSON.stringify(stats)); } catch (e) {} renderHomeSubjects(); }
    // 채점 결과를 오답 노트 + 통계에 기록
    // =====================================================
    // 🔁 오답 간격 반복: 틀린 문제는 1일 → 3일 → 7일 → 14일 → 30일 간격으로 다시 나오고, 마지막까지 맞히면 '익힘'이 된다.
    //  - 틀리면 언제든 처음(내일)으로 돌아간다. 복습 때가 되기 전에 우연히 맞힌 것은 단계를 올리지 않는다.
    //  - 예전에 쌓인 오답(복습 정보가 없는 것)은 오늘 복습 대상으로 본다. 하루 목표는 5문제.
    //  - 상태는 오답 노트 항목(wrongNotes)에 함께 저장되어 로그인 동기화에도 따라간다: box(단계) · due(다음 복습일) · done(익힘)
    // =====================================================
    const SRS_DAYS = [1, 3, 7, 14, 30], SRS_DAILY = 5;
    let reviewCtx = null, mixReview = null;
    // 문제 풀이 설정의 톱니바퀴: 복습 문제와 새 문제의 비율 (기본 7:3, 이 기기에 저장)
    // 단어장·면접 연습의 설정 시트 (문제 풀이의 복습 비율 시트와 같은 모양). 값은 이 기기에 저장한다.
    // 아래에서 올라오는 창(설정·단어·직무·과목·수식)을 쓸어내려 닫기. 창 어디를 잡아도 되고, 안쪽 내용이 맨 위까지 올라와 있을 때만 창이 따라 내려온다.
    //  ov: 배경까지 덮는 요소, sel: 움직일 창의 선택자(내용을 다시 그려도 되게 매번 찾는다), close: 실제로 닫는 함수
    function sheetDrag(ov, sel, close) {
      if (!ov || ov._sd) return; ov._sd = 1;
      let g = null, busy = false;
      const slow = window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 200;
      const dimEl = () => ov.querySelector('.gl-dim, .rm-back');
      const fade = (k) => {   // k: 1 이면 원래 어둡기, 0 이면 투명
        const d = dimEl(); if (d) { d.style.opacity = k; return; }
        const m = (g.bg.match(/[\d.]+/g) || []).map(Number); if (m.length >= 3) ov.style.backgroundColor = `rgba(${m[0]},${m[1]},${m[2]},${(m[3] == null ? 1 : m[3]) * k})`;
      };
      const clear = (p) => { p.style.transition = p.style.transform = ''; ov.style.backgroundColor = ov.style.transition = ''; const d = dimEl(); if (d) d.style.opacity = d.style.transition = ''; };
      ov.addEventListener('touchstart', (e) => {
        g = null; const p = ov.querySelector(sel), t = e.target;
        if (busy || !p || e.touches.length !== 1 || !p.contains(t) || t.closest('input[type=range], textarea, select')) return;
        for (let n = t; n && n !== p; n = n.parentElement) if (n.scrollTop > 0) return;   // 내용을 읽는 중이면 평소처럼 스크롤
        if (p.scrollTop > 0) return;
        g = { p, x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0, on: false, t: Date.now(), h: p.offsetHeight || 1, bg: getComputedStyle(ov).backgroundColor };
      }, { passive: true });
      ov.addEventListener('touchmove', (e) => {
        if (!g) return;
        const dx = e.touches[0].clientX - g.x, dy = e.touches[0].clientY - g.y;
        if (!g.on) {
          if (dy <= 0 || Math.abs(dx) > dy) { if (Math.abs(dx) + Math.abs(dy) > 4) g = null; return; }
          if (e.cancelable) e.preventDefault(); else { g = null; return; }
          if (dy < 6) return;
          g.on = true; g.y += 6; g.p.style.transition = 'none'; const d = dimEl(); if (d) d.style.transition = 'none'; else ov.style.transition = 'none';
        }
        if (e.cancelable) e.preventDefault();
        g.d = Math.max(0, e.touches[0].clientY - g.y); g.p.style.transform = `translateY(${g.d}px)`; fade(1 - Math.min(1, g.d / g.h) * .8);
      }, { passive: false });
      const end = () => {
        if (!g) return; const { p, d, on, t, h } = g; if (!on) { g = null; return; }
        const go = d > Math.min(110, h * .28) || (d > 24 && d / Math.max(1, Date.now() - t) > .3);
        const dim = dimEl(); p.style.transition = `transform ${slow}ms ease-out`; if (dim) dim.style.transition = `opacity ${slow}ms`; else ov.style.transition = `background-color ${slow}ms`;
        p.style.transform = go ? 'translateY(105%)' : 'translateY(0)'; fade(go ? 0 : 1); g = null; busy = true;
        setTimeout(() => {
          if (go && ov.isConnected) close();
          setTimeout(() => { clear(p); busy = false; }, go ? 260 : 0);
        }, slow);
      };
      ov.addEventListener('touchend', end); ov.addEventListener('touchcancel', end);
    }
    const ST_KEY = 'semiCbtSet';
    function stGet() { try { return JSON.parse(localStorage.getItem(ST_KEY)) || {}; } catch (e) { return {}; } }
    function stPut(k, v) { const o = stGet(); o[k] = v; try { localStorage.setItem(ST_KEY, JSON.stringify(o)); } catch (e) {} }
    const ST_DEFS = {
      word: { title: '단어장 설정', note: '카드로 외울 때와 목록에서 보는 방식을 정해요.', rows: [
        { lb: '카드 방향', opts: [['td', '용어 → 뜻'], ['dt', '뜻 → 용어']], get: () => gmDir, set: v => gmSetDir(v) },
        { lb: '한 번에 외울 개수', opts: [[0, '자동'], [10, '10개'], [20, '20개'], [30, '30개']], get: () => stGet().gmN || 0, set: v => stPut('gmN', v) },
        { lb: '목록 가리기', opts: [['', '모두 보기'], ['d', '뜻 가리기'], ['t', '용어 가리기']], get: () => glHide, set: v => glSetHide(v) },
        { lb: '목록 정렬', opts: [['cat', '기본순'], ['abc', '가나다순'], ['shuf', '섞기']], get: () => glSort, set: v => glSetSort(v) }] },
      interview: { title: '면접 설정', note: '면접 질문이 나오는 순서와 보여 주는 방식을 정해요.', rows: [
        { lb: '질문 순서', opts: [['rand', '섞어서'], ['seq', '순서대로']], get: () => stGet().ivOrder || 'rand', set: v => stPut('ivOrder', v) },
        { lb: '꼬리 질문', opts: [[1, '보기'], [0, '숨기기']], get: () => stGet().ivFollow === 0 ? 0 : 1, set: v => stPut('ivFollow', v) },
        { lb: '면접 연출', opts: [[1, '켜기'], [0, '끄기']], get: () => ivPref() ? 1 : 0, set: v => { try { localStorage.setItem('ivAnim', v ? 'on' : 'off'); } catch (e) {} updateIvToggle(); } }] }
    };
    let stKind = '';
    function stRender() {
      const d = ST_DEFS[stKind], s = document.getElementById('stSheet'); if (!d || !s) return;
      s.querySelector('.rv-box').innerHTML = `<div class="rv-grab" aria-hidden="true"></div><button type="button" class="rv-x" onclick="stClose()" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h3 id="stTitle">${d.title}</h3><p class="rv-note">${d.note}</p>`
        + d.rows.map((r, ri) => `<p class="st-lb">${r.lb}</p><div class="rv-presets st-seg" role="group" aria-label="${r.lb}" style="grid-template-columns:repeat(${r.opts.length},1fr)">${r.opts.map((o, oi) => `<button type="button" aria-pressed="${String(r.get()) === String(o[0])}" onclick="stPick(${ri},${oi})">${o[1]}</button>`).join('')}</div>`).join('')
        + `<button type="button" class="rv-ok" onclick="stClose()">확인</button>`;
    }
    function stPick(ri, oi) { const r = ST_DEFS[stKind].rows[ri]; r.set(r.opts[oi][0]); stRender(); }
    function stOpen(kind) {
      stKind = kind; let s = document.getElementById('stSheet');
      if (!s) { s = document.createElement('div'); s.id = 'stSheet'; s.className = 'rv-sheet hidden'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-labelledby', 'stTitle'); s.onclick = e => { if (e.target === s) stClose(); }; s.innerHTML = '<div class="rv-box"></div>'; document.body.appendChild(s); sheetDrag(s, '.rv-box', stClose); }
      stRender(); s.classList.remove('hidden'); requestAnimationFrame(() => s.classList.add('on'));
    }
    function stClose() { const s = document.getElementById('stSheet'); if (!s) return; s.classList.remove('on'); setTimeout(() => s.classList.add('hidden'), 200); }
    function setupGear() { if (currentMode === 'quiz') rvOpen(); else stOpen('interview'); }
    const RV_KEY = 'semiCbtRvShare';
    function rvShare() { try { const v = parseInt(localStorage.getItem(RV_KEY)); if (v >= 0 && v <= 100) return v; } catch (e) {} return 30; }
    function rvSet(v) { v = Math.max(0, Math.min(100, Math.round(v / 10) * 10)); try { localStorage.setItem(RV_KEY, String(v)); } catch (e) {} rvRender(); }
    function rvOpen() { rvRender(); const s = document.getElementById('rvSheet'); if (s.parentNode !== document.body) document.body.appendChild(s); sheetDrag(s, '.rv-box', rvClose); s.classList.remove('hidden'); requestAnimationFrame(() => s.classList.add('on')); }
    function rvClose() { const s = document.getElementById('rvSheet'); s.classList.remove('on'); setTimeout(() => s.classList.add('hidden'), 200); }
    function rvRender() {
      const v = rvShare(), el = id => document.getElementById(id); if (!el('rvRange')) return;
      el('rvRange').value = v; el('rvRange').style.setProperty('--p', v + '%'); el('rvVal').textContent = `복습 ${v}% · 새 문제 ${100 - v}%`;
      document.querySelectorAll('#rvPresets [data-v]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v)));
      el('rvDue').textContent = `지금 복습할 수 있는 문제 ${srsDue().length}개`;
    }
    const addDays = (ds, k) => { const [y, m, d] = ds.split('-').map(Number); return dateStr(new Date(y, m - 1, d + k)); };
    function srsUpdate(n, ok) {
      const today = dateStr();
      if (!ok) { n.box = 0; n.due = addDays(today, SRS_DAYS[0]); n.done = false; return; }
      if (n.done) return;
      if (n.due && n.due > today) return;
      const nb = (n.box || 0) + 1;
      if (nb >= SRS_DAYS.length) { n.done = true; n.box = SRS_DAYS.length; n.due = null; } else { n.box = nb; n.due = addDays(today, SRS_DAYS[nb]); }
    }
    function srsDue() {
      const today = dateStr();
      return allQuizData.filter(q => { const n = wrongNotes[q.id]; return n && !n.done && (n.due || today) <= today; })
        .sort((a, b) => (wrongNotes[a.id].due || '').localeCompare(wrongNotes[b.id].due || '') || (wrongNotes[b.id].wrong || 0) - (wrongNotes[a.id].wrong || 0));
    }
    function srsCount() { const t = todayData(); t.rv = (t.rv || 0) + 1; try { localStorage.setItem(TODAY_KEY, JSON.stringify(t)); } catch (e) {} }
    // 오늘 복습: 이미 한 개수 + 지금 대기 중인 개수 중 최대 5개가 목표. 대기가 없거나 5개를 했으면 완료. (저장하지 않고 매번 계산)
    function srsToday() {
      const rv = todayData().rv || 0, due = srsDue().length, tm = addDays(dateStr(), 1);
      return { due, rv, target: Math.min(SRS_DAILY, rv + due), done: due === 0 || rv >= SRS_DAILY, tomorrow: allQuizData.filter(q => { const n = wrongNotes[q.id]; return n && !n.done && n.due === tm; }).length };
    }
    function srsStart() {
      const due = srsDue(); if (!due.length) return;
      const st = srsToday(), left = st.target - st.rv, size = Math.min(due.length, left > 0 ? left : SRS_DAILY);
      filteredSession = due.slice(0, size).sort(() => Math.random() - 0.5);
      currentKeyword = null; currentIndex = 0; correctCount = 0; sessionLog = []; currentMode = 'quiz';
      reviewCtx = { ref: filteredSession }; navTo('view-quiz'); renderQuiz();
    }
    function gradeRecord(q, ok) {
      const n = wrongNotes[q.id] || (ok ? null : { wrong: 0, right: 0, memo: '' });
      if (n) { if (ok) n.right = (n.right || 0) + 1; else n.wrong = (n.wrong || 0) + 1; srsUpdate(n, ok); n.last = Date.now(); wrongNotes[q.id] = n; saveWrong(); }
      if ((reviewCtx && reviewCtx.ref === filteredSession) || (mixReview && mixReview.ref === filteredSession && mixReview.ids.has(q.id))) srsCount();
      recordStat(q, ok); addPoints(1, null, { k: 'q', cat: q.category, label: q.topic, id: q.id });
    }
    // 🔗 문제 → 관련 이론 (theory_id 우선, 옛 문제는 주제명이 제목에 들어간 이론)
    function theoryFor(q) {
      const real = (t) => t && t.content && !t.content.includes('채워질 예정');
      let t = q.theory_id && allTheories.find(x => x.id === q.theory_id);
      if (!real(t) && q.topic) t = allTheories.find(x => real(x) && (x.title === q.topic || x.title.includes(q.topic) || q.topic.includes(x.title)));
      return real(t) ? t : null;
    }
    function openTheory(id) {
      const t = allTheories.find(x => x.id === id); if (!t) return;
      if (currentViewId !== 'view-learning' && RETURN_LABEL[currentViewId]) returnCtx = { view: currentViewId, label: RETURN_LABEL[currentViewId] };
      navTo('view-learning', { level: 'detail', category: t.category, subject: t.subject, theoryId: t.id });
    }
    // 해설 문자열("정답 해설 / 오답 체크 / 💡 기억 포인트")을 카드로 나눠 보여준다. 형식이 다르면 원문 그대로 보여준다.
    function parseExp(t) {
      t = String(t || ''); const o = { a: '', w: [], k: '' };
      const km = t.match(/💡\s*(?:기억 포인트|Key point)\s*[:：]?\s*([\s\S]*)$/i); if (km) { o.k = km[1].trim(); t = t.slice(0, km.index); }
      const wm = t.match(/오답 체크|Why the others are wrong/i); let wt = ''; if (wm) { wt = t.slice(wm.index + wm[0].length); t = t.slice(0, wm.index); }
      o.a = t.replace(/^\s*(?:정답 해설|Answer explanation)\s*/i, '').trim();
      wt.split('\n').forEach(l => { const m = l.match(/^\s*[·•\-]?\s*(?:(\d)번|Option\s*(\d))\s*[:：]\s*(.*)$/i); if (m) o.w.push([+(m[1] || m[2]), m[3].trim()]); else if (l.trim() && o.w.length) o.w[o.w.length - 1][1] += ' ' + l.trim(); });
      return o;
    }
    // picked: 내가 고른 보기 번호(0부터, 없으면 -1) / banner: 맨 위에 정답 표시를 붙일지
    function explainHtml(q, picked = -1, banner = false) {
      const e = parseExp(q.explanation);
      if (!e.a && !e.w.length && !e.k) return `<div class="ex"><div class="ex-a" style="white-space:pre-line">${escH(q.explanation)}</div></div>`;
      let h = '<div class="ex">';
      if (banner) h += `<div class="ex-ans"><i>정답 ${q.answer + 1}번</i><span>${escH(q.options[q.answer])}</span></div>`;
      if (e.a) h += `<div class="ex-a"><div class="ex-h">✅ 정답 해설</div>${escH(e.a)}</div>`;
      if (e.w.length) h += `<div class="ex-w"><div class="ex-h">❌ 오답 체크</div>${e.w.map(([n, t]) => `<div class="ex-wi${n - 1 === picked ? ' me' : ''}"><span class="ex-n">${n}</span><div>${q.options[n - 1] != null ? `<span class="ex-ot">${escH(q.options[n - 1])}</span>` : ''}${escH(t)}</div></div>`).join('')}</div>`;
      if (e.k) h += `<div class="ex-k"><span>💡</span><div>${escH(e.k)}</div></div>`;
      return h + '</div>';
    }
    const theoryLinkHtml = (q) => { const t = theoryFor(q); return t ? `<button onclick="openTheory('${escH(t.id)}')" class="mt-3 w-full bg-indigo-50 dark:bg-[#0f2233] border border-indigo-200 dark:border-emerald-900/60 text-indigo-700 dark:text-[#67e8f9] py-2 rounded-lg text-xs font-bold">📖 관련 이론 보기: ${escH(t.title)}</button>` : ''; };

    // ⏱️ 모의고사 모드
    let exam = null, examMeta = null;
    function stopExamTimer() { if (exam && exam.timer) { clearInterval(exam.timer); exam.timer = null; } }
    function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
    function startExam() {
      const n = filteredSession.length, now = Date.now();
      exam = { answers: Array(n).fill(-1), idx: 0, start: now, end: now + n * 90000, limit: n * 90, timer: null };
      currentMode = 'quiz'; navTo('view-exam'); renderExam();
      exam.timer = setInterval(examTick, 1000); examTick();
    }
    function examTick() {
      if (!exam) return;
      const left = (exam.end - Date.now()) / 1000, el = document.getElementById('exTimer');
      el.textContent = fmtTime(left); el.className = 'font-mono font-bold text-lg ' + (left <= 60 ? 'text-rose-500' : 'text-slate-700 dark:text-slate-200');
      if (left <= 0) submitExam(true);
    }
    function renderExam() {
      const q = filteredSession[exam.idx], n = filteredSession.length;
      document.getElementById('exBadge').textContent = q.category;
      document.getElementById('exProgress').textContent = `${exam.idx + 1} / ${n}`; document.getElementById('exBar').style.width = (exam.answers.filter(a => a >= 0).length / n * 100) + '%';
      document.getElementById('exTitle').textContent = q.question;
      const opts = document.getElementById('exOptions'); opts.innerHTML = '';
      q.options.forEach((opt, i) => {
        const sel = exam.answers[exam.idx] === i, b = document.createElement('button');
        b.className = 'w-full text-left p-4 rounded-xl border text-sm flex items-center transition ' + (sel ? 'border-indigo-500 dark:border-[#67e8f9] bg-indigo-50 dark:bg-[#0f2233] text-slate-900 dark:text-white' : 'border-slate-200 dark:border-white/15 bg-white dark:bg-[#0f1729] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200');
        b.innerHTML = `<span class="w-6 h-6 rounded-full flex items-center justify-center text-xs mr-3 font-bold ${sel ? 'pbtn' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300'}">${i + 1}</span><span>${opt}</span>`;
        b.onclick = () => { exam.answers[exam.idx] = (exam.answers[exam.idx] === i ? -1 : i); renderExam(); };
        opts.appendChild(b);
      });
      document.getElementById('exPrev').disabled = exam.idx === 0; document.getElementById('exNext').disabled = exam.idx === n - 1;
      document.getElementById('exPalette').innerHTML = exam.answers.map((a, i) => `<button onclick="examJump(${i})" class="w-9 h-9 rounded-lg text-xs font-bold border ${i === exam.idx ? 'ring-2 ring-indigo-500 dark:ring-[#67e8f9] ' : ''}${a >= 0 ? 'pbtn border-transparent' : 'bg-white dark:bg-[#0a1020] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-white/15'}">${i + 1}</button>`).join('');
      applyMathRendering();
    }
    function examGo(d) { exam.idx = Math.min(filteredSession.length - 1, Math.max(0, exam.idx + d)); renderExam(); }
    function examJump(i) { exam.idx = i; renderExam(); }
    function leaveExam() { if (confirm('시험을 중단할까요? 지금까지의 답안은 채점되지 않아요.')) { stopExamTimer(); exam = null; navTo('view-lobby'); } }
    function submitExam(auto) {
      if (!exam) return;
      const blank = exam.answers.filter(a => a < 0).length;
      if (!auto && !confirm(blank ? `아직 답하지 않은 문항이 ${blank}개 있어요. 그래도 제출할까요?` : '제출하고 채점할까요?')) return;
      stopExamTimer();
      sessionLog = filteredSession.map((q, i) => ({ q, picked: exam.answers[i], ok: exam.answers[i] === q.answer }));
      sessionLog.forEach(r => gradeRecord(r.q, r.ok));
      correctCount = sessionLog.filter(r => r.ok).length; currentIndex = 0; currentKeyword = null;
      examMeta = { used: Math.min(exam.limit, (Date.now() - exam.start) / 1000), limit: exam.limit, blank, auto };
      exam = null; showResult('quiz');
    }
    // =====================================================
    // 📒 오답 노트: 복습 단계(1·3·7·14·30일 → 익힘) 작업판 + 문제 카드(가리고 다시 풀기) + 요점 모아보기
    // =====================================================
    const nb = { view: 'card', cat: -1, stage: null, topic: '', q: '', sort: 'recent', n: 20, open: new Set(), pick: {}, undo: null, undoT: 0 };
    const nbRoot = () => document.getElementById('noteContainer');
    const nbDue = (n) => !!n && !n.done && (n.due || dateStr()) <= dateStr();
    const nbStage = (n) => n.done ? SRS_DAYS.length : Math.min(SRS_DAYS.length - 1, n.box || 0);
    const nbCatName = (c) => { const i = catIdx(c); return i < 0 ? c : CATS[i].s; };
    // 주제 이름의 번호·군더더기를 덜어 낸다 (영어 화면은 사전이 원래 이름으로 찾으므로 그대로 둔다)
    const nbTopic = (t) => window.LANG === 'en' ? String(t || '') : String(t || '').replace(/^\d+\.\s*/, '').replace(/ 내부 세부 토픽$/, '').replace(/\s*\([A-Za-z ]+\)$/, '');
    const nbStageName = (s) => s === 'due' ? jW('오늘 복습', 'Due today') : s === SRS_DAYS.length ? jW('익힘', 'Mastered') : jW(`${SRS_DAYS[s]}일 단계`, `${SRS_DAYS[s]}-day step`);
    function setNoteTab(t) { noteTab = t; Object.assign(nb, { cat: -1, stage: null, topic: '', q: '', n: 20 }); renderNoteDOM(); }
    // 탭에 담긴 전체 문제 (거르기 전)
    const nbAll = () => allQuizData.filter(q => noteTab === 'star' ? starredIds.includes(q.id) : wrongNotes[q.id]);
    function noteItems() {
      const key = nb.q.trim().toLowerCase(), last = (q) => (wrongNotes[q.id] || {}).last || 0;
      const list = nbAll().filter(q => {
        const n = wrongNotes[q.id];
        if (nb.cat >= 0 && catIdx(q.category) !== nb.cat) return false;
        if (nb.topic && q.topic !== nb.topic) return false;
        if (nb.stage !== null && noteTab === 'wrong' && !(nb.stage === 'due' ? nbDue(n) : nbStage(n) === nb.stage)) return false;
        return !key || [q.question, q.topic, q.category, (n || {}).memo].concat(q.options).join(' ').toLowerCase().includes(key);
      });
      const due = (q) => { const n = wrongNotes[q.id]; return !n || n.done ? '9999' : n.due || dateStr(); };
      return list.sort((a, b) => nb.sort === 'wrong' ? ((wrongNotes[b.id] || {}).wrong || 0) - ((wrongNotes[a.id] || {}).wrong || 0) || last(b) - last(a)
        : nb.sort === 'due' ? due(a).localeCompare(due(b)) || last(b) - last(a) : last(b) - last(a));
    }
    // 맨 위 작업판: 단계별 개수, 앞으로 7일 복습량, 되풀이해 틀린 주제
    function nbBoard() {
      const rows = allQuizData.filter(q => wrongNotes[q.id]).map(q => ({ q, n: wrongNotes[q.id] })), today = dateStr();
      if (!rows.length) return '';
      const due = rows.filter(r => nbDue(r.n)).length, cnt = [0, 0, 0, 0, 0, 0]; rows.forEach(r => cnt[nbStage(r.n)]++);
      const days = [0, 1, 2, 3, 4, 5, 6].map(k => { const d = addDays(today, k); return { d, n: rows.filter(r => !r.n.done && (k ? r.n.due === d : nbDue(r.n))).length }; }), max = Math.max(1, ...days.map(x => x.n));
      const tp = {}; rows.forEach(r => { if (!r.n.done && r.q.topic) tp[r.q.topic] = (tp[r.q.topic] || 0) + (r.n.wrong || 0); });
      const hot = Object.entries(tp).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const step = (s) => `<button type="button" class="nb-step${s === SRS_DAYS.length ? ' end' : ''}" data-a="stage" data-v="${s}" aria-pressed="${nb.stage === s}" style="--k:${s / SRS_DAYS.length}" ${cnt[s] ? '' : 'data-zero'}><i><b>${cnt[s]}</b></i><span>${s === SRS_DAYS.length ? jW('익힘', 'Done') : jW(SRS_DAYS[s] + '일', SRS_DAYS[s] + 'd')}</span></button>`;
      return `<section class="an-card nb-board">
        <div class="nb-top"><button type="button" class="nb-due" data-a="stage" data-v="due" aria-pressed="${nb.stage === 'due'}"><small>${jW('오늘 복습', 'Due today')}</small><b>${due}</b></button>
          <button type="button" class="an-btn solid" data-a="srs" ${due ? '' : 'disabled'}>${due ? jW('복습 시작', 'Start review') : jW('오늘 복습 완료', 'All caught up')}</button></div>
        <div class="nb-line" role="group" aria-label="${jW('복습 단계', 'Review steps')}">${[0, 1, 2, 3, 4, 5].map(step).join('')}</div>
        <div class="nb-sub"><h3>${jW('7일 복습 일정', 'Next 7 days')}</h3><div class="nb-cal">${days.map((x, k) => `<div><em>${x.n || ''}</em><i style="height:${x.n ? Math.max(8, Math.round(x.n / max * 100)) : 0}%"></i><span>${k ? dMd(x.d) : jW('오늘', 'Today')}</span></div>`).join('')}</div></div>
        ${hot.length ? `<div class="nb-sub"><h3>${jW('반복 오답 주제', 'Repeated misses')}</h3><div class="an-chips wrap">${hot.map(([t, n]) => `<button type="button" data-a="topic" data-v="${escH(t)}" aria-pressed="${nb.topic === t}">${escH(nbTopic(t))}<em>${n}</em></button>`).join('')}</div></div>` : ''}</section>`;
    }
    function renderNoteDOM() {
      const root = nbRoot(), all = nbAll(), wc = allQuizData.filter(q => wrongNotes[q.id]).length, sc = allQuizData.filter(q => starredIds.includes(q.id)).length;
      if (!allQuizData.length) { root.innerHTML = `<p class="an-empty">${jW('문제를 불러오는 중', 'Loading questions')}</p>`; return; }
      const cats = [...new Set(all.map(q => catIdx(q.category)))].filter(i => i >= 0).sort();
      const tab = (v, ko, en, n) => `<button type="button" data-a="tab" data-v="${v}" aria-pressed="${noteTab === v}">${jW(ko, en)}<em>${n}</em></button>`;
      const opt = (v, ko, en) => `<option value="${v}" ${nb.sort === v ? 'selected' : ''}>${jW(ko, en)}</option>`;
      const filt = nb.stage !== null && noteTab === 'wrong' ? [nbStageName(nb.stage), 'stage'] : null;
      root.innerHTML = `<div class="an-seg">${tab('wrong', '틀린 문제', 'Missed', wc)}${tab('star', '즐겨찾기', 'Starred', sc)}</div>`
        + (noteTab === 'wrong' ? nbBoard() : '')
        + (all.length ? `<div class="nb-tools"><div class="an-chips">${[[-1, jW('전체', 'All')]].concat(cats.map(i => [i, nbCatName(RING_CATS[i][0])])).map(([i, t]) => `<button type="button" data-a="cat" data-v="${i}" aria-pressed="${nb.cat === i}">${t}</button>`).join('')}</div>
          <div class="nb-find"><input type="search" id="nbQ" value="${escH(nb.q)}" placeholder="${jW('문제·주제·메모 검색', 'Search questions, topics, notes')}" aria-label="${jW('노트 검색', 'Search notes')}"><select id="nbSort" aria-label="${jW('정렬', 'Sort')}">${opt('recent', '최근 순', 'Latest')}${opt('wrong', '많이 틀린 순', 'Most missed')}${opt('due', '복습 임박 순', 'Due first')}</select></div>
          <div class="nb-bar"><div class="an-seg mini">${[['card', '문제', 'Cards'], ['sum', '요점', 'Key points']].map(([v, ko, en]) => `<button type="button" data-a="view" data-v="${v}" aria-pressed="${nb.view === v}">${jW(ko, en)}</button>`).join('')}</div>
            ${filt ? `<button type="button" class="nb-filt" data-a="clear" data-v="${filt[1]}">${filt[0]} ✕</button>` : ''}${nb.topic ? `<button type="button" class="nb-filt" data-a="clear" data-v="topic">${escH(nbTopic(nb.topic))} ✕</button>` : ''}</div></div>` : '')
        + '<div id="nbList"></div>';
      nbList();
    }
    function nbCard(q) {
      const n = wrongNotes[q.id], open = nb.open.has(q.id), pick = nb.pick[q.id], id = escH(q.id), star = starredIds.includes(q.id);
      const label = !n ? '' : n.done ? jW('익힘', 'Mastered') : nbDue(n) ? jW('오늘 복습', 'Due today') : (() => { const d = Math.round((Date.parse(n.due) - Date.parse(dateStr())) / 864e5); return jW(d === 1 ? '내일 복습' : `${d}일 뒤 복습`, d === 1 ? 'Due tomorrow' : `Due in ${d} days`); })();
      const lv = !n ? 0 : n.done ? 5 : n.box || 0;
      let body = '';
      if (open) {
        const shown = pick !== undefined;
        body = `<div class="nb-body"><ol class="nb-opts">${q.options.map((o, i) => `<li><button type="button" data-a="pick" data-v="${i}" ${shown ? 'disabled' : ''} class="${shown && i === q.answer ? 'ok' : shown && i === pick ? 'no' : ''}"><i>${i + 1}</i><span>${o}</span></button></li>`).join('')}</ol>
          ${shown ? `${pick >= 0 ? `<p class="nb-res ${pick === q.answer ? 'ok' : 'no'}">${pick === q.answer ? jW('정답', 'Correct') : jW('오답', 'Incorrect')}</p>` : ''}${explainHtml(q, pick, false)}${theoryLinkHtml(q)}` : `<button type="button" class="an-link" data-a="reveal">${jW('정답 바로 보기', 'Show answer')}</button>`}
          ${n && noteTab === 'wrong' ? `<textarea data-memo="${id}" rows="2" maxlength="300" placeholder="${jW('메모: 헷갈린 이유, 외울 점', 'Note: why you missed it')}">${escH(n.memo || '')}</textarea>` : ''}
          <div class="nb-acts">${shown ? `<button type="button" class="an-link" data-a="hide">${jW('다시 가리기', 'Hide answer')}</button>` : '<span></span>'}${noteTab === 'wrong' ? `<button type="button" class="an-link del" data-a="del">${jW('노트에서 삭제', 'Remove')}</button>` : ''}</div></div>`;
      }
      return `<article class="an-card nb-item${open ? ' open' : ''}" data-id="${id}">
        <button type="button" class="nb-head" data-a="open" aria-expanded="${open}"><span class="nb-meta"><b style="--c:var(--cat${Math.max(0, catIdx(q.category))})">${nbCatName(q.category)}</b><span>${escH(nbTopic(q.topic))}</span></span><span class="nb-q">${q.question}</span>
          ${n ? `<span class="nb-foot"><span class="nb-dots" role="img" aria-label="${jW('복습 단계', 'Step')} ${lv}/5">${[0, 1, 2, 3, 4].map(i => `<i${i < lv ? ' class="on"' : ''}></i>`).join('')}</span><span class="${nbDue(n) ? 'due' : ''}">${label}</span><span>${jW(`틀림 ${n.wrong || 0} · 맞힘 ${n.right || 0}`, `Missed ${n.wrong || 0} · Right ${n.right || 0}`)}</span>${!open && n.memo ? `<span class="memo">${jW('메모', 'Note')}</span>` : ''}</span>` : ''}</button>
        <button type="button" class="nb-star" data-a="star" aria-pressed="${star}" aria-label="${jW('즐겨찾기', 'Star')}">${star ? '★' : '☆'}</button>${body}</article>`;
    }
    // 요점 모아보기: 해설의 '기억 포인트'(없으면 정답)와 내 메모만 과목별로
    function nbSummary(items) {
      const by = {}; items.forEach(q => { (by[q.category] || (by[q.category] = [])).push(q); });
      return `<section class="an-card nb-sum" id="nbSum">${Object.entries(by).sort((a, b) => catIdx(a[0]) - catIdx(b[0])).map(([c, qs]) => `<h3 style="--c:var(--cat${Math.max(0, catIdx(c))})">${nbCatName(c)}</h3><ul>${qs.map(q => { const k = parseExp(q.explanation).k, memo = (wrongNotes[q.id] || {}).memo; return `<li><b>${escH(nbTopic(q.topic))}</b><p>${k ? escH(k) : q.options[q.answer]}</p>${memo ? `<p class="m">${escH(memo)}</p>` : ''}</li>`; }).join('')}</ul>`).join('')}</section>
        <button type="button" class="an-btn wide" data-a="print">${jW('요점 인쇄 · PDF 저장', 'Print or save as PDF')}</button>`;
    }
    function nbList() {
      const box = document.getElementById('nbList'); if (!box) return;
      const items = noteItems(), all = nbAll();
      const undo = nb.undo ? `<div class="nb-undo" role="status"><span>${jW('노트에서 삭제', 'Removed')}</span><button type="button" data-a="undo">${jW('되돌리기', 'Undo')}</button></div>` : '';
      if (!items.length) {
        box.innerHTML = `<div class="an-card an-empty">${all.length ? jW('조건에 맞는 문제 없음', 'No matching questions') : noteTab === 'wrong' ? jW('틀린 문제 없음. 문제를 풀면 오답이 자동으로 저장', 'Nothing missed yet. Wrong answers are saved automatically') : jW('즐겨찾기 없음. 문제 풀이의 ☆로 추가', 'No starred questions. Tap ☆ while solving')}${all.length ? '' : `<button type="button" class="an-btn solid" data-a="new">${jW('문제 풀기', 'Start a quiz')}</button>`}</div>` + undo; return;
      }
      const size = Math.min(items.length, 20);
      box.innerHTML = `<button type="button" class="an-btn solid wide" data-a="practice">${jW(`이 목록 풀기 · ${size}문항`, `Practice this list · ${size}`)}</button>`
        + (nb.view === 'sum' ? nbSummary(items) : items.slice(0, nb.n).map(nbCard).join('') + (items.length > nb.n ? `<button type="button" class="an-btn wide" data-a="more">${jW(`더 보기 · ${items.length - nb.n}문제 남음`, `Show more · ${items.length - nb.n} left`)}</button>` : '')) + undo;
      applyMathRendering();
    }
    // 카드 하나만 다시 그린다 (목록 전체를 다시 그리면 읽던 자리가 흔들린다)
    function nbRedraw(id) { const el = [...nbRoot().querySelectorAll('.nb-item')].find(x => x.dataset.id === id), q = allQuizData.find(x => x.id === id); if (!el || !q) return; el.outerHTML = nbCard(q); applyMathRendering(); }
    function nbAnswer(id, idx) {
      const q = allQuizData.find(x => x.id === id); if (!q) return;
      const wasDue = nbDue(wrongNotes[id]), counted = (reviewCtx && reviewCtx.ref === filteredSession) || (mixReview && mixReview.ref === filteredSession && mixReview.ids.has(id));
      nb.pick[id] = idx; gradeRecord(q, idx === q.answer); if (wasDue && !counted) srsCount();
      nbRedraw(id);
      const board = nbRoot().querySelector('.nb-board'); if (board) board.outerHTML = nbBoard();
    }
    function nbPrint() {
      const src = document.getElementById('nbSum'); if (!src) return;
      const sheet = document.createElement('div'); sheet.id = 'nbPrint'; sheet.innerHTML = `<h1>${jW('반도체 새김 · 오답 요점', 'Semicarve · Key points')} (${dateStr()})</h1>${src.innerHTML}`;
      document.body.appendChild(sheet); document.body.classList.add('nb-printing');
      const done = () => { document.body.classList.remove('nb-printing'); sheet.remove(); window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done); window.print();
    }
    document.getElementById('noteContainer').addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a, v = b.dataset.v, card = b.closest('.nb-item'), id = card && card.dataset.id;
      if (a === 'tab') setNoteTab(v);
      else if (a === 'view') { nb.view = v; renderNoteDOM(); }
      else if (a === 'cat') { nb.cat = +v; nb.n = 20; renderNoteDOM(); }
      else if (a === 'stage') { const s = v === 'due' ? 'due' : +v; noteTab = 'wrong'; nb.stage = nb.stage === s ? null : s; nb.n = 20; renderNoteDOM(); }
      else if (a === 'topic') { nb.topic = nb.topic === v ? '' : v; nb.cat = -1; nb.n = 20; renderNoteDOM(); }
      else if (a === 'clear') { if (v === 'stage') nb.stage = null; else nb.topic = ''; renderNoteDOM(); }
      else if (a === 'srs') srsStart();
      else if (a === 'new') openSetup('quiz');
      else if (a === 'practice') practiceNotes();
      else if (a === 'more') { nb.n += 20; nbList(); }
      else if (a === 'print') nbPrint();
      else if (a === 'undo') { const u = nb.undo; if (u) { wrongNotes[u.id] = u.note; markGone('w', u.id, false); saveWrong(); nb.undo = null; renderNoteDOM(); } }
      else if (a === 'open') { nb.open.has(id) ? nb.open.delete(id) : (nb.open.add(id), delete nb.pick[id]); nbRedraw(id); }
      else if (a === 'pick') nbAnswer(id, +v);
      else if (a === 'reveal') { nb.pick[id] = -1; nbRedraw(id); }
      else if (a === 'hide') { delete nb.pick[id]; nbRedraw(id); }
      else if (a === 'star') { const had = starredIds.includes(id); starredIds = had ? starredIds.filter(x => x !== id) : starredIds.concat(id); markGone('s', id, had); localStorage.setItem('semiCbtStarred', JSON.stringify(starredIds)); renderNoteDOM(); }
      else if (a === 'del') removeNote(id);
    });
    document.getElementById('noteContainer').addEventListener('input', (e) => {
      if (e.target.id === 'nbQ') { nb.q = e.target.value; nb.n = 20; nbList(); return; }
      if (e.target.id === 'nbSort') { nb.sort = e.target.value; nbList(); return; }
      const id = e.target.dataset && e.target.dataset.memo; if (!id || !wrongNotes[id]) return;
      wrongNotes[id].memo = e.target.value; saveWrong();
    });
    function removeNote(id) {
      if (!wrongNotes[id]) return;
      nb.undo = { id, note: wrongNotes[id] }; delete wrongNotes[id]; markGone('w', id, true); saveWrong(); renderNoteDOM();
      clearTimeout(nb.undoT); nb.undoT = setTimeout(() => { nb.undo = null; const el = nbRoot().querySelector('.nb-undo'); if (el) el.remove(); }, 6000);
    }
    function practiceNotes() {
      const items = noteItems(); if (!items.length) return;
      quizFrom(items.slice(0, 20));
    }
    // 고른 문제 묶음으로 바로 풀기
    function quizFrom(list) {
      if (!list.length) return;
      filteredSession = list.slice().sort(() => Math.random() - 0.5); reviewCtx = null; mixReview = null;
      currentKeyword = null; currentIndex = 0; correctCount = 0; sessionLog = []; currentMode = 'quiz'; navTo('view-quiz'); renderQuiz();
    }
    // 방금 푼 세션에서 틀린 문제만 다시 풀기
    function retryWrong() {
      const wrong = sessionLog.filter(r => r && !r.ok).map(r => r.q); if (!wrong.length) return;
      filteredSession = wrong.sort(() => Math.random() - 0.5);
      currentIndex = 0; correctCount = 0; sessionLog = []; currentMode = 'quiz'; navTo('view-quiz'); renderQuiz();
    }
    // 결과 화면 아래쪽. 문제: 영역별 정답률·약한 영역·이어 볼 이론 / 면접: 질문마다 빠뜨린 핵심어·이어 볼 이론
    const rsTheories = (qs) => { const seen = new Set(), ths = []; qs.forEach(q => { const t = theoryFor(q); if (t && !seen.has(t.id)) { seen.add(t.id); ths.push(t); } });
      return ths.length ? `<h3 class="rs-t2">다시 볼 이론</h3><div class="rs-ths">${ths.slice(0, 3).map(t => `<button type="button" onclick="openTheory('${t.id}')"><span>${escH(t.title)}</span><i aria-hidden="true"></i></button>`).join('')}</div>` : ''; };
    function renderInsight(mode) {
      const box = document.getElementById('resultInsight'); if (!box) return;
      if (mode === 'interview') {
        const rows = ivLogFor === filteredSession ? ivLog.filter(Boolean) : [], o = ivGet();
        box.classList.toggle('hidden', !rows.length); if (!rows.length) { box.innerHTML = ''; return; }
        box.innerHTML = `<h3>질문별 돌아보기</h3><ol class="rs-qs">${rows.map(r => { const ks = r.q.key_points || [], rt = o[r.q.id]?.[0], miss = ks.filter((k, x) => !r.hit.includes(x));
          return `<li><p>${escH(r.q.question)}</p><div>${rt ? `<em class="${rt === 1 ? 'no' : 'ok'}">${rt === 1 ? '다시 연습' : '말할 수 있음'}</em>` : ''}${r.sec ? `<span>${ivSec(r.sec)}</span>` : ''}${r.chk ? `<span>핵심어 ${r.hit.length}/${ks.length}</span>` : ''}</div>${r.chk && miss.length ? `<div class="ms"><b>빠뜨린 핵심어</b>${miss.map(k => `<i>${escH(k)}</i>`).join('')}</div>` : ''}</li>`; }).join('')}</ol>`
          + rsTheories(rows.filter(r => o[r.q.id]?.[0] === 1 || (r.chk && r.hit.length < (r.q.key_points || []).length)).map(r => r.q));
        applyMathRendering(); return;
      }
      const rows = sessionLog.filter(Boolean);
      if (!rows.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
      const by = {};
      rows.forEach(r => { const c = r.q.category || '기타', o = by[c] || (by[c] = { n: 0, ok: 0 }); o.n++; if (r.ok) o.ok++; });
      const cats = Object.keys(by).sort((x, y) => by[x].ok / by[x].n - by[y].ok / by[y].n || by[y].n - by[x].n);
      const weak = cats.find(c => by[c].n >= 2 && by[c].ok < by[c].n);
      box.innerHTML = `<h3>영역별 결과</h3><div class="rs-bars">${cats.map(c => { const o = by[c], pct = Math.round(o.ok / o.n * 100); return `<div><p><b>${escH(c)}</b>${c === weak && cats.length > 1 ? '<em>보충 필요</em>' : ''}<span>${o.ok}/${o.n}</span></p><div class="bar ${pct >= 80 ? 'ok' : pct >= 50 ? 'md' : 'no'}"><i style="width:${pct}%"></i></div></div>`; }).join('')}</div>`
        + rsTheories(rows.filter(r => !r.ok).map(r => r.q)) + (rows.length < 10 ? '<p class="rs-note">문제 수가 적어 참고용</p>' : '');
      box.classList.remove('hidden');
    }
    function renderReview() {
      const box = document.getElementById('resultReview'), list = document.getElementById('reviewList'), rows = sessionLog.filter(Boolean), bad = rows.filter(r => !r.ok).length;
      if (!rows.length) { box.classList.add('hidden'); return; }
      box.classList.remove('hidden');
      const tab = document.getElementById('reviewTabs'); tab.classList.toggle('hidden', !bad || bad === rows.length);
      tab.innerHTML = `<button type="button" data-rf="all" aria-pressed="true">전체 ${rows.length}</button><button type="button" data-rf="no" aria-pressed="false">틀린 문제 ${bad}</button>`; list.classList.remove('only');
      list.innerHTML = rows.map((r, i) => {
        const q = r.q;
        return `<div class="rv ${r.ok ? 'ok' : r.picked < 0 ? 'na' : 'no'}" id="rvw-${i}"><button type="button" data-rv="${i}" aria-expanded="false"><b>${i + 1}</b><span>${escH(q.question)}</span><i aria-hidden="true"></i></button>
          <div id="rv-${i}" class="rv-b hidden"><p class="q">${escH(q.question)}</p><p class="${r.ok ? 'g' : 'r'}">내 답: ${r.picked < 0 ? '미응답' : (r.picked + 1) + '번 · ' + escH(q.options[r.picked])}</p>${r.ok ? '' : `<p class="g">정답: ${q.answer + 1}번 · ${escH(q.options[q.answer])}</p>`}${explainHtml(q, r.picked)}${theoryLinkHtml(q)}</div></div>`;
      }).join('');
      applyMathRendering();
    }
    function rvOpen(i, on) { const b = document.getElementById('rv-' + i); if (!b) return; const show = on == null ? b.classList.contains('hidden') : on; b.classList.toggle('hidden', !show); b.parentNode.querySelector('[data-rv]').setAttribute('aria-expanded', show); }
    document.getElementById('reviewList').addEventListener('click', (e) => { const b = e.target.closest('[data-rv]'); if (b) rvOpen(b.dataset.rv); });
    document.getElementById('reviewTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-rf]'); if (!b) return; document.getElementById('reviewList').classList.toggle('only', b.dataset.rf === 'no'); document.querySelectorAll('#reviewTabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    // 웨이퍼 맵의 칸을 누르면 그 문제의 해설을 연다
    const wmGo = (e) => { const d = e.target.closest('[data-die]'); if (!d || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); document.getElementById('reviewList').classList.remove('only'); document.querySelectorAll('#reviewTabs button').forEach(x => x.setAttribute('aria-pressed', x.dataset.rf === 'all')); rvOpen(d.dataset.die, true); document.getElementById('rvw-' + d.dataset.die).scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    document.getElementById('resultHero').addEventListener('click', wmGo); document.getElementById('resultHero').addEventListener('keydown', wmGo);
    function toggleStar() {
      const id = filteredSession[currentIndex].id; const s = document.getElementById('starBtn');
      markGone('s', id, starredIds.includes(id));
      if(starredIds.includes(id)) { starredIds = starredIds.filter(x=>x!==id); s.innerText="☆"; s.className="text-3xl text-slate-300 dark:text-slate-600"; } else { starredIds.push(id); s.innerText="★"; s.className="text-3xl text-amber-400"; }
      localStorage.setItem('semiCbtStarred', JSON.stringify(starredIds));
    }

    // =====================================================
    // ◉ 새김 웨이퍼: 출석(학습 완료 후)할 때마다 회로가 하나씩 새겨져요
    // =====================================================
    const DAILY_GOAL = 5, WAFER_KEY = 'semiCbtWafer', TODAY_KEY = 'semiCbtToday';
    let attendDays = []; try { attendDays = (JSON.parse(localStorage.getItem(WAFER_KEY)) || {}).days || []; } catch (e) {}
    let attendBusy = false;
    const pad2 = (n) => String(n).padStart(2, '0');
    const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    function saveAttend() { try { localStorage.setItem(WAFER_KEY, JSON.stringify({ days: attendDays })); } catch (e) {} }
    function todayData() { let t = null; try { t = JSON.parse(localStorage.getItem(TODAY_KEY)); } catch (e) {} const d = dateStr(); return (t && t.date === d) ? t : { date: d, pts: 0, theories: [] }; }
    // 오늘의 학습 점수: 문제 1개 +1 · 면접 문항 확인 +1 · 이론 1개 읽기 +2 (목표 5점). 심화 이론·직무 체험은 점수에 넣지 않는다
    function addPoints(n, theoryId, meta) {
      const t = todayData();
      if (theoryId) { if (t.theories.includes(theoryId)) return; t.theories.push(theoryId); }
      else if (meta && meta.id) { const key = meta.k + ':' + meta.id; t.items = t.items || []; if (t.items.includes(key)) return; t.items.push(key); }   // 같은 문제·면접은 하루 한 번만 점수 (서버 규칙과 같음)
      t.pts += n; try { localStorage.setItem(TODAY_KEY, JSON.stringify(t)); } catch (e) {}
      if (meta && typeof logStudy === 'function') logStudy(meta.k, meta.cat, meta.label);
      
    }
    // =====================================================
    // 웨이퍼 한 장 = 출석 30일. 칩(다이) 하나가 하루이고, 회로선 색은 그날 가장 많이 공부한 과목이다.
    // 단계는 셋: 기초 → 푸른 웨이퍼(10일~, 테두리 푸른빛) → 프리즘 웨이퍼(20일~, 테두리 무지갯빛). 30일을 채우면 다음 출석부터 새 웨이퍼.
    // =====================================================
    const STAGES = [['Seed Wafer', '기초 웨이퍼'], ['Blue Wafer', '푸른 웨이퍼'], ['Prism Wafer', '프리즘 웨이퍼']];
    const stageOf = (dm) => dm >= 20 ? 3 : dm >= 10 ? 2 : 1;
    function waferInfo(N) {
      const m = N === 0 ? 0 : Math.floor((N - 1) / 30), dm = N - m * 30, level = stageOf(dm);
      const next = dm >= 30 ? '다음 출석에 새 웨이퍼' : dm < 10 ? `${10 - dm}일 후 푸른 웨이퍼` : dm < 20 ? `${20 - dm}일 후 프리즘 웨이퍼` : `${30 - dm}일 후 웨이퍼 완성`;
      return { m, dm, level, name: STAGES[level - 1], next, collected: Math.floor(N / 30) };
    }
    const LINE_W3 = [2.1, 1.7, 1.4];   // 단계가 오를수록 회로선이 조금 가늘어진다
    function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    // 웨이퍼 위의 칩(다이) 격자 + 각 칩에 새겨질 회로 (중심부부터 바깥으로, 위치는 달마다 달라짐). lines[0] 이 기본 회로, 뒤쪽 선은 공정이 미세해질수록 추가로 새겨진다
    const _cellCache = {};
    function waferCells(m) {
      if (_cellCache[m]) return _cellCache[m];
      const rnd = mulberry(7 + m * 13), S = 26, cells = [];
      for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const cx = i * S, cy = j * S, r = Math.hypot(cx, cy); if (r <= 112) cells.push({ cx, cy, r }); }
      const order = cells.map(c => ({ c, k: c.r + rnd() * 22 })).sort((a, b) => a.k - b.k).map(x => x.c);
      order.forEach((c, idx) => {
        const r2 = mulberry(1000 + m * 97 + idx * 31), x0 = c.cx - 9, y0 = c.cy + Math.round(r2() * 14 - 7);
        let x = x0, y = y0, d = `M${x} ${y}`; const steps = 2 + Math.floor(r2() * 2);
        for (let k = 0; k < steps; k++) {
          x = Math.min(c.cx + 9, x + Math.round(6 + r2() * 5)); d += ` H${x}`;
          y = Math.max(c.cy - 9, Math.min(c.cy + 9, y + Math.round((r2() * 2 - 1) * 12))); d += ` V${y}`;
        }
        c.start = [x0, y0]; c.end = [x, y]; c.d = d;
      });
      return (_cellCache[m] = order);
    }
    const dayOfCell = (m, i) => attendDays[m * 30 + i];
    const RING_CATS = [['반도체 기초 이론', '#22d3ee'], ['반도체 소자', '#34d399'], ['반도체 8대 공정', '#a78bfa'], ['차세대 첨단 기술', '#f472b6']];
    function arcPath(r, a0, a1) {
      const pt = (a) => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)];
      const [x0, y0] = pt(a0), [x1, y1] = pt(a1); return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
    }
    // ---------- 날짜별 학습 기록 ----------
    const LOG_KEY = 'semiCbtDayLog';
    const CATS = [{ s: '기초 이론', d: '#22d3ee', l: '#0891b2' }, { s: '소자', d: '#34d399', l: '#059669' }, { s: '8대 공정', d: '#a78bfa', l: '#7c3aed' }, { s: '차세대', d: '#f472b6', l: '#db2777' }];
    let dayLog = {}; try { dayLog = JSON.parse(localStorage.getItem(LOG_KEY)) || {}; } catch (e) {}
    function saveLog() { const ks = Object.keys(dayLog).sort(); while (ks.length > 400) delete dayLog[ks.shift()]; try { localStorage.setItem(LOG_KEY, JSON.stringify(dayLog)); } catch (e) {} }
    function catIdx(name) { name = String(name || ''); const i = RING_CATS.findIndex(c => c[0] === name); if (i >= 0) return i; return /기초/.test(name) ? 0 : /소자/.test(name) ? 1 : /공정/.test(name) ? 2 : /차세대|첨단/.test(name) ? 3 : -1; }
    function logStudy(kind, cat, label) {
      const d = dateStr(), e = dayLog[d] || (dayLog[d] = { w: {}, th: [], q: 0, iv: 0, qt: {} }), key = String(catIdx(cat));
      e.w[key] = (e.w[key] || 0) + (kind === 'th' ? 2 : 1);
      if (kind === 'th') { if (label && !e.th.includes(label) && e.th.length < 12) e.th.push(label); }
      else if (kind === 'q') { e.q++; if (label && (e.qt[label] || Object.keys(e.qt).length < 12)) e.qt[label] = (e.qt[label] || 0) + 1; }
      else e.iv++;
      saveLog();
    }
    // 그날 가장 많이 공부한 과목 (기록이 없으면 null, 과목을 알 수 없으면 -1)
    function dayMain(date) {
      const e = dayLog[date]; if (!e) return null; let best = -1, bw = 0;
      Object.entries(e.w || {}).forEach(([k, w]) => { if (+k >= 0 && w > bw) { bw = w; best = +k; } });
      return best;
    }
    const dayAmt = (e) => e ? (e.th || []).length * 2 + (e.q || 0) + (e.iv || 0) : 0;   // 학습량: 이론 2 · 문제 1 · 면접 1
    const dayLv = (date) => { const n = dayAmt(dayLog[date]); return n >= 16 ? 3 : n >= 8 ? 2 : 1; };
    const dParse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
    const dFmt = (s, o) => dParse(s).toLocaleDateString(window.LANG === 'en' ? 'en-US' : 'ko-KR', o);
    const dMd = (s) => s.slice(5).split('-').map(Number).join('/');
    const dShift = (s, n) => { const d = dParse(s); d.setDate(d.getDate() + n); return dateStr(d); };
    // 오늘 아직 새기지 않았어도 어제까지 이어졌으면 연속은 살아 있다
    function streakNow() { const s = new Set(attendDays); let d = dateStr(), n = 0; if (!s.has(d)) d = dShift(d, -1); while (s.has(d)) { n++; d = dShift(d, -1); } return n; }
    function streakBest() { let best = 0, n = 0, prev = ''; attendDays.slice().sort().forEach(d => { if (d === prev) return; n = prev && dShift(prev, 1) === d ? n + 1 : 1; best = Math.max(best, n); prev = d; }); return best; }

    let _gid = 0;
    const isDark = () => document.documentElement.classList.contains('dark');
    function dayCol(date, dk, u) { const m = dayMain(date); return m === null ? `url(#prism${u || ''})` : m < 0 ? '#94a3b8' : CATS[m][dk ? 'd' : 'l']; }
    // 하루 한 칸을 크게: 웨이퍼의 그 칸에 새겨진 회로와 같은 선. 아직 새기지 않은 오늘은 점수만큼만 그려진다
    function dayDie(date, prog) {
      const a = lgOfDate(date), n = waferInfo(attendDays.length), m = a ? a.m : n.dm === 30 ? n.m + 1 : n.m, c = waferCells(m)[a ? a.i : n.dm % 30], dk = isDark(), k = dayMain(date), cl = a ? (k === null || k < 0 ? '#94a3b8' : CATS[k][dk ? 'd' : 'l']) : dk ? '#67e8f9' : '#4f46e5', bg = `<path d="${c.d}" fill="none" stroke="${dk ? '#64748b' : '#8da0b8'}" stroke-opacity="${dk ? .5 : .8}" stroke-width=".8"/>`;
      return `<svg class="die" viewBox="${c.cx - 12.5} ${c.cy - 12.5} 25 25" aria-hidden="true"><rect class="p" x="${c.cx - 12}" y="${c.cy - 12}" width="24" height="24" rx="2.4"/>${a ? `<rect x="${c.cx - 12}" y="${c.cy - 12}" width="24" height="24" rx="2.4" fill="${cl}" fill-opacity=".12"/><path class="gl" d="${c.d}" stroke="${cl}"/><path class="ln" d="${c.d}" stroke="${cl}"/><circle cx="${c.end[0]}" cy="${c.end[1]}" r="1.5" fill="${cl}"/>` : bg + (prog ? `<path class="ln" d="${c.d}" pathLength="100" stroke-dasharray="${Math.round(prog * 100)} 100" stroke="${cl}"/>` : '')}</svg>`;
    }
    // info: waferInfo() 결과. o.lvl: 패턴 레벨(기본 info.level) / o.fresh: 막 붙는 단계(2·3) / o.earned: 새겨 둔 칸 수(기본 info.dm) / o.u: id 꼬리표 / o.sel: 선택된 칸 / o.still: 깜빡임 없음 / o.days: 칸마다 연결된 날짜 / o.prog: 다음 칸의 회로선이 그려진 정도(0~1) / o.mini: 작은 그림
    function waferSVG(info, o = {}) {
      const u = o.u || '_' + (++_gid), earned = o.earned != null ? o.earned : info.dm, cells = waferCells(info.m), lvl = o.lvl != null ? o.lvl : info.level, dk = isDark();
      const days = o.days || attendDays.slice(info.m * 30, info.m * 30 + 30), col = (i) => dayCol(days[i], dk, u), nl = lvl, lw = LINE_W3[lvl - 1], gf = o.lite ? '' : ` filter="url(#glow${u})"`;
      const max = Math.max(1, ...RING_CATS.map(([k2]) => (stats.cats[k2] || { t: 0 }).t));
      let h = `<svg viewBox="-163 -163 326 326" class="w-full h-full" role="img" aria-label="나의 학습 웨이퍼 ${STAGES[lvl - 1][1]} 단계 ${earned}/30"><defs>
        <radialGradient id="wBase${u}" cx="35%" cy="30%" r="85%">${dk ? '<stop offset="0" stop-color="#3d4968"/><stop offset=".55" stop-color="#1b2542"/><stop offset="1" stop-color="#0b1122"/>' : '<stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#dbe3ee"/><stop offset="1" stop-color="#a3b3c9"/>'}</radialGradient>
        <linearGradient id="prism${u}" gradientUnits="userSpaceOnUse" x1="-120" y1="-120" x2="120" y2="120">${dk ? '<stop offset="0" stop-color="#67e8f9"/><stop offset=".5" stop-color="#a78bfa"/><stop offset="1" stop-color="#f472b6"/>' : '<stop offset="0" stop-color="#0891b2"/><stop offset=".5" stop-color="#6d28d9"/><stop offset="1" stop-color="#db2777"/>'}</linearGradient>
        <linearGradient id="blue${u}" gradientUnits="userSpaceOnUse" x1="-130" y1="-130" x2="130" y2="130">${dk ? '<stop offset="0" stop-color="#bae6fd"/><stop offset=".5" stop-color="#38bdf8"/><stop offset="1" stop-color="#3b82f6"/>' : '<stop offset="0" stop-color="#38bdf8"/><stop offset=".5" stop-color="#0ea5e9"/><stop offset="1" stop-color="#2563eb"/>'}</linearGradient>
        <linearGradient id="rainbow${u}" gradientUnits="userSpaceOnUse" x1="-130" y1="-130" x2="130" y2="130">${dk ? '<stop offset="0" stop-color="#67e8f9"/><stop offset=".25" stop-color="#6ee7b7"/><stop offset=".5" stop-color="#fcd34d"/><stop offset=".75" stop-color="#fda4af"/><stop offset="1" stop-color="#c4b5fd"/>' : '<stop offset="0" stop-color="#06b6d4"/><stop offset=".25" stop-color="#10b981"/><stop offset=".5" stop-color="#f59e0b"/><stop offset=".75" stop-color="#f43f5e"/><stop offset="1" stop-color="#a78bfa"/>'}</linearGradient>
        <clipPath id="wClip${u}"><circle r="138"/></clipPath><linearGradient id="sheenG${u}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="${dk ? .13 : .7}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <filter id="glow${u}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
      RING_CATS.forEach(([k2, c], i) => { const op = (.2 + .8 * ((stats.cats[k2] || { t: 0 }).t / max)).toFixed(2); h += `<path d="${arcPath(155, -90 + i * 360 / RING_CATS.length + 5, -90 + (i + 1) * 360 / RING_CATS.length - 5)}" fill="none" stroke="${c}" stroke-opacity="${op}" stroke-width="4" stroke-linecap="round"/>`; });
      h += `<circle r="140" fill="url(#wBase${u})" stroke="#94a3b8" stroke-opacity=".5"/><circle r="134" fill="none" stroke="${dk ? '#fff' : '#64748b'}" stroke-opacity="${dk ? .06 : .18}"/>`;
      if (lvl >= 2) {   // 2단계: 푸른빛 / 3단계: 무지갯빛 (테두리 빛 + 안쪽 가는 선). 막 바뀐 날은 서서히 나타난다
        const g = lvl >= 3 ? `url(#rainbow${u})` : `url(#blue${u})`;
        h += `<g class="${o.fresh === lvl ? 'wf-pop' : ''}"><circle r="124" fill="none" stroke="${g}" stroke-opacity="${lvl >= 3 ? .5 : .4}" stroke-width=".8"/><circle r="140" fill="none" stroke="${g}" stroke-width="${lvl >= 3 ? 2.4 : 2}"${gf}/>${lvl >= 3 ? `<circle r="147" fill="none" stroke="${g}" stroke-opacity=".3" stroke-width=".7"/>` : ''}</g>`;
      }
      cells.forEach((c, i) => { h += `<rect x="${c.cx - 12}" y="${c.cy - 12}" width="24" height="24" rx="2" ${i < earned ? `fill="${col(i)}" fill-opacity="${dk ? .1 : .13}"` : `fill="${dk ? 'rgba(255,255,255,.015)' : 'rgba(255,255,255,.4)'}"`} stroke="${dk ? 'rgba(148,163,184,.16)' : 'rgba(71,85,105,.22)'}" stroke-width=".6"/>`; });
      for (let i = earned; i < 30 && i < cells.length; i++) h += `<path d="${cells[i].d}" fill="none" stroke="${dk ? '#64748b' : '#8da0b8'}" stroke-opacity="${dk ? .38 : .85}" stroke-width="1"/>`;
      if (o.prog && cells[earned]) { const c = cells[earned], ac = dk ? '#67e8f9' : '#4f46e5'; h += `<g class="wf-nx${o.prog >= 1 ? ' full' : ''}"><rect x="${c.cx - 12}" y="${c.cy - 12}" width="24" height="24" rx="2" fill="${ac}" fill-opacity=".1" stroke="${ac}" stroke-opacity=".55" stroke-width=".9"/><path d="${c.d}" pathLength="100" stroke-dasharray="${Math.round(o.prog * 100)} 100" fill="none" stroke="${ac}" stroke-width="1.7" stroke-linejoin="round"/></g>`; }
      if (lvl >= 3) for (let i = 0; i < earned - 1; i++) { const a = cells[i].end, b = cells[i + 1].start; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 70) continue; h += `<path d="M${a[0]} ${a[1]} H${b[0]} V${b[1]}" fill="none" stroke="${col(i)}" stroke-opacity=".5" stroke-width=".9" stroke-dasharray="2 2"/>`; }
      for (let i = 0; i < earned && i < cells.length; i++) {
        const c = cells[i], cl = col(i);
        h += `<path ${i === earned - 1 && !o.still ? 'class="wafer-latest"' : ''} d="${c.d}" fill="none" stroke="${cl}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"${gf}/>`
          + `<circle class="dw" cx="${c.end[0]}" cy="${c.end[1]}" r="${Math.max(1.2, lw * .9).toFixed(1)}" fill="${cl}"/>`;
      }
      if (o.sel != null && cells[o.sel]) { const c = cells[o.sel]; h += `<rect x="${c.cx - 14}" y="${c.cy - 14}" width="28" height="28" rx="3" fill="none" stroke="${dk ? '#fff' : '#0f172a'}" stroke-width="1.8"/>`; }
      h += `<circle class="nt" cx="0" cy="140" r="7" fill="${dk ? '#0b1226' : '#f1f5fb'}"/>${o.fx ? `<g id="waferFx${u}" style="pointer-events:none"></g>` : ''}</svg>`;
      return h;
    }
    // 눌린 위치에서 가장 가까운 새긴 칸 번호 (칸이 작아도 눌리도록 가까운 칸을 고른다)
    function pickCell(ev, wrap, m, earned) {
      const svg = wrap && wrap.querySelector('svg'); if (!svg || !ev || ev.clientX == null || (!ev.clientX && !ev.clientY)) return null;
      const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 326 - 163, y = (ev.clientY - r.top) / r.height * 326 - 163;
      const cells = waferCells(m); let best = null, bd = 20;
      for (let i = 0; i < earned && i < cells.length; i++) { const dd = Math.hypot(cells[i].cx - x, cells[i].cy - y); if (dd < bd) { bd = dd; best = i; } }
      return best;
    }

    // ---------- 홈의 웨이퍼 패널 ----------
    // 홈 맨 위 버튼: 오늘 아직 안 읽은 이론이 있으면 학습 코스로, 아니면 문제로
    function homeGo() {
      const c = pathCur();
      if (!c) return navTo('view-learning', { level: 'home' });
      if (c.doneN < c.total) {
        const byId = new Map(c.flat.map(x => [x.t.id, x]));
        if (c.plan.ids.map(id => byId.get(id)).filter(Boolean).some(x => !pathState.read[x.t.id])) return ptOpen();
      }
      openSetup('quiz');
    }
    // 30일을 10일씩 세 토막으로 나눈 단계 막대
    const wfSteps = (dm) => `<div class="wf-steps" aria-hidden="true">${[0, 10, 20].map((a, i) => `<i class="s${i + 1}"><u style="width:${Math.max(0, Math.min(1, (dm - a) / 10)) * 100}%"></u></i>`).join('')}</div>`;
    function renderWaferPanel() {
      const panel = document.getElementById('waferPanel'); if (!panel) return;
      const N = attendDays.length, base = waferInfo(N), t = todayData(), tk = dateStr(), doneToday = attendDays.includes(tk), ready = t.pts >= DAILY_GOAL, sc = Math.min(DAILY_GOAL, t.pts);
      // 웨이퍼를 다 채운 다음 날부터는 새 웨이퍼를 보여 준다
      const info = base.dm === 30 && !doneToday ? { ...base, m: base.m + 1, dm: 0, level: 1, name: STAGES[0], next: '10일 후 푸른 웨이퍼' } : base;
      const btn = doneToday ? `<p class="wf-done">오늘의 회로 새김 완료</p>`
        : ready ? `<button type="button" onclick="attendToday()" class="wf-btn pbtn hm-dup">오늘의 회로 새기기</button>`
        : `<button type="button" onclick="homeGo()" class="wf-btn hm-skip pbtn">오늘 이어서 학습하기</button>`;
      const st = streakNow(), now = new Date(), mon = dateStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)));
      const week = ['월', '화', '수', '목', '금', '토', '일'].map((w, i) => { const d = dShift(mon, i), on = attendDays.includes(d); return `<span class="${on ? 'on' : ''}${d === tk ? ' now' : ''}"><i></i>${w}</span>`; }).join('');
      const how = doneToday || ready ? '' : `<p class="wf-how"><b>${DAILY_GOAL}점 달성 시 오늘의 회로 새기기</b><span>문제 +1 · 면접 문항 +1 · 이론 읽기 +2</span></p>`;
      // 휴대폰 홈의 네 버튼 그림: 단어 카드 · 트랜지스터 단면 · 정답 체크 · 말풍선 (색은 index.html의 .hw-art)
      const wi = (d) => `<svg class="hw-art" viewBox="0 0 120 50" aria-hidden="true">${d}</svg>`;
      const art = [
        '<rect class="d" x="34" y="4" width="62" height="34" rx="6" transform="rotate(7 65 21)"/><rect class="c" x="22" y="10" width="62" height="34" rx="6"/><text x="53" y="32" text-anchor="middle">ALD</text><circle class="y" cx="84" cy="11" r="4.5"/>',
        '<rect class="d" x="14" y="26" width="92" height="20" rx="3"/><path class="f" d="M20 26h22v6q0 5-5 5H25q-5 0-5-5zM78 26h22v6q0 5-5 5H83q-5 0-5-5z"/><path class="l" d="M40 22h40"/><rect class="c" x="44" y="9" width="32" height="11" rx="2"/><path class="d" d="M31 26V10M89 26V10"/><circle class="y" cx="60" cy="9" r="3.5"/>',
        '<circle class="d" cx="24" cy="9" r="4.5"/><path class="d" d="M36 9h54"/><circle class="a" cx="24" cy="25" r="6"/><path class="k" d="M21 25l2.2 2.2 4-4.4"/><path class="l" d="M36 25h66"/><circle class="d" cx="24" cy="41" r="4.5"/><path class="d" d="M36 41h44"/>',
        '<path class="d" d="M14 6h52a5 5 0 015 5v13a5 5 0 01-5 5H32l-10 8v-8h-8a5 5 0 01-5-5V11a5 5 0 015-5zM20 14h38M20 21h26"/><path class="c" d="M60 18h46a5 5 0 015 5v13a5 5 0 01-5 5h-8v8l-10-8H60a5 5 0 01-5-5V23a5 5 0 015-5z"/><circle class="a" cx="72" cy="30" r="2.6"/><circle class="a" cx="83" cy="30" r="2.6"/><circle class="y" cx="94" cy="30" r="2.6"/>',
      ];
      const win = (k, fn, name, sub) => `<button type="button" class="hw-win hw-k${k}" onclick="${fn}">${wi(art[k])}<b>${name}</b><small>${sub}</small></button>`;
      // 연결선 좌표 = .hw-g 크기(cqw 단위): 가로 100 · 세로 138 (버튼 35 + 간격 3 + 웨이퍼 62 + 간격 3 + 버튼 35)
      const cn = [[24.5, 35, 0], [75.5, 35, 1], [24.5, 103, 2], [75.5, 103, 3]].map(([x, y, k]) => { const nx = 50 + (x < 50 ? -1 : 1) * 19.8, ny = 69 + (y < 69 ? -1 : 1) * 19.8, d = `M${x} ${y}C${x} ${y + (ny - y) * .6} ${nx + (x < 50 ? -6 : 6)} ${ny - (ny - y) * .45} ${nx} ${ny}`;
        return `<path class="ln k${k}" d="${d}"/><path class="fl k${k}" d="${d}"/><circle class="nd k${k}" cx="${nx}" cy="${ny}" r="1.3"/>`; }).join('');
      panel.innerHTML = `<div class="hm-card${ready && !doneToday ? ' hm-ready' : ''} rounded-2xl bg-white/80 border border-slate-200 shadow-sm dark:shadow-none dark:bg-white/[.04] dark:border-white/10 p-5 sm:p-6 h-full flex flex-col">
        <div class="wf-top"><div><p class="wf-no">웨이퍼 #${info.m + 1}</p><p class="wf-nm">${info.name[1]}</p></div><p class="wf-ct"><b id="waferDays">${info.dm}</b><span>/ 30</span></p>${wfSteps(info.dm)}<p class="wf-nx">${info.next}</p></div>
        <div class="wf-body flex-1"><div class="hw"><div class="hw-g"><svg class="hw-cn" viewBox="0 0 100 138" preserveAspectRatio="none" aria-hidden="true">${cn}</svg>
        ${win(0, 'glOpenView()', '단어장', '10개씩 외우기')}${win(1, "navTo('view-learning',{level:'home'})", '이론 백과사전', '개념 읽기')}
        <div class="wf-svg relative mx-auto my-3 w-full max-w-[230px] aspect-square wf-open" role="button" tabindex="0" aria-label="학습 기록 보기" onclick="openWaferLog(event)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openWaferLog()}">${waferSVG(info, { prog: doneToday ? 0 : sc / DAILY_GOAL })}</div>
        ${ready && !doneToday ? '<button type="button" class="wf-go pbtn" onclick="attendToday()">오늘의 회로 새기기</button>' : ''}
        ${win(2, "openSetup('quiz')", '문제 풀이', '과목별 풀이')}${win(3, "openSetup('interview')", '면접 연습', '직무 질문 답하기')}
        </div></div>
        <div class="wf-week" aria-label="이번 주 출석">${week}</div>
        <p class="wf-meta"><span>${st > 1 ? `<b>${st}일 연속</b>` : ''}<span>총 ${N}일</span></span><button type="button" onclick="openWaferLog()">학습 기록 보기</button></p>
        <div class="hm-sc hm-only" aria-label="오늘 학습 점수 ${sc} / ${DAILY_GOAL}"><span>오늘 학습 점수</span><b>${sc}<small> / ${DAILY_GOAL}</small></b><div class="hm-sg">${Array.from({ length: DAILY_GOAL }, (_, i) => `<i class="${i < sc ? 'on' : ''}"></i>`).join('')}</div></div>
        ${how ? how.replace('class="wf-how"', 'class="wf-how hm-only"') : ''}
        <div class="wf-info">${how}${btn}</div></div></div>`;
    }

    // ---------- 학습 기록 화면: 웨이퍼·달력에서 날짜를 고르면 그날 공부한 내용이 나온다 ----------
    let lg = null;
    const lgOfDate = (d) => { const i = attendDays.indexOf(d); return i < 0 ? null : { m: Math.floor(i / 30), i: i % 30, n: i + 1 }; };
    function openWaferLog(ev) {
      const info = waferInfo(attendDays.length), wrap = ev && ev.currentTarget && ev.currentTarget.classList && ev.currentTarget.classList.contains('wf-svg') ? ev.currentTarget : null, full = info.dm === 30 && !attendDays.includes(dateStr()), i = wrap && !full ? pickCell(ev, wrap, info.m, info.dm) : null;   // 다 채운 다음 날엔 홈에 빈 새 웨이퍼가 떠 있다
      lgSet(i != null ? dayOfCell(info.m, i) : null); navTo('view-log');
    }
    // 고른 날에 맞춰 웨이퍼와 달력을 함께 옮긴다. 고른 날이 없으면 오늘(기록이 있을 때) 또는 마지막으로 공부한 날
    function lgSet(date) {
      const tk = dateStr(), last = [attendDays[attendDays.length - 1], ...Object.keys(dayLog)].filter(Boolean).sort().pop(), d = date || (last && last < tk ? last : tk), a = lgOfDate(d);
      lg = { sel: d, m: a ? a.m : lg ? lg.m : waferInfo(attendDays.length).m, ym: d.slice(0, 7), pick: lg ? lg.pick : 'w' };
    }
    function enterLog() { if (!lg) lgSet(null); renderLog(); }
    function renderLog() {
      const box = document.getElementById('lgBody'); if (!box) return;
      const kpi = (v, u, k) => `<div><b data-noi18n>${v}<i>${window.LANG === 'en' ? (u === '일' ? 'd' : '') : u}</i></b><span>${k}</span></div>`, info = waferInfo(attendDays.length);
      box.innerHTML = `<div class="lg-kpi">${kpi(streakNow(), '일', '현재 연속')}${kpi(streakBest(), '일', '최장 연속')}${kpi(attendDays.length, '일', '새긴 날')}${kpi(info.collected, '장', '완성 웨이퍼')}</div>
        <div class="lg-tabs" role="group" aria-label="날짜 고르는 방식"><button type="button" data-p="w">웨이퍼</button><button type="button" data-p="c">달력</button></div>
        <div class="lg-main"><section class="lg-w" id="lgW"></section><section class="lg-c" id="lgC"></section><section class="lg-d" id="lgD" aria-live="polite"></section></div>
        <section class="lg-wk" id="lgWk"></section>`;
      lgTabs(); lgWafer(); lgCal(); lgDay(); lgWeeks();
    }
    function lgTabs() { document.querySelectorAll('.lg-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === lg.pick)); document.getElementById('lgBody').dataset.p = lg.pick; }
    const lgNav = (t, act, prev, next, pl, nl) => `<div class="lg-nav"><button type="button" data-${act}="-1" ${prev ? '' : 'disabled'} aria-label="${pl}"></button><h3>${t}</h3><button type="button" data-${act}="1" ${next ? '' : 'disabled'} aria-label="${nl}"></button></div>`;
    function lgWafer() {
      const cur = waferInfo(attendDays.length), info = lg.m === cur.m ? cur : waferInfo((lg.m + 1) * 30), a = lgOfDate(lg.sel), days = attendDays.slice(lg.m * 30, lg.m * 30 + 30), md = dMd;
      const mini = cur.m > 0 ? `<div class="lg-col" role="group" aria-label="웨이퍼 고르기">${Array.from({ length: cur.m + 1 }, (_, m) => `<button type="button" data-wm="${m}" aria-pressed="${m === lg.m}">${waferSVG(m === cur.m ? cur : waferInfo((m + 1) * 30), { still: true, lite: true })}<span>#${m + 1}</span></button>`).join('')}</div>` : '';
      document.getElementById('lgW').innerHTML = `${lgNav(`웨이퍼 #${lg.m + 1}`, 'wd', lg.m > 0, lg.m < cur.m, '이전 웨이퍼', '다음 웨이퍼')}<p class="lg-sub">${info.name[1]} · ${info.dm}/30${days.length ? ` · ${md(days[0])} – ${md(days[days.length - 1])}` : ''}</p>
        <div class="lg-wv" id="lgWv">${waferSVG(info, { sel: a && a.m === lg.m ? a.i : null, still: true })}</div>${mini}`;
    }
    function lgCal() {
      const tk = dateStr(), [y, m] = lg.ym.split('-').map(Number), first = new Date(y, m - 1, 1), nd = new Date(y, m, 0).getDate(), all = [...attendDays, ...Object.keys(dayLog), tk].sort(), att = new Set(attendDays), sum = { a: 0, th: 0, q: 0, iv: 0 };
      let h = Array.from({ length: first.getDay() }, () => '<i></i>').join('');
      for (let d = 1; d <= nd; d++) {
        const k = `${lg.ym}-${pad2(d)}`, e = dayLog[k], on = att.has(k), st = !on && dayAmt(e) > 0;
        if (on) sum.a++; if (e) { sum.th += (e.th || []).length; sum.q += e.q || 0; sum.iv += e.iv || 0; }
        h += `<button type="button" data-day="${k}" class="${on ? 'on v' + dayLv(k) : st ? 'st' : ''}${k === tk ? ' now' : ''}" aria-pressed="${k === lg.sel}" ${k > tk ? 'disabled' : ''} aria-label="${dFmt(k, { month: 'long', day: 'numeric' })}"><b>${d}</b></button>`;
      }
      document.getElementById('lgC').innerHTML = `${lgNav(dFmt(lg.ym + '-01', { year: 'numeric', month: 'long' }), 'md', lg.ym > all[0].slice(0, 7), lg.ym < tk.slice(0, 7), '이전 달', '다음 달')}<p class="lg-sub">새긴 날 ${sum.a} · 이론 ${sum.th} · 문제 ${sum.q} · 면접 ${sum.iv}</p>
        <div class="lg-dow">${['일', '월', '화', '수', '목', '금', '토'].map(w => `<span>${w}</span>`).join('')}</div><div class="lg-days">${h}</div><p class="lg-key"><span>학습량</span><i class="v1"></i><i class="v2"></i><i class="v3"></i><span class="b">공부만 한 날</span></p>`;
    }
    const lgTheory = (t) => allTheories.find(x => x.title === t);
    function lgShare(w) {   // 과목 비율 막대 (심화 이론처럼 네 과목 밖의 학습은 회색)
      const v = [0, 1, 2, 3, -1].map(i => [i, (w && w[i]) || 0]).filter(x => x[1]), tot = v.reduce((a, x) => a + x[1], 0); if (!tot) return '';
      return `<div class="lg-bar">${v.map(([i, n]) => `<i class="k${i < 0 ? 'x' : i}" style="flex:${n}"></i>`).join('')}</div><p class="lg-bl">${v.map(([i, n]) => `<span><i class="k${i < 0 ? 'x' : i}"></i>${i < 0 ? '심화·기타' : CATS[i].s} <b>${Math.round(n / tot * 100)}%</b></span>`).join('')}</p>`;
    }
    function lgDay() {
      const d = lg.sel, e = dayLog[d], a = lgOfDate(d), tk = d === dateStr(), t = todayData(), k = dayMain(d), box = document.getElementById('lgD');
      const kn = (n, l) => `<div><b>${n}</b><span>${l}</span></div>`, tag = a ? `${a.n}번째 회로` : tk ? '오늘' : '새기지 않은 날';
      let h = `<div class="lg-dh">${dayDie(d, tk ? Math.min(1, t.pts / DAILY_GOAL) : 0)}<div><p>${tag}</p><h3>${dFmt(d, { month: 'long', day: 'numeric', weekday: 'long' })}</h3>${k !== null && k >= 0 ? `<em>${CATS[k].s} 중심</em>` : ''}</div></div>`;
      if (tk && !a) h += `<div class="lg-td"><span>오늘 학습 점수 <b>${Math.min(DAILY_GOAL, t.pts)} / ${DAILY_GOAL}</b></span>${t.pts >= DAILY_GOAL ? '<button type="button" class="pbtn" onclick="attendToday()">오늘의 회로 새기기</button>' : '<button type="button" class="pbtn" onclick="homeGo()">이어서 학습하기</button>'}</div>`;
      if (e && dayAmt(e)) {
        const rows = (e.th || []).map(x => { const th = lgTheory(x); return th ? `<button type="button" onclick="openTheory('${jsq(th.id)}')"><span>${escH(x)}</span><i aria-hidden="true"></i></button>` : `<p><span>${escH(x)}</span></p>`; }).join('');
        const qs = Object.entries(e.qt || {}).sort((p, q) => q[1] - p[1]).map(([x, n]) => `<p><span>${escH(x)}</span><b>${n}문제</b></p>`).join('');
        h += `<div class="lg-kn">${kn((e.th || []).length, '읽은 이론')}${kn(e.q || 0, '푼 문제')}${kn(e.iv || 0, '면접 문항')}</div>${lgShare(e.w)}${rows ? `<h4>읽은 이론</h4><div class="lg-ls">${rows}</div>` : ''}${qs ? `<h4>문제 주제</h4><div class="lg-ls">${qs}</div>` : ''}`;
      } else if (a) h += '<p class="lg-no">상세 기록을 남기기 전에 새긴 날</p>'; else if (!tk) h += '<p class="lg-no">이날의 학습 기록 없음</p>';
      box.innerHTML = h; box.classList.remove('lg-in'); void box.offsetWidth; box.classList.add('lg-in');
    }
    // 최근 12주 학습량
    function lgWeeks() {
      const now = new Date(), mon = dateStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7))), wk = Array.from({ length: 12 }, (_, i) => { const s = dShift(mon, (i - 11) * 7), w = {}; for (let j = 0; j < 7; j++) { const e = dayLog[dShift(s, j)]; if (e) Object.entries(e.w || {}).forEach(([k, n]) => { w[k] = (w[k] || 0) + n; }); } return { s, w, t: Object.values(w).reduce((a, b) => a + b, 0) }; });
      const box = document.getElementById('lgWk'), max = Math.max(...wk.map(x => x.t)), tot = {}; box.classList.toggle('hidden', !max); if (!max) return;
      wk.forEach(x => Object.entries(x.w).forEach(([k, n]) => { tot[k] = (tot[k] || 0) + n; }));
      box.innerHTML = `<div class="lg-wh"><h3>최근 12주 학습량</h3><p>이번 주 <b>${wk[11].t}</b>지난주 <b>${wk[10].t}</b></p></div>
        <div class="lg-g">${wk.map((x, i) => `<div class="${i === 11 ? 'now' : ''}" style="--i:${i}"><b>${x.t || ''}</b><div class="c" style="height:${(x.t / max * 100).toFixed(1)}%"></div><span>${i === 11 ? '이번 주' : (11 - i) % 3 ? '' : dMd(x.s)}</span></div>`).join('')}</div>${lgShare(tot)}<p class="lg-nt">학습량 = 이론 2 · 문제 1 · 면접 1</p>`;
    }
    document.getElementById('lgBody').addEventListener('click', (e) => {
      const b = e.target.closest('button'), w = e.target.closest('#lgWv');
      if (w) { const i = pickCell(e, w, lg.m, lg.m === waferInfo(attendDays.length).m ? waferInfo(attendDays.length).dm : 30); if (i != null) { lgSet(dayOfCell(lg.m, i)); lgWafer(); lgCal(); lgDay(); } return; }
      if (!b) return; const s = b.dataset;
      if (s.p) { lg.pick = s.p; lgTabs(); }
      else if (s.day) { lgSet(s.day); lgWafer(); lgCal(); lgDay(); }
      else if (s.wm || s.wd) { lg.m = s.wm ? +s.wm : lg.m + +s.wd; lgWafer(); }
      else if (s.md) { const [y, m] = lg.ym.split('-').map(Number); lg.ym = dateStr(new Date(y, m - 1 + +s.md, 1)).slice(0, 7); lgCal(); }
    });

    // ---------- 새기는 순간 연출: 오늘의 칸으로 다가가 레이저로 회로를 새기고 웨이퍼 전체로 돌아온다 ----------
    function runCeremony(info) {
      return new Promise(async (done) => {
        const key = dateStr(), dk = isDark(), i = info.dm - 1, cell = waferCells(info.m)[i], k = dayMain(key), st = streakNow(), e = dayLog[key], newW = info.dm === 1 && info.m > 0, lv0 = stageOf(info.dm - 1), colr = dayCol(key, dk, 'C');
        const ms = { 10: '푸른 웨이퍼 단계 도달', 20: '프리즘 웨이퍼 단계 도달', 30: `웨이퍼 #${info.m + 1} 완성` }[info.dm] || '', before = () => waferSVG(info, { u: 'C', earned: i, still: true, lvl: lv0, lite: true, fx: true });
        const o = document.createElement('div'); o.id = 'wfCer'; o.className = 'wfc'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', '오늘의 회로 새기기');
        o.innerHTML = `<div class="wfc-card"><p class="wfc-eb" id="wfcEb">웨이퍼 #${newW ? info.m : info.m + 1}</p><p class="wfc-day"><b id="wfcN">${newW ? 30 : i}</b><small>/ 30</small></p>
          <div class="wfc-w" id="wfcW">${newW ? waferSVG(waferInfo(info.m * 30), { still: true, lite: true }) : before()}</div>
          <div class="wfc-sum" id="wfcSum"></div>
          <div class="wfc-act" id="wfcAct" hidden><button type="button" class="g">기록 보기</button><button type="button" class="pbtn">확인</button></div></div><button type="button" id="wfcSkip" class="wfc-skip">건너뛰기</button>`;
        document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
        // 'animation reduce' OS 설정과 무관하게 연출을 보여 주고, 건너뛰기 버튼은 그대로 둔다
        const $ = (q) => o.querySelector(q), live = new Set(); let skip = false, finished = false;
        const run = (el, fr, ms2, ease = 'cubic-bezier(.45,0,.2,1)') => { const a = el.animate(fr, { duration: skip ? 1 : ms2, easing: ease, fill: 'forwards' }); live.add(a); return a.finished.catch(() => {}).then(() => live.delete(a)); };
        const tw = (ms2, fn) => new Promise(res => { const t0 = performance.now(), f = (t) => { const p = skip ? 1 : Math.max(0, Math.min(1, (t - t0) / ms2)); fn(p); p < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
        const doSkip = () => { skip = true; $('#wfcSkip').hidden = true; live.forEach(a => { try { a.finish(); } catch (x) {} }); };
        const close = (go) => { if (!finished) return; document.removeEventListener('keydown', onKey); o.classList.remove('on'); setTimeout(() => { o.remove(); done(go); }, 250); };
        const onKey = (ev) => { if (ev.key === 'Escape' || (ev.key === 'Enter' && !finished)) { ev.preventDefault(); finished ? close() : doSkip(); } };
        $('#wfcSkip').onclick = doSkip; document.addEventListener('keydown', onKey);
        const W = $('#wfcW'), buzz = (p) => { try { if (!skip && navigator.vibrate) navigator.vibrate(p); } catch (x) {} };
        await tw(450, () => {});
        if (newW) {   // 완성한 웨이퍼를 내보내고 새 웨이퍼를 올린다
          await run(W, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-70%)', opacity: 0 }], 650, 'cubic-bezier(.6,0,.9,.5)');
          W.innerHTML = before(); $('#wfcEb').textContent = `웨이퍼 #${info.m + 1}`; $('#wfcN').textContent = '0';
          await run(W, [{ transform: 'translateX(70%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 800, 'cubic-bezier(.1,.6,.2,1)'); await tw(250, () => {});
        }
        const ox = (cell.cx + 163) / 3.26, oy = (cell.cy + 163) / 3.26, near = `translate(${((50 - ox) * .85).toFixed(1)}%,${((50 - oy) * .85).toFixed(1)}%) scale(2.7)`;
        W.style.transformOrigin = `${ox}% ${oy}%`; o.classList.add('zoom'); await run(W, [{ transform: 'none' }, { transform: near }], 1000);
        const fx = $('#waferFxC'); fx.innerHTML = `<rect class="fa" x="${cell.cx - 12}" y="${cell.cy - 12}" width="24" height="24" rx="2" fill="${colr}" opacity="0"/><path class="tg" d="${cell.d}" fill="none" stroke="${colr}" stroke-opacity=".28" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><path class="tr" d="${cell.d}" fill="none" stroke="${colr}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle class="ri" cx="${cell.cx}" cy="${cell.cy}" r="0" fill="none" stroke="${colr}" opacity="0"/><g class="sp">${`<circle r=".7" fill="${colr}" opacity="0"/>`.repeat(12)}</g><circle class="lh" r="3.6" fill="${colr}" fill-opacity=".35" opacity="0"/><circle class="la" r="1.5" fill="#fff" stroke="${colr}" stroke-width=".5" opacity="0"/>`;
        const f = (q) => fx.querySelector(q), tr = f('.tr'), tg = f('.tg'), la = f('.la'), lh = f('.lh'), len = tr.getTotalLength(), dots = [...f('.sp').children];
        const at = (x, y) => [la, lh].forEach(n => { n.setAttribute('cx', x); n.setAttribute('cy', y); }), dash = (p) => [tr, tg].forEach(n => { n.style.strokeDashoffset = len * (1 - p); });
        [tr, tg].forEach(n => { n.style.strokeDasharray = len; }); dash(0); at(...cell.start);
        await tw(350, p => { la.setAttribute('opacity', p); lh.setAttribute('opacity', p); });
        await tw(1500, p => { dash(p); const pt = tr.getPointAtLength(len * p); at(pt.x, pt.y); lh.setAttribute('r', (3.4 + Math.sin(p * 40) * .7).toFixed(2)); });
        buzz([30, 40, 70]); const n = $('#wfcN'); n.textContent = info.dm;
        await tw(750, p => {
          la.setAttribute('opacity', 1 - p); lh.setAttribute('opacity', 1 - p); f('.fa').setAttribute('opacity', (.42 * Math.sin(Math.PI * Math.min(1, p * 1.2)) + .1 * p).toFixed(3));
          const r = f('.ri'); r.setAttribute('r', (4 + 30 * p).toFixed(1)); r.setAttribute('opacity', (.8 * (1 - p)).toFixed(3)); r.setAttribute('stroke-width', (1.4 - p).toFixed(2));
          dots.forEach((d, x) => { const a = x / 12 * Math.PI * 2 + .3, q = 6 + 20 * p; d.setAttribute('cx', (cell.cx + Math.cos(a) * q).toFixed(1)); d.setAttribute('cy', (cell.cy + Math.sin(a) * q).toFixed(1)); d.setAttribute('opacity', (1 - p).toFixed(3)); });
        });
        await run(W, [{ transform: near }, { transform: 'none' }], 950); o.classList.remove('zoom'); n.classList.add('pop');
        W.innerHTML = waferSVG(info, { u: 'C', fresh: info.level > lv0 ? info.level : 0 });
        const facts = [e && e.th.length ? `이론 ${e.th.length}` : '', e && e.q ? `문제 ${e.q}` : '', e && e.iv ? `면접 ${e.iv}` : ''].filter(Boolean).join(' · ');
        $('#wfcSum').innerHTML = `${ms ? `<p class="m">${ms}</p>` : ''}<p class="t">${k === null || k < 0 ? '오늘의 회로 새김 완료' : `<i style="background:${CATS[k].d}"></i>${CATS[k].s} 중심의 하루`}</p><p>${facts ? `<span>${facts}</span>` : ''}${st > 1 ? `<span>${st}일 연속</span>` : ''}</p>${info.dm < 30 ? `<p class="n">${info.next}</p>` : ''}`;
        o.classList.add('end'); if (ms) { try { navigator.vibrate && navigator.vibrate([50, 60, 110]); } catch (x) {} if (info.dm === 30) confetti(); }
        $('#wfcSkip').hidden = true; const act = $('#wfcAct'); act.hidden = false; finished = true; act.firstChild.onclick = () => close('log'); act.lastChild.onclick = () => close(); act.lastChild.focus({ preventScroll: true });
      });
    }
    async function attendToday() {
      if (attendBusy) return; const t = todayData();
      if (attendDays.includes(dateStr()) || t.pts < DAILY_GOAL) return;
      attendBusy = true; attendDays.push(dateStr()); saveAttend(); let go;
      try { go = await runCeremony(waferInfo(attendDays.length)); } catch (e) { const o = document.getElementById('wfCer'); if (o) o.remove(); }
      attendBusy = false; renderWaferPanel(); renderHome(); updateHeaderChip();
      if (go === 'log') { lgSet(dateStr()); lg.pick = 'w'; if (currentViewId === 'view-log') renderLog(); else navTo('view-log'); } else if (currentViewId === 'view-log') { lgSet(dateStr()); renderLog(); }
    }
    function updateHeaderChip() { const t = `출석 ${attendDays.length}일`; ['navAttendText', 'sbAttendText'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = t; }); }

    // =====================================================
    // 계정(구글 로그인) · 기록 동기화
    // 설정값(firebase-config.js)이 없으면 아무것도 보이지 않고, 지금처럼 이 기기에만 저장된다.
    // 로그인하면 출석·학습 기록·오답 노트·통계·즐겨찾기가 계정에 저장돼 기기가 바뀌어도 이어진다.
    // =====================================================
    const GAME_KEYS = ['semicarve-forest-v1', 'semicarve-dust-v1'];
    const SYNC_KEYS = ['semiCbtGone', 'semiCbtWafer', 'semiCbtDayLog', 'semiCbtWrong', 'semiCbtStats', 'semiCbtStarred', 'semiCbtPath', 'semiCbtGloss', 'semiCbtIv', 'semiCbtTrack'];
    const _lsSet = Storage.prototype.setItem;
    let acct = { user: null, ready: false, busy: false, last: 0, err: '' }, fb = null, pushTimer = null;
    Storage.prototype.setItem = function (k, v) { _lsSet.call(this, k, v); if (this === window.localStorage && acct.user && fb && SYNC_KEYS.includes(k)) { clearTimeout(pushTimer); pushTimer = setTimeout(() => syncNow(), 2500); } };
    const jparse = (s) => { try { return s == null ? null : JSON.parse(s); } catch (e) { return null; } };
    function mergeDay(x, y) {
      const mx = (p, q) => { const o = Object.assign({}, q || {}); Object.entries(p || {}).forEach(([k, v]) => { o[k] = Math.max(o[k] || 0, v); }); return o; };
      return { w: mx(x.w, y.w), th: [...new Set([...(y.th || []), ...(x.th || [])])].slice(0, 12), q: Math.max(x.q || 0, y.q || 0), iv: Math.max(x.iv || 0, y.iv || 0), qt: mx(x.qt, y.qt) };
    }
    // 같은 기록이 두 기기에 있을 때 합치는 방법: 출석일·즐겨찾기는 합집합, 오답 노트는 더 최근 것, 날짜별 기록은 항목별로 큰 값, 통계는 문제 수가 더 많은 쪽
    const MERGE = {
      semiCbtGone: (a, b) => { const mg = (k) => { const o = Object.assign({}, b[k]); Object.entries(a[k] || {}).forEach(([id, v]) => { if (!o[id] || v[1] >= o[id][1]) o[id] = v; }); return o; }; return { w: mg('w'), s: mg('s') }; },
      semiCbtTrack: (a, b) => { const o = Object.assign({}, b.k); Object.entries(a.k || {}).forEach(([k, v]) => { if (!o[k] || v[1] >= o[k][1]) o[k] = v; }); return { k: o }; },   // 전공 로드맵에서 익힌 개념: 더 최근에 바꾼 쪽
      semiCbtIv: (a, b) => { const o = Object.assign({}, b); Object.entries(a).forEach(([k, v]) => { if (!o[k] || v[1] >= o[k][1]) o[k] = v; }); return o; },
      semiCbtWafer: (a, b) => ({ days: [...new Set([...(a.days || []), ...(b.days || [])])].sort() }),
      semiCbtStarred: (a, b) => [...new Set([...(b || []), ...(a || [])])],
      semiCbtGloss: (a, b) => { const mg = (k) => { const o = Object.assign({}, (b && b[k]) || {}); Object.entries((a && a[k]) || {}).forEach(([n, v]) => { if (!o[n] || (v.l || 0) >= (o[n].l || 0)) o[n] = v; }); return o; }; const st = mg('s'), out = { t: mg('t') }; if (Object.keys(st).length) out.s = st; const days = Object.assign({}, (b && b.days) || {}); Object.entries((a && a.days) || {}).forEach(([d, n]) => { days[d] = Math.max(days[d] || 0, n); }); if (Object.keys(days).length) out.days = days; return out; },
      semiCbtPath: (a, b) => { const early = (x, y) => { const o = Object.assign({}, y || {}); Object.entries(x || {}).forEach(([k, v]) => { if (!o[k] || v < o[k]) o[k] = v; }); return o; }; const pl = (a.plan && (!b.plan || a.plan.date >= b.plan.date)) ? a.plan : (b.plan || null); return { pace: a.pace || b.pace || 2, read: early(a.read, b.read), quiz: early(a.quiz, b.quiz), plan: pl, seeded: 1 }; },
      semiCbtWrong: (a, b) => { const o = Object.assign({}, b); Object.entries(a).forEach(([k, v]) => { if (!o[k] || (v.last || 0) >= (o[k].last || 0)) o[k] = v; }); return o; },
      semiCbtDayLog: (a, b) => { const o = Object.assign({}, b); Object.entries(a).forEach(([d, e]) => { o[d] = o[d] ? mergeDay(e, o[d]) : e; }); return o; },
      semiCbtStats: (a, b) => {
        if (!a.cats) return b; if (!b.cats) return a;
        if ((a.reset || 0) !== (b.reset || 0)) return (a.reset || 0) > (b.reset || 0) ? a : b;   // 초기화한 쪽이 이긴다
        const big = (p, q) => { const o = Object.assign({}, q); Object.entries(p).forEach(([k, v]) => { if (!o[k] || v.t > o[k].t) o[k] = v; }); return o; };
        const days = Object.assign({}, b.days); Object.entries(a.days || {}).forEach(([d, v]) => { if (!days[d] || v[1] >= days[d][1]) days[d] = v; });
        return { cats: big(a.cats, b.cats), topics: big(a.topics || {}, b.topics || {}), total: (a.total.t >= b.total.t ? a.total : b.total), days, seen: Object.assign({}, b.seen, a.seen), reset: a.reset || 0 };
      },
    };
    function reloadFromStorage() {
      const s = jparse(localStorage.getItem('semiCbtStarred')); if (Array.isArray(s)) starredIds = s;
      const w = jparse(localStorage.getItem('semiCbtWrong')); if (w && typeof w === 'object') wrongNotes = w;
      const st = jparse(localStorage.getItem('semiCbtStats')); if (st && st.cats) stats = st;
      const wf = jparse(localStorage.getItem(WAFER_KEY)); if (wf && Array.isArray(wf.days)) attendDays = wf.days;
      const dl = jparse(localStorage.getItem(LOG_KEY)); if (dl && typeof dl === 'object') dayLog = dl;
      const gs = jparse(localStorage.getItem(GM_KEY)); if (gs && gs.t) { gmState = gmMigrate(gs); if (currentViewId === 'view-glossary' && !gmSess) glRender(); }
      const pp = jparse(localStorage.getItem(PATH_KEY)); if (pp && typeof pp === 'object') { pathState = Object.assign({ pace: 2, read: {}, quiz: {}, plan: null }, pp); if (currentViewId === 'view-path') ptRender(); }
      if (currentViewId === 'view-roadmap' && window.RM) window.RM.sync();
      const typing = document.activeElement && document.activeElement.closest('#noteContainer textarea, #noteContainer input');
      if (currentViewId === 'view-note' && !typing) renderNoteDOM();
      if (currentViewId === 'view-subjects') renderHomeSubjects();
      if (!attendBusy) { try { renderWaferPanel(); updateHeaderChip(); if (currentViewId === 'view-lobby') renderHome(); if (currentViewId === 'view-log') renderLog(); } catch (e) {} }
    }
    const ACCT_ERR = { 'auth/unauthorized-domain': '이 사이트 주소가 Firebase의 승인된 도메인에 없어요. 관리자 설정이 필요해요.', 'permission-denied': '저장 권한이 없어요. Firestore 보안 규칙 설정이 필요해요.', 'auth/network-request-failed': '네트워크 연결을 확인해 주세요.', 'unavailable': '네트워크 연결을 확인해 주세요.', 'auth/operation-not-allowed': '구글 로그인이 아직 켜져 있지 않아요. 관리자 설정이 필요해요.' };
    const acctErr = (e) => ACCT_ERR[e && e.code] || ('동기화에 실패했어요' + (e && e.code ? ` (${e.code})` : ''));
    async function syncNow() {
      if (!fb || !acct.user || acct.busy) return; acct.busy = true; acct.err = ''; renderAcct();
      try {
        await fbStore();
        const ref = fb.doc(fb.db, 'users', acct.user.uid), snap = await fb.getDoc(ref), cloud = snap.exists() ? (snap.data().data || {}) : {};
        // 미니게임(숲속의 반도체공장, 먼지에 묻힌 팹) 저장은 게임 화면이 직접 맞춘다. 여기서는 그대로 둔다.
        let localChanged = false, remoteChanged = !snap.exists(); const out = {}; GAME_KEYS.forEach((k) => { if (cloud[k]) out[k] = cloud[k]; });
        SYNC_KEYS.forEach((k) => {
          const lraw = localStorage.getItem(k), l = jparse(lraw), r = jparse(cloud[k]); let m = l == null ? r : r == null ? l : MERGE[k](l, r); if (m == null) return; m = pruneGone(k, m);
          const s = JSON.stringify(m); out[k] = s; if (s !== lraw) { _lsSet.call(localStorage, k, s); localChanged = true; } if (s !== cloud[k]) remoteChanged = true;
        });
        if (remoteChanged) { if (JSON.stringify(out).length > 900000) throw { code: 'too-large' }; await fb.setDoc(ref, { v: 1, updatedAt: Date.now(), data: out }); }
        if (localChanged) reloadFromStorage();
        acct.last = Date.now();
      } catch (e) { acct.err = e && e.code === 'too-large' ? '저장할 기록이 너무 커서 동기화하지 못했어요.' : acctErr(e); }
      acct.busy = false; renderAcct();
    }
    // 로그인 부품(Firebase)은 무거워서, 필요할 때만 불러온다.
    //  - 예전에 로그인한 기기: 첫 화면이 다 뜬 뒤 한가할 때 불러와 계정을 이어 붙인다.
    //  - 로그인한 적 없는 기기: 👤 를 누를 때까지 아예 불러오지 않는다. (Firestore 는 처음 동기화할 때 따로 불러온다)
    const FB_BASE = 'https://www.gstatic.com/firebasejs/10.12.2/', ACCT_HINT = 'semiCbtAcct';
    const hintGet = () => { try { return localStorage.getItem(ACCT_HINT) === '1'; } catch (e) { return false; } };
    const hintSet = (on) => { try { on ? _lsSet.call(localStorage, ACCT_HINT, '1') : localStorage.removeItem(ACCT_HINT); } catch (e) {} };
    const idle = (fn, ms) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: ms }) : setTimeout(fn, Math.min(ms, 1500)));
    let sdkP = null, storeP = null;
    function acctSdk() {
      if (sdkP) return sdkP;
      sdkP = (async () => {
        const cfg = window.FIREBASE_CONFIG; if (!cfg || !cfg.apiKey) throw new Error('no-config');
        const [A, U] = await Promise.all([import(FB_BASE + 'firebase-app.js'), import(FB_BASE + 'firebase-auth.js')]);
        const app = A.initializeApp(cfg), auth = U.getAuth(app);
        fb = { app, auth, U };
        U.getRedirectResult(auth).catch((e) => { acct.err = acctErr(e); renderAcct(); });
        U.onAuthStateChanged(auth, (u) => { acct.user = u; if (u) hintSet(true); renderAcct(); if (currentViewId === 'view-board' && window.BD) window.BD.auth(); if (u) syncNow(); meLoad().then(() => { if (u) payResume(); }); });
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && acct.user && Date.now() - acct.last > 60000) syncNow(); });
      })().catch((e) => { sdkP = null; acct.err = '로그인 모듈을 불러오지 못했어요. 네트워크를 확인해 주세요.'; renderAcct(); throw e; });
      return sdkP;
    }
    function fbStore() {
      if (storeP) return storeP;
      storeP = import(FB_BASE + 'firebase-firestore.js').then((F) => { Object.assign(fb, { db: F.getFirestore(fb.app), doc: F.doc, getDoc: F.getDoc, setDoc: F.setDoc, deleteDoc: F.deleteDoc }); }).catch((e) => { storeP = null; throw e; });
      return storeP;
    }
    // 서버(Cloudflare Worker) 호출. 로그인 토큰만 보내고, 계정은 서버가 토큰에서 읽는다.
    const API_BASE = 'https://semicbt-api.semicarve.workers.dev';
    async function apiFetch(path, init) {
      if (!fb || !fb.auth.currentUser) throw new Error('not-signed-in');
      const tok = await fb.auth.currentUser.getIdToken();
      return fetch(API_BASE + path, Object.assign({}, init, { headers: Object.assign({}, init && init.headers, { Authorization: 'Bearer ' + tok }) }));
    }
    window.semiApi = { me: () => apiFetch('/me').then((r) => r.json()) };   // 확인용: 콘솔에서 semiApi.me()

    // =====================================================
    // 🔒 유료 콘텐츠 (이용권·가격·열람 권한은 전부 서버가 정한다. 화면은 요청만 보내고 결과를 보여 준다)
    // =====================================================
    const PRM = { unlocked: new Set(), owned: new Set(), pass: { active: false, until: null }, passOk: false, cache: {}, teaser: {}, loaded: false };
    // 무료 맛보기: 로그인·이용권 없이 열리는 심화 이론 1편·장비 체험 1개(같은 장비). 서버 FREE_PREVIEW 와 같은 목록으로 맞춘다
    const FREE_PREVIEW = new Set(['TH-543f9c26', 'lab-etch']);
    PRM.unlocked = new Set(FREE_PREVIEW); PRM.owned = new Set(FREE_PREVIEW);
    // 유료 글의 면접 대비 질문(공개 자료). 잠긴 글에서는 무엇에 답할 수 있게 되는지, 열린 글에서는 읽고 점검하는 용도
    let gqP = null;
    function gqFill(id, locked) {
      if (!gqP) gqP = fetch(ROOT + 'data/guide_questions.json').then((r) => (r.ok ? r.json() : Promise.reject())).catch(() => { gqP = null; return {}; });
      gqP.then((all) => {
        const box = document.getElementById('gqBox'); if (!box || box.dataset.id !== id) return;
        const q = all[id] && all[id][window.LANG === 'en' ? 'en' : 'ko']; if (!q) return;
        box.innerHTML = `<section class="gq"><h4>${locked ? '면접 대비 질문' : '읽고 답해 보기'}</h4><ol>${q.map((x) => `<li>${escH(x)}</li>`).join('')}</ol><small>본문 내용으로 만든 연습 질문</small></section>`;
      });
    }
    // 로그인 없이 읽는 것: 맛보기는 전체, 잠긴 이론 글은 첫 절. 체험 코드는 언어 구분이 없다
    async function pubGet(id) {
      const r = await fetch(API_BASE + '/preview/' + encodeURIComponent(id) + (window.LANG === 'en' && id.startsWith('TH-') ? '?lang=en' : ''));
      let j = {}; try { j = await r.json(); } catch (e) {}
      return { status: r.status, body: j };
    }
    async function teaserFetch(id) {   // 잠긴 글의 앞부분. 실패하면 다음에 열 때 다시 받는다
      if (PRM.teaser[id] !== undefined || PRM.teaserBusy === id) return; PRM.teaserBusy = id;
      try { const r = await pubGet(id); if (r.status === 200 && r.body.body) { PRM.teaser[id] = r.body.body; premiumRefresh(); } } catch (e) {}
      PRM.teaserBusy = null;
    }
    async function apiJson(path, method, body) {
      const r = await apiFetch(path, { method: method || 'GET', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
      let j = {}; try { j = await r.json(); } catch (e) {}
      return { status: r.status, body: j };
    }
    function pmToast(msg) {
      const d = document.createElement('div'); d.textContent = msg; d.setAttribute('role', 'status');
      d.style.cssText = 'position:fixed;left:50%;bottom:5.5rem;transform:translateX(-50%);z-index:100;max-width:90vw;padding:.7rem 1rem;border-radius:.8rem;background:#0f172a;color:#fff;font-size:.85rem;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.3)';
      document.body.appendChild(d); setTimeout(() => d.remove(), 4200);
    }
    function passRender() {
      const chip = document.getElementById('navPass'), tx = document.getElementById('navPassText');
      if (chip) chip.classList.toggle('hidden', !!acct.user && !PRM.loaded); if (tx) tx.textContent = PRM.pass.active ? '이용 중' : '이용권';
      if (typeof renderAcct === 'function') renderAcct();
      pmBadges(); fxGate(); ivSync(); if (window.PARTS && window.PARTS.ready && currentViewId === 'view-parts') window.PARTS.refresh(); if (currentViewId === 'view-roadmap' && window.RM) window.RM.gate(); if (currentViewId === 'view-setup') updateSetupHint();
    }
    async function meLoad() {
      if (!acct.user) { PRM.loaded = false; PRM.unlocked = new Set(FREE_PREVIEW); PRM.owned = new Set(FREE_PREVIEW); PRM.pass = { active: false, until: null }; PRM.cache = {}; passRender(); return; }
      try {
        const r = await apiJson('/me');
        if (r.status === 200) { PRM.unlocked = new Set(r.body.unlocked || []); PRM.owned = new Set(r.body.owned || r.body.unlocked || []); PRM.passOk = !!r.body.pass; PRM.pass = r.body.pass || { active: false, until: null }; PRM.loaded = true; }
      } catch (e) {}
      passRender(); premiumRefresh();
      if (PRM.loaded && PAY.after && Date.now() - PAY.after < 180000) { PAY.after = 0; payOpen(); }
    }
    function premiumRefresh() {   // 이용 권한이 바뀌었을 때 지금 보고 있는 유료 화면을 다시 그린다
      try {
        if (currentViewId === 'view-learning' && learnState.level === 'detail' && learnState.theoryId) { const t = allTheories.find(x => x.id === learnState.theoryId); if (t && t.premium) renderDetailDOM(t.id); }
        else if (currentViewId === 'view-lab' && typeof enterLab === 'function') { const k = labKind; if (k && !window[LABS[k].g]) enterLab(); }
        else if (currentViewId === 'view-jx-run' && JX_PAID[learnState.jx] && !(window.JX && window.JX.exp[learnState.jx]) && PRM.unlocked.has(JX_PAID[learnState.jx])) enterJx();
        jxMarkProgress();
      } catch (e) {}
    }
    async function premiumFetch(id) {
      if (PRM.cache[id] || PRM.fetching === id) return; PRM.fetching = id;
      try {
        // 영어 모드는 번역본을 요청한다 (번역본이 아직 없으면 서버가 한국어 본문으로 돌려준다). 언어는 페이지 로드 때 정해지므로 캐시를 따로 나눌 필요는 없다
        const r = FREE_PREVIEW.has(id) ? await pubGet(id) : await apiJson('/content/' + encodeURIComponent(id) + (window.LANG === 'en' ? '?lang=en' : ''));
        if (r.status === 200 && r.body.body) { PRM.cache[id] = r.body.body; premiumRefresh(); }
      } catch (e) {}
      PRM.fetching = null;
    }
    // 검색용 본문: 열기 전 유료 글은 본문이 없으니(공개 데이터는 안내 한 줄뿐) 제목·태그로만 찾는다
    function pmBody(t) { return t.premium && !PRM.cache[t.id] ? '' : String(t.content || ''); }
    // 잠금 배지: 이론 카드·장비 체험 카드에 🔒 / 🔓 열림. 상태가 바뀔 때마다 pmBadges 가 다시 맞춘다.
    function pmLkState(id) {   // 배지의 모양을 한 곳에서 정한다: 무료 맛보기 / 이용 중 / 해금됨(예전에 해금) / 잠금
      let on = false; try { on = !!(acct.user && PRM.loaded && PRM.unlocked.has(id)); } catch (e) {}
      if (FREE_PREVIEW.has(id)) return { cls: ' free', html: ico('unlock') + ' 무료 맛보기', title: '로그인 없이 열람 가능' };
      if (on && !PRM.owned.has(id)) return { cls: ' on', html: ico('unlock') + ' 이용 중', title: '이용권으로 열려 있어요' };
      return { cls: on ? ' on' : '', html: on ? ico('unlock') + ' 해금됨' : ico('lock'), title: on ? '해금됨' : '이용권으로 열기' };
    }
    function pmLk(id) { const st = pmLkState(id); return `<span class="pm-lk${st.cls}" data-pm="${id}" title="${st.title}">${st.html}</span>`; }
    function pmBadges() {
      document.querySelectorAll('[onclick^="labOpen("]').forEach((b) => {
        const m = /labOpen\('([a-z]+)'\)/.exec(b.getAttribute('onclick') || ''); if (!m || !LABS[m[1]] || b.querySelector('.pm-lk')) return;
        const tmp = document.createElement('span'); tmp.innerHTML = pmLk('lab-' + m[1]); b.appendChild(tmp.firstChild);
      });
      document.querySelectorAll('.pm-lk[data-pm]').forEach((el) => {
        const st = pmLkState(el.dataset.pm);
        el.classList.toggle('on', st.cls === ' on'); el.classList.toggle('free', st.cls === ' free'); el.innerHTML = st.html; el.title = st.title;
      });
    }
    setTimeout(pmBadges, 0);

    // 잠금 팝업: 유료 이론·장비 체험에 들어갈 때 한 번 띄운다. 닫으면 미리보기 + 잠금 카드가 그대로 보인다.
    function pmGateClose() {
      const o = document.getElementById('pmg'); if (!o) return;
      o.id = ''; o.classList.remove('on'); setTimeout(() => o.remove(), 230);
      if (pmGateOpener && pmGateOpener.focus) { try { pmGateOpener.focus({ preventScroll: true }); } catch (e) {} } pmGateOpener = null;
    }
    function pmGateMaybe(id, kind) {
      if (!acct.user && hintGet()) return;   // 로그인 복원 중이면 기다린다 (이미 로그인한 사람에게 로그인 안내가 번쩍이지 않게)
      if (acct.user && !PRM.loaded) return;  // 이용권 확인 중
      if (PRM.unlocked.has(id)) { pmGateClose(); return; }
      const cur = document.getElementById('pmg');
      if (cur) { if (cur.dataset.id === id) { pmGateFill(cur, id, kind); return; } cur.remove(); }
      if (pmGateId === id) return;           // 이번 방문에서 이미 닫았다
      pmGateId = id; pmGateOpener = document.activeElement;
      const o = document.createElement('div'); o.id = 'pmg'; o.className = 'pmg'; o.dataset.id = id;
      o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'pmgT');
      o.addEventListener('click', (e) => { if (e.target === o) pmGateClose(); });
      document.body.appendChild(o); pmGateFill(o, id, kind);
      requestAnimationFrame(() => { o.classList.add('on'); const f = o.querySelector('.pmg-cta') || o.querySelector('.pmg-later'); if (f) f.focus({ preventScroll: true }); });
    }
    function pmGateFill(o, id, kind) {
      let title, sub, tick, ic, pts;
      if (kind === 'jx') {
        const m = JX_META[id] || { t: '직무 체험', d: '' };
        title = m.t; sub = m.d; tick = 'JOB EXPERIENCE'; ic = ico('flask');
        pts = ['<b>직접 해 보기</b> — 실제 업무처럼 판단하고 결과를 바로 확인해요', '<b>점수와 복기</b> — 끝나면 내가 한 행동을 순서대로 되짚어 봐요'];
      } else {
        const k = id.slice(4), L = LABS[k], gt = allTheories.find((x) => x.category === ADV_CAT && x.lab === k);
        title = L.title; sub = L.desc; tick = 'EQUIPMENT LAB'; ic = ico('flask');
        pts = ['<b>업무 3건</b> — 정비 후 기준 확인, 불량 원인 찾기, 제약 안에서 조건 만들기', '<b>직접 운전</b> — 조건을 정하고 장비를 단계대로 돌려 단면과 측정값 확인', '<b>보고와 결과</b> — 동료의 질문에 답하고 작업 보고서와 실험 기록 확인']
          .concat(gt ? [`<b>짝이 되는 가이드</b> — ${escH(gt.title)}`] : []);
      }
      const body = passScope(false) + priceLine() + `<button type="button" class="pmg-cta" onclick="payFromGate()">이용권 보기</button>`
        + (acct.user ? '' : '<button type="button" class="pm-have" onclick="pmGateLogin()">이용권이 있으면 로그인</button>');
      o.innerHTML = `<div class="pmg-card"><button type="button" class="pmg-x" aria-label="닫기" onclick="pmGateClose()">✕</button>`
        + `<div class="pmg-ic" aria-hidden="true">${ic}</div><span class="pmg-tick"><i></i>${tick}</span><h3 id="pmgT">${escH(title)}</h3><p class="pmg-sub">${escH(sub)}</p>`
        + `<ul class="pmg-pts">${pts.map((x) => `<li>${x}</li>`).join('')}</ul>${body}`
        + `<button type="button" class="pmg-later" onclick="pmGateClose()">나중에 볼게요</button></div>`;
    }
    function pmGateLogin() { pmGateId = null; pmGateClose(); openAcct(); }
    function payFromGate() { pmGateClose(); payOpen(); }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.getElementById('pmg')) pmGateClose(); });

    function premiumLock(id, kind) {
      const el = document.createElement('div'); el.className = 'pm-lock';
      const whatTopic = kind === 'jx' ? '이 직무 체험은' : kind === 'lab' ? '이 장비 체험은' : '이 글의 나머지는';
      const head = (ic, t, p) => `<div class="pml-ic" aria-hidden="true">${ico(ic)}</div><h4>${t}</h4>${p ? `<p>${p}</p>` : ''}`;
      let h;
      if (acct.user && !PRM.loaded) h = head('lock', '확인하는 중…');
      else if (PRM.unlocked.has(id)) h = head('unlock', '불러오는 중…');
      else h = head('lock', `${whatTopic} 이용권으로 열려요`, '이용권이 있으면 기간 중 무제한으로 볼 수 있어요.') + passScope(false) + priceLine() + `<div class="pml-btns"><button type="button" class="tkb" onclick="payOpen()">이용권 보기</button></div>`
        + (acct.user ? '' : '<button type="button" class="pm-have" onclick="openAcct()">이용권이 있으면 로그인</button>');
      el.innerHTML = h; return el;
    }
    async function acctInit() {
      const btn = document.getElementById('acctBtn'); if (!btn || acct.ready) return;
      try { await new Promise((res) => { const s = document.createElement('script'); s.src = ROOT + 'firebase-config.js?v=' + Date.now(); s.onload = s.onerror = res; document.head.appendChild(s); }); } catch (e) {}
      const cfg = window.FIREBASE_CONFIG; if (!cfg || !cfg.apiKey) return;
      acct.ready = true; btn.classList.remove('hidden'); renderAcct();
      if (hintGet()) idle(() => acctSdk().catch(() => {}), 4000);
      else try { indexedDB.databases().then((l) => { if (l.some((d) => d.name === 'firebaseLocalStorageDb')) idle(() => acctSdk().catch(() => {}), 4000); }).catch(() => {}); } catch (e) {}   // 힌트가 없어도 로그인 흔적이 있으면 이어 붙인다
    }
    // 인스타그램·카카오톡 같은 앱 안의 브라우저는 구글이 로그인을 막는다(disallowed_useragent)
    const IN_APP = (() => { const u = navigator.userAgent || ''; return /KAKAOTALK/i.test(u) ? 'kakao' : /\bLine\//i.test(u) ? 'line' : /Instagram|FBAN|FBAV|FB_IAB|NAVER\(inapp|DaumApps|everytimeApp|; wv\)/i.test(u) ? 'etc' : ''; })();
    function inAppHtml() {
      const url = location.href;
      const out = IN_APP === 'kakao' ? 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url)
        : IN_APP === 'line' ? url.split('#')[0] + (location.search ? '&' : '?') + 'openExternalBrowser=1'
        : /Android/i.test(navigator.userAgent) ? `intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;end` : '';
      return `<div class="ac-inapp"><b>이 앱 안에서는 구글 로그인 불가</b><p>${out ? '바깥 브라우저에서 열면 로그인 가능' : '오른쪽 위 ⋯ 메뉴의 ‘외부 브라우저에서 열기’, 또는 주소 복사 후 Safari에서 열기'}</p>`
        + (out ? `<a class="pbtn" href="${escH(out)}">브라우저로 열기</a>` : '')
        + `<button type="button" class="ac-copy" onclick="inAppCopy(this)">주소 복사</button><p class="ac-url">${escH(url)}</p></div>`;
    }
    function inAppCopy(btn) {
      const done = () => { btn.textContent = '복사됨'; };
      const old = () => { const a = document.createElement('textarea'); a.value = location.href; document.body.appendChild(a); a.select(); try { if (document.execCommand('copy')) done(); } catch (e) {} a.remove(); };
      try { navigator.clipboard.writeText(location.href).then(done, old); } catch (e) { old(); }
    }
    async function acctSignIn() {
      if (IN_APP) { openAcct(); return; }
      if (!fb) { acct.err = '로그인 모듈을 아직 불러오는 중이에요. 잠시 뒤 다시 눌러 주세요.'; renderAcct(); return; }
      acct.err = ''; hintSet(true); const prov = new fb.U.GoogleAuthProvider();
      try { await fb.U.signInWithPopup(fb.auth, prov); }
      catch (e) {
        if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return;
        if (e && e.code === 'auth/popup-blocked') { try { await fb.U.signInWithRedirect(fb.auth, prov); return; } catch (e2) { e = e2; } }
        acct.err = acctErr(e); renderAcct();
      }
    }
    async function acctSignOut(wipe) {
      if (!fb) return; await syncNow();   // 평소엔 묻지 않고 로그아웃만 한다. 공용 기기는 '로그아웃하고 이 기기 기록 지우기'를 쓴다.
      try { await fb.U.signOut(fb.auth); } catch (e) {}
      hintSet(false);
      if (wipe) { SYNC_KEYS.concat([TODAY_KEY, 'semicarve-forest-v1', 'semicarve-forest-v1-backup', 'semicarve-forest-sync', 'fabdust.clr', 'fabdust.rst', 'fabdust.intro2', 'fabdust.t0', 'fabdust.t1', 'fabdust.t2', 'fabdust.t3', 'fabdust.t4', 'fabdust.t5', 'semicarve-dust-sync']).forEach((k) => { try { localStorage.removeItem(k); } catch (e) {} }); starredIds = []; wrongNotes = {}; stats = { cats: {}, topics: {}, total: { r: 0, t: 0 } }; attendDays = []; dayLog = {}; reloadFromStorage(); }
      closeAcct();
    }
    async function acctDelete() {
      if (!fb || !acct.user) return;
      // 서버 기록부터 지운다. 서버가 거부하면(환불 처리 중) 아무것도 지우지 않고 멈춘다.
      try { await meLoad(); } catch (e) {}
      const passMsg = PRM.pass.active && !PRM.pass.unlimited ? '\n\n⚠ 사용 중인 이용권의 남은 기간도 사라져요. 환불은 삭제 전에 「결제 내역 · 환불 문의」에서 신청해 주세요.' : '';
      if (!confirm('계정에 저장된 학습 기록을 모두 삭제할까요?\n이 기기에 있는 기록은 그대로 남지만, 다른 기기와의 동기화는 끊겨요.\n삭제한 기록은 되돌릴 수 없어요.' + passMsg + '\n\n결제·이용 기록은 법령에 따라 5년간 보관돼요.')) return;
      try {
        const r = await apiJson('/account/delete', 'POST', { confirm: true });
        if (r.status !== 200 || !r.body.ok) {
          acct.err = r.status === 409 && r.body.error === 'refund_in_progress' ? '환불이 처리 중이에요. 완료된 뒤 다시 시도해 주세요.' : '서버 기록을 삭제하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
          renderAcct(); return;
        }
      } catch (e) { acct.err = '서버와 연결하지 못했어요. 네트워크를 확인하고 다시 시도해 주세요.'; renderAcct(); return; }
      try { await fbStore(); await fb.deleteDoc(fb.doc(fb.db, 'users', acct.user.uid)); try { await acct.user.delete(); } catch (e) {} try { await fb.U.signOut(fb.auth); } catch (e) {} hintSet(false); closeAcct(); alert('계정에 저장된 기록을 삭제했어요.'); }
      catch (e) { acct.err = acctErr(e); renderAcct(); }
    }
    const gLogo = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
    function openAcct() { let o = document.getElementById('acctM'); if (!o) { o = document.createElement('div'); o.id = 'acctM'; o.className = 'wl'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', '내 계정'); o.addEventListener('click', (e) => { if (e.target === o) closeAcct(); }); document.body.appendChild(o); } renderAcct(); requestAnimationFrame(() => o.classList.add('on')); acctSdk().catch(() => {}); }
    function closeAcct() { const o = document.getElementById('acctM'); if (!o) return; o.classList.remove('on'); setTimeout(() => o.remove(), 220); }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.getElementById('acctM')) closeAcct(); });
    function ago(t) { if (!t) return '아직 동기화 전'; const s = Math.round((Date.now() - t) / 1000); return s < 10 ? '방금 전' : s < 60 ? `${s}초 전` : s < 3600 ? `${Math.round(s / 60)}분 전` : `${Math.round(s / 3600)}시간 전`; }
    function renderAcct() {
      if (currentViewId === 'view-menu') renderMenu();
      const btn = document.getElementById('acctBtn');
      if (btn) { const u = acct.user; btn.innerHTML = u ? (u.photoURL ? `<img src="${escH(u.photoURL)}" alt="" referrerpolicy="no-referrer" class="w-7 h-7 rounded-full">` : `<b class="text-xs">${escH((u.displayName || u.email || '?').slice(0, 1).toUpperCase())}</b>`) : '로그인'; btn.title = u ? `${u.displayName || u.email} · 로그인됨` : '로그인'; btn.classList.toggle('acct-on', !!u); btn.classList.toggle('acct-off', !u); }
      const o = document.getElementById('acctM'); if (!o) return;
      const u = acct.user, priv = `<a href="${ROOT}privacy.html" target="_blank" rel="noopener" class="underline">개인정보 처리방침</a>`, err = acct.err ? `<p class="ac-err">${escH(acct.err)}</p>` : '';
      o.innerHTML = u ? `<div class="wl-card ac-card"><div class="wl-top"><div><p class="eyebrow">MY ACCOUNT</p><h3>내 계정</h3></div><button type="button" class="wl-x" onclick="closeAcct()" aria-label="닫기">✕</button></div>
          <div class="ac-me">${u.photoURL ? `<img src="${escH(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : '<span>👤</span>'}<div><b>${escH(u.displayName || '구글 계정')}</b><p>${escH(u.email || '')}</p></div></div>
          <div class="ac-stat"><span>${acct.busy ? '동기화 중…' : '마지막 동기화'}</span><b>${acct.busy ? '' : ago(acct.last)}</b></div>
          <div class="ac-stat"><span>이용권</span><b>${PRM.pass.unlimited ? '무기한' : PRM.pass.active && PRM.pass.until ? `${payDate(PRM.pass.until)}까지 · 무제한` : '없음'}</b></div>
          <button type="button" class="pay-open" onclick="payOpen()">${ico('unlock')} 이용권 보기</button>
          <button type="button" class="earn-link" onclick="payOpen('history')">${ico('info')} 결제 내역 · 환불 문의</button>
          <p class="ac-note">출석 ${attendDays.length}일 · 오답 노트 ${Object.keys(wrongNotes).length}개 · 즐겨찾기 ${starredIds.length}개가 이 계정과 연결돼 있어요. 기록은 이 기기와 계정에 함께 저장돼요.</p>${err}
          <div class="ac-btns"><button type="button" class="pbtn" onclick="syncNow()" ${acct.busy ? 'disabled' : ''}>지금 동기화</button><button type="button" class="ac-ghost" onclick="acctSignOut()">로그아웃</button></div>
          <button type="button" class="ac-del" onclick="if(confirm('로그아웃하고 이 기기에 저장된 학습 기록을 지울까요?\n(기록은 계정에 남아 있어서 다시 로그인하면 돌아와요.)'))acctSignOut(true)">공용 기기라면: 로그아웃하고 이 기기 기록 지우기</button>
          <button type="button" class="ac-del" onclick="acctDelete()">계정에 저장된 내 기록 삭제</button><p class="ac-priv">${priv}</p></div>`
        : `<div class="wl-card ac-card"><div class="wl-top"><div><p class="eyebrow">MY ACCOUNT</p><h3>내 기록을 계정에 저장하기</h3></div><button type="button" class="wl-x" onclick="closeAcct()" aria-label="닫기">✕</button></div>
          <ul class="ac-list"><li>폰과 PC에서 같은 출석·웨이퍼·오답 노트를 이어 쓸 수 있어요</li><li>브라우저 데이터를 지워도 기록이 남아요</li><li>지금까지 이 기기에 쌓은 기록은 그대로 계정으로 합쳐져요</li></ul>
          ${IN_APP ? inAppHtml() : `<button type="button" class="ac-google" onclick="acctSignIn()">${gLogo}<span>구글로 로그인</span></button>`}${IN_APP ? '' : err}
          <p class="ac-note">기본 이론·문제·단어장·전공 면접·오답 노트는 로그인 없이 쓸 수 있어요. 무료 맛보기도 로그인 없이 볼 수 있고, 이용권은 로그인이 필요해요. 구글 이름·이메일·프로필 사진과 학습 기록만 저장해요.</p><p class="ac-priv">${priv}</p></div>`;
    }
    idle(acctInit, 3000);
    function updateNav() {
      const v = currentViewId, map = { 'view-lobby': 'home', 'view-game': 'game', 'view-flow': 'home', 'view-experience': 'experience', 'view-equip': 'experience', 'view-jx-process': 'experience', 'view-jx-field': 'experience', 'view-jx-quality': 'experience', 'view-jx-design': 'experience', 'view-jx-run': 'experience', 'view-lab': 'experience', 'view-parts': 'parts', 'view-glossary': 'glossary', 'view-path': 'home', 'view-guide': 'home', 'view-subjects': 'subjects', 'view-learning': 'theory', 'view-quiz': 'quiz', 'view-result': currentMode === 'interview' ? 'interview' : 'quiz', 'view-interview': 'interview', 'view-exam': 'quiz', 'view-note': 'note', 'view-careers': 'careers', 'view-roadmap': 'roadmap', 'view-formula': 'formula', 'view-board': 'board', 'view-log': 'log', 'view-menu': 'menu', 'view-setup': currentMode === 'interview' ? 'interview' : (document.getElementById('examToggle') && document.getElementById('examToggle').checked ? 'exam' : 'quiz') };
      document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === map[v] || (b.classList.contains('mt-btn') && (v === 'view-glossary' && b.dataset.nav === 'theory' || b.dataset.nav === 'menu' && ['careers', 'roadmap', 'formula', 'experience', 'parts', 'note', 'subjects', 'board', 'game', 'log'].includes(map[v])))));
      document.querySelectorAll('.nav-grp').forEach(g => g.firstElementChild.classList.toggle('active', !!g.querySelector('.nav-it.active')));
      document.body.dataset.view = v; document.body.dataset.lvl = learnState.level;   // 모바일 화면 조정용 (하단 탭 숨김, 이론 머리글 숨김)
    }
    // PC 상단 메뉴 묶음: 마우스를 올리거나 누르면 열리고, 바깥을 누르거나 Esc 로 닫혀요
    (function () {
      const nav = document.querySelector('.app-nav'); if (!nav) return;
      const grps = [...nav.querySelectorAll('.nav-grp')], mouse = matchMedia('(hover: hover) and (pointer: fine)');
      const set = (g, on) => { g.classList.toggle('open', on); g.firstElementChild.setAttribute('aria-expanded', on); };
      const closeAll = (keep) => grps.forEach(g => { if (g !== keep) set(g, false); });
      grps.forEach(g => {
        let t = 0;
        g.firstElementChild.addEventListener('click', (e) => { const on = (mouse.matches && e.detail > 0) || !g.classList.contains('open'); closeAll(g); set(g, on); });
        g.addEventListener('mouseenter', () => { if (!mouse.matches) return; clearTimeout(t); closeAll(g); set(g, true); });
        g.addEventListener('mouseleave', () => { if (mouse.matches) t = setTimeout(() => set(g, false), 160); });
        g.addEventListener('focusout', (e) => { if (e.relatedTarget && !g.contains(e.relatedTarget)) set(g, false); });
        g.lastElementChild.addEventListener('click', () => set(g, false));
      });
      document.addEventListener('click', (e) => { if (!nav.contains(e.target)) closeAll(); });
      document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; const g = grps.find(x => x.classList.contains('open')); if (g) { set(g, false); g.firstElementChild.focus(); } });
    })();
    // 모바일 '더보기' 탭
    function renderMenu() {
      const el = (id) => document.getElementById(id); if (!el('view-menu')) return;
      const u = acct.user, dark = document.documentElement.classList.contains('dark');
      el('mnAcct').classList.toggle('hidden', !acct.ready);
      el('mnName').textContent = u ? (u.displayName || u.email || '') : (window.LANG === 'en' ? 'Log in' : '로그인');
      el('mnSub').textContent = u ? '내 계정' : '폰과 PC에서 기록을 이어서 써요';
      el('mnAv').innerHTML = u && u.photoURL ? `<img src="${escH(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : '👤';
      el('mnPass').textContent = PRM.pass.unlimited ? '무기한' : PRM.pass.active && PRM.pass.until ? Math.max(1, Math.ceil((PRM.pass.until - Date.now()) / 86400000)) + '일' : '없음';
      el('mnDays').textContent = attendDays.length;
      el('mnWrong').textContent = allQuizData.filter(q => wrongNotes[q.id]).length;
      el('mnDark').setAttribute('aria-checked', dark);
      el('mnLang').textContent = window.LANG === 'en' ? '한국어' : 'English';
      el('mnPwa').classList.toggle('hidden', !installEvt);
    }
    function renderHome() {
      const el = (id) => document.getElementById(id); if (!el('homeSubjects')) return;
      const T = stats.total, pct = T.t ? Math.round(T.r / T.t * 100) : 0, wc = allQuizData.filter(q => wrongNotes[q.id]).length, t = todayData();
      if (el('hvWrong')) { el('hvWrong').textContent = wc; el('hvRate').textContent = T.t ? pct + '%' : '–'; }
      const intro = el('introSec'); if (intro) { let seen = false; try { seen = !!localStorage.getItem('semiCbtIntroSeen'); } catch (e) {} intro.classList.toggle('hidden', seen || attendDays.length > 0 || stats.total.t > 0); }
      renderRoutine();
      if (!attendBusy) renderWaferPanel(false);
      updateHeaderChip();
    }
    function startCategory(kind, cat) { folderCtx = { category: cat, subject: null }; startFolder(kind); }
    // =====================================================
    // 📊 학습 통계: 요약 · 다음 할 일 · 2주 추이 · 주제 지도 · 과목별 · 난이도/유형 · 학습 폭
    // =====================================================
    const an = { topic: '', day: '', subj: -1, all: false };
    const anPct = (r, t) => t ? Math.round(r / t * 100) : null;
    const anLv = (p) => p === null ? 'none' : p >= 80 ? 'ok' : p >= 50 ? 'mid' : 'low';
    // 주제별 성적: 최근 6번의 결과(h)가 있으면 그것으로, 없으면 누적
    function anTopic(cat, topic) {
      const v = stats.topics[cat + '||' + topic]; if (!v || !v.t) return { t: 0, p: null, h: '' };
      const h = v.h || ''; return { t: v.t, r: v.r, h, p: h ? anPct([...h].filter(c => c === '1').length, h.length) : anPct(v.r, v.t) };
    }
    // 풀어 본 문제: 이번 개편 뒤의 기록(seen) + 오답 노트에 있는 문제
    const anSeen = (q) => !!((stats.seen && q.id in stats.seen) || wrongNotes[q.id]);
    function anTopicQuiz(key) {
      const [c, t] = key.split('||'), pool = allQuizData.filter(q => (q.category || '기타') === c && (q.topic || '기타') === t);
      quizFrom(pool.sort((a, b) => anSeen(a) - anSeen(b)).slice(0, 10));
    }
    function anSummary() {
      const T = stats.total, p = anPct(T.r, T.t), seen = allQuizData.filter(anSeen).length, done = allQuizData.filter(q => (wrongNotes[q.id] || {}).done).length, today = dateStr();
      const sum = (from) => { let n = 0; for (let i = from; i < from + 7; i++) n += dayAmt(dayLog[dShift(today, -i)]); return n; }, now = sum(0), before = sum(7), diff = now - before;
      const kpi = (label, val, sub) => `<div><small>${label}</small><b>${val}</b><span>${sub}</span></div>`;
      const r = 42, c = 2 * Math.PI * r;
      return `<section class="an-card an-sum"><div class="an-ring" data-lv="${anLv(p)}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}"/>${p ? `<circle class="v" cx="50" cy="50" r="${r}" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}"/>` : ''}</svg><div><b>${p === null ? '–' : p + '<i>%</i>'}</b><small>${jW('누적 정답률', 'Accuracy')}</small></div></div>
        <div class="an-kpi">${kpi(jW('푼 문제', 'Answered'), T.t, jW('누적', 'All time'))}${kpi(jW('풀어 본 문제', 'Covered'), `${seen}<i>/${allQuizData.length}</i>`, jW('전체의 ', '') + (anPct(seen, allQuizData.length) || 0) + '%')}${kpi(jW('최근 7일 학습량', 'Last 7 days'), now, before || now ? jW(`이전 7일 대비 ${diff >= 0 ? '+' : ''}${diff}`, `${diff >= 0 ? '+' : ''}${diff} vs prior week`) : jW('기록 없음', 'No records'))}${kpi(jW('익힌 오답', 'Mastered'), done, jW(`연속 출석 ${streakNow()}일`, `${streakNow()}-day streak`))}</div></section>`;
    }
    function anNext() {
      const rows = [], due = srsDue().length;
      if (due) rows.push([jW('복습 대기', 'Due for review'), jW(`${due}문제`, `${due} questions`), 'srs', jW('복습', 'Review')]);
      const weak = Object.keys(stats.topics).map(k => { const [c, t] = k.split('||'); return Object.assign({ k, t2: t }, anTopic(c, t)); }).filter(x => x.t >= 2 && x.p < 70 && allQuizData.some(q => q.topic === x.t2)).sort((a, b) => a.p - b.p || b.t - a.t);
      if (weak.length) rows.push([jW('가장 약한 주제', 'Weakest topic'), `${escH(nbTopic(weak[0].t2))} <em>${weak[0].p}%</em>`, 'weak', jW('풀기', 'Practice'), weak[0].k]);
      const fresh = allQuizData.filter(q => !anSeen(q)).length;
      if (fresh) rows.push([jW('안 푼 문제', 'Not tried yet'), jW(`${fresh}문제`, `${fresh} questions`), 'fresh', jW('10문제', 'Try 10')]);
      rows.push([jW('실력 점검', 'Check yourself'), jW('시간 제한 모의고사', 'Timed mock exam'), 'exam', jW('응시', 'Start')]);
      return `<section class="an-card"><h3 class="an-h">${jW('다음 할 일', 'Next up')}</h3><ul class="an-next">${rows.slice(0, 3).map(([k, v, a, b, x]) => `<li><div><small>${k}</small><b>${v}</b></div><button type="button" class="an-btn" data-a="${a}"${x ? ` data-v="${escH(x)}"` : ''}>${b}</button></li>`).join('')}</ul></section>`;
    }
    // 최근 14일: 학습량 막대(문제·면접·이론)와 일별 정답률
    function anTrend() {
      const today = dateStr(), days = []; for (let i = 13; i >= 0; i--) { const d = dShift(today, -i), e = dayLog[d] || {}, a = (stats.days || {})[d]; days.push({ d, q: e.q || 0, iv: e.iv || 0, th: (e.th || []).length, a: a && a[1] ? anPct(a[0], a[1]) : null, an: a ? a[1] : 0 }); }
      if (!days.some(x => x.q + x.iv + x.th)) return `<section class="an-card"><div class="an-hrow"><h3 class="an-h">${jW('최근 14일', 'Last 14 days')}</h3><button type="button" class="an-link" data-a="log">${jW('날짜별 기록', 'Daily log')} ›</button></div><p class="an-note">${jW('문제·면접·이론을 학습하면 날짜별로 표시', 'Your daily quiz, interview and reading activity appears here')}</p></section>`;
      const max = Math.max(5, ...days.map(x => x.q + x.iv + x.th)), sel = days.find(x => x.d === an.day) || days[13];
      const pts = days.map((x, i) => x.a === null ? null : [(i + .5) * 20, 44 - x.a * .38]).filter(Boolean);
      return `<section class="an-card"><div class="an-hrow"><h3 class="an-h">${jW('최근 14일', 'Last 14 days')}</h3><button type="button" class="an-link" data-a="log">${jW('날짜별 기록', 'Daily log')} ›</button></div>
        <p class="an-cap"><b>${dMd(sel.d)}</b><span class="q">${jW('문제', 'Quiz')} ${sel.q}</span><span class="iv">${jW('면접', 'Interview')} ${sel.iv}</span><span class="th">${jW('이론', 'Theory')} ${sel.th}</span><span>${sel.a === null ? jW('정답률 –', 'Accuracy –') : jW('정답률 ', 'Accuracy ') + sel.a + '%'}</span></p>
        <div class="an-bars">${days.map((x, i) => `<button type="button" data-a="day" data-v="${x.d}" aria-pressed="${x.d === sel.d}" aria-label="${dMd(x.d)} ${x.q + x.iv + x.th}"><span>${['th', 'iv', 'q'].map(k => x[k] ? `<i class="${k}" style="height:${(x[k] / max * 100).toFixed(1)}%"></i>` : '').join('')}</span><em>${i % 2 ? dMd(x.d) : ''}</em></button>`).join('')}</div>
        ${pts.length > 1 ? `<h4 class="an-h4">${jW('일별 정답률', 'Daily accuracy')}</h4><svg class="an-line" viewBox="0 0 280 48" preserveAspectRatio="none" aria-hidden="true"><path class="g" d="M0 6H280M0 25H280M0 44H280"/><polyline points="${pts.map(p => p.join(',')).join(' ')}"/>${pts.map(p => `<path class="d" d="M${p[0]} ${p[1].toFixed(1)}h.01"/>`).join('')}</svg>` : ''}</section>`;
    }
    // 주제 지도: 과목마다 주제 하나가 칩 한 칸. 색은 최근 정답률
    function anMap() {
      const groups = RING_CATS.map(([c], i) => ({ c, i, ts: [...new Set(allQuizData.filter(q => q.category === c).map(q => q.topic || '기타'))] })).filter(g => g.ts.length);
      let sel = '';
      const html = groups.map(g => {
        const cells = g.ts.map(name => Object.assign({ name }, anTopic(g.c, name))), tried = cells.filter(x => x.t).length, here = cells.find(x => g.c + '||' + x.name === an.topic);
        if (here) {
          const pool = allQuizData.filter(q => q.category === g.c && (q.topic || '기타') === here.name), th = pool.map(theoryFor).find(Boolean);
          sel = `<div class="an-pick"><div><b>${escH(nbTopic(here.name))}</b><p>${here.t ? jW(`최근 ${here.p}% · 누적 ${here.r}/${here.t}`, `Recent ${here.p}% · total ${here.r}/${here.t}`) : jW('아직 안 푼 주제', 'Not tried yet')} · ${jW(`${pool.length}문제`, `${pool.length} questions`)}</p>${here.h ? `<span class="an-hist" aria-label="${jW('최근 결과', 'Recent results')}">${[...here.h].map(c => `<i class="${c === '1' ? 'ok' : 'low'}">${c === '1' ? '○' : '×'}</i>`).join('')}</span>` : ''}</div>
            <div class="an-acts">${th ? `<button type="button" class="an-btn" data-a="theory" data-v="${escH(th.id)}">${jW('이론', 'Read')}</button>` : ''}<button type="button" class="an-btn solid" data-a="weak" data-v="${escH(g.c + '||' + here.name)}">${jW('풀기', 'Practice')}</button></div></div>`;
        }
        return `<div class="an-grp"><p><b>${nbCatName(g.c)}</b><span>${tried}/${g.ts.length}</span></p><div class="an-dies">${cells.map(x => `<button type="button" class="${anLv(x.p)}" data-a="die" data-v="${escH(g.c + '||' + x.name)}" aria-pressed="${g.c + '||' + x.name === an.topic}" title="${escH(nbTopic(x.name))}" aria-label="${escH(nbTopic(x.name))} ${x.p === null ? jW('안 풂', 'not tried') : x.p + '%'}"></button>`).join('')}</div>${here ? sel : ''}</div>`;
      }).join('');
      return `<section class="an-card"><h3 class="an-h">${jW('주제 지도', 'Topic map')} <small>${jW('칸 하나가 주제 하나 · 눌러서 보기', 'One die per topic · tap to inspect')}</small></h3><p class="an-legend"><span class="ok">80% ${jW('이상', 'and up')}</span><span class="mid">50–79%</span><span class="low">50% ${jW('미만', 'below')}</span><span class="none">${jW('안 풂', 'Not tried')}</span></p>${html}</section>`;
    }
    function anSubjects() {
      const rows = RING_CATS.map(([c], i) => {
        const qs = allQuizData.filter(q => q.category === c), st = stats.cats[c] || { r: 0, t: 0 }, p = anPct(st.r, st.t), recent = subjectAcc(c), seen = qs.filter(anSeen).length;
        const topics = an.subj === i ? [...new Set(qs.map(q => q.topic || '기타'))].map(t => Object.assign({ n: t }, anTopic(c, t))).filter(x => x.t).sort((a, b) => a.p - b.p || b.t - a.t) : [];
        return { c, i, qs, st, p, recent, seen, topics };
      }).filter(x => x.qs.length).sort((a, b) => (a.p === null) - (b.p === null) || (a.p || 0) - (b.p || 0));
      return `<section class="an-card"><h3 class="an-h">${jW('과목별', 'By subject')} <small>${jW('정답률 낮은 순', 'Weakest first')}</small></h3>${rows.map(x => `<div class="an-row">
        <div class="an-rtop"><b>${nbCatName(x.c)}</b>${x.recent !== null && x.recent < .7 ? `<em>${jW('보충 필요', 'Needs work')}</em>` : ''}<span>${x.p === null ? jW('기록 없음', 'No records') : `${x.st.r}/${x.st.t} · ${x.p}%`}</span></div>
        <div class="an-bar ${anLv(x.p)}"><i style="width:${x.p || 0}%"></i></div>
        <div class="an-rsub"><span>${jW(`풀어 본 문제 ${x.seen}/${x.qs.length}`, `Covered ${x.seen}/${x.qs.length}`)}${x.recent === null ? '' : ' · ' + jW('최근 ', 'Recent ') + Math.round(x.recent * 100) + '%'}</span></div>
        <div class="an-acts"><button type="button" class="an-link" data-a="subj" data-v="${x.i}" aria-expanded="${an.subj === x.i}">${jW('주제별', 'Topics')} ${an.subj === x.i ? '▴' : '▾'}</button><button type="button" class="an-btn" data-a="read" data-v="${escH(x.c)}">${jW('이론', 'Read')}</button><button type="button" class="an-btn solid" data-a="cat" data-v="${escH(x.c)}">${jW('문제 풀기', 'Quiz')}</button></div>
        ${an.subj === x.i ? (x.topics.length ? `<ul class="an-tl">${x.topics.slice(0, an.all ? undefined : 6).map(t => `<li><button type="button" data-a="weak" data-v="${escH(x.c + '||' + t.n)}"><span>${escH(nbTopic(t.n))}</span><i class="an-bar ${anLv(t.p)}"><i style="width:${t.p}%"></i></i><em>${t.p}%</em></button></li>`).join('')}</ul>${x.topics.length > 6 ? `<button type="button" class="an-link" data-a="all">${an.all ? jW('접기', 'Show less') : jW(`주제 ${x.topics.length}개 모두 보기`, `All ${x.topics.length} topics`)}</button>` : ''}` : `<p class="an-note">${jW('이 과목은 아직 푼 문제 없음', 'Nothing answered in this subject yet')}</p>`) : ''}</div>`).join('')}</section>`;
    }
    // 난이도·유형별: 문제마다 마지막으로 푼 결과
    function anKinds() {
      const done = allQuizData.filter(q => stats.seen && q.id in stats.seen);
      const group = (key, order) => order.map(([v, ko, en]) => { const l = done.filter(q => q[key] === v), r = l.filter(q => stats.seen[q.id]).length, p = anPct(r, l.length); return l.length ? `<li><span>${jW(ko, en)}</span><i class="an-bar ${anLv(p)}"><i style="width:${p}%"></i></i><em>${p}%<small>${r}/${l.length}</small></em></li>` : ''; }).join('');
      const body = done.length < 10 ? `<p class="an-note">${jW(`10문제 이상 풀면 표시 (지금 ${done.length}문제)`, `Shown after 10 questions (${done.length} so far)`)}</p>`
        : `<div class="an-two"><div><h4 class="an-h4">${jW('난이도', 'Difficulty')}</h4><ul class="an-kl">${group('difficulty', [['초급', '초급', 'Beginner'], ['기초', '기초', 'Basic'], ['중급', '중급', 'Intermediate'], ['응용', '응용', 'Applied'], ['고급', '고급', 'Advanced']])}</ul></div><div><h4 class="an-h4">${jW('문제 유형', 'Question type')}</h4><ul class="an-kl">${group('type', [['concept', '개념', 'Concept'], ['compare', '비교', 'Compare'], ['calc', '계산', 'Calculation'], ['cause', '원인 분석', 'Cause'], ['scenario', '상황 판단', 'Scenario']])}</ul></div></div>`;
      return `<section class="an-card"><h3 class="an-h">${jW('난이도 · 유형', 'Difficulty and type')} <small>${jW('문제별 마지막 결과', 'Latest result per question')}</small></h3>${body}</section>`;
    }
    function anBreadth() {
      const ths = allTheories.filter(t => t.category !== ADV_CAT && t.content && !t.content.includes('채워질 예정')), read = ths.filter(t => pathState.read[t.id]).length;
      const words = Object.values(gmState.t || {}).filter(s => s.m).length, iv = allInterviewData.filter(q => !q.locked), rec = ivGet(), said = iv.filter(q => rec[q.id] && rec[q.id][0] !== 1).length;
      const tile = (a, label, val, w) => `<button type="button" data-a="${a}"><small>${label}</small><b>${val}</b>${w === null ? '' : `<i class="an-bar"><i style="width:${w}%"></i></i>`}</button>`;
      return `<section class="an-card"><h3 class="an-h">${jW('학습 폭', 'Breadth')}</h3><div class="an-tiles">${tile('goth', jW('읽은 이론', 'Articles read'), `${read}<i>/${ths.length}</i>`, anPct(read, ths.length) || 0)}${tile('goiv', jW('말할 수 있는 면접', 'Interview ready'), `${said}<i>/${iv.length}</i>`, anPct(said, iv.length) || 0)}${tile('gogl', jW('외운 용어', 'Terms learned'), words, null)}${tile('log', jW('누적 출석', 'Days attended'), attendDays.length, null)}</div></section>`;
    }
    function renderHomeSubjects() {
      const box = document.getElementById('homeSubjects'); if (!box) return;
      const rb = document.getElementById('subReset'); if (rb) rb.classList.toggle('hidden', !stats.total.t);
      if (!allQuizData.length) { box.innerHTML = `<p class="an-card an-empty">${jW('콘텐츠를 불러오는 중', 'Loading')}</p>`; return; }
      box.innerHTML = anSummary() + anNext() + `<div class="an-grid"><div>${anTrend()}${anSubjects()}</div><div>${anMap()}${anKinds()}${anBreadth()}</div></div>`;
    }
    document.getElementById('homeSubjects').addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a, v = b.dataset.v;
      if (a === 'srs') srsStart();
      else if (a === 'weak') anTopicQuiz(v);
      else if (a === 'fresh') quizFrom(allQuizData.filter(q => !anSeen(q)).sort(() => Math.random() - 0.5).slice(0, 10));
      else if (a === 'exam') openSetup('quiz', true);
      else if (a === 'day') { an.day = v; renderHomeSubjects(); }
      else if (a === 'die') { an.topic = an.topic === v ? '' : v; renderHomeSubjects(); }
      else if (a === 'subj') { an.subj = an.subj === +v ? -1 : +v; an.all = false; renderHomeSubjects(); }
      else if (a === 'all') { an.all = !an.all; renderHomeSubjects(); }
      else if (a === 'theory') openTheory(v);
      else if (a === 'read') navTo('view-learning', { level: 'category', category: v });
      else if (a === 'cat') startCategory('quiz', v);
      else if (a === 'goth') navTo('view-learning', { level: 'home' });
      else if (a === 'goiv') openSetup('interview');
      else if (a === 'gogl') glOpenView();
      else if (a === 'log') openWaferLog();
    });

    // =====================================================
    // 아이콘 시스템: 텍스트 속 이모지를 사이트 톤에 맞는 라인 SVG로 자동 교체
    // =====================================================
    const ICON = {
      search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
      folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      layers: '<path d="M12 3 3 8l9 5 9-5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5"/>',
      book: '<path d="M2 5.5C4 4 8 4 12 6c4-2 8-2 10-.5V19c-2-1.5-6-1.5-10 .5-4-2-8-2-10-.5z"/><path d="M12 6v13.5"/>',
      pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
      chat: '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.4A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" stroke-width="2.6"/>',
      timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
      home: '<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
      chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
      notebook: '<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z"/><path d="M9 3v18M12 8h4M12 12h4"/>',
      moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
      xcircle: '<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>',
      check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
      alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01" stroke-width="2.2"/>',
      repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
      grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
      bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
      trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
      file: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7"/>',
      pin: '<path d="M12 17v5M8 3h8l-1 7 3 3H6l3-3z"/>',
      link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
      x: '<path d="M6 6l12 12M18 6L6 18"/>',
      menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
      chevron: '<path d="M9 6l6 6-6 6"/>',
      star: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.3l-5.6 3 1.2-6.3L3 9.6l6.3-.8z"/>',
      starfill: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.3l-5.6 3 1.2-6.3L3 9.6l6.3-.8z" fill="currentColor"/>',
      help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.5v.4M12 17h.01"/>',
      compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
      cap: '<path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.5M22 9v5"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c.8-3.8 4-6 8-6s7.2 2.2 8 6"/>',
      gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>',
      flame: '<path d="M12 3c1 3.5 6 5.5 6 11a6 6 0 0 1-12 0c0-2.3 1-3.8 2.2-5 .2 1.8 1 2.8 2.1 3.2C9.8 8.8 10.2 5.4 12 3z"/>',
      chip: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><path d="M10 10h4v4h-4zM9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21"/>',
      factory: '<path d="M3 21V10l6 4v-4l6 4V4h4l1 17zM3 21h18M7 17.5h2M12 17.5h2"/>',
      flask: '<path d="M9.5 3h5M10.5 3v5.5L5.3 17.8A2 2 0 0 0 7 21h10a2 2 0 0 0 1.7-3.2L13.5 8.5V3M8 14.5h8"/>',
      rocket: '<path d="M12 15l-3-3c1.5-5 5-8.5 11-9-.500 6-4 9.5-9 11zM9 12H5l2.5-3.5L11 8M12 15v4l3.5-2.5.500-3.5M6.5 15.5C5 16 4 18 4 20c2 0 4-1 4.5-2.5"/>',
      briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4.5h6V7M3 13h18"/>',
      wrench: '<path d="M15 3.5a5 5 0 0 0-5.7 6.6L3.5 16a2.1 2.1 0 0 0 3 3l5.9-5.8A5 5 0 0 0 19 7.5l-3 3-2.5-2.5 3-3z"/>',
      mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
      phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>',
      gamepad: '<path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a3 3 0 0 1-3 3h-2.5L14 15h-4l-1.5 2H6a3 3 0 0 1-3-3zM7 11h3M8.5 9.5v3M16 11h.01"/>',
      lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
      unlock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 7.7-1.5"/>',
      gift: '<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C10 3 6 3.5 7 6M12 7c2-4 6-3.5 5-1"/>',
      leaf: '<path d="M5 19C5 9 11 4 20 4c0 10-6 15-12 15a8 8 0 0 1-3-.5zM5 20c2-5 5-8 9-10"/>',
      scope: '<path d="M6 21h13M9 21a7 7 0 0 0 7-12M10 3h4v10h-4zM8 16h8"/>',
      scale: '<path d="M12 4v17M7 21h10M4 7h16M4 7l-2 6a3 3 0 0 0 6 0zM20 7l-2 6a3 3 0 0 0 6 0"/>',
      sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8M14 4.5v5M8 14.5v5"/>',
      film: '<path d="M4 5h16v14H4zM8 5v14M16 5v14M4 9.5h4M4 14.5h4M16 9.5h4M16 14.5h4"/>',
      card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18"/>',
      box: '<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2zM4 7.2l8 4.3 8-4.3M12 11.5V21"/>',
      save: '<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>',
      none: ''
    };
    const EMOJI_ICON = { '🔍': 'search', '📁': 'folder', '📂': 'folder', '📚': 'layers', '📖': 'book', '📝': 'pencil', '✏': 'pencil', '🗣': 'chat', '⏱': 'timer', '🏠': 'home', '📊': 'chart', '📒': 'notebook', '🌙': 'moon', '☀': 'sun', '✨': 'none', '❌': 'xcircle', '✅': 'check', '⭕': 'check', '🚨': 'alert', '🔁': 'repeat', '🧩': 'grid', '🎯': 'target', '🏆': 'trophy', '📄': 'file', '📌': 'pin', '🔗': 'link', '✕': 'x', '☰': 'menu', '❯': 'chevron', '★': 'starfill', '☆': 'star', '🎉': 'none', '💪': 'none', '👍': 'none', '🧭': 'compass', '🎓': 'cap', '👤': 'user', '⚙': 'gear', '🔥': 'flame', '🧪': 'flask', '🏭': 'factory', '🔌': 'chip', '🚀': 'rocket', '🧰': 'briefcase', '💼': 'briefcase', '🛠': 'wrench', '🔧': 'wrench', '🎤': 'mic', '📱': 'phone', '📲': 'phone', '🎮': 'gamepad', '🥽': 'gamepad', '💡': 'bulb', '⚠': 'alert', '⏰': 'timer', '🔒': 'lock', '🔓': 'unlock', '🎁': 'gift', '🌱': 'leaf', '🔬': 'scope', '🔎': 'search', '⚖': 'scale', '🗂': 'folder', '🎚': 'sliders', '🎬': 'film', '💳': 'card', '📦': 'box', '💾': 'save', '📘': 'book', '🆕': 'file', '⚛': 'target', '🧱': 'grid', '🪚': 'wrench', '🕸': 'link', '🔘': 'target', '🤝': 'link', '🧠': 'bulb', '🤔': 'none' };
    const EMO_RE = new RegExp('(' + Object.keys(EMOJI_ICON).join('|') + ')\\uFE0F?', 'g');
    const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'OPTION', 'TITLE', 'INPUT']);
    function iconHTML(name) { return `<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg></span>`; }
    function iconize(root) {
      if (!root) return;
      const nodes = [];
      if (root.nodeType === 3) nodes.push(root);
      else if (root.nodeType === 1 && !SKIP_TAGS.has(root.tagName)) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) nodes.push(n); }
      nodes.forEach(n => {
        const par = n.parentNode; if (!par || SKIP_TAGS.has(par.tagName) || par.namespaceURI === 'http://www.w3.org/2000/svg' || !n.nodeValue || (par.closest && par.closest('[data-noicon]'))) return;
        EMO_RE.lastIndex = 0; if (!EMO_RE.test(n.nodeValue)) return;
        const html = n.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(EMO_RE, (m, ch) => { const k = EMOJI_ICON[ch]; return k === 'none' ? '' : iconHTML(k); });
        const tpl = document.createElement('template'); tpl.innerHTML = html; par.replaceChild(tpl.content, n);
      });
    }
    let emoPending = new Set(), emoRaf = 0;
    const emoObserver = new MutationObserver((muts) => {
      muts.forEach(m => { if (m.type === 'characterData') emoPending.add(m.target); else m.addedNodes.forEach(n => emoPending.add(n)); });
      if (!emoRaf) emoRaf = requestAnimationFrame(flushEmo);
    });
    function flushEmo() {
      emoRaf = 0;
      const set = emoPending; emoPending = new Set();
      emoObserver.disconnect();
      set.forEach(n => { if (!n.isConnected) return; for (let p = n.parentNode; p; p = p.parentNode) if (set.has(p)) return; iconize(n); });
      emoObserver.takeRecords();
      emoObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    iconize(document.body); emoObserver.observe(document.body, { childList: true, subtree: true, characterData: true });

    // ✨ 모션: 숫자 올라가기 / 보기 화면 전환 / 축하 효과
    const REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function countUp(el) {
      const to = parseFloat(el.dataset.cu); if (isNaN(to)) return; if (REDUCE || to === 0) { el.textContent = to; return; }
      const t0 = performance.now(), dur = 900;
      const f = (t) => { const p = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
    }
    function runCountUps(root) { (root || document).querySelectorAll('[data-cu]').forEach(countUp); }
    function confetti() {
      if (REDUCE) return; const colors = ['#67e8f9', '#818cf8', '#e879f9', '#fbbf24', '#34d399'];
      for (let i = 0; i < 46; i++) { const d = document.createElement('i'); d.className = 'confetti-piece'; d.style.left = (Math.random() * 100) + 'vw'; d.style.background = colors[i % colors.length];
        d.style.setProperty('--dx', ((Math.random() - .5) * 240) + 'px'); d.style.setProperty('--rot', (Math.random() * 900 - 450) + 'deg'); d.style.animationDelay = (Math.random() * .5) + 's'; d.style.animationDuration = (1.8 + Math.random() * 1.2) + 's';
        document.body.appendChild(d); setTimeout(() => d.remove(), 3500); }
    }
    // ===== 🚨 오류 제보 =====
    let reportTarget = null;
    function setReportMsg(text, kind) {
      const el = document.getElementById('reportMsg');
      el.textContent = text;
      el.className = 'text-xs mt-2 min-h-[1rem] ' + (kind === 'err' ? 'text-rose-500' : kind === 'ok' ? 'text-indigo-500' : 'text-slate-400');
    }
    function openReportModal() {
      const item = filteredSession[currentIndex];
      if (!item) return;
      reportTarget = { id: String(item.id || ''), text: String(item.question || '').slice(0, 120) };
      const short = reportTarget.text.length > 40 ? reportTarget.text.slice(0, 40) + '…' : reportTarget.text;
      document.getElementById('reportTarget').textContent = `대상: ${reportTarget.id} · ${short}`;
      document.getElementById('reportContent').value = '';
      document.getElementById('reportSubmitBtn').disabled = false;
      setReportMsg('', '');
      const m = document.getElementById('reportModal'); m.classList.remove('hidden'); m.classList.add('flex');
      setTimeout(() => document.getElementById('reportContent').focus(), 50);
    }
    function closeReportModal() {
      const m = document.getElementById('reportModal'); m.classList.remove('flex'); m.classList.add('hidden');
    }
    async function submitReport() {
      if (!reportTarget) return;
      const content = document.getElementById('reportContent').value.trim();
      if (content.length < 5) return setReportMsg('5자 이상 적어 주세요.', 'err');
      let last = 0; try { last = Number(localStorage.getItem('semiCbtLastReport') || 0); } catch (e) {}
      if (Date.now() - last < 15000) return setReportMsg('잠시 후 다시 제보해 주세요.', 'err');
      const btn = document.getElementById('reportSubmitBtn');
      btn.disabled = true; setReportMsg('전송 중...', 'info');
      await ensureSupabase();
      if (!supabaseClient) { btn.disabled = false; return setReportMsg('서버 연결에 실패했습니다. 잠시 후 다시 시도해 주세요.', 'err'); }
      const { error } = await supabaseClient.from('error_reports').insert({
        question_id: reportTarget.id,
        question_text: reportTarget.text,
        content: content,
        status: 'pending'
      });
      if (error) {
        console.error('제보 실패:', error);
        btn.disabled = false;
        return setReportMsg('전송 실패: ' + (error.message || '알 수 없는 오류'), 'err');
      }
      try { localStorage.setItem('semiCbtLastReport', String(Date.now())); } catch (e) {}
      setReportMsg('✅ 제보가 접수되었습니다. 감사합니다!', 'ok');
      setTimeout(closeReportModal, 1200);
    }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeReportModal(); });
    // 📁 폴더 단위 풀기: 폴더(대분류/소분류)에 속한 이론과 연결된 문제·면접을 모아서 출제
    let folderCtx = null;
    function folderPool(kind, category, subject) {
      const data = kind === 'quiz' ? allQuizData : ivOpenList(), map = new Map();
      allTheories.filter(t => t.category === category && (!subject || t.subject === subject) && !String(t.content).includes('채워질 예정'))
        .forEach(t => matchItems(data, t.title).forEach(x => map.set(x.id, x)));
      if (!subject) data.filter(x => x.category === category).forEach(x => map.set(x.id, x));
      return [...map.values()];
    }
    function folderBar(category, subject) {
      folderCtx = { category, subject };
      const q = folderPool('quiz', category, subject).length, i = folderPool('interview', category, subject).length;
      if (!q && !i) return '';
      const cls = 'flex-1 text-sm font-bold py-3 rounded-xl border transition disabled:opacity-40 disabled:cursor-not-allowed ';
      return `<div class="col-span-full mt-6 pt-6 border-t border-slate-200 dark:border-white/10">
        <p class="eyebrow mb-3" style="color:#94a3b8">PRACTICE · ${subject ? '이 폴더' : '이 분류'}로 연습하기</p>
        <div class="flex flex-col sm:flex-row gap-2.5">
          <button onclick="startFolder('quiz')" ${q ? '' : 'disabled'} class="${cls}border-slate-200 dark:border-white/15 bg-white dark:bg-[#0f1729] text-slate-700 dark:text-slate-200 fbtn fbtn-q hover:border-indigo-400 dark:hover:border-cyan-300/60">🧩 문제 풀기 <span class="text-xs text-slate-400">${q ? q + '문항' : '준비 중'}</span></button>
          <button onclick="startFolder('interview')" ${i ? '' : 'disabled'} class="${cls}border-slate-200 dark:border-white/15 bg-white dark:bg-[#0f1729] text-slate-700 dark:text-slate-200 fbtn fbtn-i hover:border-rose-400 dark:hover:border-rose-300/70">🗣️ 면접 연습 <span class="text-xs text-slate-400">${i ? i + '문항' : '준비 중'}</span></button></div></div>`;
    }
    function startFolder(kind) {
      if (!folderCtx) return;
      const list = folderPool(kind, folderCtx.category, folderCtx.subject); if (!list.length) return;
      filteredSession = list.sort(() => Math.random() - 0.5).slice(0, kind === 'quiz' ? 10 : 5);
      currentKeyword = null; currentIndex = 0; correctCount = 0; sessionLog = []; currentMode = kind;
      if (kind !== 'quiz') return ivEnter();
      navTo('view-quiz'); renderQuiz();
    }

    // ▶ 이어 풀기: 풀던 세션(문제/면접)을 저장해 두었다가 홈에서 이어서 시작
    const RESUME_KEY = 'semiCbtResume';
    function loadResume() {
      try { const r = JSON.parse(localStorage.getItem(RESUME_KEY)); if (r && r.ids && r.ids.length && r.next < r.ids.length && Date.now() - r.t < 7 * 864e5) return r; } catch (e) {}
      return null;
    }
    function saveResume() {
      if (currentMode !== 'quiz' && currentMode !== 'interview') return;
      if (currentIndex + 1 >= filteredSession.length) return clearResume();
      try { localStorage.setItem(RESUME_KEY, JSON.stringify({ mode: currentMode, ids: filteredSession.map(x => x.id), next: currentIndex + 1, correct: correctCount, kw: currentKeyword, log: sessionLog.map(r => r ? { id: r.q.id, picked: r.picked } : null), iv: currentMode === 'interview' ? ivLog.map(r => r ? [r.sec, r.hit, r.chk ? 1 : 0] : null) : undefined, t: Date.now() })); } catch (e) {}
    }
    function clearResume() { try { localStorage.removeItem(RESUME_KEY); } catch (e) {} renderResumeBanner(); }
    function renderResumeBanner() {
      const b = document.getElementById('resumeBanner'), r = loadResume();
      if (!r) { b.className = 'hidden'; b.innerHTML = ''; return; }
      b.className = 'bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30 rounded-2xl p-4 flex items-center gap-3';
      b.innerHTML = `<div class="flex-1 min-w-0"><div class="text-sm font-bold text-amber-800 dark:text-amber-400">▶ ${r.mode === 'quiz' ? '풀던 문제가' : '풀던 면접이'} 있어요</div><div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${r.next} / ${r.ids.length}문항까지 진행</div></div>
        <button onclick="resumeSession()" class="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-4 py-2 rounded-xl shrink-0">이어 풀기</button>
        <button onclick="clearResume()" aria-label="삭제" class="text-slate-400 hover:text-rose-500 text-lg px-1">✕</button>`;
    }
    function resumeSession() {
      const r = loadResume(); if (!r) return;
      const pool = r.mode === 'quiz' ? allQuizData : allInterviewData, list = r.ids.map(id => pool.find(x => x.id === id)).filter(Boolean);
      if (list.length !== r.ids.length) { clearResume(); return alert('일부 문항이 바뀌어서 이어 풀 수 없어요.'); }
      filteredSession = list; currentIndex = r.next; correctCount = r.correct || 0; currentKeyword = r.kw || null; currentMode = r.mode;
      sessionLog = (r.log || []).map(e => { const q = e && list.find(x => x.id === e.id); return q ? { q, picked: e.picked, ok: e.picked === q.answer } : null; });
      if (r.mode === 'interview') { ivLogFor = filteredSession; ivLog = (r.iv || []).map((e, k) => e && list[k] ? { q: list[k], sec: e[0], hit: e[1] || [], chk: !!e[2] } : null); }
      if (r.mode !== 'quiz') return ivEnter();
      navTo('view-quiz'); renderQuiz();
    }

    // 🔍 통합 검색 (이론 · 문제 · 면접)
    let searchTimer = null;
    function debouncedSearch() { clearTimeout(searchTimer); searchTimer = setTimeout(runGlobalSearch, 180); }
    const SX_HOT = ['식각', '노광', 'ALD', '문턱 전압', 'DRAM', 'HBM', 'FinFET', '수율'];
    function sxHot(b) { document.getElementById('globalSearchInput').value = b.textContent; runGlobalSearch(); }
    function runGlobalSearch() {
      const q = document.getElementById('globalSearchInput').value.trim().toLowerCase(), out = document.getElementById('globalSearchResults');
      const sec = 'text-xs font-bold text-slate-400 dark:text-slate-500 mb-2';
      const card = 'bg-white dark:bg-[#0f1729] border border-slate-200 dark:border-white/10 rounded-xl';
      if (!q) { out.innerHTML = `<p class="${sec}">자주 찾는 말</p><div class="sx-hot">${SX_HOT.map(w => `<button type="button" onclick="sxHot(this)">${w}</button>`).join('')}</div>`; return; }
      if (!glData) loadGlossary().then((d) => { if (d && currentViewId === 'view-search') runGlobalSearch(); });
      const has = (...vals) => vals.some(v => String(Array.isArray(v) ? v.join(' ') : v || '').toLowerCase().includes(q));
      const real = (t) => !String(t.content).includes('채워질 예정');
      const rank = (...ttl) => { const t = ttl.filter(Boolean).map(v => String(v).toLowerCase()); return t.includes(q) ? 0 : t.some(v => v.startsWith(q)) ? 1 : t.some(v => v.includes(q)) ? 2 : 3; };   // 제목이 꼭 맞는 것부터
      const top = (list, key) => list.map((x, i) => [key(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(a => a[2]);
      const th = top(allTheories.filter(t => real(t) && has(t.title, t.title_en, t.tags, pmBody(t))), t => rank(t.title, t.title_en)).slice(0, 8);
      const gl = glData ? top(glData.terms.map((t, i) => ({ t, i })).filter(o => has(o.t.t, o.t.t_en, o.t.en)), o => rank(o.t.t, o.t.t_en, o.t.en)).slice(0, 5) : [];
      const qs = top(allQuizData.filter(x => has(x.question, x.topic, x.options, x.explanation)), x => rank(x.topic)).slice(0, 15);
      const iv = top(allInterviewData.filter(x => has(x.question, x.topic, x.key_points, x.interview_answer)), x => rank(x.topic)).slice(0, 10);
      if (!th.length && !qs.length && !iv.length && !gl.length) { out.innerHTML = `<p class="text-center text-sm text-slate-400 py-10">'${escH(q)}' 검색 결과가 없어요.</p>`; return; }
      let h = '';
      if (th.length) h += `<div><p class="${sec}">📖 이론 ${th.length}</p><div class="space-y-2">${th.map(t => `<button onclick="openTheory('${escH(t.id)}')" class="${card} w-full text-left p-4 hover:border-indigo-400 dark:hover:border-[#67e8f9] transition"><div class="font-bold text-slate-900 dark:text-white">${escH(t.title)}</div><div class="text-[11px] text-slate-400 mt-1">${escH(t.category)} › ${escH(t.subject)}</div></button>`).join('')}</div></div>`;
      if (gl.length) h += `<div><p class="${sec}">용어 ${gl.length}</p><div class="space-y-2">${gl.map(({ t, i }) => `<button onclick="glFromTheory(${i})" class="${card} w-full text-left p-4 hover:border-indigo-400 dark:hover:border-[#67e8f9] transition"><div class="font-bold text-slate-900 dark:text-white">${escH(t.t_en || t.t)}${t.en ? ` <span class="text-xs font-medium text-slate-400">${escH(t.en)}</span>` : ''}</div><div class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">${escH(t.d)}</div></button>`).join('')}</div></div>`;
      if (qs.length) h += `<div><p class="${sec}">📝 문제 ${qs.length}</p><div class="space-y-2">${qs.map((x, n) => `<div class="${card}"><button data-sx="q${n}" class="w-full text-left p-4"><div class="text-[11px] text-slate-400 mb-1">${escH(x.category)}</div><div class="text-sm font-bold text-slate-800 dark:text-slate-100">${escH(x.question)}</div></button><div id="sx-q${n}" class="hidden px-4 pb-4 text-sm"><p class="text-emerald-600 dark:text-indigo-400 font-bold mb-2">정답: ${x.answer + 1}번 · ${escH(x.options[x.answer])}</p><p class="text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-[#0a1020] rounded-lg p-3">${escH(x.explanation)}</p>${theoryLinkHtml(x)}</div></div>`).join('')}</div></div>`;
      if (iv.length) h += `<div><p class="${sec}">🗣️ 면접 ${iv.length}</p><div class="space-y-2">${iv.map((x, n) => `<div class="${card}"><button data-sx="i${n}" class="w-full text-left p-4"><div class="text-[11px] text-slate-400 mb-1">${escH(x.category)}</div><div class="text-sm font-bold text-slate-800 dark:text-slate-100">${escH(x.question)}</div></button><div id="sx-i${n}" class="hidden px-4 pb-4 text-sm"><div class="flex flex-wrap gap-1 mb-2">${(x.key_points || []).map(k => `<span class="bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 px-2 py-0.5 rounded text-xs font-bold">#${escH(k)}</span>`).join('')}</div><p class="text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-[#0a1020] rounded-lg p-3">${escH(x.interview_answer)}</p></div></div>`).join('')}</div></div>`;
      out.innerHTML = h; applyMathRendering();
    }
    document.getElementById('globalSearchResults').addEventListener('click', (e) => { const b = e.target.closest('[data-sx]'); if (b) document.getElementById('sx-' + b.dataset.sx).classList.toggle('hidden'); });

    // ⌨️ 단축키 (PC): 숫자키=보기 선택, Enter/→/Space=다음, ←=이전(모의고사), S=즐겨찾기
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''))) return;
      if (!document.getElementById('reportModal').classList.contains('hidden')) return;
      const k = e.key, num = /^[1-9]$/.test(k) ? Number(k) - 1 : -1, next = (k === 'Enter' || k === ' ' || k === 'ArrowRight');
      const click = (el) => { if (el && !el.disabled) { e.preventDefault(); el.click(); return true; } return false; };
      if (currentViewId === 'view-quiz') {
        if (num >= 0) click(document.getElementById('qOptions').children[num]);
        else if (next && !document.getElementById('qExpBox').classList.contains('hidden')) click(document.getElementById('qNextBtn'));
        else if (k === 's' || k === 'S') toggleStar();
      } else if (currentViewId === 'view-interview') {
        if (next) { if (ivSkip) return ivSkip(); if (ivFinishTyping()) return; if (!document.getElementById('iRevealBtn').classList.contains('hidden')) click(document.getElementById('iRevealBtn')); else if (k !== ' ' || e.target === document.body) { if (k !== 'ArrowRight' && e.target.closest && e.target.closest('#iExpBox button')) return; click(document.getElementById('iNextBtn')); } }
      } else if (currentViewId === 'view-exam' && exam) {
        if (num >= 0) click(document.getElementById('exOptions').children[num]);
        else if (k === 'ArrowRight') examGo(1); else if (k === 'ArrowLeft') examGo(-1);
      }
    });


    // ===== 🧭 웨이퍼 한 장의 여정 (한눈에 보기) =====
    // 단계를 고르면 웨이퍼 단면 그림에 층이 하나씩 쌓인다. 내용(글)은 전부 여기에 직접 적은 것이라 AI 생성 글이 아니다.
    const FJ_FOLDER = '반도체 8대 공정';
    const FJ_STAGES = [
      { n: '웨이퍼', scene: 'A', title: '모래에서 얇은 원판으로', sub: '1단계 · 웨이퍼 제조', sub2: '1. 웨이퍼 제조 공정',
        what: '모래에서 뽑은 실리콘을 아주 높은 순도로 정제해 녹이고, 원자가 가지런히 배열된 단결정 기둥(잉곳)으로 키워요. 이 기둥을 얇게 잘라 거울처럼 연마하면 칩이 올라갈 바탕, 웨이퍼가 돼요.',
        why: '원자 배열이 흐트러지면 전기가 고르게 흐르지 못해요. 그래서 하나의 결정으로 이어진 실리콘이 필요해요. 지금은 지름 300 mm(12인치) 웨이퍼가 주로 쓰여요.',
        legend: [['si', '단결정 실리콘 웨이퍼']] },
      { n: '산화', scene: 'A', title: '표면에 유리막 입히기', sub: '2단계 · 산화 공정', sub2: '2. 산화 공정 (Oxidation)',
        what: '고온에서 산소나 수증기와 반응시켜 웨이퍼 표면에 아주 얇은 실리콘 산화막(SiO₂)을 만들어요. 실리콘이 스스로 유리 같은 막으로 변하는 거예요.',
        why: '산화막은 전기가 새지 않게 막아 주고, 뒤따르는 공정에서 표면을 보호하거나 가려 주는 역할을 해요. 트랜지스터의 게이트 절연막도 이 막에서 출발해요.',
        legend: [['si', '실리콘 웨이퍼'], ['ox', '산화막(SiO₂)']] },
      { n: '포토', scene: 'A', title: '회로 그림을 웨이퍼에 옮기기', sub: '3단계 · 포토 공정', sub2: '3. 포토 공정 (Photo)',
        what: '빛에 반응하는 감광액(포토레지스트)을 바르고, 회로 모양이 새겨진 마스크를 통해 빛을 쬐어요. 현상하면 빛을 받은 부분만 녹아 없어지면서 회로 모양의 틀이 남아요.',
        why: '머리카락보다 훨씬 가는 회로를 정해진 자리에 정확히 그리려면, 빛으로 한꺼번에 찍어 내는 방법이 필요해요.',
        note: '3~6단계는 층마다 되풀이돼요. 칩 하나에 이런 층이 수십 겹 쌓여요.',
        legend: [['si', '실리콘 웨이퍼'], ['ox', '산화막'], ['pr', '감광막(포토레지스트)'], ['mask', '마스크(회로 그림)'], ['uv', '빛']] },
      { n: '식각', scene: 'A', title: '틀대로 깎아내기', sub: '4단계 · 식각 공정', sub2: '4. 식각 공정 (Etching)',
        what: '감광막이 가려 주지 않는 부분을 화학 용액(습식)이나 플라즈마(건식)로 깎아내요. 감광막이 방패 역할을 하니, 틀 모양대로 아래 막이 파여요.',
        why: '빛으로 그린 평면 그림을 실제 입체 구조로 바꾸는 단계예요. 원하는 곳만 깎고 나머지는 지키는 정밀함이 중요해요.',
        legend: [['si', '실리콘 웨이퍼'], ['ox', '산화막'], ['pr', '감광막'], ['etch', '깎아내는 방향']] },
      { n: '증착·주입', scene: 'A', title: '막을 쌓고 성질을 입히기', sub: '5단계 · 박막 증착과 이온 주입', sub2: '5. 박막 증착 공정 (Deposition)',
        what: '감광막을 벗겨 낸 뒤, 박막 증착으로 얇은 막(절연막·금속막)을 한 겹씩 쌓아요. 이온 주입으로는 불순물 이온을 실리콘에 쏘아, 전기가 흐르는 성질(n형·p형)을 가진 영역을 만들어요.',
        why: '트랜지스터는 서로 성질이 다른 층과 영역이 맞붙어서 만들어져요. 이 단계에서 그 재료가 갖춰져요.',
        legend: [['si', '실리콘 웨이퍼'], ['ox', '산화막'], ['dop', '불순물 주입 영역'], ['dep', '증착된 박막']] },
      { n: '배선', scene: 'A', title: '트랜지스터끼리 연결하기', sub: '6단계 · 금속 배선 공정', sub2: '6. 금속 배선 공정 (Metallization)',
        what: '구리 같은 금속으로 길(배선)을 놓아 수십억 개의 트랜지스터를 서로 이어요. 절연막에 홈을 파고 금속을 채운 뒤 평평하게 갈아 내는 다마신 방식을 많이 써요.',
        why: '소자가 아무리 좋아도 연결되지 않으면 회로가 되지 않아요. 배선이 가늘고 길수록 신호가 느려지는 것도 이 단계의 숙제예요.',
        note: '3~6단계는 층마다 되풀이돼요. 칩 하나에 이런 층이 수십 겹 쌓여요.',
        legend: [['si', '실리콘 웨이퍼'], ['ox', '산화막'], ['dop', '주입 영역'], ['dep', '박막'], ['ild', '절연막'], ['cu', '구리 배선']] },
      { n: '테스트', scene: 'B', title: '웨이퍼째로 검사하기', sub: '7단계 · EDS 테스트', sub2: '7. EDS 공정 (Testing)',
        what: '웨이퍼를 자르기 전에, 칩(다이)마다 가는 탐침을 대고 전기 신호를 보내 제대로 동작하는지 검사해요. 불량 칩에는 표시를 하고, 메모리는 예비 회로로 고치기도 해요.',
        why: '불량 칩을 일찍 걸러야 값비싼 패키징 비용을 아낄 수 있어요. 웨이퍼 한 장에서 양품이 차지하는 비율이 수율이에요.',
        legend: [['good', '양품 칩'], ['bad', '불량 칩'], ['probe', '탐침(프로브)']] },
      { n: '패키징', scene: 'C', title: '칩을 쓸 수 있는 부품으로', sub: '8단계 · 패키징 공정', sub2: '8. 패키징 공정 (Packaging)',
        what: '웨이퍼를 칩 단위로 자르고, 양품만 기판에 붙여요. 가는 금속선(와이어)이나 범프로 외부와 이은 뒤 몰딩 수지로 감싸고, 마지막 검사를 통과하면 출하돼요.',
        why: '칩은 그대로 두면 충격·습기·열에 약하고, 보드와도 연결할 수 없어요. 패키지는 칩을 보호하고 전기와 열이 드나드는 길을 만들어 줘요.',
        legend: [['si', '칩(다이)'], ['pcb', '패키지 기판'], ['cu', '본딩 와이어'], ['mold', '몰딩 수지'], ['ball', '솔더볼']] }
    ];
    const FJ_BASE = [
      { t: '반도체 물리', d: '전자는 어떻게 움직일까? 밴드·캐리어·PN 접합', cat: '반도체 기초 이론', sub: '반도체 물리' },
      { t: '트랜지스터 소자', d: '스위치가 되는 부품, MOSFET과 문턱 전압', cat: '반도체 소자', sub: '트랜지스터 소자' },
      { t: '메모리 반도체', d: '데이터를 저장하는 칩, DRAM과 NAND', cat: '반도체 소자', sub: '메모리 반도체' },
      { t: '차세대 첨단 기술', d: '더 작고 빠르게, FinFET·GAA·HBM', cat: '차세대 첨단 기술', sub: '' }
    ];
    const FJ_LABELS = { A: '웨이퍼 단면 그림', B: '웨이퍼 위 칩 검사 그림', C: '패키지 단면 그림' };
    let fjIdx = 0, fjTimer = null, fjBuilt = false;
    const fjEl = (id) => document.getElementById(id);

    function fjBuildSvg() {
      const svg = fjEl('fjSvg'); if (!svg || fjBuilt) return; fjBuilt = true;
      const v = (n) => `var(--fj-${n})`;
      const arrow = (x, y1, y2, color) => `<path d="M${x},${y1} V${y2} M${x - 6},${y2 - 7} L${x},${y2} L${x + 6},${y2 - 7}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      // 장면 A: 웨이퍼 단면 (1~6단계). 층마다 data-s 에 '보이는 단계'를 적는다.
      let lat = ''; for (let x = 32; x <= 330; x += 20) for (let y = 152; y <= 202; y += 16) lat += `<circle cx="${x}" cy="${y}" r="2.2"/>`;
      const A = `<g class="fj-scene" data-scene="A">
        <rect x="20" y="140" width="320" height="70" rx="3" fill="${v('si')}"/>
        <g class="fj-lat" fill="#fff">${lat}</g>
        <g class="fj-ly" data-s="2,3,4,5,6" fill="${v('ox')}"><rect x="20" y="124" width="90" height="16"/><rect x="150" y="124" width="60" height="16"/><rect x="250" y="124" width="90" height="16"/></g>
        <g class="fj-ly" data-s="2,3" fill="${v('ox')}"><rect x="109" y="124" width="42" height="16"/><rect x="209" y="124" width="42" height="16"/></g>
        <g class="fj-ly" data-s="3,4" fill="${v('pr')}"><rect x="20" y="100" width="90" height="24" rx="2"/><rect x="150" y="100" width="60" height="24" rx="2"/><rect x="250" y="100" width="90" height="24" rx="2"/></g>
        <g class="fj-ly" data-s="3" fill="${v('mask')}"><rect x="20" y="58" width="90" height="8" rx="2"/><rect x="150" y="58" width="60" height="8" rx="2"/><rect x="250" y="58" width="90" height="8" rx="2"/></g>
        <g class="fj-ly" data-s="3">${arrow(130, 18, 52, v('uv'))}${arrow(230, 18, 52, v('uv'))}</g>
        <g class="fj-ly" data-s="4">${arrow(130, 98, 126, v('etch'))}${arrow(230, 98, 126, v('etch'))}</g>
        <g class="fj-ly" data-s="5,6"><rect x="112" y="140" width="36" height="16" rx="5" fill="${v('dop')}"/><rect x="212" y="140" width="36" height="16" rx="5" fill="${v('dop')}"/>
          <g fill="#fff" opacity=".8"><circle cx="122" cy="146" r="1.8"/><circle cx="130" cy="151" r="1.8"/><circle cx="138" cy="146" r="1.8"/><circle cx="222" cy="146" r="1.8"/><circle cx="230" cy="151" r="1.8"/><circle cx="238" cy="146" r="1.8"/></g></g>
        <path class="fj-ly" data-s="5,6" d="M20,120 H110 V137 H150 V120 H210 V137 H250 V120 H340" fill="none" stroke="${v('dep')}" stroke-width="6" stroke-linejoin="round"/>
        <g class="fj-ly" data-s="6"><rect x="20" y="96" width="320" height="24" fill="${v('ild')}"/>
          <g fill="${v('cu')}"><rect x="114" y="124" width="32" height="10"/><rect x="122" y="96" width="16" height="28"/><rect x="214" y="124" width="32" height="10"/><rect x="222" y="96" width="16" height="28"/><rect x="118" y="86" width="124" height="11" rx="2"/></g></g>
      </g>`;
      // 장면 B: 웨이퍼를 위에서 본 그림 + 탐침 (7단계). 양품/불량 칩 배치는 고정된 규칙으로 만든다.
      const cx = 180, cy = 117, R = 98, cw = 18, ch = 14, gap = 2; let dies = '', probeDie = null, best = 1e9;
      for (let r = -7; r <= 7; r++) for (let c = -9; c <= 9; c++) {
        const x = cx + c * (cw + gap) - cw / 2, y = cy + r * (ch + gap) - ch / 2;
        const fx = [x, x + cw], fy = [y, y + ch]; let inside = true;
        fx.forEach((px) => fy.forEach((py) => { if ((px - cx) ** 2 + (py - cy) ** 2 > (R - 5) ** 2) inside = false; }));
        if (!inside) continue;
        const bad = ((r * 7 + c * 13 + 100) % 11 === 0) || (r === 2 && c === -3);
        dies += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="2" fill="${bad ? v('bad') : v('good')}"/>`;
        const d = (x + cw / 2 - 226) ** 2 + (y + ch / 2 - 72) ** 2; if (!bad && d < best) { best = d; probeDie = [x, y]; }
      }
      const B = `<g class="fj-scene" data-scene="B">
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="${v('si')}"/><circle cx="${cx}" cy="${cy + R - 1}" r="6" fill="var(--fj-soft)"/>
        ${dies}
        <rect x="${probeDie[0] - 1.5}" y="${probeDie[1] - 1.5}" width="${cw + 3}" height="${ch + 3}" rx="3" fill="none" stroke="#fff" stroke-width="2"/>
        <path d="M${probeDie[0] + cw / 2},${probeDie[1] + ch / 2} L${probeDie[0] + cw / 2 + 30},${probeDie[1] - 40}" stroke="${v('probe')}" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="${probeDie[0] + cw / 2 + 14}" y="${probeDie[1] - 52}" width="78" height="12" rx="4" fill="${v('probe')}"/>
      </g>`;
      // 장면 C: 패키지 단면 (8단계)
      let balls = ''; for (let i = 0; i < 8; i++) balls += `<circle cx="${72 + i * 31}" cy="176" r="7"/>`;
      const C = `<g class="fj-scene" data-scene="C">
        <rect x="76" y="62" width="208" height="92" rx="12" fill="${v('mold')}" opacity=".45" stroke="${v('mold')}" stroke-width="2"/>
        <rect x="46" y="152" width="268" height="14" rx="3" fill="${v('pcb')}"/>
        <g fill="${v('ball')}" stroke="${v('mold')}" stroke-width="1">${balls}</g>
        <rect x="118" y="118" width="124" height="28" rx="3" fill="${v('si')}"/>
        <g fill="none" stroke="${v('cu')}" stroke-width="2.4" stroke-linecap="round"><path d="M126,118 C112,84 92,92 90,150"/><path d="M150,118 C148,96 128,98 118,150"/><path d="M234,118 C248,84 268,92 270,150"/><path d="M210,118 C212,96 232,98 242,150"/></g>
      </g>`;
      svg.innerHTML = A + B + C;
    }

    function fjRenderRail() {
      const rail = fjEl('fjRail'); if (!rail || rail.childElementCount) return;
      FJ_STAGES.forEach((s, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'fj-step'; b.setAttribute('role', 'tab');
        b.onclick = () => { fjStop(); fjGo(i); };
        const num = document.createElement('b'); num.textContent = String(i + 1);
        const nm = document.createElement('span'); nm.textContent = s.n;
        b.append(num, nm); rail.appendChild(b);
      });
    }

    // 단계 글(제목·설명·범례·이론 칩)을 root 안에 채운다. 실제 화면과, 높이를 재기 위한 숨은 복제본이 같은 함수를 쓴다
    function fjFillInfo(root, s) {
      const q = (id) => root.querySelector('#' + id);
      q('fjTag').textContent = s.sub.split(' · ')[0] + ' / ' + FJ_STAGES.length + '단계';
      q('fjTitle').textContent = s.title; q('fjSub').textContent = s.sub.split(' · ')[1];
      q('fjWhat').textContent = s.what; q('fjWhy').textContent = s.why;
      const note = q('fjNote'); note.hidden = !s.note; note.textContent = s.note ? '🔁 ' + s.note : '';
      const th = q('fjTheories'); th.replaceChildren();
      const list = (typeof allTheories !== 'undefined' ? allTheories : []).filter((t) => t.category === FJ_FOLDER && t.subject === s.sub2).slice(0, 5);
      if (!list.length) { const e = document.createElement('span'); e.className = 'fj-chip'; e.textContent = '이론을 불러오는 중이에요'; th.appendChild(e); }
      list.forEach((t) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fj-chip'; b.textContent = t.title; b.onclick = () => { fjStop(); fjLearn({ level: 'detail', category: t.category, subject: t.subject, theoryId: t.id }); }; th.appendChild(b); });
    }
    function fjFillLegend(root, s) {
      const lg = root.querySelector('#fjLegend'); lg.replaceChildren();
      s.legend.forEach(([k, label]) => { const sp = document.createElement('span'); const dot = document.createElement('i'); dot.style.background = 'var(--fj-' + k + ')'; sp.append(dot, document.createTextNode(label)); lg.appendChild(sp); });
    }
    // 단계마다 글(오른쪽)과 범례(그림 아래) 길이가 달라 화면 높이가 출렁이면 아래 버튼이 단계마다 위아래로 움직인다
    // -> 숨은 복제본에 모든 단계를 채워 보고 가장 긴 높이로 두 칸의 최소 높이를 고정한다
    // 그림 칸과 설명 칸의 최소 높이를 잡는다. 좌우로 놓이는 넓은 화면은 둘을 같게 맞춘다.
    // 위아래로 쌓이는 폰은 그림 칸만 제 높이로 잡고 설명 칸은 글 길이 그대로 둔다 (단계 버튼이 그림 바로 아래라 자리가 안 바뀐다. 같게 맞추면 빈 공간이 크게 남는다)
    function fjSetH(info, cv, hi, hc) {
      const stacked = window.matchMedia('(max-width: 760px)').matches;
      if (!stacked) hi = hc = Math.max(hi, hc);
      info.style.minHeight = stacked ? '' : hi + 'px'; cv.style.minHeight = hc + 'px';
    }
    let fjLast = '';
    function fjLockH() {
      const info = document.querySelector('.fj-info'), cv = document.querySelector('.fj-canvas'); if (!info || !cv || !info.offsetWidth) return;
      const key = innerWidth + '|' + allTheories.length; if (key === fjLast && info.style.minHeight + cv.style.minHeight) return; fjLast = key;   // 같은 폭에서는 다시 재지 않는다
      info.style.minHeight = ''; cv.style.minHeight = '';
      const hide = (el, w) => { el.removeAttribute('aria-live'); el.setAttribute('aria-hidden', 'true'); el.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;left:-9999px;top:0;height:auto;width:${w}px`; return el; };
      const pi = hide(info.cloneNode(true), info.offsetWidth), pc = hide(cv.cloneNode(true), cv.offsetWidth);
      info.parentNode.appendChild(pi); info.parentNode.appendChild(pc);
      let hi = 0, hc = 0; FJ_STAGES.forEach((s) => { fjFillInfo(pi, s); fjFillLegend(pc, s); hi = Math.max(hi, pi.offsetHeight); hc = Math.max(hc, pc.offsetHeight); });
      pi.remove(); pc.remove(); fjSetH(info, cv, hi, hc);
    }
    // 영어 화면처럼 글이 나중에 번역되거나 이론 목록이 늦게 불러와져 실제 글이 미리 잰 값보다 길어지면, 그 높이로 키워 둔다 (줄어들지는 않는다)
    function fjGrow() {
      const info = document.querySelector('.fj-info'), cv = document.querySelector('.fj-canvas'); if (!info || !cv || !info.offsetWidth) return;
      const mi = info.style.minHeight, mc = cv.style.minHeight;
      info.style.minHeight = cv.style.minHeight = '0px'; info.style.alignSelf = cv.style.alignSelf = 'start';
      const ni = info.offsetHeight, nc = cv.offsetHeight;
      info.style.alignSelf = cv.style.alignSelf = '';
      fjSetH(info, cv, Math.max(ni, parseFloat(mi) || 0), Math.max(nc, parseFloat(mc) || 0));
    }
    // 영어 화면은 글이 나중에 번역돼 처음 잰 값보다 길어진다. 숨은 복제본에 단계를 하나씩 채우고 번역될 시간을 준 뒤 다시 재서 미리 높이를 맞춰 둔다
    let fjWarmTok = 0;
    function fjWarm() {
      const info = document.querySelector('.fj-info'), cv = document.querySelector('.fj-canvas'); if (!info || !cv || !info.offsetWidth || !window.I18N_EN || document.documentElement.lang !== 'en') return;
      const tok = ++fjWarmTok, hide = (el, w) => { el.removeAttribute('aria-live'); el.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;left:-9999px;top:0;height:auto;min-height:0;align-self:start;width:${w}px`; return el; };
      const pi = hide(info.cloneNode(true), info.offsetWidth), pc = hide(cv.cloneNode(true), cv.offsetWidth); info.parentNode.append(pi, pc);
      let k = 0, mi = 0, mc = 0;
      const next = () => {
        if (tok !== fjWarmTok || currentViewId !== 'view-flow') { pi.remove(); pc.remove(); return; }
        if (k > 0) { mi = Math.max(mi, pi.offsetHeight); mc = Math.max(mc, pc.offsetHeight); }
        if (k >= FJ_STAGES.length) { pi.remove(); pc.remove(); fjSetH(info, cv, Math.max(mi, parseFloat(info.style.minHeight) || 0), Math.max(mc, parseFloat(cv.style.minHeight) || 0)); return; }
        fjFillInfo(pi, FJ_STAGES[k]); fjFillLegend(pc, FJ_STAGES[k]); k++; setTimeout(next, 45);
      };
      next();
    }
    let fjMo = null;
    function fjWatch() {
      if (fjMo || !window.MutationObserver) return; let q = 0;
      fjMo = new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; if (currentViewId === 'view-flow') fjGrow(); }); });
      fjMo.observe(document.querySelector('.fj-stage'), { childList: true, characterData: true, subtree: true });
    }
    function fjGo(i) {
      const prev = fjIdx; fjIdx = Math.max(0, Math.min(FJ_STAGES.length - 1, i)); const s = FJ_STAGES[fjIdx], n = fjIdx + 1;
      fjBuildSvg(); const svg = fjEl('fjSvg'); svg.dataset.stage = String(n);
      svg.setAttribute('aria-label', FJ_LABELS[s.scene] + ' — ' + s.n);
      svg.querySelectorAll('.fj-scene').forEach((g) => g.classList.toggle('on', g.dataset.scene === s.scene));
      svg.querySelectorAll('.fj-ly').forEach((g) => g.classList.toggle('on', g.dataset.s.split(',').includes(String(n))));
      const rail = fjEl('fjRail');
      rail.querySelectorAll('.fj-step').forEach((b, k) => {
        b.classList.toggle('on', k === fjIdx); b.classList.toggle('done', k < fjIdx); b.setAttribute('aria-selected', k === fjIdx ? 'true' : 'false');
        if (k === fjIdx && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: b.offsetLeft - (rail.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });   // 레일만 가로로 움직인다 (scrollIntoView 는 페이지까지 세로로 끌고 가 화면이 튄다)
      });
      fjEl('fjBar').style.width = (n / FJ_STAGES.length * 100) + '%';
      fjFillLegend(document, s);
      const info = document.querySelector('.fj-info'); fjFillInfo(info, s);
      fjGrow();
      if (prev !== fjIdx && currentViewId === 'view-flow') swAnim(info, fjIdx - prev);   // 글도 그림처럼 방향을 따라 부드럽게 넘어간다
      fjEl('fjPrev').disabled = fjIdx === 0;
      const nx = fjEl('fjNext'); nx.disabled = fjIdx === FJ_STAGES.length - 1; nx.textContent = fjIdx === FJ_STAGES.length - 2 ? '마지막 단계 →' : '다음 단계 →';
    }
    function fjStep(d) { fjStop(); fjGo(fjIdx + d); }
    function fjStop() { if (fjTimer) { clearInterval(fjTimer); fjTimer = null; } const p = fjEl('fjPlay'); if (p) p.textContent = '▶ 자동 재생'; }
    function fjTogglePlay() {
      if (fjTimer) { fjStop(); return; }
      if (fjIdx >= FJ_STAGES.length - 1) fjGo(0);
      fjEl('fjPlay').textContent = '⏸ 멈춤';
      fjTimer = setInterval(() => { if (fjIdx >= FJ_STAGES.length - 1) { fjStop(); return; } fjGo(fjIdx + 1); if (fjIdx >= FJ_STAGES.length - 1) fjStop(); }, 3800);
    }
    function fjOpenFolder() { fjStop(); const s = FJ_STAGES[fjIdx]; fjLearn({ level: 'subject', category: FJ_FOLDER, subject: s.sub2 }); }

    // 이론 화면으로 갈 때 '한눈에 보기로 돌아가기' 버튼이 뜨게 한다 (직무 지도와 같은 방식)
    function fjLearn(state) { returnCtx = { view: 'view-flow', label: RETURN_LABEL['view-flow'] }; navTo('view-learning', state); }
    function fjOpen() { fjIdx = 0; try { localStorage.setItem('semiCbtIntroSeen', '1'); } catch (e) {} navTo('view-flow'); }   // 로비 입구에서는 처음부터, 폴더에서 돌아올 때는 보던 단계 그대로
    function enterFlow() {
      fjRenderRail(); fjBuildSvg(); fjStop(); fjGo(fjIdx); fjLockH(); fjWatch(); fjWarm(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (currentViewId === 'view-flow') fjLockH(); });
      const base = fjEl('fjBase'); base.replaceChildren();
      FJ_BASE.forEach((b) => {
        const el = document.createElement('button'); el.type = 'button';
        const t = document.createElement('b'); t.textContent = b.t; const d = document.createElement('span'); d.textContent = b.d; el.append(t, d);
        el.onclick = () => fjLearn(b.sub ? { level: 'subject', category: b.cat, subject: b.sub } : { level: 'category', category: b.cat });
        base.appendChild(el);
      });
      const cta = fjEl('fjCta'); cta.replaceChildren();
      const mk = (label, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fj-btn ' + cls; b.textContent = label; b.onclick = fn; cta.appendChild(b); };
      const intro = (typeof allTheories !== 'undefined' ? allTheories : []).find((t) => t.title === '반도체 제조 공정 한눈에 보기');
      if (intro) mk('입문 이론 보기 →', 'main', () => fjLearn({ level: 'subject', category: intro.category, subject: intro.subject }));
      mk('이론 백과사전', '', () => fjLearn({ level: 'home' }));
      mk('문제 풀어 보기', '', () => openSetup('quiz'));
    }
    // ===== 🧭 전공 로드맵: 화면을 처음 열 때만 roadmap.js 를 불러온다 =====
    let rmLoading = null;
    function rmLoad() {
      if (window.RM) return Promise.resolve();
      if (rmLoading) return rmLoading;
      rmLoading = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = APP_BASE + 'roadmap.js?v=2901221076'; sc.onload = ok; sc.onerror = () => no(new Error('roadmap.js')); document.head.appendChild(sc); }).catch((e) => { rmLoading = null; throw e; });
      return rmLoading;
    }
    function rmCtx() {
      return {
        en: window.LANG === 'en', esc: escH, title: (s) => T(s),
        sel: () => (currentViewId === 'view-roadmap' && learnState.rm) || '',
        theory: (id) => allTheories.find((t) => t.id === id),
        interview: (id) => allInterviewData.find((q) => q.id === id),
        lock: (id) => pmLk(id),
        labTitle: (k) => (LABS[k] ? T(LABS[k].title) : ''),
        jxTitle: (k) => T((EXP_JX[k] || {}).t || '직무 체험'),
        root: ROOT, myMajor: () => cmSel,
        jobs: (m) => Promise.all([cmFetch(), loadCareers()]).then(() => { const x = cmData && cmData.majors.find((v) => v.id === m); return x ? x.core.map((id) => (careersData || []).find((j) => j.id === id)).filter(Boolean).map((j) => ({ id: j.id, name: j.name })) : []; }),
        openJob: openCareerJob, openFormula: (id) => navTo('view-formula', { rm: undefined, fm: { p: 'card', id } }),
        // 개념의 '반도체에서'·'헷갈리기 쉬운 점': 맛보기 밖은 서버가 이용권을 확인한 뒤에 준다
        paid: () => (acct.user && PRM.loaded && PRM.unlocked.has('track') ? 'on' : (acct.user && !PRM.loaded) || (!acct.user && hintGet()) ? 'wait' : 'off'),
        premium: () => apiJson('/content/track').then((r) => { if (r.status !== 200 || !r.body.body) throw new Error('track ' + r.status); return JSON.parse(r.body.body); }),
        buy: () => payOpen(), login: () => openAcct(), signed: () => !!acct.user,
        lockIcon: () => ico('lock'), prices: () => (IN_PLAY_APP ? [] : PAY.passes).map((p) => ({ days: p.days, amount: won(p.amount) })),
        open: rmOpenSheet, close: rmCloseSheet, openTheory, openLab: labOpen, openJx: jxOpen, practice: rmPractice
      };
    }
    // ===== ∑ 수식 암기창: 화면을 처음 열 때만 formula.js 를 불러온다. 지금 위치는 learnState.fm 에 담아 방문 기록에 쌓는다 =====
    let fmLoading = null;
    function fmLoad() {
      mathLoad().catch(() => {});
      if (window.FM) return Promise.resolve();
      if (fmLoading) return fmLoading;
      fmLoading = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = APP_BASE + 'formula.js?v=8333770798'; sc.onload = ok; sc.onerror = () => no(new Error('formula.js')); document.head.appendChild(sc); }).catch((e) => { fmLoading = null; throw e; });
      return fmLoading;
    }
    const fmPos = () => (learnState && learnState.fm) || { p: 'home' };
    function fmGo(pos, keep) {
      if (navLog[navIdx]) navLog[navIdx].y = window.scrollY;
      learnState = { ...learnState, fm: pos }; pushNav('view-formula'); window.FM && window.FM.render(); if (!keep) window.scrollTo({ top: 0 }); updateNav(); mBarSync();
    }
    // 아래에서 올라온 창은 뒤로가기로 닫는다. 앞 기록이 수식 화면이 아니면(새로고침 등) 상태만 바꿔 닫는다
    function fmBack() {
      const p = prevNav();
      if (p && p.v === 'view-formula') history.back();
      else { const x = { ...fmPos() }; delete x.sheet; learnState = { ...learnState, fm: x }; if (navLog[navIdx]) navLog[navIdx].l = { ...learnState }; window.FM && window.FM.render(); }
    }
    // 같은 카드에서 창만 여닫는 뒤로·앞으로 이동은 화면을 다시 띄우지 않는다(등장 효과·스크롤 이동으로 깜빡이지 않게)
    function fmPopSheet(l) {
      const a = fmPos(), b = (l && l.fm) || { p: 'home' };
      if (a.p !== 'card' || b.p !== 'card' || a.id !== b.id || (!a.sheet && !b.sheet)) return false;
      learnState = { ...l }; if (window.FM) window.FM.render(); return true;
    }
    function fmOpenView() { navTo('view-formula', { fm: { p: 'home' } }); }
    // 수식 암기 전체 카드: 공개 파일에는 맛보기만 있고, 서버가 이용권을 확인한 뒤에만 전체를 준다
    async function fmPremium() {
      const r = await apiJson('/content/formulas' + (window.LANG === 'en' ? '?lang=en' : ''));
      if (r.status !== 200 || !r.body.body) throw new Error('formulas ' + r.status);
      return JSON.parse(r.body.body);
    }
    function fmCtx() {
      return {
        esc: escH, base: ROOT, pos: fmPos, go: fmGo, back: fmBack, drag: sheetDrag, cheer: () => confetti(), wafer: (rows) => wmHtml(rows), bar: () => mBarSync(true),
        pass: fxOn, premium: () => fmPremium(), buy: () => payOpen(), lock: ico('lock'), price: () => priceLine(),
        set: (pos) => { learnState = { ...learnState, fm: pos }; if (navLog[navIdx]) navLog[navIdx].l = { ...learnState }; },
        theoryId: (title) => { const t = (typeof allTheories !== 'undefined' ? allTheories : []).find((x) => x.title === title); return t ? t.id : ''; },
        hasInterview: (title) => matchItems(ivOpenList(), title).length > 0,
        mini: startMiniInterview, openTheory,
        openTerm: (name) => { loadGlossary().then(() => { const i = glFind(name); if (i >= 0) glFromTheory(i); else glOpenView(); }); },
      };
    }
    // ===== 이론 글 위 수식 창: 글을 떠나지 않고 수식 카드(formula.js)를 아래에서 올려 보여 준다 =====
    //  여는 곳: 글 속 '수식으로 보기'(.th-fmb), 수식 카드가 있는 식(.th-fx), 용어 말풍선의 '수식 보기'.
    //  지금 열린 창은 learnState.fx = { ids, i, t } 에 담아 방문 기록에 쌓는다(t: 글 속 몇 번째 풀이인지). 그래서 휴대폰의 뒤로가기는 창만 닫는다.
    //  글 속 식과 카드는 formulas.json 의 tex 와 eq(글에 쓰인 다른 표기, 잠긴 수식은 eq 만)를 견주어 잇는다.
    //  창은 누구에게나 올라온다. 이용권이 없으면 맛보기(data.free) 수식만 내용이 보이고, 나머지와 그 풀이는 잠금으로 보인다(formula.js).
    let fmIndex = null, fxList = null, fxFree = [], fxMap = null, fxFrom = null, fxLeaving = false;
    const fxNorm = (x) => String(x).replace(/\\[dt]frac/g, '\\frac').replace(/\\(?:left|right|cdot)(?![A-Za-z])|\\[,;:!]/g, '').replace(/\\(?:mathrm|text)\{([^{}]*)\}/g, '$1').replace(/\s+/g, '')
      .replace(/\\frac(\d)(\d)/g, '\\frac{$1}{$2}').replace(/([\^_])\{(.)\}/g, '$1$2');
    function fxOn() { return !!PRM.pass.active; }
    // 이용권 상태가 바뀌면(로그인 확인이 늦게 끝난 때 포함) 보고 있는 수식 암기 화면·이론 글을 다시 그린다
    function fxGate() {
      const r = document.getElementById('fmRoot');
      if (currentViewId === 'view-formula' && window.FM && r.dataset.pass && r.dataset.pass !== String(fxOn())) { r.innerHTML = ''; window.FM.render(); return; }
      const c = document.querySelector('#learningContainer [data-fxo]');
      if (!c || currentViewId !== 'view-learning' || learnState.level !== 'detail' || !!c.dataset.fxo === fxOn()) return;
      renderDetailDOM(learnState.theoryId); fxSync();
    }
    function fxPrepare() {
      if (!fmIndex) fmIndex = fetch(ROOT + 'data/formulas.json').then((r) => (r.ok ? r.json() : null)).then((j) => {
        fxList = (j && j.formulas) || []; fxFree = (j && j.free) || []; fxMap = new Map();
        fxList.forEach((f) => [...(f.tex ? [f.tex.replace(/\[\[(p\d)\]\]/g, (m, k) => (f.pieces.find((p) => p.k === k) || {}).tex || '')] : []), ...(f.eq || [])].forEach((x) => fxMap.set(fxNorm(x), f.id)));
        fxLink(); return fxList;
      }).catch(() => { fmIndex = null; return []; });
      return fmIndex;
    }
    const fxHasEq = (body, math) => [...body.matchAll(/@@MATH(\d+)@@/g)].some((m) => /=|\\propto|\\approx/.test(math.stash[+m[1]]));
    // 풀이는 글 안에 숨겨 두었다가 창에 옮겨 담는다. 줄바꿈과 ' · ' 로 이어 쓴 것은 창에서 한 줄씩 나눈다
    function fxToggle(ti, body) {
      const rows = body.trim().split(/\s*<br\s*\/?>\s*|\s+·\s+/).filter(Boolean).map((x) => `<p${/^@@MATH\d+@@$/.test(x) ? ' class="eq"' : ''}>${safeHtml(marked.parseInline(x))}</p>`).join('');
      return `\n\n<div class="th-fmw"><button type="button" class="th-fmb" aria-haspopup="dialog">${FX_IC}<span>${escH(ti.trim())}</span></button><div class="th-fms" hidden>${rows}</div></div>\n\n`;
    }
    const FX_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8V5.5H7l5.5 6.5L7 18.5h10V16"/></svg>';
    const fxBody = () => document.querySelector('#learningContainer .theory-body');
    const fxIds = (el) => [...new Set([...el.querySelectorAll('annotation')].map((a) => fxMap && fxMap.get(fxNorm(a.textContent))).filter(Boolean))];
    const fxTheory = () => allTheories.find((t) => t.id === learnState.theoryId) || {};
    const fxMine = () => (fxList || []).filter((f) => f.th === fxTheory().title).map((f) => f.id);
    // 글 속 식 가운데 수식 카드가 있는 것을 누를 수 있게 표시한다 (글 하나에 카드마다 한 번)
    function fxLink() {
      const body = fxBody(); if (!body || !fxMap || currentViewId !== 'view-learning') return;
      const used = new Set([...body.querySelectorAll('.th-fx')].map((e) => e.dataset.fx));
      body.querySelectorAll('.katex').forEach((k) => {
        if (k.closest('.th-fms, .th-fx, button, summary, a, figure')) return;
        const id = fxIds(k)[0]; if (!id || used.has(id)) return; used.add(id);
        const f = fxList.find((x) => x.id === id), el = k.closest('.katex-display') || k;
        el.classList.add('th-fx'); el.dataset.fx = id; el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-haspopup', 'dialog'); el.setAttribute('aria-label', window.LANG === 'en' ? f.en : f.name);
      });
      if (body.querySelector('.th-fmb, .th-fx')) fmLoad().catch(() => {});   // 눌렀을 때 바로 올라오게 미리 받는다
      if (learnState.fx) fxSync();
    }
    function fxOpen(fx, from) {
      if (learnState.fx) return; hideThTip(); fxFrom = from || null; fxLeaving = false;
      if (navLog[navIdx]) navLog[navIdx].y = window.scrollY;
      learnState = { ...learnState, fx }; pushNav('view-learning'); fxSync();
    }
    // 한 식을 열 때, 이 글에 딸린 수식이 여럿이면 창 안에서 바꿔 볼 수 있게 함께 담는다
    function fxOpenId(id, from) { const m = fxMine(), ids = m.includes(id) ? m : [id]; fxOpen({ ids, i: ids.indexOf(id) }, from); }
    function fxClose() {
      if (fxLeaving) return; const p = prevNav();
      if (p && p.v === 'view-learning' && !p.l.fx) { fxLeaving = true; history.back(); return; }
      learnState = { ...learnState, fx: undefined }; if (navLog[navIdx]) navLog[navIdx].l = { ...learnState }; fxSync();
    }
    // 같은 글에서 창만 여닫는 뒤로·앞으로 이동은 글을 다시 그리지 않는다
    function fxPop(l) {
      fxLeaving = false; if (!learnState.fx && !(l && l.fx)) return false;
      const bare = (x) => JSON.stringify({ ...x, fx: undefined }); if (bare(learnState) !== bare(l)) return false;
      learnState = { ...l }; fxSync(); return true;
    }
    let fxShown = '';
    function fxSync() {
      const fx = currentViewId === 'view-learning' && learnState.level === 'detail' ? learnState.fx : null, key = fx ? learnState.theoryId + JSON.stringify(fx) + fxOn() : '';
      if (key === fxShown) return; fxShown = key;
      if (!fx) { if (window.FM) window.FM.overDrop(); if (fxFrom && fxFrom.isConnected) fxFrom.focus({ preventScroll: true }); fxFrom = null; return; }
      const src = fx.t == null ? null : (fxBody() || document).querySelectorAll('.th-fms')[fx.t], t = fxTheory();
      const math = (el) => { if (typeof renderMathInElement !== 'function') { if (el.textContent.includes('$')) mathLoad().then(() => el.isConnected && math(el), () => {}); return; } if ( el.textContent.includes('$')) renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); };
      fmLoad().then(() => window.FM.over({
        ids: fx.ids, i: fx.i, note: src ? src.innerHTML : '', title: src ? src.previousElementSibling.textContent.trim() : '', sub: t.title || '', math, close: fxClose, live: () => fxShown === key,
        practice: (id) => navTo('view-formula', { fx: undefined, fm: { p: 'card', id } }),
        buy: () => { fxClose(); payOpen(); }
      }, fmCtx())).catch(() => { if (fxShown === key) { pmToast('수식을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'); fxClose(); } });
    }
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.th-fmb, .th-fx'); if (!b || !fxBody() || !fxBody().contains(b)) return;
      if (b.dataset.fx) return fxOpenId(b.dataset.fx, b);
      const src = b.nextElementSibling;   // 이용권이 없으면 맛보기 수식이 있는 풀이는 그 수식부터 연다
      fxPrepare().then(() => { const ids = fxIds(src); fxOpen({ ids, i: fxOn() ? 0 : Math.max(0, ids.findIndex((id) => fxFree.includes(id))), t: [...fxBody().querySelectorAll('.th-fms')].indexOf(src) }, b); });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && learnState.fx && currentViewId === 'view-learning') return fxClose();
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('th-fx')) { e.preventDefault(); fxOpenId(e.target.dataset.fx, e.target); }
    });
    // 이론 아래 수식 단추: 이 이론에 연결된 수식 카드가 있을 때만 보인다 (수식 목록은 처음 한 번만 불러온다)
    function enterFormula() {
      const root = document.getElementById('fmRoot');
      if (!window.FM) root.innerHTML = '<div class="jx-load">' + escH('수식 암기창을 불러오는 중…') + '</div>';
      fmLoad().then(() => { if (currentViewId === 'view-formula') window.FM.show(root, fmCtx()); })
        .catch(() => { root.innerHTML = '<div class="jx-load">' + escH('수식 암기창을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.') + '</div>'; });
    }
    // ===== 라운지(의견 게시판): 화면을 처음 열 때만 board.js 를 불러온다 =====
    let bdLoading = null;
    function bdLoad() {
      if (window.BD) return Promise.resolve();
      if (bdLoading) return bdLoading;
      bdLoading = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = APP_BASE + 'board.js?v=4516948628'; sc.onload = ok; sc.onerror = () => no(new Error('board.js')); document.head.appendChild(sc); }).catch((e) => { bdLoading = null; throw e; });
      return bdLoading;
    }
    // 목록은 로그인 없이도 읽는다. 로그인돼 있으면 '내 글·내 공감'까지 받아 온다
    async function bdList(cat, before) {
      const path = '/board?cat=' + encodeURIComponent(cat || '') + '&before=' + (before || 0);
      if (acct.user) { const r = await apiJson(path); if (r.status !== 401) return r; }
      const r = await fetch(API_BASE + path);
      let j = {}; try { j = await r.json(); } catch (e) {}
      return { status: r.status, body: j };
    }
    function enterBoard() {
      const root = document.getElementById('bdRoot');
      if (!window.BD) root.innerHTML = '<div class="jx-load">' + escH(T('라운지를 여는 중…')) + '</div>';
      if (!acct.user && acct.ready && hintGet()) acctSdk().catch(() => {});
      bdLoad().then(() => { if (currentViewId === 'view-board') window.BD.show(root, { en: window.LANG === 'en', esc: escH, user: () => acct.user, login: openAcct, list: bdList, post: (path, body) => apiJson(path, 'POST', body), toast: pmToast }); })
        .catch(() => { root.innerHTML = '<div class="jx-load">' + escH(T('라운지를 열지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.')) + '</div>'; });
    }
    function enterRoadmap() {
      const root = document.getElementById('rmRoot');
      if (!window.RM) root.innerHTML = '<div class="jx-load">' + escH(T('로드맵을 불러오는 중…')) + '</div>';
      Promise.all([rmLoad(), mathLoad().catch(() => {})]).then(() => { if (currentViewId === 'view-roadmap') { window.RM.show(root, rmCtx()); rmSync(); } })
        .catch(() => { root.innerHTML = '<div class="jx-load">' + escH(T('로드맵을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.')) + '</div>'; });
    }
    // 과목 상세는 아래에서 올라오는 창. 방문 기록에 한 칸 쌓아서 뒤로가기로 닫히고, 이론·체험을 보고 돌아오면 다시 열린다.
    function rmOpenSheet(id) {
      if (learnState.rm === id) return rmSync();
      if (learnState.rm) { learnState = { ...learnState, rm: id }; if (navLog[navIdx]) navLog[navIdx].l = { ...learnState }; return rmSync(); }   // 창 안에서 다른 과목으로: 기록을 더 쌓지 않는다
      if (navLog[navIdx]) navLog[navIdx].y = window.scrollY;
      learnState = { ...learnState, rm: id }; pushNav('view-roadmap'); rmSync();
    }
    function rmCloseSheet() {
      const p = prevNav(); if (p && p.v === 'view-roadmap' && !p.l.rm) return history.back();
      delete learnState.rm; if (navLog[navIdx]) navLog[navIdx].l = { ...learnState }; rmSync();
    }
    function rmSync() {
      const on = currentViewId === 'view-roadmap';
      document.body.classList.toggle('rm-lock', on && !!learnState.rm);
      if (!window.RM) return;
      if (on) window.RM.sync(); else window.RM.hide();
      sheetDrag(document.getElementById('rmSheet'), '.rm-panel', () => { if (learnState.rm) rmCloseSheet(); });
    }
    function rmPractice(id) {   // 로드맵에서 고른 면접 문항 하나만 연습
      const q = allInterviewData.find((x) => x.id === id); if (!q) return;
      currentKeyword = ''; filteredSession = [q]; currentIndex = 0; correctCount = 0; currentMode = 'interview'; ivEnter();
    }
    // ===== 🎮 직무 체험(현장·설계): 화면을 처음 열 때만 jx.js 를 불러온다 =====
    // 모든 체험이 #view-jx-run 한 화면을 함께 쓴다. 'rep' 은 체험이 아니라 역량 리포트다(누구나 열림).
    // 알람 콘솔·파형 디버거는 무료 맛보기로 jx.js 에 들어 있고, 나머지는 이용권이 있으면 서버에서 코드를 받는다
    const JX_PAID = { spc: 'jx-spc', wmap: 'jx-wmap', com: 'jx-com', hld: 'jx-hld', eco: 'jx-eco', vac: 'jx-vac', log: 'jx-log', rcp: 'jx-rcp', fem: 'jx-fem', fdc: 'jx-fdc' };
    const JX_META = {
      'jx-rcp': { t: '식각 레시피 개발', d: '시험 웨이퍼로 조건을 찾고 양산 25장으로 검증하는 공정기술 실습' },
      'jx-fem': { t: '노광 조건 잡기', d: '포커스와 노광량의 공정 창을 찾고 오버레이를 보정하는 포토 실습' },
      'jx-fdc': { t: '장비 파형 진단', d: '센서 파형에서 원인 부품을 찾아 조치하고 복귀시키는 설비기술 실습' },
      'jx-spc': { t: 'SPC 관리도 운영실', d: '관리도가 실시간으로 자라요. 이상한 점을 잡아 장비를 멈춰요.' },
      'jx-wmap': { t: '웨이퍼 맵 읽기', d: '맵을 넘겨 보고 자료로 원인을 좁혀요.' },
      'jx-com': { t: '범인 장비 찾기', d: '이력 격자에서 후보를 좁히고, 웨이퍼를 나눠 처리하는 실험까지 짜요.' },
      'jx-hld': { t: '이상 로트 처리', d: '의심 로트를 홀드하고, 직접 재어 경계를 찾고, 웨이퍼 단위로 처분해요.' },
      'jx-vac': { t: '진공 누설 찾기', d: '설비를 직접 조작해 새는 곳을 찾고 고쳐요.' },
      'jx-log': { t: '인수인계 일지 쓰기', d: '현장을 둘러보고 인수인계 일지를 써요.' },
      'jx-eco': { t: '타이밍 ECO 작업대', d: '타이밍 위반을 셀 크기, 문턱 전압, 버퍼, 클록 지연으로 고쳐요.' }
    };
    let jxLoading = null; const jxPaidLoads = {};
    function jxLoad() {
      if (window.JX) return Promise.resolve();
      if (jxLoading) return jxLoading;
      jxLoading = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = APP_BASE + 'jx.js?v=3925983377'; sc.onload = ok; sc.onerror = () => no(new Error('jx.js')); document.head.appendChild(sc); }).catch((e) => { jxLoading = null; throw e; });
      return jxLoading;
    }
    // 유료 체험 코드는 공개 파일이 아니라 서버(권한 확인 후)에서 받아 실행한다
    function jxLoadPaid(id) {
      if (window.JX && window.JX.exp[id]) return Promise.resolve();
      if (jxPaidLoads[id]) return jxPaidLoads[id];
      jxPaidLoads[id] = apiJson('/content/' + JX_PAID[id]).then((r) => {
        if (r.status !== 200 || !r.body || !r.body.body) throw new Error('jx-' + r.status);
        return new Promise((ok, no) => {
          const url = URL.createObjectURL(new Blob([r.body.body], { type: 'text/javascript' })), sc = document.createElement('script');
          sc.src = url; sc.onload = () => { URL.revokeObjectURL(url); sc.remove(); ok(); }; sc.onerror = () => { URL.revokeObjectURL(url); no(new Error('jx-script')); };
          document.head.appendChild(sc);
        });
      }).catch((e) => { jxPaidLoads[id] = null; throw e; });
      return jxPaidLoads[id];
    }
    function jxOpen(id) { navTo('view-jx-run', { jx: id }); }
    function enterJx(state) {
      const root = document.getElementById('jxRoot'), id = (state && state.jx) || learnState.jx, pid = JX_PAID[id];
      jxGuideSet(id);
      if (window.JX) window.JX.stop();   // 앞 체험의 타이머가 새 화면을 건드리지 않게
      const fail = () => { root.innerHTML = '<div class="jx-load">' + escH(T('체험을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.')) + '</div>'; };
      if (pid && !(window.JX && window.JX.exp[id]) && !PRM.unlocked.has(pid)) {   // 열기 전: 잠금 화면 + 잠금 팝업
        if (window.JX) window.JX.stop();
        root.innerHTML = '<h2 class="page-title text-slate-900 dark:text-white mb-4">' + escH(T((JX_META[pid] || {}).t || '직무 체험')) + '</h2>'; root.insertAdjacentHTML('beforeend', jxLockCard(id)); root.appendChild(premiumLock(pid, 'jx')); try { pmGateMaybe(pid, 'jx'); } catch (e) {}
        return;
      }
      if (!window.JX || (pid && !window.JX.exp[id])) root.innerHTML = '<div class="jx-load">' + escH(T('체험을 불러오는 중…')) + '</div>';
      jxLoad().then(() => (pid ? jxLoadPaid(id) : null))
        .then(() => { if (currentViewId === 'view-jx-run') window.JX.start(id, root, { T, esc: escH, back: () => goBack(), open: jxOpen, exps: () => Object.keys(EXP_JX).map((k) => Object.assign({ id: k, open: !JX_PAID[k] || PRM.unlocked.has(JX_PAID[k]) }, EXP_JX[k])), secs: JX_SEC, lang: jW, wafer: jxWafer, theory: (tid) => allTheories.find((x) => x.id === tid), openTheory }); })
        .catch(fail);
    }
    // ===== 분해 도감: 화면과 무료 항목은 parts/ 에, 유료 모델·글은 서버(권한 확인 후)에 있다 =====
    const PARTS_V = 5795993142;
    const PARTS_PAID = [['icp', 'ICP 식각 챔버'], ['pecvd', 'PECVD 챔버'], ['ald', 'ALD 챔버'], ['pvd', '스퍼터링(PVD) 챔버'], ['ecp', 'ECP 구리 도금 장비'], ['ion', '이온 주입기'], ['euv', 'EUV 노광기'], ['track', '포토 트랙'], ['furn', '수직 확산로'], ['rtp', 'RTP 급속 열처리'], ['cmp', 'CMP 장비'], ['clean', '매엽 세정기'], ['sem', 'CD-SEM'], ['insp', '광학 결함 검사기'], ['grow', '잉곳 성장로'], ['scrub', '스크러버'], ['dice', '다이싱 장비'], ['tcb', 'TC 본더'], ['turbo', '터보펌프'], ['mfc', 'MFC'], ['probe', '프로브 카드'], ['mask', '포토마스크·펠리클'], ['dry', '드라이 펌프'], ['match', 'RF 매칭 박스'], ['mosfet', '평면 MOSFET'], ['finfet', 'FinFET'], ['gaa', 'GAA 나노시트 트랜지스터'], ['inv', 'CMOS 인버터'], ['beol', '구리 배선층'], ['dram', 'DRAM 셀'], ['nand', '3D NAND'], ['cis', '이미지 센서'], ['sic', 'SiC 전력 MOSFET'], ['wb', '와이어 본딩 패키지'], ['pkg', 'HBM 2.5D 패키지'], ['foup', 'FOUP'], ['oht', 'OHT·로드 포트']];
    let partsLoading = null; const partsLoads = {};
    function partsCss() { return new Promise((ok, no) => { if (document.getElementById('partsCss')) return ok(); const l = document.createElement('link'); l.id = 'partsCss'; l.rel = 'stylesheet'; l.href = APP_BASE + 'parts/parts.css?v=' + PARTS_V; l.onload = ok; l.onerror = () => { l.remove(); no(new Error('parts.css')); }; document.head.appendChild(l); }); }
    function partsLoad() {
      if (window.PARTS && window.PARTS.ready) return Promise.resolve();
      if (partsLoading) return partsLoading;
      const js = (src) => new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = APP_BASE + src; sc.async = false; sc.onload = ok; sc.onerror = () => { sc.remove(); no(new Error(src)); }; document.head.appendChild(sc); });
      const css = partsCss();
      partsLoading = Promise.all([css, window.THREE ? null : js('vendor/three.min.js'), js('parts/parts.js?v=' + PARTS_V), js('parts/etch.js?v=' + PARTS_V)]).then(() => { window.PARTS.ready = true; }).catch((e) => { partsLoading = null; throw e; });
      return partsLoading;
    }
    function partsLoadPaid(id) {
      if (!partsLoads[id]) partsLoads[id] = apiJson('/content/parts-' + id).then((r) => {
        if (r.status !== 200 || !r.body || !r.body.body) throw new Error('parts-' + r.status);
        return new Promise((ok, no) => {
          const url = URL.createObjectURL(new Blob([r.body.body], { type: 'text/javascript' })), sc = document.createElement('script');
          sc.src = url; sc.onload = () => { URL.revokeObjectURL(url); sc.remove(); ok(); }; sc.onerror = () => { URL.revokeObjectURL(url); no(new Error('parts-script')); };
          document.head.appendChild(sc);
        });
      }).catch((e) => { partsLoads[id] = null; throw e; });
      return partsLoads[id];
    }
    // 유료 목록에 없는 이름이 주소로 들어오면 목록을 연다. 안쪽 물건(ESC, HBM 등)은 목록의 ids 로 확인한다
    function partsOpen(id, part) { navTo('view-parts', { part: id || '', pp: part || '' }); }
    const partsApi = {
      base: APP_BASE + 'parts/', can: (id) => PRM.unlocked.has('parts-' + id), pass: () => PRM.pass.active, user: () => !!acct.user, wait: () => (acct.user && !PRM.loaded) || (!acct.user && hintGet()),
      load: partsLoadPaid, go: partsOpen, price: () => priceLine(), buy: () => payOpen(), login: () => openAcct(),
      up(id) { const p = prevNav(); if (p && p.v === 'view-parts' && (p.l.part || '') === id) history.back(); else partsOpen(id); },
      mark(pp) { learnState.pp = pp; if (navLog[navIdx] && navLog[navIdx].v === 'view-parts') navLog[navIdx].l.pp = pp; },
      theory: (id) => openTheory(id), title: (id) => { const t = allTheories.find((x) => x.id === id); return t ? t.title : ''; }, lab: (k) => labOpen(k), labTitle: (k) => (LABS[k] ? LABS[k].title : ''),
    };
    function enterParts() {
      const box = document.getElementById('partsRoot');
      if (!window.PARTS || !window.PARTS.ready) box.innerHTML = '<div class="jx-load">불러오는 중</div>';
      partsLoad().then(() => {
        if (currentViewId !== 'view-parts') return; if (box.querySelector('.jx-load')) box.innerHTML = '';
        window.PARTS.mount(box, partsApi); const id = learnState.part;
        if (id && window.PARTS.list.some((x) => x.ids.includes(id))) window.PARTS.show(id, learnState.pp); else window.PARTS.hide();
      }).catch(() => { if (currentViewId === 'view-parts') box.innerHTML = '<div class="jx-load">분해 도감을 불러오지 못함. 인터넷 연결 확인 후 다시 열기</div>'; });
    }
    function partsStop() { if (window.PARTS && window.PARTS.ready) window.PARTS.hide(); }
    function jxStop() { if (window.JX) window.JX.stop(); }
    // ===== 직무 체험 목록 =====
    const jW = (ko, en) => (document.documentElement.classList.contains('lang-en') ? en : ko);
    const JX_SEC = {
      process: { t: ['공정·설비 직무', 'Process & equipment'], d: ['레시피를 찾고, 공정 창을 정하고, 장비의 원인을 짚는 일', 'Find recipes, set process windows, trace equipment faults'], j: ['공정기술, 설비기술, 공정개발, 양산기술', 'Process, equipment, process development, volume engineering'] },
      field: { t: ['현장 직무', 'Field operations'], d: ['알람에 먼저 대응하고 점검해서 다음 교대로 넘기는 일', 'Respond to alarms, inspect, hand over to the next shift'], j: ['설비 오퍼레이터, 메인트, 장비사 CS 엔지니어', 'Operator, maintenance, customer support engineer'] },
      quality: { t: ['분석·품질 직무', 'Analysis & quality'], d: ['데이터에서 이상을 찾아 원인과 처분을 정하는 일', 'Find anomalies in data, decide cause and disposition'], j: ['수율, 품질보증, 계측·분석, 데이터 분석', 'Yield, quality assurance, metrology, data analysis'] },
      design: { t: ['설계 직무', 'Chip design'], d: ['동작과 타이밍을 확인하고 틀린 곳을 고치는 일', 'Check function and timing, fix what is wrong'], j: ['RTL 설계, 설계 검증, 물리 설계, 타이밍', 'RTL, verification, physical design, timing'] },
    };
    // 카드 그림: 체험 화면에서 실제로 보는 것을 줄여 그렸다
    const JX_ART = {
      rcp: '<path d="M60 34h200v66H60z" fill="currentColor" opacity=".22"/><path d="M60 24h200v10H60z" fill="currentColor" opacity=".55"/><path d="M92 24h26l-4 70h-18zM147 24h26l-5 58h-16zM202 24h26l-4 70h-18z" fill="var(--pt-card)"/><path d="M60 94h200v8H60z" fill="currentColor"/><path class="b" d="M105 6v12M160 6v12M215 6v12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
      fem: [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => { const q = Math.hypot((c - 3.7) / 2.4, (r - 1.4) / 1.3); return `<rect x="${36 + c * 18}" y="${20 + r * 18}" width="15" height="15" rx="3" fill="currentColor" opacity="${q < 1 ? .85 : q < 1.7 ? .35 : .13}"/>`; }).join('')).join('') + '<path d="M204 84Q240 6 288 78M204 62Q242 26 288 58" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M200 48h92" stroke="currentColor" stroke-dasharray="4 4" opacity=".5"/>',
      fdc: '<path d="M30 40h34l8-22h120l10 22h88" fill="none" stroke="currentColor" stroke-width="3" opacity=".3"/><path class="d" d="M30 40h34l8-22h30l7 14 7-15 8 13 6-12h62l10 22h88" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="110"/><path d="M30 88h50q8 0 10-14h100q4 14 12 14h88" fill="none" stroke="currentColor" stroke-width="3" opacity=".45"/><path class="w" d="M112 8v96" stroke="currentColor" stroke-width="2"/>',
      alarm: '<rect x="70" y="18" width="130" height="76" rx="9" fill="currentColor" opacity=".2"/><path d="M84 62l16-10 13 6 14-22 13 16 16-12" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M84 80h60" stroke="currentColor" stroke-width="5" stroke-linecap="round" opacity=".4"/><g class="b"><circle cx="236" cy="44" r="17" fill="currentColor"/></g><circle cx="236" cy="44" r="25" fill="none" stroke="currentColor" stroke-width="2" opacity=".45"/>',
      vac: '<rect x="112" y="24" width="92" height="58" rx="11" fill="currentColor" opacity=".25"/><path d="M40 52h72M204 52h76M158 82v22" stroke="currentColor" stroke-width="7" stroke-linecap="round" opacity=".5"/><circle cx="78" cy="52" r="12" fill="var(--pt-card)" stroke="currentColor" stroke-width="3"/><path d="M78 52l6-7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path class="b" d="M238 40l6-13M248 41l13-8M250 50" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M230 43v18" stroke="currentColor" stroke-width="4"/>',
      log: '<rect x="102" y="12" width="116" height="92" rx="9" fill="currentColor" opacity=".18"/><rect x="138" y="6" width="44" height="13" rx="5" fill="currentColor"/><path d="M134 38h66M134 56h66M134 74h40" stroke="currentColor" stroke-width="5" stroke-linecap="round" opacity=".5"/><path d="M116 37l4 4 7-8M116 55l4 4 7-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path class="w" d="M196 96l34-34 8 8-34 34-11 3z" fill="currentColor"/>',
      wmap: (() => { let o = '<circle cx="160" cy="56" r="49" fill="currentColor" opacity=".14"/>'; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const r = Math.hypot(a, b); if (r < 4.6) o += `<rect x="${156 + a * 10}" y="${52 + b * 10}" width="8" height="8" rx="1.6" fill="currentColor" opacity="${r > 3.5 && a > -1 ? .95 : .28}"/>`; } return o; })(),
      com: [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5].map((c) => `<rect x="${72 + c * 30}" y="${14 + r * 23}" width="25" height="18" rx="4" fill="currentColor" opacity="${c === 3 ? .9 : .2}"/>`).join('')).join('') + '<path class="b" d="M158 8h33v100h-33z" fill="none" stroke="currentColor" stroke-width="2.4" transform="translate(1 -2)"/>',
      hld: [0, 1, 2, 3, 4].map((k) => `<rect x="${52 + k * 45}" y="36" width="37" height="44" rx="7" fill="currentColor" opacity="${k === 2 || k === 3 ? .85 : .22}"/>`).join('') + '<path class="w" d="M136 22v72M232 22v72" stroke="currentColor" stroke-width="3" stroke-dasharray="5 5"/>',
      spc: '<path d="M34 20h252M34 92h252" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5" opacity=".6"/><path d="M34 56h252" stroke="currentColor" opacity=".35"/><path d="M40 60l24-12 24 14 24-9 24 10 24-16 24-8 24-9 24-5 24-13" fill="none" stroke="currentColor" stroke-width="2.6"/><circle class="b" cx="256" cy="12" r="6.5" fill="currentColor"/>',
      wave: '<path d="M30 32h24V14h24v18h24V14h24v18h24V14h24v18h24V14h24v18h24V14h20" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M30 66h64V48h72v18h124" fill="none" stroke="currentColor" stroke-width="2.6" opacity=".6"/><path d="M30 90l6-9h82l6 9-6 9H36zM126 90l6-9h150l6 9-6 9H132z" fill="currentColor" opacity=".25"/><path class="w" d="M124 6v100" stroke="currentColor" stroke-width="2.4"/>',
      eco: '<path d="M40 40h240" stroke="currentColor" stroke-width="2.4" opacity=".45"/><rect x="34" y="27" width="30" height="26" rx="5" fill="currentColor"/><rect x="256" y="27" width="30" height="26" rx="5" fill="currentColor"/>' + [92, 136, 180, 220].map((x, k) => `<path d="M${x} 28l22 12-22 12z" fill="currentColor" opacity="${k === 2 ? .95 : .5}"/>`).join('') + '<rect x="34" y="76" width="252" height="14" rx="7" fill="currentColor" opacity=".16"/><rect x="34" y="76" width="196" height="14" rx="7" fill="currentColor" opacity=".6"/><path class="b" d="M246 68v30" stroke="currentColor" stroke-width="3"/>',
    };
    const jxArt = (id) => `<span class="jh-a" aria-hidden="true"><svg viewBox="20 0 280 112">${JX_ART[id] || ''}</svg></span>`;
    const jxRec = (id) => { try { return JSON.parse(localStorage.getItem('semiJx_' + id) || 'null') || {}; } catch (e) { return {}; } };
    const jxDots = (id) => { const v = Object.values(jxRec(id).sc || {}).sort((a, b) => b - a), n = EXP_JX[id].n; return `<span class="jh-d" role="img" aria-label="${jW(`${n}개 중 ${v.length}개 완료`, `${v.length} of ${n} done`)}">${Array.from({ length: n }, (_, k) => `<i class="${v[k] != null ? 'on' + (v[k] < 75 ? ' lo' : '') : ''}"></i>`).join('')}</span>`; };
    // 리포트 웨이퍼: 과제 하나가 칩 하나
    function jxWafer(size) {
      const L = Object.keys(EXP_JX).flatMap((k) => { const v = Object.values(jxRec(k).sc || {}).sort((a, b) => b - a); return Array.from({ length: EXP_JX[k].n }, (_, i) => [EXP_JX[k].view, v[i]]); }), P = [];
      for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (Math.hypot(x, y) < 5.05) P.push([x, y]);
      const off = Math.floor((P.length - L.length) / 2), C = { process: '#a78bfa', field: '#38bdf8', quality: '#34d399', design: '#fb923c' };
      return { n: L.length, d: L.filter((q) => q[1] != null).length, svg: `<svg viewBox="-60 -60 120 120" ${size ? `width="${size}"` : ''} aria-hidden="true"><circle r="58" fill="#1b2748" stroke="#3b4a78"/>${P.map((p, k) => { const q = L[k - off]; return `<rect x="${p[0] * 9.6 - 4.2}" y="${p[1] * 9.6 - 4.2}" width="8.4" height="8.4" rx="1.6" fill="${q && q[1] != null ? C[q[0]] : '#33416c'}" opacity="${q ? (q[1] != null ? (q[1] < 75 ? .55 : 1) : .8) : .35}"/>`; }).join('')}</svg>` };
    }
    function jxHub(viewId) {
      const box = document.querySelector('#' + viewId + ' .jh-root'); if (!box) return;
      const ids = Object.keys(EXP_JX), key = box.dataset.jh, of = (v) => ids.filter((k) => EXP_JX[k].view === v);
      if (key === 'all') {
        const w = jxWafer();
        box.innerHTML = `<button type="button" class="jh-rep" onclick="jxOpen('rep')">${w.svg}<span><b>${jW('내 직무 역량 리포트', 'My job skills report')}</b><span>${w.d ? jW(`과제 ${w.n}개 중 ${w.d}개 완료. 강점과 보완할 점 정리`, `${w.d} of ${w.n} tasks done. Strengths and gaps`) : jW('과제를 마칠 때마다 웨이퍼의 칩이 하나씩 켜짐', 'Each finished task lights one chip on the wafer')}</span></span><em>${jW('보기', 'View')}</em></button>
          <div class="jh-j">${Object.keys(JX_SEC).map((v) => { const S = JX_SEC[v], L = of(v), n = L.reduce((a, k) => a + EXP_JX[k].n, 0); return `<button type="button" class="jh-t k-${v}" onclick="navTo('view-jx-${v}')"><span class="top"><span class="ar">${jxArt(L[0])}</span><span><b>${escH(jW(...S.t))}</b><small>${jW(`체험 ${L.length}종 · 과제 ${n}개`, `${L.length} practices · ${n} tasks`)}</small></span></span><p>${escH(jW(...S.d))}</p></button>`; }).join('')}
          <button type="button" class="jh-t k-lab" onclick="navTo('view-equip')"><span class="top"><span class="ar"><span class="jh-a" aria-hidden="true"><svg viewBox="20 0 280 112"><rect x="100" y="18" width="120" height="76" rx="12" fill="currentColor" opacity=".22"/><path d="M116 32h88" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><ellipse class="b" cx="160" cy="54" rx="40" ry="12" fill="currentColor" opacity=".45"/><path d="M122 78h76" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg></span></span><span><b>${jW('공정 장비 체험', 'Equipment labs')}</b><small>${jW(`장비 ${Object.keys(LABS).length}대`, `${Object.keys(LABS).length} machines`)}</small></span></span><p>${jW('반도체가 만들어지는 순서대로 장비를 직접 조작', 'Operate each tool in the order chips are made')}</p></button></div>`;
        return;
      }
      const S = JX_SEC[key];
      box.innerHTML = `<p class="jh-pj"><b>${jW('이어지는 채용 직무', 'Related roles')}</b>${escH(jW(...S.j))}</p><div class="jh-c">${of(key).map((k) => { const m = EXP_JX[k]; return `<button type="button" class="jh-e k-${key}" onclick="jxOpen('${k}')">${jxArt(k)}<span class="bd"><b>${escH(T(m.t))}</b><p>${escH(T(m.d))}</p><span class="ft"><span class="jx-lk" style="margin:0" data-jx="${k}"></span>${jxDots(k)}</span></span></button>`; }).join('')}</div>`;
      jxMarkProgress();
    }
    // 잠긴 체험: 무엇을 하게 되는지 그림과 구성으로 보여 준다
    function jxLockCard(id) { const m = EXP_JX[id]; return m ? `<div class="jh-lock k-${m.view}">${jxArt(id)}<dl><div><dt>${jW('과제', 'Tasks')}</dt><dd>${m.n}</dd></div><div><dt>${jW('무작위 실전', 'Random mode')}</dt><dd>${m.live || id === 'spc' ? jW('있음', 'Yes') : '-'}</dd></div><div><dt>${jW('면접 정리', 'Interview notes')}</dt><dd>${jW('포함', 'Included')}</dd></div></dl><ol class="jh-fl">${[jW('업무 의뢰', 'Request'), jW('작업', 'Work'), jW('상사에게 보고', 'Report'), jW('결과와 보고서', 'Outcome')].map((x) => `<li>${x}</li>`).join('')}</ol></div>` : ''; }
    // ===== 이론 ↔ 체험 연결 =====
    // 이론 글 맨 아래에는 '직접 해 보기'(관련 체험) 버튼이, 체험 화면에는 '관련 이론' 버튼이 자동으로 생긴다.
    // 연결은 아래 표 한 곳에서 관리한다. 새 체험이나 이론을 만들면 여기에 한 줄만 적으면 양쪽 버튼이 함께 생긴다.
    //   글 중간에 특정 장면과 이어 주고 싶으면 본문에 {{try:lab:장비|버튼 글자|설명}} 또는 {{try:jx:체험|버튼 글자|설명}} 한 줄을 쓴다.
    const EXP_JX = {
      rcp: { t: '식각 레시피 개발', tag: '공정·설비 직무 체험', d: '시험 웨이퍼로 조건을 찾아 양산까지 검증', view: 'process', n: 6, live: 1, main: 'TH-543f9c26', th: ['TH-543f9c26', 'TH-38867', 'TH-b942bbf5', 'TH-bf6c60f4'] },
      fem: { t: '노광 조건 잡기', tag: '공정·설비 직무 체험', d: '공정 창의 가운데를 찾고 정렬 오차를 보정', view: 'process', n: 6, live: 1, main: 'TH-48959d30', th: ['TH-48959d30', 'TH-3345b97f', 'TH-006'] },
      fdc: { t: '장비 파형 진단', tag: '공정·설비 직무 체험', d: '센서 파형에서 원인 부품을 찾아 복귀까지', view: 'process', n: 7, live: 1, main: 'TH-c7188c38', th: ['TH-c7188c38', 'TH-60b7bf7f', 'TH-f680dfa8', 'TH-490a07dd'] },
      alarm: { t: '알람 대응 콘솔', tag: '현장 직무 체험', d: '알람을 읽고 장비 앞에서 하는 첫 행동', view: 'field', n: 5, main: 'TH-56e74739', th: ['TH-56e74739', 'TH-9d9a8089', 'TH-c7188c38', 'TH-23d511ae', 'TH-846bfcd1'] },
      vac: { t: '진공 누설 찾기', tag: '현장 직무 체험', d: '밸브와 이음매를 조작해 새는 곳 찾기', view: 'field', n: 6, main: 'TH-490a07dd', th: ['TH-490a07dd', 'TH-86dd9980', 'TH-60b7bf7f'] },
      log: { t: '인수인계 일지 쓰기', tag: '현장 직무 체험', d: '현장을 둘러보고 다음 교대에 넘길 일지 작성', view: 'field', n: 5, main: 'TH-2ea0a402', th: ['TH-2ea0a402', 'TH-cdb69a83', 'TH-846bfcd1'] },
      wmap: { t: '웨이퍼 맵 읽기', tag: '분석·품질 직무 체험', d: '불량 모양과 자료로 원인 좁히기', view: 'quality', n: 6, main: 'TH-5a3e7f53', th: ['TH-5a3e7f53', 'TH-a7912602', 'TH-72d11656', 'TH-cc0d3a71', 'TH-7d4000b6', 'TH-09e5f6b8'] },
      com: { t: '범인 장비 찾기', tag: '분석·품질 직무 체험', d: '로트 이력에서 의심 장비를 좁히고 실험으로 확인', view: 'quality', n: 3, main: 'TH-09e5f6b8', th: ['TH-09e5f6b8', 'TH-72d11656', 'TH-5a3e7f53'] },
      hld: { t: '이상 로트 처리', tag: '분석·품질 직무 체험', d: '의심 로트를 잡고, 재고, 처분을 결정', view: 'quality', n: 3, main: 'TH-7d4000b6', th: ['TH-7d4000b6', 'TH-09e5f6b8', 'TH-d9bed0e1', 'TH-c7188c38'] },
      spc: { t: 'SPC 관리도 운영실', tag: '분석·품질 직무 체험', d: '관리도에서 이상을 잡아 장비 정지', view: 'quality', n: 3, main: 'TH-d9bed0e1', th: ['TH-d9bed0e1', 'TH-72d11656', 'TH-a7912602', 'TH-c7188c38', 'TH-1886d83d', 'TH-7d4000b6'] },
      wave: { t: '파형 디버거', tag: '설계 직무 체험', d: '파형에서 원인이 시작된 사이클 찾기', view: 'design', n: 6, main: 'TH-37c9d0c1', th: ['TH-37c9d0c1', 'TH-4b96e006', 'TH-0d974c8b', 'TH-71944c8d'] },
      eco: { t: '타이밍 ECO 작업대', tag: '설계 직무 체험', d: '타이밍 위반을 예산 안에서 수정', view: 'design', n: 5, live: 1, main: 'TH-270a97fe', th: ['TH-270a97fe', 'TH-0d974c8b', 'TH-cf1ed26d'] }
    };
    // 장비 체험 ← 기초 이론: 이론 제목에 이 말이 들어 있으면 그 장비 체험을 이어 준다. 맞는 게 없으면 대분류(8대 공정 폴더) 기본값을 쓴다.
    const EXP_LAB_TITLE = [[/TC 본|열압착|플립 ?칩|HBM/, ['tcb']], [/이온 주입/, ['ion']], [/CMP|연마/, ['cmp']], [/세정|RCA/, ['wet']], [/ALD|원자층/, ['ald']], [/PECVD|플라즈마 CVD/, ['pecvd']], [/LPCVD|저압/, ['lpcvd']], [/CVD/, ['lpcvd', 'pecvd']], [/전해도금|ECP/, ['ecp']], [/PVD|스퍼터|배리어|시드/, ['pvd']], [/다마신/, ['pvd', 'ecp', 'cmp']], [/프로버|프로브|웨이퍼 테스트|EDS 테스트|EDS 공정/, ['probe']], [/결함 검사|리뷰 SEM/, ['insp']], [/계측|CD-?SEM/, ['met']], [/식각|에치|etch/i, ['etch']], [/노광|스캐너|감광|해상도|포토/, ['photo']], [/산화|퍼니스|Deal/, ['furn']]];
    const EXP_LAB_SUBJ = { '2. 산화 공정 (Oxidation)': ['furn'], '3. 포토 공정 (Photo)': ['photo'], '4. 식각 공정 (Etching)': ['etch'], '6. 금속 배선 공정 (Metallization)': ['pvd', 'ecp'] };
    const expLabsFor = (t) => {
      if (!t || t.category === ADV_CAT) return [];
      const hit = EXP_LAB_TITLE.find(([re]) => re.test(t.title));
      return (hit ? hit[1] : (EXP_LAB_SUBJ[t.subject] || [])).filter(k => LABS[k]);
    };
    // 글 하나에 특별히 이어 줄 체험이 있으면 여기에 적는다 (글 id → ['lab:장비', 'jx:체험'])
    // 글 끝에서 직무 지도로 이어 주는 글 (체험 버튼 묶음 대신 직무 지도 버튼 하나)
    const THEORY_MAP = { 'TH-5a3b5410': { go: 'map:all', t: '반도체 직무 지도', sub: '회사 유형을 고르면 그 회사에 있는 건물과 직무가 보여요' } };
    const EXP_TH_EXTRA = { 'TH-c1f0b3a7': [] };   // 빈 목록 = 이 글에는 체험 버튼을 달지 않는다
    const expJxFor = (t) => t ? Object.keys(EXP_JX).filter(k => EXP_JX[k].th.includes(t.id)) : [];
    const expGoBtn = (go, title, sub, cls = 'exp-b') => `<button type="button" class="${cls}" data-go="${escH(go)}"><b>${escH(T(title))}</b><span>${escH(T(sub))}</span></button>`;
    // 분해 도감 ← 이론 글: 글 id → 물건 id. 잠긴 물건은 이름만 보인다(글이 한국어뿐이라 영어 화면에서는 달지 않는다)
    const PARTS_TH = { 'TH-38867': 'etch', 'TH-bf6c60f4': 'etch', 'TH-007': 'etch', 'TH-543f9c26': 'etch', 'TH-a749ea08': 'pecvd', 'TH-a9bbdb24': 'pecvd', 'TH-b2358c1b': 'pvd', 'TH-dd4a160d': 'cmp', 'TH-e9cf52fa': 'cmp', 'TH-005': 'furn', 'TH-170e1b81': 'furn', 'TH-131b1f3a': 'furn', 'TH-2e93cdde': 'furn', 'TH-bb1a3ed9': 'furn', 'TH-b74a53b7': 'gaa', 'TH-c78add93': 'nand', 'TH-2db3a428': 'nand', 'TH-8f8e019c': 'pkg', 'TH-8529cc0e': 'pkg', 'TH-5f46b72f': 'pkg', 'TH-68082ffe': 'foup', 'TH-86dd9980': 'turbo', 'TH-8f966f95': 'ion', 'TH-394c37e8': 'ion', 'TH-8fee3eb5': 'euv', 'TH-3345b97f': 'euv', 'TH-48959d30': 'euv', 'TH-b2865de3': 'sem', 'TH-f680dfa8': 'mfc', 'TH-cc0d3a71': 'probe', 'TH-10b2d1a1': 'probe', 'TH-9956cde7': 'finfet', 'TH-33c30a3e': 'finfet', 'TH-00391f63': 'dram', 'TH-3c816f7a': 'dram', 'TH-9bb48fbc': 'mosfet', 'TH-e60ec1a1': 'mosfet', 'TH-c1f0b3a7': 'inv', 'TH-875b276d': 'beol', 'TH-009': 'beol', 'TH-6aca4a19': 'grow', 'TH-004': 'grow', 'TH-bea378b5': 'scrub', 'TH-fb4b421d': 'track', 'TH-006': 'mask', 'TH-d25be160': 'wb', 'TH-011': 'wb', 'TH-761ee350': 'track', 'TH-dee783f5': 'clean', 'TH-851e3d9a': 'clean', 'TH-f360b13a': 'ald', 'TH-9283a295': 'ald', 'TH-2a6e0341': 'ecp', 'TH-c43c6705': 'rtp', 'TH-7c3e91d5': 'insp', 'TH-72d11656': 'insp', 'TH-06f971c7': 'dice', 'TH-5e68799b': 'tcb' };
    function appendTheoryParts(t, card) {
      const id = t && PARTS_TH[t.id]; if (!id || !card || window.LANG === 'en') return;
      const n = id === 'etch' ? 'CCP 식각 챔버' : (PARTS_PAID.find((x) => x[0] === id) || [])[1]; if (!n) return;
      const box = document.createElement('div'); box.className = 'exp-rel'; box.innerHTML = `<p class="exp-h">3D로 보는 안쪽 구조</p><div class="exp-row">${expGoBtn('bh:' + id, n, id === 'etch' ? '분해 도감 · 무료' : '분해 도감')}</div>`; setTimeout(() => { if (card.isConnected) card.parentElement.appendChild(box); }, 0);   // 잠금 안내보다 아래, 글의 맨 끝
    }
    // 유료 글 속 3D 창: 글 id → [절 번호(0부터), 분해 도감 물건, 보기, 제목]. 보기는 parts.js 의 cue 와 같다. 설명과 사례별 부품(sym)은 유료 파일에 있어 이용권이 있어야 열린다.
    const artS = (i, o, t) => [i, o, ['s'], t || '장비를 분해해 부품 보기'], artR = (i, o, k, t) => [i, o, ['r', k || 0], t || '작동 순서를 따라 보기'], artB = (i, o) => [i, o, ['b'], '3D를 보면서 증상과 원인 찾기'];
    const BH_ART = {
      'TH-a9bbdb24': [artS(4, 'pecvd', '챔버를 분해해 부품 보기'), artR(5, 'pecvd', 0, '가스와 플라즈마의 흐름 보기'), artR(8, 'pecvd', 4, '챔버 세정 흐름 보기'), artB(11, 'pecvd')],
      'TH-10b2d1a1': [artS(4, 'probe', '프로브 카드를 분해해 보기'), artR(5, 'probe', 1, '탐침이 닿는 과정 보기'), artB(12, 'probe')],
      'TH-2a6e0341': [artS(3, 'ecp', '도금 셀을 분해해 부품 보기'), artR(5, 'ecp', 2, '구리가 차오르는 순서 보기'), artB(11, 'ecp')],
      'TH-2e93cdde': [artS(4, 'furn', '수직 확산로를 분해해 부품 보기'), artR(3, 'furn', 0, '배치 한 번의 흐름 보기'), artB(9, 'furn')],
      'TH-394c37e8': [artS(4, 'ion', '빔라인을 분해해 부품 보기'), artR(3, 'ion', 0, '이온이 지나가는 길 보기'), artB(9, 'ion')],
      'TH-48959d30': [artR(3, 'track', 0, '트랙의 도포·현상 순서 보기'), artS(9, 'euv', 'EUV 장비를 분해해 보기')],
      // 식각은 누구나 여는 물건(etch)이라 사례별 부품도 여기에 둔다
      'TH-543f9c26': [artS(4, 'etch', '챔버를 분해해 부품 보기'), artR(5, 'etch', 0, '플라즈마 식각의 순서 보기'), artB(9, 'etch')],
      'TH-5e68799b': [artS(3, 'tcb', 'TC 본더를 분해해 부품 보기'), artR(2, 'tcb', 0, '접합 한 번의 흐름 보기'), artB(14, 'tcb')],
      'TH-7c3e91d5': [artS(3, 'insp', '광학 검사 장비를 분해해 보기'), artR(4, 'insp', 0, '검사가 진행되는 순서 보기'), artB(13, 'insp')],
      'TH-851e3d9a': [artS(2, 'clean', '매엽 세정기를 분해해 보기'), artR(5, 'clean', 1, '매엽 세정기의 작동 순서 보기'), artB(9, 'clean')],
      'TH-9283a295': [artS(4, 'ald', 'ALD 챔버를 분해해 부품 보기'), artR(5, 'ald', 0, '한 사이클의 흐름 보기'), artB(9, 'ald')],
      'TH-b2358c1b': [artS(3, 'pvd', '챔버를 분해해 부품 보기'), artR(4, 'pvd', 0, '스퍼터링 순서 보기'), artB(7, 'pvd')],
      'TH-b2865de3': [artS(4, 'sem', 'CD-SEM을 분해해 부품 보기'), artR(5, 'sem', 0, '전자빔이 신호가 되는 과정 보기'), artB(9, 'sem')],
      'TH-bb1a3ed9': [artS(4, 'furn', '튜브를 분해해 부품 보기'), artR(3, 'furn', 0, '배치 한 번의 흐름 보기'), artB(9, 'furn')],
      'TH-e9cf52fa': [artS(4, 'cmp', '연마 스테이션을 분해해 보기'), artR(3, 'cmp', 0, '연마가 진행되는 순서 보기'), artB(12, 'cmp')],
      'TH-86dd9980': [artS(3, 'turbo', '터보 펌프를 분해해 보기'), artS(11, 'dry', '드라이 펌프를 분해해 보기')],
      'TH-f680dfa8': [artS(2, 'mfc', 'MFC를 분해해 보기'), artS(5, 'match', 'RF 매칭 박스를 분해해 보기')],
      'TH-3c816f7a': [artS(4, 'dram', 'DRAM 셀을 분해해 보기')],
    };
    const BH_SYM = { 'TH-543f9c26': [['wall', 'shower'], ['ring', 'shower', 'esc'], ['rf', 'wafer'], ['rf', 'pump'], ['wall'], ['wall', 'conf', 'shower'], ['rf', 'pump'], ['wall', 'wafer']] };
    function appendTheoryArt(t, card) {
      const rows = t && BH_ART[t.id]; if (!rows || !card || window.LANG === 'en') return;
      const gists = card.querySelectorAll('.theory-body .th-gist'); if (!gists.length) return;
      rows.forEach(([i, obj, cue, name]) => {
        const g = gists[i]; if (!g || !(obj === 'etch' || PRM.unlocked.has('parts-' + obj))) return; partsCss().catch(() => {});
        const f = document.createElement('figure'); f.className = 'bh bh-art not-prose' + (cue[0] === 'b' ? ' cases' : '');
        f.innerHTML = `<button type="button" class="bh-art-go"><img alt="" loading="lazy" src="${APP_BASE}parts/img/${obj}.webp"><span><b>${name}</b><small>눌러서 3D 켜기</small></span></button><button type="button" class="bh-art-full">분해 도감에서 크게 보기</button>`;
        const go = f.querySelector('.bh-art-go'), label = go.querySelector('small');
        go.onclick = () => { label.textContent = '불러오는 중'; partsLoad().then(() => { label.textContent = '눌러서 3D 켜기'; if (!f.isConnected) return; const ext = { th: t.id, parts: BH_SYM[t.id], sel: 0 }; if (window.PARTS.mini(f, obj, cue, partsApi, ext) && cue[0] === 'b') artCases(f, card, ext); }).catch(() => { label.textContent = '불러오지 못함. 다시 누르기'; }); };
        f.querySelector('.bh-art-full').onclick = () => partsOpen(obj);
        g.after(f);
      });
    }
    // 글의 사례 카드를 3D 창 아래로 옮겨, 펼친 사례의 의심 부품을 위 화면에 표시한다. 창이 꺼지면 제자리로 돌려놓는다.
    function artCases(f, card, ext) {
      const list = [...card.querySelectorAll('details.adv-case')]; if (!list.length) return;
      const room = f.querySelector('.bh-room'), head = document.querySelector('header');
      const box = document.createElement('div'); box.className = 'bh-cases'; f.insertBefore(box, f.querySelector('.bh-art-full'));
      room.style.top = (head ? head.offsetHeight : 0) + 'px';   // 3D는 머리말 아래에 붙어 따라온다
      const undo = list.map((d, i) => {
        const mark = document.createComment('case'), sm = d.querySelector('summary'), was = d.open, flat = d.classList.contains('adv-flat'); d.before(mark); box.appendChild(d); d.open = i === 0; d.classList.remove('adv-flat');   // 폰에서도 눌러 펼치게
        sm.onclick = (e) => {
          e.preventDefault(); const open = !d.open, y = sm.getBoundingClientRect().top;
          list.forEach((x) => { x.open = open && x === d; }); window.PARTS.pickCase(open ? i : -1);
          const dy = sm.getBoundingClientRect().top - (open ? Math.max(y, room.getBoundingClientRect().bottom) : y); if (dy) window.scrollBy(0, dy);   // 누른 줄은 제자리에(3D 밑에 가리지 않게)
        };
        return () => { sm.onclick = null; d.open = was; d.classList.toggle('adv-flat', flat); mark.replaceWith(d); };
      });
      ext.off = () => { undo.forEach((u) => u()); box.remove(); };
    }
    // 이론 글 아래: 이 이론과 이어진 체험 버튼 묶음
    function appendTheoryExp(t, card) {
      appendTheoryParts(t, card);
      try {
        if (!t || !card || String(t.content || '').includes('{{try:')) return;
        const mp = THEORY_MAP[t.id];
        if (mp) { const bx = document.createElement('div'); bx.className = 'exp-rel'; bx.innerHTML = `<p class="exp-h">${escH(T('💼 직무 지도로 이어서 보기'))}</p><div class="exp-row">${expGoBtn(mp.go, mp.t, mp.sub)}</div>`; card.after(bx); return; }   // 본문에 장면별 버튼이 이미 있으면 맨 아래 묶음은 생략
        if (t.category === ADV_CAT && t.lab && LABS[t.lab]) return;   // 장비 사용 가이드는 자체 안내가 있다
        const goOf = (g) => { const [k, id] = g.split(':'); return k === 'lab' ? (LABS[id] ? expGoBtn(g, LABS[id].title, T('장비 체험') + ' · ' + T(LABS[id].sub)) : '') : (EXP_JX[id] ? expGoBtn(g, EXP_JX[id].t, T(EXP_JX[id].tag) + ' · ' + T(EXP_JX[id].d)) : ''); };
        const gos = EXP_TH_EXTRA[t.id] || expJxFor(t).map(k => 'jx:' + k).concat(expLabsFor(t).map(k => 'lab:' + k));
        const items = gos.slice(0, 3).map(goOf).filter(Boolean);
        if (!items.length) return;
        const box = document.createElement('div'); box.className = 'exp-rel';
        box.innerHTML = `<p class="exp-h">${escH(T('🎮 직접 해 보고 싶다면'))}</p><div class="exp-row">${items.join('')}</div>`;
        card.after(box);
      } catch (e) {}
    }
    // 체험 화면 위: 이 체험의 이론 글로 가는 버튼 (장비 체험의 '장비 사용 가이드 읽기'와 같은 자리·방식). 대표 글 하나만 연결한다.
    function jxGuideSet(id) {
      const b = document.getElementById('jxGuideBtn'); if (!b) return;
      const m = EXP_JX[id], t = m && allTheories.find(x => x.id === m.main);
      b.classList.toggle('hidden', !t); b.dataset.id = t ? t.id : '';
      b.textContent = t ? T('📘 관련 이론 읽기') + ' · ' + t.title : '';
    }
    function jxGuide() { const b = document.getElementById('jxGuideBtn'); if (b && b.dataset.id) openTheory(b.dataset.id); }
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('[data-go]'); if (!b) return;
      const i = b.dataset.go.indexOf(':'), k = b.dataset.go.slice(0, i), id = b.dataset.go.slice(i + 1); e.preventDefault();
      if (k === 'lab' && LABS[id]) labOpen(id); else if (k === 'jx' && EXP_JX[id]) jxOpen(id); else if (k === 'th') openTheory(id); else if (k === 'bh') partsOpen(id);
      else if (k === 'map') { careerState.type = id; careerState.view = 'map'; careerState.pv = 'type'; navTo('view-careers'); }
    });
    // 목록 카드: 무료 맛보기 / 이용권 / 이용 중 표시와 마지막 점수 (기록은 이 기기에만 저장돼요)
    function jxMarkProgress() {
      document.querySelectorAll('.jx-lk').forEach((el) => {
        const pid = JX_PAID[el.dataset.jx];
        el.innerHTML = !pid ? '<span class="tk-pr k1">무료 맛보기</span>' : PRM.unlocked.has(pid) ? `<span class="tk-pr k1">${PRM.owned.has(pid) ? '해금됨' : '이용 중'}</span>` : '<span class="tk-pr k2">이용권</span>';
      });
      document.querySelectorAll('.jx-prog').forEach((el) => {
        let r = null; try { r = JSON.parse(localStorage.getItem('semiJx_' + el.dataset.jx) || 'null'); } catch (e) {}
        el.textContent = r && r.best != null ? T('최고 기록 ' + r.best + (r.unit || '')) : '';
        el.style.display = el.textContent ? '' : 'none';
      });
    }
    // ===== 🧪 공정 장비 체험 =====
    // 장비 체험은 같은 화면(#view-lab)을 쓰고, 장비마다 모듈 파일이 따로 있다. 열 때 그 장비 모듈만 불러온다.
    const LABS = {
      etch: { g: 'LAB_ETCH', title: '플라즈마 식각(RIE) 장비 체험', sub: '4. 식각 공정 (Etching)', desc: '가스·압력·파워·시간을 정하고, 장비를 단계대로 켜면서 단면이 깎이는 모습과 결과 수치를 확인한다.' },
      lpcvd: { g: 'LAB_LPCVD', title: 'LPCVD(저압 CVD) 장비 체험', sub: '5. 박막 증착 공정 (Deposition)', desc: '웨이퍼 50장을 보트에 꽂아 한 번에 넣고, 온도·온도 기울기·압력·가스량·시간을 정해 폴리실리콘을 입힌 뒤, 앞뒤 웨이퍼의 두께가 고른지 확인한다. 가스가 줄어드는 만큼 뒤쪽을 더 뜨겁게 해 맞추는 게 핵심이다.' },
      pecvd: { g: 'LAB_PECVD', title: 'PECVD(플라즈마 CVD) 장비 체험', sub: '5. 박막 증착 공정 (Deposition)', desc: '온도·압력·RF 파워·시간을 정하고, 웨이퍼를 넣어 진공을 뽑고 가스를 흘려 플라즈마로 낮은 온도에서 절연막을 쌓은 뒤, 두께와 배선 사이 단면을 확인한다.' },
      ald: { g: 'LAB_ALD', title: 'ALD(원자층 증착) 장비 체험', sub: '5. 박막 증착 공정 (Deposition)', desc: '온도·전구체 펄스·퍼지·사이클 수를 정하고, 두 가스를 번갈아 넣어 원자 한 층씩 쌓은 뒤, 깊은 구멍 바닥까지 고르게 덮였는지 확인한다. 가운데 표면 확대 그림에서 분자가 붙고 반응하는 모습을 볼 수 있다.' },
      ion: { g: 'LAB_ION', title: '이온 주입 장비 체험', sub: '5. 박막 증착 공정 (Deposition)', desc: '불순물 종류·에너지·도즈·기울기·어닐 온도를 정하고, 이온을 만들어 가속해 웨이퍼에 박은 뒤 어닐링해서 접합 깊이와 면저항을 확인한다.' },
      cmp: { g: 'LAB_CMP', title: 'CMP(화학적 기계 연마) 장비 체험', sub: '1. 웨이퍼 제조 공정', desc: '슬러리·패드·압력·속도·시간을 정하고 웨이퍼를 패드에 눌러 구리를 간 뒤, 남은 구리·디싱·침식·단차를 확인한다.' },
      furn: { g: 'LAB_FURN', title: '확산로(열산화) 장비 체험', sub: '2. 산화 공정 (Oxidation)', desc: '분위기·온도·시간·어닐·보트 투입 속도를 정하고, 웨이퍼를 보트에 싣고 데운 뒤 산화막을 키워 두께와 품질을 확인한다.' },
      wet: { g: 'LAB_WET', title: '습식 세정(RCA) 장비 체험', sub: '1. 웨이퍼 제조 공정', desc: '세정 순서·약액 온도·담금 시간·헹굼·건조 방법을 정하고, 카세트를 약액조와 린스조에 차례로 담가 씻은 뒤 말려서 입자·유기물·금속 오염이 얼마나 남았는지 확인한다.' },
      met: { g: 'LAB_MET', title: '계측(CD-SEM) 장비 체험', sub: '3. 포토 공정 (Photo)', desc: '가속전압·프레임 수·측정 지점 수·로트에서 재는 웨이퍼 수를 정하고, 웨이퍼를 넣어 진공을 뽑고 지점마다 전자빔으로 선폭을 잰 뒤, 이상이 생긴 웨이퍼를 잡아내는지 확인한다.' },
      pvd: { g: 'LAB_PVD', title: 'PVD(스퍼터링) 장비 체험', sub: '6. 금속 배선 공정 (Metallization)', desc: '타깃 금속·Ar 압력·전력·바이어스·시간을 정하고, 웨이퍼를 넣어 진공을 뽑고 아르곤 플라즈마로 금속 원자를 떼어 내 쌓은 뒤, 깊은 구멍(비아) 안쪽까지 막이 고르게 입혀졌는지 확인한다. 2D 단면 그림으로 원리를 보여 준다.' },
      ecp: { g: 'LAB_ECP', title: 'ECP(전해도금) 장비 체험', sub: '6. 금속 배선 공정 (Metallization)', desc: '입수 방법·첨가제 보충·전류·회전·보조 음극·시간을 정하고, 웨이퍼를 홀더에 물려 약액에 담근 뒤 좁은 트렌치가 바닥부터 빈틈없이 차는지, 두께가 고른지 확인한다. 2D 단면 그림으로 원리를 보여 준다.' },
      probe: { g: 'LAB_PROBE', title: '프로버·테스터(웨이퍼 테스트) 장비 체험', sub: '7. EDS 공정 (Testing)', desc: '오버드라이브·동시 검사 수·탐침 세정 간격·열 안정 시간을 정하고, 카드를 결합해 정렬과 접촉 확인을 거쳐 다이 600개를 검사한 뒤 웨이퍼 맵과 자국을 판정한다. 2D 단면 그림으로 원리를 보여 준다.' },
      insp: { g: 'LAB_INSP', title: '결함 검사 장비 체험', sub: '7. EDS 공정 (Testing)', desc: '조명 방식·픽셀 크기·문턱값·리뷰 개수를 정하고, 웨이퍼를 정렬해 시험 검사와 전체 검사를 한 뒤 전자 현미경으로 결함의 정체를 확인한다. 2D 그림으로 원리를 보여 준다.' },
      tcb: { g: 'LAB_TCB', title: 'TC 본더 장비 체험', sub: '8. 패키징 공정 (Packaging)', desc: '헤드 온도·스테이지 온도·승온 속도·누르는 힘·유지 시간을 정하고, 카메라로 칩을 정렬해 시험 접합을 한 뒤 여러 단을 쌓아 X선과 단면으로 접합 상태를 확인한다. 2D 그림으로 원리를 보여 준다.' },
      photo: { g: 'LAB_PHOTO', title: '노광(스캐너) 장비 체험', sub: '3. 포토 공정 (Photo)', desc: '광원·렌즈·노광량·초점·정렬을 정하고, 웨이퍼를 정렬하고 찍고 현상해서 선폭과 정렬 오차를 확인한다.' },
    };
    let labKind = (() => { try { return LABS[sessionStorage.getItem('labKind')] ? sessionStorage.getItem('labKind') : 'etch'; } catch (e) { return 'etch'; } })();
    const labLoads = {};
    function labLoad(kind) {
      const L = LABS[kind]; if (window[L.g]) return Promise.resolve();
      if (labLoads[kind]) return labLoads[kind];
      // 체험 코드는 공개 파일이 아니라 서버(권한 확인 후)에서 받아 실행한다
      labLoads[kind] = (FREE_PREVIEW.has('lab-' + kind) ? pubGet('lab-' + kind) : apiJson('/content/lab-' + kind)).then((r) => {
        if (r.status !== 200 || !r.body || !r.body.body) throw new Error('lab-' + r.status);
        return new Promise((ok, no) => {
          const url = URL.createObjectURL(new Blob([r.body.body], { type: 'text/javascript' })), sc = document.createElement('script');
          sc.src = url; sc.onload = () => { URL.revokeObjectURL(url); sc.remove(); ok(); }; sc.onerror = () => { URL.revokeObjectURL(url); no(new Error('lab-script')); };
          document.head.appendChild(sc);
        });
      }).catch((e) => { labLoads[kind] = null; throw e; });
      return labLoads[kind];
    }
    function labOpen(kind) {
      labKind = LABS[kind] ? kind : 'etch'; try { sessionStorage.setItem('labKind', labKind); localStorage.setItem('semiLabLast', labKind); } catch (e) {}
      if (currentViewId === 'view-lab') { labStop(); enterLab(); } else navTo('view-lab');
    }
    function enterLab() {
      const kind = labKind, L = LABS[kind], el = document.getElementById('labLoading');
      const t = document.getElementById('labTitle'), d = document.getElementById('labDesc'); if (t) t.textContent = L.title; if (d) d.textContent = L.desc;
      const gb = document.getElementById('labGuideBtn'), gt = allTheories.find(x => x.category === ADV_CAT && x.lab === kind); if (gb) { gb.classList.toggle('hidden', !gt); gb.dataset.id = gt ? gt.id : ''; }
      Object.keys(LABS).forEach((k) => { if (k !== kind && window[LABS[k].g]) window[LABS[k].g].stop(); });
      if (!window[L.g] && !PRM.unlocked.has('lab-' + kind)) { if (el) { el.style.display = 'flex'; el.innerHTML = ''; el.appendChild(premiumLock('lab-' + kind, 'lab')); } try { pmGateMaybe('lab-' + kind, 'lab'); } catch (e) {} return; }   // 열기 전: 잠금 화면 + 잠금 팝업
      const vw = document.getElementById('view-lab'), wait = (on) => vw.classList.toggle('wait', on);
      if (!window[L.g] && el) { el.style.display = 'flex'; el.textContent = '장비를 불러오는 중'; wait(true); }
      labLoad(kind).then(() => { wait(false); if (currentViewId === 'view-lab' && labKind === kind) window[L.g].start(); })
        .catch(() => { wait(false); if (el) { el.style.display = 'flex'; el.textContent = '체험 화면을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.'; } });
    }
    // ----- 장비 고르는 화면(#view-equip) -----
    // 카드 그림 labs/<장비>-<ko|en>.webp 는 실제 체험 화면을 잘라 만든 것이다(장비 그림이 바뀌면 다시 뽑는다).
    // 끝낸 업무와 등급은 체험 코드가 semiLab_<장비> 에 남긴다.
    const LAB_JOBS = 3;
    const labDone = (k) => { try { return (JSON.parse(localStorage.getItem('semiLab_' + k) || 'null') || {}).j || {}; } catch (e) { return {}; } };
    const eqImg = (k) => ROOT + 'labs/' + k + (window.LANG === 'en' ? '-en' : '-ko') + '.webp';
    function labMarks() {
      document.querySelectorAll('#view-equip .eq-c').forEach((b) => {
        const im = b.querySelector('img'), k = im.dataset.eq, d = labDone(k), n = Object.keys(d).length; if (!im.src) im.src = eqImg(k);
        let j = b.querySelector('.eq-j'); if (!j) { j = document.createElement('span'); j.className = 'eq-j'; j.setAttribute('role', 'img'); b.querySelector('.eq-tx').appendChild(j); }
        j.setAttribute('aria-label', jW(`업무 ${LAB_JOBS}건 중 ${n}건 완료`, `${n} of ${LAB_JOBS} jobs done`)); j.innerHTML = ['a', 'b', 'c'].map((x) => `<i${d[x] ? ' class="on"' : ''}>${d[x] ? escH(d[x].g) : ''}</i>`).join('');
      });
      eqHero();
    }
    // 맨 위 큰 카드: 하던 장비가 있으면 이어서, 없으면 무료로 열려 있는 식각 장비
    function eqHero() {
      const box = document.getElementById('eqHero'); if (!box) return;
      let k = ''; try { k = localStorage.getItem('semiLabLast') || ''; } catch (e) {}
      const n0 = LABS[k] ? Object.keys(labDone(k)).length : 0, go = n0 > 0 && n0 < LAB_JOBS && (FREE_PREVIEW.has('lab-' + k) || PRM.unlocked.has('lab-' + k)); if (!go) k = 'etch';
      const d = labDone(k), g = GD_LAB.find((e) => e[0] === k), free = FREE_PREVIEW.has('lab-' + k), all = Object.keys(d).length >= LAB_JOBS;
      const card = document.querySelector(`#view-equip .eq-c img[data-eq="${k}"]`), name = card ? card.closest('.eq-c').querySelector('.eq-tx b').textContent : T(LABS[k].title);
      const base = g ? ROOT + 'guide/' + g[0] + (g[1] ? (window.LANG === 'en' ? '-en' : '-ko') : '') : '';
      box.innerHTML = `<button type="button" class="eq-h" onclick="labOpen('${k}')"><span class="eq-hv">${base && !matchMedia('(prefers-reduced-motion: reduce)').matches ? `<video muted loop playsinline autoplay preload="metadata" poster="${base}.webp" aria-hidden="true" tabindex="-1"><source src="${base}.mp4" type="video/mp4"><source src="${base}.webm" type="video/webm"></video>` : `<img src="${base ? base + '.webp' : eqImg(k)}" alt="">`}</span>`
        + `<span class="eq-ht"><small>${go ? jW('하던 장비', 'Pick up where you left off') : free ? jW('무료 맛보기', 'Free preview') : ''}</small><strong>${escH(name)}</strong><ol>${[['a', '정비 후 기준 확인', 'Check the baseline after service'], ['b', '불량 원인 찾기', 'Find the cause of a defect'], ['c', '제약 안에서 조건 만들기', 'Build a recipe within limits']].map(([x, ko, en], i) => `<li${d[x] ? ' class="on"' : ''}><i>${d[x] ? escH(d[x].g) : i + 1}</i>${jW(ko, en)}</li>`).join('')}</ol><span class="eq-hb">${go ? jW('이어서 하기', 'Continue') : all ? jW('다시 운전하기', 'Run it again') : jW('운전실 들어가기', 'Enter the control room')}</span></span></button>`;
      const v = box.querySelector('video'); if (v) { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    }
    function eqHeroStop() { const v = document.querySelector('#eqHero video'); if (v) { v.pause(); document.getElementById('eqHero').innerHTML = ''; } }
    function eqFilter(f) {
      document.querySelectorAll('#view-equip [data-eq-f]').forEach((b) => b.classList.toggle('on', b.dataset.eqF === f));
      document.querySelectorAll('#view-equip [data-eq-s]').forEach((x) => { x.hidden = !!f && x.dataset.eqS !== f; });
    }
    function labStop() { Object.keys(LABS).forEach((k) => { if (window[LABS[k].g]) window[LABS[k].g].stop(); }); }
    function labGuide() { const gb = document.getElementById('labGuideBtn'); if (gb && gb.dataset.id) openTheory(gb.dataset.id); }
    // ===== 📖 반도체 용어 단어장 =====
    // 용어 내용은 data/glossary.json 에서 이 화면을 처음 열 때 한 번만 받는다.
    let glData = null, glLoad = null, glFailed = false;
    let glStat = 'all', glSort = 'cat', glHide = '', glOrder = null, glLast = '', glSheetIds = null; const glShown = new Set();
    // =====================================================
    // 📚 학습 코스: 처음부터 순서대로, 하루 조금씩.
    //  - 순서는 data/course.json(단원별 이론 id 순서)이 정한다. 이론·문제가 늘어도 코드는 그대로:
    //    · 단원 표에 없는 새 이론은 같은 폴더(category·subject)의 단원 맨 뒤에, 어느 단원에도 안 맞으면 '새로 추가된 이론'에 붙는다.
    //    · '채워질 예정' 이론은 숨겨졌다가 내용이 채워지면 정해 둔 자리에 나타난다.
    //  - 진행은 이론을 열었는지(read)와 코스 문제를 마쳤는지(quiz)만 저장한다. 날짜(Day N)는 읽은 날짜로 센다.
    // =====================================================
    const PATH_KEY = 'semiCbtPath';
    let pathState = { pace: 2, read: {}, quiz: {}, plan: null }, pathQuizCtx = null, pathOpen = null;
    try { const sv = JSON.parse(localStorage.getItem(PATH_KEY)); if (sv && typeof sv === 'object') pathState = Object.assign(pathState, sv); } catch (e) {}
    if (!pathState.read || typeof pathState.read !== 'object') pathState.read = {};
    if (!pathState.quiz || typeof pathState.quiz !== 'object') pathState.quiz = {};
    let courseData = null, courseLoad = null, courseFailed = false;
    function pathSave() { try { localStorage.setItem(PATH_KEY, JSON.stringify(pathState)); } catch (e) {} }
    function loadCourse() {
      if (courseLoad) return courseLoad;
      courseFailed = false;
      courseLoad = fetch(`${ROOT}data/course.json`, { cache: 'no-cache' })
        .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(j => { courseData = (j && Array.isArray(j.units)) ? j : null; if (!courseData) throw new Error('bad'); return courseData; })
        .catch(() => { courseFailed = true; courseLoad = null; return null; });
      return courseLoad;
    }
    function pathMarkRead(id) { if (id && !pathState.read[id]) { pathState.read[id] = dateStr(); pathSave(); } }
    function pathMarkQuiz(ids) { const d = dateStr(); let ch = false; (ids || []).forEach(id => { if (!pathState.quiz[id]) { pathState.quiz[id] = d; ch = true; } }); if (ch) pathSave(); }
    // 코스 전이 쓰기 전부터 공부한 사람은, 날짜별 기록(제목)으로 이미 읽은 이론을 한 번만 채워 준다.
    function pathSeed() {
      if (pathState.seeded || !allTheories.length) return;
      pathState.seeded = 1;
      try {
        const byTitle = {}; allTheories.forEach(t => { (byTitle[t.title] = byTitle[t.title] || []).push(t.id); });
        Object.entries(typeof dayLog === 'object' && dayLog ? dayLog : {}).forEach(([d, e]) => (e.th || []).forEach(ti => { const ids = byTitle[ti]; if (ids && ids.length === 1 && !pathState.read[ids[0]]) pathState.read[ids[0]] = d; }));
      } catch (e) {}
      pathSave();
    }
    function pathBuild() {
      if (!courseData || !allTheories.length) return null;
      const byId = new Map(allTheories.map(t => [t.id, t])), used = new Set(), units = [];
      courseData.units.forEach(u => { const items = []; (u.order || []).forEach(id => { const t = byId.get(id); if (t && !used.has(id)) { used.add(id); items.push(t); } }); units.push({ u, items }); });
      allTheories.forEach(t => { if (used.has(t.id)) return; const hit = units.find(x => (x.u.match || []).some(m => m.c === t.category && m.s === t.subject)); if (hit) { hit.items.push(t); used.add(t.id); } });
      const out = units.filter(x => x.items.length).map(x => ({ cat: (x.u.match && x.u.match[0] && x.u.match[0].c) || '', id: x.u.id, icon: x.u.icon || '📘', title: x.u.title, desc: x.u.desc || '', items: x.items }));
      const rest = allTheories.filter(t => !used.has(t.id) && t.category !== ADV_CAT);   // 심화 이론은 이용권이 필요한 글이 있어 필수 코스에 넣지 않는다
      if (rest.length) out.push({ id: 'new', icon: '🆕', title: '새로 추가된 이론', desc: '코스에 아직 자리를 정하지 않은 이론이에요. 먼저 읽어 보세요.', items: rest });
      return out;
    }
    // 현재 코스 상태: 단원, 전체 진행, 오늘 분량(하루 동안 고정), Day 번호
    function pathCur() {
      let units = pathBuild(); if (!units) return null;
      pathSeed();
      const cs = COURSES.find(c => c.id === pathState.course); if (cs && cs.units) { const f = units.filter(x => cs.units.includes(x.id)); if (f.length) units = f; }
      const flat = units.flatMap(u => u.items.map(t => ({ t, u }))), rd = pathState.read, today = dateStr();
      const K = Math.min(3, Math.max(1, +pathState.pace || 2)), ids = new Set(flat.map(x => x.t.id));
      let pl = pathState.plan;
      if (!pl || pl.date !== today || !Array.isArray(pl.ids)) { pl = pathState.plan = { date: today, ids: flat.filter(x => !rd[x.t.id]).slice(0, K).map(x => x.t.id) }; pathSave(); }
      pl.ids = pl.ids.filter(id => ids.has(id));
      const doneN = flat.filter(x => rd[x.t.id]).length, days = new Set(Object.values(rd));
      const dayNo = days.size + (days.has(today) ? 0 : 1);
      return { units, flat, plan: pl, K, doneN, total: flat.length, dayNo };
    }
    function pathAddMore() { const c = pathCur(); if (!c) return; const have = new Set(c.plan.ids); c.plan.ids = c.plan.ids.concat(c.flat.filter(x => !pathState.read[x.t.id] && !have.has(x.t.id)).slice(0, c.K).map(x => x.t.id)); pathSave(); ptRender(); }
    function pathSetPace(n) {
      const c = pathCur(); if (!c) return; pathState.pace = n;
      const kept = c.plan.ids.filter(id => pathState.read[id]), have = new Set(kept);
      const need = Math.max(0, n - kept.length);
      pathState.plan = { date: dateStr(), ids: kept.concat(c.flat.filter(x => !pathState.read[x.t.id] && !have.has(x.t.id)).slice(0, need).map(x => x.t.id)) };
      pathSave(); ptRender(); renderRoutine();
    }
    // 오늘 분량 이론에 연결된 문제. 모자라면 같은 폴더의 다른 이론 문제로 채운다.
    function pathQuestions(ids) {
      const set = new Set(ids), tm = new Map(allTheories.map(t => [t.id, t]));
      let qs = allQuizData.filter(q => q.theory_id && !q.extra && set.has(q.theory_id));
      if (qs.length < 4) {
        const folders = new Set(ids.map(id => { const t = tm.get(id); return t ? t.category + '||' + t.subject : ''; }));
        const near = new Set(allTheories.filter(t => folders.has(t.category + '||' + t.subject) && !set.has(t.id)).map(t => t.id));
        qs = qs.concat(allQuizData.filter(q => q.theory_id && !q.extra && near.has(q.theory_id)).sort(() => Math.random() - 0.5).slice(0, 4 - qs.length));
      }
      return qs.sort(() => Math.random() - 0.5).slice(0, 10);
    }
    function pathStartQuiz() {
      const c = pathCur(); if (!c) return;
      const qs = pathQuestions(c.plan.ids); if (!qs.length) return alert('오늘 분량에 연결된 문제가 아직 없어요.');
      filteredSession = qs; currentKeyword = null; currentIndex = 0; correctCount = 0; sessionLog = []; currentMode = 'quiz';
      pathQuizCtx = { ref: filteredSession, ids: c.plan.ids.slice() };
      navTo('view-quiz'); renderQuiz();
    }
    // =====================================================
    // 🧭 사이트 가이드: 첫 방문 화면을 겸하는 소개 화면. 장(chapter) 순서는 GD_CH, 문구는 jW(한국어, 영어)
    //  - 화면 그림은 실제 화면의 것을 함께 쓴다: 웨이퍼 waferSVG · 단지 지도 ciCampus · 직무 체험 JX_SEC/JX_ART · 미니게임 .mg-card · 장비 영상 guide/
    //  - 무료 범위가 바뀌면 이용 범위 표도 같이 고친다. 개수는 자료에서 센다(gdCounts)
    //  - 화면에 보이는 장만 움직이고(gdLive), 움직임 줄이기 설정이면 완성된 모습으로 보여 준다
    // =====================================================
    const GD_CH = [['소개', 'Intro'], ['배우기', 'Learn'], ['새기기', 'Engrave'], ['직접 해 보기', 'Try it'], ['직무 지도', 'Career map'], ['이용 범위', 'Free and pass'], ['시작', 'Start']];
    // 01 배우기: 개념 하나(문턱 전압)를 다섯 화면에서 만난다. 문구는 실제 단어장·수식 카드·문제(Q-68c007ba)·면접(INT-e398a291)에서 가져왔다
    const GD_LOOP = [
      ['theory', '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>', ['이론', 'Theory'], ['그림으로 이해', 'Understand with figures'], ['단면 그림과 그래프로 원리를 먼저 잡고, 정의 → 직관 → 구성 순서로 깊어지는 글.', 'Cross-sections and graphs first, then each article deepens from definition to intuition to structure.'], 'th:TH-d16eb481', ['이 이론 읽기', 'Read this article']],
      ['glossary', '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h5"/>', ['단어장', 'Glossary'], ['가려 놓고 떠올리기', 'Recall it from memory'], ['뜻을 가리고 떠올린 뒤 뒤집어 확인. 헷갈린 단어는 복습 날짜에 맞춰 다시 등장.', 'Recall the meaning, then flip the card. Terms you mix up come back on their review day.'], 'glossary', ['단어장 열기', 'Open the glossary']],
      ['formula', '<path d="M17 8V5.5H7l5.5 6.5L7 18.5h10V16"/>', ['수식 암기', 'Formulas'], ['뜻으로 외우기', 'Memorize by meaning'], ['빈칸 채우기, 방향 감각, 상황으로 찾기, 말하기. 항마다 하는 일을 알고 외우는 네 가지 연습.', 'Fill in blanks, sense direction, match situations, explain aloud: four drills on what each term does.'], 'fm:vth', ['이 수식 열기', 'Open this formula']],
      ['quiz', '<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>', ['문제', 'Quiz'], ['바로 채점', 'Checked at once'], ['고르는 즉시 정답과 해설, 보기마다 틀린 이유까지 확인. 틀린 문제는 오답노트로 이동.', 'Get the answer, the reasoning and why each option is wrong. Missed items go to your review notes.'], 'quiz', ['문제 풀기', 'Start a quiz']],
      ['iv', '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1.1-4.2A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>', ['면접', 'Interview'], ['말로 설명', 'Say it aloud'], ['내 말로 답한 뒤 핵심어가 들어갔는지 점검. 꼬리 질문까지 이어지는 연습.', 'Answer in your own words, check the key words, then take the follow-up question.'], 'interview', ['면접 연습하기', 'Practice interview']]
    ];
    // 03 장비: 장비 체험 화면을 그대로 녹화한 짧은 영상 (guide/). 글자가 나오는 장비는 한국어·영어판이 따로 있다
    const GD_LAB = [
      ['photo', 1, ['노광', 'Lithography'], ['노광 장비 (스캐너)', 'Lithography scanner'], ['레티클과 웨이퍼를 반대로 움직이며 회로를 한 샷씩 축소 인쇄', 'Reticle and wafer scan in opposite directions, printing the pattern shot by shot'], ['광원', '렌즈', '노광량', '초점', '정렬'], ['Source', 'Lens', 'Dose', 'Focus', 'Alignment'], ['선폭과 정렬 오차', 'Line width and overlay error']],
      ['etch', 0, ['식각', 'Etch'], ['플라즈마 식각 장비 (RIE)', 'Plasma etcher (RIE)'], ['플라즈마의 이온과 라디칼로 마스크가 가리지 않은 곳만 제거', 'Ions and radicals from the plasma remove only what the mask leaves open'], ['가스', '압력', '소스 파워', '바이어스 파워', '시간'], ['Gas', 'Pressure', 'Source power', 'Bias power', 'Time'], ['식각 깊이와 옆벽 모양', 'Etch depth and sidewall shape']],
      ['ald', 1, ['증착', 'Deposition'], ['원자층 증착 장비 (ALD)', 'Atomic layer deposition (ALD)'], ['전구체와 반응 가스를 번갈아 넣어 원자층 단위로 막을 성장', 'Precursor and reactant alternate to grow the film one atomic layer at a time'], ['온도', '전구체 펄스', '퍼지', '사이클 수'], ['Temperature', 'Precursor pulse', 'Purge', 'Cycles'], ['막 두께와 바닥까지 덮인 정도', 'Thickness and step coverage']],
      ['pvd', 1, ['금속 배선', 'Metal'], ['스퍼터링 장비 (PVD)', 'Sputtering tool (PVD)'], ['아르곤 이온이 타깃을 때려 튀어나온 금속 원자가 웨이퍼에 부착', 'Argon ions strike the target and the ejected metal atoms land on the wafer'], ['타깃 금속', 'Ar 압력', '전력', '바이어스', '시간'], ['Target metal', 'Ar pressure', 'Power', 'Bias', 'Time'], ['막 두께와 구멍 바닥 덮임', 'Thickness and bottom coverage']]
    ];
    const GD_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    let gdCtx = null;
    const gdReduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function guideOpen() { try { localStorage.setItem('semiCbtIntroSeen', '1'); } catch (e) { } navTo('view-guide'); }
    function enterGuide() { guideMount(document.getElementById('guideRoot')); }
    function guideHTML() {
      const L = (ko, en) => escH(jW(ko, en));
      const w = (p) => escH(jW(p[0], p[1]));
      const n = (k, cls) => `<em class="${cls || 'gd-n'}" data-n="${k}"></em>`;
      const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
      const arrow = GD_ARROW;
      const hd = (no, title, sub) => `<div class="gd-hd gd-rv">${no ? `<p class="gd-k">${no}</p>` : ''}<h2>${title}</h2>${sub ? `<p class="gd-p">${sub}</p>` : ''}</div>`;
      const sec = (i, head, body, cls) => `<section class="gd-ch${cls || ''}" id="gd-c${i}">${head}${body}</section>`;
      const go = (a, t) => `<button type="button" class="gd-go" onclick="gdDo('${a}')"><span>${t}</span>${arrow}</button>`;
      const lb = (t) => `<p class="gd-lb gd-rv">${t}</p>`;

      // 0. 소개
      const stat = (k, ko, en) => `<li><b data-stat="${k}">0</b><span>${L(ko, en)}</span></li>`;
      const hero = `<section class="gd-ch gd-hero" id="gd-c0"><i class="gd-orb a" aria-hidden="true"></i><i class="gd-orb b" aria-hidden="true"></i>
<div class="gd-hin"><p class="gd-eb">${L('처음이어도 괜찮아요', 'New to chips? Start here')}</p>
<h1 class="gd-h1"><span style="--i:0"><i>${L('우리만의 작은', 'Our own little')}</i></span><span style="--i:1"><i class="gd-grad">${L('반도체 학습공간', 'chip study space')}</i></span></h1>
<p class="gd-lead">${L('개념은 그림으로 이해하고, 장비는 직접 조작하고, 직무는 미리 겪어 보는 곳', 'See the concepts, operate the tools and try the jobs before you apply')}</p></div>
<ul class="gd-stats">${stat('theory', '이론 글', 'Articles')}${stat('items', '문제·면접', 'Questions')}${stat('lab', '장비 체험', 'Equipment labs')}${stat('jx', '직무 체험', 'Job practices')}</ul><p class="gd-cue" aria-hidden="true"><span>${L('아래로 스크롤', 'Scroll down')}</span><i></i></p></section>`;

      // 1. 배우기
      const sub = (a, b) => `<i>${a}</i><sub>${b}</sub>`;
      const stage = [
        `<div class="gd-vt"><svg viewBox="0 0 560 250" class="gd-vsv" role="img" aria-label="${L('게이트 전압에 따라 채널이 생기는 모습과 전류 그래프', 'Channel forming with gate voltage, and the current curve')}">
<g><rect class="v-sub" x="16" y="128" width="310" height="96" rx="8"/><path class="v-n" d="M34 128h78v22q0 18-18 18H52q-18 0-18-18zM230 128h78v22q0 18-18 18h-42q-18 0-18-18z"/><rect class="v-ox" x="104" y="118" width="134" height="10"/><rect class="v-gate" x="104" y="80" width="134" height="38" rx="5"/><rect class="v-ch" x="112" y="129" width="118" height="9" rx="4"/><g class="v-es">${[0, 1, 2, 3, 4, 5].map((i) => `<circle class="v-e" cx="100" cy="133.500" r="3.200" style="--d:${(i * .3).toFixed(1)}s"/>`).join('')}</g>
<path class="v-w" d="M171 80V48M66 128V104M276 128V104"/><text x="171" y="38" class="v-t">V<tspan dy="3" font-size="10">G</tspan></text><text x="66" y="96" class="v-t">${L('소스', 'Source')}</text><text x="276" y="96" class="v-t">${L('드레인', 'Drain')}</text><text x="171" y="104" class="v-ti">${L('게이트', 'Gate')}</text><text x="171" y="204" class="v-t mu">${L('p형 실리콘', 'p-type silicon')}</text></g>
<g><path class="v-ax" d="M376 40V206H544"/><path class="v-cv" id="gdVcv"/><path class="v-th" d="M446 206V52"/><text x="446" y="224" class="v-t ac">V<tspan dy="3" font-size="10">th</tspan></text><text x="538" y="224" class="v-t mu">V<tspan dy="3" font-size="10">G</tspan></text><text x="394" y="50" class="v-t mu">I<tspan dy="3" font-size="10">D</tspan></text><circle class="v-pt" id="gdVpt" r="6"/></g></svg>
<label class="gd-vr"><span>${L('게이트 전압', 'Gate voltage')}</span><input type="range" min="0" max="120" value="20" id="gdVg" oninput="gdVth(this.value/100,1)" aria-label="${L('게이트 전압', 'Gate voltage')}"><b id="gdVv">0.20 V</b></label><p class="gd-vs" id="gdVs"></p></div>`,
        `<div class="gd-fc"><div class="gd-fcard"><div class="fr"><small>${L('소자·메모리', 'Devices & memory')}</small><b>${L('문턱 전압', 'Threshold voltage')}</b><span>threshold voltage, Vth</span></div><div class="bk"><small>${L('뜻', 'Meaning')}</small><p>${L('트랜지스터가 켜지기 시작하는 최소한의 게이트 전압이다.', 'The minimum gate voltage at which a transistor starts to turn on.')}</p><small>${L('이어지는 용어', 'Related terms')}</small><span class="tg"><em>${L('게이트', 'Gate')}</em><em>${L('서브스레숄드 스윙', 'Subthreshold swing')}</em><em>${L('누설 전류', 'Leakage current')}</em></span></div></div></div>`,
        `<div class="gd-fx"><p class="eq"><span>${sub('V', 'th')}</span> <s>=</s> <span class="bl"><u></u><b>${sub('V', 'FB')}</b></span> <s>+</s> <span>2<i>φ</i><sub>F</sub></span> <s>+</s> <span class="fr"><span>${sub('Q', 'dep')}</span><span>${sub('C', 'ox')}</span></span></p><div class="ch"><span>${sub('V', 'DD')}</span><span class="ok">${sub('V', 'FB')}</span><span>${sub('V', 'GS')}</span></div><p class="why">${L('플랫밴드 전압. 이미 휜 밴드를 먼저 펴는 데 드는 몫.', 'Flat-band voltage: the share spent flattening bands that are already bent.')}</p></div>`,
        `<div class="gd-qz"><p class="q">${L('문턱 전압이 높아지는 원인으로 가장 타당한 것은?', 'What is the most reasonable cause of a higher threshold voltage?')}</p><ol>${[['전류가 흐르는 기간이 길어지는 경우', 'Current flows for a longer period'], ['게이트 산화막의 두께가 감소하는 경우', 'The gate oxide gets thinner'], ['채널 도핑 농도가 증가하는 경우', 'The channel doping concentration increases'], ['온도가 상승하는 경우', 'The temperature rises']].map((o, i) => `<li${i === 2 ? ' class="ok"' : ''}><em>${i + 1}</em><span>${w(o)}</span></li>`).join('')}</ol><p class="ex"><b>${L('정답', 'Correct')}</b>${L('채널 도핑↑ → 표면을 반전시키는 데 더 높은 게이트 전압 필요', 'More channel doping → a higher gate voltage is needed to invert the surface')}</p></div>`,
        `<div class="gd-iv"><p class="q">${L('문턱 전압에 대해 설명해 주시겠어요?', 'Could you explain threshold voltage?')}</p><p class="a">${L('게이트 아래 표면에 캐리어가 충분히 모여 <mark>채널이 열리는</mark> 게이트 전압입니다. <mark>채널 도핑</mark>이 높거나 <mark>산화막이 두꺼우면</mark> 올라갑니다.', 'It is the gate voltage at which enough carriers gather to <mark>open a channel</mark>. Higher <mark>channel doping</mark> or a <mark>thicker oxide</mark> raises it.').replace(/&lt;(\/?)mark&gt;/g, '<$1mark>')}</p><ul>${[['채널 형성', 'Channel formation', 1], ['채널 도핑', 'Channel doping', 1], ['산화막 두께', 'Oxide thickness', 1], ['일함수 차이', 'Work function difference', 0]].map((k, i) => `<li class="${k[2] ? 'ok' : 'no'}" style="--i:${i}">${L(k[0], k[1])}</li>`).join('')}</ul><p class="fu"><b>${L('꼬리 질문', 'Follow-up')}</b>${L('낮은 것이 좋은가요, 높은 것이 좋은가요?', 'Is a low one better, or a high one?')}</p></div>`
      ];
      const loop = `<div class="gd-lp gd-rv"><div class="gd-lt" role="tablist">${GD_LOOP.map((s, i) => `<button type="button" role="tab" id="gd-lt${i}" aria-controls="gd-ls${i}" aria-selected="${!i}" onclick="gdLoopPick(${i})"><i>${I(s[1])}</i><span><b>${w(s[2])}</b><small>${w(s[3])}</small></span>${n(s[0])}<u></u></button>`).join('')}</div>
<div class="gd-lsw">${GD_LOOP.map((s, i) => `<div class="gd-ls${i ? '' : ' on'}" role="tabpanel" id="gd-ls${i}" aria-labelledby="gd-lt${i}"><div class="gd-lsv">${stage[i]}</div><div class="gd-lsf"><p>${w(s[4])}</p>${go(s[5], w(s[6]))}</div></div>`).join('')}</div></div>
<div class="gd-bar2 gd-rv"><div><b>${L('어디서부터 읽을지 막막하다면', 'Not sure where to begin?')}</b><span>${L('학습 코스가 기본 이론을 하루 1~3편씩 순서대로 안내', 'The study course lines up basic articles, one to three a day')}</span></div>${go('course', L('학습 코스 보기', 'View study course'))}</div>`;

      // 2. 새기기
      const week = ['월', '화', '수', '목', '금', '토', '일'], wkE = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      const grow = `<div class="gd-split"><div class="gd-wf gd-rv"><div class="gd-wsv" aria-hidden="true"></div><p class="gd-wd" aria-hidden="true"><b id="gdWd">0</b><span>/ 30</span><em id="gdWn"></em></p><div class="gd-wst" role="group" aria-label="${L('웨이퍼 단계', 'Wafer stages')}">${[[9, 1, '기초 웨이퍼', 'Seed wafer'], [19, 10, '푸른 웨이퍼', 'Blue wafer'], [30, 20, '프리즘 웨이퍼', 'Prism wafer']].map((s, i) => `<button type="button" class="s${i + 1}" onclick="gdGrowTo(${s[0]})"><i></i><b>${L(s[2], s[3])}</b><small>${L(`${s[1]}일부터`, `From day ${s[1]}`)}</small></button>`).join('')}</div></div>
<div class="gd-wr"><ol class="gd-tks"><li class="gd-rv"><b>1</b><span><strong>${L('공부하면 점수', 'Study to earn points')}</strong><span>${L('문제 1개 1점 · 면접 1개 1점 · 기본 이론 1편 2점', 'Quiz item 1 pt · interview item 1 pt · basic article 2 pts')}</span></span></li><li class="gd-rv"><b>2</b><span><strong>${L(`하루 ${DAILY_GOAL}점이면 회로 한 칸`, `${DAILY_GOAL} points a day engraves one die`)}</strong><span>${L('목표를 채우고 출석하면 오늘의 회로가 새겨지고, 그날 가장 많이 공부한 과목의 색으로 남음', 'Meet the goal and check in. The circuit takes the color of the subject you studied most')}</span></span></li><li class="gd-rv"><b>3</b><span><strong>${L('30일이면 웨이퍼 한 장', '30 days completes a wafer')}</strong><span>${L('열흘마다 단계가 오르고, 다 채우면 새 웨이퍼 시작', 'It levels up every ten days, then a new wafer begins')}</span></span></li></ol>
<div class="gd-wkb gd-rv"><p><b>${L('학습 기록', 'Study log')}</b><span>${L('칸이나 달력의 날짜를 누르면 그날 읽은 글과 푼 문제가 그대로', 'Tap a die or a date to see what you read and solved that day')}</span></p><div class="gd-wk" aria-hidden="true">${week.map((d, i) => `<span style="--i:${i}" class="${i < 4 ? 'on' : i === 4 ? 'now' : ''}"><i></i>${jW(d, wkE[i])}</span>`).join('')}</div>${go('log', L('학습 기록 보기', 'Open the study log'))}</div>
<p class="gd-note gd-rv">${L('로그인 전에는 이 기기에만 저장. 구글 로그인을 하면 출석·웨이퍼·오답노트가 계정에 저장되어 휴대폰과 PC에서 이어짐', 'Signed out, records stay on this device. With Google sign-in, your wafer and notes follow you across phone and PC')}</p></div></div>`;

      // 3. 직접 해 보기
      const vn = (k, lang) => `guide/${k}${lang ? '-' + (window.LANG === 'en' ? 'en' : 'ko') : ''}`;
      const order = ['wet', 'furn', 'photo', 'met', 'etch', 'ion', 'lpcvd', 'pecvd', 'ald', 'cmp', 'pvd', 'ecp', 'probe', 'insp', 'tcb'].filter((k) => LABS[k]);
      const short = (k) => T(LABS[k].title).replace(/ ?장비 체험$| [Ll]ab$| [Ee]quipment [Ll]ab$/, '').replace(/\(.*?\)/, '').trim();
      const lab = `<div class="gd-eq gd-rv"><div class="gd-eqt" role="tablist">${GD_LAB.map((e, i) => `<button type="button" role="tab" aria-selected="${!i}" onclick="gdLabPick(${i})">${w(e[2])}<u></u></button>`).join('')}</div>
<div class="gd-eqm"><div class="gd-eqv">${GD_LAB.map((e, i) => `<video class="${i ? '' : 'on'}" muted loop playsinline preload="none" width="1024" height="640" poster="${ROOT}${vn(e[0], e[1])}.webp" data-v="${ROOT}${vn(e[0], e[1])}" aria-hidden="true" tabindex="-1"></video>`).join('')}<span class="gd-rec"><i></i>${L('실제 체험 화면', 'Actual lab screen')}</span></div>
<div class="gd-eqi">${GD_LAB.map((e, i) => `<div class="gd-ip${i ? '' : ' on'}"><h3>${w(e[3])}</h3><p>${w(e[4])}</p><dl><div><dt>${L('직접 정하는 값', 'You set')}</dt><dd>${jW(e[5], e[6]).map((x) => `<em>${escH(x)}</em>`).join('')}</dd></div><div><dt>${L('확인하는 결과', 'You check')}</dt><dd>${w(e[7])}</dd></div></dl><button type="button" class="gd-go" onclick="gdDo('lab:${e[0]}')"><span>${FREE_PREVIEW.has('lab-' + e[0]) ? L('무료로 조작해 보기', 'Try it free') : L('이 장비 열기', 'Open this tool')}</span>${arrow}</button></div>`).join('')}</div></div>
<div class="gd-eql"><p>${L('반도체가 만들어지는 순서대로', 'In the order chips are made')} ${n('lab', 'gd-v')}</p><div>${order.map((k) => `<button type="button" onclick="gdDo('lab:${k}')">${escH(short(k))}${FREE_PREVIEW.has('lab-' + k) ? `<i>${L('무료', 'Free')}</i>` : ''}</button>`).join('')}</div></div></div>`;
      const fam = Object.keys(JX_SEC).map((v) => { const S = JX_SEC[v], ids = Object.keys(EXP_JX).filter((k) => EXP_JX[k].view === v), N = ids.reduce((a, k) => a + EXP_JX[k].n, 0), f = ids.find((k) => !JX_PAID[k]);
        return `<article class="gd-jf k-${v} gd-rv"><button type="button" class="tp" onclick="gdDo('jv:${v}')" aria-label="${w(S.t)}">${jxArt(f || ids[0])}</button><div class="bd"><h3>${w(S.t)}</h3><small>${L(`체험 ${ids.length}종 · 과제 ${N}개`, `${ids.length} practices · ${N} tasks`)}</small><p>${w(S.d)}</p><ul>${ids.map((k) => `<li><button type="button" onclick="gdDo('jx:${k}')"><span>${escH(T(EXP_JX[k].t))}</span>${JX_PAID[k] ? '' : `<i>${L('무료', 'Free')}</i>`}</button></li>`).join('')}</ul><p class="jb"><b>${L('이어지는 직무', 'Roles')}</b>${w(S.j)}</p></div></article>`; }).join('');
      const rw = jxWafer(), jx = `${lb(L('의뢰를 받아 작업하고 보고까지 하는 직무 체험', 'Job practices: take a request, do the work, report it'))}<div class="gd-jfs">${fam}</div>
<button type="button" class="gd-rep gd-rv" onclick="gdDo('jx:rep')"><span class="wv" aria-hidden="true">${rw.svg}</span><span><b>${L('직무 역량 리포트', 'Job skills report')}</b><span>${L(`과제 ${rw.n}개를 마칠 때마다 칩이 하나씩 켜지고, 쌓인 기록으로 강점과 보완할 점, 면접에서 꺼낼 이야기를 정리`, `Each of ${rw.n} tasks lights a chip. Your record turns into strengths, gaps and stories for the interview`)}</span></span>${arrow}</button>`;

      const bhBar = `<div class="gd-bar2 gd-rv" data-ko><div><b>분해 도감</b><span>장비와 소자 ${PARTS_PAID.length + 1}종을 3D로 분해해 부품마다 원리와 고장, 면접 질문 정리</span></div>${go('parts', '분해 도감 보기')}</div>`;

      // 4. 직무 지도 (직무 지도 화면과 같은 입체 단지)
      const cm = `${lb(L('회사 유형과 건물로 보기', 'By company type and building'))}<div class="gd-cm c-box gd-rv"><div class="c-map"><div class="gd-tys" role="group" aria-label="${L('회사 유형', 'Company type')}">${CAREER_TYPES.map((t) => `<button type="button" data-t="${t.id}" aria-pressed="${t.id === 'all'}" onclick="gdCmType('${t.id}')">${escH(t.label)}</button>`).join('')}</div><p class="gd-tyi"></p><div class="gd-stage" role="group" aria-label="${L('반도체 단지 지도', 'Chip campus map')}">${ciCampus()}</div></div><div class="gd-cmp" aria-live="off"></div></div>`;
      const mj = `${lb(L('내 전공으로 보기', 'By your major'))}<div class="gd-mj gd-rv"><div class="gd-mjl" role="group" aria-label="${L('전공', 'Major')}"></div><div class="gd-mjr"></div></div>`;

      // 쉬어 가기: 미니게임 화면의 카드를 그대로 가져온다
      const games = [...document.querySelectorAll('#view-game .mg-card')].map((a) => { const im = a.querySelector('img'); return `<a class="gd-gm" href="${escH(a.getAttribute('href'))}" onclick="mgLeave()"><img src="${ROOT}${escH(im.getAttribute('src'))}" width="640" height="360" loading="lazy" alt=""><b>${escH(a.querySelector('b').textContent)}</b><span>${escH(a.querySelector('small').textContent)}</span></a>`; }).join('');

      // 5. 이용 범위
      const row = (name, a, b) => `<tr><th scope="row">${name}</th><td>${a}</td><td>${b}</td></tr>`, all = L('전체', 'All');
      const price = `<div class="gd-pz"><div class="gd-rv"><table class="gd-tb"><thead><tr><th scope="col">${L('구분', 'Content')}</th><th scope="col">${L('무료', 'Free')}</th><th scope="col">${L('이용권', 'Pass')}</th></tr></thead><tbody>`
        + row(L('이론', 'Theory'), n('theoryFree', 'gd-v'), n('theory', 'gd-v')) + row(L('문제 · 단어장 · 직무 지도', 'Quiz · glossary · career map'), all, all) + row(L('면접', 'Interview'), n('ivFree', 'gd-v'), n('iv', 'gd-v'))
        + row(L('수식 암기', 'Formulas'), n('formulaFree', 'gd-v'), n('formula', 'gd-v')) + row(L('직무 체험', 'Job practice'), n('jxFree', 'gd-v'), n('jx', 'gd-v')) + row(L('장비 체험', 'Equipment lab'), n('labFree', 'gd-v'), n('lab', 'gd-v'))
        + row(L('분해 도감', 'Teardown atlas (Korean)'), L('1종', '1 object'), L(`${PARTS_PAID.length + 1}종`, `${PARTS_PAID.length + 1} objects`)) + row(L('로드맵 해설', 'Roadmap notes'), L('일부', 'Some'), all) + row(L('로그인', 'Sign-in'), L('불필요', 'Not needed'), L('구글 로그인', 'Google'))
        + `</tbody></table></div><aside class="gd-ps gd-rv"><h3>${L('이용권 하나로 전부', 'One pass opens everything')}</h3><p>${L('기간 안에는 횟수 제한 없이 모두 이용', 'Unlimited use during the period')}</p><ul>${(IN_PLAY_APP ? [] : PAY.passes).map((p) => `<li><span>${L(`${p.days}일`, `${p.days} days`)}</span><b>${won(p.amount)}</b></li>`).join('')}</ul><button type="button" class="gd-btn" onclick="gdDo('pass')">${L('이용권 보기', 'View passes')}</button><small>${IN_PLAY_APP ? '' : L('자동 결제 없음', 'No auto-renewal')}</small></aside></div>
<p class="gd-note gd-rv">${L('무료로 먼저 볼 수 있는 것: 플라즈마 식각 장비 글과 체험, 분해 도감의 식각 챔버, 알람 대응 콘솔, 파형 디버거, 수식 일부, 전공별 먼저 볼 개념', 'Free to try first: the plasma etch guide and lab, the etch chamber teardown, the alarm console, the waveform debugger, some formulas and each major’s first concepts')}</p>`;

      const end = `<section class="gd-ch gd-end" id="gd-c6"><div class="gd-rv"><p class="gd-k">${L('준비 완료', 'All set')}</p><h2>${L('이제 새겨 볼까요?', 'Ready to engrave?')}</h2><p class="gd-p">${L('이론 한 편과 문제 세 개면 오늘의 회로 한 칸', 'One article and three quiz items make today’s circuit')}</p><div class="gd-cta"><button type="button" class="gd-btn" onclick="gdDo('home')">${L('오늘의 학습 시작하기', 'Start today’s study')}</button><button type="button" class="gd-btn ghost" onclick="gdDo('course')">${L('학습 코스 보기', 'View study course')}</button><button type="button" class="gd-btn ghost" onclick="gdDo('experience')">${L('직무 체험하기', 'Try a job')}</button></div><p class="gd-note">${L('메뉴 ‘더보기’의 사이트 가이드에서 언제든 다시 보기', 'Find this guide any time under More in the menu')}</p></div></section>`;

      return `<div class="gd-root">${hero}
${sec(1, hd('01', L('배우고, 바로 확인', 'Learn it, then check it'), L('이론에서 만난 개념을 단어장·수식·문제·면접에서 다시 만나는 구조. ‘문턱 전압’ 하나가 이어지는 과정', 'A concept from one article comes back in the glossary, formulas, quiz and interview. Here is threshold voltage, all the way through')), loop)}
${sec(2, hd('02', L('매일 학습한 내용을<br>웨이퍼에 새겨보세요', 'Engrave each day<br>on your wafer').replace(/&lt;br&gt;/g, '<br>'), L('하루 공부가 회로 한 칸으로 남는 학습 기록', 'Every study day stays as one circuit')), grow)}
${sec(3, hd('03', L('읽는 데서 끝나지 않고, 직접', 'Go beyond reading'), L('장비의 조건을 정하고 결과를 확인하고, 현업에서 마주치는 상황을 스스로 판단', 'Set the tool, check the result and make the calls an engineer makes')), lb(L('조건을 정하고 장비를 돌리는 공정 장비 체험', 'Equipment labs: set the recipe and run the tool')) + lab + bhBar + jx)}
${sec(4, hd('04', L('내 전공에서 시작하는 직무 지도', 'A career map that starts with your major'), L('이름만으로는 알기 어려운 반도체 직무를 일하는 건물과 회사 유형, 전공으로 정리', 'Chip jobs are hard to tell apart by name, so they are sorted by building, company type and major')), cm + mj)}
<section class="gd-ch gd-rest" id="gd-g">${hd('', L('공부 사이, 잠깐 쉬어 가기', 'A short break between study'), L('반도체를 소재로 직접 만든 미니게임', 'Original mini games about chips'))}<div class="gd-gms gd-rv">${games}</div></section>
${sec(5, hd('05', L('무료로 충분히, 더 깊게는 이용권', 'Plenty for free, deeper with a pass'), ''), price)}
${end}</div>`;
    }
    // 화면에 보일 개수. 모르는 값(자료가 아직 안 옴)은 빼 둔다
    function gdCounts(d) {
      const o = {}, put = (k, v, ko, en) => { if (v) o[k] = jW(`${v}${ko}`, `${v} ${v === 1 ? en.replace(/s$/, '') : en}`); };
      const isPro = (q) => q.category === '직무 실무' || q.category === '인성·경험';
      put('theory', allTheories.length, '편', 'articles');
      put('theoryFree', allTheories.filter((t) => !t.premium || FREE_PREVIEW.has(t.id)).length, '편', 'articles');
      put('quiz', allQuizData.length, '문항', 'items');
      put('iv', allInterviewData.length, '문항', 'items');
      put('ivFree', allInterviewData.filter((q) => !isPro(q)).length, '문항', 'items');
      put('jx', Object.keys(EXP_JX).length, '종', 'practices');
      put('jxFree', Object.keys(EXP_JX).length - Object.keys(JX_PAID).length, '종', 'practices');
      put('lab', Object.keys(LABS).length, '대', 'tools');
      put('labFree', [...FREE_PREVIEW].filter((id) => id.indexOf('lab-') === 0).length, '대', 'tools');
      put('majors', cmData ? cmData.majors.length : 0, '전공', 'majors');
      put('glossary', d.terms, '개', 'terms');
      put('formula', d.formulas, '개', 'formulas');
      put('formulaFree', d.formulasFree, '개', 'formulas');
      return o;
    }
    function gdFill(ctx) {
      const o = gdCounts(ctx.data);
      ctx.root.querySelectorAll('[data-n]').forEach((e) => { const v = o[e.dataset.n]; if (v && e.textContent !== v) e.textContent = v; });
      const num = (k) => parseInt(o[k], 10) || 0;
      const st = { theory: num('theory'), items: num('quiz') && num('iv') ? num('quiz') + num('iv') : 0, lab: num('lab'), jx: num('jx') };
      ctx.root.querySelectorAll('[data-stat]').forEach((e) => { const v = st[e.dataset.stat]; if (v && +e.dataset.to !== v) { e.dataset.to = v; gdNum(e, v); } });
    }
    // 숫자 올라가기 (움직임 줄이기 설정이면 바로 끝값)
    function gdNum(el, to) {
      if (gdReduce()) { el.textContent = to; return; }
      const from = +el.textContent || 0, t0 = performance.now(), f = (t) => {
        if (+el.dataset.to !== to || !el.isConnected) return;
        const q = Math.max(0, Math.min(1, (t - t0 - 500) / 1400)); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - q, 3)));
        if (q < 1) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }
    // 자료(이론·문제·면접)는 온보딩이 뜬 뒤에 도착하므로, 도착하면 개수를 채운다
    function gdLate() { try { if (gdCtx) gdFill(gdCtx); } catch (e) { } }
    // ---- 01 배우기: 다섯 화면을 차례로 넘긴다. 사람이 고르면 자동 넘김을 멈춘다 ----
    function gdLoopSet(c, i) {
      c.li = i; c.lt = 0;
      c.root.querySelectorAll('.gd-lt button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.querySelector('u').style.transform = 'scaleX(0)'; });
      c.root.querySelectorAll('.gd-ls').forEach((s, k) => s.classList.toggle('on', k === i));
      const tb = c.root.querySelector('.gd-lt'), b = tb.children[i]; if (tb.scrollWidth > tb.clientWidth + 4) tb.scrollTo({ left: b.offsetLeft - (tb.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
    }
    function gdLoopPick(i) { const c = gdCtx; if (!c) return; c.lhold = 1; gdLoopSet(c, i); }
    // 게이트 전압에 따른 채널과 전류 (이상적인 제곱 관계에 문턱 아래의 작은 전류를 더해 단순화한 모양)
    const gdId = (v) => Math.pow(.05 * Math.log(1 + Math.exp((v - .5) / .05)), 2) / .49;
    function gdVth(v, byUser) {
      const c = gdCtx; if (!c) return; if (byUser) { c.vhold = 1; c.lhold = 1; }
      const q = (id) => c.root.querySelector(id), on = v >= .5, x = (a) => 376 + a / 1.2 * 168, y = (a) => 206 - gdId(a) * 146;
      if (!c.vcv) { c.vcv = 1; let d = ''; for (let i = 0; i <= 60; i++) { const a = i / 60 * 1.2; d += `${i ? 'L' : 'M'}${x(a).toFixed(1)} ${y(a).toFixed(1)}`; } q('#gdVcv').setAttribute('d', d); }
      const p = q('#gdVpt'); p.setAttribute('cx', x(v).toFixed(1)); p.setAttribute('cy', y(v).toFixed(1));
      const sv = q('.gd-vsv'); sv.style.setProperty('--ch', Math.max(0, Math.min(1, (v - .42) / .35)).toFixed(2)); sv.classList.toggle('on', on);
      const r = q('#gdVg'); if (!byUser) r.value = Math.round(v * 100); r.style.setProperty('--p', (v / 1.2 * 100).toFixed(1) + '%');
      q('#gdVv').textContent = v.toFixed(2) + ' V';
      if (c.von !== on) { c.von = on; const s = q('#gdVs'); s.className = 'gd-vs' + (on ? ' on' : ''); s.textContent = on ? jW('문턱을 넘어 채널 형성. 소스에서 드레인으로 전류가 흐름', 'Above threshold: a channel forms and current flows') : jW('문턱 아래. 채널이 없어 거의 흐르지 않는 상태', 'Below threshold: no channel, almost no current'); }
    }
    function gdLoopTick(c, dt) {
      if (c.li === 0 && !c.vhold) { c.vt = (c.vt || 0) + dt; const k = c.vt / 6500 % 1, e = k < .5 ? k * 2 : 2 - k * 2; gdVth(.12 + (1 - Math.cos(e * Math.PI)) / 2 * 1.04); }
      if (c.lhold) return; c.lt += dt; const D = 7000, u = c.root.querySelectorAll('.gd-lt u')[c.li]; u.style.transform = `scaleX(${Math.min(1, c.lt / D).toFixed(3)})`;
      if (c.lt > D) gdLoopSet(c, (c.li + 1) % GD_LOOP.length);
    }
    // ---- 02 새기기: 홈의 학습 웨이퍼가 하루 한 칸씩 채워진다 ----
    function gdGrow(c, d) {
      if (c.day === d) return; c.day = d;
      const lvl = stageOf(d), box = c.root.querySelector('.gd-wsv');
      box.innerHTML = waferSVG({ m: 0, dm: d, level: lvl }, { u: '_gd', still: 1, lite: 1, days: [] }).replace(/role="img" aria-label="[^"]*"/, '');
      c.root.querySelector('#gdWd').textContent = d; c.root.querySelector('#gdWn').textContent = jW(STAGES[lvl - 1][1], STAGES[lvl - 1][0]);
      c.root.querySelectorAll('.gd-wst button').forEach((b, i) => b.classList.toggle('on', i === lvl - 1));
    }
    function gdGrowTo(d) { const c = gdCtx; if (!c) return; c.ghold = 1; gdGrow(c, d); }
    function gdGrowTick(c, dt) { if (c.ghold) return; c.gt = (c.gt || 0) + dt; const k = Math.floor(c.gt / 190); if (k > 30 + 22) { c.gt = 0; return; } gdGrow(c, Math.min(30, k)); }
    // ---- 03 장비 영상: 보이는 장비 하나만 받아서 튼다 ----
    function gdLabSet(c, i) {
      c.vi = i; c.vtm = 0;
      c.root.querySelectorAll('.gd-eqt button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.querySelector('u').style.transform = 'scaleX(0)'; });
      c.root.querySelectorAll('.gd-ip').forEach((p, k) => p.classList.toggle('on', k === i));
      c.root.querySelectorAll('.gd-eqv video').forEach((v, k) => { v.classList.toggle('on', k === i); if (k !== i) v.pause(); });
      gdLabPlay(c);
    }
    function gdLabPlay(c) {
      if (gdReduce() || !c.live['gd-c3']) return;
      const v = c.root.querySelectorAll('.gd-eqv video')[c.vi]; v.muted = true;
      if (!v.firstChild) { v.innerHTML = `<source src="${v.dataset.v}.mp4" type="video/mp4"><source src="${v.dataset.v}.webm" type="video/webm">`; v.load(); }
      const p = v.play(); if (p && p.catch) p.catch(() => { });
    }
    function gdLabPick(i) { const c = gdCtx; if (!c) return; c.vhold2 = 1; gdLabSet(c, i); }
    function gdLabTick(c, dt) { if (c.vhold2) return; c.vtm += dt; const D = 9000, u = c.root.querySelectorAll('.gd-eqt u')[c.vi]; u.style.transform = `scaleX(${Math.min(1, c.vtm / D).toFixed(3)})`; if (c.vtm > D) gdLabSet(c, (c.vi + 1) % GD_LAB.length); }
    // ---- 04 직무 지도: 유형별 건물을 켜고, 건물마다 하는 일과 직무를 보여 준다 ----
    function gdCmPaint(c) {
      const ty = CAREER_TYPES.find((t) => t.id === c.ct) || CAREER_TYPES[0], b = careerBld(c.cb), st = c.root.querySelector('.gd-stage'), typed = ty.has !== null;
      if (!c.cmEls) c.cmEls = [...st.querySelectorAll('.bd,.ci-lb')];
      c.cmEls.forEach((e) => { const id = e.dataset.b, r = careerRole(id, ty); e.dataset.role = r; e.classList.toggle('lit', id === b.id); if (e.tagName === 'BUTTON') { e.setAttribute('aria-pressed', id === b.id); e.querySelector('em').textContent = r === 'tag' ? ty.tag[id] : ''; } });
      st.classList.toggle('typed', typed); st.classList.toggle('jy', !typed || ['design', 'fab', 'pkg'].every((x) => careerRole(x, ty) === 'core'));
      const tb = c.root.querySelector('.gd-tys'), on = tb.querySelector(`[data-t="${ty.id}"]`); [...tb.children].forEach((e) => e.setAttribute('aria-pressed', e === on));
      if (c.ctS !== ty.id) { c.ctS = ty.id; if (tb.scrollWidth > tb.clientWidth + 4) tb.scrollTo({ left: on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' }); }
      c.root.querySelector('.gd-tyi').textContent = ty.blurb;
      clearTimeout(c.lbT); c.lbT = setTimeout(() => { if (!c.dead) careerLbFit(st); }, 380);
      const jobs = careerJobs(b.id).filter((j) => !typed || careerHas(j, ty.id)), here = ((ty.at && ty.at[b.id]) || []).map((id) => (careersData || []).find((j) => j.id === id)).filter(Boolean), list = jobs.length ? jobs : here.length ? here : careerJobs(b.id);
      c.root.querySelector('.gd-cmp').innerHTML = `<div class="cp-h">${careerMini(b.id)}<div><p>${escH(b.no ? jW(`칩의 여정 ${b.no}단계`, `Chip journey, step ${b.no}`) : jW('지원 조직', 'Support'))}</p><h3>${escH(b.name)}</h3></div></div><p class="cp-one">${escH(b.one)}</p>${list.length ? `<p class="gd-cmj"><b>${jW(`일하는 직무 ${list.length}개`, `${list.length} jobs here`)}</b></p><div class="gd-cmc">${list.slice(0, 7).map((j, i) => `<button type="button" style="--i:${i}" onclick="gdDo('job:${escH(j.id)}')">${escH(j.name)}</button>`).join('')}</div>` : ''}<button type="button" class="gd-go" onclick="gdDo('careers')"><span>${escH(jW('직무 지도 열기', 'Open the career map'))}</span>${GD_ARROW}</button>`;
    }
    const gdCmList = (c) => { const ty = CAREER_TYPES.find((t) => t.id === c.ct); return !ty.has ? ['design', 'fab', 'pkg', 'rnd', 'lab'] : ty.core.concat(ty.has.filter((x) => !ty.core.includes(x))).slice(0, 3); };
    function gdCmType(id) { const c = gdCtx; if (!c) return; c.chold = 1; c.ct = id; c.cb = gdCmList(c)[0]; const st = c.root.querySelector('.gd-stage'); st.classList.remove('pop'); void st.offsetWidth; st.classList.add('pop'); gdCmPaint(c); }
    function gdCmTick(c, dt) {
      if (c.chold) return; c.cmT = (c.cmT || 0) + dt; if (c.cmT < 2800) return; c.cmT = 0;
      const l = gdCmList(c), i = l.indexOf(c.cb); if (i + 1 < l.length) c.cb = l[i + 1]; else { const k = CAREER_TYPES.findIndex((t) => t.id === c.ct); c.ct = CAREER_TYPES[(k + 1) % CAREER_TYPES.length].id; c.cb = gdCmList(c)[0]; }
      gdCmPaint(c);
    }
    // 전공 → 먼저 볼 개념(전공 로드맵) → 잘 맞는 직무. 개념은 data/track.json 의 무료 공개분만 쓴다
    function gdMjLoad(c) {
      if (c.mjL) return; c.mjL = 1;
      Promise.all([cmFetch(), loadCareers(), fetch(`${ROOT}data/track.json`).then((r) => r.json())]).then(([, , t]) => {
        if (c.dead || !cmData) return; const by = {}; Object.keys(t.subjects).forEach((s) => (t.subjects[s].c || []).forEach((k) => { by[k.id] = { s, ...k }; }));
        c.mj = Object.keys(t.majors).map((k) => { const m = cmData.majors.find((x) => x.id === t.majors[k].m); return m && { k, m, lead: t.majors[k].lead, c: t.majors[k].first.map((id) => by[id]).filter((x) => x && x.n && x.d).slice(0, 3) }; }).filter(Boolean);
        c.root.querySelector('.gd-mjl').innerHTML = c.mj.map((x, i) => `<button type="button" onclick="gdMjPick(${i})">${escH(x.m.name)}</button>`).join('') + `<button type="button" class="all" onclick="gdDo('careers')">${escH(jW('전체', 'All'))} <em data-n="majors"></em></button>`;
        gdFill(c); const s = c.mj.findIndex((x) => x.m.id === cmSel); gdMjPaint(c, s < 0 ? 0 : s);
      }).catch(() => { c.mjL = 0; });
    }
    function gdMjPaint(c, i) {
      const x = c.mj && c.mj[i]; if (!x) return; c.mi = i;
      c.root.querySelectorAll('.gd-mjl button:not(.all)').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      const jobs = (x.m.core || []).map((id) => (careersData || []).find((j) => j.id === id)).filter(Boolean), en = window.LANG === 'en';
      c.root.querySelector('.gd-mjr').innerHTML = `<p class="ld">${escH(jW(x.lead[0], x.lead[1]))}</p><div class="gd-mj2"><div><h4>${escH(jW('먼저 볼 개념', 'Concepts to start with'))}</h4><ol>${x.c.map((k, q) => `<li style="--i:${q}"><b>${escH(jW(k.n[0], k.n[1]))}${en ? '' : `<small>${escH(k.s)}</small>`}</b><span>${escH(jW(k.d[0], k.d[1]))}</span></li>`).join('')}</ol><button type="button" class="gd-go" onclick="gdDo('rm:${x.k}')"><span>${escH(jW(`${x.m.name} 로드맵 보기`, `Roadmap for ${x.m.name}`))}</span>${GD_ARROW}</button></div>
<div><h4>${escH(jW('잘 맞는 직무', 'Jobs that fit'))}</h4><div class="gd-cmc">${jobs.slice(0, 9).map((j, q) => `<button type="button" style="--i:${q}" onclick="gdDo('job:${escH(j.id)}')">${escH(j.name)}</button>`).join('')}${jobs.length > 9 ? `<span>+${jobs.length - 9}</span>` : ''}</div></div></div>`;
    }
    function gdMjPick(i) { const c = gdCtx; if (c) { c.mhold = 1; gdMjPaint(c, i); } }
    // 화면에 보이는 장면만 움직인다
    const GD_TICK = { 'gd-c1': gdLoopTick, 'gd-c2': gdGrowTick, 'gd-c3': gdLabTick, 'gd-c4': gdCmTick };
    function gdLive(c, el, on) {
      const id = el.id; c.live[id] = on; el.classList.toggle('run', on);
      if (id === 'gd-c3') { if (on) gdLabPlay(c); else c.root.querySelectorAll('.gd-eqv video').forEach((v) => v.pause()); }
      if (id === 'gd-c4') { const s = c.root.querySelector('.gd-stage svg'); if (s && s.pauseAnimations) s[on ? 'unpauseAnimations' : 'pauseAnimations'](); }
      if (on && id === 'gd-c4') gdMjLoad(c);
      if (on && !c.raf && !gdReduce()) {
        let last = 0; const f = (t) => {
          c.raf = 0; if (c.dead) return; const act = Object.keys(GD_TICK).filter((k) => c.live[k]); if (!act.length) return;
          c.raf = requestAnimationFrame(f); if (!last) { last = t; return; } if (t - last < 31) return; const dt = Math.min(100, t - last); last = t; act.forEach((k) => GD_TICK[k](c, dt));
        }; c.raf = requestAnimationFrame(f);
      }
    }
    // 가이드를 화면에 붙인다. 온보딩 팝업은 opt 로 팝업 안의 스크롤 영역과 닫기 동작을 넘긴다
    function guideMount(root, opt) {
      guideStop(); opt = opt || {};
      root.innerHTML = guideHTML();
      const sc = opt.scroller || null, host = opt.host || document.body;
      const ctx = gdCtx = { root, data: {}, io: [], extra: [], live: {}, raf: 0, li: 0, lt: 0, vi: 0, vtm: 0, day: -1, ct: 'all', cb: 'fab', dead: false, onLeave: opt.onLeave || null, onStop: opt.onStop || null };
      const chs = [...root.querySelectorAll('.gd-ch')], calm = gdReduce();
      // 위쪽 진행 막대와 오른쪽 점 목차
      const bar = document.createElement('div'); bar.className = 'gd-bar'; bar.setAttribute('aria-hidden', 'true');
      const rail = document.createElement('nav'); rail.className = 'gd-rail'; rail.setAttribute('aria-label', jW('가이드 목차', 'Guide contents'));
      rail.innerHTML = GD_CH.map((s, i) => `<button type="button" onclick="guideGo(${i})" aria-label="${escH(jW(s[0], s[1]))}"><i></i><span>${escH(jW(s[0], s[1]))}</span></button>`).join('');
      host.appendChild(bar); host.appendChild(rail); ctx.extra.push(bar, rail);
      const dots = [...rail.children], cur = (i) => { if (ctx.cur === i) return; ctx.cur = i; dots.forEach((d, k) => d.classList.toggle('cur', k === i)); }; cur(0);
      const upd = () => { ctx.sr = 0; const e = sc || document.documentElement, top = sc ? sc.scrollTop : window.scrollY, mx = e.scrollHeight - (sc ? sc.clientHeight : innerHeight); bar.style.transform = `scaleX(${mx > 0 ? Math.min(1, Math.max(0, top / mx)) : 0})`; };
      ctx.onScroll = () => { if (!ctx.sr) ctx.sr = requestAnimationFrame(upd); }; ctx.sc = sc || window; ctx.sc.addEventListener('scroll', ctx.onScroll, { passive: true });
      if ('IntersectionObserver' in window) {
        const mid = new IntersectionObserver((es) => es.forEach((e) => { const i = GD_CH.findIndex((x, k) => e.target.id === 'gd-c' + k); if (e.isIntersecting && i >= 0) cur(i); }), { root: sc, rootMargin: '-45% 0px -54% 0px' });
        const live = new IntersectionObserver((es) => es.forEach((e) => { if (!ctx.dead) gdLive(ctx, e.target, e.isIntersecting); }), { root: sc });
        chs.forEach((s) => { mid.observe(s); live.observe(s); }); ctx.io.push(mid, live);
        if (!calm) {
          root.firstElementChild.classList.add('gd-anim');
          const once = new IntersectionObserver((es) => { let k = 0; es.forEach((e) => { if (e.isIntersecting) { e.target.style.transitionDelay = `${k++ * 80}ms`; e.target.classList.add('in'); once.unobserve(e.target); } }); }, { root: sc, rootMargin: '0px 0px -7% 0px' });
          root.querySelectorAll('.gd-rv').forEach((s) => once.observe(s)); ctx.io.push(once);
        }
      } else chs.forEach((s) => gdLive(ctx, s, true));
      root.querySelector('.gd-stage').addEventListener('click', (e) => { const b = e.target.closest('[data-b]'); if (b) { ctx.chold = 1; ctx.cb = b.dataset.b; gdCmPaint(ctx); } });
      gdFill(ctx); gdVth(calm ? .9 : .12); gdGrow(ctx, calm ? 30 : 0); gdCmPaint(ctx);
      const late = () => { if (gdCtx === ctx) { gdFill(ctx); gdCmPaint(ctx); } };
      const json = (name) => fetch(`${ROOT}data/${name}`, { cache: 'no-cache' }).then((r) => r.json());
      loadCareers().then(late).catch(() => { });
      cmFetch().then(late).catch(() => { });
      json('glossary.json').then((g) => { ctx.data.terms = g.terms.length; late(); }).catch(() => { });
      json('formulas.json').then((f) => { ctx.data.formulas = f.formulas.length; ctx.data.formulasFree = f.free.length; late(); }).catch(() => { });
    }
    function guideStop() {
      const c = gdCtx; if (!c) return; gdCtx = null; c.dead = true;
      c.io.forEach((o) => o.disconnect()); [c.raf, c.sr].forEach((r) => r && cancelAnimationFrame(r)); clearTimeout(c.lbT);
      c.sc.removeEventListener('scroll', c.onScroll); c.extra.forEach((e) => e.remove());
      c.root.innerHTML = ''; if (c.onStop) c.onStop();
    }
    function guideGo(i) { const s = document.getElementById('gd-c' + i); if (s) s.scrollIntoView({ behavior: gdReduce() ? 'auto' : 'smooth', block: 'start' }); }
    // 가이드 안의 모든 이동이 지나가는 곳. 온보딩 팝업이면 먼저 팝업을 닫는다.
    function gdDo(a) {
      const c = gdCtx; if (c && c.onLeave) { c.onLeave(); const m = document.getElementById('onbM'); if (m) { m.style.display = 'none'; document.body.style.overflow = ''; } }
      const [k, v] = a.split(':');
      if (v) return ({ jx: jxOpen, jv: (x) => navTo('view-jx-' + x), lab: labOpen, th: openTheory, job: openCareerJob, fm: (id) => navTo('view-formula', { fm: { p: 'card', id } }), rm: (id) => { try { localStorage.setItem('semiCbtTrackMajor', id); } catch (e) { } navTo('view-roadmap'); } })[k](v);
      ({ theory: () => navTo('view-learning', { level: 'home' }), adv: () => navTo('view-learning', { level: 'category', category: ADV_CAT }), glossary: () => glOpenView(), formula: () => fmOpenView(), roadmap: () => navTo('view-roadmap'),
        experience: () => navTo('view-experience'), equip: () => navTo('view-equip'), quiz: () => openSetup('quiz'), interview: () => openSetup('interview'), careers: () => navTo('view-careers'), note: () => navTo('view-note'), log: () => openWaferLog(),
        stats: () => navTo('view-subjects'), parts: () => partsOpen(), board: () => navTo('view-board'), game: () => navTo('view-game'), flow: () => fjOpen(), course: () => ptOpen(), pass: () => payOpen(), home: () => navTo('view-lobby') }[a] || (() => { }))();
    }

    // =====================================================
    // 🚪 첫 화면 온보딩: 가이드와 같은 내용을 풀스크린 팝업으로 보여 준다.
    //  - 홈에서만, 한 번 닫으면 그 탭(세션)에서는 다시 안 뜬다. '일주일간 보지 않기'를 체크하고 닫으면 이 기기에서 7일 동안 안 뜬다.
    //  - 닫은 뒤에는 메뉴·푸터·홈의 '사이트 가이드'에서 언제든 다시 열 수 있다 (guideOpen).
    // =====================================================
    const ONB_KEY = 'semiCbtOnboardUntil', ONB_SES = 'semiCbtOnboardS', ONB_HIDE_MS = 7 * 864e5;
    function onbPreOff() { document.documentElement.classList.remove('onb-pre'); }   // 첫 방문 때 가려 둔 첫 화면을 다시 보이게
    function onbMaybe() {
      try {
        if (+localStorage.getItem(ONB_KEY) > Date.now() || sessionStorage.getItem(ONB_SES) === '1') return onbPreOff();
        if (/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent)) return onbPreOff();
      } catch (e) { }
      if (currentViewId !== 'view-lobby' || document.getElementById('onbM') || document.getElementById('payM')) return onbPreOff();
      onbOpen();
    }
    function onbOpen() {
      if (document.getElementById('onbM')) return;
      const m = document.createElement('div'); m.id = 'onbM'; m.className = 'onb'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', '사이트 가이드');
      m.innerHTML = `<div class="onb-top"><span class="onb-brand"><span>반도체</span> <b>새김</b></span><button type="button" class="onb-x" aria-label="닫기" onclick="onbClose()">✕</button></div><div class="onb-sc" id="onbSc"><div class="onb-in" id="onbRoot"></div></div><div class="onb-ft"><label class="onb-ck"><input type="checkbox" id="onbNo"><i aria-hidden="true"></i><span>일주일간 보지 않기</span></label><button type="button" class="gd-btn" onclick="onbClose()">시작하기</button></div>`;
      document.body.appendChild(m); document.body.style.overflow = 'hidden'; m._focus = document.activeElement; onbPreOff();
      guideMount(document.getElementById('onbRoot'), { scroller: document.getElementById('onbSc'), host: m, onLeave: onbClose, onStop: onbRemove });
      const x = m.querySelector('.onb-x'); if (x) x.focus({ preventScroll: true });
      document.addEventListener('keydown', onbKey);
    }
    function onbKey(e) { if (e.key === 'Escape' && document.getElementById('onbM')) { e.stopPropagation(); onbClose(); } }
    function onbRemove() {
      const m = document.getElementById('onbM'); document.removeEventListener('keydown', onbKey); if (!m) return;
      document.body.style.overflow = ''; const f = m._focus; m.remove(); try { f && f.focus && f.focus({ preventScroll: true }); } catch (e) { }
    }
    function onbClose() {
      const m = document.getElementById('onbM'); if (!m) return;
      const no = document.getElementById('onbNo');
      try { if (no && no.checked) localStorage.setItem(ONB_KEY, String(Date.now() + ONB_HIDE_MS)); sessionStorage.setItem(ONB_SES, '1'); localStorage.setItem('semiCbtIntroSeen', '1'); } catch (e) { }
      m.classList.add('out'); setTimeout(() => { if (gdCtx && gdCtx.root && gdCtx.root.id === 'onbRoot') guideStop(); else onbRemove(); }, gdReduce() ? 0 : 220);
    }
    function ptOpen() { navTo('view-path'); }
    function enterPath() {
      ptRender();
      loadCourse().then(() => { if (currentViewId === 'view-path') ptRender(); });
    }
    function ptToggle(id) { pathOpen = pathOpen === id ? '' : id; ptRender(); }
    // 홈의 '오늘의 루틴': 이론 읽기 → 단어 → 오답 복습. 학습 코스(pathCur)의 오늘 분량을 그대로 쓴다.
    function renderRoutine() {
      const box = document.getElementById('routineBox'); if (!box) return;
      if (!courseData && !courseFailed) loadCourse().then(() => { if (currentViewId === 'view-lobby') renderRoutine(); });
      const c = pathCur(), t = todayData(), pts = Math.min(DAILY_GOAL, t.pts), st = streakNow();
      const hasNotes = allQuizData.some(q => wrongNotes[q.id]), sr = srsToday();
      const row = (done, title, sub, act, fn) => `<button type="button" class="pt-row${done ? ' read' : ''}" onclick="${fn}"><span class="ck">${done ? '✓' : ''}</span><span class="nm"><b>${title}</b><em>${sub}</em></span><span class="rt">${act}</span></button>`;
      let rows = [], head = '', n = 0, k = 0;
      // 1) 복습: 새로 배우기 전에 어제 틀린 문제부터 (오답이 한 번도 없으면 이 단계는 보이지 않는다)
      if (hasNotes) {
        const left = Math.max(0, sr.target - sr.rv);
        const sub = sr.due === 0 ? `복습할 문제를 모두 마쳤어요${sr.tomorrow ? ` · 내일 ${sr.tomorrow}개` : ''}` : sr.done ? `오늘 목표를 채웠어요 · ${sr.due}개 더 복습할 수 있어요` : `${left}문제 복습 · 대기 ${sr.due}개`;
        rows.push(row(sr.done, '오늘의 복습', sub, sr.due ? (sr.done ? '더 하기' : '복습 →') : '', sr.due ? 'srsStart()' : "navTo('view-note')")); n++; if (sr.done) k++;
      }
      if (!c) {
        head = `<span class="pt-day">TODAY</span><b>오늘 할 일</b>`;
        rows.push(row(false, '이론 읽기', '백과사전에서 오늘 볼 이론을 골라요', '읽기 →', "navTo('view-learning',{level:'home'})"), row(false, '문제 풀기', '과목과 문항 수를 골라요', '풀기 →', "openSetup('quiz')"));
      } else if (c.doneN >= c.total) {
        head = `<span class="pt-day">코스 완주</span><b>오늘 할 일</b>`;
        rows.push(row(false, '실전 점검', '모의고사 방식으로 풀어 보세요', '풀기 →', "openSetup('quiz', true)"));
      } else {
        const byId = new Map(c.flat.map(x => [x.t.id, x])), pl = c.plan.ids.map(id => byId.get(id)).filter(Boolean);
        const read = pl.filter(x => pathState.read[x.t.id]).length, allRead = pl.length > 0 && read === pl.length;
        const next = pl.find(x => !pathState.read[x.t.id]);
        head = `<span class="pt-day">${c.dayNo}일차</span><b>오늘 할 일</b>`;
        rows.push(row(allRead, '오늘의 이론', allRead ? `이론 ${pl.length}개를 모두 읽었어요` : `${read}/${pl.length}개 읽음 · ${escH(next ? next.t.title : '')}`, allRead ? '다시 보기' : '읽기 →', 'ptOpen()'));
        n += 1; k += allRead ? 1 : 0;
      }
      {   // 단어장: 오늘 외웠는지 / 복습할 용어가 몇 개인지 (용어 파일을 안 불러도 저장된 기록만으로 계산)
        const today = dateStr(), vs = Object.values((gmState && gmState.t) || {});
        const studied = vs.some(v => v && v.l && dateStr(new Date(v.l)) === today), due = vs.filter(v => v && !v.m && (v.d || today) <= today).length;
        rows.push(row(studied, '오늘의 단어', studied ? '오늘 용어를 외웠어요' : due ? `복습할 용어 ${due}개 · 새 용어도 외워 봐요` : '반도체 용어를 가려 놓고 10개씩 외워요', studied ? '더 하기' : '외우기 →', 'glOpenView()')); n++; if (studied) k++;
      }
      if (!n) n = 0;
      const left = DAILY_GOAL - pts;
      box.innerHTML = `<div class="pt-card"><div class="rt-head">${head}${st > 0 ? `<span class="rt-streak">🔥 ${st}일 연속</span>` : ''}${n ? `<span class="rt-n">${k}/${n}</span>` : ''}</div>${rows.join('')}
        <div class="rt-foot"><div class="l"><span>오늘 학습 점수</span><span>${pts} / ${DAILY_GOAL}</span></div><div class="pt-bar${left <= 0 ? ' ok' : ''}"><i style="width:${pts / DAILY_GOAL * 100}%"></i></div>${left <= 0 ? '<p class="pt-note" style="margin-top:.45rem">목표를 채웠어요! 웨이퍼에 오늘의 회로를 새겨 보세요.</p>' : ''}</div></div>`;
    }
    function ptRender() {
      const body = document.getElementById('ptBody'); if (!body) return;
      if (courseFailed && !courseData) { body.innerHTML = `<div class="pt-card"><p class="pt-note">학습 코스를 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.</p><button type="button" class="pt-btn ghost" style="margin-top:.7rem" onclick="courseFailed=false;courseLoad=null;enterPath()">다시 불러오기</button></div>`; return; }
      const c = pathCur();
      if (!c) { body.innerHTML = `<div class="pt-card"><p class="pt-note">학습 코스를 불러오는 중이에요…</p></div>`; return; }
      const rd = pathState.read, qd = pathState.quiz, pct = c.total ? Math.round(c.doneN / c.total * 100) : 0, finished = c.doneN >= c.total;
      const byId = new Map(c.flat.map(x => [x.t.id, x]));
      const planRows = c.plan.ids.map(id => byId.get(id)).filter(Boolean);
      const allRead = planRows.length > 0 && planRows.every(x => rd[x.t.id]);
      const nextUnit = (c.flat.find(x => !rd[x.t.id]) || {}).u;
      if (pathOpen == null) pathOpen = nextUnit ? nextUnit.id : '';
      const rowHtml = (x) => { const read = !!rd[x.t.id]; return `<button type="button" class="pt-row${read ? ' read' : ''}" onclick="openTheory('${jsq(x.t.id)}')"><span class="ck">${read ? '✓' : ''}</span><span class="nm"><b>${escH(x.t.title)}</b><em>${escH(x.u.title)}</em></span><span class="rt">${read ? '다시 보기' : '읽기 →'}</span></button>`; };
      let today;
      if (finished) {
        today = `<div class="pt-card"><div class="pt-top"><b>🎉 코스를 모두 마쳤어요</b></div><p class="pt-note" style="margin-top:0">이론 ${c.total}개를 모두 읽었어요. 이제 모의고사로 실력을 확인하고, 틀린 문제는 오답 노트로 복습해 보세요. 심화 이론과 직무 체험도 열어 볼 수 있어요.</p><div class="pt-qz"><button type="button" class="pt-btn" onclick="openSetup('quiz', true)">실전 모의고사 →</button><button type="button" class="pt-btn ghost" onclick="navTo('view-note')">오답 노트</button></div></div>`;
      } else {
        const doneToday = allRead;
        today = `<div class="pt-card"><div class="pt-top"><b><span class="pt-day">${c.dayNo}일차</span>오늘의 학습</b><span>${planRows.filter(x => rd[x.t.id]).length}/${planRows.length}</span></div>
          <div class="pt-pace"><span>하루 이론</span>${[1, 2, 3].map(n => `<button type="button" class="${c.K === n ? 'on' : ''}" onclick="pathSetPace(${n})">${n}개</button>`).join('')}</div>
          ${planRows.map(rowHtml).join('')}
          ${doneToday ? `<div class="pt-qz"><span class="pt-done">✓ 오늘 분량을 마쳤어요</span><button type="button" class="pt-btn ghost" onclick="pathAddMore()">더 배우기 +${c.K}</button></div>` : ''}</div>`;
      }
      const parts = []; c.units.forEach(u => { const g = parts[parts.length - 1]; if (g && g.cat === (u.cat || '')) g.units.push(u); else parts.push({ cat: u.cat || '', units: [u] }); });
      const curId = nextUnit ? nextUnit.id : '';
      const unitHtml = parts.map((g, gi) => {
        const gt = g.units.reduce((a, u) => a + u.items.length, 0), gn = g.units.reduce((a, u) => a + u.items.filter(t => rd[t.id]).length, 0);
        return `<section class="cm-part cm-c${gi % 4}"><div class="cm-ph"><span>PART ${gi + 1}</span><b>${escH(g.cat || '더 배우기')}</b><em>${gn}/${gt}</em></div><ol class="cm-list">${g.units.map(u => {
          const n = u.items.filter(t => rd[t.id]).length, all = n === u.items.length, open = pathOpen === u.id, cur = u.id === curId, p = Math.round(n / u.items.length * 100);
          return `<li class="cm-st${all ? ' done' : ''}${cur ? ' cur' : ''}${open ? ' open' : ''}"><span class="cm-node" style="--p:${p}"><span>${escH(u.icon)}</span></span>
            <div class="cm-card"><button type="button" class="cm-hd" onclick="ptToggle('${jsq(u.id)}')" aria-expanded="${open}"><span class="cm-tx"><b>${escH(u.title)}${cur ? '<i class="cm-here">지금 여기</i>' : ''}</b><em>${n}/${u.items.length}개${all ? ' · 완료' : ''}</em></span><svg class="cm-cv" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
              <div class="cm-bd">${u.desc ? `<p class="cm-ud">${escH(u.desc)}</p>` : ''}${u.items.map((t, ti) => `<button type="button" class="cm-it${rd[t.id] ? ' read' : ''}" onclick="openTheory('${jsq(t.id)}')"><span class="ck">${rd[t.id] ? '✓' : ti + 1}</span><span class="tt">${escH(t.title)}</span>${c.plan.ids.includes(t.id) && !rd[t.id] ? '<span class="tg">오늘</span>' : ''}</button>`).join('')}</div></div></li>`;
        }).join('')}</ol></section>`;
      }).join('');
      body.innerHTML = `<div class="pt-card"><div class="pt-top"><b><span>${escH(courseDef().title)}</span> <span>진행도</span></b><span>${c.doneN} / ${c.total} · ${pct}%</span></div><div class="pt-bar${finished ? ' ok' : ''}"><i style="width:${pct}%"></i></div></div>${today}<div class="cm-title"><b>코스 지도</b><span>단원을 눌러 이론을 열어 보세요</span></div>${unitHtml}`;
      body.insertAdjacentHTML('beforeend', `<div class="pt-card"><div class="pt-top"><b>코스를 마친 뒤에는</b></div><p class="pt-note" style="margin-top:0">현장에서 쓰는 심화 이론과 직무 체험으로 이어가 보세요. 일부는 무료 맛보기고, 나머지는 이용권으로 열어요.</p><div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.7rem"><button type="button" class="pt-btn" onclick="navTo('view-learning',{level:'category',category:ADV_CAT})">심화 이론 보기</button><button type="button" class="pt-btn ghost" onclick="navTo('view-experience')">직무 체험하기</button></div></div>`);
    }
    function loadGlossary() {
      if (glLoad) return glLoad;
      glFailed = false;
      const glEn = window.LANG === 'en' ? fetch(`${ROOT}data/en/glossary.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null);
      glLoad = Promise.all([fetch(`${ROOT}data/glossary.json`, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }), glEn])
        .then(([j, en]) => { glData = { folders: (j && j.folders) || [], terms: window.i18nOverlay(((j && j.terms) || []).filter(t => t && t.t && t.d), en && en.terms, 'glossary', (t) => t.f + '|' + t.s + '|' + t.t) }; return glData; })
        .catch(() => { glFailed = true; glLoad = null; return null; });
      return glLoad;
    }
    // 검색어와 용어를 같은 모양으로: 대소문자·띄어쓰기·가운뎃점·하이픈·괄호는 무시한다 ('문턱전압' = '문턱 전압')
    const glNorm = (s) => String(s || '').toLowerCase().replace(/[\s·・\-‐–—_\/().,'’]/g, '');
    function glSearchHits(q) {
      const n = glNorm(q); if (!n) return [];
      return glData.terms.map((t, i) => {
        const names = [t.t, t.t_en, t.en, ...(t.a || [])].filter(Boolean).map(glNorm);
        const rank = names.includes(n) ? 0 : names.some(x => x.startsWith(n)) ? 1 : names.some(x => x.includes(n)) ? 2 : glNorm(t.d).includes(n) ? 3 : -1;
        return { t, i, rank };
      }).filter(h => h.rank >= 0).sort((a, b) => a.rank - b.rank || a.i - b.i);
    }
    // =====================================================
    // 📖 이론 글 ↔ 단어장: 본문에 쓰인 용어를 누르면 그 자리에서 뜻 → 단어장으로 이어진다.
    // =====================================================
    // 글 속에서 찾을 이름들(긴 것부터 맞춰야 '식각 선택비'가 '식각'으로 쪼개지지 않는다)
    function glNameList() {
      if (glData.names) return glData.names;
      const en = window.LANG === 'en', list = [];
      glData.terms.forEach((t, i) => {
        if (t.na) return;
        const raw = en ? [t.t_en, ...String(t.t_en || '').split('/'), t.t, ...(t.a || [])] : [t.t, ...(t.a || [])];
        [...new Set(raw.map(x => String(x || '').trim()))].forEach(name => {
          if (name.length < 2 && !/^[가-힣]$/.test(name)) return;
          if (en && /[가-힣]/.test(name)) return;
          const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s*');
          const acro = /^[A-Z0-9][A-Z0-9&\-\/. ]*$/.test(name) || /^(Ion|Ioff|Cpk|SiP|SoC|ReRAM)$/.test(name);
          let re;
          if (/[가-힣]$/.test(name)) re = new RegExp('(^|[^가-힣A-Za-z0-9])(' + esc + ')', acro ? '' : 'i');   // 뒤에는 조사가 붙을 수 있다
          else re = new RegExp('(^|[^A-Za-z0-9])(' + esc + (en && !acro ? '(?:e?s)?' : '') + ')(?![A-Za-z0-9])', acro ? '' : 'i');
          list.push({ i, len: name.length, re: new RegExp(re.source, re.flags + 'g') });
        });
      });
      return (glData.names = list.sort((a, b) => b.len - a.len));
    }
    // 본문에서 용어가 처음 쓰인 자리에 점선 밑줄을 긋는다. 누르면 그 자리에서 뜻 말풍선이 뜬다. (글 하나에 용어마다 한 번)
    // 제목·표·그림·버튼 안과, 글쓴이가 {{term:}} 으로 이미 풀이를 단 말은 건드리지 않는다.
    const GL_SKIP = '.th-qz, button, a, summary, h1, h2, h3, h4, h5, h6, table, figure, nav, svg, code, pre, script, style, dt, .katex, .th-try, .th-fms, .custom-badge-heading, .custom-badge, .adv-nl, .th-note';
    // 한글 이름 뒤에는 끝·공백·기호나 조사·'하다/되다' 꼴만 허용한다 ('이온' 이 '이온화' 안에서 잡히지 않게)
    const GL_TAIL = /^(?:$|[^가-힣A-Za-z0-9]|[은는이가을를의에로와과도만란라다인일입한할하해했함합되된될됨돼됩적들뿐나며고야면랑든씩였여]|으로|부터|까지|처럼|보다|마다)/;
    function linkTheoryTerms(t, card) {
      const body = card.querySelector('.theory-body'); if (!body) return;
      loadGlossary().then(() => {
        if (!glData || !card.isConnected || body.dataset.gl) return;
        body.dataset.gl = '1';
        // 설계 글의 '게이트'는 논리 게이트라서 트랜지스터 게이트 풀이를 붙이지 않는다
        const skip = /설계/.test(t.category + ' ' + t.subject) ? new Set(['게이트', '채널']) : null;
        const used = new Set([...body.querySelectorAll('.th-term')].map(b => glFind(b.textContent)));
        const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT), nodes = [];
        for (let n; (n = walker.nextNode());) if (n.nodeValue.trim() && !n.parentElement.closest(GL_SKIP)) nodes.push(n);
        const all = nodes.map(n => n.nodeValue).join('\n'), names = glNameList().filter(({ i, re }) => { re.lastIndex = 0; return !(skip && skip.has(glData.terms[i].t)) && re.test(all); });
        nodes.forEach(node => {
          const text = node.nodeValue, hits = []; let masked = text;
          names.forEach(({ i, re }) => {
            re.lastIndex = 0;
            masked = masked.replace(re, (m, pre, word, off) => {
              const at = off + pre.length;
              if (/[가-힣]$/.test(word) && !GL_TAIL.test(text.slice(at + word.length))) return m;
              hits.push({ i, at, len: word.length });
              return pre + '\u0001'.repeat(word.length);   // 이미 잡은 자리는 짧은 이름이 다시 잡지 않게 지운다
            });
          });
          const take = hits.sort((a, b) => a.at - b.at).filter(h => !used.has(h.i) && used.add(h.i));
          if (!take.length) return;
          const frag = document.createDocumentFragment(); let last = 0;
          take.forEach(h => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'th-term th-auto'; b.dataset.gl = h.i; b.textContent = text.slice(h.at, h.at + h.len);
            frag.append(text.slice(last, h.at), b); last = h.at + h.len;
          });
          frag.append(text.slice(last)); node.replaceWith(frag);
        });
      });
    }
    // 용어 이름 → 단어장 번호 (본문 속 {{term:}} 말풍선에서 단어장으로 갈 때)
    function glFind(word) {
      if (!glData) return -1;
      const w = [word, String(word).replace(/\s*\(.*?\)\s*/g, ''), (/\(([^)]+)\)/.exec(word) || [])[1]].filter(Boolean).map(glNorm);
      return glData.terms.findIndex(t => [t.t, t.t_en, ...(t.a || [])].filter(Boolean).map(glNorm).some(n => w.includes(n)));
    }
    // =====================================================
    // 📱 단어장은 앱처럼 한 단계씩 들어간다: 첫 화면(오늘의 학습·분야) → 분야(묶음) → 단어 목록 → 단어 상세(아래에서 올라오는 창).
    //  - 지금 위치는 learnState.gl 에 담아 방문 기록에 쌓는다. 그래서 휴대폰의 뒤로가기도 한 단계씩 되돌아간다.
    //    p: home | folder | list,  f·s: 분야·묶음,  k: deck | star | weak | done,  sheet: 열어 둔 단어,  study: 학습 중
    //  - 아래 고정 버튼(#glDock) · 상세 창(#glSheet) · 학습 화면(#glStage)은 body 에 붙이고, 다른 화면에서는 CSS 로 감춘다.
    // =====================================================
    const glPos = () => (learnState && learnState.gl) || { p: 'home' };
    const glKey = (x) => [x.p, x.f, x.s, x.k].join('|');
    const glSearchValue = () => { const i = document.getElementById('glSearch'); return i ? i.value.trim() : ''; };
    function glReset() { gmSess = null; glStat = 'all'; glLast = ''; glShown.clear(); glSheetIds = null; const i = document.getElementById('glSearch'); if (i) i.value = ''; }
    function glSetPos(pos) { learnState = { ...learnState, gl: pos }; if (navLog[navIdx]) navLog[navIdx].l = { ...learnState }; }   // 기록을 새로 쌓지 않고 바꾸기
    function glPush(pos) { if (navLog[navIdx]) navLog[navIdx].y = window.scrollY; learnState = { ...learnState, gl: pos }; pushNav('view-glossary'); }
    function glGo(pos) { glReset(); navTo('view-glossary', { gl: pos }); }
    function glOpenDeck(f, s) { glGo({ p: 'list', k: 'deck', f, s }); }
    function glOpenView() { glGo({ p: 'home' }); }
    function glFromTheory(i) {
      const t = glData && glData.terms[i]; if (!t) return;
      hideThTip(); glOpenDeck(t.f, t.s);
      const el = document.getElementById('gl-t-' + i); if (el) el.scrollIntoView({ block: 'center' });
      glOpenSheet(i);
    }
    function enterGlossary() { if (!glPos().study) gmSess = null; glRender(); loadGlossary().then(() => { if (currentViewId === 'view-glossary') glRender(); }); }
    function glBack() {
      const i = document.getElementById('glSearch');
      if (i.value.trim()) { i.value = ''; glRender(); return; }
      if (prevNav()) { history.back(); return; }
      if (glPos().p !== 'home') glOpenView(); else navTo('view-lobby');
    }
    // 뒤로가기로 상세 창만 닫힐 때는 화면을 새로 그리지 않아 보던 자리가 그대로 남는다
    function glPopSheet(l) {
      const a = glPos(), b = (l && l.gl) || { p: 'home' };
      if (glKey(a) !== glKey(b) || a.study || b.study || (a.sheet == null && b.sheet == null)) return false;
      learnState = { ...l }; glRender(); return true;
    }

    const glName = (t) => t.t_en || t.t;
    const glDone = (i) => { const s = gmSt(i); return !!(s && s.m); };
    const glStarred = (i) => { const s = gmState.s && gmState.s[glData.terms[i].t]; return !!(s && s.v); };
    const glAll = () => glData.terms.map((t, i) => i);
    // 지금 화면이 다루는 단어들 (학습 버튼의 대상)
    function glList() {
      const x = glPos(), T = glData.terms;
      if (x.p === 'folder') return glAll().filter(i => T[i].f === x.f);
      if (x.p !== 'list') return glAll();
      if (x.k === 'star') return glAll().filter(glStarred);
      if (x.k === 'weak') return glAll().filter(gmIsWeak);
      if (x.k === 'done') return glAll().filter(glDone);
      const L = glAll().filter(i => T[i].f === x.f && T[i].s === x.s);
      return glStat === 'all' ? L : L.filter(i => glDone(i) === (glStat === 'done'));
    }
    function glSorted(L) {
      const T = glData.terms;
      if (glSort === 'abc') return L.slice().sort((a, b) => glName(T[a]).localeCompare(glName(T[b]), window.LANG === 'en' ? 'en' : 'ko'));
      if (glSort === 'shuf') {
        if (!glOrder) { glOrder = []; gmShuf(glAll()).forEach((i, k) => { glOrder[i] = k; }); }
        return L.slice().sort((a, b) => glOrder[a] - glOrder[b]);
      }
      return L;
    }
    // 화면에 보이는 순서 (상세 창의 이전·다음도 이 순서를 따른다)
    function glVisible() {
      const q = glSearchValue();
      return q ? glSearchHits(q).map(h => h.i) : glSorted(glList());
    }
    function glSaveView() { try { localStorage.setItem(GL_VIEW, JSON.stringify({ hide: glHide, sort: glSort })); } catch (e) {} }
    function glSetHide(v) { glHide = v; glShown.clear(); glSaveView(); glRender(); }
    function glSetSort(v) { glSort = v; glOrder = null; glSaveView(); glRender(); }
    function glSetStat(v) { glStat = v; glShown.clear(); glRender(); }
    function glToggleStar(i) {
      const m = gmState.s || (gmState.s = {}), key = glData.terms[i].t;
      m[key] = { v: m[key] && m[key].v ? 0 : 1, l: Date.now() }; gmSave();
    }
    function glStar(i) { glToggleStar(i); glRender(); }
    function glMark(i) {
      const key = glData.terms[i].t, s = gmState.t[key] || (gmState.t[key] = { b: 0, d: null, m: 0, n: 0, l: 0 });
      if (s.m) { s.m = 0; s.b = 0; s.d = dateStr(); } else { s.m = 1; s.b = GM_DAYS.length; s.d = null; }
      s.l = Date.now(); gmSave(); glRender();
    }
    // 가리기를 켠 상태에서는 첫 번째 누름이 '정답 보기', 그다음이 상세 창
    function glTap(i) {
      const el = document.getElementById('gl-t-' + i);
      if (el && el.closest('.hide-d, .hide-t') && !glShown.has(i)) { glShown.add(i); el.classList.add('shown'); return; }
      glOpenSheet(i);
    }
    function glOpenSheet(i) {
      if (!glData || !glData.terms[i]) return;
      const x = glPos();
      if (x.sheet == null) { glSheetIds = glVisible(); glPush({ ...x, sheet: i }); } else glSetPos({ ...x, sheet: i });
      glShown.add(i); glRender();
    }
    function glCloseSheet() {
      const x = glPos(); if (x.sheet == null) return;
      const p = prevNav(); if (p && p.v === 'view-glossary') history.back(); else { glSetPos({ ...x, sheet: undefined }); glRender(); }
    }
    function glStep(d) {
      const x = glPos(); if (x.sheet == null || !glSheetIds) return;
      const k = glSheetIds.indexOf(x.sheet), n = k < 0 ? null : glSheetIds[k + d];
      if (n != null) glOpenSheet(n);
    }
    function glLayer(id) { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; document.body.appendChild(e); } return e; }
    const glDrop = (id) => { const e = document.getElementById(id); if (e) e.remove(); };

    const glBlock = (label, text) => text ? `<div class="gl-block"><b>${label}</b><p>${escH(text)}</p></div>` : '';
    const glRelated = (t) => (t.r || []).map(n => glData.terms.findIndex(x => x.t === n)).filter(k => k >= 0);
    // tap=false 는 학습 카드: 누르면 옮겨 가지 않고 읽기만 한다
    function glDetail(t, tap = true) {
      const rel = glRelated(t).slice(0, tap ? 8 : 3), tag = tap ? 'button' : 'div';
      return `${glBlock('풀이', t.e)}${glBlock('쓰임', t.u)}
        ${rel.length ? `<div class="gl-rel"><b>함께 보는 용어</b>${rel.map(k => `<${tag} class="gl-relit"${tap ? ` type="button" onclick="glOpenSheet(${k})"` : ''}><b>${escH(glName(glData.terms[k]))}</b><span>${escH(glData.terms[k].d)}</span></${tag}>`).join('')}</div>` : ''}`;
    }
    function glTheoryBtn(t) { const th = t.th && allTheories.find(x => x.title === t.th); return th ? `<button type="button" class="gl-th" onclick="openTheory('${escH(th.id)}')">이론 보기 →</button>` : ''; }
    function glSheetRender() {
      const x = glPos(), i = x.sheet, view = document.body;
      if (i == null || x.study || !glData || !glData.terms[i]) { glDrop('glSheet'); view.classList.remove('gl-lock'); return; }
      if (!glSheetIds) glSheetIds = glVisible();
      const t = glData.terms[i], k = glSheetIds.indexOf(i), star = glStarred(i), done = glDone(i);
      const had = document.getElementById('glSheet'), el = glLayer('glSheet'), top = had && el.dataset.i === String(i) ? el.querySelector('.gl-panel-b').scrollTop : 0;
      el.dataset.i = i; el.classList.toggle('in', !had); sheetDrag(el, '.gl-panel', () => { if (glPos().sheet != null) glCloseSheet(); });
      el.innerHTML = `<div class="gl-dim" onclick="glCloseSheet()"></div>
        <div class="gl-panel" role="dialog" aria-modal="true" aria-label="${escH(glName(t))}">
          <div class="gl-grab"><i></i><button type="button" class="gl-close" onclick="glCloseSheet()" aria-label="닫기">✕</button></div>
          <div class="gl-panel-b"><div class="gl-path"><span>${escH(t.f)}</span> › <span>${escH(t.s)}</span></div><div class="gl-big">${escH(glName(t))}</div>${t.en ? `<div class="gl-en">${escH(t.en)}</div>` : ''}
            <p class="gl-def">${escH(t.d)}</p>${glDetail(t)}${glTheoryBtn(t)}</div>
          <div class="gl-panel-f">
            <button type="button" onclick="glStep(-1)" ${k > 0 ? '' : 'disabled'} aria-label="이전 단어">‹</button>
            <button type="button" class="gl-act-star" onclick="glStar(${i})" aria-pressed="${star}">${star ? '★' : '☆'} <span>즐겨찾기</span></button>
            <button type="button" class="gl-act-done" onclick="glMark(${i})" aria-pressed="${done}">✓ <span>${done ? '외웠어요' : '외움 표시'}</span></button>
            <button type="button" onclick="glStep(1)" ${k >= 0 && k < glSheetIds.length - 1 ? '' : 'disabled'} aria-label="다음 단어">›</button>
          </div></div>`;
      el.querySelector('.gl-panel-b').scrollTop = top;
      view.classList.add('gl-lock');
    }
    function glItem(i, withPath) {
      const t = glData.terms[i], done = glDone(i), star = glStarred(i);
      return `<article class="gl-it${done ? ' done' : ''}${glShown.has(i) ? ' shown' : ''}" id="gl-t-${i}">
        <button type="button" class="gl-chk" onclick="glMark(${i})" aria-pressed="${done}" aria-label="외움 표시">✓</button>
        <button type="button" class="gl-main" onclick="glTap(${i})">${withPath ? `<span class="gl-path"><span>${escH(t.f)}</span> › <span>${escH(t.s)}</span></span>` : ''}<span class="gl-top"><span class="gl-name">${escH(glName(t))}</span>${t.en ? `<span class="gl-en">${escH(t.en)}</span>` : ''}${gmSt(i) ? gmDots(i) : ''}</span><span class="gl-d">${escH(t.d)}</span></button>
        <button type="button" class="gl-star" onclick="glStar(${i})" aria-pressed="${star}" aria-label="즐겨찾기">${star ? '★' : '☆'}</button></article>`;
    }
    const glPct = (L) => L.length ? Math.round(L.filter(glDone).length / L.length * 100) : 0;
    // 단어를 공부한 날: gmState.days(날짜 → 그날 본 단어 수) 에, 예전 기록은 용어별 마지막 학습 시각에서 채운다
    function gmActivity() {
      const days = Object.assign({}, gmState.days || {}), last = {};
      Object.values(gmState.t || {}).forEach(v => { if (v && v.l) { const d = dateStr(new Date(v.l)); last[d] = (last[d] || 0) + 1; } });
      Object.entries(last).forEach(([d, n]) => { days[d] = Math.max(days[d] || 0, n); });
      const today = dateStr();
      let streak = 0, k = days[today] ? 0 : -1;   // 오늘 아직 안 했으면 어제까지 이어진 날수
      while (days[gmAddDays(today, k)]) { streak++; k--; }
      const names = window.LANG === 'en' ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['일', '월', '화', '수', '목', '금', '토'];
      const week = [-6, -5, -4, -3, -2, -1, 0].map(o => { const ds = gmAddDays(today, o), [y, m, d] = ds.split('-').map(Number); return { on: !!days[ds], now: o === 0, name: names[new Date(y, m - 1, d).getDay()] }; });
      return { today: days[today] || 0, streak, week };
    }
    function glHomeHtml() {
      const all = glAll(), today = dateStr();
      const due = Math.min(20, all.filter(i => gmIsDue(i, today)).length), fresh = Math.min(10, all.filter(i => !gmSt(i)).length), done = all.filter(glDone).length, pct = glPct(all), A = gmActivity();
      const num = (n, label) => `<div><b>${n}</b><small>${label}</small></div>`;
      const tile = (k, ic, label, n) => `<button type="button" class="gl-tile ${k}" onclick="glGo({ p: 'list', k: '${k}' })"><span>${ic}</span><b>${n}</b><small>${label}</small></button>`;
      return `<div class="gh-cols"><div><section class="gh">
          <div class="gh-top"><b>오늘의 학습</b><span class="gh-streak">${iconHTML('flame')}<span>${A.streak ? `연속 ${A.streak}일` : '오늘부터 시작'}</span></span></div>
          <div class="gh-nums">${num(due, '복습')}${num(fresh, '새 단어')}${num(A.today, '오늘 학습함')}</div>
          <div class="gh-week" data-noi18n>${A.week.map(w => `<span class="${w.on ? 'on' : ''}${w.now ? ' now' : ''}"><i>${w.on ? '✓' : ''}</i><em>${w.name}</em></span>`).join('')}</div>
          <button type="button" class="gh-go" onclick="gmStart('${due + fresh ? 'today' : 'mix'}')">${due + fresh ? '학습 시작' : '섞어서 복습'}</button>
        </section>
        <section class="gh-stat">
          <div class="gh-prog"><b>전체 진도</b><span>${done} / ${all.length}</span><em>${pct}%</em></div>
          <span class="gm-bar"><i style="width:${pct}%"></i></span>
          <div class="gl-tiles">${tile('star', iconHTML('star'), '즐겨찾기', all.filter(glStarred).length)}${tile('weak', iconHTML('help'), '헷갈린 것', all.filter(gmIsWeak).length)}${tile('done', iconHTML('check'), '외운 것', done)}</div>
        </section></div><div>
        <h3 class="gl-label">분야</h3>
        <div class="gh-cats">${glData.folders.map((f, n) => {
          const L = all.filter(i => glData.terms[i].f === f.name);
          return `<button type="button" class="gh-cat c${n % 5}" onclick="glGo({ p: 'folder', f: '${jsq(f.name)}' })"><span class="gl-ic c${n % 5}">${escH(f.icon || '📁')}</span><b>${escH(f.name)}</b><small><span>${L.length}개</span> · <span>외움 ${L.filter(glDone).length}</span></small><span class="gm-bar"><i style="width:${glPct(L)}%"></i></span></button>`;
        }).join('')}</div></div></div>`;
    }
    function glFolderHtml(folder) {
      const T = glData.terms, L = glList();
      return `<p class="gl-sum"><span>${L.length}개</span> · <span>외움 ${L.filter(glDone).length}</span></p>
        <div class="gl-group">${folder.subs.map(s => {
          const D = L.filter(i => T[i].s === s), pct = glPct(D);
          return `<button type="button" class="gl-nav" onclick="glOpenDeck('${jsq(folder.name)}','${jsq(s)}')"><span class="gl-ring sm" style="--p:${pct}%"><i>${D.length}</i></span><span class="gl-nav-m"><b>${escH(s)}</b><small><span>${D.length}개</span> · <span>외움 ${D.filter(glDone).length}</span></small></span><span class="gl-arrow">›</span></button>`;
        }).join('')}</div>`;
    }
    function glListHtml() {
      const x = glPos(), deck = x.k === 'deck', L = glSorted(glList());
      const seg = (v, label) => `<button type="button" class="${glHide === v ? 'on' : ''}" aria-pressed="${glHide === v}" onclick="glSetHide('${v}')">${label}</button>`;
      const chip = (v, label) => `<button type="button" class="gl-tab${glStat === v ? ' on' : ''}" aria-pressed="${glStat === v}" onclick="glSetStat('${v}')">${label}</button>`;
      const opt = (v, label) => `<option value="${v}"${glSort === v ? ' selected' : ''}>${label}</option>`;
      const empty = { star: '☆ 를 누른 용어가 여기에 모여요.', weak: '헷갈린 용어가 없어요.', done: '아직 외운 용어가 없어요.', deck: '이 조건에 맞는 용어가 없어요.' };
      let next = null;
      if (deck) { const all = []; glData.folders.forEach(f => f.subs.forEach(s => all.push([f.name, s]))); next = all[all.findIndex(a => a[0] === x.f && a[1] === x.s) + 1]; }
      return `<div class="gl-seg" role="group" aria-label="가리기">${seg('', '모두 보기')}${seg('d', '뜻 가리기')}${seg('t', '용어 가리기')}</div>
        <div class="gl-filter">${deck ? `${chip('all', '모두')}${chip('todo', '안 외움')}${chip('done', '외움')}` : ''}<select class="gl-sel" aria-label="정렬" onchange="glSetSort(this.value)">${opt('cat', '기본순')}${opt('abc', '가나다순')}${opt('shuf', '섞기')}</select></div>
        ${L.length ? `<div class="gl-group gl-list${glHide ? ` hide-${glHide}` : ''}">${L.map(i => glItem(i, !deck)).join('')}</div>` : `<p class="gl-empty">${empty[x.k] || empty.deck}</p>`}
        ${next ? `<button type="button" class="gl-next" onclick="glReset(); glSetPos({ p: 'list', k: 'deck', f: '${jsq(next[0])}', s: '${jsq(next[1])}' }); glRender(); window.scrollTo({ top: 0 })"><small>다음 묶음</small><b>${escH(next[1])}</b><span>›</span></button>` : ''}`;
    }
    function glRender() {
      const body = document.getElementById('glBody'); if (!body) return;
      const view = document.getElementById('view-glossary'), x = glPos(), q = glSearchValue();
      const header = document.querySelector('header.sticky'); view.style.setProperty('--gl-top', (header ? header.offsetHeight : 0) + 'px');
      if (glKey(x) !== glLast) { glLast = glKey(x); glStat = 'all'; glShown.clear(); glSheetIds = null; }
      const folder = glData && x.p === 'folder' && glData.folders.find(f => f.name === x.f);
      const titles = { deck: x.s, star: '즐겨찾기', weak: '헷갈린 것', done: '외운 것' };
      const title = x.p === 'folder' ? x.f : x.p === 'list' ? titles[x.k] : '단어장';
      const h = document.getElementById('glTitle'); if (h.dataset.ko !== title) { h.dataset.ko = title; h.textContent = title; }
      view.classList.toggle('gl-deep', x.p !== 'home');
      let dock = '';
      if (!glData) body.innerHTML = `<p class="gl-empty">${glFailed ? '단어장을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.' : '단어장을 불러오는 중이에요…'}</p>`;
      else if (q) {
        const hits = glVisible();
        body.innerHTML = hits.length ? `<p class="gl-sum">검색 결과 ${hits.length}개</p><div class="gl-group gl-list">${hits.map(i => glItem(i, true)).join('')}</div>` : '<p class="gl-empty">찾는 용어가 없어요. 다른 말로 검색해 보세요.</p>';
      } else {
        body.innerHTML = folder ? glFolderHtml(folder) : x.p === 'list' ? glListHtml() : glHomeHtml();
        const n = x.p === 'home' ? 0 : glList().length;
        if (n) dock = `<button type="button" class="gl-btn ghost" onclick="gmStart('quiz')"><span>퀴즈</span> <em>${Math.min(10, n)}</em></button><button type="button" class="gl-btn primary" onclick="gmStart('mix')"><span>카드 학습</span> <em>${Math.min(gmLimit(), n)}</em></button>`;
      }
      if (dock) glLayer('glDock').innerHTML = dock; else glDrop('glDock');
      document.body.classList.toggle('gl-hasdock', !!dock);
      if (glData && gmSess) gmRender(); else { glDrop('glStage'); }
      glSheetRender();
      if (glData && gmSess) document.body.classList.add('gl-lock');
    }
    // =====================================================
    // 🧠 단어장 암기: 카드(용어 또는 뜻을 가려 놓고 '알아요 / 헷갈려요'로 스스로 채점, 좌우로 밀어도 된다)와 4지선다 퀴즈.
    //  - 헷갈리면 내일, 알면 3일 → 7일 → 14일 → 30일 뒤에 다시 나오고, 끝까지 알면 '외움'이 된다. (목록의 ✓ 로 직접 표시할 수도 있다)
    //  - 용어별 상태는 semiCbtGloss 에 저장되어 로그인 동기화에 따라간다: t[이름] = b(단계) · d(다음 복습일) · m(외움) · n(횟수) · l(마지막 시각), s[이름] = v(즐겨찾기) · l, days[날짜] = 그날 본 단어 수
    //  - 용어가 늘어나도 그대로 동작한다. 새 용어는 '새 용어'로 잡힌다. 용어 이름을 바꾸거나 나눌 때는 GL_SPLIT 에 적어야 기록이 이어진다.
    // =====================================================
    const GM_KEY = 'semiCbtGloss', GM_DAYS = [1, 3, 7, 14, 30], GL_VIEW = 'semiCbtGlView';
    // 한 줄에 묶여 있던 옛 용어 → 나눈 용어 (예전 암기 기록을 새 이름으로 옮긴다)
    const GL_SPLIT = {"건식·습식 산화":["건식 산화","습식 산화"],"이방성·등방성":["이방성","등방성"],"리던던시·리페어":["리던던시","리페어"],"소스·드레인":["소스","드레인"],"칩과 다이":["다이"],"팹리스·파운드리·IDM":["팹리스","파운드리","IDM"],"CPU·GPU":["CPU","GPU"],"n형·p형 반도체":["n형 반도체","p형 반도체"],"전도대·가전자대":["전도대","가전자대"],"순방향·역방향 바이어스":["순방향 바이어스","역방향 바이어스"],"포지티브·네거티브 PR":["포지티브 PR","네거티브 PR"],"FEOL·BEOL":["FEOL","BEOL"],"기생 저항·용량":["기생 저항","기생 용량"],"솔더볼·BGA":["솔더볼","BGA"],"WLP·팬아웃":["WLP","FOWLP"],"NMOS·PMOS":["NMOS","PMOS"],"선형·포화 영역":["선형 영역","포화 영역"],"Ion·Ioff":["Ion","Ioff"],"동적·정적 전력":["동적 전력","정적 전력"],"워드라인·비트라인":["워드라인","비트라인"],"MLC·TLC·QLC":["MLC","TLC","QLC"],"플로팅 게이트·전하 트랩":["플로팅 게이트","전하 트랩"],"블록·페이지":["블록","페이지"],"프로그램·소거":["프로그램","소거"],"대역폭·지연시간":["대역폭","지연시간"],"DDR·LPDDR":["DDR","LPDDR"],"NPU·AI 가속기":["NPU","AI 가속기"],"2.5D·3D 패키징":["2.5D 패키징","3D 패키징"],"SiP·SoC":["SiP","SoC"],"휘발성·비휘발성":["휘발성 메모리","비휘발성 메모리"]};
    let gmState = { t: {} }, gmSess = null, gmDir = 'td';
    function gmMigrate(st) {
      Object.keys(GL_SPLIT).forEach(old => ['t', 's'].forEach(k => {
        const m = st[k]; if (!m || !m[old]) return;
        GL_SPLIT[old].forEach(n => { if (!m[n]) m[n] = Object.assign({}, m[old]); });
        delete m[old];
      }));
      return st;
    }
    try { const sv = JSON.parse(localStorage.getItem(GM_KEY)); if (sv && sv.t && typeof sv.t === 'object') gmState = gmMigrate(sv); } catch (e) {}
    try { if (localStorage.getItem('semiCbtGlossDir') === 'dt') gmDir = 'dt'; } catch (e) {}
    try { const v = JSON.parse(localStorage.getItem(GL_VIEW)); if (v) { if (v.hide === 'd' || v.hide === 't') glHide = v.hide; if (v.sort === 'abc' || v.sort === 'shuf') glSort = v.sort; } } catch (e) {}
    const gmAddDays = (ds, k) => { const [y, m, d] = ds.split('-').map(Number); return dateStr(new Date(y, m - 1, d + k)); };
    function gmSave() { try { localStorage.setItem(GM_KEY, JSON.stringify(gmState)); } catch (e) {} }
    const gmSt = (i) => gmState.t[glData.terms[i].t];
    const gmLimit = () => stGet().gmN > 0 ? stGet().gmN : (glPos().p === 'list' ? 40 : 20);   // 묶음 하나는 통째로, 넓은 범위는 20개씩
    const gmShuf = (a) => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
    const gmIsDue = (i, today) => { const s = gmSt(i); return !!(s && !s.m && (s.d || today) <= today); };
    const gmIsWeak = (i) => { const s = gmSt(i); return !!(s && !s.m && s.b === 0); };
    const gmLevel = (i) => { const s = gmSt(i); return !s ? 0 : s.m ? GM_DAYS.length : Math.max(0, s.b); };
    const gmDots = (i) => `<span class="gm-dots" role="img" aria-label="기억 단계 ${gmLevel(i)}/${GM_DAYS.length}">${GM_DAYS.map((_, k) => `<i${k < gmLevel(i) ? ' class="on"' : ''}></i>`).join('')}</span>`;
    // 채점 버튼 아래에 적는 다음 복습 시점. gmGrade 와 같은 규칙이다
    function gmWhen(i, known) {
      if (!known) return '내일';
      const s = gmSt(i), today = dateStr();
      if (!s || s.b <= 0) return `${GM_DAYS[1]}일 뒤`;
      if (s.m || (s.b + 1 >= GM_DAYS.length && (s.d || today) <= today)) return '외움 완료';
      if ((s.d || today) <= today) return `${GM_DAYS[s.b + 1]}일 뒤`;
      const [y, m, d] = s.d.split('-').map(Number), [ty, tm, td] = today.split('-').map(Number);
      return `${Math.round((new Date(y, m - 1, d) - new Date(ty, tm - 1, td)) / 864e5)}일 뒤`;
    }
    // 뜻 → 용어 카드의 힌트: 한글은 초성, 영문 낱말은 첫 글자만
    function gmInitials(name) {
      const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
      return name.replace(/[A-Za-z][A-Za-z0-9]*/g, w => w[0] + '○'.repeat(w.length - 1))
        .replace(/[가-힣]/g, c => CHO[Math.floor((c.charCodeAt(0) - 0xAC00) / 588)]);
    }
    function gmHint(e) {
      e.stopPropagation(); const S = gmSess; if (!S) return;
      const b = e.currentTarget; b.textContent = gmInitials(glName(glData.terms[S.list[S.i]])); b.classList.add('open'); b.setAttribute('data-noi18n', '');
    }
    function gmPick(kind, idx) {
      const today = dateStr();
      const due = () => idx.filter(i => gmIsDue(i, today)).sort((a, b) => (gmSt(a).d || '').localeCompare(gmSt(b).d || '')).slice(0, 20);
      const fresh = () => idx.filter(i => !gmSt(i)).slice(0, 10);
      if (kind === 'today') return gmShuf(due()).concat(fresh());   // 복습 먼저, 그다음 새 용어
      if (kind === 'weak') return gmShuf(idx.filter(gmIsWeak)).slice(0, 20);
      if (kind === 'quiz') {
        const first = gmShuf(due()), news = gmShuf(idx.filter(i => !gmSt(i))), rest = gmShuf(idx.slice());
        return [...new Set(first.concat(news, rest))].slice(0, 10);
      }
      // 아직 못 외운 것부터 담고, 그 안에서 순서를 섞는다
      return gmShuf(gmShuf(idx.slice()).sort((a, b) => glDone(a) - glDone(b)).slice(0, gmLimit()));
    }
    const GM_LABEL = { today: '오늘 학습', weak: '헷갈린 것', mix: '카드 학습', quiz: '4지선다 퀴즈' };
    function gmStart(kind, list) {
      if (!glData) return;
      list = list || gmPick(kind, glList()); if (!list.length) return;
      gmSess = { kind, list, i: 0, flip: false, known: 0, missed: [], res: [], done: false, pick: null, opts: null };
      const x = glPos(); if (!x.study) glPush({ ...x, sheet: undefined, study: 1 });   // 뒤로가기를 누르면 학습만 끝난다
      glRender();
    }
    function gmExit() { gmSess = null; if (glPos().study && prevNav()) history.back(); else { glSetPos({ ...glPos(), study: undefined }); glRender(); } }
    function gmFlip() { if (!gmSess || gmSess.done || gmSess.flip || gmSess.kind === 'quiz') return; gmSess.flip = true; gmSess.turn = true; glRender(); gmSess.turn = false; }
    function gmSetDir(d) { gmDir = d; try { localStorage.setItem('semiCbtGlossDir', d); } catch (e) {} glRender(); }
    function gmGrade(i, known) {
      const S = gmSess, key = glData.terms[i].t, today = dateStr(), s = gmState.t[key] || (gmState.t[key] = { b: -1, d: null, m: 0, n: 0, l: 0 });
      S.res[S.i] = known;
      if (!known) { s.b = 0; s.d = gmAddDays(today, GM_DAYS[0]); s.m = 0; S.missed.push(i); }
      else {
        S.known++;
        if (s.b < 0 || s.b === 0) { s.b = 1; s.d = gmAddDays(today, GM_DAYS[1]); }              // 처음 알았거나, 헷갈렸다가 이번에 맞힘
        else if (!s.m && (s.d || today) <= today) { const nb = s.b + 1; if (nb >= GM_DAYS.length) { s.m = 1; s.b = GM_DAYS.length; s.d = null; } else { s.b = nb; s.d = gmAddDays(today, GM_DAYS[nb]); } }
      }
      const D = gmState.days || (gmState.days = {});
      if (!s.l || dateStr(new Date(s.l)) !== today) D[today] = (D[today] || 0) + 1;   // 하루에 본 단어 수 (같은 단어는 한 번)
      Object.keys(D).sort().slice(0, -60).forEach(k => delete D[k]);
      s.n++; s.l = Date.now(); gmSave();
    }
    function gmNext() {
      const S = gmSess; if (!S || S.done) return;
      S.i++; S.flip = false; S.pick = null; S.opts = null; if (S.i >= S.list.length) S.done = true;
      glRender();
    }
    function gmAnswer(known) {
      const S = gmSess; if (!S || S.done || !S.flip || S.kind === 'quiz') return;
      gmGrade(S.list[S.i], known); gmNext();
    }
    // 보기 4개: 정답 + 같은 소분류 → 같은 폴더 → 전체 순서로 고른 헷갈릴 만한 용어
    function gmOptions(i) {
      const T = glData.terms, t = T[i], all = T.map((x, k) => k).filter(k => k !== i && glName(T[k]) !== glName(t));
      const near = gmShuf(all.filter(k => T[k].f === t.f && T[k].s === t.s)), mid = gmShuf(all.filter(k => T[k].f === t.f && T[k].s !== t.s)), far = gmShuf(all.filter(k => T[k].f !== t.f));
      return gmShuf([i].concat(near.concat(mid, far).slice(0, 3)));
    }
    // 뜻 안에 정답 이름이 들어 있으면 가린다
    function gmMask(t) {
      return [t.t, t.t_en, t.en, ...(t.a || [])].filter(x => x && x.length > 1).sort((a, b) => b.length - a.length)
        .reduce((s, n) => s.replace(new RegExp((/^[A-Za-z]/.test(n) ? '\\b' : '') + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (/[A-Za-z]$/.test(n) ? '(?![A-Za-z])' : ''), 'gi'), '○○'), t.d);
    }
    function gmQuizPick(k) {
      const S = gmSess; if (!S || S.done || S.kind !== 'quiz' || S.pick != null || !S.opts || S.opts[k] == null) return;
      S.pick = S.opts[k]; gmGrade(S.list[S.i], S.pick === S.list[S.i]); glRender();
      const n = document.getElementById('gmNext'); if (n) n.scrollIntoView({ block: 'nearest' });
    }
    function gmStarNow() {   // 카드를 다시 그리지 않고 별만 바꾼다
      const S = gmSess; if (!S || S.done) return; const i = S.list[S.i]; glToggleStar(i);
      const b = document.querySelector('#glStage .gl-star'); if (b) { b.textContent = glStarred(i) ? '★' : '☆'; b.setAttribute('aria-pressed', glStarred(i)); }
    }
    function gmRender() {
      const stage = glLayer('glStage'), S = gmSess, T = glData.terms;
      const bar = (count) => `<div class="gm-top"><button type="button" class="gm-x" onclick="gmExit()" aria-label="그만하기">✕</button><span class="gm-steps">${S.list.map((_, k) => `<i class="${S.res[k] === true ? 'ok' : S.res[k] === false ? 'no' : !S.done && k === S.i ? 'now' : ''}"></i>`).join('')}</span><span>${count}</span></div>`;
      const frame = (top, mid, foot) => { stage.innerHTML = `<div class="gm-in">${top}<div class="gm-mid">${mid}</div><div class="gm-foot">${foot}</div></div>`; };
      if (S.done) {
        const n = S.list.length, miss = S.missed.map(i => T[i]), pct = Math.round(S.known / n * 100), A = gmActivity();
        const first = !S.shown; S.shown = true;   // 같은 결과를 다시 그릴 때는 효과를 되풀이하지 않는다
        const cu = v => `<b data-cu="${v}">${first ? 0 : v}</b>`;
        const stat = (k, ic, v, label, d) => `<div class="${k}" style="--d:${d}s">${iconHTML(ic)}${cu(v)}<small>${label}</small></div>`;
        frame(bar(`${n} / ${n}`),
          `<div class="gm-res${first ? ' play' : ''}${miss.length ? '' : ' perfect'}">
            <div class="gm-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="53"/>${pct ? `<circle class="fg" cx="60" cy="60" r="53" pathLength="100" style="--p:${pct}"/>` : ''}</svg>
              <div class="gm-score">${cu(S.known)}<span>/ ${n}</span></div><i class="gm-badge">${iconHTML(miss.length ? 'check' : 'trophy')}</i></div>
            <h4>${!miss.length ? '완벽해요!' : pct >= 70 ? '잘했어요!' : '수고했어요!'}</h4><small class="gm-kind">${GM_LABEL[S.kind]} 끝!</small>
            <div class="gm-stats">${stat('ok', 'check', S.known, '맞힌 단어', .5)}${stat('no', 'help', miss.length, '다시 볼 단어', .62)}${stat('fire', 'flame', A.streak, '연속 학습일', .74)}</div>
            <div class="gh-week" data-noi18n>${A.week.map(w => `<span class="${w.on ? 'on' : ''}${w.now ? ' now' : ''}"><i>${w.on ? '✓' : ''}</i><em>${w.name}</em></span>`).join('')}</div>
            <p>${miss.length ? `헷갈린 용어 ${miss.length}개는 내일 다시 나와요.` : '전부 알고 있었어요! 간격을 늘려서 다시 나와요.'}</p></div>
          ${miss.length ? `<div class="gm-miss"><h4>헷갈린 용어</h4>${miss.map(t => `<div><b>${escH(glName(t))}</b><span>${escH(t.d)}</span></div>`).join('')}</div>` : ''}`,
          `${miss.length ? `<button type="button" class="gl-btn primary" onclick="gmStart('weak', gmSess.missed.slice())">헷갈린 ${miss.length}개 바로 다시</button>` : ''}<button type="button" class="gl-btn ${miss.length ? 'ghost' : 'primary'}" onclick="gmExit()">단어장으로</button>`);
        if (first) { runCountUps(stage); if (pct >= 80) setTimeout(() => { if (gmSess === S) confetti(); }, 700); }
        return;
      }
      const i = S.list[S.i], t = T[i], quiz = S.kind === 'quiz', td = gmDir === 'td', star = glStarred(i);
      const top = bar(`${S.i + 1} / ${S.list.length}`);
      const starBtn = `<button type="button" class="gl-star" onclick="gmStarNow()" aria-pressed="${star}" aria-label="즐겨찾기">${star ? '★' : '☆'}</button>`;
      const more = `${glDetail(t, false)}${glTheoryBtn(t)}`;
      if (quiz) {
        if (!S.opts) S.opts = gmOptions(i);
        const picked = S.pick != null;
        frame(top, `<div class="gm-dir"><span class="gm-hint">이 설명에 해당하는 용어는?</span>${starBtn}</div>
          <div class="gm-face quiz"><div class="gm-def">${escH(picked ? t.d : gmMask(t))}</div></div>
          <div class="gm-opts">${S.opts.map((k, n) => `<button type="button" class="${picked ? (k === i ? 'ok' : k === S.pick ? 'no' : 'off') : ''}" onclick="gmQuizPick(${n})" ${picked ? 'disabled' : ''}><i>${picked && k === i ? '✓' : picked && k === S.pick ? '✕' : n + 1}</i><span>${escH(glName(T[k]))}</span></button>`).join('')}</div>
          ${picked ? `<div class="gm-ans">${S.pick !== i ? `<div class="gm-chosen"><small>고른 답</small><b>${escH(glName(T[S.pick]))}</b><p>${escH(T[S.pick].d)}</p></div>` : ''}${more}</div>` : ''}`,
          picked ? `<button type="button" class="gl-btn primary" id="gmNext" onclick="gmNext()">${S.i + 1 < S.list.length ? '다음 문제' : '결과 보기'}</button>` : '');
        return;
      }
      // 카드 머리: 분야 아이콘·경로와 이 단어의 상태. 카드 색은 첫 화면의 분야 색과 같다
      const n = glData.folders.findIndex(f => f.name === t.f), c = `c${Math.max(0, n) % 5}`;
      const state = !gmSt(i) ? '처음 보는 단어' : gmIsWeak(i) ? '헷갈린 단어' : '복습';
      const dots = gmSt(i) ? gmDots(i) : '';
      const path = `<div class="gm-head"><span class="gl-ic ${c}">${escH((glData.folders[n] || {}).icon || '📁')}</span><span class="gm-path"><span>${escH(t.f)}</span><b>${escH(t.s)}</b></span><span class="gm-tags"><span class="gm-state">${state}</span>${dots}</span></div>`;
      const deck = S.i + 1 < S.list.length ? ' deck' : '';   // 남은 카드가 있으면 뒤에 겹쳐 보인다
      const word = `<div class="gm-term">${escH(glName(t))}</div>${t.en ? `<div class="gm-en">${escH(t.en)}</div>` : ''}`;
      const front = td ? word : `<div class="gm-hint">이 설명에 해당하는 용어는?</div><div class="gm-def">${escH(gmMask(t))}</div><button type="button" class="gm-cho" onclick="gmHint(event)">초성 힌트</button>`;
      const face = S.flip
        ? `<div class="gm-face card back ${c}${deck}${S.turn ? ' turn' : ''}">${path}${word}<div class="gm-def">${escH(t.d)}</div><div class="gm-more">${more}</div></div>`
        : `<div class="gm-face card ${c}${deck}" role="button" tabindex="0" onclick="gmFlip()">${path}${front}<div class="gm-hint tap">눌러서 정답 보기</div></div>`;
      frame(top, `<div class="gm-dir"><span class="gm-seg"><button type="button" class="${td ? 'on' : ''}" onclick="gmSetDir('td')">용어 → 뜻</button><button type="button" class="${td ? '' : 'on'}" onclick="gmSetDir('dt')">뜻 → 용어</button></span>${starBtn}</div><div id="gmSwipe">${face}</div>`,
        S.flip ? `<p class="gm-swipehint">카드를 왼쪽으로 밀면 알아요, 오른쪽으로 밀면 헷갈려요</p><div class="gm-btns"><button type="button" class="no" onclick="gmAnswer(false)"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg><em>헷갈려요</em></span><small>${gmWhen(i, false)}</small></button><button type="button" class="ok" onclick="gmAnswer(true)"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg><em>알아요</em></span><small>${gmWhen(i, true)}</small></button></div>` : `<button type="button" class="gl-btn primary" onclick="gmFlip()">정답 보기</button>`);
    }
    // 정답을 본 카드는 좌우로 밀어서 채점한다(세로로 움직이면 스크롤)
    (() => {
      let st = null;
      const reset = () => { if (st) { st.el.style.transform = ''; st.el.classList.remove('yes', 'nope'); st = null; } };
      document.addEventListener('touchstart', (e) => {
        st = null; if (e.touches.length !== 1 || !e.target.closest) return;
        const el = e.target.closest('#gmSwipe');
        if (el && gmSess && gmSess.flip) st = { el, x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0, on: false };
      }, { passive: true });
      document.addEventListener('touchmove', (e) => {
        if (!st) return;
        const dx = e.touches[0].clientX - st.x, dy = e.touches[0].clientY - st.y;
        if (!st.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { st = null; return; } if (Math.abs(dx) < 12) return; st.on = true; }
        st.d = dx; st.el.style.transform = `translateX(${dx}px) rotate(${dx / 40}deg)`; st.el.classList.toggle('yes', dx < -70); st.el.classList.toggle('nope', dx > 70);
      }, { passive: true });
      document.addEventListener('touchend', () => {
        if (!st) return; const { d, on } = st; reset(); if (!on) return;
        if (Math.abs(d) > 70) gmAnswer(d < 0);
      });
      document.addEventListener('touchcancel', reset);
    })();
    document.addEventListener('keydown', (e) => {
      if (currentViewId !== 'view-glossary' || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
      const onButton = (e.key === ' ' || e.key === 'Enter') && e.target && e.target.tagName === 'BUTTON';
      if (!gmSess) {
        if (glPos().sheet == null) return;
        if (e.key === 'Escape') glCloseSheet(); else if (e.key === 'ArrowLeft') glStep(-1); else if (e.key === 'ArrowRight') glStep(1);
        return;
      }
      if (e.key === 'Escape') { gmExit(); return; }
      if (gmSess.done || onButton) return;
      if (gmSess.kind === 'quiz') {
        if (gmSess.pick == null) { if (/^[1-4]$/.test(e.key)) gmQuizPick(+e.key - 1); }
        else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); gmNext(); }
        return;
      }
      if (!gmSess.flip) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); gmFlip(); } return; }
      if (e.key === 'ArrowLeft' || e.key === '1') gmAnswer(true); else if (e.key === 'ArrowRight' || e.key === '2') gmAnswer(false);
    });
    let fjRz = null; window.addEventListener('resize', () => { clearTimeout(fjRz); fjRz = setTimeout(() => { if (currentViewId === 'view-flow') fjLockH(); }, 150); });
    document.addEventListener('keydown', (e) => {
      if (currentViewId !== 'view-flow' || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
      if (e.key === 'ArrowRight') fjStep(1); else if (e.key === 'ArrowLeft') fjStep(-1);
    });

    ['view-setup', 'view-quiz', 'view-interview', 'view-result', 'view-note', 'view-exam', 'view-search'].forEach(id => document.getElementById(id).classList.add('max-w-2xl', 'mx-auto'));
    document.getElementById('view-learning').classList.add('max-w-4xl', 'mx-auto');
    document.getElementById('view-flow').classList.add('max-w-4xl', 'mx-auto');
    document.getElementById('view-glossary').classList.add('max-w-4xl', 'mx-auto');
    document.getElementById('view-path').classList.add('max-w-4xl', 'mx-auto');
    document.getElementById('view-subjects').classList.add('max-w-4xl', 'mx-auto');
    renderResumeBanner(); updateHeaderChip();
    initApp();
    onbMaybe();   // 첫 화면 온보딩 팝업: 첫 화면이 비친 뒤가 아니라 바로 띄운다 (통계 숫자는 자료가 오면 gdLate 가 채운다)
  
