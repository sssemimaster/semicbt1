/* 전공 로드맵: 전공 과목 → 알아야 할 개념 → 반도체 공정 → 면접 질문
   - 화면(#view-roadmap)을 처음 열 때만 site.js 가 불러온다.
   - 과목 배치·쓰임·면접은 이 파일, 핵심 개념·대표 그림·전공별 준비 가이드는 data/track.json (과목 이름으로 찾는다. 같은 과목은 여러 전공이 함께 쓴다).
   - 문구는 [한국어, 영어] 짝으로 두고, 이 화면은 data-noi18n 으로 사전 번역에서 뺀다.
   - 이론·면접 문항은 id 로 연결해 사이트 데이터에서 제목·질문을 읽는다.
   - 익힌 개념은 localStorage 'semiCbtTrack': { k: { 개념id: [1|0, 바꾼 시각] } }. 개념 id 를 바꾸거나 다시 쓰면 기록이 어긋난다. */
(function () {
  const SEM = [['1학년', 'Year 1'], ['2-1', '2-1'], ['2-2', '2-2'], ['3-1', '3-1'], ['3-2', '3-2'], ['4학년', 'Year 4']];
  const SEM_LONG = [['1학년', 'year 1'], ['2학년 1학기', 'year 2, 1st term'], ['2학년 2학기', 'year 2, 2nd term'], ['3학년 1학기', 'year 3, 1st term'], ['3학년 2학기', 'year 3, 2nd term'], ['4학년', 'year 4']];
  const PROCS = [['웨이퍼', 'Wafer'], ['산화', 'Oxidation'], ['포토', 'Litho'], ['식각', 'Etch'], ['증착·이온', 'Depo·Ion'], ['배선', 'Metal'], ['테스트', 'Test'], ['패키징', 'Packaging'], ['유틸리티', 'Utility'], ['설계', 'Design']];
  const LEVEL = [null, ['알아두기', 'Good to know'], ['중요', 'Important'], ['핵심', 'Core']];

  // s: [id, 계열, 학기(0~5), 중요도(1~3), 이름, 배우는 것, 공정, 중요도 이유, 쓰임[[어디, 설명]], 면접[이론문항 id 또는 예시 문장], 이론 id, 체험]
  const CHEM = {
    id: 'chem', name: ['화학공학', 'Chemical Eng.'], procs: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: {
      a: ['열·평형', 'Thermo'], b: ['이동현상', 'Transport'], c: ['반응·소재', 'Reaction·Materials'], d: ['수학·제어·설계', 'Math·Control·Design'], e: ['안전·반도체', 'Safety·Chips']
    },
    subjects: [
      ['gchem', 'a', 0, 2, ['일반화학', 'General Chemistry'], ['산·염기, 산화·환원, 화학결합', 'Acids and bases, redox, chemical bonding'], [0, 3],
        ['세정·습식 식각의 바탕이다', 'The base for cleaning and wet etching'],
        [[['세정', 'Cleaning'], ['RCA 세정에서 파티클, 유기물, 금속 오염을 약품으로 떼어 낸다', 'RCA cleaning uses chemicals to remove particles, organics and metal contamination']],
          [['습식 식각', 'Wet etch'], ['불산(HF)으로 산화막을 골라 녹인다', 'Hydrofluoric acid (HF) selectively dissolves the oxide']]],
        ['INT-08f5508c'], 'TH-dee783f5', ['lab', 'wet']],
      ['pchem', 'a', 1, 3, ['물리화학', 'Physical Chemistry'], ['반응속도, 표면 흡착, 분자 운동', 'Kinetics, surface adsorption, molecular motion'], [3, 4],
        ['증착·식각의 원리를 설명할 때 바탕이 된다', 'It underlies how deposition and etching work'],
        [[['ALD', 'ALD'], ['전구체가 표면 자리를 다 채우면 더 붙지 않는 자기제한 반응이 핵심이다', 'The key is self-limiting adsorption: once surface sites are filled, no more precursor sticks']],
          [['CVD', 'CVD'], ['흡착, 표면 반응, 탈착을 거치며 막이 자란다', 'The film grows through adsorption, surface reaction and desorption']],
          [['플라즈마 식각', 'Plasma etch'], ['라디칼이 표면과 반응해 휘발성 물질이 된다', 'Radicals react with the surface and form volatile products']]],
        ['INT-b652f9f4'], 'TH-f360b13a', ['lab', 'ald']],
      ['thermo', 'a', 2, 2, ['화공열역학', 'ChE Thermo'], ['상평형, 깁스 에너지, 증기압', 'Phase equilibrium, Gibbs energy, vapor pressure'], [0, 4],
        ['증착 원료 공급과 결정 성장에 쓰인다', 'Used for precursor delivery and crystal growth'],
        [[['전구체 공급', 'Precursor supply'], ['액체 원료는 증기압에 따라 기화되는 양이 달라진다', 'How much of a liquid source vaporizes depends on its vapor pressure']],
          [['단결정 성장', 'Crystal growth'], ['고체와 액체 사이에서 불순물이 나뉘는 비율이 농도 분포를 만든다', 'How impurities split between solid and liquid sets the concentration profile']],
          [['박막 반응', 'Film reactions'], ['그 조건에서 반응이 일어날 수 있는지 따진다', 'It tells you whether a reaction can happen under given conditions']]],
        ['INT-283439a0'], 'TH-3f354574', null],
      ['electro', 'a', 4, 2, ['전기화학', 'Electrochemistry'], ['전극 반응, 패러데이 법칙, 부식', 'Electrode reactions, Faraday’s law, corrosion'], [5],
        ['배선 도금과 CMP 관련 직무에서 특히 중요하다', 'Especially important for plating and CMP roles'],
        [[['구리 도금(ECP)', 'Cu plating (ECP)'], ['흘려 준 전하량에 따라 쌓이는 구리의 양이 정해진다', 'The charge you pass sets how much copper is deposited']],
          [['CMP·세정', 'CMP·cleaning'], ['금속이 약품 속에서 녹거나 부식되는 것을 막아야 한다', 'Metal must be kept from dissolving or corroding in chemicals']]],
        ['INT-f8d86d14'], 'TH-875b276d', ['lab', 'ecp']],
      ['phys', 'b', 0, 2, ['일반물리', 'General Physics'], ['역학, 전자기, 빛과 파동', 'Mechanics, electromagnetism, light and waves'], [2, 3],
        ['노광·플라즈마를 이해하는 바탕이다', 'The base for understanding lithography and plasma'],
        [[['노광', 'Lithography'], ['빛의 파장이 짧을수록 더 미세한 무늬를 그릴 수 있다', 'Shorter wavelengths can print finer patterns']],
          [['플라즈마', 'Plasma'], ['전기장으로 이온을 가속해 식각에 방향성을 준다', 'An electric field accelerates ions and makes etching directional']]],
        ['INT-62381f4b'], 'TH-d601e628', ['lab', 'photo']],
      ['mb', 'b', 1, 2, ['화공양론', 'Material & Energy Balances'], ['물질·에너지 수지, 단위, 기체 법칙', 'Material and energy balances, units, gas laws'], [3, 4, 8],
        ['가스 유량·약품 농도 계산의 기본이다', 'The basics for gas flow and chemical concentration math'],
        [[['공정 가스', 'Process gas'], ['유량(sccm), 압력, 펌프 속도의 관계를 수지로 푼다', 'Balances link flow (sccm), pressure and pumping speed']],
          [['약품 관리', 'Chemicals'], ['섞는 비율과 농도를 계산한다', 'You calculate mixing ratios and concentrations']],
          [['배기·폐액', 'Exhaust·waste'], ['나오는 양을 알아야 처리 설비를 정할 수 있다', 'You need the output amounts to size treatment systems']]],
        [['챔버 가스 유량을 늘리면 압력은 어떻게 되고, 무엇을 같이 조절해야 할까요?', 'If you raise the gas flow into a chamber, what happens to pressure and what else must you adjust?']], 'TH-f680dfa8', null],
      ['fluid', 'b', 2, 2, ['유체역학', 'Fluid Mechanics'], ['점성, 층류·난류, 압력 강하', 'Viscosity, laminar and turbulent flow, pressure drop'], [2, 4, 5],
        ['코팅·CMP·진공 배관을 이해할 때 쓴다', 'Used to understand coating, CMP and vacuum lines'],
        [[['스핀 코팅', 'Spin coating'], ['점도와 회전 속도로 감광액 두께가 정해진다', 'Viscosity and spin speed set the resist thickness']],
          [['CMP', 'CMP'], ['웨이퍼와 패드 사이 슬러리의 흐름이 연마에 영향을 준다', 'Slurry flow between wafer and pad affects polishing']],
          [['진공 배관', 'Vacuum lines'], ['압력이 아주 낮아지면 흐름의 성질이 바뀐다', 'At very low pressure the flow behaves differently']]],
        ['INT-00e9d81b'], 'TH-761ee350', ['lab', 'cmp']],
      ['transfer', 'b', 3, 3, ['열·물질전달', 'Heat & Mass Transfer'], ['확산, 대류, 전도, 경계층', 'Diffusion, convection, conduction, boundary layers'], [1, 4, 7],
        ['증착 균일도, 열처리, 패키지 방열에 모두 쓰인다', 'Used for film uniformity, thermal steps and package cooling'],
        [[['CVD', 'CVD'], ['가스 공급이 느린지 표면 반응이 느린지에 따라 균일도 대책이 다르다', 'Uniformity fixes differ if gas supply or surface reaction is the slow step']],
          [['열처리', 'Thermal steps'], ['웨이퍼를 빠르고 고르게 데우는 것이 중요하다', 'Heating the wafer fast and evenly matters']],
          [['패키지', 'Package'], ['칩에서 나는 열을 밖으로 빼는 길을 설계한다', 'You design the path that carries heat out of the chip']]],
        ['INT-767c473a', 'INT-455f7635'], 'TH-f17f4387', ['lab', 'lpcvd']],
      ['sep', 'b', 4, 1, ['분리공정', 'Separation Processes'], ['증류, 흡착, 이온교환, 막분리', 'Distillation, adsorption, ion exchange, membranes'], [0, 8],
        ['유틸리티·가스 직무를 노린다면 중요도가 올라간다', 'Matters more for utility and gas roles'],
        [[['초순수', 'Ultrapure water'], ['역삼투와 이온교환으로 불순물을 걸러 낸다', 'Reverse osmosis and ion exchange remove impurities']],
          [['가스·약품 정제', 'Purification'], ['원료의 불순물을 아주 낮게 관리한다', 'Impurities in source materials are kept extremely low']],
          [['배기 처리', 'Exhaust'], ['스크러버에서 유해 가스를 처리한다', 'Scrubbers treat hazardous gases']]],
        [['세정에 초순수를 써야 하는 이유와, 이온을 없애는 방법을 설명해 보세요.', 'Explain why cleaning needs ultrapure water and how ions are removed.']], 'TH-4c675e71', null],
      ['ochem', 'c', 1, 2, ['유기화학', 'Organic Chemistry'], ['작용기, 반응 메커니즘', 'Functional groups, reaction mechanisms'], [2, 4],
        ['감광액·소재 직무에서 특히 중요하다', 'Especially important for resist and materials roles'],
        [[['감광액', 'Photoresist'], ['빛을 받은 곳의 녹는 성질이 바뀌어 무늬가 생긴다', 'Exposed areas change solubility, which forms the pattern']],
          [['증착 원료', 'Precursors'], ['TEOS, TMA처럼 유기 성분을 가진 전구체를 쓴다', 'Precursors with organic groups such as TEOS and TMA are used']]],
        ['INT-3767db67'], 'TH-761ee350', ['lab', 'photo']],
      ['kin', 'c', 3, 3, ['반응공학', 'Reaction Engineering'], ['속도식, 아레니우스, 율속 단계', 'Rate laws, Arrhenius, rate-limiting steps'], [1, 3, 4],
        ['산화·증착·식각 속도를 설명하는 핵심이다', 'Central to explaining oxidation, deposition and etch rates'],
        [[['열산화', 'Oxidation'], ['얇을 때는 반응이, 두꺼울 때는 확산이 속도를 정한다(Deal-Grove)', 'Reaction limits thin oxides and diffusion limits thick ones (Deal-Grove)']],
          [['LPCVD', 'LPCVD'], ['표면 반응이 속도를 정하는 구간이라 온도 관리가 중요하다', 'It runs in the reaction-limited regime, so temperature control is critical']],
          [['식각', 'Etch'], ['온도와 라디칼 양이 식각 속도를 바꾼다', 'Temperature and radical supply change the etch rate']]],
        ['INT-be02d3db'], 'TH-c9ab4d6b', ['lab', 'furn']],
      ['poly', 'c', 4, 2, ['고분자공학', 'Polymer Engineering'], ['유리전이, 경화, 점탄성', 'Glass transition, curing, viscoelasticity'], [2, 7],
        ['패키지·감광 소재 직무에서 특히 중요하다', 'Especially important for packaging and resist materials'],
        [[['몰딩·언더필', 'Molding·underfill'], ['수지가 굳으면서 생기는 응력과 휨을 줄여야 한다', 'Stress and warpage from curing resin must be reduced']],
          [['감광액', 'Photoresist'], ['고분자의 구조가 해상도와 식각 내성에 영향을 준다', 'Polymer structure affects resolution and etch resistance']],
          [['CMP 패드', 'CMP pad'], ['패드의 단단함이 평탄도에 영향을 준다', 'Pad hardness affects planarity']]],
        ['INT-c4b5e05c'], 'TH-dfd15a32', null],
      ['math', 'd', 1, 1, ['공업수학', 'Engineering Math'], ['미분방정식, 행렬, 통계 기초', 'Differential equations, matrices, basic statistics'], [1, 4, 6],
        ['직접 묻기보다 다른 과목의 계산 도구로 쓰인다', 'More a tool for other subjects than a direct interview topic'],
        [[['확산 계산', 'Diffusion'], ['도핑 원자가 퍼지는 분포를 확산 방정식으로 구한다', 'The diffusion equation gives dopant profiles']],
          [['산화 모델', 'Oxide model'], ['산화막 성장식을 풀어 공정 시간을 정한다', 'Solving the growth equation sets the process time']],
          [['수율·품질', 'Yield·quality'], ['평균과 산포로 공정 상태를 판단한다', 'Mean and spread show the state of a process']]],
        ['INT-6bcd5124'], 'TH-7448ae6d', null],
      ['ctrl', 'd', 4, 2, ['공정제어', 'Process Control'], ['피드백, PID, 시간 지연', 'Feedback, PID, time delay'], [2, 3, 4],
        ['장비 제어와 공정 이상 관리에 쓰인다', 'Used for tool control and process monitoring'],
        [[['챔버 제어', 'Chamber control'], ['온도, 압력, 유량을 목표값에 맞춘다', 'Temperature, pressure and flow are held at target']],
          [['웨이퍼 간 보정', 'Run-to-run'], ['측정 결과로 다음 웨이퍼의 조건을 고친다', 'Measurements adjust the recipe for the next wafer']],
          [['이상 감시', 'Monitoring'], ['FDC와 SPC로 장비 이상을 잡는다', 'FDC and SPC catch tool problems']]],
        [['식각 깊이가 조금씩 얕아지고 있다면 무엇을 확인하고 어떻게 보정하겠어요?', 'Etch depth is slowly getting shallower. What would you check and how would you correct it?']], 'TH-d9bed0e1', ['jx', 'spc']],
      ['design', 'd', 5, 1, ['공정설계', 'Process Design'], ['장치 설계, 공정 흐름, 경제성', 'Equipment design, process flow, economics'], [8],
        ['설비·인프라 직무를 노린다면 중요도가 올라간다', 'Matters more for facility and infrastructure roles'],
        [[['팹 유틸리티', 'Fab utilities'], ['가스, 약품, 냉각수 공급과 배기 계통을 설계한다', 'Supply of gas, chemicals and cooling water, plus exhaust, is designed']],
          [['설비 도입', 'New equipment'], ['용량과 비용을 따져 장비를 검토한다', 'Tools are reviewed for capacity and cost']]],
        [['새 약품 공급 라인을 놓는다면 무엇부터 검토하겠어요?', 'If you were adding a new chemical supply line, what would you review first?']], 'TH-4c675e71', null],
      ['safety', 'e', 4, 2, ['화공안전', 'Process Safety'], ['위험성 평가, 폭발 범위, 독성', 'Risk assessment, flammability limits, toxicity'], [3, 4, 8],
        ['특수가스를 다루는 곳이라 중요하고, 환경안전 직무에서는 핵심이다', 'Fabs handle special gases; it is core for EHS roles'],
        [[['특수가스', 'Special gases'], ['실란은 공기에서 불이 붙고, 포스핀은 독성이 크다', 'Silane ignites in air and phosphine is highly toxic']],
          [['불산', 'HF'], ['피부에 닿으면 깊이 스며드는 약품이라 따로 관리한다', 'It penetrates deeply through skin, so it is handled separately']],
          [['인터록', 'Interlocks'], ['위험하면 장비가 스스로 멈추게 한다', 'Tools stop by themselves when something is unsafe']]],
        [['가스 누출 경보가 울리면 가장 먼저 무엇을 하겠어요?', 'A gas leak alarm goes off. What do you do first?']], 'TH-bea378b5', null],
      ['semi', 'e', 5, 3, ['반도체공정', 'Semiconductor Processing'], ['8대 공정, 소자 구조', 'The main process steps, device structure'], [0, 1, 2, 3, 4, 5, 6, 7],
        ['면접의 중심이 되는 과목이다', 'The center of most interviews'],
        [[['전체 흐름', 'Full flow'], ['앞에서 배운 과목이 어느 공정에 들어가는지 하나로 이어진다', 'It connects your earlier subjects to each process step']]],
        ['INT-9c45336d'], 'TH-920f76bf', null]
    ]
  };

  const POOL = [CHEM];
  const pick = (id, nid, tr, sem, lvl) => { const s = POOL.flatMap((m) => m.subjects).find((x) => x[0] === id).slice(); s[0] = nid; s[1] = tr; s[2] = sem; if (lvl) s[3] = lvl; return s; };

  const EE = {
    id: 'ee', name: ['전자공학', 'Electronic Eng.'], procs: [9, 0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['회로·신호', 'Circuits·Signals'], b: ['소자·공정', 'Devices·Process'], c: ['디지털·설계', 'Digital·Design'], d: ['수학·전자기', 'Math·EM'] },
    subjects: [
      pick('phys', 'ee_phys', 'b', 0),
      ['ee_prog', 'c', 0, 1, ['프로그래밍', 'Programming'], ['C·파이썬 기초, 자료구조', 'C and Python basics, data structures'], [9, 6],
        ['분석·설계 직무에서 도구로 쓰인다', 'Used as a tool in analysis and design roles'],
        [[['수율 분석', 'Yield analysis'], ['측정 데이터를 정리하고 불량이 몰린 곳을 찾는다', 'You organize test data and find where failures cluster']],
          [['설계 자동화', 'Design automation'], ['반복되는 설계·검증 작업을 스크립트로 줄인다', 'Scripts cut down repetitive design and verification work']]],
        [['Python으로 공정 데이터에서 이상 로트를 찾는다면 어떻게 하겠어요?', 'How would you find an abnormal lot in process data using Python?']], 'TH-7448ae6d', ['jx', 'wmap']],
      ['ee_circ', 'a', 1, 2, ['회로이론', 'Circuit Theory'], ['키르히호프 법칙, RC 과도응답, 임피던스', 'Kirchhoff’s laws, RC transient response, impedance'], [5, 6],
        ['배선 지연과 측정 장비를 이해하는 바탕이다', 'The base for wire delay and test equipment'],
        [[['배선', 'Interconnect'], ['배선의 저항과 용량이 신호를 늦추는 RC 지연을 만든다', 'Wire resistance and capacitance create RC delay']],
          [['웨이퍼 테스트', 'Wafer test'], ['프로브 접촉 저항이 측정값에 주는 오차를 따진다', 'You account for the error that probe contact resistance adds to measurements']]],
        ['INT-11070b3e'], 'TH-9f899ba0', ['lab', 'probe']],
      ['ee_math', 'd', 1, 1, ['공학수학', 'Engineering Math'], ['라플라스·푸리에 변환, 행렬, 미분방정식', 'Laplace and Fourier transforms, matrices, differential equations'], [9, 1, 4],
        ['직접 묻기보다 회로·소자 계산의 도구다', 'More a calculation tool for circuits and devices than a direct topic'],
        [[['확산 계산', 'Diffusion'], ['도핑 원자가 퍼지는 분포를 확산 방정식으로 구한다', 'The diffusion equation gives dopant profiles']],
          [['회로 해석', 'Circuit analysis'], ['라플라스·푸리에 변환으로 회로의 응답을 계산한다', 'Laplace and Fourier transforms give a circuit’s response']],
          [['소자 시뮬레이션', 'Device simulation'], ['연립 방정식을 수치로 풀어 소자 동작을 예측한다', 'Coupled equations are solved numerically to predict device behavior']]],
        ['INT-6bcd5124'], 'TH-c9ab4d6b', null],
      ['ee_logic', 'c', 1, 2, ['논리회로', 'Logic Circuits'], ['조합·순차 회로, 상태 머신, 플립플롭', 'Combinational and sequential logic, state machines, flip-flops'], [9, 6],
        ['디지털 설계와 테스트 직무의 기초다', 'The basics of digital design and test roles'],
        [[['칩 설계', 'Chip design'], ['RTL로 쓰는 모든 디지털 회로의 기본 구성이다', 'These are the building blocks of every digital circuit written in RTL']],
          [['스캔 테스트', 'Scan test'], ['플립플롭을 한 줄로 이어 불량 위치를 찾는다', 'Flip-flops are chained into a line to locate faults']],
          [['SRAM 셀', 'SRAM cell'], ['인버터 두 개를 맞물린 래치로 값을 저장한다', 'Two cross-coupled inverters form a latch that holds the value']]],
        [['플립플롭의 setup time과 hold time을 설명하고, 위반하면 어떻게 되는지 말해 보세요.', 'Explain setup and hold time of a flip-flop and what happens when they are violated.']], 'TH-71944c8d', ['jx', 'wave']],
      ['ee_amp', 'a', 2, 3, ['전자회로', 'Electronic Circuits'], ['다이오드, BJT·MOSFET 증폭기, 바이어스, 주파수 응답', 'Diodes, BJT and MOSFET amplifiers, biasing, frequency response'], [9],
        ['아날로그·회로 설계 면접의 중심이다', 'The center of analog and circuit design interviews'],
        [[['증폭기', 'Amplifiers'], ['공통 소스 증폭기의 이득을 트랜지스터 크기와 전류로 정한다', 'Transistor size and current set the gain of a common-source amplifier']],
          [['바이어스', 'Biasing'], ['전류원과 전류 거울로 트랜지스터를 알맞은 동작점에 둔다', 'Current sources and mirrors hold transistors at the right operating point']],
          [['주파수 응답', 'Frequency response'], ['기생 용량 때문에 높은 주파수에서 이득이 떨어진다', 'Parasitic capacitance makes gain fall at high frequency']]],
        [['공통 소스 증폭기의 이득을 높이려면 어떤 설계 변수를 조절하겠어요?', 'Which design variables would you adjust to raise the gain of a common-source amplifier?']], 'TH-0525b7c9', null],
      ['ee_semiphys', 'b', 2, 3, ['반도체물리', 'Semiconductor Physics'], ['에너지 밴드, 캐리어 농도, 드리프트·확산, PN 접합', 'Energy bands, carrier concentration, drift and diffusion, PN junction'], [0, 4],
        ['소자·공정 면접 질문의 출발점이다', 'The starting point of device and process interview questions'],
        [[['도핑', 'Doping'], ['불순물로 전자와 정공의 수를 정한다', 'Impurities set the number of electrons and holes']],
          [['PN 접합', 'PN junction'], ['이온 주입으로 반대 종류 영역을 맞붙여 만든다', 'Ion implantation forms regions of opposite type that meet at a junction']],
          [['웨이퍼', 'Wafer'], ['실리콘의 밴드갭이 소자가 동작하는 온도 범위를 정한다', 'The bandgap of silicon sets the temperature range where devices work']]],
        ['INT-5768f33b'], 'TH-cde4e3c7', ['lab', 'ion']],
      ['ee_em', 'd', 2, 2, ['전자기학', 'Electromagnetics'], ['맥스웰 방정식, 전송선, 전자기파', 'Maxwell’s equations, transmission lines, electromagnetic waves'], [3, 5, 7],
        ['플라즈마, 배선 신호, 패키지 설계에서 만난다', 'Shows up in plasma, signal wiring and package design'],
        [[['플라즈마', 'Plasma'], ['RF 전력을 챔버에 넣을 때 임피던스를 맞춰 반사를 줄인다', 'When RF power enters the chamber, impedance matching reduces reflection']],
          [['고속 배선', 'High-speed wiring'], ['선이 길고 신호가 빠르면 끝에서 신호가 반사된다', 'Long lines with fast signals reflect at their ends']],
          [['패키지', 'Package'], ['신호선과 전원선 사이의 전자기 간섭을 줄인다', 'You reduce electromagnetic interference between signal and power lines']]],
        [['RF 플라즈마 장비에서 반사 전력이 커지면 무엇을 의심하겠어요?', 'In an RF plasma tool, what would you suspect when reflected power rises?']], 'TH-f680dfa8', ['lab', 'etch']],
      ['ee_arch', 'c', 2, 2, ['컴퓨터구조', 'Computer Architecture'], ['CPU 구조, 파이프라인, 메모리 계층', 'CPU structure, pipelines, memory hierarchy'], [9],
        ['칩의 종류와 메모리 계층을 이해할 때 쓴다', 'Used to understand chip types and the memory hierarchy'],
        [[['시스템 반도체', 'System chips'], ['CPU와 GPU가 명령을 어떻게 처리하는지 안다', 'You learn how CPUs and GPUs process instructions']],
          [['메모리 계층', 'Memory hierarchy'], ['캐시는 SRAM, 메인 메모리는 DRAM, 저장은 NAND를 쓰는 이유가 여기서 나온다', 'This is why caches use SRAM, main memory DRAM and storage NAND']],
          [['설계 목표', 'Design goals'], ['속도, 전력, 면적을 함께 따진다', 'Speed, power and area are weighed together']]],
        [['캐시에는 SRAM을, 메인 메모리에는 DRAM을 쓰는 이유를 설명해 보세요.', 'Explain why caches use SRAM and main memory uses DRAM.']], 'TH-5a3b5410', null],
      ['ee_sig', 'a', 3, 1, ['신호및시스템', 'Signals & Systems'], ['푸리에 변환, 샘플링, 필터', 'Fourier transform, sampling, filters'], [9],
        ['RF·아날로그 설계 직무라면 중요도가 올라간다', 'Matters more for RF and analog design roles'],
        [[['ADC·DAC', 'ADC·DAC'], ['샘플링 이론으로 신호를 잃지 않는 읽기 속도를 정한다', 'Sampling theory sets how fast you must read to keep the signal']],
          [['필터', 'Filters'], ['원하지 않는 잡음을 걸러 내는 회로를 설계한다', 'You design circuits that filter out unwanted noise']]],
        [['샘플링 주파수를 신호 최고 주파수의 두 배보다 낮추면 어떤 일이 생기나요?', 'What happens if the sampling frequency is below twice the highest signal frequency?']], 'TH-728d20cb', null],
      ['ee_dev', 'b', 3, 3, ['반도체소자', 'Semiconductor Devices'], ['PN 다이오드, MOS 커패시터, MOSFET, 누설 전류', 'PN diodes, MOS capacitors, MOSFETs, leakage current'], [1, 4],
        ['소자 직무의 핵심이고, 공정 직무도 자주 물어본다', 'Core for device roles and often asked in process roles too'],
        [[['게이트 산화막', 'Gate oxide'], ['열산화로 만든 얇은 산화막이 소자의 문턱 전압에 영향을 준다', 'The thin thermal oxide affects the transistor threshold voltage']],
          [['문턱 전압 조정', 'Threshold tuning'], ['이온 주입의 양으로 원하는 문턱 전압에 맞춘다', 'The implant dose tunes the threshold voltage']],
          [['미세화', 'Scaling'], ['채널이 짧아질수록 누설이 늘어서 공정으로 대책을 세운다', 'Shorter channels leak more, so process changes are needed']]],
        ['INT-2c535e03'], 'TH-d16eb481', null],
      ['ee_hdl', 'c', 3, 2, ['디지털시스템설계', 'Digital System Design'], ['Verilog/HDL, 상태 머신 설계, 시뮬레이션', 'Verilog/HDL, state machine design, simulation'], [9],
        ['설계·검증 직무에서 직접 쓰는 과목이다', 'Used directly in design and verification roles'],
        [[['RTL', 'RTL'], ['회로를 코드로 써서 동작을 정의한다', 'You define behavior by writing the circuit as code']],
          [['검증', 'Verification'], ['테스트벤치로 설계가 의도대로 동작하는지 확인한다', 'Testbenches check that the design behaves as intended']],
          [['합성', 'Synthesis'], ['코드가 게이트로 바뀌어 실제 회로가 된다', 'The code is turned into gates, which become the real circuit']]],
        [['조합회로를 Verilog로 쓸 때 의도하지 않은 래치가 생기는 이유를 설명해 보세요.', 'Explain why an unintended latch can appear when you write combinational logic in Verilog.']], 'TH-2ba865bf', null],
      ['ee_prob', 'd', 3, 2, ['확률및통계', 'Probability & Statistics'], ['확률변수, 정규분포, 가설검정', 'Random variables, normal distribution, hypothesis testing'], [6],
        ['수율과 품질 관리에서 쓰인다', 'Used in yield and quality control'],
        [[['수율', 'Yield'], ['칩 불량을 확률로 보고 수율을 예측한다', 'Defects are treated as probabilities to predict yield']],
          [['SPC', 'SPC'], ['평균과 산포로 공정이 벗어났는지 잡는다', 'Mean and spread tell you when a process drifts']],
          [['조건 비교', 'Comparing conditions'], ['가설검정으로 조건을 바꾼 효과가 우연인지 판단한다', 'Hypothesis tests judge whether a change had a real effect']]],
        [['공정 조건을 바꾼 뒤 측정값이 달라졌을 때 우연인지 효과인지 어떻게 판단하겠어요?', 'After changing a process condition, how would you tell chance from a real effect?']], 'TH-7448ae6d', ['jx', 'spc']],
      ['ee_proc', 'b', 4, 3, ['반도체공정', 'Semiconductor Processing'], ['8대 공정, 소자 제작 흐름', 'The main process steps and how a device is built'], [0, 1, 2, 3, 4, 5, 6, 7],
        ['면접의 중심이 되는 과목이다', 'The center of most interviews'],
        [[['전체 흐름', 'Full flow'], ['소자와 회로가 어떤 공정을 거쳐 만들어지는지 하나로 이어진다', 'It connects devices and circuits to the steps that build them']]],
        ['INT-9c45336d'], 'TH-920f76bf', null],
      ['ee_vlsi', 'c', 4, 2, ['VLSI설계', 'VLSI Design'], ['레이아웃, 타이밍, 전력, 설계 규칙', 'Layout, timing, power, design rules'], [9, 2, 5],
        ['설계 직무에서 핵심이다', 'Core for design roles'],
        [[['타이밍', 'Timing'], ['신호가 정해진 시간 안에 도착하는지가 칩의 속도를 정한다', 'Whether signals arrive in time sets the chip’s speed']],
          [['배치·배선', 'Place and route'], ['배선 지연과 혼잡을 보고 블록을 놓고 선을 잇는다', 'Blocks are placed and wired with wire delay and congestion in mind']],
          [['설계 규칙', 'Design rules'], ['공정이 만들 수 있는 최소 폭과 간격을 지켜서 그린다', 'Layouts keep to the minimum width and spacing the process can make']]],
        [['타이밍 위반이 났을 때 고칠 수 있는 방법을 말해 보세요.', 'Name ways to fix a timing violation.']], 'TH-12a1f01a', ['jx', 'eco']],
      ['ee_aic', 'a', 5, 2, ['아날로그집적회로', 'Analog IC Design'], ['연산증폭기, 전류 거울, PLL, ADC', 'Op-amps, current mirrors, PLL, ADC'], [9],
        ['아날로그 설계 직무에서 핵심이다', 'Core for analog design roles'],
        [[['전원 회로', 'Power'], ['LDO가 칩 안에서 전원을 안정하게 만든다', 'An LDO keeps the on-chip supply stable']],
          [['클록', 'Clock'], ['PLL이 기준 클록을 곱해 빠른 클록을 만든다', 'A PLL multiplies a reference clock into a fast one']],
          [['매칭', 'Matching'], ['소자 크기와 배치를 맞춰 오차를 줄인다', 'Matching size and placement reduces error']]],
        [['두 트랜지스터가 서로 매칭되게 레이아웃할 때 신경 쓸 점을 말해 보세요.', 'What should you watch for when laying out two transistors to match?']], 'TH-9b894589', null]
    ]
  };

  const MS = {
    id: 'ms', name: ['신소재공학', 'Materials Sci.'], procs: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['구조·분석', 'Structure·Analysis'], b: ['열·확산', 'Thermo·Diffusion'], c: ['물성', 'Properties'], d: ['박막·공정', 'Film·Process'], e: ['소재군', 'Material Classes'] },
    subjects: [
      pick('gchem', 'ms_gchem', 'a', 0),
      pick('phys', 'ms_phys', 'c', 0),
      ['ms_sci', 'a', 1, 3, ['재료과학', 'Materials Science'], ['결정 구조, 점결함·전위, 원자 결합', 'Crystal structure, point defects and dislocations, atomic bonding'], [0, 4],
        ['결정과 결함은 소재 면접의 출발점이다', 'Crystals and defects are where materials interviews start'],
        [[['웨이퍼', 'Wafer'], ['실리콘은 다이아몬드 구조의 단결정이라 방향마다 성질이 다르다', 'Silicon is a single crystal with a diamond structure, so properties depend on direction']],
          [['결함', 'Defects'], ['전위나 빈자리가 누설 전류를 늘리고 수율을 떨어뜨린다', 'Dislocations and vacancies raise leakage and lower yield']],
          [['이온 주입 뒤', 'After implant'], ['주입으로 깨진 결정을 열처리로 되돌린다', 'Heat treatment repairs the crystal damaged by implantation']]],
        ['INT-7ad7cdcf'], 'TH-74292fee', null],
      ['ms_math', 'b', 1, 1, ['공학수학', 'Engineering Math'], ['미분방정식, 행렬, 통계 기초', 'Differential equations, matrices, basic statistics'], [1, 4, 6],
        ['직접 묻기보다 확산 계산의 도구로 쓰인다', 'More a tool for diffusion calculations than a direct topic'],
        [[['확산 계산', 'Diffusion'], ['도핑 원자가 퍼지는 분포를 확산 방정식으로 구한다', 'The diffusion equation gives dopant profiles']],
          [['산화 모델', 'Oxide model'], ['산화막 성장식을 풀어 공정 시간을 정한다', 'Solving the growth equation sets the process time']],
          [['수율·품질', 'Yield·quality'], ['평균과 산포로 공정 상태를 판단한다', 'Mean and spread show the state of a process']]],
        ['INT-6bcd5124'], 'TH-7448ae6d', null],
      ['ms_phase', 'a', 2, 2, ['상평형·상태도', 'Phase Equilibria'], ['상태도, 고용체, 공정(共晶) 반응', 'Phase diagrams, solid solutions, eutectic reactions'], [0, 5, 7],
        ['단결정 성장, 합금, 솔더를 이해한다', 'Helps you understand crystal growth, alloys and solder'],
        [[['단결정 성장', 'Crystal growth'], ['굳을 때 불순물이 어느 쪽으로 몰리는지 상태도로 읽는다', 'The phase diagram shows which side impurities favor as the melt solidifies']],
          [['금속 접합', 'Metal contact'], ['금속과 실리콘이 만드는 화합물이 접촉 저항을 정한다', 'The compound a metal forms with silicon sets contact resistance']],
          [['솔더', 'Solder'], ['합금 조성에 따라 녹는점이 달라진다', 'The alloy composition sets the melting point']]],
        ['INT-283439a0'], 'TH-3f354574', null],
      ['ms_thermo', 'b', 2, 2, ['재료열역학', 'Materials Thermodynamics'], ['자유에너지, 상 안정성, 화학 퍼텐셜', 'Free energy, phase stability, chemical potential'], [1, 4, 5],
        ['반응이 일어날 조건과 계면 반응을 판단한다', 'Used to judge when reactions happen and how interfaces react'],
        [[['실리사이드', 'Silicide'], ['금속과 실리콘이 반응해 화합물을 만들 수 있는지 판단한다', 'You judge whether a metal and silicon can react to form a compound']],
          [['산화', 'Oxidation'], ['실리콘이 산화막으로 바뀌기 쉬운 조건을 따진다', 'You work out the conditions where silicon readily oxidizes']],
          [['배선 계면', 'Interconnect interface'], ['구리와 주변 재료가 서로 반응하지 않게 막을 고른다', 'You choose layers that keep copper from reacting with its surroundings']]],
        ['INT-b0f543e0'], 'TH-e60ec1a1', null],
      ['ms_elec', 'c', 2, 3, ['전자재료', 'Electronic Materials'], ['밴드 구조, 전도, 유전, 자성', 'Band structure, conduction, dielectrics, magnetism'], [0, 4, 5],
        ['소자 재료를 고르는 근거다', 'The basis for choosing device materials'],
        [[['반도체', 'Semiconductors'], ['도핑으로 전도도를 조절한다', 'Doping tunes conductivity']],
          [['절연체', 'Insulators'], ['유전율이 커패시터와 게이트 성능을 정한다', 'Permittivity sets capacitor and gate performance']],
          [['금속', 'Metals'], ['저항과 전자 이동을 따져 배선 재료를 고른다', 'Resistance and electromigration guide the choice of wiring metal']]],
        ['INT-173f47a7'], 'TH-cde4e3c7', null],
      ['ms_kin', 'b', 3, 2, ['재료속도론', 'Kinetics of Materials'], ['확산, 활성화 에너지, 핵생성', 'Diffusion, activation energy, nucleation'], [1, 4, 5],
        ['도핑, 산화, 배선 속의 확산을 설명한다', 'Explains diffusion in doping, oxidation and wiring'],
        [[['도핑', 'Doping'], ['열처리 때 불순물이 퍼지는 거리를 계산한다', 'You calculate how far impurities spread during heat treatment']],
          [['산화', 'Oxidation'], ['두꺼워질수록 확산이 속도를 정한다(Deal-Grove)', 'As the oxide thickens, diffusion sets the rate (Deal-Grove)']],
          [['구리 확산', 'Copper diffusion'], ['배리어 메탈이 구리가 절연막으로 퍼지는 것을 막는다', 'A barrier metal stops copper from diffusing into the insulator']]],
        ['INT-a5a2d520'], 'TH-262a617f', ['lab', 'furn']],
      ['ms_mech', 'c', 3, 1, ['재료의 기계적 성질', 'Mechanical Properties'], ['응력·변형, 파괴, 피로, 크리프', 'Stress and strain, fracture, fatigue, creep'], [4, 7],
        ['패키지·박막 신뢰성 직무라면 중요도가 올라간다', 'Matters more for package and film reliability roles'],
        [[['박막 응력', 'Film stress'], ['막이 휘거나 갈라지지 않게 두께와 온도를 맞춘다', 'Thickness and temperature are tuned so films neither bend nor crack']],
          [['패키지 휨', 'Package warpage'], ['온도가 변할 때 재료마다 줄어드는 정도가 달라 휜다', 'Materials shrink by different amounts as temperature changes, so packages warp']],
          [['신뢰성', 'Reliability'], ['열 사이클이 반복되면 범프와 솔더가 피로로 깨질 수 있다', 'Repeated thermal cycles can fatigue bumps and solder until they crack']]],
        ['INT-c4b5e05c'], 'TH-dfd15a32', null],
      ['ms_surf', 'd', 3, 2, ['표면·계면', 'Surfaces & Interfaces'], ['표면 에너지, 젖음, 흡착, 접착', 'Surface energy, wetting, adsorption, adhesion'], [0, 4, 7],
        ['세정, 증착 초기, 접합을 설명한다', 'Explains cleaning, early film growth and bonding'],
        [[['세정', 'Cleaning'], ['오염이 표면에 붙는 이유와 떼어 내는 방법을 안다', 'You learn why contaminants stick and how to remove them']],
          [['박막 성장 초기', 'Early film growth'], ['표면에서 핵이 생기는 방식이 막의 균일성을 정한다', 'How nuclei form on the surface decides film uniformity']],
          [['접합', 'Bonding'], ['표면이 깨끗하고 평평해야 맞붙는다(하이브리드 본딩)', 'Surfaces must be clean and flat to bond (hybrid bonding)']]],
        [['증착한 막이 아래 층에서 잘 떨어진다면 계면에서 무엇을 확인하겠어요?', 'If a deposited film peels from the layer below, what would you check at the interface?']], 'TH-331f30c3', null],
      ['ms_anal', 'a', 4, 2, ['재료분석', 'Materials Analysis'], ['XRD, SEM·TEM, 표면 분석', 'XRD, SEM and TEM, surface analysis'], [3, 4, 6],
        ['불량 분석과 계측 직무에서 핵심이다', 'Core for failure analysis and metrology roles'],
        [[['계측', 'Metrology'], ['CD-SEM으로 패턴 크기를 잰다', 'A CD-SEM measures pattern dimensions']],
          [['단면 분석', 'Cross-section'], ['TEM으로 박막 두께와 계면 상태를 본다', 'TEM shows film thickness and interface condition']],
          [['불량 분석', 'Failure analysis'], ['불량 위치를 찾고 단면으로 원인을 확인한다', 'You locate the failure and confirm the cause in cross-section']]],
        ['INT-8d08e6a5'], 'TH-5a3e7f53', ['lab', 'met']],
      ['ms_trans', 'b', 4, 2, ['상변태', 'Phase Transformations'], ['응고, 석출, 재결정, 결정립 성장', 'Solidification, precipitation, recrystallization, grain growth'], [1, 5, 7],
        ['열처리로 재료 상태가 바뀌는 이유를 설명한다', 'Explains why heat treatment changes a material'],
        [[['어닐링', 'Annealing'], ['열처리로 결정립이 자라고 결함이 줄어든다', 'Heat treatment grows grains and reduces defects']],
          [['구리 배선', 'Copper wiring'], ['도금한 구리가 열처리에서 재결정되며 저항이 내려간다', 'Plated copper recrystallizes during anneal and its resistance drops']],
          [['솔더', 'Solder'], ['굳을 때 생기는 조직이 접합 강도를 정한다', 'The microstructure formed on solidifying sets joint strength']]],
        ['INT-03fabda1'], 'TH-c43c6705', null],
      ['ms_film', 'd', 4, 3, ['박막공학', 'Thin Film Engineering'], ['핵생성·성장, PVD·CVD·ALD, 막 응력', 'Nucleation and growth, PVD, CVD and ALD, film stress'], [4, 5],
        ['증착 직무 면접의 중심이다', 'The center of deposition interviews'],
        [[['증착 방법', 'Deposition methods'], ['PVD, CVD, ALD의 장단점을 비교해 고르는 일이다', 'You compare PVD, CVD and ALD and pick the right one']],
          [['단차 피복', 'Step coverage'], ['깊은 홈 안까지 막을 고르게 입힌다', 'The film must coat deep trenches evenly']],
          [['막 특성', 'Film properties'], ['두께, 밀도, 응력을 증착 조건으로 조절한다', 'Thickness, density and stress are tuned through deposition conditions']]],
        ['INT-967a60d3'], 'TH-1b001cd2', ['lab', 'pvd']],
      pick('semi', 'ms_semi', 'd', 5),
      ['ms_semimat', 'e', 3, 2, ['반도체재료', 'Semiconductor Materials'], ['실리콘, 화합물 반도체(SiC·GaN), 유전체', 'Silicon, compound semiconductors (SiC, GaN), dielectrics'], [0, 4],
        ['재료·소재 직무에서 특히 중요하다', 'Especially important for materials roles'],
        [[['실리콘 웨이퍼', 'Silicon wafer'], ['순도와 결정 품질이 소자 수율을 정한다', 'Purity and crystal quality set device yield']],
          [['화합물 반도체', 'Compound semiconductors'], ['전력과 고주파 소자에는 SiC, GaN을 쓴다', 'SiC and GaN are used in power and high-frequency devices']],
          [['게이트 절연막', 'Gate dielectric'], ['High-k 재료로 누설을 줄이면서 성능을 지킨다', 'High-k materials cut leakage while keeping performance']]],
        ['INT-32fc4415'], 'TH-7de81ff2', null],
      ['ms_ceram', 'e', 4, 2, ['세라믹재료', 'Ceramic Materials'], ['산화물·질화물, 유전체, 소결', 'Oxides and nitrides, dielectrics, sintering'], [1, 4, 5],
        ['절연막과 장비 부품 소재를 이해한다', 'Helps you understand insulating films and tool parts'],
        [[['절연막', 'Insulating films'], ['SiO2, SiN 같은 세라믹 막이 소자 사이를 막는다', 'Ceramic films such as SiO2 and SiN isolate devices']],
          [['Low-k', 'Low-k'], ['유전율을 낮추면 배선 지연은 줄지만 막이 기계적으로 약해진다', 'Lower permittivity cuts wire delay but weakens the film mechanically']],
          [['장비 부품', 'Tool parts'], ['챔버 안 부품은 플라즈마에 잘 견디는 세라믹을 쓴다', 'Parts inside chambers use ceramics that resist plasma']]],
        ['INT-37f6f7cf'], 'TH-5ecb8601', null],
      pick('poly', 'ms_poly', 'e', 5)
    ]
  };

  POOL.push(EE, MS);

  const PH = {
    id: 'ph', name: ['물리학', 'Physics'], procs: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['역학·열·통계', 'Mechanics·Thermal'], b: ['전자기·광학', 'EM·Optics'], c: ['양자·고체', 'Quantum·Solid'], d: ['수학·실험', 'Math·Lab'], e: ['소자·공정', 'Devices·Process'] },
    subjects: [
      pick('phys', 'ph_phys', 'a', 0),
      ['ph_mech', 'a', 1, 2, ['고전역학', 'Classical Mechanics'], ['운동 방정식, 라그랑주 역학, 진동', 'Equations of motion, Lagrangian mechanics, oscillations'], [2, 3, 4],
        ['장비가 움직이는 원리를 설명할 때 바탕이 된다', 'The base for explaining how tools move particles and stages'],
        [[['이온 주입', 'Ion implant'], ['전기장과 자기장 속에서 이온이 휘는 궤적으로 원하는 이온만 고른다', 'Ions curve in electric and magnetic fields, which selects the ones you want']],
          [['노광 스테이지', 'Scanner stage'], ['웨이퍼를 정밀하게 움직이면서 진동을 줄인다', 'The stage moves the wafer precisely while damping vibration']],
          [['플라즈마 식각', 'Plasma etch'], ['표면 근처의 전기장이 이온을 가속한다', 'The electric field near the surface accelerates ions']]],
        [['이온 주입기에서 원하는 이온만 골라내는 원리를 설명해 보세요.', 'Explain how an ion implanter selects only the ions you want.']], 'TH-8f966f95', ['lab', 'ion']],
      ['ph_therm', 'a', 2, 2, ['열물리학', 'Thermal Physics'], ['열역학 법칙, 엔트로피, 상전이', 'Laws of thermodynamics, entropy, phase transitions'], [0, 1, 7],
        ['열처리와 방열을 설명할 때 쓴다', 'Used to explain heat treatment and cooling'],
        [[['열처리', 'Heat treatment'], ['웨이퍼를 빠르게 데울 때 복사와 전도로 열이 오간다', 'Heat moves by radiation and conduction when a wafer is heated quickly']],
          [['결정 성장', 'Crystal growth'], ['굳을 때 나오는 열이 성장 속도와 결정 모양에 영향을 준다', 'Heat released on solidifying affects growth rate and crystal shape']],
          [['방열', 'Cooling'], ['칩에서 나는 열을 밖으로 빼는 길을 설계한다', 'You design the path that carries heat out of the chip']]],
        ['INT-455f7635'], 'TH-f17f4387', null],
      ['ph_stat', 'a', 4, 2, ['통계물리학', 'Statistical Physics'], ['볼츠만 분포, 페르미-디랙 분포', 'Boltzmann distribution, Fermi-Dirac distribution'], [0, 4],
        ['캐리어와 누설 전류의 온도 의존성을 설명한다', 'Explains how carriers and leakage depend on temperature'],
        [[['캐리어 분포', 'Carrier distribution'], ['전자가 에너지 준위를 채우는 확률이 페르미 준위를 정한다', 'The probability of electrons filling levels defines the Fermi level']],
          [['누설 전류', 'Leakage'], ['온도가 오르면 열로 넘는 전자가 지수적으로 늘어난다', 'As temperature rises, thermally excited electrons grow exponentially']],
          [['열 활성 과정', 'Thermally activated steps'], ['확산과 반응 속도가 온도에 따라 달라지는 이유다', 'This is why diffusion and reaction rates change with temperature']]],
        [['온도가 올라가면 누설 전류가 지수적으로 커지는 이유를 설명해 보세요.', 'Explain why leakage current grows exponentially with temperature.']], 'TH-cff1d71d', null],
      pick('ee_em', 'ph_em', 'b', 2),
      ['ph_opt', 'b', 3, 3, ['광학', 'Optics'], ['간섭·회절, 렌즈, 파장과 해상도', 'Interference and diffraction, lenses, wavelength and resolution'], [2, 4],
        ['노광 면접 질문의 바탕이다', 'The base of lithography interview questions'],
        [[['노광', 'Lithography'], ['해상도는 파장과 렌즈의 크기(개구수)로 정해진다', 'Resolution is set by wavelength and lens aperture (numerical aperture)']],
          [['막 두께 측정', 'Film thickness'], ['빛의 간섭으로 박막 두께를 잰다', 'Light interference is used to measure film thickness']],
          [['광학 검사', 'Optical inspection'], ['빛이 산란되는 모습으로 웨이퍼 위 결함을 찾는다', 'Scattered light reveals defects on the wafer']]],
        ['INT-25bab19e'], 'TH-d601e628', ['lab', 'photo']],
      ['ph_plasma', 'b', 5, 3, ['플라즈마물리', 'Plasma Physics'], ['방전, 시스(sheath), 이온 에너지, 라디칼', 'Discharges, sheath, ion energy, radicals'], [3, 4],
        ['식각·증착 장비 원리의 핵심이다', 'Core to how etch and deposition tools work'],
        [[['식각', 'Etch'], ['시스 전압이 이온의 에너지와 방향을 정한다', 'The sheath voltage sets ion energy and direction']],
          [['PECVD', 'PECVD'], ['플라즈마가 가스를 쪼개 낮은 온도에서도 막을 만든다', 'Plasma breaks gases apart so films grow at lower temperature']],
          [['챔버 세정', 'Chamber clean'], ['플라즈마로 챔버 벽의 증착물을 떼어 낸다', 'Plasma removes deposits from chamber walls']]],
        ['INT-002'], 'TH-38867', ['lab', 'etch']],
      ['ph_qm', 'c', 3, 3, ['양자역학', 'Quantum Mechanics'], ['슈뢰딩거 방정식, 터널링, 에너지 준위', 'Schrödinger equation, tunneling, energy levels'], [1, 4],
        ['누설 전류와 메모리 동작을 설명하는 핵심이다', 'Central to explaining leakage and memory operation'],
        [[['터널링', 'Tunneling'], ['아주 얇은 산화막을 전자가 뚫고 지나 누설이 생긴다', 'Electrons tunnel through very thin oxides and cause leakage']],
          [['플래시 메모리', 'Flash memory'], ['전자를 터널링으로 넣고 빼서 정보를 저장한다', 'Data is stored by moving electrons in and out by tunneling']],
          [['밴드 구조', 'Band structure'], ['결정의 주기적인 퍼텐셜이 에너지 밴드와 갭을 만든다', 'The crystal’s periodic potential creates bands and gaps']]],
        [['게이트 산화막이 얇아지면 누설이 늘어나는 이유를 양자역학으로 설명해 보세요.', 'Explain with quantum mechanics why leakage grows as the gate oxide gets thinner.']], 'TH-10579be8', null],
      ['ph_solid', 'c', 4, 3, ['고체물리', 'Solid State Physics'], ['결정 구조, 밴드 이론, 포논', 'Crystal structure, band theory, phonons'], [0, 4, 7],
        ['반도체 재료의 성질을 설명하는 중심이다', 'The center of explaining semiconductor material properties'],
        [[['밴드 구조', 'Bands'], ['직접 갭과 간접 갭이 소자 용도를 가르는 이유다', 'Direct and indirect gaps decide what devices a material suits']],
          [['열전도', 'Heat conduction'], ['포논이 열을 나르는 방식이 방열 설계에 영향을 준다', 'How phonons carry heat shapes cooling design']],
          [['결정 방향', 'Crystal orientation'], ['웨이퍼의 면방위에 따라 식각과 소자 특성이 다르다', 'Wafer orientation changes etching and device behavior']]],
        ['INT-303be568'], 'TH-9f216132', null],
      pick('ee_semiphys', 'ph_semiphys', 'c', 5),
      ['ph_math', 'd', 1, 1, ['수리물리', 'Mathematical Physics'], ['벡터 해석, 푸리에, 편미분방정식, 복소해석', 'Vector calculus, Fourier analysis, PDEs, complex analysis'], [1, 3, 4],
        ['직접 묻기보다 계산의 도구로 쓰인다', 'More a calculation tool than a direct interview topic'],
        [[['확산', 'Diffusion'], ['도핑 원자가 퍼지는 분포를 편미분방정식으로 푼다', 'Dopant spreading is solved as a partial differential equation']],
          [['장 해석', 'Field analysis'], ['플라즈마와 전자기장의 분포를 계산한다', 'You compute plasma and electromagnetic field distributions']],
          [['오차 처리', 'Error handling'], ['측정 오차를 통계로 다룬다', 'Measurement errors are handled statistically']]],
        ['INT-6bcd5124'], 'TH-c9ab4d6b', null],
      ['ph_exp', 'd', 2, 2, ['물리실험·계측', 'Experimental Physics'], ['측정 오차, 센서, 진공, 데이터 분석', 'Measurement error, sensors, vacuum, data analysis'], [3, 4, 6],
        ['장비·계측·분석 직무에서 손에 익은 경험으로 쓰인다', 'Hands-on experience that carries into tool, metrology and analysis roles'],
        [[['계측', 'Metrology'], ['오차와 반복성을 따져 측정을 믿을 수 있는지 판단한다', 'You judge whether a measurement can be trusted from its error and repeatability']],
          [['진공', 'Vacuum'], ['진공 펌프와 게이지를 다뤄 본 경험이 장비 직무에 이어진다', 'Experience with pumps and gauges carries into equipment roles']],
          [['데이터 분석', 'Data analysis'], ['측정값을 정리해 원인을 좁힌다', 'You organize measurements to narrow down causes']]],
        [['같은 시료의 측정값이 매번 조금씩 다르다면 어떻게 원인을 찾겠어요?', 'If the same sample gives slightly different readings each time, how would you find the cause?']], 'TH-1886d83d', ['lab', 'met']],
      ['ph_comp', 'd', 3, 2, ['전산물리', 'Computational Physics'], ['수치해석, 몬테카를로, 분자동력학', 'Numerical methods, Monte Carlo, molecular dynamics'], [1, 3, 4],
        ['TCAD와 시뮬레이션 직무에서 핵심이다', 'Core for TCAD and simulation roles'],
        [[['TCAD', 'TCAD'], ['공정·소자 시뮬레이터가 방정식을 수치로 풀어 준다', 'Process and device simulators solve the equations numerically']],
          [['몬테카를로', 'Monte Carlo'], ['이온 주입 분포나 플라즈마 속 입자의 움직임을 확률로 따라간다', 'Ion implant profiles and plasma particles are followed statistically']],
          [['공정 예측', 'Process prediction'], ['실험 전에 조건을 바꿔 보며 결과를 예측한다', 'You try conditions on a computer before running experiments']]],
        [['TCAD로 도핑 분포를 시뮬레이션할 때 어떤 입력과 가정이 결과를 가장 크게 바꾸나요?', 'When simulating a doping profile in TCAD, which inputs and assumptions change the result most?']], 'TH-8f966f95', null],
      pick('ee_dev', 'ph_dev', 'e', 4),
      pick('semi', 'ph_semi', 'e', 5)
    ]
  };

  const ME = {
    id: 'me', name: ['기계공학', 'Mechanical Eng.'], procs: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['역학·재료', 'Mechanics·Materials'], b: ['열·유체', 'Thermal·Fluids'], c: ['설계·제작', 'Design·Making'], d: ['제어·계측', 'Control·Sensing'], e: ['기초·반도체', 'Basics·Chips'] },
    subjects: [
      pick('phys', 'me_phys', 'e', 0),
      ['me_cad', 'c', 0, 1, ['기계제도·CAD', 'Drafting & CAD'], ['도면 읽기, 3D 모델링, 공차 표기', 'Reading drawings, 3D modeling, tolerances'], [3, 4, 8],
        ['설비 직무라면 중요도가 올라간다', 'Matters more for facility and equipment roles'],
        [[['부품 도면', 'Part drawings'], ['챔버 부품의 모양과 공차를 도면으로 정한다', 'Drawings define the shape and tolerance of chamber parts']],
          [['개선', 'Improvements'], ['소모품과 지그를 직접 설계해 작업을 쉽게 만든다', 'You design consumables and jigs to make work easier']],
          [['설비 배치', 'Layout'], ['장비와 배관을 3D로 놓아 보고 간섭을 확인한다', 'Tools and piping are laid out in 3D to check clashes']]],
        [['장비 부품 도면에서 공차를 정할 때 무엇을 따지겠어요?', 'What do you consider when setting tolerances on an equipment part drawing?']], 'TH-ffa1f53c', null],
      ['me_math', 'e', 1, 1, ['공업수학', 'Engineering Math'], ['미분방정식, 선형대수, 푸리에·라플라스', 'Differential equations, linear algebra, Fourier and Laplace transforms'], [4, 7, 8],
        ['진동·열·제어 계산의 도구다', 'A calculation tool for vibration, heat and control'],
        [[['진동 해석', 'Vibration'], ['운동 방정식을 풀어 흔들림을 예측한다', 'Solving the equation of motion predicts shaking']],
          [['열 해석', 'Heat'], ['열전도 방정식으로 온도 분포를 구한다', 'The heat equation gives temperature distributions']],
          [['제어', 'Control'], ['라플라스 변환으로 시스템 응답을 계산한다', 'Laplace transforms give a system’s response']]],
        [['열전도 방정식으로 웨이퍼의 온도 분포를 어떻게 구하나요?', 'How would you use the heat equation to get a wafer’s temperature distribution?']], 'TH-f17f4387', null],
      ['me_mom', 'a', 1, 2, ['재료역학', 'Mechanics of Materials'], ['응력과 변형, 보의 휨, 좌굴, 피로', 'Stress and strain, beam bending, buckling, fatigue'], [0, 3, 7],
        ['패키지 휨과 웨이퍼 취급을 이해한다', 'Helps you understand package warpage and wafer handling'],
        [[['패키지 휨', 'Package warpage'], ['칩과 기판이 줄어드는 정도가 달라 열을 받으면 휜다', 'Chip and substrate shrink by different amounts, so heat makes them warp']],
          [['얇은 웨이퍼', 'Thin wafers'], ['얇게 간 웨이퍼는 작은 힘에도 휘고 깨진다', 'Ground-thin wafers bend and crack under small forces']],
          [['챔버 구조', 'Chamber structure'], ['진공의 압력을 견디도록 두께를 정한다', 'Wall thickness is set to withstand vacuum pressure']]],
        ['INT-a2800815'], 'TH-06f971c7', null],
      ['me_thermo', 'b', 1, 2, ['열역학', 'Thermodynamics'], ['열역학 법칙, 사이클, 냉동', 'Laws of thermodynamics, cycles, refrigeration'], [4, 8],
        ['유틸리티·설비 직무에서 핵심이다', 'Core for utility and facility roles'],
        [[['칠러', 'Chiller'], ['냉동 사이클로 장비의 냉각수 온도를 맞춘다', 'A refrigeration cycle holds the tool’s cooling water at temperature']],
          [['진공 펌프', 'Vacuum pumps'], ['기체를 압축하고 내보내는 과정에서 열이 난다', 'Compressing and exhausting gas generates heat']],
          [['에너지', 'Energy'], ['팹의 전력과 냉각 비용을 줄이는 방법을 찾는다', 'You look for ways to cut a fab’s power and cooling cost']]],
        [['장비 챔버 온도를 일정하게 유지하는 칠러는 어떤 원리로 동작하나요?', 'On what principle does a chiller that holds a chamber at constant temperature work?']], 'TH-4c675e71', null],
      ['me_dyn', 'a', 2, 2, ['동역학', 'Dynamics'], ['질점·강체 운동, 에너지, 운동량', 'Particle and rigid-body motion, energy, momentum'], [0, 2],
        ['웨이퍼 반송과 스테이지 설계에서 쓴다', 'Used in wafer transport and stage design'],
        [[['웨이퍼 반송', 'Wafer transfer'], ['로봇 팔이 빨리 움직여도 웨이퍼가 미끄러지지 않게 가속도를 정한다', 'Acceleration is limited so wafers do not slip when the robot arm moves fast']],
          [['스테이지', 'Stage'], ['빠르게 움직이는 스테이지의 힘과 흔들림을 계산한다', 'You compute forces and shaking of a fast-moving stage']]],
        [['웨이퍼 반송 로봇의 가속도를 높이면 어떤 문제가 생길 수 있나요?', 'What problems can arise if you raise the acceleration of a wafer transfer robot?']], 'TH-68082ffe', null],
      pick('fluid', 'me_fluid', 'b', 2),
      pick('transfer', 'me_heat', 'b', 3),
      ['me_des', 'c', 3, 2, ['기계설계', 'Machine Design'], ['기어·베어링·체결, 공차, 강도 설계', 'Gears, bearings, fasteners, tolerances, strength design'], [3, 4, 7],
        ['장비 부품과 반송 기구를 이해한다', 'Helps you understand tool parts and transport mechanisms'],
        [[['장비 부품', 'Tool parts'], ['공차와 체결 방식이 장비 정밀도와 조립 품질을 정한다', 'Tolerances and fastening set precision and assembly quality']],
          [['정비성', 'Serviceability'], ['소모품을 쉽게 바꿀 수 있게 설계한다', 'Parts are designed so consumables are easy to swap']],
          [['본더', 'Bonder'], ['패키징 장비에서 칩을 누르고 정렬하는 기구를 다룬다', 'Packaging tools use mechanisms that press and align chips']]],
        [['진공 챔버의 덮개를 설계할 때 누설을 막으려면 무엇을 고려하겠어요?', 'What would you consider to prevent leaks when designing a vacuum chamber lid?']], 'TH-490a07dd', ['jx', 'vac']],
      ['me_vib', 'a', 4, 2, ['기계진동', 'Mechanical Vibration'], ['고유진동수, 공진, 감쇠, 방진', 'Natural frequency, resonance, damping, isolation'], [2, 8],
        ['정밀 장비와 설비 점검에서 쓴다', 'Used in precision tools and equipment monitoring'],
        [[['방진', 'Isolation'], ['바닥 진동이 노광과 계측의 정밀도를 해치지 않게 막는다', 'Floor vibration is blocked so it does not hurt lithography and metrology precision']],
          [['회전 설비', 'Rotating equipment'], ['펌프와 모터의 진동 변화로 이상을 미리 안다', 'Changes in pump and motor vibration warn of problems early']],
          [['공진', 'Resonance'], ['설비가 흔들리는 주파수를 피해 설계한다', 'Designs avoid the frequencies where equipment shakes']]],
        [['노광 장비에 바닥 진동이 전달되면 어떤 문제가 생기고 어떻게 줄이겠어요?', 'What goes wrong if floor vibration reaches a lithography tool, and how would you reduce it?']], 'TH-3345b97f', ['lab', 'photo']],
      ['me_mfg', 'c', 4, 1, ['기계가공·제조공정', 'Manufacturing Processes'], ['절삭, 용접, 주조, 정밀 가공, 표면처리', 'Machining, welding, casting, precision machining, surface treatment'], [0, 7],
        ['부품 제작과 패키지 금형을 이해한다', 'Helps you understand part making and package molds'],
        [[['부품 제작', 'Part making'], ['챔버와 지그를 정밀하게 가공하고 표면을 처리한다', 'Chambers and jigs are precisely machined and surface-treated']],
          [['웨이퍼 연삭', 'Wafer grinding'], ['얇게 갈 때 생기는 가공 손상을 관리한다', 'You manage the damage caused when grinding thin']],
          [['금형', 'Molds'], ['패키지를 찍어 내는 몰드의 정밀도를 다룬다', 'You handle the precision of molds that form packages']]],
        [['웨이퍼를 얇게 갈 때 가공 손상을 줄이려면 무엇을 관리하겠어요?', 'What would you control to reduce grinding damage when thinning a wafer?']], 'TH-dfd15a32', null],
      ['me_mecha', 'd', 4, 2, ['메카트로닉스·센서', 'Mechatronics & Sensors'], ['센서, 액추에이터, 임베디드 제어', 'Sensors, actuators, embedded control'], [3, 4, 8],
        ['장비가 상태를 읽고 움직이는 방식을 이해한다', 'Helps you understand how a tool reads its state and acts'],
        [[['센서', 'Sensors'], ['압력, 유량, 온도 센서가 장비 상태를 읽는다', 'Pressure, flow and temperature sensors read the tool’s state']],
          [['액추에이터', 'Actuators'], ['밸브와 모터가 레시피대로 움직인다', 'Valves and motors move as the recipe says']],
          [['인터록', 'Interlocks'], ['센서 신호로 위험하면 장비를 멈춘다', 'Sensor signals stop the tool when something is unsafe']]],
        [['압력 센서 값이 갑자기 튄다면 센서 고장인지 실제 압력 변화인지 어떻게 구분하겠어요?', 'If a pressure reading suddenly spikes, how do you tell a sensor fault from a real pressure change?']], 'TH-9d9a8089', ['jx', 'alarm']],
      ['me_cae', 'c', 5, 2, ['유한요소해석(CAE)', 'FEA (CAE)'], ['열·응력·유동 해석', 'Thermal, stress and flow analysis'], [4, 7],
        ['패키지와 장비 설계에서 직접 쓰는 도구다', 'A tool used directly in package and equipment design'],
        [[['패키지 응력', 'Package stress'], ['만들기 전에 휨과 응력을 예측한다', 'Warpage and stress are predicted before building']],
          [['열 해석', 'Thermal'], ['열이 몰리는 곳을 찾아 방열 구조를 고친다', 'You find hot spots and revise the cooling structure']],
          [['유동', 'Flow'], ['챔버 안 가스가 고르게 흐르는지 확인한다', 'You check that gas flows evenly through the chamber']]],
        ['INT-e51f3d59'], 'TH-f17f4387', null],
      pick('ctrl', 'me_ctrl', 'd', 3),
      pick('semi', 'me_semi', 'e', 5)
    ]
  };

  const CS = {
    id: 'cs', name: ['화학', 'Chemistry'], procs: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['물리·분석', 'Physical·Analytical'], b: ['유기·고분자', 'Organic·Polymer'], c: ['무기·재료', 'Inorganic·Materials'], d: ['표면·전기', 'Surface·Electro'], e: ['기초·반도체', 'Basics·Chips'] },
    subjects: [
      pick('gchem', 'cs_gchem', 'e', 0),
      pick('ochem', 'cs_ochem', 'b', 1),
      pick('pchem', 'cs_pchem', 'a', 1),
      ['cs_anal', 'a', 2, 2, ['분석화학', 'Analytical Chemistry'], ['정량 분석, 크로마토그래피, 분광, 오차', 'Quantitative analysis, chromatography, spectroscopy, error'], [0, 8],
        ['약품과 초순수의 순도를 확인하는 직무에서 핵심이다', 'Core for roles that verify the purity of chemicals and ultrapure water'],
        [[['초순수·약품', 'UPW and chemicals'], ['금속 불순물을 아주 낮은 농도까지 재서 품질을 확인한다', 'Metal impurities are measured at very low concentration to check quality']],
          [['표면 오염', 'Surface contamination'], ['웨이퍼 표면의 미량 금속을 모아서 분석한다', 'Trace metals on the wafer surface are collected and analyzed']],
          [['가스 순도', 'Gas purity'], ['가스 속 불순물을 분석 장비로 확인한다', 'Analyzers check impurities in process gases']]],
        [['초순수에 금속 이온이 미량 들어 있는지 어떻게 확인하겠어요?', 'How would you check ultrapure water for trace metal ions?']], 'TH-dee783f5', ['lab', 'wet']],
      ['cs_inorg', 'c', 2, 2, ['무기화학', 'Inorganic Chemistry'], ['주기율, 배위 화합물, 산화·환원', 'Periodic trends, coordination compounds, redox'], [0, 3, 4],
        ['공정 가스와 증착 원료의 성질을 설명한다', 'Explains the properties of process gases and deposition sources'],
        [[['증착 원료', 'Precursors'], ['TMA, TiCl4 같은 금속 화합물이 왜 원료로 쓰이는지 안다', 'You learn why metal compounds like TMA and TiCl4 are used as sources']],
          [['식각 가스', 'Etch gases'], ['불소 화합물이 실리콘 산화막과 반응하는 이유를 안다', 'You learn why fluorine compounds react with silicon oxide']],
          [['세정액', 'Cleaning chemicals'], ['암모니아와 과산화수소가 산화·환원으로 오염을 떼어 낸다', 'Ammonia and hydrogen peroxide lift contamination by redox reactions']]],
        [['식각 가스로 불소 화합물을 쓰는 이유를 설명해 보세요.', 'Explain why fluorine compounds are used as etch gases.']], 'TH-bea378b5', null],
      ['cs_inst', 'a', 3, 2, ['기기분석', 'Instrumental Analysis'], ['XRD, SEM, XPS, FTIR, 질량분석', 'XRD, SEM, XPS, FTIR, mass spectrometry'], [3, 4, 6],
        ['불량 분석과 소재 분석 직무에서 핵심이다', 'Core for failure analysis and materials analysis roles'],
        [[['막 분석', 'Film analysis'], ['막의 조성과 두께, 결정 상태를 분석 장비로 확인한다', 'Analysis tools check film composition, thickness and crystallinity']],
          [['오염 분석', 'Contamination'], ['어떤 원소가 어디에 묻었는지 찾는다', 'You find which elements sit where']],
          [['불량 분석', 'Failure analysis'], ['불량 위치를 찾아 단면을 보고 원인을 확인한다', 'You locate the failure and confirm the cause in cross-section']]],
        ['INT-8d08e6a5'], 'TH-5a3e7f53', ['lab', 'met']],
      pick('poly', 'cs_poly', 'b', 3),
      ['cs_surf', 'd', 3, 2, ['표면화학', 'Surface Chemistry'], ['흡착, 촉매, 콜로이드, 계면', 'Adsorption, catalysis, colloids, interfaces'], [0, 4, 5],
        ['세정, CMP 슬러리, ALD 표면 반응에서 만난다', 'Shows up in cleaning, CMP slurry and ALD surface reactions'],
        [[['세정', 'Cleaning'], ['오염이 표면에 붙는 힘과 떼어 내는 조건을 안다', 'You learn how strongly contaminants stick and what removes them']],
          [['CMP 슬러리', 'CMP slurry'], ['연마 입자가 뭉치지 않고 퍼져 있어야 스크래치가 줄어든다', 'Abrasive particles must stay dispersed to avoid scratches']],
          [['ALD', 'ALD'], ['표면 자리에 분자가 붙는 반응이 막 성장의 기본이다', 'Molecules binding to surface sites is the basis of film growth']]],
        [['CMP 슬러리의 입자가 뭉치면 어떤 문제가 생기나요?', 'What problems occur when CMP slurry particles clump together?']], 'TH-dd4a160d', ['lab', 'cmp']],
      ['cs_qchem', 'a', 4, 1, ['양자화학·분광', 'Quantum Chemistry & Spectroscopy'], ['분자 오비탈, 결합 에너지, 분광법', 'Molecular orbitals, bond energies, spectroscopy'], [3, 4],
        ['식각·증착 공정 감시의 바탕이다', 'The base for monitoring etch and deposition'],
        [[['식각 종점', 'Etch endpoint'], ['플라즈마가 내는 빛의 파장 변화로 식각이 끝나는 때를 안다', 'Changes in plasma emission wavelengths show when etching is done']],
          [['결합 에너지', 'Bond energy'], ['어떤 가스가 어떤 결합을 끊는지 판단한다', 'You judge which gas breaks which bonds']]],
        [['식각 종점을 발광 분광으로 감지하는 원리를 설명해 보세요.', 'Explain how optical emission spectroscopy detects the etch endpoint.']], 'TH-bf6c60f4', ['lab', 'etch']],
      pick('electro', 'cs_electro', 'd', 4),
      ['cs_solid', 'c', 4, 2, ['고체화학', 'Solid State Chemistry'], ['결정 구조, 결함 화학, 상과 합성', 'Crystal structure, defect chemistry, phases and synthesis'], [0, 4],
        ['웨이퍼와 박막 재료의 결정 상태를 설명한다', 'Explains the crystal state of wafers and thin-film materials'],
        [[['결정과 결함', 'Crystals and defects'], ['결함이 소자 누설과 수율에 미치는 영향을 안다', 'You learn how defects affect leakage and yield']],
          [['도핑', 'Doping'], ['불순물이 결정 속 어느 자리에 들어가는지 안다', 'You learn which crystal sites impurities occupy']],
          [['산화물 박막', 'Oxide films'], ['High-k 같은 산화물이 어떤 결정 상태를 갖는지 안다', 'You learn what crystal phases oxides such as high-k take']]],
        ['INT-7ad7cdcf'], 'TH-74292fee', null],
      ['cs_nano', 'c', 5, 1, ['나노화학·재료', 'Nano & Materials Chemistry'], ['나노입자, 분자 소재 설계', 'Nanoparticles, molecular materials design'], [0, 2, 4],
        ['소재 개발 직무라면 중요도가 올라간다', 'Matters more for materials development roles'],
        [[['연마 입자', 'Abrasives'], ['슬러리 입자의 크기와 분산이 스크래치를 정한다', 'Particle size and dispersion in slurry set scratch levels']],
          [['새 소재', 'New materials'], ['감광액과 증착 원료 같은 소재를 분자 단위로 설계한다', 'Materials such as resists and precursors are designed at molecular level']]],
        ['INT-3767db67'], 'TH-761ee350', null],
      pick('semi', 'cs_semi', 'e', 5)
    ]
  };

  POOL.push(ME, PH, CS);

  const SC = {
    id: 'sc', name: ['반도체공학', 'Semiconductor Eng.'], procs: [9, 0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['소자·물리', 'Devices·Physics'], b: ['공정', 'Process'], c: ['수율·신뢰성', 'Yield·Reliability'], d: ['회로·설계', 'Circuits·Design'], e: ['기초', 'Basics'] },
    subjects: [
      pick('phys', 'sc_phys', 'e', 0),
      pick('math', 'sc_math', 'e', 1),
      pick('gchem', 'sc_gchem', 'b', 0, 2),
      pick('ee_logic', 'sc_logic', 'd', 1),
      pick('ee_amp', 'sc_amp', 'd', 2),
      pick('ee_semiphys', 'sc_semiphys', 'a', 2),
      pick('ee_dev', 'sc_dev', 'a', 3),
      pick('semi', 'sc_proc', 'b', 3),
      pick('ee_prob', 'sc_prob', 'c', 3),
      pick('ms_film', 'sc_film', 'b', 4),
      ['sc_yield', 'c', 4, 2, ['수율·신뢰성공학', 'Yield & Reliability'], ['수율 모델, 번인, BTI·HCI·TDDB', 'Yield models, burn-in, BTI, HCI and TDDB'], [6],
        ['수율 직무와 신뢰성 직무의 중심이다', 'The center of yield and reliability roles'],
        [[['수율', 'Yield'], ['결함 밀도로 칩이 몇 개나 살아남을지 예측한다', 'Defect density predicts how many chips survive']],
          [['번인', 'Burn-in'], ['높은 온도와 전압으로 초기 불량을 미리 걸러 낸다', 'High temperature and voltage screen out early failures']],
          [['열화', 'Degradation'], ['오래 쓰면 문턱 전압이 변하는 현상을 시험으로 확인한다', 'Tests check how threshold voltage drifts with long use']]],
        ['INT-a4114342'], 'TH-c222f819', null],
      ['sc_adv', 'a', 5, 2, ['차세대 소자', 'Advanced Devices'], ['FinFET, GAA, High-k/Metal Gate', 'FinFET, GAA, High-k/Metal Gate'], [1, 3, 4],
        ['미세화 면접의 단골 주제다', 'A favorite topic in scaling interviews'],
        [[['FinFET', 'FinFET'], ['게이트가 채널을 세 면에서 감싸 누설을 줄인다', 'The gate wraps the channel on three sides to cut leakage']],
          [['GAA', 'GAA'], ['채널을 사방에서 감싸 더 미세화해도 제어력을 지킨다', 'Wrapping the channel on all sides keeps control as devices shrink']],
          [['High-k', 'High-k'], ['얇아진 게이트 절연막의 누설을 줄인다', 'It cuts leakage through the ever-thinner gate dielectric']]],
        ['INT-1d56d387'], 'TH-9956cde7', null],
      ['sc_pkg', 'b', 5, 2, ['패키징공학', 'Packaging Engineering'], ['와이어 본딩, 플립칩, 몰딩, HBM', 'Wire bonding, flip chip, molding, HBM'], [7],
        ['후공정 직무에서 핵심이다', 'Core for back-end roles'],
        [[['접합', 'Interconnect'], ['와이어 본딩과 플립칩은 칩과 기판을 잇는 방식이 다르다', 'Wire bonding and flip chip connect chip to substrate differently']],
          [['몰딩', 'Molding'], ['수지로 감싸 칩을 보호하고 휨을 줄인다', 'Resin encloses and protects the chip while limiting warpage']],
          [['HBM', 'HBM'], ['칩을 쌓아 대역폭을 높이는 패키지 구조다', 'A stacked-die package structure that raises bandwidth']]],
        ['INT-2a05947c'], 'TH-d2cc8f76', null],
      ['sc_test', 'c', 5, 2, ['반도체 테스트', 'Semiconductor Test'], ['웨이퍼 테스트, 리페어, 최종 테스트', 'Wafer test, repair, final test'], [6],
        ['테스트 직무에서 핵심이다', 'Core for test roles'],
        [[['웨이퍼 테스트', 'Wafer test'], ['프로브로 칩을 하나씩 재서 불량을 가린다', 'Probes check chips one by one to separate bad ones']],
          [['리페어', 'Repair'], ['메모리는 여분의 셀로 불량 셀을 바꿔 수율을 올린다', 'Memory swaps bad cells for spares to raise yield']],
          [['최종 테스트', 'Final test'], ['패키지 뒤에도 속도와 전력을 다시 확인한다', 'After packaging, speed and power are checked again']]],
        ['INT-8ea8090b'], 'TH-cc0d3a71', ['lab', 'probe']],
      pick('ee_vlsi', 'sc_vlsi', 'd', 4)
    ]
  };

  const EL = {
    id: 'el', name: ['전기공학', 'Electrical Eng.'], procs: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['회로·전력', 'Circuits·Power'], b: ['전자기·소자', 'EM·Devices'], c: ['신호·제어·계측', 'Signals·Control'], d: ['기초', 'Basics'], e: ['전력·설비', 'Power·Facilities'] },
    subjects: [
      pick('phys', 'el_phys', 'd', 0),
      pick('math', 'el_math', 'd', 1),
      pick('ee_circ', 'el_circ', 'a', 1),
      pick('ee_em', 'el_em', 'b', 2),
      ['el_elec', 'a', 2, 2, ['전자회로', 'Electronic Circuits'], ['다이오드, 트랜지스터 증폭기, 연산증폭기', 'Diodes, transistor amplifiers, op-amps'], [3, 6, 8],
        ['센서 신호와 장비 전원을 이해한다', 'Helps you understand sensor signals and tool power'],
        [[['센서 신호', 'Sensor signals'], ['약한 센서 신호를 증폭해 장비가 읽게 한다', 'Weak sensor signals are amplified so the tool can read them']],
          [['전원 회로', 'Power circuits'], ['전원이 흔들려도 장비에 안정된 전압을 준다', 'The tool gets a stable voltage even when the supply wobbles']],
          [['테스트 장비', 'Test equipment'], ['측정 회로의 잡음과 오차를 줄인다', 'You reduce noise and error in measurement circuits']]],
        [['센서 신호에 잡음이 많을 때 회로에서 어떤 대책을 쓸 수 있나요?', 'What circuit measures can you use when a sensor signal is noisy?']], 'TH-9b894589', ['lab', 'probe']],
      ['el_meas', 'c', 2, 2, ['전기계측', 'Electrical Measurement'], ['오실로스코프, 측정 오차, 센서', 'Oscilloscopes, measurement error, sensors'], [6, 8],
        ['테스트와 설비 점검 직무에서 쓴다', 'Used in test and equipment maintenance roles'],
        [[['테스트', 'Test'], ['프로브와 테스터가 읽는 전압과 전류의 오차를 따진다', 'You consider the error in voltages and currents that probes and testers read']],
          [['설비 점검', 'Equipment checks'], ['파형을 보고 전원과 신호가 정상인지 확인한다', 'Waveforms show whether power and signals are normal']]],
        [['측정값이 장비마다 조금씩 다르게 나올 때 어떻게 원인을 찾겠어요?', 'When measurements differ slightly between tools, how would you find the cause?']], 'TH-1886d83d', ['jx', 'wave']],
      pick('ee_dev', 'el_dev', 'b', 3),
      ['el_mach', 'e', 2, 1, ['전기기기', 'Electric Machines'], ['변압기, 모터, 발전기', 'Transformers, motors, generators'], [0, 8],
        ['설비 직무라면 중요도가 올라간다', 'Matters more for facility roles'],
        [[['모터', 'Motors'], ['진공 펌프와 반송 로봇을 모터가 움직인다', 'Motors drive vacuum pumps and transfer robots']],
          [['변압기', 'Transformers'], ['팹으로 들어오는 전력의 전압을 설비에 맞게 바꾼다', 'Incoming fab power is stepped to the voltage that equipment needs']],
          [['효율', 'Efficiency'], ['펌프와 팬의 전력 손실을 줄이는 일이다', 'You cut the power lost in pumps and fans']]],
        [['진공 펌프 모터가 과열되는 원인으로 무엇을 확인하겠어요?', 'What would you check when a vacuum pump motor overheats?']], 'TH-490a07dd', ['jx', 'vac']],
      ['el_sig', 'c', 3, 1, ['신호및시스템', 'Signals & Systems'], ['푸리에 변환, 샘플링, 필터', 'Fourier transform, sampling, filters'], [6, 8],
        ['진동·전력 품질 분석에서 쓴다', 'Used in vibration and power-quality analysis'],
        [[['필터', 'Filters'], ['센서 신호에서 잡음을 걸러 낸다', 'Noise is filtered out of sensor signals']],
          [['주파수 분석', 'Frequency analysis'], ['진동과 전력 신호의 주파수 성분으로 이상을 찾는다', 'Frequency components of vibration and power signals reveal problems']]],
        [['샘플링 주파수를 신호 최고 주파수의 두 배보다 낮추면 어떤 일이 생기나요?', 'What happens if the sampling frequency is below twice the highest signal frequency?']], 'TH-c7188c38', null],
      ['el_pe', 'a', 4, 2, ['전력전자', 'Power Electronics'], ['컨버터, 인버터, 스위칭 소자, 효율', 'Converters, inverters, switching devices, efficiency'], [0, 3, 4, 8],
        ['장비 전원과 전력 반도체를 이해한다', 'Helps you understand tool power supplies and power semiconductors'],
        [[['장비 전원', 'Tool power'], ['플라즈마를 만드는 RF·DC 전원이 어떻게 만들어지는지 안다', 'You learn how the RF and DC supplies that create plasma are built']],
          [['전력 반도체', 'Power devices'], ['SiC, GaN 같은 소자가 높은 전압을 다룬다', 'Devices such as SiC and GaN handle high voltage']],
          [['팹 전원', 'Fab power'], ['UPS와 정류 설비로 전원을 안정시킨다', 'UPS and rectifier systems keep power stable']]],
        [['스위칭 주파수를 높이면 전력 변환기에서 어떤 장단점이 생기나요?', 'What are the pros and cons of raising the switching frequency in a power converter?']], 'TH-f680dfa8', ['lab', 'etch']],
      pick('ctrl', 'el_ctrl', 'c', 4),
      ['el_plant', 'e', 3, 2, ['전기설비·전력계통', 'Electrical Facilities'], ['수변전, 접지, 전력 품질, UPS', 'Substations, grounding, power quality, UPS'], [8, 0],
        ['설비·인프라 직무에서 핵심이다', 'Core for facility and infrastructure roles'],
        [[['전력 품질', 'Power quality'], ['전압이 잠깐만 떨어져도 공정이 멈추고 웨이퍼가 불량이 될 수 있다', 'Even a brief voltage dip can stop a process and ruin wafers']],
          [['UPS', 'UPS'], ['순간 정전에도 장비가 멈추지 않게 받쳐 준다', 'It keeps tools running through brief outages']],
          [['접지', 'Grounding'], ['정전기와 누전을 막아 사람과 장비를 지킨다', 'It protects people and tools from static and leakage']]],
        [['팹에서 순간 전압 강하가 생기면 어떤 일이 생기고 어떻게 대비하나요?', 'What happens when a voltage dip hits a fab, and how do you prepare?']], 'TH-4c675e71', null],
      pick('semi', 'el_semi', 'b', 5)
    ]
  };

  const IC = {
    id: 'ic', name: ['정보통신공학', 'Info & Comm. Eng.'], procs: [9, 0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['디지털·구조', 'Digital·Architecture'], b: ['통신·신호', 'Comm·Signals'], c: ['소프트웨어', 'Software'], d: ['네트워크·보안', 'Network·Security'], e: ['수학', 'Math'] },
    subjects: [
      pick('ee_prog', 'ic_prog', 'c', 0, 2),
      pick('ee_logic', 'ic_logic', 'a', 1, 3),
      pick('ee_math', 'ic_math', 'e', 1),
      pick('ee_arch', 'ic_arch', 'a', 2, 3),
      ['ic_algo', 'c', 2, 2, ['자료구조·알고리즘', 'Data Structures & Algorithms'], ['배열·그래프·정렬, 복잡도', 'Arrays, graphs, sorting, complexity'], [9, 6],
        ['설계 자동화와 데이터 처리의 바탕이다', 'The base of design automation and data handling'],
        [[['설계 자동화', 'EDA'], ['배치·배선이 그래프와 최적화 알고리즘 위에서 돌아간다', 'Placement and routing run on graph and optimization algorithms']],
          [['데이터 처리', 'Data handling'], ['대량의 측정 데이터를 빠르게 정렬하고 찾는다', 'Large measurement datasets are sorted and searched quickly']],
          [['임베디드', 'Embedded'], ['메모리가 작은 환경에서 효율적인 코드를 쓴다', 'You write efficient code for tiny memories']]],
        [['메모리가 작은 임베디드 환경에서 자료구조를 고를 때 무엇을 따지겠어요?', 'What would you weigh when choosing a data structure for a memory-limited embedded system?']], 'TH-12a1f01a', null],
      pick('ee_sig', 'ic_sig', 'b', 3, 2),
      pick('ee_hdl', 'ic_hdl', 'a', 3),
      ['ic_net', 'd', 3, 1, ['컴퓨터네트워크', 'Computer Networks'], ['TCP/IP, 이더넷, 라우팅', 'TCP/IP, Ethernet, routing'], [8, 9],
        ['IT 인프라 직무라면 중요도가 올라간다', 'Matters more for IT infrastructure roles'],
        [[['설비 통신', 'Tool communication'], ['장비가 상위 시스템과 정해진 규약으로 상태를 주고받는다', 'Tools exchange status with upper systems through standard protocols']],
          [['팹 IT 인프라', 'Fab IT'], ['설비 데이터를 모으는 서버와 네트워크를 운영한다', 'You run the servers and networks that collect tool data']],
          [['칩 내부 통신', 'On-chip networks'], ['칩 안의 블록끼리도 네트워크로 데이터를 주고받는다', 'Blocks inside a chip also exchange data over a network']]],
        [['TCP와 UDP의 차이를 설명하고, 각각이 맞는 상황을 말해 보세요.', 'Explain the difference between TCP and UDP and when each fits.']], 'TH-23d511ae', null],
      ['ic_comm', 'b', 4, 2, ['디지털통신', 'Digital Communications'], ['변조, 채널, 오류 정정 부호', 'Modulation, channels, error-correcting codes'], [9],
        ['통신 칩과 메모리 인터페이스를 이해한다', 'Helps you understand communication chips and memory interfaces'],
        [[['통신 칩', 'Comm chips'], ['모뎀 칩이 신호를 싣고 되살리는 방식이다', 'How a modem chip encodes and recovers signals']],
          [['오류 정정', 'Error correction'], ['NAND 플래시는 오류 정정 부호로 읽기 오류를 고친다', 'NAND flash uses error-correcting codes to fix read errors']],
          [['고속 인터페이스', 'High-speed links'], ['칩과 메모리 사이의 빠른 신호를 안정하게 전달한다', 'Fast signals between chip and memory are carried reliably']]],
        [['NAND 플래시에서 오류 정정이 필요한 이유를 설명해 보세요.', 'Explain why NAND flash needs error correction.']], 'TH-c78add93', null],
      ['ic_os', 'c', 4, 2, ['운영체제·임베디드', 'OS & Embedded Systems'], ['프로세스, 인터럽트, 메모리 관리, 레지스터 접근', 'Processes, interrupts, memory management, register access'], [9, 8],
        ['펌웨어와 장비 소프트웨어 직무의 바탕이다', 'The base of firmware and tool software roles'],
        [[['펌웨어', 'Firmware'], ['칩 안의 하드웨어 레지스터를 제어하는 코드를 쓴다', 'You write code that controls hardware registers inside the chip']],
          [['장비 소프트웨어', 'Tool software'], ['설비가 MES와 상태를 주고받게 만든다', 'You make tools report status to the MES']]],
        [['인터럽트와 폴링의 차이와 각각을 쓰는 상황을 설명해 보세요.', 'Explain interrupts versus polling and when to use each.']], 'TH-23d511ae', null],
      ['ic_sec', 'd', 4, 1, ['정보보안', 'Information Security'], ['암호, 인증, 접근 통제', 'Cryptography, authentication, access control'], [9, 8],
        ['보안 직무라면 중요도가 올라간다', 'Matters more for security roles'],
        [[['기술 유출 방지', 'Protecting know-how'], ['공정 자료에 접근할 수 있는 사람을 통제한다', 'You control who can reach process data']],
          [['보안 칩', 'Secure chips'], ['암호 기능을 칩에 넣어 키를 안전하게 지킨다', 'Cryptographic functions in the chip keep keys safe']]],
        [['공정 기술 자료의 유출을 막으려면 어떤 통제를 두겠어요?', 'What controls would you set to keep process data from leaking?']], 'TH-5a3b5410', null],
      ['ic_rf', 'b', 5, 1, ['무선통신·RF', 'Wireless & RF'], ['안테나, 임피던스 정합, RF 회로', 'Antennas, impedance matching, RF circuits'], [9, 7],
        ['RF 설계 직무라면 중요도가 올라간다', 'Matters more for RF design roles'],
        [[['RF 칩', 'RF chips'], ['5G 통신 칩의 증폭기와 필터를 설계한다', 'You design amplifiers and filters for 5G chips']],
          [['패키지 안테나', 'Antenna in package'], ['패키지 안에 안테나를 넣어 크기를 줄인다', 'Putting the antenna in the package shrinks the device']]],
        [['임피던스 정합이 왜 필요한지 설명해 보세요.', 'Explain why impedance matching is needed.']], 'TH-9b894589', null],
      pick('ee_prob', 'ic_prob', 'e', 3, 1)
    ]
  };

  const IE = {
    id: 'ie', name: ['산업공학', 'Industrial Eng.'], procs: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['통계·품질', 'Statistics·Quality'], b: ['생산·운영', 'Operations'], c: ['데이터·IT', 'Data·IT'], d: ['사람·안전·반도체', 'People·Safety·Chips'] },
    subjects: [
      ['ie_prog', 'c', 0, 2, ['프로그래밍', 'Programming'], ['파이썬·SQL 기초', 'Python and SQL basics'], [6],
        ['데이터 직무의 도구다', 'The tool of data roles'],
        [[['데이터 정리', 'Data cleaning'], ['공정 데이터를 읽어 와 정리하고 표로 만든다', 'You load, clean and tabulate process data']],
          [['자동화', 'Automation'], ['반복되는 보고 작업을 스크립트로 줄인다', 'Scripts shorten repetitive reporting']]],
        [['Python으로 공정 데이터에서 이상 로트를 찾는다면 어떻게 하겠어요?', 'How would you find an abnormal lot in process data using Python?']], 'TH-7448ae6d', ['jx', 'wmap']],
      pick('ee_prob', 'ie_prob', 'a', 1, 3),
      ['ie_or', 'b', 2, 2, ['선형계획·OR', 'Operations Research'], ['선형계획법, 최적화, 의사결정', 'Linear programming, optimization, decision-making'], [6, 7],
        ['생산 계획과 자원 배분에서 쓴다', 'Used in production planning and resource allocation'],
        [[['생산 계획', 'Production plan'], ['장비 능력 안에서 어떤 제품을 얼마나 만들지 정한다', 'You decide which products to make, and how many, within tool capacity']],
          [['장비 배분', 'Tool allocation'], ['제한된 장비를 어떤 제품에 먼저 쓸지 정한다', 'You decide which products get scarce tools first']]],
        [['장비 능력이 부족할 때 어떤 제품을 우선 생산할지 어떻게 정하겠어요?', 'When tool capacity is short, how would you decide which products to build first?']], 'TH-8ccda9fd', null],
      ['ie_spc', 'a', 3, 3, ['통계적 품질관리', 'Statistical Quality Control'], ['관리도, 공정능력(Cpk), 샘플링', 'Control charts, process capability (Cpk), sampling'], [3, 4, 6],
        ['품질·수율 직무의 중심이다', 'The center of quality and yield roles'],
        [[['관리도', 'Control charts'], ['공정이 정상 범위를 벗어나는 순간을 잡는다', 'They catch the moment a process leaves its normal range']],
          [['공정능력', 'Capability'], ['Cpk로 규격을 안정적으로 맞추는지 판단한다', 'Cpk tells whether specs are met reliably']],
          [['샘플링', 'Sampling'], ['몇 개를 어떻게 재야 전체를 믿을 수 있는지 정한다', 'You decide how many to measure so the whole lot can be trusted']]],
        [['Cpk가 낮게 나오면 무엇부터 확인하겠어요?', 'If Cpk comes out low, what do you check first?']], 'TH-9d3a6f05', ['jx', 'spc']],
      ['ie_prod', 'b', 3, 3, ['생산관리', 'Production Management'], ['재공(WIP), 사이클 타임, 병목, 일정 계획', 'WIP, cycle time, bottlenecks, scheduling'], [2, 3, 4, 5],
        ['팹 라인 운영의 중심이다', 'The center of fab line operations'],
        [[['병목', 'Bottleneck'], ['가장 느린 장비가 라인 전체의 속도를 정한다', 'The slowest tool sets the pace of the whole line']],
          [['재공 관리', 'WIP control'], ['한 공정 앞에 로트가 쌓이면 사이클 타임이 길어진다', 'Lots piling up before a step lengthen cycle time']],
          [['로트 우선순위', 'Lot priority'], ['급한 로트를 먼저 처리하도록 순서를 정한다', 'You sequence lots so urgent ones go first']]],
        [['WIP가 특정 공정 앞에 쌓인다면 어떻게 원인을 찾고 대응하겠어요?', 'If WIP piles up before a certain step, how would you find the cause and respond?']], 'TH-8ccda9fd', null],
      ['ie_data', 'c', 3, 3, ['데이터베이스·데이터마이닝', 'Databases & Data Mining'], ['SQL, 회귀, 분류, 이상 탐지', 'SQL, regression, classification, anomaly detection'], [3, 4, 6],
        ['수율·불량 분석 직무의 핵심이다', 'Core for yield and defect analysis roles'],
        [[['수율 분석', 'Yield analysis'], ['수율이 떨어진 로트의 공통점을 데이터로 찾는다', 'Data reveals what low-yield lots have in common']],
          [['이상 탐지', 'Anomaly detection'], ['평소와 다른 장비 신호를 자동으로 찾아낸다', 'You automatically flag tool signals that differ from normal']],
          [['데이터 구조', 'Data structure'], ['측정·장비·로트 정보를 한곳에 묶어 질의한다', 'Measurement, tool and lot data are joined and queried together']]],
        [['수율이 떨어진 로트들의 공통 장비를 데이터로 어떻게 찾겠어요?', 'How would you use data to find the tool common to low-yield lots?']], 'TH-09e5f6b8', ['jx', 'com']],
      ['ie_doe', 'a', 4, 3, ['실험계획법', 'Design of Experiments'], ['요인 배치, 분산분석, 반응표면', 'Factorial design, ANOVA, response surfaces'], [3, 4],
        ['공정 조건을 정할 때 쓰는 방법이다', 'The method for settling process conditions'],
        [[['조건 최적화', 'Optimization'], ['여러 변수를 한꺼번에 바꿔 가장 좋은 조건을 찾는다', 'You vary several factors at once to find the best setting']],
          [['변수 선별', 'Screening'], ['결과에 영향이 큰 변수만 골라낸다', 'You pick out the variables that matter']]],
        [['식각 속도에 영향을 주는 변수가 여러 개일 때 실험을 어떻게 설계하겠어요?', 'When several variables affect etch rate, how would you design the experiment?']], 'TH-7448ae6d', null],
      ['ie_sim', 'b', 4, 2, ['시뮬레이션', 'Simulation'], ['이산사건, 대기행렬, 용량 분석', 'Discrete-event models, queueing, capacity analysis'], [2, 3, 4, 5],
        ['라인 용량과 반송 계획을 미리 따져 본다', 'Lets you test line capacity and transport plans in advance'],
        [[['팹 시뮬레이션', 'Fab simulation'], ['장비를 늘리면 사이클 타임이 얼마나 줄지 미리 계산한다', 'You estimate how much cycle time drops if you add a tool']],
          [['반송', 'Transport'], ['웨이퍼를 나르는 경로와 대기를 줄인다', 'You shorten transport routes and waiting']]],
        [['장비를 1대 더 들이면 사이클 타임이 얼마나 줄지 어떻게 예측하겠어요?', 'How would you predict the cycle time reduction from adding one more tool?']], 'TH-8ccda9fd', null],
      ['ie_ml', 'c', 4, 2, ['머신러닝', 'Machine Learning'], ['분류, 회귀, 이상 탐지, 예측', 'Classification, regression, anomaly detection, forecasting'], [6, 8],
        ['공정 데이터 분석에서 점점 많이 쓰인다', 'Increasingly used in process data analysis'],
        [[['불량 패턴', 'Defect patterns'], ['웨이퍼 맵의 불량 모양을 자동으로 분류한다', 'Defect shapes on wafer maps are classified automatically']],
          [['가상 계측', 'Virtual metrology'], ['장비 신호로 측정값을 미리 예측한다', 'Tool signals predict the measurement before it is taken']],
          [['예지정비', 'Predictive maintenance'], ['고장 전에 징후를 찾아 정비 시점을 정한다', 'You find early signs and schedule maintenance before failure']]],
        [['웨이퍼 맵의 불량 패턴을 자동으로 분류하려면 어떤 접근을 쓰겠어요?', 'What approach would you use to classify wafer-map defect patterns automatically?']], 'TH-5a3e7f53', ['jx', 'wmap']],
      ['ie_human', 'd', 3, 1, ['인간공학', 'Human Factors'], ['작업 설계, 표시 장치, 작업 자세', 'Work design, displays, posture'], [8],
        ['현장 작업 환경을 설계할 때 쓴다', 'Used when designing shop-floor work'],
        [[['알람 화면', 'Alarm screens'], ['작업자가 중요한 알람을 놓치지 않게 화면을 짠다', 'You lay out screens so operators do not miss important alarms']],
          [['작업 표준', 'Work standards'], ['실수하기 어려운 순서로 작업 절차를 만든다', 'You build procedures that are hard to get wrong']]],
        [['알람 화면을 설계할 때 작업자가 중요한 알람을 놓치지 않게 하려면 어떻게 하겠어요?', 'How would you design an alarm screen so operators do not miss critical alarms?']], 'TH-cdb69a83', ['jx', 'alarm']],
      ['ie_scm', 'b', 5, 1, ['공급망·재고관리', 'Supply Chain & Inventory'], ['수요 예측, 재고 정책, 물류', 'Demand forecasting, inventory policy, logistics'], [7, 8],
        ['계획·물류 직무라면 중요도가 올라간다', 'Matters more for planning and logistics roles'],
        [[['수요 예측', 'Forecasting'], ['수요에 맞춰 생산량과 재고를 정한다', 'Output and inventory follow demand']],
          [['자재', 'Materials'], ['웨이퍼와 약품이 끊기지 않게 재고를 관리한다', 'You keep wafers and chemicals in stock without gaps']]],
        [['수요가 갑자기 줄었을 때 생산과 재고를 어떻게 조정하겠어요?', 'When demand suddenly drops, how would you adjust production and inventory?']], 'TH-8ccda9fd', null],
      pick('safety', 'ie_safe', 'd', 4, 1),
      pick('semi', 'ie_semi', 'd', 5, 2)
    ]
  };

  const MAJORS = [CHEM, SC, EE, MS, ME, PH, CS, EL, IC, IE];

  const CSS = `
#view-roadmap, #rmSheet { --rm-ink:#0f172a; --rm-sub:#475569; --rm-mute:#5b6b82; --rm-line:#e2e8f0; --rm-card:#ffffff; --rm-soft:#f1f5f9; --rm-off:#d6dbe6; --rm-acc:#4f46e5; --rm-accbg:#eef0fe; --z0:#f7f9fc; --z1:#e6ebf3; --z2:#d3dbe8; --z3:#bcc7d9; --c:#4f46e5; --cbg:#eceefd; --on:#fff; word-break:keep-all; color:var(--rm-ink); }
html.dark #view-roadmap, html.dark #rmSheet { --rm-ink:#f1f5f9; --rm-sub:#b6c2d4; --rm-mute:#94a3b8; --rm-line:rgba(255,255,255,.1); --rm-card:#0f1729; --rm-soft:#1a2338; --rm-off:#33405c; --rm-acc:#a5b4fc; --rm-accbg:rgba(129,140,248,.16); --z0:#141d32; --z1:#202c46; --z2:#2b3957; --z3:#3b4b6d; --c:#a5b4fc; --cbg:rgba(129,140,248,.18); --on:#0b1020; }
#view-roadmap .rm-ta, #rmSheet .rm-ta { --c:#96683a; --cbg:#f6efe6; } #view-roadmap .rm-tb, #rmSheet .rm-tb { --c:#3d7a78; --cbg:#e6f1f0; } #view-roadmap .rm-tc, #rmSheet .rm-tc { --c:#8d5673; --cbg:#f5ebf0; } #view-roadmap .rm-td, #rmSheet .rm-td { --c:#4f46e5; --cbg:#eceefd; } #view-roadmap .rm-te, #rmSheet .rm-te { --c:#475569; --cbg:#e9edf3; }
html.dark #view-roadmap .rm-ta, html.dark #rmSheet .rm-ta { --c:#d8b48a; --cbg:rgba(216,180,138,.15); } html.dark #view-roadmap .rm-tb, html.dark #rmSheet .rm-tb { --c:#86c5c0; --cbg:rgba(134,197,192,.14); } html.dark #view-roadmap .rm-tc, html.dark #rmSheet .rm-tc { --c:#d3a2bb; --cbg:rgba(211,162,187,.14); } html.dark #view-roadmap .rm-td, html.dark #rmSheet .rm-td { --c:#a5b4fc; --cbg:rgba(129,140,248,.18); } html.dark #view-roadmap .rm-te, html.dark #rmSheet .rm-te { --c:#a8b6cc; --cbg:rgba(148,163,184,.16); }
#view-roadmap button:focus-visible, #rmSheet button:focus-visible { outline:2px solid var(--rm-acc); outline-offset:2px; }
/* 전공 머리: 이름 · 한 줄 소개 · 개념 웨이퍼 */
.rm-hero { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:.3rem 1rem; align-items:center; padding:1.05rem 1.1rem 1.1rem; border:1px solid var(--rm-line); border-radius:1.1rem; background:var(--rm-card); }
.rm-mj { display:flex; align-items:center; gap:.7rem; min-height:2.75rem; text-align:left; color:var(--rm-ink); } .rm-mj svg { flex:none; width:2.5rem; height:2.5rem; padding:.45rem; border-radius:.75rem; background:var(--rm-accbg); color:var(--rm-acc); }
.rm-mj b { display:block; font-size:1.3rem; font-weight:800; letter-spacing:-.025em; line-height:1.2; } .rm-mj em { display:block; margin-top:.15rem; font-style:normal; font-size:.78rem; font-weight:700; color:var(--rm-acc); }
.rm-lead { grid-column:1 / -1; margin:.35rem 0 0; font-size:.92rem; line-height:1.65; color:var(--rm-sub); }
.rm-wf { display:flex; flex-direction:column; align-items:center; gap:.2rem; padding:.1rem; border-radius:.75rem; } .rm-wf svg { display:block; width:4.9rem; height:4.9rem; } .rm-wf span { font-size:.72rem; font-weight:700; color:var(--rm-sub); font-variant-numeric:tabular-nums; } .rm-wf span b { color:var(--rm-ink); font-weight:800; }
.rm-wf .d { fill:var(--z1); transition:fill .3s; } .rm-wf .d.f { fill:var(--c); }
.rm-plist { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.4rem; margin-top:.5rem; padding:.5rem; border-radius:1.1rem; border:1px solid var(--rm-line); background:var(--rm-card); }
.rm-plist button { display:flex; align-items:center; gap:.55rem; min-height:3rem; padding:0 .7rem; text-align:left; border-radius:.75rem; border:1px solid transparent; background:var(--rm-soft); color:var(--rm-ink); font-size:.9rem; font-weight:700; line-height:1.25; } .rm-plist svg { flex:none; width:1.25rem; height:1.25rem; color:var(--rm-mute); }
.rm-plist button[aria-pressed="true"] { background:var(--rm-accbg); border-color:var(--rm-acc); } .rm-plist button[aria-pressed="true"] svg { color:var(--rm-acc); }
/* 화면 전환 */
.rm-tabs { display:flex; gap:.25rem; margin:.8rem 0 .9rem; padding:.25rem; border-radius:.9rem; background:var(--rm-soft); } .rm-tabs button { flex:1; min-height:2.6rem; border-radius:.7rem; font-size:.9rem; font-weight:700; color:var(--rm-sub); } .rm-tabs button[aria-selected="true"] { background:var(--rm-card); color:var(--rm-ink); font-weight:800; box-shadow:0 1px 3px rgba(15,23,42,.12); }
/* 계열 */
.rm-tracks { display:flex; flex-wrap:wrap; gap:.4rem; margin-bottom:.75rem; }
.rm-tracks button { display:flex; align-items:center; gap:.4rem; min-height:2.4rem; padding:0 .75rem; border-radius:99px; border:1px solid var(--rm-line); background:var(--rm-card); font-size:.82rem; font-weight:700; color:var(--rm-ink); }
.rm-tracks button i { width:.9rem; height:.32rem; border-radius:3px; background:var(--c); } .rm-tracks button[aria-pressed="true"] { background:var(--cbg); border-color:var(--c); }
.rm-cells { display:flex; gap:3px; flex:none; } .rm-cells i { width:12px; height:4px; border-radius:2px; background:var(--rm-off); } .rm-cells i.f { background:var(--c); }
/* 과목 지도: PC 는 학기 열, 폰은 학기 줄 */
.rm-map { overflow-x:auto; overscroll-behavior-x:contain; border:1px solid var(--rm-line); border-radius:1.1rem; background:var(--rm-card); scrollbar-width:none; } .rm-map::-webkit-scrollbar { display:none; }
.rm-grid { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); padding:.2rem .5rem .5rem; }
.rm-sem { grid-row:1; align-self:center; margin:0 .35rem; padding-bottom:.3rem; text-align:center; font-size:.78rem; font-weight:800; color:var(--rm-sub); border-bottom:2px solid var(--rm-line); }
.rm-line { align-self:center; height:3px; border-radius:3px; background:var(--c); opacity:.4; transition:opacity .15s; } .rm-line.rm-dim { opacity:.14; }
.rm-node { position:relative; z-index:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.4rem; border-radius:.9rem; border:1.5px solid color-mix(in srgb,var(--c) 55%,var(--rm-card)); background:var(--rm-card); color:var(--rm-ink); font-weight:800; line-height:1.25; text-align:center; transition:transform .12s, background-color .15s, border-color .15s; }
.rm-grid .rm-node { align-self:center; justify-self:center; width:calc(100% - .5rem); max-width:9.5rem; min-height:3.8rem; padding:.4rem .2rem; font-size:.84rem; } html.lang-en .rm-grid .rm-node { padding:.4rem 0; font-size:.69rem; }
.rm-node:active { transform:scale(.97); } @media (hover:hover) { .rm-node:hover { border-color:var(--c); background:linear-gradient(var(--cbg),var(--cbg)) var(--rm-card); } }   /* --cbg 는 다크에서 반투명이라, 뒤의 연결선이 비치지 않게 카드 색을 깐다 */
.rm-node.on, .rm-node.on:hover { background:var(--c); border-color:var(--c); color:var(--on); } .rm-node.on .rm-cells i { background:color-mix(in srgb,var(--on) 35%,transparent); } .rm-node.on .rm-cells i.f { background:var(--on); }
.rm-node.rm-dim { border-color:var(--rm-line); color:var(--rm-mute); } .rm-node.rm-dim .rm-cells { opacity:.35; }
.rm-node.lk { background:linear-gradient(var(--cbg),var(--cbg)) var(--rm-card); border-style:dashed; border-color:var(--c); } .rm-node .lb { position:absolute; top:-.55rem; left:50%; transform:translateX(-50%); padding:0 .4rem; border-radius:99px; background:var(--rm-ink); color:var(--rm-card); font-size:.66rem; font-weight:800; line-height:1.15rem; white-space:nowrap; }
.rm-node .ok { position:absolute; right:.3rem; top:.3rem; width:.95rem; height:.95rem; color:var(--c); } .rm-node.on .ok { color:var(--on); }
@media (max-width:767px) { .rm-grid { grid-template-columns:repeat(6,7rem); width:max-content; min-width:100%; box-sizing:border-box; } }
.rm-key .rm-swipe { flex:none; margin-left:auto; white-space:nowrap; } @media (min-width:768px) { .rm-key .rm-swipe { display:none; } }
.rm-key { display:flex; flex-wrap:wrap; gap:.3rem .8rem; margin:.55rem 0 0; font-size:.76rem; color:var(--rm-sub); } .rm-key span { display:flex; align-items:center; gap:.3rem; } .rm-key .rm-cells i { width:9px; } .rm-key .rm-cells i.f { background:var(--rm-sub); }
/* 칩 단면 */
.rm-chip { margin-top:.9rem; padding:1rem 1rem 1.05rem; border:1px solid var(--rm-line); border-radius:1.1rem; background:var(--rm-card); scroll-margin-bottom:5rem; } .rm-h { display:flex; justify-content:space-between; align-items:baseline; gap:.6rem; } .rm-h h3 { font-size:1.02rem; font-weight:800; letter-spacing:-.02em; } .rm-h em { font-style:normal; font-size:.78rem; color:var(--rm-sub); }
.rm-chip svg { display:block; width:100%; height:auto; margin:.6rem 0 .7rem; } .rm-chip svg g[data-proc] { cursor:pointer; }
.cs1 { fill:var(--z1); } .cs2 { fill:var(--z2); } .cs3 { fill:var(--z3); } .cs1, .cs2, .cs3, .csl, .csb { transition:fill .25s, stroke .25s, opacity .25s; } .csl { fill:none; stroke:var(--z3); stroke-width:2; stroke-linecap:round; stroke-linejoin:round; } .csb { fill:var(--z2); opacity:.35; }
.lit .cs1 { fill:color-mix(in srgb,var(--c) 32%,var(--rm-card)); } .lit .cs2 { fill:color-mix(in srgb,var(--c) 68%,var(--rm-card)); } .lit .cs3 { fill:var(--c); } .lit .csl { stroke:var(--c); } .lit .csb { fill:var(--c); opacity:.3; }
/* 아무것도 고르지 않았을 때는 재료마다 제 색 (구리·산화막·실리콘·폴리) */
.rest g[data-g="5"] { --z2:#e6cbae; --z3:#cfa277; } .rest g[data-g="4"] { --z2:#b9b3dc; --z3:#8f97d8; } .rest g[data-g="1"] { --z1:#d5e8ea; --z3:#86bcc2; } .rest g[data-g="0"] { --z2:#cdd6e6; } .rest g[data-g="3"] { --z3:#a98fb0; } .rest g[data-g="2"] { --z2:#d9b9cb; --z3:#8a93a8; } .rest g[data-g="6"] { --z2:#c3cbda; --z3:#a58a62; } .rest g[data-g="7"] { --z1:#d4d9e3; --z2:#a9cbb9; --z3:#8792a8; } .rest g[data-g="8"] { --z2:#c9d3e2; --z3:#8fb3c9; } .rest g[data-g="9"] { --z1:#ecebfb; --z2:#a9a4ea; --z3:#7fb3b8; }
html.dark .rest g[data-g="5"] { --z2:#6d543d; --z3:#a57f5b; } html.dark .rest g[data-g="4"] { --z2:#565183; --z3:#6d75b8; } html.dark .rest g[data-g="1"] { --z1:#2a4650; --z3:#5b9299; } html.dark .rest g[data-g="0"] { --z2:#34435f; } html.dark .rest g[data-g="3"] { --z3:#8d7396; } html.dark .rest g[data-g="2"] { --z2:#6e4f62; --z3:#7682a0; } html.dark .rest g[data-g="6"] { --z2:#46536d; --z3:#8f7750; } html.dark .rest g[data-g="7"] { --z1:#33405a; --z2:#3f6655; --z3:#77849f; } html.dark .rest g[data-g="8"] { --z2:#34435f; --z3:#557d94; } html.dark .rest g[data-g="9"] { --z1:#23294a; --z2:#5f5aa8; --z3:#4c8187; }
.rm-procs { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:.35rem; } @media (min-width:768px) { .rm-procs { grid-template-columns:repeat(var(--n,9),minmax(0,1fr)); } #rmSheet .rm-procs, .rm-side .rm-procs { grid-template-columns:repeat(5,minmax(0,1fr)); } }
.rm-procs > * { display:flex; align-items:center; justify-content:center; min-height:2.5rem; padding:.15rem; border-radius:.65rem; background:var(--rm-soft); color:var(--rm-sub); font-size:.78rem; font-weight:800; text-align:center; line-height:1.2; } html.lang-en .rm-procs > * { font-size:.68rem; } .rm-procs > .lit { background:var(--c); color:var(--on); } @media (hover:hover) { .rm-procs button:not(.lit):hover { color:var(--rm-ink); background:var(--z1); } }
.rm-note { margin-top:.8rem; font-size:.76rem; line-height:1.65; color:var(--rm-mute); }
/* 먼저 볼 개념 */
.rm-first { padding:1.05rem 1.1rem .5rem; border:1px solid var(--rm-line); border-radius:1.1rem; background:var(--rm-card); } .rm-map-p .rm-first { margin-top:.9rem; } .rm-first ol { margin-top:.5rem; } .rm-first li + li { border-top:1px solid var(--rm-line); }
.rm-first button { display:grid; grid-template-columns:1.5rem minmax(0,1fr); gap:.1rem .6rem; width:100%; padding:.8rem 0; text-align:left; } .rm-first i { grid-row:1 / 3; font-style:normal; font-size:1.05rem; font-weight:800; color:var(--c); font-variant-numeric:tabular-nums; } .rm-first b { font-size:.98rem; font-weight:800; color:var(--rm-ink); } .rm-first b small { margin-left:.4rem; font-size:.76rem; font-weight:600; color:var(--rm-mute); } .rm-first span { font-size:.86rem; line-height:1.6; color:var(--rm-sub); }
/* 과목 창 */
body.rm-lock { overflow:hidden; }
#rmSheet { position:fixed; inset:0; z-index:46; display:none; align-items:flex-end; justify-content:center; } #rmSheet.on { display:flex; } .rm-back { position:absolute; inset:0; background:rgba(15,23,42,.5); border:0; }
.rm-panel { position:relative; width:100%; max-width:36rem; height:min(90dvh,52rem); display:flex; flex-direction:column; background:var(--rm-card); border-radius:1.4rem 1.4rem 0 0; box-shadow:0 -8px 28px rgba(15,23,42,.22); animation:rmUp .22s ease-out; } @keyframes rmUp { from { transform:translateY(2.5rem); opacity:0; } to { transform:none; opacity:1; } }
@media (max-width:767px) { .rm-panel::before { content:''; position:absolute; top:.5rem; left:50%; width:2.5rem; height:.28rem; margin-left:-1.25rem; border-radius:999px; background:var(--rm-sub); opacity:.35; } .rm-panel .rm-head { padding-top:1.35rem; } }
@media (min-width:768px) { #rmSheet { align-items:center; padding:1rem; } .rm-panel { border-radius:1.4rem; } }
.rm-head { display:flex; justify-content:space-between; align-items:flex-start; gap:.75rem; padding:1rem 1.1rem .7rem; } .rm-tag { font-size:.78rem; font-weight:800; color:var(--c); }
.rm-head h3 { margin:.15rem 0 .3rem; font-size:1.4rem; font-weight:800; letter-spacing:-.025em; line-height:1.2; } .rm-lv { display:flex; flex-wrap:wrap; align-items:center; gap:.45rem; font-size:.82rem; line-height:1.5; color:var(--rm-sub); } .rm-lv b { color:var(--rm-ink); } .rm-lv .rm-cells i { width:16px; height:6px; }
.rm-x { flex:none; width:2.75rem; height:2.75rem; border-radius:.75rem; background:var(--rm-soft); color:var(--rm-sub); display:grid; place-items:center; } .rm-x svg { width:1.1rem; height:1.1rem; }
.rm-ptabs { display:flex; gap:1.2rem; padding:0 1.1rem; border-bottom:1px solid var(--rm-line); } .rm-ptabs button { position:relative; min-height:2.75rem; font-size:.92rem; font-weight:700; color:var(--rm-mute); } .rm-ptabs button[aria-selected="true"] { color:var(--rm-ink); font-weight:800; } .rm-ptabs button[aria-selected="true"]::after { content:''; position:absolute; left:0; right:0; bottom:-1px; height:2.5px; border-radius:2px; background:var(--c); }
.rm-body { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:1rem 1.1rem 1.4rem; } .rm-body h4 { margin:1.4rem 0 .5rem; font-size:.95rem; font-weight:800; } .rm-body > h4:first-child { margin-top:0; }
/* 대표 그림 */
.rm-fig { margin:0; padding:.85rem .85rem .75rem; border-radius:1rem; background:var(--z0); border:1px solid var(--rm-line); } .rm-fig svg { display:block; width:100%; height:auto; max-width:25rem; margin:0 auto; } .rm-fig figcaption { margin-top:.5rem; text-align:center; font-size:.8rem; font-weight:700; color:var(--rm-sub); }
.rm-fig text { font-family:inherit; font-size:12px; font-weight:700; fill:var(--rm-sub); } .rm-fig text.k { fill:var(--c); } .rm-fig text.ax { font-weight:600; fill:var(--rm-mute); } .rm-fig .hl { paint-order:stroke; stroke:var(--z0); stroke-width:4px; stroke-linejoin:round; }
.rm-fig .a { fill:none; stroke:var(--z3); stroke-width:1.5; } .rm-fig .l1 { fill:none; stroke:var(--c); stroke-width:3; stroke-linecap:round; stroke-linejoin:round; } .rm-fig .l2 { fill:none; stroke:var(--rm-mute); stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round; stroke-dasharray:1 5; } .rm-fig .m { stroke:var(--rm-mute); stroke-width:1.2; stroke-dasharray:4 4; } .rm-fig .bn { fill:var(--cbg); } .rm-fig .fc { fill:var(--c); } .rm-fig .f1 { fill:var(--z1); } .rm-fig .f2 { fill:var(--z2); } .rm-fig .f3 { fill:var(--z3); } .rm-fig .cb { fill:var(--cbg); stroke:var(--c); stroke-width:1.5; }
.rm-flow { display:flex; flex-wrap:wrap; justify-content:center; gap:.4rem 1.5rem; padding:.35rem 0; } .rm-flow li { position:relative; display:flex; align-items:center; min-height:2.5rem; padding:.3rem .7rem; border-radius:.7rem; background:var(--rm-card); border:1.5px solid color-mix(in srgb,var(--c) 45%,var(--rm-card)); font-size:.84rem; font-weight:800; text-align:center; } .rm-flow li + li::before { content:''; position:absolute; left:-1.12rem; top:50%; width:.5rem; height:.5rem; border:solid var(--c); border-width:2px 2px 0 0; transform:translateY(-50%) rotate(45deg); } .rm-loop { display:flex; align-items:center; justify-content:center; gap:.35rem; margin-top:.3rem; font-size:.78rem; font-weight:700; color:var(--c); } .rm-loop svg { width:1rem; height:1rem; margin:0; }
.rm-stack li { display:flex; align-items:center; justify-content:center; font-size:.84rem; font-weight:800; min-height:calc(2.1rem * var(--h)); color:var(--rm-ink); } .rm-stack { max-width:21rem; margin:0 auto; border-radius:.7rem; overflow:hidden; } .rm-stack .si { background:var(--z1); } .rm-stack .me { background:var(--z2); } .rm-stack .po { background:color-mix(in srgb,var(--c) 18%,var(--rm-card)); } .rm-stack .ac { background:var(--c); color:var(--on); }
.rm-bars { display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:.55rem .7rem; align-items:center; font-size:.84rem; font-weight:700; } .rm-bars i { display:block; height:.8rem; min-width:3px; width:calc(var(--w) * 1%); border-radius:0 .25rem .25rem 0; background:var(--c); } .rm-bars em { font-style:normal; font-variant-numeric:tabular-nums; color:var(--rm-sub); }
/* 개념 */
.rm-cc { padding:1.15rem 0; border-top:1px solid var(--rm-line); scroll-margin-top:.5rem; } .rm-fig + .rm-cc { border-top:0; } .rm-cc.hit { animation:rmHit 1.6s ease-out; } @keyframes rmHit { from { background:var(--cbg); box-shadow:0 0 0 .5rem var(--cbg); } }
.rm-cc h5 { display:flex; align-items:center; justify-content:space-between; gap:.6rem; font-size:1.06rem; font-weight:800; letter-spacing:-.015em; line-height:1.35; } .rm-cc p { margin-top:.35rem; font-size:.93rem; line-height:1.72; color:var(--rm-ink); } .rm-cc p.u { margin-top:.7rem; color:var(--rm-sub); } .rm-cc p.u b { display:block; margin-bottom:.05rem; font-size:.8rem; font-weight:800; color:var(--c); }
.rm-tex { margin-top:.6rem; padding:.7rem .6rem; border-radius:.75rem; background:var(--rm-soft); overflow-x:auto; overflow-y:hidden; text-align:center; font-size:.98rem; } .rm-tex .katex-display { margin:0; padding:0; overflow:visible; }
.rm-ck { flex:none; display:inline-flex; align-items:center; gap:.3rem; min-height:2.25rem; padding:0 .65rem 0 .5rem; border-radius:99px; border:1.5px solid var(--rm-off); font-size:.78rem; font-weight:800; color:var(--rm-sub); } .rm-ck svg { width:1rem; height:1rem; opacity:.45; } .rm-ck[aria-pressed="true"] { background:var(--c); border-color:var(--c); color:var(--on); } .rm-ck[aria-pressed="true"] svg { opacity:1; }
.rm-cc p.u em { margin-left:.4rem; padding:.05rem .4rem; border-radius:99px; background:var(--rm-soft); font-style:normal; font-size:.72rem; color:var(--rm-sub); }
.rm-fc { margin-top:.6rem; min-height:2.25rem; font-size:.82rem; font-weight:800; color:var(--c); } .rm-ms { margin-top:.3rem; padding:.9rem 1rem; border-radius:1rem; background:var(--rm-soft); } .rm-ms b { font-size:.82rem; font-weight:800; } .rm-ms p { margin-top:.25rem; font-size:.91rem; line-height:1.7; color:var(--rm-sub); }
.rm-pass { position:relative; margin:1.1rem 0 1.7rem; padding:1.05rem 1.05rem .9rem; border:1px solid var(--rm-line); border-radius:1.1rem; background:linear-gradient(180deg,var(--cbg),var(--rm-card) 65%); box-shadow:0 6px 18px rgba(15,23,42,.06); text-align:left; }
.rm-pass::before, .rm-pass::after { content:''; position:absolute; height:.45rem; border:1px solid var(--rm-line); border-top:0; border-radius:0 0 .8rem .8rem; } .rm-pass::before { left:.8rem; right:.8rem; bottom:-.45rem; } .rm-pass::after { left:1.7rem; right:1.7rem; bottom:-.9rem; opacity:.6; }
.rm-pass .h { display:flex; align-items:center; gap:.75rem; } .rm-pass .h > i { flex:none; display:grid; place-items:center; width:2.5rem; height:2.5rem; border-radius:50%; background:var(--rm-card); box-shadow:inset 0 0 0 1px var(--rm-line); color:var(--c); font-style:normal; } .rm-pass .h svg { width:1.1rem; height:1.1rem; }
.rm-pass h4 { font-size:1.04rem; font-weight:800; letter-spacing:-.015em; line-height:1.35; } .rm-pass .h p { margin-top:.1rem; font-size:.8rem; color:var(--rm-sub); }
.rm-pass .go { width:100%; min-height:2.85rem; margin-top:.9rem; border-radius:.8rem; background:var(--c); color:var(--on); font-size:.9rem; font-weight:800; }
.rm-pass .pr { display:flex; flex-wrap:wrap; justify-content:center; margin-top:.6rem; font-size:.76rem; color:var(--rm-mute); } .rm-pass .pr span + span::before { content:'·'; margin:0 .45rem; } .rm-pass .pr b { font-weight:700; color:var(--rm-ink); }
.rm-pass .have { display:block; margin:.35rem auto 0; padding:.2rem .4rem; font-size:.76rem; font-weight:700; color:var(--c); }
.rm-rel { display:flex; flex-wrap:wrap; gap:.4rem; } .rm-rel button { min-height:2.4rem; padding:0 .8rem; border-radius:.7rem; background:var(--rm-soft); font-size:.86rem; font-weight:700; color:var(--rm-ink); } .rm-rel button i { display:inline-block; width:.5rem; height:.5rem; margin-right:.4rem; border-radius:2px; background:var(--c); }
.rm-use { margin-top:.8rem; font-size:.93rem; line-height:1.65; color:var(--rm-sub); } .rm-use b { display:block; font-weight:800; color:var(--rm-ink); }
.rm-dp h4 { display:flex; align-items:center; gap:.45rem; } .rm-dp h4 em { padding:.1rem .45rem; border-radius:99px; background:var(--cbg); color:var(--c); font-size:.68rem; font-style:normal; font-weight:800; }
.rm-dp ul { margin-top:.55rem; border:1px solid var(--rm-line); border-radius:1rem; overflow:hidden; } .rm-dp li { padding:.75rem .9rem; } .rm-dp li + li { border-top:1px solid var(--rm-line); } .rm-dp li b { display:block; font-size:.92rem; font-weight:800; line-height:1.45; } .rm-dp li span { display:block; margin-top:.15rem; font-size:.89rem; line-height:1.65; color:var(--rm-sub); }
.rm-dp-t li b { position:relative; padding-left:.8rem; } .rm-dp-t li b::before { content:''; position:absolute; left:0; top:.5em; width:.38rem; height:.38rem; border-radius:50%; background:var(--c); } .rm-dp-t li span { padding-left:.8rem; }
.rm-dp-j ul { display:grid; gap:.5rem; border:0; border-radius:0; } .rm-dp-j li { border-radius:.9rem; background:var(--rm-soft); } .rm-dp-j li + li { border-top:0; }
.rm-q { background:var(--cbg); border-radius:1rem 1rem 1rem .25rem; padding:.85rem .95rem; margin-top:.6rem; } .rm-q p { font-size:.95rem; font-weight:700; line-height:1.6; } .rm-q div { display:flex; justify-content:space-between; align-items:center; gap:.5rem; margin-top:.35rem; font-size:.78rem; color:var(--rm-sub); } .rm-q button { min-height:2.4rem; padding:0 .8rem; border-radius:.65rem; background:var(--rm-card); color:var(--rm-ink); font-size:.82rem; font-weight:800; }
.rm-link { display:flex; align-items:center; justify-content:space-between; gap:.6rem; width:100%; min-height:3rem; margin-top:.45rem; padding:.5rem .9rem; text-align:left; border-radius:.8rem; border:1px solid var(--rm-line); background:var(--rm-card); font-size:.9rem; font-weight:700; color:var(--rm-ink); } .rm-link em { flex:none; font-style:normal; font-size:.78rem; color:var(--rm-mute); } @media (hover:hover) { .rm-link:hover { border-color:var(--c); } }
.rm-foot { display:flex; justify-content:space-between; gap:.5rem; padding:.65rem 1.1rem calc(.75rem + env(safe-area-inset-bottom)); border-top:1px solid var(--rm-line); } .rm-foot button { min-height:2.75rem; padding:0 .9rem; border-radius:.75rem; background:var(--rm-soft); font-size:.86rem; font-weight:800; color:var(--rm-ink); } .rm-foot button.nx { margin-left:auto; background:var(--c); color:var(--on); }
/* 개념 카드 */
.rm-dk { max-width:44rem; margin:0 auto; } .rm-dnav { scroll-margin-bottom:6rem; } .rm-seg { display:flex; flex-wrap:wrap; gap:.4rem; } .rm-seg button { min-height:2.4rem; padding:0 .9rem; border-radius:99px; border:1px solid var(--rm-line); background:var(--rm-card); font-size:.84rem; font-weight:700; } .rm-seg button[aria-pressed="true"] { border-color:var(--rm-acc); background:var(--rm-accbg); color:var(--rm-acc); }
.rm-card { display:flex; flex-direction:column; min-height:23rem; margin-top:.8rem; padding:1.2rem 1.2rem 1.1rem; border:1px solid var(--rm-line); border-radius:1.3rem; background:var(--rm-card); box-shadow:0 6px 20px rgba(15,23,42,.06); } .rm-card > header { display:flex; justify-content:space-between; gap:.6rem; font-size:.82rem; font-weight:800; color:var(--c); } .rm-card > header span:last-child { color:var(--rm-mute); font-variant-numeric:tabular-nums; }
.rm-card .fr { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.5rem; text-align:center; } .rm-card .fr h3 { font-size:1.55rem; font-weight:800; letter-spacing:-.03em; line-height:1.3; } .rm-card .fr p { font-size:.88rem; color:var(--rm-sub); } .rm-card .bk { flex:1; } .rm-card .bk .rm-cc { border:0; padding:.8rem 0 1rem; }
.rm-act { display:flex; gap:.5rem; } .rm-act button { flex:1; min-height:3rem; border-radius:.85rem; background:var(--rm-soft); font-size:.94rem; font-weight:800; color:var(--rm-ink); } .rm-act button.go { background:var(--c); color:var(--on); } .rm-dnav { display:flex; justify-content:space-between; margin-top:.6rem; } .rm-dnav button { min-height:2.75rem; padding:0 .8rem; font-size:.86rem; font-weight:700; color:var(--rm-sub); } .rm-dnav button:disabled { opacity:.35; }
/* 준비 가이드 */
.rm-gd { display:grid; gap:.9rem; } .rm-box { padding:1.1rem 1.1rem 1.15rem; border:1px solid var(--rm-line); border-radius:1.1rem; background:var(--rm-card); } .rm-box h3 { font-size:1.08rem; font-weight:800; letter-spacing:-.02em; } .rm-pt { margin-top:.9rem; } .rm-pt b { display:block; font-size:.96rem; font-weight:800; } .rm-pt p { margin-top:.15rem; font-size:.9rem; line-height:1.65; color:var(--rm-sub); } .rm-pt .rm-link { margin-top:.5rem; min-height:2.75rem; background:var(--rm-soft); border-color:transparent; }
.rm-yr { display:grid; gap:.2rem; margin-top:.4rem; } .rm-yr > div { padding:.9rem 0; } .rm-yr > div + div { border-top:1px solid var(--rm-line); } .rm-yr h4 { font-size:.86rem; font-weight:800; color:var(--rm-acc); } .rm-yr p { margin:.2rem 0 .6rem; font-size:.92rem; line-height:1.6; }
.rm-jobs { display:flex; flex-wrap:wrap; gap:.4rem; margin-top:.7rem; min-height:2.6rem; } .rm-jobs button { min-height:2.6rem; padding:0 .9rem; border-radius:.75rem; background:var(--rm-soft); font-size:.88rem; font-weight:700; }
@media (min-width:768px) { .rm-hero { padding:1.25rem 1.5rem; grid-template-columns:minmax(0,1fr) auto; } .rm-lead { grid-column:1; font-size:.98rem; max-width:40rem; } .rm-wf { grid-column:2; grid-row:1 / 3; } .rm-mj { align-self:end; } .rm-lead { align-self:start; } .rm-wf svg { width:7rem; height:7rem; } .rm-mj b { font-size:1.55rem; } .rm-plist { grid-template-columns:repeat(5,minmax(0,1fr)); } .rm-tabs { max-width:27rem; } .rm-gd { grid-template-columns:repeat(2,minmax(0,1fr)); } .rm-gd .w { grid-column:1 / -1; } .rm-yr { grid-template-columns:repeat(3,minmax(0,1fr)); gap:1.6rem; } .rm-yr > div + div { border-top:0; } .rm-card { padding:1.6rem 1.8rem 1.5rem; min-height:26rem; } }
/* 넓은 화면: 지도 옆에 과목 내용을 붙여 둔다. 지도를 가리지 않아 과목을 바꿔 가며 볼 수 있다 */
@media (min-width:1080px) {
  #view-roadmap { max-width:none; } body.rm-lock { overflow:visible; } .rm-cols { display:grid; grid-template-columns:minmax(0,1fr) 26rem; gap:1.1rem; align-items:start; } .rm-side { position:sticky; top:5rem; }
  .rm-side .rm-panel, .rm-side .rm-first { will-change:transform; }   /* 옆에 고정된 창을 따로 한 층으로 그린다. 같은 층이면 페이지를 스크롤할 때 글자 자리가 매번 다시 반올림돼 수식이 1px 씩 떨린다 */
  .rm-side .rm-panel { max-width:none; height:calc(100vh - 6.2rem); min-height:30rem; border-radius:1.1rem; border:1px solid var(--rm-line); box-shadow:none; animation:none; } .rm-side .rm-x { width:2.4rem; height:2.4rem; } .rm-side .rm-first { max-height:calc(100vh - 6.2rem); overflow-y:auto; } .rm-map-p .rm-first { display:none; } .rm-side .rm-first { margin-top:0; }
}
@media (max-width:767px) { .rm-hero.sm .rm-lead { display:none; } html.lang-en .rm-h em { display:none; } }
@media (prefers-reduced-motion:reduce) { .rm-panel, .rm-cc.hit { animation:none; } .rm-node, .rm-chip svg *, .rm-wf .d { transition:none; } }
`;

  const KEY = 'semiCbtTrack', LAST = 'semiCbtTrackMajor';
  let C = null, root = null, major = MAJORS[0], track = '', proc = -1, tab = 'map', ptab = 'c', shown = '', opener = null, pickOpen = false, hit = '';
  let T = null, tLoad = null, tFail = false, jobs = {}, deck = { f: 'core', ids: null, i: 0, open: false };
  const wideQ = window.matchMedia('(min-width:1080px)'), midQ = window.matchMedia('(min-width:768px)'), wide = () => wideQ.matches;
  const calm = () => window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const L = (p) => p[C.en ? 1 : 0];
  const W = (ko, en) => (C.en ? en : ko);
  const E = (s) => C.esc(s);
  const cells = (n) => '<span class="rm-cells" aria-hidden="true">' + [0, 1, 2].map((i) => '<i class="' + (i < n ? 'f' : '') + '"></i>').join('') + '</span>';
  const subject = (id) => major.subjects.find((s) => s[0] === id);
  const ic = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const OK = ic('<path stroke-width="2.6" d="M5 12.5l4.5 4.5L19 7.5"/>');
  const GLYPH = {
    chem: '<path d="M9.5 3h5M10.5 3v6.2L5 18.6A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.4L13.500 9.200V3M7.600 15h8.800"/>',
    sc: '<rect x="6.500" y="6.500" width="11" height="11" rx="1.500"/><path d="M10 10h4v4h-4zM9 3v3.500M15 3v3.500M9 17.500V21M15 17.500V21M3 9h3.500M3 15h3.500M17.500 9H21M17.500 15H21"/>',
    ee: '<path d="M3 12h5M8 6.500v11M11 7.500v9M11 9h6V4M11 15h6v5"/>',
    ms: '<path d="M12 3l7.500 4.300v9.400L12 21l-7.500-4.300V7.300zM4.500 7.300L12 11.600l7.500-4.300M12 11.600V21"/>',
    me: '<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/><circle cx="12" cy="12" r="6.400"/>',
    ph: '<circle cx="12" cy="12" r="1.400"/><ellipse cx="12" cy="12" rx="9.200" ry="3.700"/><ellipse cx="12" cy="12" rx="9.200" ry="3.700" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.200" ry="3.700" transform="rotate(120 12 12)"/>',
    cs: '<path d="M8 5l-4 7 4 7h8l4-7-4-7zM9.300 8l-2.300 4 2.300 4"/>',
    el: '<path d="M13 3L5.500 13.500H11L10 21l8-11h-5.500z"/>',
    ic: '<path d="M12 12v9M8.500 21h7M8.800 15.200a4.500 4.500 0 1 1 6.400 0M5.900 18.100a8.600 8.600 0 1 1 12.200 0"/><circle cx="12" cy="12" r="1"/>',
    ie: '<path d="M4 20V10l5 3.500V10l5 3.500V4h6v16zM8 17h.01M12 17h.01M16 17h.01"/>'
  };

  // ── 개념 자료 ──
  const info = (s) => { if (!T) return null; const n = s[4][0]; return T.subjects[T.alias[n] || n] || null; };
  const cons = (s) => { const x = info(s); return x ? x.c : []; };
  const guide = () => (T && T.majors[major.id]) || null;
  const keyOf = (s) => { const n = s[4][0]; return (T && T.alias[n]) || n; };
  function find(cid) { for (const s of major.subjects) { const c = cons(s).find((x) => x.id === cid); if (c) return [s, c]; } return null; }
  function load() {
    if (T) return Promise.resolve();
    if (!tLoad) tLoad = fetch(C.root + 'data/track.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('track'); return r.json(); }).then((j) => { T = j; tFail = false; }).catch(() => { tLoad = null; tFail = true; });
    return tLoad;
  }
  let mem = null;
  const store = () => { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.k) return j; } catch (e) { /* 저장소를 못 쓰면 이번 방문에만 기억한다 */ } return mem || { k: {} }; };
  const known = (id, st) => { const v = (st || store()).k[id]; return !!(v && v[0]); };
  function mark(id, on) { const st = store(); st.k[id] = [on ? 1 : 0, Date.now()]; mem = st; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 무시 */ } }
  // 이 전공의 개념을 계열·학기 순으로 (같은 과목이 겹쳐도 한 번만)
  function all() { const ks = Object.keys(major.tracks), out = []; ks.forEach((k) => major.subjects.filter((s) => s[1] === k).sort((a, b) => a[2] - b[2]).forEach((s) => cons(s).forEach((c) => out.push([s, c])))); return out; }
  // 먼저 볼 과목·이어지는 과목
  function links(s) {
    if (!T) return { pre: [], post: [] };
    const has = (a, b) => ((T.subjects[keyOf(a)] || {}).p || []).includes(keyOf(b));
    return { pre: major.subjects.filter((x) => x !== s && x[2] < s[2] && has(s, x)), post: major.subjects.filter((x) => x !== s && x[2] > s[2] && has(x, s)) };
  }

  function styles() {
    if (document.getElementById('rmCss')) return;
    const st = document.createElement('style'); st.id = 'rmCss'; st.textContent = CSS; document.head.appendChild(st);
  }
  function tex(x) {
    if (!x || !window.katex) return '';
    try { return '<div class="rm-tex">' + window.katex.renderToString(x, { displayMode: true, throwOnError: false }) + '</div>'; } catch (e) { return ''; }
  }

  // ── 그림 ──
  // 개념 웨이퍼: 다이 한 칸이 개념 하나. 익히면 계열 색으로 채워진다
  function wafer() {
    const list = all(), st = store(), n = list.length; let k = 4, pos = [];
    for (; k < 24; k++) { pos = []; for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) { const dx = x - (k - 1) / 2, dy = y - (k - 1) / 2; if (Math.hypot(dx, dy) <= k / 2 - .35) pos.push([x, y, Math.hypot(dx, dy)]); } if (pos.length >= n) break; }
    pos = pos.sort((a, b) => a[2] - b[2]).slice(0, n).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const w = 82 / k, o = 50 - 41;
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="var(--z0)" stroke="var(--z3)" stroke-width="1.5"/><path d="M45 97.500l5-4 5 4z" fill="var(--rm-card)"/>' + list.map(([s, c], i) => '<g class="rm-t' + s[1] + '"><rect class="d' + (known(c.id, st) ? ' f' : '') + '" x="' + (o + pos[i][0] * w + w * .09).toFixed(2) + '" y="' + (o + pos[i][1] * w + w * .09).toFixed(2) + '" width="' + (w * .82).toFixed(2) + '" height="' + (w * .82).toFixed(2) + '" rx="' + (w * .14).toFixed(2) + '"/></g>').join('') + '</svg>';
  }
  const meter = () => { const l = all(), st = store(), k = l.filter((x) => known(x[1].id, st)).length; return wafer() + '<span>' + W('익힌 개념 ', 'Learned ') + '<b>' + k + '</b> / ' + l.length + '</span>'; };

  // 칩 단면: 공정마다 맡는 자리를 한 그림에 모았다. 고른 과목이 쓰이는 자리만 색이 들어온다
  function chip(lit) {
    const r = (c, x, y, w, h, q) => '<rect class="' + c + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (q ? ' rx="' + q + '"' : '') + '/>';
    const G = [];
    G[8] = r('cs2', 24, 246, 480, 10, 3) + '<path class="csl" d="M70 256v20h120M190 276v-20M300 256v20h140M440 276v-20"/><circle class="cs3" cx="130" cy="276" r="7"/><circle class="cs3" cx="370" cy="276" r="7"/>';
    G[0] = '<path class="cs2" d="M24 196h480v40H30q-6 0-6-6z"/>';
    G[4] = '<path class="cs3" d="M76 196h48v8q0 12-12 12H88q-12 0-12-12zM176 196h48v8q0 12-12 12h-24q-12 0-12-12zM312 196h48v8q0 12-12 12h-24q-12 0-12-12zM412 196h48v8q0 12-12 12h-24q-12 0-12-12z"/>' + r('cs2', 128, 156, 44, 34, 3) + r('cs2', 364, 156, 44, 34, 3);
    G[1] = r('cs3', 126, 190, 48, 6) + r('cs3', 362, 190, 48, 6) + r('cs1', 24, 196, 34, 24) + r('cs1', 242, 196, 52, 24) + r('cs1', 478, 196, 26, 24);
    G[3] = '<path class="csl" d="M256 86v104h24V86"/><path class="csl" d="M262 96v26M268 92v44M274 96v26" stroke-dasharray="3 6"/>' + '<path class="csl" d="M92 132v62M108 132v62M192 132v62M208 132v62M328 132v62M344 132v62M428 132v62M444 132v62"/>';
    G[5] = r('cs2', 95, 132, 10, 62) + r('cs2', 195, 132, 10, 62) + r('cs2', 331, 132, 10, 62) + r('cs2', 431, 132, 10, 62) + r('cs3', 72, 116, 76, 16, 2) + r('cs3', 176, 116, 62, 16, 2) + r('cs3', 300, 116, 76, 16, 2) + r('cs3', 410, 116, 68, 16, 2) + r('cs2', 206, 100, 10, 16) + r('cs2', 440, 100, 10, 16) + r('cs3', 168, 84, 72, 16, 2) + r('cs3', 298, 84, 190, 16, 2);
    G[2] = '<path class="csb" d="M48 26h26l-6 48H54zM92 26h26l-6 48H98z"/>' + r('cs3', 30, 16, 18, 9, 1) + r('cs3', 74, 16, 18, 9, 1) + r('cs3', 118, 16, 18, 9, 1) + r('cs2', 30, 74, 24, 12, 1) + r('cs2', 68, 74, 30, 12, 1) + r('cs2', 112, 74, 24, 12, 1);
    G[6] = r('cs3', 444, 72, 40, 12, 2) + '<path class="csl" d="M464 70l22-34h34"/><path class="cs3" d="M460 71l8 0 4-10-6-4z"/>' + r('cs2', 516, 26, 24, 20, 3);
    G[7] = r('cs1', 556, 148, 148, 62, 6) + r('cs3', 584, 172, 92, 18, 2) + [592, 610, 628, 646, 664].map((x) => '<circle class="cs2" cx="' + x + '" cy="196" r="5"/>').join('') + r('cs2', 556, 203, 148, 18, 2) + [572, 595, 618, 641, 664, 687].map((x) => '<circle class="cs3" cx="' + x + '" cy="230" r="8"/>').join('');
    G[9] = r('cs1', 566, 18, 128, 96, 6) + r('cs2', 580, 30, 12, 72, 1) + r('cs2', 606, 30, 12, 72, 1) + r('cs2', 658, 30, 12, 72, 1) + r('cs3', 576, 42, 66, 9, 1) + r('cs3', 602, 62, 80, 9, 1) + r('cs3', 576, 82, 48, 9, 1);
    const ild = r('cs0', 24, 86, 480, 110).replace('class="cs0"', 'fill="var(--z0)"');
    if (!major.procs.includes(9)) G[7] = '<g transform="translate(-116 -100) scale(1.160)">' + G[7] + '</g>';
    return '<svg viewBox="0 0 720 290" aria-hidden="true"' + (lit.size ? '' : ' class="rest"') + '>' + ild + [8, 0, 1, 4, 5, 3, 2, 6, 7, 9].filter((i) => major.procs.includes(i) || (i !== 9 && i !== 8)).map((i) => '<g data-g="' + i + '"' + (major.procs.includes(i) ? ' data-proc="' + i + '"' : '') + ' class="' + (lit.has(i) ? 'lit' : '') + '">' + G[i] + '</g>').join('') + '</svg>';
  }

  const X0 = 34, Y0 = 158, GW = 272, GH = 138;   // 그래프 칸
  const px = (x) => (X0 + x / 100 * GW).toFixed(1), py = (y) => (Y0 - y / 100 * GH).toFixed(1);
  const tx = (x, y, s, c, a) => '<text x="' + x + '" y="' + y + '" class="' + (c || '') + '" text-anchor="' + (a || 'middle') + '">' + E(s) + '</text>';
  const svg = (h, b) => '<svg viewBox="0 0 320 ' + h + '" role="img">' + b + '</svg>';
  const DRAW = {
    plot(g) {
      let b = '';
      (g.b || []).forEach((z, i) => { if (i % 2 === 0) b += '<rect class="bn" x="' + px(z[0]) + '" y="' + py(100) + '" width="' + ((z[1] - z[0]) / 100 * GW).toFixed(1) + '" height="' + GH + '"/>'; b += tx(px((z[0] + z[1]) / 2), 14, W(z[2], z[3]), ''); });
      (g.h || []).forEach((z) => { b += '<path class="m" d="M' + X0 + ' ' + py(z[0]) + 'h' + GW + '"/>'; });
      (g.v || []).forEach((z) => { b += '<path class="m" d="M' + px(z[0]) + ' ' + py(0) + 'v-' + GH + '"/>'; });
      b += '<path class="a" d="M' + X0 + ' ' + py(100) + 'V' + Y0 + 'H' + (X0 + GW) + '"/>';
      g.c.slice().sort((p, q) => q.s - p.s).forEach((c) => { b += '<path class="l' + c.s + '" d="M' + c.p.map((p) => px(p[0]) + ' ' + py(p[1])).join('L') + '"/>'; });
      g.c.forEach((c) => { if (c.t && c.at) b += tx(px(c.at[0]), py(c.at[1]), L(c.t), 'hl' + (c.s === 1 ? ' k' : ''), c.at[0] > 78 ? 'middle' : 'start'); });
      (g.h || []).forEach((z) => { b += tx(X0 + GW - 2, +py(z[0]) - 5, W(z[1], z[2]), 'hl', 'end'); });
      (g.v || []).forEach((z) => { b += tx(px(z[0]), Y0 + 14, W(z[1], z[2]), ''); });
      b += tx(X0 + GW, Y0 + (g.v ? 30 : 17), L(g.x), 'ax', 'end') + '<text class="ax" text-anchor="end" transform="translate(' + (X0 - 9) + ' ' + py(100) + ') rotate(-90)">' + E(L(g.y)) + '</text>';
      return svg(g.v ? 194 : 182, b);
    },
    flow: (g) => '<ol class="rm-flow">' + g.n.map((n) => '<li>' + E(L(n)) + '</li>').join('') + '</ol>' + (g.loop ? '<p class="rm-loop">' + ic('<path d="M4 12a8 8 0 0 1 13.700-5.700L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 0 1-13.700 5.700L4 15.500M4 20v-4.500h4.500"/>') + W('처음으로 돌아가 반복', 'back to the start, repeated') + '</p>' : ''),
    stack: (g) => '<ol class="rm-stack">' + g.l.map((l) => '<li class="' + l[3] + '" style="--h:' + l[2] + '">' + E(W(l[0], l[1])) + '</li>').join('') + '</ol>',
    bars(g) { const m = Math.max(...g.b.map((b) => Math.abs(b[2]))), lo = Math.min(0, ...g.b.map((b) => b[2])), big = m / (Math.min(...g.b.map((b) => Math.abs(b[2]))) || 1) > 25; const w = (v) => (lo < 0 || big ? 6 + 94 * (v - lo) / (Math.max(...g.b.map((b) => b[2])) - lo) : 100 * v / m); return '<div class="rm-bars">' + g.b.map((b) => '<span>' + E(W(b[0], b[1])) + '</span><i style="--w:' + w(b[2]).toFixed(1) + '"></i><em>' + E(C.en && b[4] ? b[4] : b[3]) + '</em>').join('') + '</div>'; },
    clk: () => svg(150, '<rect class="bn" x="112" y="16" width="48" height="112"/><rect class="f1" x="160" y="16" width="30" height="112"/>' + tx(136, 12, W('셋업', 'Setup'), 'k') + tx(175, 12, W('홀드', 'Hold'), '') + '<path class="l1" d="M24 66h136V32h84v34h52"/><path class="m" d="M160 20v112"/><path class="a" style="stroke:var(--rm-mute);stroke-width:2.500" d="M24 116h64l12-26h108l12 26h76M24 90h64l12 26h108l12-26h76"/>' + tx(30, 56, W('클록', 'Clock'), 'hl', 'start') + tx(154, 107, W('값 유지', 'Stable'), 'hl') + tx(30, 142, W('데이터', 'Data'), '', 'start')),
    band: () => svg(170, '<rect class="bn" x="124" y="10" width="72" height="138"/><path class="l1" d="M20 40h104c34 0 38 46 72 46h104M20 98h104c34 0 38 46 72 46h104"/><path class="m" d="M20 84h280"/>' + tx(160, 165, W('공핍층', 'Depletion layer'), '') + tx(60, 26, W('p형', 'p-type'), '') + tx(258, 26, W('n형', 'n-type'), '') + tx(70, 57, 'Ec', 'k hl') + tx(70, 115, 'Ev', 'k hl') + tx(24, 79, 'EF', 'hl', 'start') + [222, 242, 262, 282].map((x) => '<circle class="fc" cx="' + x + '" cy="79" r="3.500"/>').join('') + [36, 52, 92, 108].map((x) => '<circle cx="' + x + '" cy="105" r="3.500" fill="var(--rm-card)" stroke="var(--c)" stroke-width="1.500"/>').join('')),
    grow: () => svg(134, [0, 1, 2].map((i) => { const x = 14 + i * 102, c = 'class="cb"'; return '<rect class="f2" x="' + x + '" y="74" width="88" height="22" rx="2"/>' + (i === 0 ? '<rect ' + c + ' x="' + x + '" y="50" width="88" height="12"/><rect ' + c + ' x="' + x + '" y="62" width="88" height="12"/>' : i === 1 ? '<path ' + c + ' d="M' + (x + 6) + ' 74a16 24 0 0 1 32 0zM' + (x + 50) + ' 74a16 24 0 0 1 32 0z"/>' : '<rect ' + c + ' x="' + x + '" y="64" width="88" height="10"/><path ' + c + ' d="M' + (x + 8) + ' 64a14 20 0 0 1 28 0zM' + (x + 52) + ' 64a14 20 0 0 1 28 0z"/>') + tx(x + 44, 114, [W('층', 'Layer'), W('섬', 'Island'), W('층 + 섬', 'Layer + island')][i], 'k') + tx(x + 44, 129, ['FM', 'VW', 'SK'][i], 'ax'); }).join('')),
    gate: () => svg(150, [0, 1, 2].map((i) => { const x = 12 + i * 102, s = (a, b, w, h) => '<rect class="fc" x="' + (x + a) + '" y="' + b + '" width="' + w + '" height="' + h + '" rx="1.500"/>', g = (a, b, w, h) => '<rect class="f3" x="' + (x + a) + '" y="' + b + '" width="' + w + '" height="' + h + '" rx="3"/>'; return '<rect class="f1" x="' + x + '" y="94" width="92" height="22" rx="2"/>' + (i === 0 ? g(18, 62, 56, 24) + s(12, 90, 68, 8) : i === 1 ? g(16, 36, 60, 58) + s(40, 48, 12, 50) : g(10, 28, 72, 66) + s(20, 38, 52, 8) + s(20, 56, 52, 8) + s(20, 74, 52, 8)) + tx(x + 46, 132, [W('평면', 'Planar'), 'FinFET', 'GAA'][i], 'k') + tx(x + 46, 147, [W('1면', '1 side'), W('3면', '3 sides'), W('4면', '4 sides')][i], 'ax'); }).join('') + tx(46, 78, W('게이트', 'Gate'), '').replace('x="46"', 'x="58"')),
    latt() { let b = ''; for (let y = 0; y < 5; y++) for (let x = 0; x < 11; x++) { if (y === 2 && x === 2) { b += '<circle cx="' + (34 + x * 25) + '" cy="' + (20 + y * 25) + '" r="7" fill="none" stroke="var(--c)" stroke-width="1.800" stroke-dasharray="3 3"/>'; continue; } const s = y === 1 && x === 5; b += '<circle class="' + (s ? 'fc' : 'f3') + '" cx="' + (34 + x * 25) + '" cy="' + (20 + y * 25) + '" r="' + (s ? 9 : 7) + '"/>'; } b += '<circle class="fc" cx="246" cy="83" r="5"/>'; return svg(156, b + tx(84, 150, W('빈자리', 'Vacancy'), 'k') + tx(160, 150, W('치환 원자', 'Substitution'), 'k') + tx(248, 150, W('끼어든 원자', 'Interstitial'), 'k')); },
    wet: () => svg(124, '<rect class="f2" x="16" y="82" width="288" height="14" rx="2"/><path class="cb" d="M44 82q36-26 72 0z"/><path class="cb" d="M216 82a29 29 0 1 1 40 0z"/><path class="m" d="M44 82l34-22M216 82l-22-26"/>' + tx(80, 114, W('잘 젖음 (θ 작음)', 'Wets (small θ)'), 'k') + tx(236, 114, W('안 젖음 (θ 큼)', 'Repels (large θ)'), 'k')),
    spc() { const v = [52, 60, 47, 56, 63, 50, 44, 58, 49, 55, 46, 53, 90, 57, 51]; const p = v.map((y, i) => [40 + i * 18, 140 - y * 1.25]); return svg(150, '<path class="m" d="M30 36h270M30 116h270"/><path class="a" d="M30 76h270"/><path class="a" style="stroke:var(--rm-mute)" d="M' + p.map((q) => q.join(' ')).join('L') + '"/>' + p.map((q, i) => '<circle class="' + (i === 12 ? 'fc' : 'f3') + '" cx="' + q[0] + '" cy="' + q[1] + '" r="' + (i === 12 ? 6.500 : 4) + '"/>').join('') + tx(32, 30, W('관리 상한', 'Upper limit'), '', 'start') + tx(32, 131, W('관리 하한', 'Lower limit'), '', 'start') + tx(278, 26, W('이상', 'Signal'), 'k')); }
  };
  const figure = (g) => '<figure class="rm-fig">' + DRAW[g.k](g) + '<figcaption>' + E(L(g.cap)) + '</figcaption></figure>';

  // ── 조각 ──
  const rel = (list) => '<div class="rm-rel">' + list.map((x) => '<button type="button" class="rm-t' + x[1] + '" data-sub="' + x[0] + '"><i></i>' + E(L(x[4])) + '</button>').join('') + '</div>';
  const ck = (id) => '<button type="button" class="rm-ck" data-know="' + id + '" aria-pressed="' + known(id) + '">' + OK + W('익힘', 'Learned') + '</button>';
  // ── 이용권 해설 ──
  // 공개 data/track.json 에는 맛보기 개념만 내용이 있다. 잠긴 개념은 id 만, 잠긴 '헷갈리기 쉬운 점'은 있다는 표시(1)만 남는다
  // (이름만 보여도 무슨 내용인지 짐작할 수 있어서다). 나머지는 서버가 이용권을 확인한 뒤에 준다. 받아 둔 것은 이용 상태가 바뀌면 버린다
  let full = null, fullBusy = false, fullFail = false, seenPaid = '';
  // 지금 보여 줄 수 있는 개념. 잠겨 있으면 null
  const get = (c) => (c.n ? c : full && full.c[c.id] ? Object.assign({ id: c.id }, full.c[c.id]) : null);
  const openOf = (s) => cons(s).map(get).filter(Boolean);
  const mixOf = (s) => { const x = info(s); return Array.isArray(x.m) ? x.m : (full && full.m[keyOf(s)]) || null; };
  const mixD = (v) => '<div class="rm-ms"><b>' + W('헷갈리기 쉬운 점', 'Common mix-up') + '</b><p>' + E(L(v)) + '</p></div>';
  // 잠긴 개념 자리: 개수만 알리고 내용을 짐작할 글자는 두지 않는다. 과목 색을 쓰고, 아래에 카드가 더 겹쳐 있는 모양
  function passCard(n, mix, head) {
    const st = C.paid(), title = head || (n ? W('개념 ' + n + '개 더', n + ' more concept' + (n > 1 ? 's' : '')) : mix ? W('과목 해설 1개 더', 'One more course note') : '');
    if (!title) return '';
    if (st === 'on') loadFull();
    const box = (text, rest) => '<section class="rm-pass"><div class="h"><i aria-hidden="true">' + C.lockIcon() + '</i><div><h4>' + title + '</h4><p>' + text + '</p></div></div>' + (rest || '') + '</section>';
    if (st === 'off') return box(W('이용권 기간 중 전 전공 해설 열람', 'Every major\'s notes while your pass runs'), '<button type="button" class="go" data-buy="1">' + W('이용권 보기', 'See passes') + '</button><p class="pr">' + C.prices().map((p) => '<span>' + W(p.days + '일', p.days + ' days') + ' <b>' + p.amount + '</b></span>').join('') + '<span>' + W('자동 결제 없음', 'No auto-renewal') + '</span></p>' + (C.signed() ? '' : '<button type="button" class="have" data-login="1">' + W('이용권이 있으면 로그인', 'Have a pass? Sign in') + '</button>'));
    if (st === 'on' && fullFail) return box(W('해설을 불러오지 못함', 'Could not load the notes'), '<button type="button" class="go" data-reload="1">' + W('다시 시도', 'Retry') + '</button>');
    return box(W('불러오는 중…', 'Loading…'));
  }
  // 쓰임 탭의 장비·문제 해결·직무. 맛보기 과목은 공개 파일에, 나머지는 이용권 묶음에 있다(잠긴 과목은 1)
  function deepUses(s) {
    const x = info(s);
    if (!x || !x.w) return '';
    const d = typeof x.w === 'object' ? x.w : full && full.w && full.w[keyOf(s)];
    if (!d) {
      const n = 8;
      return full ? '' : passCard(0, false, W('쓰임 ' + n + '개 더', n + ' more uses'));
    }
    const free = C.paid() !== 'on' ? '<em>' + W('맛보기', 'Free preview') + '</em>' : '';
    return [['e', W('장비·현장', 'On the floor')], ['t', W('문제가 생기면', 'When things go wrong')], ['j', W('맡는 직무', 'Roles')]].map((g) => '<section class="rm-dp rm-dp-' + g[0] + '"><h4>' + g[1] + free + '</h4><ul>' + d[g[0]].map((u) => '<li><b>' + E(L(u[0])) + '</b><span>' + E(L(u[1])) + '</span></li>').join('') + '</ul></section>').join('');
  }
  function loadFull() {
    if (full || fullBusy || fullFail) return;
    fullBusy = true;
    C.premium().then((j) => { if (!j || !j.c || !j.m) throw new Error('track'); if (C.paid() === 'on') full = j; }).catch(() => { fullFail = true; }).then(() => { fullBusy = false; redo(); });
  }
  // 해설이 오거나 이용 상태가 바뀌면 다시 그린다. 읽던 자리는 그대로 둔다
  function redo() {
    if (!root || !root.offsetParent) return;
    const q = '#rmSheet.on .rm-body, .rm-side .rm-body', b = document.querySelector(q), y = b ? b.scrollTop : 0;
    if (deck.ids && !deck.open) deck.ids = null;
    shown = ''; draw(); sheet();
    const nb = document.querySelector(q); if (nb) nb.scrollTop = y;
  }
  const concept = (c, bare) => '<article class="rm-cc' + (hit === c.id ? ' hit' : '') + '" data-cid="' + c.id + '"><h5><span>' + E(L(c.n)) + '</span>' + (bare ? '' : ck(c.id)) + '</h5><p>' + E(L(c.d)) + '</p>' + tex(c.x) + '<p class="u"><b>' + W('반도체에서', 'In chips') + (C.paid() !== 'on' ? '<em>' + W('맛보기', 'Free preview') + '</em>' : '') + '</b>' + E(L(c.u)) + '</p>' + (c.f ? '<button type="button" class="rm-fc" data-fm="' + c.f + '">' + W('수식 카드 보기 →', 'Open formula card →') + '</button>' : '') + '</article>';
  function node(s, lk) {
    const sel = subject(C.sel()), on = sel === s, l = lk.pre.includes(s) || lk.post.includes(s);
    const dim = proc >= 0 ? !s[6].includes(proc) : sel ? !on && !l : track && track !== s[1];
    return '<button type="button" class="rm-node rm-t' + s[1] + (on ? ' on' : '') + (l ? ' lk' : '') + (dim ? ' rm-dim' : '') + '" data-sub="' + s[0] + '"';
  }
  const nodeEnd = (s, lk, st) => { const cs = cons(s), done = cs.length && cs.every((c) => known(c.id, st)), l = lk.pre.includes(s) ? W('먼저', 'Before') : lk.post.includes(s) ? W('다음', 'Next') : ''; return ' aria-label="' + E(L(s[4]) + W(', 중요도 3칸 중 ' + s[3] + '칸', ', importance ' + s[3] + ' of 3') + (done ? W(', 모두 익힘', ', all learned') : '')) + '">' + (l ? '<span class="lb" aria-hidden="true">' + l + '</span>' : '') + '<span>' + E(L(s[4])) + '</span>' + cells(s[3]) + (done ? '<span class="ok" aria-hidden="true">' + OK + '</span>' : '') + '</button>'; };

  function first() {
    const g = guide(); if (!g) return '<div class="rm-first"><h3>' + (tFail ? W('개념을 불러오지 못했다. 인터넷 연결을 확인하고 다시 열기', 'Concepts did not load. Check your connection and reopen.') : W('불러오는 중…', 'Loading…')) + '</h3></div>';
    return '<div class="rm-first"><div class="rm-h"><h3>' + W('먼저 볼 개념', 'Start with these') + '</h3><em>' + E(L(major.name)) + '</em></div><ol>' + g.first.map((id, i) => { const f = find(id); if (!f) return ''; return '<li><button type="button" class="rm-t' + f[0][1] + '" data-con="' + id + '"><i>' + (i + 1) + '</i><b>' + E(L(f[1].n)) + '<small>' + E(L(f[0][4])) + '</small></b><span>' + E(L(f[1].d).split(/\. /)[0].replace(/\.?$/, '.')) + '</span></button></li>'; }).join('') + '</ol></div>';
  }

  // ── 과목 지도 ──
  function mapView() {
    const sel = subject(C.sel()), keys = Object.keys(major.tracks), lk = sel ? links(sel) : { pre: [], post: [] }, st = store(), on = sel ? sel[1] : proc >= 0 ? '' : track;
    let h = '<div class="rm-tracks">' + keys.map((k) => '<button type="button" class="rm-t' + k + '" data-track="' + k + '" aria-pressed="' + (track === k) + '"><i></i>' + E(L(major.tracks[k])) + '</button>').join('') + '</div><div class="rm-map">';
    h += '<div class="rm-grid" style="grid-template-rows:2.1rem repeat(' + keys.length + ',5.1rem)">' + SEM.map((s, i) => '<div class="rm-sem" style="grid-column:' + (i + 1) + '">' + E(L(s)) + '</div>').join('');
    keys.forEach((k, r) => {
      const cols = major.subjects.filter((s) => s[1] === k).map((s) => s[2]), a = Math.min(...cols), b = Math.max(...cols), n = b - a + 1;
      h += '<div class="rm-line rm-t' + k + ((track && track !== k) || sel || proc >= 0 ? ' rm-dim' : '') + '" style="grid-row:' + (r + 2) + ';grid-column:' + (a + 1) + ' / ' + (b + 2) + ';margin:0 ' + (50 / n) + '%"></div>';
    });
    major.subjects.forEach((s) => { h += node(s, lk) + ' style="grid-row:' + (keys.indexOf(s[1]) + 2) + ';grid-column:' + (s[2] + 1) + '"' + nodeEnd(s, lk, st); });
    h += '</div>';
    h += '</div><div class="rm-key">' + [3, 2, 1].map((n) => '<span>' + cells(n) + E(L(LEVEL[n])) + '</span>').join('') + '<span class="rm-swipe">' + W('옆으로 넘겨 보기 →', 'Swipe sideways →') + '</span></div>';
    const lit = new Set();
    if (proc >= 0) lit.add(proc); else (sel ? [sel] : track ? major.subjects.filter((s) => s[1] === track) : []).forEach((s) => s[6].forEach((p) => lit.add(p)));
    const n = proc >= 0 ? major.subjects.filter((s) => s[6].includes(proc)).length : 0;
    const title = proc >= 0 ? W(L(PROCS[proc]) + '에 쓰이는 과목 ' + n + '개', n + ' courses used in ' + L(PROCS[proc])) : sel ? W(L(sel[4]) + ' 과목이 쓰이는 자리', 'Where ' + L(sel[4]) + ' is used') : track ? W(L(major.tracks[track]) + ' 계열이 쓰이는 자리', 'Where the ' + L(major.tracks[track]) + ' line is used') : W('칩에서 쓰이는 자리', 'Where it shows up in a chip');
    h += '<div class="rm-chip' + (on ? ' rm-t' + on : '') + '"><div class="rm-h"><h3>' + E(title) + '</h3><em>' + W('공정을 누르면 과목 표시', 'Tap a process to see courses') + '</em></div>' + chip(lit) + '<div class="rm-procs" style="--n:' + major.procs.length + '">' + major.procs.map((i) => '<button type="button" data-proc="' + i + '" class="' + (lit.has(i) ? 'lit' : '') + '" aria-pressed="' + (proc === i) + '">' + E(L(PROCS[i])) + '</button>').join('') + '</div></div>';
    h += first();
    h += '<p class="rm-note">' + E(W('여러 학교의 흔한 배치를 따랐다. 과목 이름과 학기는 학교마다 다를 수 있다. 중요도는 반도체 취업을 기준으로 정리한 참고값이며 통계 수치가 아니다.', 'Terms follow a common curriculum; your school may differ. Importance is our guide for chip-industry job hunting, not a statistic.')) + '</p>';
    return wide() ? '<div class="rm-cols"><div class="rm-map-p">' + h + '</div><aside class="rm-side">' + (sel ? panel(sel) : first()) + '</aside></div>' : '<div class="rm-map-p">' + h + '</div>';
  }

  // ── 개념 카드 ──
  function deckIds() {
    const st = store(), l = all().filter((x) => get(x[1])), f = guide() ? guide().first : [];
    if (deck.f === 'left') return l.filter((x) => !known(x[1].id, st)).map((x) => x[1].id);
    if (deck.f === 'core') { const c = l.filter((x) => x[0][3] === 3).map((x) => x[1].id); return f.concat(c.filter((id) => !f.includes(id))); }
    return l.map((x) => x[1].id);
  }
  function deckView() {
    if (!T) return first();
    if (!deck.ids) { deck.ids = deckIds(); deck.i = 0; deck.open = false; }
    const f = deck.ids.length ? find(deck.ids[deck.i]) : null, more = passCard(all().filter((x) => !get(x[1])).length);
    let h = '<div class="rm-dk"><div class="rm-seg">' + [['core', W('핵심 과목', 'Core courses')], ['all', W('전체', 'All')], ['left', W('안 익힌 개념', 'Not learned')]].map((x) => '<button type="button" data-deck="' + x[0] + '" aria-pressed="' + (deck.f === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
    if (!f) return h + '<div class="rm-card"><div class="fr"><h3>' + (more ? W('열린 개념을 모두 익힘', 'All open concepts learned') : W('모든 개념을 익힘', 'Everything learned')) + '</h3><p>' + W('전체에서 다시 넘겨 볼 수 있다', 'Review them again under All') + '</p></div></div>' + more + '</div>';
    h += '<section class="rm-card rm-t' + f[0][1] + '"><header><span>' + E(L(f[0][4])) + '</span><span>' + (deck.i + 1) + ' / ' + deck.ids.length + '</span></header>';
    h += deck.open ? '<div class="bk">' + concept(get(f[1]), 1) + '</div><div class="rm-act"><button type="button" data-dk="no">' + W('다시 볼 개념', 'Review again') + '</button><button type="button" class="go" data-dk="yes">' + W('익힘', 'Learned') + '</button></div>'
      : '<div class="fr"><h3>' + E(L(get(f[1]).n)) + '</h3><p>' + W('뜻과 반도체에서의 쓰임을 먼저 떠올리기', 'Recall the meaning and its use in chips first') + '</p></div><div class="rm-act"><button type="button" class="go" data-dk="open">' + W('설명 보기', 'Show answer') + '</button></div>';
    return h + '</section><div class="rm-dnav"><button type="button" data-dk="prev"' + (deck.i ? '' : ' disabled') + '>← ' + W('이전', 'Previous') + '</button><button type="button" data-sub="' + f[0][0] + '">' + W('과목 보기', 'Open course') + '</button><button type="button" data-dk="next"' + (deck.i < deck.ids.length - 1 ? '' : ' disabled') + '>' + W('다음', 'Next') + ' →</button></div>' + more + '</div>';
  }

  // ── 준비 가이드 ──
  function guideView() {
    const g = guide(); if (!g) return first();
    const years = [[[0, 1, 2], W('1·2학년', 'Years 1–2'), W('식의 뜻을 말로 풀어 보는 연습. 기초 과목이 뒤의 모든 과목을 받친다.', 'Practice saying what each equation means. These courses carry everything after.')], [[3, 4], W('3학년', 'Year 3'), W('핵심 과목을 공정과 잇고, 지원할 직무를 두세 개로 좁히기.', 'Tie core courses to processes and narrow target roles to two or three.')], [[5], W('4학년', 'Year 4'), W('약한 개념을 채우고, 과목마다 면접 질문 한 개씩 소리 내어 답하기.', 'Fill weak concepts and answer one interview question per course out loud.')]];
    let h = '<div class="rm-gd"><section class="rm-box"><h3>' + W('이 전공의 강점', 'Strengths of this major') + '</h3>' + g.plus.map((p) => '<div class="rm-pt"><b>' + E(L(p[0])) + '</b><p>' + E(L(p[1])) + '</p></div>').join('') + '</section>';
    h += '<section class="rm-box"><h3>' + W('따로 채울 부분', 'What to add') + '</h3>' + g.gap.map((p) => { const t = C.theory(p[2]); return '<div class="rm-pt"><b>' + E(L(p[0])) + '</b><p>' + E(L(p[1])) + '</p>' + (t ? '<button type="button" class="rm-link" data-theory="' + t.id + '"><span>' + E(C.title(t.title)) + (t.premium ? C.lock(t.id) : '') + '</span><em>' + W('이론 →', 'Theory →') + '</em></button>' : '') + '</div>'; }).join('') + '</section>';
    h += '<section class="rm-box w"><h3>' + W('학년별 준비', 'By year') + '</h3><div class="rm-yr">' + years.map((y) => '<div><h4>' + y[1] + '</h4><p>' + y[2] + '</p>' + rel(major.subjects.filter((s) => y[0].includes(s[2]) && s[3] >= 2).sort((a, b) => b[3] - a[3] || a[2] - b[2]).slice(0, 6)) + '</div>').join('') + '</div></section>';
    h += '<section class="rm-box w"><h3>' + W('잘 맞는 직무', 'Roles that fit') + '</h3><div class="rm-jobs" id="rmJobs">' + jobHtml(g.m) + '</div><p class="rm-note">' + E(W('신입 채용 공고에 적힌 지원 전공을 참고했다. 회사와 해마다 다르므로 실제 공고로 확인해야 한다.', 'Based on majors listed in entry-level openings. Check the actual posting, since it varies by company and year.')) + '</p></section>';
    return h + '</div>';
  }
  function jobHtml(m) {
    if (!jobs[m]) { C.jobs(m).then((l) => { jobs[m] = l; const el = document.getElementById('rmJobs'); if (el && guide() && guide().m === m) el.innerHTML = jobHtml(m); }).catch(() => {}); return ''; }
    return jobs[m].map((j) => '<button type="button" data-job="' + E(j.id) + '">' + E(j.name) + '</button>').join('');
  }

  // 옆으로 넘기는 지도: 다시 그려도 넘긴 자리를 지키고, 고른 과목·공정·계열이 바뀌면 그 과목이 보이게 옮긴다
  let mapKey = '';
  function keepMap(x) {
    const map = root.querySelector('.rm-map'); if (!map) return;
    const key = [major.id, C.sel(), track, proc].join('|'), moved = key !== mapKey, fresh = mapKey.split('|')[0] !== major.id;
    mapKey = key; if (midQ.matches) return;   // 넓은 화면은 옆으로 넘기지 않는다
    map.scrollLeft = fresh ? 0 : x;
    if (!moved || !(C.sel() || track || proc >= 0)) return;
    const box = map.getBoundingClientRect(), on = map.querySelector('.rm-node.on') || [...map.querySelectorAll('.rm-node:not(.rm-dim)')].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)[0];
    if (!on) return;
    const r = on.getBoundingClientRect();
    if (r.left < box.left || r.right > box.right) map.scrollLeft += r.left - box.left - (box.width - r.width) / 2;
  }
  function draw() {
    const mx = (root.querySelector('.rm-map') || {}).scrollLeft || 0;
    const ae = document.activeElement, at = ae && root.contains(ae) ? Object.entries(ae.dataset || {})[0] : null, side = root.querySelector('.rm-side .rm-body'), sy = side ? side.scrollTop : 0, was = root.dataset.sel || '', g = guide();
    let h = '<div class="rm-hero' + (tab === 'deck' ? ' sm' : '') + '"><button type="button" class="rm-mj" data-pick="1" aria-expanded="' + pickOpen + '" aria-controls="rmList">' + ic(GLYPH[major.id] || '') + '<span><b>' + E(L(major.name)) + '</b><em>' + (pickOpen ? W('목록 닫기', 'Close list') : W('전공 바꾸기', 'Change major')) + '</em></span></button><button type="button" class="rm-wf" id="rmWf" data-tab="deck" aria-label="' + W('개념 카드 열기', 'Open concept cards') + '">' + (T ? meter() : '') + '</button>' + (g ? '<p class="rm-lead">' + E(L(g.lead)) + '</p>' : '') + '</div>';
    if (pickOpen) h += '<div class="rm-plist" id="rmList">' + MAJORS.map((m) => '<button type="button" data-major="' + m.id + '" aria-pressed="' + (m === major) + '">' + ic(GLYPH[m.id] || '') + E(L(m.name)) + '</button>').join('') + '</div>';
    h += '<div class="rm-tabs" role="tablist">' + [['map', W('과목 지도', 'Course map')], ['deck', W('개념 카드', 'Concept cards')], ['guide', W('준비 가이드', 'Prep guide')]].map((x) => '<button type="button" role="tab" data-tab="' + x[0] + '" aria-selected="' + (tab === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
    h += tab === 'deck' ? deckView() : tab === 'guide' ? guideView() : mapView();
    root.innerHTML = h; root.dataset.sel = C.sel();
    keepMap(mx);
    const nb = root.querySelector('.rm-side .rm-body'); if (nb && was === C.sel()) nb.scrollTop = sy;
    if (at) { const n = root.querySelector('[data-' + at[0].replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()) + '="' + at[1] + '"]'); if (n) n.focus({ preventScroll: true }); }
    aim(root);
  }
  // 개념을 콕 집어 열었을 때 그 자리로 옮긴다
  function aim(box) {
    if (!hit) return; const el = box.querySelector('.rm-body [data-cid="' + hit + '"]'); if (!el) return;
    const b = el.closest('.rm-body'); b.scrollTop = Math.max(0, el.offsetTop - b.offsetTop - 8); hit = '';
  }

  function question(q) {
    if (typeof q === 'string') {
      const it = C.interview(q); if (!it) return '';
      return '<div class="rm-q"><p>' + E(it.question) + '</p><div><span>' + W('사이트 면접 문항', 'From our interview set') + '</span><button type="button" data-practice="' + q + '">' + W('연습하기 →', 'Practice →') + '</button></div></div>';
    }
    return '<div class="rm-q"><p>' + E(L(q)) + '</p><div><span>' + W('예시 질문', 'Example question') + '</span></div></div>';
  }

  function act(d) {
    if (d.close !== undefined) C.close();
    else if (d.practice) C.practice(d.practice);
    else if (d.theory) C.openTheory(d.theory);
    else if (d.lab) C.openLab(d.lab);
    else if (d.jx) C.openJx(d.jx);
    else if (d.fm) C.openFormula(d.fm);
    else if (d.job) C.openJob(d.job);
    else if (d.buy) C.buy();
    else if (d.login) C.login();
    else if (d.reload) { fullFail = false; loadFull(); redo(); }
    else if (d.sub || d.con) {
      const f = d.con ? find(d.con) : null, id = f ? f[0][0] : d.sub; if (!id) return true;
      if (f) { hit = d.con; ptab = 'c'; shown = ''; }
      proc = -1; if (wide() && tab !== 'map') tab = 'map';
      if (C.sel() === id) { if (f) { draw(); sheet(); } else if (wide()) C.close(); } else C.open(id);
    } else if (d.ptab) { ptab = d.ptab; shown = ''; draw(); sheet(); const b = document.querySelector('#rmSheet.on .rm-body, .rm-side .rm-body'); if (b) b.scrollTop = 0; }
    else if (d.know) {
      const on = !known(d.know); mark(d.know, on);
      document.querySelectorAll('[data-know="' + d.know + '"]').forEach((b) => b.setAttribute('aria-pressed', on));
      const w = document.getElementById('rmWf'); if (w) w.innerHTML = meter();
      const f = find(d.know), n = f && root.querySelector('.rm-map [data-sub="' + f[0][0] + '"]');
      if (n) { const o = n.querySelector('.ok'), done = cons(f[0]).every((c) => known(c.id)); if (done && !o) n.insertAdjacentHTML('beforeend', '<span class="ok" aria-hidden="true">' + OK + '</span>'); else if (!done && o) o.remove(); }
    } else return false;
    return true;
  }

  function sheetEl() {
    let el = document.getElementById('rmSheet');
    if (el) return el;
    el = document.createElement('div'); el.id = 'rmSheet'; el.setAttribute('data-noi18n', '');
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) act(b.dataset); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && C.sel()) C.close(); });
    document.body.appendChild(el);
    return el;
  }

  function panel(s) {
    const same = major.subjects.filter((x) => x[1] === s[1]).sort((a, b) => a[2] - b[2]), i = same.indexOf(s), pv = same[i - 1], nx = same[i + 1], x = info(s), lk = links(s);
    const th = C.theory(s[10]), lab = s[11] && (s[11][0] === 'lab' ? C.labTitle(s[11][1]) : C.jxTitle(s[11][1])), sem = L(SEM_LONG[s[2]]);
    let h = '<div class="rm-panel rm-t' + s[1] + '"' + (wide() ? '' : ' role="dialog" aria-modal="true"') + ' aria-labelledby="rmTitle"><div class="rm-head"><div><span class="rm-tag">' + E(L(major.tracks[s[1]]) + ' · ' + W('보통 ' + sem, 'usually ' + sem)) + '</span><h3 id="rmTitle">' + E(L(s[4])) + '</h3><div class="rm-lv">' + cells(s[3]) + '<b>' + E(L(LEVEL[s[3]])) + '</b><span>' + E(L(s[7])) + '</span></div></div>';
    h += '<button type="button" class="rm-x" data-close aria-label="' + W('닫기', 'Close') + '">' + ic('<path d="M6 6l12 12M18 6L6 18"/>') + '</button></div>';
    h += '<div class="rm-ptabs" role="tablist">' + [['c', W('핵심 개념', 'Key concepts')], ['u', W('쓰임', 'Uses')], ['q', W('면접', 'Interview')]].map((t) => '<button type="button" role="tab" data-ptab="' + t[0] + '" aria-selected="' + (ptab === t[0]) + '">' + t[1] + '</button>').join('') + '</div><div class="rm-body">';
    if (ptab === 'c') {
      if (!x) h += '<p class="rm-use">' + (tFail ? W('개념을 불러오지 못했다. 인터넷 연결을 확인하고 다시 열기', 'Concepts did not load. Check your connection and reopen.') : W('불러오는 중…', 'Loading…')) + '</p>';
      else {
        const open = openOf(s), mix = x.m ? mixOf(s) : null;
        h += figure(x.g) + open.map((c) => concept(c)).join('');
        if (mix) h += mixD(mix);
        h += passCard(x.c.length - open.length, x.m && !mix);
        if (lk.pre.length) h += '<h4>' + W('먼저 볼 과목', 'Learn first') + '</h4>' + rel(lk.pre);
        if (lk.post.length) h += '<h4>' + W('이어지는 과목', 'Leads to') + '</h4>' + rel(lk.post);
      }
    } else if (ptab === 'u') {
      h += '<div class="rm-procs">' + major.procs.map((p) => '<span class="' + (s[6].includes(p) ? 'lit' : '') + '">' + E(L(PROCS[p])) + '</span>').join('') + '</div>';
      h += s[8].map((u) => '<p class="rm-use"><b>' + E(L(u[0])) + '</b>' + E(L(u[1])) + '</p>').join('');
      h += deepUses(s);
      if (th || lab) {
        h += '<h4>' + W('이어서 보기', 'Continue') + '</h4>';
        if (th) h += '<button type="button" class="rm-link" data-theory="' + th.id + '"><span>' + E(C.title(th.title)) + (th.premium ? C.lock(th.id) : '') + '</span><em>' + W('이론 →', 'Theory →') + '</em></button>';
        if (lab) h += '<button type="button" class="rm-link" data-' + s[11][0] + '="' + s[11][1] + '"><span>' + E(lab) + '</span><em>' + W('체험 →', 'Hands-on →') + '</em></button>';
      }
    } else {
      h += '<h4>' + W('이 과목에서 나올 만한 질문', 'Questions this course can lead to') + '</h4>' + s[9].map(question).join('');
      if (openOf(s).length) h += '<h4>' + W('답에 넣을 개념', 'Concepts to use in the answer') + '</h4><div class="rm-rel">' + openOf(s).map((c) => '<button type="button" data-con="' + c.id + '"><i></i>' + E(L(c.n)) + '</button>').join('') + '</div>';
    }
    h += '</div><div class="rm-foot">';
    if (pv) h += '<button type="button" data-sub="' + pv[0] + '">← ' + E(L(pv[4])) + '</button>';
    if (nx) h += '<button type="button" class="nx" data-sub="' + nx[0] + '">' + E(L(nx[4])) + ' →</button>';
    return h + '</div></div>';
  }

  function sheet() {
    const s = subject(C.sel()), el = sheetEl();
    if (!s || wide()) {
      el.classList.remove('on'); el.innerHTML = ''; shown = '';
      if (opener) { const n = root && root.querySelector('[data-sub="' + opener + '"]'); opener = null; if (n && n.offsetParent) n.focus({ preventScroll: true }); }
      return;
    }
    const again = el.classList.contains('on'); el.classList.add('on');
    if (shown === s[0]) return;
    const f = again && document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.ptab : '';
    shown = s[0]; opener = s[0];
    el.innerHTML = '<button type="button" class="rm-back" data-close aria-label="' + W('닫기', 'Close') + '" tabindex="-1"></button>' + panel(s);
    if (again) el.querySelector('.rm-panel').style.animation = 'none';
    (f ? el.querySelector('[data-ptab="' + f + '"]') : el.querySelector('.rm-x')).focus({ preventScroll: true });
    aim(el);
  }

  function step(k) {
    if (k === 'open') deck.open = true;
    else {
      if (k === 'yes' || k === 'no') mark(deck.ids[deck.i], k === 'yes');
      const n = deck.i + (k === 'prev' ? -1 : 1); deck.open = false;
      if (n >= 0 && n < deck.ids.length) deck.i = n; else if (k === 'yes' || k === 'no') { deck.ids = null; }
    }
    draw(); const b = root.querySelector('.rm-act .go'); if (b) b.focus({ preventScroll: true });
    const nv = root.querySelector('.rm-dnav'); if (nv) nv.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });   // 폰에서 단추가 아래 메뉴에 가리지 않게
  }

  window.RM = {
    majors: MAJORS,
    show(node, ctx) {
      C = ctx; styles();
      if (root !== node) {
        root = node;
        root.addEventListener('click', (e) => {
          const b = e.target.closest('button, g[data-proc]'); if (!b) return;
          const d = b.dataset;
          if (d.tab) { tab = d.tab; proc = -1; if (tab !== 'map' && C.sel()) { C.close(); } deck.ids = tab === 'deck' ? null : deck.ids; draw(); }
          else if (d.dk) step(d.dk);
          else if (d.deck) { deck = { f: d.deck, ids: null, i: 0, open: false }; draw(); }
          else if (d.track) { track = track === d.track ? '' : d.track; proc = -1; if (C.sel()) C.close(); draw(); }
          else if (d.proc) {
            const p = +d.proc; proc = proc === p ? -1 : p; track = ''; if (C.sel()) C.close(); draw();
            if (proc >= 0 && !midQ.matches) root.querySelector('.rm-tracks').scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });   // 폰에서는 과목이 위에 있어서 올려 보여 준다
          }
          else if (d.pick) { pickOpen = !pickOpen; draw(); }
          else if (d.major) { major = MAJORS.find((m) => m.id === d.major) || major; pickOpen = false; track = ''; proc = -1; deck = { f: deck.f, ids: null, i: 0, open: false }; if (C.sel()) C.close(); try { localStorage.setItem(LAST, major.id); } catch (x) { /* 무시 */ } draw(); }
          else act(d);
        });
      }
      let last = ''; try { last = localStorage.getItem(LAST) || ''; } catch (e) { /* 무시 */ }
      if (last && !C.sel()) major = MAJORS.find((m) => m.id === last) || major;
      if (!wideQ.rm) { wideQ.rm = 1; [wideQ, midQ].forEach((q) => q.addEventListener('change', () => { if (root && root.offsetParent) { shown = ''; draw(); sheet(); } })); }   // 창 크기를 바꾸면 배치도 바꾼다
      shown = ''; seenPaid = C.paid(); if (seenPaid !== 'on') full = null;
      draw(); sheet();
      if (!T) load().then(() => {
        // 직무 지도에서 이미 고른 전공이 있으면 그 전공으로 시작한다
        if (T && !last && !C.sel()) { const m = C.myMajor(), k = m && Object.keys(T.majors).find((x) => T.majors[x].m === m); if (k) major = MAJORS.find((x) => x.id === k) || major; }
        if (root && root.offsetParent) { shown = ''; draw(); sheet(); }
      });
    },
    sync() { if (!root || !C) return; draw(); sheet(); },
    // 로그인·이용권 상태가 바뀌었을 때
    gate() {
      if (!C) return; const st = C.paid();
      if (st !== 'on') full = null;
      if (st === seenPaid) return;
      seenPaid = st; fullFail = false; deck = { f: deck.f, ids: null, i: 0, open: false };
      redo();
    },
    hide() { pickOpen = false; const el = document.getElementById('rmSheet'); if (el) { el.classList.remove('on'); el.innerHTML = ''; } shown = ''; opener = null; }
  };
})();
