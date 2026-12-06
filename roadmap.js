/* 전공 로드맵: 전공 과목 → 반도체 공정 → 면접 질문
   - 화면(#view-roadmap)을 처음 열 때만 site.js 가 불러온다.
   - 문구는 [한국어, 영어] 짝으로 여기에 두고, 이 화면은 data-noi18n 으로 사전 번역에서 뺀다.
   - 이론·면접 문항은 id 로 연결해 사이트 데이터에서 제목·질문을 읽는다.
   - 다른 전공은 MAJORS 에 같은 모양으로 추가하면 전공 선택 버튼이 생긴다. */
(function () {
  const SEM = [['1학년', 'Year 1'], ['2-1', '2-1'], ['2-2', '2-2'], ['3-1', '3-1'], ['3-2', '3-2'], ['4학년', 'Year 4']];
  const SEM_LONG = [['1학년', 'year 1'], ['2학년 1학기', 'year 2, 1st term'], ['2학년 2학기', 'year 2, 2nd term'], ['3학년 1학기', 'year 3, 1st term'], ['3학년 2학기', 'year 3, 2nd term'], ['4학년', 'year 4']];
  const PROCS = [['웨이퍼', 'Wafer'], ['산화', 'Oxidation'], ['포토', 'Litho'], ['식각', 'Etch'], ['증착·이온', 'Depo·Ion'], ['배선', 'Metal'], ['테스트', 'Test'], ['패키징', 'Packaging'], ['유틸리티', 'Utility']];
  const LEVEL = [null, ['알아두기', 'Good to know'], ['중요', 'Important'], ['핵심', 'Core']];

  // s: [id, 계열, 학기(0~5), 중요도(1~3), 이름, 배우는 것, 공정, 중요도 이유, 쓰임[[어디, 설명]], 면접[이론문항 id 또는 예시 문장], 이론 id, 체험]
  const MAJORS = [{
    id: 'chem', name: ['화학공학', 'Chemical Eng.'],
    tracks: {
      a: ['열·평형', 'Thermo'], b: ['이동현상', 'Transport'], c: ['반응·소재', 'Reaction·Materials'], d: ['수학·제어·설계', 'Math·Control·Design'], e: ['안전·반도체', 'Safety·Chips']
    },
    subjects: [
      ['gchem', 'a', 0, 2, ['일반화학', 'General Chemistry'], ['산·염기, 산화·환원, 화학결합', 'Acids and bases, redox, chemical bonding'], [0, 3],
        ['세정·습식 식각의 바탕이에요', 'The base for cleaning and wet etching'],
        [[['세정', 'Cleaning'], ['RCA 세정에서 파티클, 유기물, 금속 오염을 약품으로 떼어 내요', 'RCA cleaning uses chemicals to remove particles, organics and metal contamination']],
          [['습식 식각', 'Wet etch'], ['불산(HF)으로 산화막을 골라 녹여요', 'Hydrofluoric acid (HF) selectively dissolves the oxide']]],
        ['INT-08f5508c'], 'TH-dee783f5', ['lab', 'wet']],
      ['pchem', 'a', 1, 3, ['물리화학', 'Physical Chemistry'], ['반응속도, 표면 흡착, 분자 운동', 'Kinetics, surface adsorption, molecular motion'], [3, 4],
        ['증착·식각의 원리를 설명할 때 바탕이 돼요', 'It underlies how deposition and etching work'],
        [[['ALD', 'ALD'], ['전구체가 표면 자리를 다 채우면 더 붙지 않는 자기제한 반응이 핵심이에요', 'The key is self-limiting adsorption: once surface sites are filled, no more precursor sticks']],
          [['CVD', 'CVD'], ['흡착, 표면 반응, 탈착을 거치며 막이 자라요', 'The film grows through adsorption, surface reaction and desorption']],
          [['플라즈마 식각', 'Plasma etch'], ['라디칼이 표면과 반응해 휘발성 물질이 돼요', 'Radicals react with the surface and form volatile products']]],
        ['INT-b652f9f4'], 'TH-f360b13a', ['lab', 'ald']],
      ['thermo', 'a', 2, 2, ['화공열역학', 'ChE Thermo'], ['상평형, 깁스 에너지, 증기압', 'Phase equilibrium, Gibbs energy, vapor pressure'], [0, 4],
        ['증착 원료 공급과 결정 성장에 쓰여요', 'Used for precursor delivery and crystal growth'],
        [[['전구체 공급', 'Precursor supply'], ['액체 원료는 증기압에 따라 기화되는 양이 달라져요', 'How much of a liquid source vaporizes depends on its vapor pressure']],
          [['단결정 성장', 'Crystal growth'], ['고체와 액체 사이에서 불순물이 나뉘는 비율이 농도 분포를 만들어요', 'How impurities split between solid and liquid sets the concentration profile']],
          [['박막 반응', 'Film reactions'], ['그 조건에서 반응이 일어날 수 있는지 따져요', 'It tells you whether a reaction can happen under given conditions']]],
        ['INT-283439a0'], 'TH-3f354574', null],
      ['electro', 'a', 4, 2, ['전기화학', 'Electrochemistry'], ['전극 반응, 패러데이 법칙, 부식', 'Electrode reactions, Faraday’s law, corrosion'], [5],
        ['배선 도금과 CMP 관련 직무에서 특히 중요해요', 'Especially important for plating and CMP roles'],
        [[['구리 도금(ECP)', 'Cu plating (ECP)'], ['흘려 준 전하량에 따라 쌓이는 구리의 양이 정해져요', 'The charge you pass sets how much copper is deposited']],
          [['CMP·세정', 'CMP·cleaning'], ['금속이 약품 속에서 녹거나 부식되는 것을 막아야 해요', 'Metal must be kept from dissolving or corroding in chemicals']]],
        ['INT-f8d86d14'], 'TH-875b276d', ['lab', 'ecp']],
      ['phys', 'b', 0, 2, ['일반물리', 'General Physics'], ['역학, 전자기, 빛과 파동', 'Mechanics, electromagnetism, light and waves'], [2, 3],
        ['노광·플라즈마를 이해하는 바탕이에요', 'The base for understanding lithography and plasma'],
        [[['노광', 'Lithography'], ['빛의 파장이 짧을수록 더 미세한 무늬를 그릴 수 있어요', 'Shorter wavelengths can print finer patterns']],
          [['플라즈마', 'Plasma'], ['전기장으로 이온을 가속해 식각에 방향성을 줘요', 'An electric field accelerates ions and makes etching directional']]],
        ['INT-62381f4b'], 'TH-d601e628', ['lab', 'photo']],
      ['mb', 'b', 1, 2, ['화공양론', 'Material & Energy Balances'], ['물질·에너지 수지, 단위, 기체 법칙', 'Material and energy balances, units, gas laws'], [3, 4, 8],
        ['가스 유량·약품 농도 계산의 기본이에요', 'The basics for gas flow and chemical concentration math'],
        [[['공정 가스', 'Process gas'], ['유량(sccm), 압력, 펌프 속도의 관계를 수지로 풀어요', 'Balances link flow (sccm), pressure and pumping speed']],
          [['약품 관리', 'Chemicals'], ['섞는 비율과 농도를 계산해요', 'You calculate mixing ratios and concentrations']],
          [['배기·폐액', 'Exhaust·waste'], ['나오는 양을 알아야 처리 설비를 정할 수 있어요', 'You need the output amounts to size treatment systems']]],
        [['챔버 가스 유량을 늘리면 압력은 어떻게 되고, 무엇을 같이 조절해야 할까요?', 'If you raise the gas flow into a chamber, what happens to pressure and what else must you adjust?']], 'TH-f680dfa8', null],
      ['fluid', 'b', 2, 2, ['유체역학', 'Fluid Mechanics'], ['점성, 층류·난류, 압력 강하', 'Viscosity, laminar and turbulent flow, pressure drop'], [2, 4, 5],
        ['코팅·CMP·진공 배관을 이해할 때 써요', 'Used to understand coating, CMP and vacuum lines'],
        [[['스핀 코팅', 'Spin coating'], ['점도와 회전 속도로 감광액 두께가 정해져요', 'Viscosity and spin speed set the resist thickness']],
          [['CMP', 'CMP'], ['웨이퍼와 패드 사이 슬러리의 흐름이 연마에 영향을 줘요', 'Slurry flow between wafer and pad affects polishing']],
          [['진공 배관', 'Vacuum lines'], ['압력이 아주 낮아지면 흐름의 성질이 바뀌어요', 'At very low pressure the flow behaves differently']]],
        ['INT-00e9d81b'], 'TH-761ee350', ['lab', 'cmp']],
      ['transfer', 'b', 3, 3, ['열·물질전달', 'Heat & Mass Transfer'], ['확산, 대류, 전도, 경계층', 'Diffusion, convection, conduction, boundary layers'], [1, 4, 7],
        ['증착 균일도, 열처리, 패키지 방열에 모두 쓰여요', 'Used for film uniformity, thermal steps and package cooling'],
        [[['CVD', 'CVD'], ['가스 공급이 느린지 표면 반응이 느린지에 따라 균일도 대책이 달라요', 'Uniformity fixes differ if gas supply or surface reaction is the slow step']],
          [['열처리', 'Thermal steps'], ['웨이퍼를 빠르고 고르게 데우는 것이 중요해요', 'Heating the wafer fast and evenly matters']],
          [['패키지', 'Package'], ['칩에서 나는 열을 밖으로 빼는 길을 설계해요', 'You design the path that carries heat out of the chip']]],
        ['INT-767c473a', 'INT-455f7635'], 'TH-f17f4387', ['lab', 'lpcvd']],
      ['sep', 'b', 4, 1, ['분리공정', 'Separation Processes'], ['증류, 흡착, 이온교환, 막분리', 'Distillation, adsorption, ion exchange, membranes'], [0, 8],
        ['유틸리티·가스 직무를 노린다면 중요도가 올라가요', 'Matters more for utility and gas roles'],
        [[['초순수', 'Ultrapure water'], ['역삼투와 이온교환으로 불순물을 걸러 내요', 'Reverse osmosis and ion exchange remove impurities']],
          [['가스·약품 정제', 'Purification'], ['원료의 불순물을 아주 낮게 관리해요', 'Impurities in source materials are kept extremely low']],
          [['배기 처리', 'Exhaust'], ['스크러버에서 유해 가스를 처리해요', 'Scrubbers treat hazardous gases']]],
        [['세정에 초순수를 써야 하는 이유와, 이온을 없애는 방법을 설명해 보세요.', 'Explain why cleaning needs ultrapure water and how ions are removed.']], 'TH-4c675e71', null],
      ['ochem', 'c', 1, 2, ['유기화학', 'Organic Chemistry'], ['작용기, 반응 메커니즘', 'Functional groups, reaction mechanisms'], [2, 4],
        ['감광액·소재 직무에서 특히 중요해요', 'Especially important for resist and materials roles'],
        [[['감광액', 'Photoresist'], ['빛을 받은 곳의 녹는 성질이 바뀌어 무늬가 생겨요', 'Exposed areas change solubility, which forms the pattern']],
          [['증착 원료', 'Precursors'], ['TEOS, TMA처럼 유기 성분을 가진 전구체를 써요', 'Precursors with organic groups such as TEOS and TMA are used']]],
        ['INT-3767db67'], 'TH-761ee350', ['lab', 'photo']],
      ['kin', 'c', 3, 3, ['반응공학', 'Reaction Engineering'], ['속도식, 아레니우스, 율속 단계', 'Rate laws, Arrhenius, rate-limiting steps'], [1, 3, 4],
        ['산화·증착·식각 속도를 설명하는 핵심이에요', 'Central to explaining oxidation, deposition and etch rates'],
        [[['열산화', 'Oxidation'], ['얇을 때는 반응이, 두꺼울 때는 확산이 속도를 정해요(Deal-Grove)', 'Reaction limits thin oxides and diffusion limits thick ones (Deal-Grove)']],
          [['LPCVD', 'LPCVD'], ['표면 반응이 속도를 정하는 구간이라 온도 관리가 중요해요', 'It runs in the reaction-limited regime, so temperature control is critical']],
          [['식각', 'Etch'], ['온도와 라디칼 양이 식각 속도를 바꿔요', 'Temperature and radical supply change the etch rate']]],
        ['INT-be02d3db'], 'TH-c9ab4d6b', ['lab', 'furn']],
      ['poly', 'c', 4, 2, ['고분자공학', 'Polymer Engineering'], ['유리전이, 경화, 점탄성', 'Glass transition, curing, viscoelasticity'], [2, 7],
        ['패키지·감광 소재 직무에서 특히 중요해요', 'Especially important for packaging and resist materials'],
        [[['몰딩·언더필', 'Molding·underfill'], ['수지가 굳으면서 생기는 응력과 휨을 줄여야 해요', 'Stress and warpage from curing resin must be reduced']],
          [['감광액', 'Photoresist'], ['고분자의 구조가 해상도와 식각 내성에 영향을 줘요', 'Polymer structure affects resolution and etch resistance']],
          [['CMP 패드', 'CMP pad'], ['패드의 단단함이 평탄도에 영향을 줘요', 'Pad hardness affects planarity']]],
        ['INT-c4b5e05c'], 'TH-dfd15a32', null],
      ['math', 'd', 1, 1, ['공업수학', 'Engineering Math'], ['미분방정식, 행렬, 통계 기초', 'Differential equations, matrices, basic statistics'], [1, 4, 6],
        ['직접 묻기보다 다른 과목의 계산 도구로 쓰여요', 'More a tool for other subjects than a direct interview topic'],
        [[['확산 계산', 'Diffusion'], ['도핑 원자가 퍼지는 분포를 확산 방정식으로 구해요', 'The diffusion equation gives dopant profiles']],
          [['산화 모델', 'Oxide model'], ['산화막 성장식을 풀어 공정 시간을 정해요', 'Solving the growth equation sets the process time']],
          [['수율·품질', 'Yield·quality'], ['평균과 산포로 공정 상태를 판단해요', 'Mean and spread show the state of a process']]],
        ['INT-6bcd5124'], 'TH-7448ae6d', null],
      ['ctrl', 'd', 4, 2, ['공정제어', 'Process Control'], ['피드백, PID, 시간 지연', 'Feedback, PID, time delay'], [2, 3, 4],
        ['장비 제어와 공정 이상 관리에 쓰여요', 'Used for tool control and process monitoring'],
        [[['챔버 제어', 'Chamber control'], ['온도, 압력, 유량을 목표값에 맞춰요', 'Temperature, pressure and flow are held at target']],
          [['웨이퍼 간 보정', 'Run-to-run'], ['측정 결과로 다음 웨이퍼의 조건을 고쳐요', 'Measurements adjust the recipe for the next wafer']],
          [['이상 감시', 'Monitoring'], ['FDC와 SPC로 장비 이상을 잡아요', 'FDC and SPC catch tool problems']]],
        [['식각 깊이가 조금씩 얕아지고 있다면 무엇을 확인하고 어떻게 보정하겠어요?', 'Etch depth is slowly getting shallower. What would you check and how would you correct it?']], 'TH-d9bed0e1', ['jx', 'spc']],
      ['design', 'd', 5, 1, ['공정설계', 'Process Design'], ['장치 설계, 공정 흐름, 경제성', 'Equipment design, process flow, economics'], [8],
        ['설비·인프라 직무를 노린다면 중요도가 올라가요', 'Matters more for facility and infrastructure roles'],
        [[['팹 유틸리티', 'Fab utilities'], ['가스, 약품, 냉각수 공급과 배기 계통을 설계해요', 'Supply of gas, chemicals and cooling water, plus exhaust, is designed']],
          [['설비 도입', 'New equipment'], ['용량과 비용을 따져 장비를 검토해요', 'Tools are reviewed for capacity and cost']]],
        [['새 약품 공급 라인을 놓는다면 무엇부터 검토하겠어요?', 'If you were adding a new chemical supply line, what would you review first?']], 'TH-4c675e71', null],
      ['safety', 'e', 4, 2, ['화공안전', 'Process Safety'], ['위험성 평가, 폭발 범위, 독성', 'Risk assessment, flammability limits, toxicity'], [3, 4, 8],
        ['특수가스를 다루는 곳이라 중요하고, 환경안전 직무에서는 핵심이에요', 'Fabs handle special gases; it is core for EHS roles'],
        [[['특수가스', 'Special gases'], ['실란은 공기에서 불이 붙고, 포스핀은 독성이 커요', 'Silane ignites in air and phosphine is highly toxic']],
          [['불산', 'HF'], ['피부에 닿으면 깊이 스며드는 약품이라 따로 관리해요', 'It penetrates deeply through skin, so it is handled separately']],
          [['인터록', 'Interlocks'], ['위험하면 장비가 스스로 멈추게 해요', 'Tools stop by themselves when something is unsafe']]],
        [['가스 누출 경보가 울리면 가장 먼저 무엇을 하겠어요?', 'A gas leak alarm goes off. What do you do first?']], 'TH-bea378b5', null],
      ['semi', 'e', 5, 3, ['반도체공정', 'Semiconductor Processing'], ['8대 공정, 소자 구조', 'The main process steps, device structure'], [0, 1, 2, 3, 4, 5, 6, 7],
        ['면접의 중심이 되는 과목이에요', 'The center of most interviews'],
        [[['전체 흐름', 'Full flow'], ['앞에서 배운 과목이 어느 공정에 들어가는지 하나로 이어져요', 'It connects your earlier subjects to each process step']]],
        ['INT-9c45336d'], 'TH-920f76bf', null]
    ]
  }];

  const CSS = `
#view-roadmap { --rm-ink:#0f172a; --rm-sub:#475569; --rm-line:#e2e8f0; --rm-card:#ffffff; --rm-soft:#f1f5f9; --rm-off:#d6dbe6; }
html.dark #view-roadmap, html.dark #rmSheet { --rm-ink:#f1f5f9; --rm-sub:#b6c2d4; --rm-line:rgba(255,255,255,.1); --rm-card:#0f1729; --rm-soft:#1a2338; --rm-off:#33405c; }
#rmSheet { --rm-ink:#0f172a; --rm-sub:#475569; --rm-line:#e2e8f0; --rm-card:#ffffff; --rm-soft:#f1f5f9; --rm-off:#d6dbe6; }
.rm-ta { --c:#b45309; --cbg:#fef3c7; } .rm-tb { --c:#0f766e; --cbg:#ccfbf1; } .rm-tc { --c:#be185d; --cbg:#fce7f3; } .rm-td { --c:#4338ca; --cbg:#e0e7ff; } .rm-te { --c:#334155; --cbg:#e2e8f0; }
html.dark .rm-ta { --c:#fbbf24; --cbg:rgba(251,191,36,.16); } html.dark .rm-tb { --c:#2dd4bf; --cbg:rgba(45,212,191,.15); } html.dark .rm-tc { --c:#f472b6; --cbg:rgba(244,114,182,.16); } html.dark .rm-td { --c:#a5b4fc; --cbg:rgba(129,140,248,.2); } html.dark .rm-te { --c:#a8b6cc; --cbg:rgba(148,163,184,.18); }
#view-roadmap, #rmSheet { word-break:keep-all; color:var(--rm-ink); }
.rm-majors { display:flex; gap:.4rem; margin-bottom:.7rem; } .rm-majors button { flex:1; min-height:2.75rem; border-radius:.75rem; border:1px solid var(--rm-off); background:var(--rm-card); color:var(--rm-sub); font-size:.85rem; font-weight:700; } .rm-majors button[aria-pressed="true"] { background:#1e1b4b; border-color:#1e1b4b; color:#fff; } html.dark .rm-majors button[aria-pressed="true"] { background:#4b50b8; border-color:#4b50b8; }
.rm-tracks { display:flex; flex-wrap:wrap; gap:.4rem; margin-bottom:.75rem; }
.rm-tracks button { display:flex; align-items:center; gap:.4rem; min-height:2.25rem; padding:0 .75rem; border-radius:99px; border:1px solid var(--rm-line); background:var(--rm-card); font-size:.78rem; font-weight:700; color:var(--rm-ink); }
.rm-tracks button i { width:.9rem; height:.32rem; border-radius:3px; background:var(--c); } .rm-tracks button[aria-pressed="true"] { background:var(--cbg); border-color:var(--c); }
.rm-map { overflow-x:auto; border:1px solid var(--rm-line); border-radius:1.1rem; background:var(--rm-card); scrollbar-width:none; } .rm-map::-webkit-scrollbar { display:none; }
.rm-grid { display:grid; grid-template-columns:repeat(6,7rem); grid-template-rows:2.1rem repeat(5,4.85rem); padding:.2rem .5rem .5rem; min-width:100%; width:max-content; box-sizing:border-box; }
@media (min-width:768px) { .rm-grid { width:100%; grid-template-columns:repeat(6,minmax(0,1fr)); } }
.rm-sem { grid-row:1; align-self:center; margin:0 .35rem; padding-bottom:.3rem; text-align:center; font-size:.72rem; font-weight:800; color:var(--rm-sub); border-bottom:2px solid var(--rm-line); }
.rm-line { align-self:center; height:6px; border-radius:3px; background:var(--c); opacity:.5; transition:opacity .15s; }
.rm-node { position:relative; z-index:1; align-self:center; justify-self:center; width:calc(100% - .7rem); max-width:9rem; min-height:3.7rem; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.4rem; padding:.35rem .2rem; border-radius:.9rem; border:2px solid var(--c); background:var(--rm-card); color:var(--rm-ink); font-size:.82rem; font-weight:800; line-height:1.25; box-shadow:0 3px 8px rgba(15,23,42,.08); transition:transform .12s, opacity .15s; }
html.lang-en .rm-node { font-size:.7rem; }
.rm-node:hover { transform:translateY(-2px); } .rm-node:active { transform:scale(.96); }
.rm-node.on { background:var(--c); color:#fff; } html.dark .rm-node.on { color:#0b1020; }
.rm-cells { display:flex; gap:3px; flex:none; } .rm-cells i { width:14px; height:5px; border-radius:2px; background:var(--rm-off); } .rm-cells i.f { background:var(--c); } .rm-node.on .rm-cells i { background:rgba(255,255,255,.38); } .rm-node.on .rm-cells i.f { background:#fff; } html.dark .rm-node.on .rm-cells i { background:rgba(11,16,32,.28); } html.dark .rm-node.on .rm-cells i.f { background:#0b1020; }
.rm-line.rm-dim { opacity:.14; } .rm-node.rm-dim { border-color:var(--rm-line); color:var(--rm-sub); box-shadow:none; opacity:1; } .rm-node.rm-dim .rm-cells i, .rm-node.rm-dim .rm-cells i.f { background:var(--rm-off); } .rm-node.rm-dim span:first-child { opacity:.6; }
.rm-key { display:flex; justify-content:space-between; align-items:center; gap:.5rem; margin-top:.5rem; font-size:.72rem; color:var(--rm-sub); }
.rm-key > div { display:flex; flex-wrap:wrap; gap:.7rem; } .rm-key span { display:flex; align-items:center; gap:.3rem; } .rm-key .rm-cells i { width:8px; background:var(--rm-off); } .rm-key .rm-cells i.f { background:var(--rm-sub); }
.rm-key .rm-swipe { flex:none; white-space:nowrap; }
@media (min-width:768px) { .rm-key .rm-swipe { display:none; } }
.rm-ps { scroll-margin-bottom:5rem; } .rm-pt { margin:1rem 0 .5rem; font-size:.85rem; font-weight:800; }
.rm-procs { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:.35rem; } @media (min-width:768px) { .rm-procs.rm-wide { grid-template-columns:repeat(9,minmax(0,1fr)); } }
.rm-procs span { display:flex; align-items:center; justify-content:center; min-height:2.25rem; padding:.15rem; border-radius:.6rem; background:var(--rm-soft); color:var(--rm-sub); font-size:.72rem; font-weight:800; text-align:center; line-height:1.2; }
.rm-procs span.lit { background:var(--c,#1e1b4b); color:#fff; } html.dark .rm-procs span.lit { color:#0b1020; }
.rm-note { margin-top:.6rem; font-size:.72rem; line-height:1.6; color:var(--rm-sub); }
body.rm-lock { overflow:hidden; }
#rmSheet { position:fixed; inset:0; z-index:46; display:none; align-items:flex-end; justify-content:center; } #rmSheet.on { display:flex; }
.rm-back { position:absolute; inset:0; background:rgba(15,23,42,.5); border:0; }
.rm-panel { position:relative; width:100%; max-width:34rem; max-height:min(88dvh,46rem); display:flex; flex-direction:column; background:var(--rm-card); border-radius:1.4rem 1.4rem 0 0; box-shadow:0 -8px 28px rgba(15,23,42,.22); animation:rmUp .22s ease-out; }
@keyframes rmUp { from { transform:translateY(2.5rem); opacity:0; } to { transform:none; opacity:1; } }
@media (min-width:768px) { #rmSheet { align-items:center; padding:1rem; } .rm-panel { border-radius:1.4rem; } }
@media (prefers-reduced-motion:reduce) { .rm-panel { animation:none; } .rm-node { transition:none; } }
.rm-head { display:flex; justify-content:space-between; align-items:flex-start; gap:.75rem; padding:1rem 1.1rem .8rem; border-bottom:4px solid var(--c); }
.rm-tag { display:inline-block; font-size:.7rem; font-weight:800; color:var(--c); background:var(--cbg); border-radius:.5rem; padding:.1rem .5rem; }
.rm-head h3 { margin:.3rem 0 .35rem; font-size:1.3rem; font-weight:800; letter-spacing:-.02em; }
.rm-lv { display:flex; align-items:center; gap:.45rem; font-size:.75rem; font-weight:800; } .rm-lv .rm-cells i { width:18px; height:7px; }
.rm-head p { margin:.25rem 0 0; font-size:.8rem; line-height:1.55; color:var(--rm-sub); }
.rm-x { flex:none; width:2.75rem; height:2.75rem; border-radius:.75rem; border:1px solid var(--rm-line); font-size:1.3rem; color:var(--rm-sub); }
.rm-body { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:.9rem 1.1rem 1.2rem; }
.rm-body h4 { margin:1.1rem 0 .55rem; font-size:.87rem; font-weight:800; }
.rm-use { display:flex; gap:.6rem; margin-top:.55rem; font-size:.85rem; line-height:1.6; color:var(--rm-sub); } .rm-use i { flex:none; width:9px; height:9px; margin-top:.45rem; border-radius:3px; background:var(--c); } .rm-use b { color:var(--rm-ink); margin-right:.35rem; }
.rm-q { background:var(--cbg); border-radius:.9rem .9rem .9rem .25rem; padding:.7rem .85rem; margin-top:.5rem; } .rm-q p { font-size:.85rem; font-weight:700; line-height:1.55; }
.rm-q div { display:flex; justify-content:space-between; align-items:center; gap:.5rem; margin-top:.25rem; font-size:.7rem; color:var(--rm-sub); } .rm-q button { min-height:2.25rem; padding:0 .7rem; border-radius:.6rem; background:var(--rm-card); color:var(--rm-ink); font-size:.75rem; font-weight:800; }
.rm-link { display:flex; align-items:center; justify-content:space-between; gap:.6rem; width:100%; min-height:2.9rem; margin-top:.45rem; padding:.5rem .85rem; text-align:left; border-radius:.75rem; border:1px solid var(--rm-off); font-size:.82rem; font-weight:700; color:var(--rm-ink); } .rm-link em { flex:none; font-style:normal; color:var(--rm-sub); }
.rm-foot { display:flex; justify-content:space-between; gap:.5rem; padding:.65rem 1.1rem calc(.75rem + env(safe-area-inset-bottom)); border-top:1px solid var(--rm-line); }
.rm-foot button { min-height:2.75rem; padding:0 .9rem; border-radius:.75rem; border:1px solid var(--rm-off); font-size:.8rem; font-weight:800; color:var(--rm-ink); } .rm-foot button.nx { margin-left:auto; border-color:var(--c); background:var(--c); color:#fff; } html.dark .rm-foot button.nx { color:#0b1020; }
`;

  let C = null, root = null, major = MAJORS[0], track = '', scrollX = 0, shown = '', opener = null;
  const L = (p) => p[C.en ? 1 : 0];
  const E = (s) => C.esc(s);
  const cells = (n) => '<span class="rm-cells" aria-hidden="true">' + [0, 1, 2].map((i) => '<i class="' + (i < n ? 'f' : '') + '"></i>').join('') + '</span>';
  const subject = (id) => major.subjects.find((s) => s[0] === id);
  const procs = (lit, wide) => '<div class="rm-procs' + (wide ? ' rm-wide' : '') + '">' + PROCS.map((p, i) => '<span class="' + (lit.has(i) ? 'lit' : '') + '">' + E(L(p)) + '</span>').join('') + '</div>';

  function styles() {
    if (document.getElementById('rmCss')) return;
    const st = document.createElement('style'); st.id = 'rmCss'; st.textContent = CSS; document.head.appendChild(st);
  }

  function draw() {
    const sel = subject(C.sel()), keys = Object.keys(major.tracks);
    const on = sel ? sel[1] : track;
    let h = '';
    if (MAJORS.length > 1) h += '<div class="rm-majors">' + MAJORS.map((m) => '<button type="button" data-major="' + m.id + '" aria-pressed="' + (m === major) + '">' + E(L(m.name)) + '</button>').join('') + '</div>';
    h += '<div class="rm-tracks">' + keys.map((k) => '<button type="button" class="rm-t' + k + '" data-track="' + k + '" aria-pressed="' + (track === k) + '"><i></i>' + E(L(major.tracks[k])) + '</button>').join('') + '</div>';
    h += '<div class="rm-map"><div class="rm-grid">';
    h += SEM.map((s, i) => '<div class="rm-sem" style="grid-column:' + (i + 1) + '">' + E(L(s)) + '</div>').join('');
    keys.forEach((k, r) => {
      const cols = major.subjects.filter((s) => s[1] === k).map((s) => s[2]), a = Math.min(...cols), b = Math.max(...cols), n = b - a + 1;
      h += '<div class="rm-line rm-t' + k + (track && track !== k ? ' rm-dim' : '') + '" style="grid-row:' + (r + 2) + ';grid-column:' + (a + 1) + ' / ' + (b + 2) + ';margin:0 ' + (50 / n) + '%"></div>';
    });
    major.subjects.forEach((s) => {
      const r = keys.indexOf(s[1]) + 2;
      h += '<button type="button" class="rm-node rm-t' + s[1] + (sel === s ? ' on' : '') + (track && track !== s[1] ? ' rm-dim' : '') + '" style="grid-row:' + r + ';grid-column:' + (s[2] + 1) + '" data-sub="' + s[0] + '" aria-label="' + E(L(s[4]) + (C.en ? ', importance ' + s[3] + ' of 3' : ', 중요도 3칸 중 ' + s[3] + '칸')) + '"><span>' + E(L(s[4])) + '</span>' + cells(s[3]) + '</button>';
    });
    h += '</div></div>';
    h += '<div class="rm-key"><div>' + [3, 2, 1].map((n) => '<span>' + cells(n) + E(L(LEVEL[n])) + '</span>').join('') + '</div><span class="rm-swipe">' + (C.en ? 'Swipe →' : '옆으로 밀기 →') + '</span></div>';
    const lit = new Set();
    (sel ? [sel] : track ? major.subjects.filter((s) => s[1] === track) : []).forEach((s) => s[6].forEach((p) => lit.add(p)));
    const title = sel ? (C.en ? 'Where ' + L(sel[4]) + ' is used' : L(sel[4]) + ' 과목이 쓰이는 공정')
      : track ? (C.en ? 'Where the ' + L(major.tracks[track]) + ' line is used' : L(major.tracks[track]) + ' 계열이 쓰이는 공정')
        : (C.en ? 'Tap a line or a subject to light up the processes' : '계열이나 과목을 누르면 공정에 불이 켜져요');
    h += '<div class="rm-ps' + (on ? ' rm-t' + on : '') + '"><p class="rm-pt">' + E(title) + '</p>' + procs(lit, true) + '</div>';
    h += '<p class="rm-note">' + E(C.en
      ? 'Terms follow a common curriculum; your school may differ. The importance bars are our guide for chip-industry job hunting, not a statistic.'
      : '여러 학교의 흔한 배치를 따랐어요. 학교마다 과목 이름과 학기는 다를 수 있어요. 중요도는 반도체 취업을 기준으로 정리한 참고값이며 통계 수치는 아니에요.') + '</p>';
    const map = root.querySelector('.rm-map'); if (map) scrollX = map.scrollLeft;
    root.innerHTML = h;
    root.querySelector('.rm-map').scrollLeft = scrollX;
  }

  function question(q) {
    if (typeof q === 'string') {
      const it = C.interview(q); if (!it) return '';
      return '<div class="rm-q"><p>' + E(it.question) + '</p><div><span>' + (C.en ? 'From our interview set' : '사이트 면접 문항') + '</span><button type="button" data-practice="' + q + '">' + (C.en ? 'Practice →' : '연습하기 →') + '</button></div></div>';
    }
    return '<div class="rm-q"><p>' + E(L(q)) + '</p><div><span>' + (C.en ? 'Example question' : '예시 질문') + '</span></div></div>';
  }

  function sheetEl() {
    let el = document.getElementById('rmSheet');
    if (el) return el;
    el = document.createElement('div'); el.id = 'rmSheet'; el.setAttribute('data-noi18n', '');
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.close !== undefined) C.close();
      else if (d.go) C.open(d.go);
      else if (d.practice) C.practice(d.practice);
      else if (d.theory) C.openTheory(d.theory);
      else if (d.lab) C.openLab(d.lab);
      else if (d.jx) C.openJx(d.jx);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.classList.contains('on')) C.close(); });
    document.body.appendChild(el);
    return el;
  }

  function sheet() {
    const s = subject(C.sel()), el = sheetEl();
    if (!s) {
      el.classList.remove('on'); el.innerHTML = ''; shown = '';
      if (opener) { const n = root && root.querySelector('[data-sub="' + opener + '"]'); opener = null; if (n && n.offsetParent) n.focus({ preventScroll: true }); }
      return;
    }
    el.classList.add('on');
    if (shown === s[0]) return;
    shown = s[0]; opener = s[0];
    const same = major.subjects.filter((x) => x[1] === s[1]).sort((a, b) => a[2] - b[2]), i = same.indexOf(s), pv = same[i - 1], nx = same[i + 1];
    const th = C.theory(s[10]);
    const lab = s[11] && (s[11][0] === 'lab' ? C.labTitle(s[11][1]) : C.jxTitle(s[11][1]));
    const sem = L(SEM_LONG[s[2]]);
    let h = '<button type="button" class="rm-back" data-close aria-label="' + (C.en ? 'Close' : '닫기') + '" tabindex="-1"></button>';
    h += '<div class="rm-panel rm-t' + s[1] + '" role="dialog" aria-modal="true" aria-labelledby="rmTitle"><div class="rm-head"><div><span class="rm-tag">' + E(L(major.tracks[s[1]]) + ' · ' + (C.en ? 'usually ' + sem : '보통 ' + sem)) + '</span><h3 id="rmTitle">' + E(L(s[4])) + '</h3>';
    h += '<div class="rm-lv">' + cells(s[3]) + '<span>' + E(L(LEVEL[s[3]])) + '</span></div><p>' + E(L(s[7])) + '</p><p>' + (C.en ? 'You learn: ' : '배우는 것: ') + E(L(s[5])) + '</p></div>';
    h += '<button type="button" class="rm-x" data-close aria-label="' + (C.en ? 'Close' : '닫기') + '">×</button></div>';
    h += '<div class="rm-body">' + procs(new Set(s[6]), false);
    h += '<h4>' + (C.en ? 'How it is used in chips' : '반도체에서 이렇게 쓰여요') + '</h4>' + s[8].map((u) => '<div class="rm-use"><i></i><p><b>' + E(L(u[0])) + '</b>' + E(L(u[1])) + '</p></div>').join('');
    const qs = s[9].map(question).join('');
    if (qs) h += '<h4>' + (C.en ? 'How interviews ask it' : '면접에서는 이렇게 물어봐요') + '</h4>' + qs;
    if (th || lab) {
      h += '<h4>' + (C.en ? 'Continue on this site' : '사이트에서 이어 보기') + '</h4>';
      if (th) h += '<button type="button" class="rm-link" data-theory="' + th.id + '"><span>' + (C.en ? 'Theory' : '이론') + ' · ' + E(C.title(th.title)) + (th.premium ? C.lock(th.id) : '') + '</span><em>→</em></button>';
      if (lab) h += '<button type="button" class="rm-link" data-' + s[11][0] + '="' + s[11][1] + '"><span>' + (C.en ? 'Hands-on' : '체험') + ' · ' + E(lab) + '</span><em>→</em></button>';
    }
    h += '</div><div class="rm-foot">';
    if (pv) h += '<button type="button" data-go="' + pv[0] + '">← ' + E(L(pv[4])) + '</button>';
    if (nx) h += '<button type="button" class="nx" data-go="' + nx[0] + '">' + E(L(nx[4])) + ' →</button>';
    h += '</div></div>';
    el.innerHTML = h;
    el.querySelector('.rm-x').focus({ preventScroll: true });
  }

  window.RM = {
    majors: MAJORS,
    show(node, ctx) {
      C = ctx; styles();
      if (root !== node) {
        root = node;
        root.addEventListener('click', (e) => {
          const b = e.target.closest('button'); if (!b) return;
          const d = b.dataset;
          if (d.sub) C.open(d.sub);
          else if (d.track) {
            track = track === d.track ? '' : d.track; draw();
            // 폰에서는 공정 칸이 화면 아래에 있어서, 계열을 고르면 불 켜진 공정이 보이도록 살짝 내려 준다
            if (track) root.querySelector('.rm-ps').scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
          }
          else if (d.major) { major = MAJORS.find((m) => m.id === d.major) || major; track = ''; scrollX = 0; draw(); }
        });
      }
      shown = '';
      draw(); sheet();
    },
    sync() { if (!root || !C) return; draw(); sheet(); },
    hide() { const el = document.getElementById('rmSheet'); if (el) { el.classList.remove('on'); el.innerHTML = ''; } shown = ''; opener = null; }
  };
})();
