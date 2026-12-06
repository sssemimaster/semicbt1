/* 직무 성향 테스트 화면. 질문·점수는 data.js, 직무 설명은 ../data/careers.json */
(function () {
  var F = window.FIT, app = document.getElementById('app');
  var qs; try { qs = new URLSearchParams(location.search); } catch (e) { qs = new Map(); }
  var saved = null; try { saved = localStorage.getItem('lang'); } catch (e) {}
  var ql = qs.get('lang'); if (ql === 'en' || ql === 'ko') { saved = ql; try { localStorage.setItem('lang', ql); } catch (e) {} }
  var first = String((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
  var EN = saved ? saved === 'en' : (!!first && first.indexOf('ko') !== 0 && !/bot|crawl|spider|slurp|yeti|daum|naver|lighthouse|preview/i.test(navigator.userAgent));
  var T = function (p) { return p[EN ? 1 : 0]; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  document.documentElement.lang = EN ? 'en' : 'ko';

  var BLD = { design: ['설계센터', 'Design center'], rnd: ['R&D센터', 'R&D center'], fab: ['FAB · 웨이퍼 제조', 'FAB · wafer manufacturing'], hq: ['본사 사무동', 'Headquarters'], sub: ['서브팹 · 유틸리티', 'Sub-fab · utilities'], pkg: ['후공정 · 패키징·테스트', 'Back end · packaging & test'], supply: ['장비 · 소재 구역', 'Equipment & materials'], it: ['IT·데이터센터', 'IT & data center'], lab: ['분석·품질 랩', 'Analysis & quality lab'] };
  var JX = { alarm: [['알람 대응 콘솔', 'Alarm response console'], true], vac: [['진공 누설 찾기', 'Vacuum leak hunt']], log: [['인수인계 일지 쓰기', 'Shift handover log']], spc: [['SPC 관리도 운영실', 'SPC control room']], wmap: [['웨이퍼 맵 읽기', 'Reading wafer maps']], com: [['범인 장비 찾기', 'Find the culprit tool']], hld: [['이상 로트 처리', 'Handling suspect lots']], wave: [['파형 디버거', 'Waveform debugger'], true], eco: [['타이밍 ECO 작업대', 'Timing ECO bench']] };
  var LAB = { etch: ['식각 장비 체험', 'Etcher lab'], photo: ['노광 장비 체험', 'Scanner lab'], ald: ['ALD 장비 체험', 'ALD tool lab'], tcb: ['TC 본더 장비 체험', 'TC bonder lab'], probe: ['프로버·테스터 장비 체험', 'Prober & tester lab'], met: ['계측(CD-SEM) 장비 체험', 'CD-SEM lab'], insp: ['결함 검사 장비 체험', 'Defect inspection lab'], pvd: ['PVD 장비 체험', 'PVD tool lab'], cmp: ['CMP 장비 체험', 'CMP tool lab'] };
  // 직무 → 이 사이트에서 이어서 해 볼 것 (실제 업무와 가까운 것만)
  var TRY = { eq: ['jx:alarm', 'jx:vac', 'jx:log'], cs: ['jx:alarm', 'jx:vac'], install: ['jx:vac'], eqrd: ['jx:vac', 'lab:pvd'], fae: ['lab:etch', 'jx:alarm'], pe: ['jx:spc', 'jx:hld', 'jx:alarm'], yield: ['jx:wmap', 'jx:com'], qa: ['jx:hld', 'jx:spc'], data: ['jx:spc', 'jx:com'], fa: ['jx:wmap', 'lab:insp'], metro: ['lab:met', 'lab:insp'], procdev: ['lab:etch', 'lab:ald'], devdev: ['lab:ald'], pi: ['lab:etch', 'lab:cmp'], mask: ['lab:photo'], pkgmfg: ['lab:tcb'], adv: ['lab:tcb'], pkgdev: ['lab:tcb'], test: ['lab:probe', 'jx:wmap'], dv: ['jx:wave'], rtl: ['jx:wave', 'jx:eco'], pd: ['jx:eco'], dft: ['jx:wave'] };

  var jobs = {}, answers = [], at = 0, busy = false, loading = null;
  var N = F.Q.length;

  // 영어 직무 설명은 원문이 바뀌지 않은 것만 덮어쓴다 (i18n.js 와 같은 방식)
  function hash(x) { var s = JSON.stringify(['name', 'one', 'todo', 'flow', 'know', 'ask'].map(function (f) { return x[f] === undefined ? null : x[f]; })), h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  function load() {
    if (loading) return loading;
    var get = function (u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
    loading = Promise.all([get('../data/careers.json'), EN ? get('../data/en/careers.json').catch(function () { return []; }) : []]).then(function (a) {
      var en = {}; a[1].forEach(function (x) { en[x.id] = x; });
      a[0].forEach(function (j) { var e = en[j.id]; jobs[j.id] = e && e._h === hash(j) ? Object.assign({}, j, e, { id: j.id, building: j.building }) : j; });
    }).catch(function (e) { loading = null; throw e; });
    return loading;
  }
  function track(name, extra) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, extra || {})); } catch (e) {} }
  var toastT; function toast(s) { var t = document.getElementById('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  function show(html) { app.innerHTML = '<div class="in" style="flex:1;display:flex;flex-direction:column">' + html + '</div>'; window.scrollTo(0, 0); }
  function setUrl(params, push) { try { history[push ? 'pushState' : 'replaceState']({}, '', location.pathname + (params ? '?' + params : '')); } catch (e) {} }
  function fail() { show('<p class="lead" style="margin-top:3rem;text-align:center">' + T(['직무 정보를 불러오지 못했어요.', 'Could not load job data.']) + '</p><div class="bottom"><button type="button" class="btn line" data-a="retry">' + T(['다시 시도', 'Try again']) + '</button></div>'); }

  function waferSvg() {
    var cols = ['#6366f1', '#818cf8', '#8b5cf6', '#14b8a6', '#f59e0b'], o = '', n = 0, s = 22;
    for (var y = 0; y < 9; y++) for (var x = 0; x < 9; x++) {
      var cx = 11 + x * s + s / 2, cy = 11 + y * s + s / 2; if (Math.hypot(cx - 110, cy - 110) > 90) continue;
      var on = (x * 7 + y * 5) % 4 === 0; n++;
      o += '<rect class="die' + (on ? ' on' : '') + '" x="' + (cx - 9.5) + '" y="' + (cy - 9.5) + '" width="19" height="19" rx="3"' + (on ? ' style="--c:' + cols[n % cols.length] + ';animation-delay:' + ((n * 0.37) % 4.8).toFixed(2) + 's"' : '') + '/>';
    }
    return '<svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="104" fill="var(--card)" stroke="var(--line)" stroke-width="2"/>' + o + '<path d="M101 214l9-7 9 7z" fill="var(--bg)"/></svg>';
  }

  function intro(friend) {
    var j = friend && jobs[friend];
    show('<p class="eyebrow">JOB FIT TEST</p><h1>' + T(['나에게 맞는<br>반도체 직무는?', 'Which chip industry<br>job suits you?']) + '</h1>' +
      '<p class="lead">' + T(['10문항에 답하면 41개 직무 가운데 어울리는 직무를 추천해요. 1분이면 끝나요.', 'Answer 10 questions and get a match from 41 jobs. It takes about a minute.']) + '</p>' +
      '<div class="mid">' + (j ? '<div class="hero small">' + waferSvg() + '</div><div class="friend"><small>' + T(['공유받은 결과', 'Shared result']) + '</small><b>' + esc(j.name) + '</b><p>' + esc(j.one) + '</p></div>'
         : '<div class="hero">' + waferSvg() + '</div><div class="chips">' + [['설계', 'Design'], ['공정', 'Process'], ['장비', 'Equipment'], ['패키징', 'Packaging'], ['품질·분석', 'Quality'], ['SW·데이터', 'SW & data']].map(function (c) { return '<span>' + T(c) + '</span>'; }).join('') + '</div>') +
      '</div><div class="bottom"><button type="button" class="btn main" data-a="start">' + (j ? T(['나도 해보기', 'Take the test']) : T(['시작하기', 'Start'])) + '</button>' +
      '<p class="note">' + T(['재미로 보는 직무 추천이에요. 심리검사나 채용 평가가 아니에요.', 'A just-for-fun suggestion, not a psychological or hiring assessment.']) + '</p></div>');
  }

  function question() {
    var q = F.Q[at], many = q.o.length > 4, two = many && q.cols !== 1;
    var prog = ''; for (var i = 0; i < N; i++) prog += '<i class="' + (i < at ? 'on' : i === at ? 'now' : '') + '"></i>';
    show('<div class="prog" aria-hidden="true">' + prog + '</div><div class="mid"><p class="count">' + (at + 1) + ' / ' + N + '</p><h1 class="q">' + esc(T(q.q)) + '</h1>' +
      '<div class="opts' + (many ? ' many' : '') + (two ? ' two' : '') + '">' + q.o.map(function (o, i) { return '<button type="button" class="opt' + (answers[at] === i ? ' sel' : '') + '" data-a="pick" data-i="' + i + '">' + esc(T(o[0])) + '</button>'; }).join('') + '</div></div>' +
      '<button type="button" class="back" data-a="prev">← ' + (at ? T(['이전 질문', 'Previous']) : T(['처음으로', 'Start over'])) + '</button>');
    busy = false;
  }

  function radar(me) {
    var keys = Object.keys(F.TRAITS), cx = 150, cy = 120, R = 84, o = '';
    var pt = function (i, r) { var a = -Math.PI / 2 + i / keys.length * Math.PI * 2; return [(cx + Math.cos(a) * r).toFixed(1), (cy + Math.sin(a) * r).toFixed(1)]; };
    [1, .66, .33].forEach(function (f) { o += '<polygon class="g" points="' + keys.map(function (_, i) { return pt(i, R * f).join(','); }).join(' ') + '"/>'; });
    keys.forEach(function (k, i) {
      var e = pt(i, R), l = pt(i, R + 15), anchor = Math.abs(l[0] - cx) < 5 ? 'middle' : l[0] > cx ? 'start' : 'end';
      o += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '"/><text x="' + l[0] + '" y="' + (+l[1] + 4) + '" text-anchor="' + anchor + '">' + T(F.TRAITS[k]) + '</text>';
    });
    o += '<polygon class="me" points="' + keys.map(function (k, i) { return pt(i, R * (.08 + .92 * me[k])).join(','); }).join(' ') + '"/>';
    return '<svg class="radar" viewBox="-16 0 332 240" role="img" aria-label="' + T(['내 성향 그래프', 'My trait chart']) + '">' + o + '</svg>';
  }
  var topTraits = function (r) { return Object.keys(F.TRAITS).filter(function (k) { return r.raw[k] > 0; }).sort(function (a, b) { return r.raw[b] - r.raw[a]; }).slice(0, 2); };
  function cardWafer() {
    var o = '<circle cx="60" cy="60" r="56" fill="none" stroke="#a5b4fc" stroke-width="1.5"/>';
    for (var y = 0; y < 7; y++) for (var x = 0; x < 7; x++) if (Math.hypot(x - 3, y - 3) < 3.3) o += '<rect x="' + (14 + x * 13.5) + '" y="' + (14 + y * 13.5) + '" width="11" height="11" rx="2" fill="#a5b4fc" opacity="' + ((x * 3 + y * 5) % 7 < 2 ? .9 : .28) + '"/>';
    return '<svg class="wf" viewBox="0 0 120 120" aria-hidden="true">' + o + '</svg>';
  }

  // 긴 괄호 설명은 아랫줄에 작게 나눠 적는다
  var split = function (n) { var m = /^(.*?)\s*\(([^()]{4,})\)$/.exec(n); return m ? [m[1], m[2]] : [n, '']; };
  var title = function (n) { var p = split(n); return esc(p[0]) + (p[1] ? '<small>' + esc(p[1]) + '</small>' : ''); };

  function result() {
    var r = F.score(answers), id = r.rank[0].id, j = jobs[id], tr = topTraits(r);
    var jobRow = function (x) { var o = jobs[x.id]; return '<a class="next" href="../?job=' + x.id + '"><span><b>' + esc(o.name) + '</b><small>' + esc(T(BLD[o.building])) + '</small></span><i>›</i></a>'; };
    var tries = (TRY[id] || []).map(function (s) {
      var p = s.split(':'), jx = p[0] === 'jx', name = jx ? T(JX[p[1]][0]) : T(LAB[p[1]]);
      return '<a class="next" href="../?' + p[0] + '=' + p[1] + '"><span><b>' + esc(name) + (jx && JX[p[1]][1] ? '<em>' + T(['무료', 'Free']) + '</em>' : '') + '</b><small>' + (jx ? T(['직무 체험', 'Job experience']) : T(['장비 체험', 'Equipment lab'])) + '</small></span><i>›</i></a>';
    }).join('');
    show('<div class="card">' + cardWafer() + '<p class="eyebrow">' + T(['내 추천 직무', 'YOUR MATCH']) + '</p><h1>' + title(j.name) + '</h1><span class="bld">' + esc(T(BLD[j.building])) + '</span><p>' + esc(j.one) + '</p></div>' +
      '<section class="box"><h2>' + T(['내가 고른 답으로 본 성향', 'Traits from your answers']) + '</h2>' + radar(r.me) + '<ul class="why">' + tr.map(function (k) { return '<li><b>' + T(F.TRAITS[k]) + '</b>' + esc(EN ? F.TRAITS[k][3] : F.TRAITS[k][2]) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="box"><h2>' + T(['실제로 하는 일', 'What the job actually does']) + '</h2><ul class="dots">' + j.todo.slice(0, 3).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="box"><h2>' + T(['함께 어울리는 직무', 'Other good matches']) + '</h2>' + jobRow(r.rank[1]) + jobRow(r.rank[2]) + '</section>' +
      (j.ask && j.ask.length ? '<section class="box"><h2>' + T(['면접에서는 이렇게 물어볼 수 있어요', 'An interview might ask']) + '</h2><ul class="dots">' + j.ask.slice(0, 2).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>' : '') +
      (tries ? '<section class="box"><h2>' + T(['직접 해 보기', 'Try it yourself']) + '</h2>' + tries + '</section>' : '') +
      '<div class="acts"><a class="btn main" href="../?job=' + id + '">' + T(['직무 지도에서 자세히 보기', 'See it on the career map']) + '</a>' +
      '<div class="pair"><button type="button" class="btn line" data-a="share">' + T(['결과 공유', 'Share']) + '</button><button type="button" class="btn line" data-a="image">' + T(['이미지 저장', 'Save image']) + '</button></div>' +
      '<button type="button" class="btn line" data-a="again">' + T(['다시 해보기', 'Retake']) + '</button></div>' +
      '<p class="note">' + T(['재미로 보는 직무 추천이에요. 심리검사나 채용 평가가 아니에요. 직무 이름과 하는 일은 회사마다 다를 수 있어요.', 'A just-for-fun suggestion, not a psychological or hiring assessment. Job titles and duties differ between companies.']) + '</p>');
  }

  // ===== 공유 =====
  function shareUrl(id) { return location.origin + location.pathname.replace(/index\.html$/, '') + '?r=' + id + (EN ? '&lang=en' : ''); }
  function share() {
    var id = F.score(answers).rank[0].id, url = shareUrl(id);
    var text = EN ? 'My chip industry job match: ' + jobs[id].name : '나의 반도체 추천 직무는 ‘' + jobs[id].name + '’';
    track('job_test_share', { job: id });
    var copy = function () {
      var done = function () { toast(T(['링크를 복사했어요', 'Link copied'])); }, no = function () { toast(url); };
      if (navigator.clipboard) navigator.clipboard.writeText(text + '\n' + url).then(done, no); else no();
    };
    if (navigator.share) navigator.share({ title: document.title, text: text, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); }); else copy();
  }
  function wrap(c, text, x, y, w, lh, max) {
    var words = EN ? text.split(/(\s+)/) : text.split(/(\s+)/), line = '', n = 0;
    for (var i = 0; i < words.length; i++) {
      var next = line + words[i];
      if (c.measureText(next).width > w && line.trim()) { c.fillText(line.trim(), x, y); y += lh; line = words[i]; if (++n >= max - 1) { line = words.slice(i).join(''); break; } } else line = next;
    }
    while (c.measureText(line).width > w && line.length > 2) line = line.slice(0, -2) + '…';
    if (line.trim()) { c.fillText(line.trim(), x, y); y += lh; }
    return y;
  }
  function draw() {
    var r = F.score(answers), j = jobs[r.rank[0].id], cv = document.createElement('canvas'), c = cv.getContext('2d'), W = 1080, H = 1350;
    cv.width = W; cv.height = H;
    var font = function (w, s) { c.font = w + ' ' + s + "px 'IBM Plex Sans KR', sans-serif"; };
    var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#171447'); g.addColorStop(1, '#3730a3'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (var y = 0; y < 9; y++) for (var x = 0; x < 9; x++) if (Math.hypot(x - 4, y - 4) < 4.4) { c.fillStyle = 'rgba(165,180,252,' + ((x * 3 + y * 5) % 7 < 2 ? .42 : .13) + ')'; c.fillRect(760 + x * 46, -60 + y * 46, 38, 38); }
    c.fillStyle = '#c7d2fe'; font(700, 32); c.fillText(T(['반도체 직무 성향 테스트', 'Chip industry job fit test']), 80, 170);
    c.fillStyle = '#a5b4fc'; font(600, 34); c.fillText(T(['내 추천 직무', 'My match']), 80, 300);
    var nm = split(j.name);
    c.fillStyle = '#fff'; font(700, 82); var yy = wrap(c, nm[0], 80, 395, 920, 98, 2);
    if (nm[1]) { c.fillStyle = '#e0e7ff'; font(600, 40); yy = wrap(c, nm[1], 80, yy - 28, 920, 52, 1) + 30; }
    c.fillStyle = '#c7d2fe'; font(600, 32); c.fillText(T(BLD[j.building]), 80, yy + 2);
    c.fillStyle = '#e0e7ff'; font(400, 36); wrap(c, j.one, 80, yy + 72, 920, 54, 3);
    // 성향 그래프
    var keys = Object.keys(F.TRAITS), cx = 540, cy = 960, R = 210;
    var pt = function (i, rr) { var a = -Math.PI / 2 + i / keys.length * Math.PI * 2; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; };
    var poly = function (f) { c.beginPath(); keys.forEach(function (k, i) { var p = pt(i, R * f(k)); c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.closePath(); };
    c.strokeStyle = 'rgba(199,210,254,.28)'; c.lineWidth = 2; [1, .66, .33].forEach(function (f) { poly(function () { return f; }); c.stroke(); });
    poly(function (k) { return .08 + .92 * r.me[k]; }); c.fillStyle = 'rgba(165,180,252,.42)'; c.fill(); c.strokeStyle = '#c7d2fe'; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = '#e0e7ff'; font(600, 28); c.textBaseline = 'middle';
    keys.forEach(function (k, i) { var p = pt(i, R + 34); c.textAlign = Math.abs(p[0] - cx) < 10 ? 'center' : p[0] > cx ? 'left' : 'right'; c.fillText(T(F.TRAITS[k]), p[0], p[1]); });
    c.textAlign = 'center'; c.fillStyle = '#fff'; font(700, 34); c.fillText('semicarve.com/job-test', 540, 1272);
    return cv;
  }
  function saveImage() {
    var ready = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("700 40px 'IBM Plex Sans KR'", '직무'), document.fonts.load("400 40px 'IBM Plex Sans KR'", '직무'), document.fonts.load("600 40px 'IBM Plex Sans KR'", '직무')]).catch(function () {}) : Promise.resolve();
    ready.then(function () {
      draw().toBlob(function (blob) {
        if (!blob) return toast(T(['이미지를 만들지 못했어요', 'Could not create the image']));
        track('job_test_image');
        var file; try { file = new File([blob], 'semicarve-job-test.png', { type: 'image/png' }); } catch (e) {}
        var down = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'semicarve-job-test.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast(T(['이미지를 내려받았어요', 'Image downloaded'])); };
        // 폰: 공유 창에서 사진첩 저장·메신저 전송을 고를 수 있다
        if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(function (e) { if (!e || e.name !== 'AbortError') down(); }); else down();
      }, 'image/png');
    });
  }

  // ===== 화면 이동: 결과는 ?a=답 으로 남겨, 다른 화면에 갔다 뒤로 와도 그대로 보인다 =====
  function route() {
    var p = new URLSearchParams(location.search), a = p.get('a'), r = p.get('r'), q = p.get('q');
    load().then(function () {
      if (a && a.length === N && /^[0-7]+$/.test(a) && a.split('').every(function (c, i) { return F.Q[i].o[+c]; })) { answers = a.split('').map(Number); return result(); }
      var n = q === null ? -1 : +q - 1;
      if (n >= 0 && n < N && answers.slice(0, n).length === n) { at = n; return question(); }
      if (q !== null) setUrl('', false);
      intro(r && jobs[r] ? r : null);
    }).catch(fail);
  }
  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var act = b.dataset.a;
    if (act === 'start' || act === 'again') { answers = []; at = 0; setUrl('q=1', true); track('job_test_start'); question(); }
    else if (act === 'pick') {
      if (busy) return; busy = true; answers[at] = +b.dataset.i;
      app.querySelectorAll('.opt').forEach(function (x) { x.classList.toggle('sel', x === b); });
      setTimeout(function () {
        if (at < N - 1) { at++; setUrl('q=' + (at + 1), true); question(); }
        else { setUrl('a=' + answers.join(''), false); track('job_test_done', { job: F.score(answers).rank[0].id }); result(); busy = false; }
      }, 220);
    }
    else if (act === 'prev') { if (busy) return; history.back(); }
    else if (act === 'share') share();
    else if (act === 'image') saveImage();
    else if (act === 'retry') route();
  });
  window.addEventListener('popstate', route);

  var lb = document.getElementById('langBtn'); lb.textContent = EN ? '한국어' : 'English';
  lb.addEventListener('click', function () { try { localStorage.setItem('lang', EN ? 'ko' : 'en'); } catch (e) {} var u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); });
  if (EN) { document.title = 'Chip industry job fit test - SemiSaegim'; document.getElementById('homeLink').textContent = '← SemiSaegim'; }
  route();
})();
