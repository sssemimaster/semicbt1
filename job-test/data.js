/* 직무 성향 테스트: 질문과 직무별 점수표. 화면 코드는 fit.js, 직무 설명은 ../data/careers.json 을 그대로 쓴다.
   성향 8개  F 현장 · D 데이터 · R 탐구 · L 설계 · O 관찰 · C 소통 · S 안정 · P 계획
   분야 8개  chip 회로·설계 · proc 공정·소자 · pkg 패키지·테스트 · tool 장비 · mat 소재·화학 · sw SW·데이터 · infra 시설·안전 · biz 시장·경영
   글자는 [한국어, 영어] 짝. 고치면 node scripts/check_job_test.js 로 모든 직무가 나올 수 있는지 확인한다. */
(function (g) {
  var TRAITS = {
    F: ['현장', 'Hands-on', '장비와 현장에서 직접 손대며 푸는 걸 좋아해요', 'You like solving things hands-on at the tool'],
    D: ['데이터', 'Data', '숫자와 경향에서 답을 찾는 편이에요', 'You look for answers in numbers and trends'],
    R: ['탐구', 'Research', '원리를 파고들고 바꿔 가며 실험하는 편이에요', 'You dig into principles and experiment'],
    L: ['설계', 'Design', '구조를 짜고 논리를 맞추는 일에 강해요', 'You are good at building structure and logic'],
    O: ['관찰', 'Observation', '작은 차이를 놓치지 않고 증거를 모아요', 'You catch small differences and gather evidence'],
    C: ['소통', 'Communication', '사람 사이를 잇고 설득하는 데 힘이 있어요', 'You connect people and persuade well'],
    S: ['안정', 'Reliability', '절차를 지키며 문제없이 돌아가게 하는 걸 중시해요', 'You care about keeping things running safely'],
    P: ['계획', 'Planning', '일정과 할 일을 정리해 흐름을 만들어요', 'You organise schedules and keep work flowing']
  };

  var Q = [
    { q: ['라인에서 불량이 갑자기 늘었어요. 가장 먼저 하고 싶은 일은?', 'Defects on the line suddenly rise. What do you want to do first?'], o: [
      [['장비 앞에 가서 상태를 직접 본다', 'Go to the tool and check it myself'], { F: 2 }],
      [['데이터를 뽑아 언제, 어디서 늘었는지 본다', 'Pull data to see when and where it rose'], { D: 2 }],
      [['불량 칩을 들여다보며 증거를 찾는다', 'Examine the bad chips for evidence'], { O: 2 }],
      [['담당자를 모아 상황과 할 일을 정리한다', 'Gather the owners and sort out who does what'], { C: 1, P: 1 }]] },
    { q: ['팀 과제에서 자연스럽게 맡는 역할은?', 'Which role do you naturally take in a team project?'], o: [
      [['일정과 할 일을 챙기는 사람', 'The one tracking schedule and to-dos'], { P: 2 }],
      [['직접 만들고 조립하는 사람', 'The one who builds and assembles'], { F: 2 }],
      [['자료를 파고들어 원리를 설명하는 사람', 'The one who researches and explains why'], { R: 2 }],
      [['발표하고 다른 팀과 이야기하는 사람', 'The one who presents and talks to other teams'], { C: 2 }]] },
    { q: ['더 뿌듯한 순간은?', 'Which moment feels more rewarding?'], o: [
      [['멈춘 장비가 내 손으로 다시 돌아갈 때', 'A stopped machine runs again thanks to me'], { F: 2, S: 1 }],
      [['여러 번의 실험 끝에 새 조건을 찾았을 때', 'Finding a new condition after many trials'], { R: 2 }],
      [['짠 코드나 회로가 의도대로 동작할 때', 'My code or circuit behaves as intended'], { L: 2 }],
      [['한 달 내내 사고 없이 잘 돌아갔을 때', 'A whole month runs without incidents'], { S: 2 }]] },
    { q: ['새 과제를 받았을 때 편한 방식은?', 'How do you like to tackle a new task?'], o: [
      [['절차와 규칙을 확인하고 빠짐없이 진행', 'Check the procedure and miss nothing'], { S: 2, P: 1 }],
      [['가설을 세우고 조건을 바꿔 가며 확인', 'Form a hypothesis and vary conditions'], { R: 2 }],
      [['숫자를 모아 그래프로 그려 보기', 'Collect numbers and plot them'], { D: 2 }],
      [['전체 구조를 먼저 그리고 하나씩 구현', 'Sketch the structure, then build piece by piece'], { L: 2 }]] },
    { q: ['오래 해도 덜 지치는 일은?', 'What can you do for hours without tiring?'], o: [
      [['현미경 사진을 꼼꼼히 비교하기', 'Comparing microscope images closely'], { O: 2 }],
      [['오류 하나를 끝까지 추적하기', 'Chasing one bug to the very end'], { L: 1, O: 1 }],
      [['사람을 만나 설명하고 조율하기', 'Meeting people to explain and align'], { C: 2 }],
      [['표와 계획을 깔끔하게 정리하기', 'Tidying up tables and plans'], { P: 2, D: 1 }]] },
    { q: ['끌리는 근무 모습은?', 'Which workday appeals to you?'], o: [
      [['방진복을 입고 라인을 오가기', 'Moving around the line in a cleanroom suit'], { F: 2 }],
      [['분석실에서 시료와 장비를 다루기', 'Handling samples and instruments in a lab'], { O: 1, R: 1 }],
      [['모니터 앞에서 설계하고 코딩하기', 'Designing and coding at a screen'], { L: 2 }],
      [['회의실과 고객사를 오가기', 'Moving between meetings and customers'], { C: 2 }]] },
    { q: ['문제를 설명할 때 내 강점은?', 'Your strength when explaining a problem?'], o: [
      [['근거 사진과 자료를 정확히 보여 준다', 'Showing precise evidence'], { O: 2 }],
      [['데이터로 경향을 보여 준다', 'Showing the trend with data'], { D: 2 }],
      [['상대 눈높이에 맞춰 쉽게 풀어 준다', 'Putting it in the listener’s terms'], { C: 2 }],
      [['다시 안 생기게 할 절차까지 정리한다', 'Adding steps so it never recurs'], { S: 1, P: 1 }]] },
    { q: ['가장 궁금한 질문은?', 'Which question are you most curious about?'], cols: 1, o: [
      [['칩 안의 회로는 어떻게 계산할까', 'How do circuits inside a chip compute?'], null, 'chip'],
      [['웨이퍼 위에 그렇게 작은 걸 어떻게 만들까', 'How are such tiny things made on a wafer?'], null, 'proc'],
      [['칩을 쌓고 포장하면 뭐가 달라질까', 'What changes when chips are stacked and packaged?'], null, 'pkg'],
      [['거대한 장비는 안에서 어떻게 움직일까', 'How does a huge tool work inside?'], null, 'tool'],
      [['어떤 재료와 약품이 성능을 가를까', 'Which materials and chemicals decide performance?'], null, 'mat'],
      [['공장은 어떻게 자동으로 돌아갈까', 'How does a fab run automatically?'], null, 'sw'],
      [['공장의 전기, 물, 공기는 어디서 올까', 'Where do a fab’s power, water and air come from?'], null, 'infra'],
      [['이 칩은 누가, 왜 살까', 'Who buys this chip, and why?'], null, 'biz']] },
    { q: ['더 해 보고 싶은 공부나 활동은?', 'What would you like to study or try more?'], o: [
      [['회로, 논리설계', 'Circuits and logic design'], null, 'chip'],
      [['반도체 소자와 공정', 'Devices and processes'], null, 'proc'],
      [['열, 응력, 접합 해석', 'Thermal, stress and bonding'], null, 'pkg'],
      [['기계, 전기, 제어', 'Mechanics, electrics and control'], null, 'tool'],
      [['화학, 재료 실험', 'Chemistry and materials lab'], null, 'mat'],
      [['프로그래밍, 데이터 분석', 'Programming and data analysis'], null, 'sw'],
      [['안전, 환경, 에너지', 'Safety, environment and energy'], null, 'infra'],
      [['경영, 경제, 법', 'Business, economics and law'], null, 'biz']] },
    { q: ['일에서 가장 책임지고 싶은 것은?', 'What would you most like to own at work?'], o: [
      [['칩의 성능', 'Chip performance'], null, ['chip', 'proc']],
      [['수율과 품질', 'Yield and quality'], null, ['proc', 'pkg', 'mat']],
      [['장비의 가동', 'Tool uptime'], null, ['tool']],
      [['라인의 흐름과 자동화', 'Line flow and automation'], null, ['sw']],
      [['사람과 시설의 안전', 'Safety of people and facilities'], null, ['infra']],
      [['고객과 사업 성과', 'Customers and business results'], null, ['biz']]] }
  ];

  // id 는 data/careers.json 의 직무 id. d = 분야, t = 성향
  var JOB = {
    pe: { d: { proc: 1 }, t: { D: 2, F: 1, R: 1, S: 1 } },
    eq: { d: { tool: 1, proc: .3 }, t: { F: 3, S: 2, O: 1 } },
    yield: { d: { proc: 1, pkg: .2, sw: .2 }, t: { D: 3, O: 2, R: 1 } },
    pc: { d: { biz: .6, proc: .4, sw: .3 }, t: { P: 3, D: 2, C: 1 } },
    procdev: { d: { proc: 1, mat: .4 }, t: { R: 3, F: 1, D: 1 } },
    devdev: { d: { proc: 1, chip: .4 }, t: { R: 3, L: 1, D: 1 } },
    pi: { d: { proc: 1 }, t: { R: 1, P: 2, C: 2, D: 1 } },
    tcad: { d: { proc: .8, chip: .4, sw: .4 }, t: { R: 2, L: 2, D: 1 } },
    mask: { d: { proc: .8, chip: .5 }, t: { O: 2, L: 1, S: 1, F: 1 } },
    pkgdev: { d: { pkg: 1, mat: .3 }, t: { R: 2, L: 1, O: 1 } },
    adv: { d: { pkg: 1, proc: .3 }, t: { R: 3, O: 1, F: 1 } },
    pkgmfg: { d: { pkg: 1 }, t: { F: 2, D: 1, S: 2 } },
    test: { d: { pkg: 1, chip: .4, sw: .3 }, t: { D: 2, L: 1, F: 1 } },
    fa: { d: { pkg: .5, proc: .6, mat: .3 }, t: { O: 4, R: 1 } },
    rel: { d: { pkg: .9, proc: .4, mat: .3 }, t: { S: 2, D: 1, R: 1, O: 1 } },
    qa: { d: { proc: .7, pkg: .6, mat: .3, biz: .3 }, t: { S: 3, C: 1, D: 1, P: 1 } },
    metro: { d: { proc: .6, mat: .6 }, t: { O: 3, D: 1, F: 1 } },
    facility: { d: { infra: 1, tool: .3 }, t: { S: 2, F: 2, P: 1 } },
    gas: { d: { infra: .8, mat: .8 }, t: { S: 3, F: 2 } },
    ehs: { d: { infra: 1 }, t: { S: 3, C: 2, P: 1 } },
    install: { d: { tool: 1 }, t: { F: 3, P: 1, C: 1 } },
    fae: { d: { tool: .8, proc: .5, mat: .2 }, t: { C: 3, R: 1, F: 1, D: 1 } },
    eqrd: { d: { tool: 1 }, t: { L: 2, R: 2, F: 1 } },
    matrd: { d: { mat: 1 }, t: { R: 3, O: 1 } },
    matqa: { d: { mat: 1, biz: .4 }, t: { C: 3, S: 1, O: 1 } },
    arch: { d: { chip: 1 }, t: { L: 2, P: 1, R: 1, C: 1 } },
    analog: { d: { chip: 1, proc: .2 }, t: { L: 2, R: 2, O: 1 } },
    rtl: { d: { chip: 1 }, t: { L: 6, R: 1 } },
    dv: { d: { chip: 1, sw: .3 }, t: { L: 2, O: 2, S: 1 } },
    pd: { d: { chip: 1 }, t: { L: 2, O: 1, P: 1, D: 1 } },
    dft: { d: { chip: .9, pkg: .4 }, t: { L: 2, S: 2, D: 1 } },
    fw: { d: { chip: .7, sw: .8 }, t: { L: 3, F: 1, O: 1 } },
    sf: { d: { sw: 1, tool: .2 }, t: { L: 2, P: 1, S: 1, C: 1 } },
    data: { d: { sw: 1, proc: .3 }, t: { D: 4, L: 1 } },
    itinfra: { d: { sw: .8, infra: .5 }, t: { S: 3, L: 1, P: 1 } },
    sec: { d: { sw: .8, infra: .2, biz: .2 }, t: { S: 2, O: 2, L: 1 } },
    sales: { d: { biz: 1 }, t: { C: 4, D: 1 } },
    plan: { d: { biz: 1, chip: .3 }, t: { C: 2, P: 2, D: 1 } },
    patent: { d: { biz: .8, chip: .2, proc: .2 }, t: { O: 2, R: 1, C: 1, P: 1 } },
    admin: { d: { biz: 1 }, t: { P: 3, C: 1, S: 1 } },
    cs: { d: { tool: 1 }, t: { F: 3, C: 2 } }
  };

  var KEYS = Object.keys(TRAITS), IDS = Object.keys(JOB);
  var norm = function (v) { var s = 0, k; for (k in v) s += v[k] * v[k]; return Math.sqrt(s) || 1; };

  // answers: 질문 순서대로 고른 보기 번호. 결과: 점수 높은 직무 순 + 내 성향(0~1)
  function score(answers) {
    var tr = {}, dom = {}, nd = 0;
    KEYS.forEach(function (k) { tr[k] = 0; });
    answers.forEach(function (a, i) {
      var o = Q[i] && Q[i].o[a]; if (!o) return;
      var k; if (o[1]) for (k in o[1]) tr[k] += o[1][k];
      if (o[2]) { var list = [].concat(o[2]); nd++; list.forEach(function (x) { dom[x] = (dom[x] || 0) + (list.length > 1 ? .7 : 1); }); }
    });
    var tn = norm(tr), max = 1;
    KEYS.forEach(function (k) { if (tr[k] > max) max = tr[k]; });
    var rank = IDS.map(function (id) {
      var j = JOB[id], t = 0, d = 0, k, jn = norm(j.t);
      for (k in j.t) t += j.t[k] * tr[k];
      for (k in j.d) d += j.d[k] * (dom[k] || 0);
      t = t / (tn * jn); d = nd ? d / nd : 0;
      return { id: id, s: .5 * t + .5 * d };
    }).sort(function (a, b) { return b.s - a.s || IDS.indexOf(a.id) - IDS.indexOf(b.id); });
    var me = {}; KEYS.forEach(function (k) { me[k] = tr[k] / max; });
    return { rank: rank, me: me, raw: tr };
  }

  var api = { TRAITS: TRAITS, Q: Q, JOB: JOB, score: score };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.FIT = api;
})(this);
