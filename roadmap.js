/* 전공 로드맵: 전공 과목 → 반도체 공정 → 면접 질문
   - 화면(#view-roadmap)을 처음 열 때만 site.js 가 불러온다.
   - 문구는 [한국어, 영어] 짝으로 여기에 두고, 이 화면은 data-noi18n 으로 사전 번역에서 뺀다.
   - 이론·면접 문항은 id 로 연결해 사이트 데이터에서 제목·질문을 읽는다.
   - 다른 전공은 MAJORS 에 같은 모양으로 추가하면 전공 선택 버튼이 생긴다. */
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
  };

  const POOL = [CHEM];
  const pick = (id, nid, tr, sem, lvl) => { const s = POOL.flatMap((m) => m.subjects).find((x) => x[0] === id).slice(); s[0] = nid; s[1] = tr; s[2] = sem; if (lvl) s[3] = lvl; return s; };

  const EE = {
    id: 'ee', name: ['전자공학', 'Electronic Eng.'], procs: [9, 0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['회로·신호', 'Circuits·Signals'], b: ['소자·공정', 'Devices·Process'], c: ['디지털·설계', 'Digital·Design'], d: ['수학·전자기', 'Math·EM'] },
    subjects: [
      pick('phys', 'ee_phys', 'b', 0),
      ['ee_prog', 'c', 0, 1, ['프로그래밍', 'Programming'], ['C·파이썬 기초, 자료구조', 'C and Python basics, data structures'], [9, 6],
        ['분석·설계 직무에서 도구로 쓰여요', 'Used as a tool in analysis and design roles'],
        [[['수율 분석', 'Yield analysis'], ['측정 데이터를 정리하고 불량이 몰린 곳을 찾아요', 'You organize test data and find where failures cluster']],
          [['설계 자동화', 'Design automation'], ['반복되는 설계·검증 작업을 스크립트로 줄여요', 'Scripts cut down repetitive design and verification work']]],
        [['Python으로 공정 데이터에서 이상 로트를 찾는다면 어떻게 하겠어요?', 'How would you find an abnormal lot in process data using Python?']], 'TH-7448ae6d', ['jx', 'wmap']],
      ['ee_circ', 'a', 1, 2, ['회로이론', 'Circuit Theory'], ['키르히호프 법칙, RC 과도응답, 임피던스', 'Kirchhoff’s laws, RC transient response, impedance'], [5, 6],
        ['배선 지연과 측정 장비를 이해하는 바탕이에요', 'The base for wire delay and test equipment'],
        [[['배선', 'Interconnect'], ['배선의 저항과 용량이 신호를 늦추는 RC 지연을 만들어요', 'Wire resistance and capacitance create RC delay']],
          [['웨이퍼 테스트', 'Wafer test'], ['프로브 접촉 저항이 측정값에 주는 오차를 따져요', 'You account for the error that probe contact resistance adds to measurements']]],
        ['INT-11070b3e'], 'TH-9f899ba0', ['lab', 'probe']],
      ['ee_math', 'd', 1, 1, ['공학수학', 'Engineering Math'], ['라플라스·푸리에 변환, 행렬, 미분방정식', 'Laplace and Fourier transforms, matrices, differential equations'], [9, 1, 4],
        ['직접 묻기보다 회로·소자 계산의 도구예요', 'More a calculation tool for circuits and devices than a direct topic'],
        [[['확산 계산', 'Diffusion'], ['도핑 원자가 퍼지는 분포를 확산 방정식으로 구해요', 'The diffusion equation gives dopant profiles']],
          [['회로 해석', 'Circuit analysis'], ['라플라스·푸리에 변환으로 회로의 응답을 계산해요', 'Laplace and Fourier transforms give a circuit’s response']],
          [['소자 시뮬레이션', 'Device simulation'], ['연립 방정식을 수치로 풀어 소자 동작을 예측해요', 'Coupled equations are solved numerically to predict device behavior']]],
        ['INT-6bcd5124'], 'TH-c9ab4d6b', null],
      ['ee_logic', 'c', 1, 2, ['논리회로', 'Logic Circuits'], ['조합·순차 회로, 상태 머신, 플립플롭', 'Combinational and sequential logic, state machines, flip-flops'], [9, 6],
        ['디지털 설계와 테스트 직무의 기초예요', 'The basics of digital design and test roles'],
        [[['칩 설계', 'Chip design'], ['RTL로 쓰는 모든 디지털 회로의 기본 구성이에요', 'These are the building blocks of every digital circuit written in RTL']],
          [['스캔 테스트', 'Scan test'], ['플립플롭을 한 줄로 이어 불량 위치를 찾아요', 'Flip-flops are chained into a line to locate faults']],
          [['SRAM 셀', 'SRAM cell'], ['인버터 두 개를 맞물린 래치로 값을 저장해요', 'Two cross-coupled inverters form a latch that holds the value']]],
        [['플립플롭의 setup time과 hold time을 설명하고, 위반하면 어떻게 되는지 말해 보세요.', 'Explain setup and hold time of a flip-flop and what happens when they are violated.']], 'TH-71944c8d', ['jx', 'wave']],
      ['ee_amp', 'a', 2, 3, ['전자회로', 'Electronic Circuits'], ['다이오드, BJT·MOSFET 증폭기, 바이어스, 주파수 응답', 'Diodes, BJT and MOSFET amplifiers, biasing, frequency response'], [9],
        ['아날로그·회로 설계 면접의 중심이에요', 'The center of analog and circuit design interviews'],
        [[['증폭기', 'Amplifiers'], ['공통 소스 증폭기의 이득을 트랜지스터 크기와 전류로 정해요', 'Transistor size and current set the gain of a common-source amplifier']],
          [['바이어스', 'Biasing'], ['전류원과 전류 거울로 트랜지스터를 알맞은 동작점에 둬요', 'Current sources and mirrors hold transistors at the right operating point']],
          [['주파수 응답', 'Frequency response'], ['기생 용량 때문에 높은 주파수에서 이득이 떨어져요', 'Parasitic capacitance makes gain fall at high frequency']]],
        [['공통 소스 증폭기의 이득을 높이려면 어떤 설계 변수를 조절하겠어요?', 'Which design variables would you adjust to raise the gain of a common-source amplifier?']], 'TH-0525b7c9', null],
      ['ee_semiphys', 'b', 2, 3, ['반도체물리', 'Semiconductor Physics'], ['에너지 밴드, 캐리어 농도, 드리프트·확산, PN 접합', 'Energy bands, carrier concentration, drift and diffusion, PN junction'], [0, 4],
        ['소자·공정 면접 질문의 출발점이에요', 'The starting point of device and process interview questions'],
        [[['도핑', 'Doping'], ['불순물로 전자와 정공의 수를 정해요', 'Impurities set the number of electrons and holes']],
          [['PN 접합', 'PN junction'], ['이온 주입으로 반대 종류 영역을 맞붙여 만들어요', 'Ion implantation forms regions of opposite type that meet at a junction']],
          [['웨이퍼', 'Wafer'], ['실리콘의 밴드갭이 소자가 동작하는 온도 범위를 정해요', 'The bandgap of silicon sets the temperature range where devices work']]],
        ['INT-5768f33b'], 'TH-cde4e3c7', ['lab', 'ion']],
      ['ee_em', 'd', 2, 2, ['전자기학', 'Electromagnetics'], ['맥스웰 방정식, 전송선, 전자기파', 'Maxwell’s equations, transmission lines, electromagnetic waves'], [3, 5, 7],
        ['플라즈마, 배선 신호, 패키지 설계에서 만나요', 'Shows up in plasma, signal wiring and package design'],
        [[['플라즈마', 'Plasma'], ['RF 전력을 챔버에 넣을 때 임피던스를 맞춰 반사를 줄여요', 'When RF power enters the chamber, impedance matching reduces reflection']],
          [['고속 배선', 'High-speed wiring'], ['선이 길고 신호가 빠르면 끝에서 신호가 반사돼요', 'Long lines with fast signals reflect at their ends']],
          [['패키지', 'Package'], ['신호선과 전원선 사이의 전자기 간섭을 줄여요', 'You reduce electromagnetic interference between signal and power lines']]],
        [['RF 플라즈마 장비에서 반사 전력이 커지면 무엇을 의심하겠어요?', 'In an RF plasma tool, what would you suspect when reflected power rises?']], 'TH-f680dfa8', ['lab', 'etch']],
      ['ee_arch', 'c', 2, 2, ['컴퓨터구조', 'Computer Architecture'], ['CPU 구조, 파이프라인, 메모리 계층', 'CPU structure, pipelines, memory hierarchy'], [9],
        ['칩의 종류와 메모리 계층을 이해할 때 써요', 'Used to understand chip types and the memory hierarchy'],
        [[['시스템 반도체', 'System chips'], ['CPU와 GPU가 명령을 어떻게 처리하는지 알아요', 'You learn how CPUs and GPUs process instructions']],
          [['메모리 계층', 'Memory hierarchy'], ['캐시는 SRAM, 메인 메모리는 DRAM, 저장은 NAND를 쓰는 이유가 여기서 나와요', 'This is why caches use SRAM, main memory DRAM and storage NAND']],
          [['설계 목표', 'Design goals'], ['속도, 전력, 면적을 함께 따져요', 'Speed, power and area are weighed together']]],
        [['캐시에는 SRAM을, 메인 메모리에는 DRAM을 쓰는 이유를 설명해 보세요.', 'Explain why caches use SRAM and main memory uses DRAM.']], 'TH-5a3b5410', null],
      ['ee_sig', 'a', 3, 1, ['신호및시스템', 'Signals & Systems'], ['푸리에 변환, 샘플링, 필터', 'Fourier transform, sampling, filters'], [9],
        ['RF·아날로그 설계 직무라면 중요도가 올라가요', 'Matters more for RF and analog design roles'],
        [[['ADC·DAC', 'ADC·DAC'], ['샘플링 이론으로 신호를 잃지 않는 읽기 속도를 정해요', 'Sampling theory sets how fast you must read to keep the signal']],
          [['필터', 'Filters'], ['원하지 않는 잡음을 걸러 내는 회로를 설계해요', 'You design circuits that filter out unwanted noise']]],
        [['샘플링 주파수를 신호 최고 주파수의 두 배보다 낮추면 어떤 일이 생기나요?', 'What happens if the sampling frequency is below twice the highest signal frequency?']], 'TH-728d20cb', null],
      ['ee_dev', 'b', 3, 3, ['반도체소자', 'Semiconductor Devices'], ['PN 다이오드, MOS 커패시터, MOSFET, 누설 전류', 'PN diodes, MOS capacitors, MOSFETs, leakage current'], [1, 4],
        ['소자 직무의 핵심이고, 공정 직무도 자주 물어봐요', 'Core for device roles and often asked in process roles too'],
        [[['게이트 산화막', 'Gate oxide'], ['열산화로 만든 얇은 산화막이 소자의 문턱 전압에 영향을 줘요', 'The thin thermal oxide affects the transistor threshold voltage']],
          [['문턱 전압 조정', 'Threshold tuning'], ['이온 주입의 양으로 원하는 문턱 전압에 맞춰요', 'The implant dose tunes the threshold voltage']],
          [['미세화', 'Scaling'], ['채널이 짧아질수록 누설이 늘어서 공정으로 대책을 세워요', 'Shorter channels leak more, so process changes are needed']]],
        ['INT-2c535e03'], 'TH-d16eb481', null],
      ['ee_hdl', 'c', 3, 2, ['디지털시스템설계', 'Digital System Design'], ['Verilog/HDL, 상태 머신 설계, 시뮬레이션', 'Verilog/HDL, state machine design, simulation'], [9],
        ['설계·검증 직무에서 직접 쓰는 과목이에요', 'Used directly in design and verification roles'],
        [[['RTL', 'RTL'], ['회로를 코드로 써서 동작을 정의해요', 'You define behavior by writing the circuit as code']],
          [['검증', 'Verification'], ['테스트벤치로 설계가 의도대로 동작하는지 확인해요', 'Testbenches check that the design behaves as intended']],
          [['합성', 'Synthesis'], ['코드가 게이트로 바뀌어 실제 회로가 돼요', 'The code is turned into gates, which become the real circuit']]],
        [['조합회로를 Verilog로 쓸 때 의도하지 않은 래치가 생기는 이유를 설명해 보세요.', 'Explain why an unintended latch can appear when you write combinational logic in Verilog.']], 'TH-2ba865bf', null],
      ['ee_prob', 'd', 3, 2, ['확률및통계', 'Probability & Statistics'], ['확률변수, 정규분포, 가설검정', 'Random variables, normal distribution, hypothesis testing'], [6],
        ['수율과 품질 관리에서 쓰여요', 'Used in yield and quality control'],
        [[['수율', 'Yield'], ['칩 불량을 확률로 보고 수율을 예측해요', 'Defects are treated as probabilities to predict yield']],
          [['SPC', 'SPC'], ['평균과 산포로 공정이 벗어났는지 잡아요', 'Mean and spread tell you when a process drifts']],
          [['조건 비교', 'Comparing conditions'], ['가설검정으로 조건을 바꾼 효과가 우연인지 판단해요', 'Hypothesis tests judge whether a change had a real effect']]],
        [['공정 조건을 바꾼 뒤 측정값이 달라졌을 때 우연인지 효과인지 어떻게 판단하겠어요?', 'After changing a process condition, how would you tell chance from a real effect?']], 'TH-7448ae6d', ['jx', 'spc']],
      ['ee_proc', 'b', 4, 3, ['반도체공정', 'Semiconductor Processing'], ['8대 공정, 소자 제작 흐름', 'The main process steps and how a device is built'], [0, 1, 2, 3, 4, 5, 6, 7],
        ['면접의 중심이 되는 과목이에요', 'The center of most interviews'],
        [[['전체 흐름', 'Full flow'], ['소자와 회로가 어떤 공정을 거쳐 만들어지는지 하나로 이어져요', 'It connects devices and circuits to the steps that build them']]],
        ['INT-9c45336d'], 'TH-920f76bf', null],
      ['ee_vlsi', 'c', 4, 2, ['VLSI설계', 'VLSI Design'], ['레이아웃, 타이밍, 전력, 설계 규칙', 'Layout, timing, power, design rules'], [9, 2, 5],
        ['설계 직무에서 핵심이에요', 'Core for design roles'],
        [[['타이밍', 'Timing'], ['신호가 정해진 시간 안에 도착하는지가 칩의 속도를 정해요', 'Whether signals arrive in time sets the chip’s speed']],
          [['배치·배선', 'Place and route'], ['배선 지연과 혼잡을 보고 블록을 놓고 선을 이어요', 'Blocks are placed and wired with wire delay and congestion in mind']],
          [['설계 규칙', 'Design rules'], ['공정이 만들 수 있는 최소 폭과 간격을 지켜서 그려요', 'Layouts keep to the minimum width and spacing the process can make']]],
        [['타이밍 위반이 났을 때 고칠 수 있는 방법을 말해 보세요.', 'Name ways to fix a timing violation.']], 'TH-12a1f01a', ['jx', 'eco']],
      ['ee_aic', 'a', 5, 2, ['아날로그집적회로', 'Analog IC Design'], ['연산증폭기, 전류 거울, PLL, ADC', 'Op-amps, current mirrors, PLL, ADC'], [9],
        ['아날로그 설계 직무에서 핵심이에요', 'Core for analog design roles'],
        [[['전원 회로', 'Power'], ['LDO가 칩 안에서 전원을 안정하게 만들어요', 'An LDO keeps the on-chip supply stable']],
          [['클록', 'Clock'], ['PLL이 기준 클록을 곱해 빠른 클록을 만들어요', 'A PLL multiplies a reference clock into a fast one']],
          [['매칭', 'Matching'], ['소자 크기와 배치를 맞춰 오차를 줄여요', 'Matching size and placement reduces error']]],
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
        ['결정과 결함은 소재 면접의 출발점이에요', 'Crystals and defects are where materials interviews start'],
        [[['웨이퍼', 'Wafer'], ['실리콘은 다이아몬드 구조의 단결정이라 방향마다 성질이 달라요', 'Silicon is a single crystal with a diamond structure, so properties depend on direction']],
          [['결함', 'Defects'], ['전위나 빈자리가 누설 전류를 늘리고 수율을 떨어뜨려요', 'Dislocations and vacancies raise leakage and lower yield']],
          [['이온 주입 뒤', 'After implant'], ['주입으로 깨진 결정을 열처리로 되돌려요', 'Heat treatment repairs the crystal damaged by implantation']]],
        ['INT-7ad7cdcf'], 'TH-74292fee', null],
      ['ms_math', 'b', 1, 1, ['공학수학', 'Engineering Math'], ['미분방정식, 행렬, 통계 기초', 'Differential equations, matrices, basic statistics'], [1, 4, 6],
        ['직접 묻기보다 확산 계산의 도구로 쓰여요', 'More a tool for diffusion calculations than a direct topic'],
        [[['확산 계산', 'Diffusion'], ['도핑 원자가 퍼지는 분포를 확산 방정식으로 구해요', 'The diffusion equation gives dopant profiles']],
          [['산화 모델', 'Oxide model'], ['산화막 성장식을 풀어 공정 시간을 정해요', 'Solving the growth equation sets the process time']],
          [['수율·품질', 'Yield·quality'], ['평균과 산포로 공정 상태를 판단해요', 'Mean and spread show the state of a process']]],
        ['INT-6bcd5124'], 'TH-7448ae6d', null],
      ['ms_phase', 'a', 2, 2, ['상평형·상태도', 'Phase Equilibria'], ['상태도, 고용체, 공정(共晶) 반응', 'Phase diagrams, solid solutions, eutectic reactions'], [0, 5, 7],
        ['단결정 성장, 합금, 솔더를 이해해요', 'Helps you understand crystal growth, alloys and solder'],
        [[['단결정 성장', 'Crystal growth'], ['굳을 때 불순물이 어느 쪽으로 몰리는지 상태도로 읽어요', 'The phase diagram shows which side impurities favor as the melt solidifies']],
          [['금속 접합', 'Metal contact'], ['금속과 실리콘이 만드는 화합물이 접촉 저항을 정해요', 'The compound a metal forms with silicon sets contact resistance']],
          [['솔더', 'Solder'], ['합금 조성에 따라 녹는점이 달라져요', 'The alloy composition sets the melting point']]],
        ['INT-283439a0'], 'TH-3f354574', null],
      ['ms_thermo', 'b', 2, 2, ['재료열역학', 'Materials Thermodynamics'], ['자유에너지, 상 안정성, 화학 퍼텐셜', 'Free energy, phase stability, chemical potential'], [1, 4, 5],
        ['반응이 일어날 조건과 계면 반응을 판단해요', 'Used to judge when reactions happen and how interfaces react'],
        [[['실리사이드', 'Silicide'], ['금속과 실리콘이 반응해 화합물을 만들 수 있는지 판단해요', 'You judge whether a metal and silicon can react to form a compound']],
          [['산화', 'Oxidation'], ['실리콘이 산화막으로 바뀌기 쉬운 조건을 따져요', 'You work out the conditions where silicon readily oxidizes']],
          [['배선 계면', 'Interconnect interface'], ['구리와 주변 재료가 서로 반응하지 않게 막을 골라요', 'You choose layers that keep copper from reacting with its surroundings']]],
        ['INT-b0f543e0'], 'TH-e60ec1a1', null],
      ['ms_elec', 'c', 2, 3, ['전자재료', 'Electronic Materials'], ['밴드 구조, 전도, 유전, 자성', 'Band structure, conduction, dielectrics, magnetism'], [0, 4, 5],
        ['소자 재료를 고르는 근거예요', 'The basis for choosing device materials'],
        [[['반도체', 'Semiconductors'], ['도핑으로 전도도를 조절해요', 'Doping tunes conductivity']],
          [['절연체', 'Insulators'], ['유전율이 커패시터와 게이트 성능을 정해요', 'Permittivity sets capacitor and gate performance']],
          [['금속', 'Metals'], ['저항과 전자 이동을 따져 배선 재료를 골라요', 'Resistance and electromigration guide the choice of wiring metal']]],
        ['INT-173f47a7'], 'TH-cde4e3c7', null],
      ['ms_kin', 'b', 3, 2, ['재료속도론', 'Kinetics of Materials'], ['확산, 활성화 에너지, 핵생성', 'Diffusion, activation energy, nucleation'], [1, 4, 5],
        ['도핑, 산화, 배선 속의 확산을 설명해요', 'Explains diffusion in doping, oxidation and wiring'],
        [[['도핑', 'Doping'], ['열처리 때 불순물이 퍼지는 거리를 계산해요', 'You calculate how far impurities spread during heat treatment']],
          [['산화', 'Oxidation'], ['두꺼워질수록 확산이 속도를 정해요(Deal-Grove)', 'As the oxide thickens, diffusion sets the rate (Deal-Grove)']],
          [['구리 확산', 'Copper diffusion'], ['배리어 메탈이 구리가 절연막으로 퍼지는 것을 막아요', 'A barrier metal stops copper from diffusing into the insulator']]],
        ['INT-a5a2d520'], 'TH-262a617f', ['lab', 'furn']],
      ['ms_mech', 'c', 3, 1, ['재료의 기계적 성질', 'Mechanical Properties'], ['응력·변형, 파괴, 피로, 크리프', 'Stress and strain, fracture, fatigue, creep'], [4, 7],
        ['패키지·박막 신뢰성 직무라면 중요도가 올라가요', 'Matters more for package and film reliability roles'],
        [[['박막 응력', 'Film stress'], ['막이 휘거나 갈라지지 않게 두께와 온도를 맞춰요', 'Thickness and temperature are tuned so films neither bend nor crack']],
          [['패키지 휨', 'Package warpage'], ['온도가 변할 때 재료마다 줄어드는 정도가 달라 휘어요', 'Materials shrink by different amounts as temperature changes, so packages warp']],
          [['신뢰성', 'Reliability'], ['열 사이클이 반복되면 범프와 솔더가 피로로 깨질 수 있어요', 'Repeated thermal cycles can fatigue bumps and solder until they crack']]],
        ['INT-c4b5e05c'], 'TH-dfd15a32', null],
      ['ms_surf', 'd', 3, 2, ['표면·계면', 'Surfaces & Interfaces'], ['표면 에너지, 젖음, 흡착, 접착', 'Surface energy, wetting, adsorption, adhesion'], [0, 4, 7],
        ['세정, 증착 초기, 접합을 설명해요', 'Explains cleaning, early film growth and bonding'],
        [[['세정', 'Cleaning'], ['오염이 표면에 붙는 이유와 떼어 내는 방법을 알아요', 'You learn why contaminants stick and how to remove them']],
          [['박막 성장 초기', 'Early film growth'], ['표면에서 핵이 생기는 방식이 막의 균일성을 정해요', 'How nuclei form on the surface decides film uniformity']],
          [['접합', 'Bonding'], ['표면이 깨끗하고 평평해야 맞붙어요(하이브리드 본딩)', 'Surfaces must be clean and flat to bond (hybrid bonding)']]],
        [['증착한 막이 아래 층에서 잘 떨어진다면 계면에서 무엇을 확인하겠어요?', 'If a deposited film peels from the layer below, what would you check at the interface?']], 'TH-331f30c3', null],
      ['ms_anal', 'a', 4, 2, ['재료분석', 'Materials Analysis'], ['XRD, SEM·TEM, 표면 분석', 'XRD, SEM and TEM, surface analysis'], [3, 4, 6],
        ['불량 분석과 계측 직무에서 핵심이에요', 'Core for failure analysis and metrology roles'],
        [[['계측', 'Metrology'], ['CD-SEM으로 패턴 크기를 재요', 'A CD-SEM measures pattern dimensions']],
          [['단면 분석', 'Cross-section'], ['TEM으로 박막 두께와 계면 상태를 봐요', 'TEM shows film thickness and interface condition']],
          [['불량 분석', 'Failure analysis'], ['불량 위치를 찾고 단면으로 원인을 확인해요', 'You locate the failure and confirm the cause in cross-section']]],
        ['INT-8d08e6a5'], 'TH-5a3e7f53', ['lab', 'met']],
      ['ms_trans', 'b', 4, 2, ['상변태', 'Phase Transformations'], ['응고, 석출, 재결정, 결정립 성장', 'Solidification, precipitation, recrystallization, grain growth'], [1, 5, 7],
        ['열처리로 재료 상태가 바뀌는 이유를 설명해요', 'Explains why heat treatment changes a material'],
        [[['어닐링', 'Annealing'], ['열처리로 결정립이 자라고 결함이 줄어요', 'Heat treatment grows grains and reduces defects']],
          [['구리 배선', 'Copper wiring'], ['도금한 구리가 열처리에서 재결정되며 저항이 내려가요', 'Plated copper recrystallizes during anneal and its resistance drops']],
          [['솔더', 'Solder'], ['굳을 때 생기는 조직이 접합 강도를 정해요', 'The microstructure formed on solidifying sets joint strength']]],
        ['INT-03fabda1'], 'TH-c43c6705', null],
      ['ms_film', 'd', 4, 3, ['박막공학', 'Thin Film Engineering'], ['핵생성·성장, PVD·CVD·ALD, 막 응력', 'Nucleation and growth, PVD, CVD and ALD, film stress'], [4, 5],
        ['증착 직무 면접의 중심이에요', 'The center of deposition interviews'],
        [[['증착 방법', 'Deposition methods'], ['PVD, CVD, ALD의 장단점을 비교해 고르는 일이에요', 'You compare PVD, CVD and ALD and pick the right one']],
          [['단차 피복', 'Step coverage'], ['깊은 홈 안까지 막을 고르게 입혀요', 'The film must coat deep trenches evenly']],
          [['막 특성', 'Film properties'], ['두께, 밀도, 응력을 증착 조건으로 조절해요', 'Thickness, density and stress are tuned through deposition conditions']]],
        ['INT-967a60d3'], 'TH-1b001cd2', ['lab', 'pvd']],
      pick('semi', 'ms_semi', 'd', 5),
      ['ms_semimat', 'e', 3, 2, ['반도체재료', 'Semiconductor Materials'], ['실리콘, 화합물 반도체(SiC·GaN), 유전체', 'Silicon, compound semiconductors (SiC, GaN), dielectrics'], [0, 4],
        ['재료·소재 직무에서 특히 중요해요', 'Especially important for materials roles'],
        [[['실리콘 웨이퍼', 'Silicon wafer'], ['순도와 결정 품질이 소자 수율을 정해요', 'Purity and crystal quality set device yield']],
          [['화합물 반도체', 'Compound semiconductors'], ['전력과 고주파 소자에는 SiC, GaN을 써요', 'SiC and GaN are used in power and high-frequency devices']],
          [['게이트 절연막', 'Gate dielectric'], ['High-k 재료로 누설을 줄이면서 성능을 지켜요', 'High-k materials cut leakage while keeping performance']]],
        ['INT-32fc4415'], 'TH-7de81ff2', null],
      ['ms_ceram', 'e', 4, 2, ['세라믹재료', 'Ceramic Materials'], ['산화물·질화물, 유전체, 소결', 'Oxides and nitrides, dielectrics, sintering'], [1, 4, 5],
        ['절연막과 장비 부품 소재를 이해해요', 'Helps you understand insulating films and tool parts'],
        [[['절연막', 'Insulating films'], ['SiO2, SiN 같은 세라믹 막이 소자 사이를 막아요', 'Ceramic films such as SiO2 and SiN isolate devices']],
          [['Low-k', 'Low-k'], ['유전율을 낮추면 배선 지연은 줄지만 막이 기계적으로 약해져요', 'Lower permittivity cuts wire delay but weakens the film mechanically']],
          [['장비 부품', 'Tool parts'], ['챔버 안 부품은 플라즈마에 잘 견디는 세라믹을 써요', 'Parts inside chambers use ceramics that resist plasma']]],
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
        ['장비가 움직이는 원리를 설명할 때 바탕이 돼요', 'The base for explaining how tools move particles and stages'],
        [[['이온 주입', 'Ion implant'], ['전기장과 자기장 속에서 이온이 휘는 궤적으로 원하는 이온만 골라요', 'Ions curve in electric and magnetic fields, which selects the ones you want']],
          [['노광 스테이지', 'Scanner stage'], ['웨이퍼를 정밀하게 움직이면서 진동을 줄여요', 'The stage moves the wafer precisely while damping vibration']],
          [['플라즈마 식각', 'Plasma etch'], ['표면 근처의 전기장이 이온을 가속해요', 'The electric field near the surface accelerates ions']]],
        [['이온 주입기에서 원하는 이온만 골라내는 원리를 설명해 보세요.', 'Explain how an ion implanter selects only the ions you want.']], 'TH-8f966f95', ['lab', 'ion']],
      ['ph_therm', 'a', 2, 2, ['열물리학', 'Thermal Physics'], ['열역학 법칙, 엔트로피, 상전이', 'Laws of thermodynamics, entropy, phase transitions'], [0, 1, 7],
        ['열처리와 방열을 설명할 때 써요', 'Used to explain heat treatment and cooling'],
        [[['열처리', 'Heat treatment'], ['웨이퍼를 빠르게 데울 때 복사와 전도로 열이 오가요', 'Heat moves by radiation and conduction when a wafer is heated quickly']],
          [['결정 성장', 'Crystal growth'], ['굳을 때 나오는 열이 성장 속도와 결정 모양에 영향을 줘요', 'Heat released on solidifying affects growth rate and crystal shape']],
          [['방열', 'Cooling'], ['칩에서 나는 열을 밖으로 빼는 길을 설계해요', 'You design the path that carries heat out of the chip']]],
        ['INT-455f7635'], 'TH-f17f4387', null],
      ['ph_stat', 'a', 4, 2, ['통계물리학', 'Statistical Physics'], ['볼츠만 분포, 페르미-디랙 분포', 'Boltzmann distribution, Fermi-Dirac distribution'], [0, 4],
        ['캐리어와 누설 전류의 온도 의존성을 설명해요', 'Explains how carriers and leakage depend on temperature'],
        [[['캐리어 분포', 'Carrier distribution'], ['전자가 에너지 준위를 채우는 확률이 페르미 준위를 정해요', 'The probability of electrons filling levels defines the Fermi level']],
          [['누설 전류', 'Leakage'], ['온도가 오르면 열로 넘는 전자가 지수적으로 늘어요', 'As temperature rises, thermally excited electrons grow exponentially']],
          [['열 활성 과정', 'Thermally activated steps'], ['확산과 반응 속도가 온도에 따라 달라지는 이유예요', 'This is why diffusion and reaction rates change with temperature']]],
        [['온도가 올라가면 누설 전류가 지수적으로 커지는 이유를 설명해 보세요.', 'Explain why leakage current grows exponentially with temperature.']], 'TH-cff1d71d', null],
      pick('ee_em', 'ph_em', 'b', 2),
      ['ph_opt', 'b', 3, 3, ['광학', 'Optics'], ['간섭·회절, 렌즈, 파장과 해상도', 'Interference and diffraction, lenses, wavelength and resolution'], [2, 4],
        ['노광 면접 질문의 바탕이에요', 'The base of lithography interview questions'],
        [[['노광', 'Lithography'], ['해상도는 파장과 렌즈의 크기(개구수)로 정해져요', 'Resolution is set by wavelength and lens aperture (numerical aperture)']],
          [['막 두께 측정', 'Film thickness'], ['빛의 간섭으로 박막 두께를 재요', 'Light interference is used to measure film thickness']],
          [['광학 검사', 'Optical inspection'], ['빛이 산란되는 모습으로 웨이퍼 위 결함을 찾아요', 'Scattered light reveals defects on the wafer']]],
        ['INT-25bab19e'], 'TH-d601e628', ['lab', 'photo']],
      ['ph_plasma', 'b', 5, 3, ['플라즈마물리', 'Plasma Physics'], ['방전, 시스(sheath), 이온 에너지, 라디칼', 'Discharges, sheath, ion energy, radicals'], [3, 4],
        ['식각·증착 장비 원리의 핵심이에요', 'Core to how etch and deposition tools work'],
        [[['식각', 'Etch'], ['시스 전압이 이온의 에너지와 방향을 정해요', 'The sheath voltage sets ion energy and direction']],
          [['PECVD', 'PECVD'], ['플라즈마가 가스를 쪼개 낮은 온도에서도 막을 만들어요', 'Plasma breaks gases apart so films grow at lower temperature']],
          [['챔버 세정', 'Chamber clean'], ['플라즈마로 챔버 벽의 증착물을 떼어 내요', 'Plasma removes deposits from chamber walls']]],
        ['INT-002'], 'TH-38867', ['lab', 'etch']],
      ['ph_qm', 'c', 3, 3, ['양자역학', 'Quantum Mechanics'], ['슈뢰딩거 방정식, 터널링, 에너지 준위', 'Schrödinger equation, tunneling, energy levels'], [1, 4],
        ['누설 전류와 메모리 동작을 설명하는 핵심이에요', 'Central to explaining leakage and memory operation'],
        [[['터널링', 'Tunneling'], ['아주 얇은 산화막을 전자가 뚫고 지나 누설이 생겨요', 'Electrons tunnel through very thin oxides and cause leakage']],
          [['플래시 메모리', 'Flash memory'], ['전자를 터널링으로 넣고 빼서 정보를 저장해요', 'Data is stored by moving electrons in and out by tunneling']],
          [['밴드 구조', 'Band structure'], ['결정의 주기적인 퍼텐셜이 에너지 밴드와 갭을 만들어요', 'The crystal’s periodic potential creates bands and gaps']]],
        [['게이트 산화막이 얇아지면 누설이 늘어나는 이유를 양자역학으로 설명해 보세요.', 'Explain with quantum mechanics why leakage grows as the gate oxide gets thinner.']], 'TH-10579be8', null],
      ['ph_solid', 'c', 4, 3, ['고체물리', 'Solid State Physics'], ['결정 구조, 밴드 이론, 포논', 'Crystal structure, band theory, phonons'], [0, 4, 7],
        ['반도체 재료의 성질을 설명하는 중심이에요', 'The center of explaining semiconductor material properties'],
        [[['밴드 구조', 'Bands'], ['직접 갭과 간접 갭이 소자 용도를 가르는 이유예요', 'Direct and indirect gaps decide what devices a material suits']],
          [['열전도', 'Heat conduction'], ['포논이 열을 나르는 방식이 방열 설계에 영향을 줘요', 'How phonons carry heat shapes cooling design']],
          [['결정 방향', 'Crystal orientation'], ['웨이퍼의 면방위에 따라 식각과 소자 특성이 달라요', 'Wafer orientation changes etching and device behavior']]],
        ['INT-303be568'], 'TH-9f216132', null],
      pick('ee_semiphys', 'ph_semiphys', 'c', 5),
      ['ph_math', 'd', 1, 1, ['수리물리', 'Mathematical Physics'], ['벡터 해석, 푸리에, 편미분방정식, 복소해석', 'Vector calculus, Fourier analysis, PDEs, complex analysis'], [1, 3, 4],
        ['직접 묻기보다 계산의 도구로 쓰여요', 'More a calculation tool than a direct interview topic'],
        [[['확산', 'Diffusion'], ['도핑 원자가 퍼지는 분포를 편미분방정식으로 풀어요', 'Dopant spreading is solved as a partial differential equation']],
          [['장 해석', 'Field analysis'], ['플라즈마와 전자기장의 분포를 계산해요', 'You compute plasma and electromagnetic field distributions']],
          [['오차 처리', 'Error handling'], ['측정 오차를 통계로 다뤄요', 'Measurement errors are handled statistically']]],
        ['INT-6bcd5124'], 'TH-c9ab4d6b', null],
      ['ph_exp', 'd', 2, 2, ['물리실험·계측', 'Experimental Physics'], ['측정 오차, 센서, 진공, 데이터 분석', 'Measurement error, sensors, vacuum, data analysis'], [3, 4, 6],
        ['장비·계측·분석 직무에서 손에 익은 경험으로 쓰여요', 'Hands-on experience that carries into tool, metrology and analysis roles'],
        [[['계측', 'Metrology'], ['오차와 반복성을 따져 측정을 믿을 수 있는지 판단해요', 'You judge whether a measurement can be trusted from its error and repeatability']],
          [['진공', 'Vacuum'], ['진공 펌프와 게이지를 다뤄 본 경험이 장비 직무에 이어져요', 'Experience with pumps and gauges carries into equipment roles']],
          [['데이터 분석', 'Data analysis'], ['측정값을 정리해 원인을 좁혀요', 'You organize measurements to narrow down causes']]],
        [['같은 시료의 측정값이 매번 조금씩 다르다면 어떻게 원인을 찾겠어요?', 'If the same sample gives slightly different readings each time, how would you find the cause?']], 'TH-1886d83d', ['lab', 'met']],
      ['ph_comp', 'd', 3, 2, ['전산물리', 'Computational Physics'], ['수치해석, 몬테카를로, 분자동력학', 'Numerical methods, Monte Carlo, molecular dynamics'], [1, 3, 4],
        ['TCAD와 시뮬레이션 직무에서 핵심이에요', 'Core for TCAD and simulation roles'],
        [[['TCAD', 'TCAD'], ['공정·소자 시뮬레이터가 방정식을 수치로 풀어 줘요', 'Process and device simulators solve the equations numerically']],
          [['몬테카를로', 'Monte Carlo'], ['이온 주입 분포나 플라즈마 속 입자의 움직임을 확률로 따라가요', 'Ion implant profiles and plasma particles are followed statistically']],
          [['공정 예측', 'Process prediction'], ['실험 전에 조건을 바꿔 보며 결과를 예측해요', 'You try conditions on a computer before running experiments']]],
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
        ['설비 직무라면 중요도가 올라가요', 'Matters more for facility and equipment roles'],
        [[['부품 도면', 'Part drawings'], ['챔버 부품의 모양과 공차를 도면으로 정해요', 'Drawings define the shape and tolerance of chamber parts']],
          [['개선', 'Improvements'], ['소모품과 지그를 직접 설계해 작업을 쉽게 만들어요', 'You design consumables and jigs to make work easier']],
          [['설비 배치', 'Layout'], ['장비와 배관을 3D로 놓아 보고 간섭을 확인해요', 'Tools and piping are laid out in 3D to check clashes']]],
        [['장비 부품 도면에서 공차를 정할 때 무엇을 따지겠어요?', 'What do you consider when setting tolerances on an equipment part drawing?']], 'TH-ffa1f53c', null],
      ['me_math', 'e', 1, 1, ['공업수학', 'Engineering Math'], ['미분방정식, 선형대수, 푸리에·라플라스', 'Differential equations, linear algebra, Fourier and Laplace transforms'], [4, 7, 8],
        ['진동·열·제어 계산의 도구예요', 'A calculation tool for vibration, heat and control'],
        [[['진동 해석', 'Vibration'], ['운동 방정식을 풀어 흔들림을 예측해요', 'Solving the equation of motion predicts shaking']],
          [['열 해석', 'Heat'], ['열전도 방정식으로 온도 분포를 구해요', 'The heat equation gives temperature distributions']],
          [['제어', 'Control'], ['라플라스 변환으로 시스템 응답을 계산해요', 'Laplace transforms give a system’s response']]],
        [['열전도 방정식으로 웨이퍼의 온도 분포를 어떻게 구하나요?', 'How would you use the heat equation to get a wafer’s temperature distribution?']], 'TH-f17f4387', null],
      ['me_mom', 'a', 1, 2, ['재료역학', 'Mechanics of Materials'], ['응력과 변형, 보의 휨, 좌굴, 피로', 'Stress and strain, beam bending, buckling, fatigue'], [0, 3, 7],
        ['패키지 휨과 웨이퍼 취급을 이해해요', 'Helps you understand package warpage and wafer handling'],
        [[['패키지 휨', 'Package warpage'], ['칩과 기판이 줄어드는 정도가 달라 열을 받으면 휘어요', 'Chip and substrate shrink by different amounts, so heat makes them warp']],
          [['얇은 웨이퍼', 'Thin wafers'], ['얇게 간 웨이퍼는 작은 힘에도 휘고 깨져요', 'Ground-thin wafers bend and crack under small forces']],
          [['챔버 구조', 'Chamber structure'], ['진공의 압력을 견디도록 두께를 정해요', 'Wall thickness is set to withstand vacuum pressure']]],
        ['INT-a2800815'], 'TH-06f971c7', null],
      ['me_thermo', 'b', 1, 2, ['열역학', 'Thermodynamics'], ['열역학 법칙, 사이클, 냉동', 'Laws of thermodynamics, cycles, refrigeration'], [4, 8],
        ['유틸리티·설비 직무에서 핵심이에요', 'Core for utility and facility roles'],
        [[['칠러', 'Chiller'], ['냉동 사이클로 장비의 냉각수 온도를 맞춰요', 'A refrigeration cycle holds the tool’s cooling water at temperature']],
          [['진공 펌프', 'Vacuum pumps'], ['기체를 압축하고 내보내는 과정에서 열이 나요', 'Compressing and exhausting gas generates heat']],
          [['에너지', 'Energy'], ['팹의 전력과 냉각 비용을 줄이는 방법을 찾아요', 'You look for ways to cut a fab’s power and cooling cost']]],
        [['장비 챔버 온도를 일정하게 유지하는 칠러는 어떤 원리로 동작하나요?', 'On what principle does a chiller that holds a chamber at constant temperature work?']], 'TH-4c675e71', null],
      ['me_dyn', 'a', 2, 2, ['동역학', 'Dynamics'], ['질점·강체 운동, 에너지, 운동량', 'Particle and rigid-body motion, energy, momentum'], [0, 2],
        ['웨이퍼 반송과 스테이지 설계에서 써요', 'Used in wafer transport and stage design'],
        [[['웨이퍼 반송', 'Wafer transfer'], ['로봇 팔이 빨리 움직여도 웨이퍼가 미끄러지지 않게 가속도를 정해요', 'Acceleration is limited so wafers do not slip when the robot arm moves fast']],
          [['스테이지', 'Stage'], ['빠르게 움직이는 스테이지의 힘과 흔들림을 계산해요', 'You compute forces and shaking of a fast-moving stage']]],
        [['웨이퍼 반송 로봇의 가속도를 높이면 어떤 문제가 생길 수 있나요?', 'What problems can arise if you raise the acceleration of a wafer transfer robot?']], 'TH-68082ffe', null],
      pick('fluid', 'me_fluid', 'b', 2),
      pick('transfer', 'me_heat', 'b', 3),
      ['me_des', 'c', 3, 2, ['기계설계', 'Machine Design'], ['기어·베어링·체결, 공차, 강도 설계', 'Gears, bearings, fasteners, tolerances, strength design'], [3, 4, 7],
        ['장비 부품과 반송 기구를 이해해요', 'Helps you understand tool parts and transport mechanisms'],
        [[['장비 부품', 'Tool parts'], ['공차와 체결 방식이 장비 정밀도와 조립 품질을 정해요', 'Tolerances and fastening set precision and assembly quality']],
          [['정비성', 'Serviceability'], ['소모품을 쉽게 바꿀 수 있게 설계해요', 'Parts are designed so consumables are easy to swap']],
          [['본더', 'Bonder'], ['패키징 장비에서 칩을 누르고 정렬하는 기구를 다뤄요', 'Packaging tools use mechanisms that press and align chips']]],
        [['진공 챔버의 덮개를 설계할 때 누설을 막으려면 무엇을 고려하겠어요?', 'What would you consider to prevent leaks when designing a vacuum chamber lid?']], 'TH-490a07dd', ['jx', 'vac']],
      ['me_vib', 'a', 4, 2, ['기계진동', 'Mechanical Vibration'], ['고유진동수, 공진, 감쇠, 방진', 'Natural frequency, resonance, damping, isolation'], [2, 8],
        ['정밀 장비와 설비 점검에서 써요', 'Used in precision tools and equipment monitoring'],
        [[['방진', 'Isolation'], ['바닥 진동이 노광과 계측의 정밀도를 해치지 않게 막아요', 'Floor vibration is blocked so it does not hurt lithography and metrology precision']],
          [['회전 설비', 'Rotating equipment'], ['펌프와 모터의 진동 변화로 이상을 미리 알아요', 'Changes in pump and motor vibration warn of problems early']],
          [['공진', 'Resonance'], ['설비가 흔들리는 주파수를 피해 설계해요', 'Designs avoid the frequencies where equipment shakes']]],
        [['노광 장비에 바닥 진동이 전달되면 어떤 문제가 생기고 어떻게 줄이겠어요?', 'What goes wrong if floor vibration reaches a lithography tool, and how would you reduce it?']], 'TH-3345b97f', ['lab', 'photo']],
      ['me_mfg', 'c', 4, 1, ['기계가공·제조공정', 'Manufacturing Processes'], ['절삭, 용접, 주조, 정밀 가공, 표면처리', 'Machining, welding, casting, precision machining, surface treatment'], [0, 7],
        ['부품 제작과 패키지 금형을 이해해요', 'Helps you understand part making and package molds'],
        [[['부품 제작', 'Part making'], ['챔버와 지그를 정밀하게 가공하고 표면을 처리해요', 'Chambers and jigs are precisely machined and surface-treated']],
          [['웨이퍼 연삭', 'Wafer grinding'], ['얇게 갈 때 생기는 가공 손상을 관리해요', 'You manage the damage caused when grinding thin']],
          [['금형', 'Molds'], ['패키지를 찍어 내는 몰드의 정밀도를 다뤄요', 'You handle the precision of molds that form packages']]],
        [['웨이퍼를 얇게 갈 때 가공 손상을 줄이려면 무엇을 관리하겠어요?', 'What would you control to reduce grinding damage when thinning a wafer?']], 'TH-dfd15a32', null],
      ['me_mecha', 'd', 4, 2, ['메카트로닉스·센서', 'Mechatronics & Sensors'], ['센서, 액추에이터, 임베디드 제어', 'Sensors, actuators, embedded control'], [3, 4, 8],
        ['장비가 상태를 읽고 움직이는 방식을 이해해요', 'Helps you understand how a tool reads its state and acts'],
        [[['센서', 'Sensors'], ['압력, 유량, 온도 센서가 장비 상태를 읽어요', 'Pressure, flow and temperature sensors read the tool’s state']],
          [['액추에이터', 'Actuators'], ['밸브와 모터가 레시피대로 움직여요', 'Valves and motors move as the recipe says']],
          [['인터록', 'Interlocks'], ['센서 신호로 위험하면 장비를 멈춰요', 'Sensor signals stop the tool when something is unsafe']]],
        [['압력 센서 값이 갑자기 튄다면 센서 고장인지 실제 압력 변화인지 어떻게 구분하겠어요?', 'If a pressure reading suddenly spikes, how do you tell a sensor fault from a real pressure change?']], 'TH-9d9a8089', ['jx', 'alarm']],
      ['me_cae', 'c', 5, 2, ['유한요소해석(CAE)', 'FEA (CAE)'], ['열·응력·유동 해석', 'Thermal, stress and flow analysis'], [4, 7],
        ['패키지와 장비 설계에서 직접 쓰는 도구예요', 'A tool used directly in package and equipment design'],
        [[['패키지 응력', 'Package stress'], ['만들기 전에 휨과 응력을 예측해요', 'Warpage and stress are predicted before building']],
          [['열 해석', 'Thermal'], ['열이 몰리는 곳을 찾아 방열 구조를 고쳐요', 'You find hot spots and revise the cooling structure']],
          [['유동', 'Flow'], ['챔버 안 가스가 고르게 흐르는지 확인해요', 'You check that gas flows evenly through the chamber']]],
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
        ['약품과 초순수의 순도를 확인하는 직무에서 핵심이에요', 'Core for roles that verify the purity of chemicals and ultrapure water'],
        [[['초순수·약품', 'UPW and chemicals'], ['금속 불순물을 아주 낮은 농도까지 재서 품질을 확인해요', 'Metal impurities are measured at very low concentration to check quality']],
          [['표면 오염', 'Surface contamination'], ['웨이퍼 표면의 미량 금속을 모아서 분석해요', 'Trace metals on the wafer surface are collected and analyzed']],
          [['가스 순도', 'Gas purity'], ['가스 속 불순물을 분석 장비로 확인해요', 'Analyzers check impurities in process gases']]],
        [['초순수에 금속 이온이 미량 들어 있는지 어떻게 확인하겠어요?', 'How would you check ultrapure water for trace metal ions?']], 'TH-dee783f5', ['lab', 'wet']],
      ['cs_inorg', 'c', 2, 2, ['무기화학', 'Inorganic Chemistry'], ['주기율, 배위 화합물, 산화·환원', 'Periodic trends, coordination compounds, redox'], [0, 3, 4],
        ['공정 가스와 증착 원료의 성질을 설명해요', 'Explains the properties of process gases and deposition sources'],
        [[['증착 원료', 'Precursors'], ['TMA, TiCl4 같은 금속 화합물이 왜 원료로 쓰이는지 알아요', 'You learn why metal compounds like TMA and TiCl4 are used as sources']],
          [['식각 가스', 'Etch gases'], ['불소 화합물이 실리콘 산화막과 반응하는 이유를 알아요', 'You learn why fluorine compounds react with silicon oxide']],
          [['세정액', 'Cleaning chemicals'], ['암모니아와 과산화수소가 산화·환원으로 오염을 떼어 내요', 'Ammonia and hydrogen peroxide lift contamination by redox reactions']]],
        [['식각 가스로 불소 화합물을 쓰는 이유를 설명해 보세요.', 'Explain why fluorine compounds are used as etch gases.']], 'TH-bea378b5', null],
      ['cs_inst', 'a', 3, 2, ['기기분석', 'Instrumental Analysis'], ['XRD, SEM, XPS, FTIR, 질량분석', 'XRD, SEM, XPS, FTIR, mass spectrometry'], [3, 4, 6],
        ['불량 분석과 소재 분석 직무에서 핵심이에요', 'Core for failure analysis and materials analysis roles'],
        [[['막 분석', 'Film analysis'], ['막의 조성과 두께, 결정 상태를 분석 장비로 확인해요', 'Analysis tools check film composition, thickness and crystallinity']],
          [['오염 분석', 'Contamination'], ['어떤 원소가 어디에 묻었는지 찾아요', 'You find which elements sit where']],
          [['불량 분석', 'Failure analysis'], ['불량 위치를 찾아 단면을 보고 원인을 확인해요', 'You locate the failure and confirm the cause in cross-section']]],
        ['INT-8d08e6a5'], 'TH-5a3e7f53', ['lab', 'met']],
      pick('poly', 'cs_poly', 'b', 3),
      ['cs_surf', 'd', 3, 2, ['표면화학', 'Surface Chemistry'], ['흡착, 촉매, 콜로이드, 계면', 'Adsorption, catalysis, colloids, interfaces'], [0, 4, 5],
        ['세정, CMP 슬러리, ALD 표면 반응에서 만나요', 'Shows up in cleaning, CMP slurry and ALD surface reactions'],
        [[['세정', 'Cleaning'], ['오염이 표면에 붙는 힘과 떼어 내는 조건을 알아요', 'You learn how strongly contaminants stick and what removes them']],
          [['CMP 슬러리', 'CMP slurry'], ['연마 입자가 뭉치지 않고 퍼져 있어야 스크래치가 줄어요', 'Abrasive particles must stay dispersed to avoid scratches']],
          [['ALD', 'ALD'], ['표면 자리에 분자가 붙는 반응이 막 성장의 기본이에요', 'Molecules binding to surface sites is the basis of film growth']]],
        [['CMP 슬러리의 입자가 뭉치면 어떤 문제가 생기나요?', 'What problems occur when CMP slurry particles clump together?']], 'TH-dd4a160d', ['lab', 'cmp']],
      ['cs_qchem', 'a', 4, 1, ['양자화학·분광', 'Quantum Chemistry & Spectroscopy'], ['분자 오비탈, 결합 에너지, 분광법', 'Molecular orbitals, bond energies, spectroscopy'], [3, 4],
        ['식각·증착 공정 감시의 바탕이에요', 'The base for monitoring etch and deposition'],
        [[['식각 종점', 'Etch endpoint'], ['플라즈마가 내는 빛의 파장 변화로 식각이 끝나는 때를 알아요', 'Changes in plasma emission wavelengths show when etching is done']],
          [['결합 에너지', 'Bond energy'], ['어떤 가스가 어떤 결합을 끊는지 판단해요', 'You judge which gas breaks which bonds']]],
        [['식각 종점을 발광 분광으로 감지하는 원리를 설명해 보세요.', 'Explain how optical emission spectroscopy detects the etch endpoint.']], 'TH-bf6c60f4', ['lab', 'etch']],
      pick('electro', 'cs_electro', 'd', 4),
      ['cs_solid', 'c', 4, 2, ['고체화학', 'Solid State Chemistry'], ['결정 구조, 결함 화학, 상과 합성', 'Crystal structure, defect chemistry, phases and synthesis'], [0, 4],
        ['웨이퍼와 박막 재료의 결정 상태를 설명해요', 'Explains the crystal state of wafers and thin-film materials'],
        [[['결정과 결함', 'Crystals and defects'], ['결함이 소자 누설과 수율에 미치는 영향을 알아요', 'You learn how defects affect leakage and yield']],
          [['도핑', 'Doping'], ['불순물이 결정 속 어느 자리에 들어가는지 알아요', 'You learn which crystal sites impurities occupy']],
          [['산화물 박막', 'Oxide films'], ['High-k 같은 산화물이 어떤 결정 상태를 갖는지 알아요', 'You learn what crystal phases oxides such as high-k take']]],
        ['INT-7ad7cdcf'], 'TH-74292fee', null],
      ['cs_nano', 'c', 5, 1, ['나노화학·재료', 'Nano & Materials Chemistry'], ['나노입자, 분자 소재 설계', 'Nanoparticles, molecular materials design'], [0, 2, 4],
        ['소재 개발 직무라면 중요도가 올라가요', 'Matters more for materials development roles'],
        [[['연마 입자', 'Abrasives'], ['슬러리 입자의 크기와 분산이 스크래치를 정해요', 'Particle size and dispersion in slurry set scratch levels']],
          [['새 소재', 'New materials'], ['감광액과 증착 원료 같은 소재를 분자 단위로 설계해요', 'Materials such as resists and precursors are designed at molecular level']]],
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
        ['수율 직무와 신뢰성 직무의 중심이에요', 'The center of yield and reliability roles'],
        [[['수율', 'Yield'], ['결함 밀도로 칩이 몇 개나 살아남을지 예측해요', 'Defect density predicts how many chips survive']],
          [['번인', 'Burn-in'], ['높은 온도와 전압으로 초기 불량을 미리 걸러 내요', 'High temperature and voltage screen out early failures']],
          [['열화', 'Degradation'], ['오래 쓰면 문턱 전압이 변하는 현상을 시험으로 확인해요', 'Tests check how threshold voltage drifts with long use']]],
        ['INT-a4114342'], 'TH-c222f819', null],
      ['sc_adv', 'a', 5, 2, ['차세대 소자', 'Advanced Devices'], ['FinFET, GAA, High-k/Metal Gate', 'FinFET, GAA, High-k/Metal Gate'], [1, 3, 4],
        ['미세화 면접의 단골 주제예요', 'A favorite topic in scaling interviews'],
        [[['FinFET', 'FinFET'], ['게이트가 채널을 세 면에서 감싸 누설을 줄여요', 'The gate wraps the channel on three sides to cut leakage']],
          [['GAA', 'GAA'], ['채널을 사방에서 감싸 더 미세화해도 제어력을 지켜요', 'Wrapping the channel on all sides keeps control as devices shrink']],
          [['High-k', 'High-k'], ['얇아진 게이트 절연막의 누설을 줄여요', 'It cuts leakage through the ever-thinner gate dielectric']]],
        ['INT-1d56d387'], 'TH-9956cde7', null],
      ['sc_pkg', 'b', 5, 2, ['패키징공학', 'Packaging Engineering'], ['와이어 본딩, 플립칩, 몰딩, HBM', 'Wire bonding, flip chip, molding, HBM'], [7],
        ['후공정 직무에서 핵심이에요', 'Core for back-end roles'],
        [[['접합', 'Interconnect'], ['와이어 본딩과 플립칩은 칩과 기판을 잇는 방식이 달라요', 'Wire bonding and flip chip connect chip to substrate differently']],
          [['몰딩', 'Molding'], ['수지로 감싸 칩을 보호하고 휨을 줄여요', 'Resin encloses and protects the chip while limiting warpage']],
          [['HBM', 'HBM'], ['칩을 쌓아 대역폭을 높이는 패키지 구조예요', 'A stacked-die package structure that raises bandwidth']]],
        ['INT-2a05947c'], 'TH-d2cc8f76', null],
      ['sc_test', 'c', 5, 2, ['반도체 테스트', 'Semiconductor Test'], ['웨이퍼 테스트, 리페어, 최종 테스트', 'Wafer test, repair, final test'], [6],
        ['테스트 직무에서 핵심이에요', 'Core for test roles'],
        [[['웨이퍼 테스트', 'Wafer test'], ['프로브로 칩을 하나씩 재서 불량을 가려요', 'Probes check chips one by one to separate bad ones']],
          [['리페어', 'Repair'], ['메모리는 여분의 셀로 불량 셀을 바꿔 수율을 올려요', 'Memory swaps bad cells for spares to raise yield']],
          [['최종 테스트', 'Final test'], ['패키지 뒤에도 속도와 전력을 다시 확인해요', 'After packaging, speed and power are checked again']]],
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
        ['센서 신호와 장비 전원을 이해해요', 'Helps you understand sensor signals and tool power'],
        [[['센서 신호', 'Sensor signals'], ['약한 센서 신호를 증폭해 장비가 읽게 해요', 'Weak sensor signals are amplified so the tool can read them']],
          [['전원 회로', 'Power circuits'], ['전원이 흔들려도 장비에 안정된 전압을 줘요', 'The tool gets a stable voltage even when the supply wobbles']],
          [['테스트 장비', 'Test equipment'], ['측정 회로의 잡음과 오차를 줄여요', 'You reduce noise and error in measurement circuits']]],
        [['센서 신호에 잡음이 많을 때 회로에서 어떤 대책을 쓸 수 있나요?', 'What circuit measures can you use when a sensor signal is noisy?']], 'TH-9b894589', ['lab', 'probe']],
      ['el_meas', 'c', 2, 2, ['전기계측', 'Electrical Measurement'], ['오실로스코프, 측정 오차, 센서', 'Oscilloscopes, measurement error, sensors'], [6, 8],
        ['테스트와 설비 점검 직무에서 써요', 'Used in test and equipment maintenance roles'],
        [[['테스트', 'Test'], ['프로브와 테스터가 읽는 전압과 전류의 오차를 따져요', 'You consider the error in voltages and currents that probes and testers read']],
          [['설비 점검', 'Equipment checks'], ['파형을 보고 전원과 신호가 정상인지 확인해요', 'Waveforms show whether power and signals are normal']]],
        [['측정값이 장비마다 조금씩 다르게 나올 때 어떻게 원인을 찾겠어요?', 'When measurements differ slightly between tools, how would you find the cause?']], 'TH-1886d83d', ['jx', 'wave']],
      pick('ee_dev', 'el_dev', 'b', 3),
      ['el_mach', 'e', 2, 1, ['전기기기', 'Electric Machines'], ['변압기, 모터, 발전기', 'Transformers, motors, generators'], [0, 8],
        ['설비 직무라면 중요도가 올라가요', 'Matters more for facility roles'],
        [[['모터', 'Motors'], ['진공 펌프와 반송 로봇을 모터가 움직여요', 'Motors drive vacuum pumps and transfer robots']],
          [['변압기', 'Transformers'], ['팹으로 들어오는 전력의 전압을 설비에 맞게 바꿔요', 'Incoming fab power is stepped to the voltage that equipment needs']],
          [['효율', 'Efficiency'], ['펌프와 팬의 전력 손실을 줄이는 일이에요', 'You cut the power lost in pumps and fans']]],
        [['진공 펌프 모터가 과열되는 원인으로 무엇을 확인하겠어요?', 'What would you check when a vacuum pump motor overheats?']], 'TH-490a07dd', ['jx', 'vac']],
      ['el_sig', 'c', 3, 1, ['신호및시스템', 'Signals & Systems'], ['푸리에 변환, 샘플링, 필터', 'Fourier transform, sampling, filters'], [6, 8],
        ['진동·전력 품질 분석에서 써요', 'Used in vibration and power-quality analysis'],
        [[['필터', 'Filters'], ['센서 신호에서 잡음을 걸러 내요', 'Noise is filtered out of sensor signals']],
          [['주파수 분석', 'Frequency analysis'], ['진동과 전력 신호의 주파수 성분으로 이상을 찾아요', 'Frequency components of vibration and power signals reveal problems']]],
        [['샘플링 주파수를 신호 최고 주파수의 두 배보다 낮추면 어떤 일이 생기나요?', 'What happens if the sampling frequency is below twice the highest signal frequency?']], 'TH-c7188c38', null],
      ['el_pe', 'a', 4, 2, ['전력전자', 'Power Electronics'], ['컨버터, 인버터, 스위칭 소자, 효율', 'Converters, inverters, switching devices, efficiency'], [0, 3, 4, 8],
        ['장비 전원과 전력 반도체를 이해해요', 'Helps you understand tool power supplies and power semiconductors'],
        [[['장비 전원', 'Tool power'], ['플라즈마를 만드는 RF·DC 전원이 어떻게 만들어지는지 알아요', 'You learn how the RF and DC supplies that create plasma are built']],
          [['전력 반도체', 'Power devices'], ['SiC, GaN 같은 소자가 높은 전압을 다뤄요', 'Devices such as SiC and GaN handle high voltage']],
          [['팹 전원', 'Fab power'], ['UPS와 정류 설비로 전원을 안정시켜요', 'UPS and rectifier systems keep power stable']]],
        [['스위칭 주파수를 높이면 전력 변환기에서 어떤 장단점이 생기나요?', 'What are the pros and cons of raising the switching frequency in a power converter?']], 'TH-f680dfa8', ['lab', 'etch']],
      pick('ctrl', 'el_ctrl', 'c', 4),
      ['el_plant', 'e', 3, 2, ['전기설비·전력계통', 'Electrical Facilities'], ['수변전, 접지, 전력 품질, UPS', 'Substations, grounding, power quality, UPS'], [8, 0],
        ['설비·인프라 직무에서 핵심이에요', 'Core for facility and infrastructure roles'],
        [[['전력 품질', 'Power quality'], ['전압이 잠깐만 떨어져도 공정이 멈추고 웨이퍼가 불량이 될 수 있어요', 'Even a brief voltage dip can stop a process and ruin wafers']],
          [['UPS', 'UPS'], ['순간 정전에도 장비가 멈추지 않게 받쳐 줘요', 'It keeps tools running through brief outages']],
          [['접지', 'Grounding'], ['정전기와 누전을 막아 사람과 장비를 지켜요', 'It protects people and tools from static and leakage']]],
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
        ['설계 자동화와 데이터 처리의 바탕이에요', 'The base of design automation and data handling'],
        [[['설계 자동화', 'EDA'], ['배치·배선이 그래프와 최적화 알고리즘 위에서 돌아가요', 'Placement and routing run on graph and optimization algorithms']],
          [['데이터 처리', 'Data handling'], ['대량의 측정 데이터를 빠르게 정렬하고 찾아요', 'Large measurement datasets are sorted and searched quickly']],
          [['임베디드', 'Embedded'], ['메모리가 작은 환경에서 효율적인 코드를 써요', 'You write efficient code for tiny memories']]],
        [['메모리가 작은 임베디드 환경에서 자료구조를 고를 때 무엇을 따지겠어요?', 'What would you weigh when choosing a data structure for a memory-limited embedded system?']], 'TH-12a1f01a', null],
      pick('ee_sig', 'ic_sig', 'b', 3, 2),
      pick('ee_hdl', 'ic_hdl', 'a', 3),
      ['ic_net', 'd', 3, 1, ['컴퓨터네트워크', 'Computer Networks'], ['TCP/IP, 이더넷, 라우팅', 'TCP/IP, Ethernet, routing'], [8, 9],
        ['IT 인프라 직무라면 중요도가 올라가요', 'Matters more for IT infrastructure roles'],
        [[['설비 통신', 'Tool communication'], ['장비가 상위 시스템과 정해진 규약으로 상태를 주고받아요', 'Tools exchange status with upper systems through standard protocols']],
          [['팹 IT 인프라', 'Fab IT'], ['설비 데이터를 모으는 서버와 네트워크를 운영해요', 'You run the servers and networks that collect tool data']],
          [['칩 내부 통신', 'On-chip networks'], ['칩 안의 블록끼리도 네트워크로 데이터를 주고받아요', 'Blocks inside a chip also exchange data over a network']]],
        [['TCP와 UDP의 차이를 설명하고, 각각이 맞는 상황을 말해 보세요.', 'Explain the difference between TCP and UDP and when each fits.']], 'TH-23d511ae', null],
      ['ic_comm', 'b', 4, 2, ['디지털통신', 'Digital Communications'], ['변조, 채널, 오류 정정 부호', 'Modulation, channels, error-correcting codes'], [9],
        ['통신 칩과 메모리 인터페이스를 이해해요', 'Helps you understand communication chips and memory interfaces'],
        [[['통신 칩', 'Comm chips'], ['모뎀 칩이 신호를 싣고 되살리는 방식이에요', 'How a modem chip encodes and recovers signals']],
          [['오류 정정', 'Error correction'], ['NAND 플래시는 오류 정정 부호로 읽기 오류를 고쳐요', 'NAND flash uses error-correcting codes to fix read errors']],
          [['고속 인터페이스', 'High-speed links'], ['칩과 메모리 사이의 빠른 신호를 안정하게 전달해요', 'Fast signals between chip and memory are carried reliably']]],
        [['NAND 플래시에서 오류 정정이 필요한 이유를 설명해 보세요.', 'Explain why NAND flash needs error correction.']], 'TH-c78add93', null],
      ['ic_os', 'c', 4, 2, ['운영체제·임베디드', 'OS & Embedded Systems'], ['프로세스, 인터럽트, 메모리 관리, 레지스터 접근', 'Processes, interrupts, memory management, register access'], [9, 8],
        ['펌웨어와 장비 소프트웨어 직무의 바탕이에요', 'The base of firmware and tool software roles'],
        [[['펌웨어', 'Firmware'], ['칩 안의 하드웨어 레지스터를 제어하는 코드를 써요', 'You write code that controls hardware registers inside the chip']],
          [['장비 소프트웨어', 'Tool software'], ['설비가 MES와 상태를 주고받게 만들어요', 'You make tools report status to the MES']]],
        [['인터럽트와 폴링의 차이와 각각을 쓰는 상황을 설명해 보세요.', 'Explain interrupts versus polling and when to use each.']], 'TH-23d511ae', null],
      ['ic_sec', 'd', 4, 1, ['정보보안', 'Information Security'], ['암호, 인증, 접근 통제', 'Cryptography, authentication, access control'], [9, 8],
        ['보안 직무라면 중요도가 올라가요', 'Matters more for security roles'],
        [[['기술 유출 방지', 'Protecting know-how'], ['공정 자료에 접근할 수 있는 사람을 통제해요', 'You control who can reach process data']],
          [['보안 칩', 'Secure chips'], ['암호 기능을 칩에 넣어 키를 안전하게 지켜요', 'Cryptographic functions in the chip keep keys safe']]],
        [['공정 기술 자료의 유출을 막으려면 어떤 통제를 두겠어요?', 'What controls would you set to keep process data from leaking?']], 'TH-5a3b5410', null],
      ['ic_rf', 'b', 5, 1, ['무선통신·RF', 'Wireless & RF'], ['안테나, 임피던스 정합, RF 회로', 'Antennas, impedance matching, RF circuits'], [9, 7],
        ['RF 설계 직무라면 중요도가 올라가요', 'Matters more for RF design roles'],
        [[['RF 칩', 'RF chips'], ['5G 통신 칩의 증폭기와 필터를 설계해요', 'You design amplifiers and filters for 5G chips']],
          [['패키지 안테나', 'Antenna in package'], ['패키지 안에 안테나를 넣어 크기를 줄여요', 'Putting the antenna in the package shrinks the device']]],
        [['임피던스 정합이 왜 필요한지 설명해 보세요.', 'Explain why impedance matching is needed.']], 'TH-9b894589', null],
      pick('ee_prob', 'ic_prob', 'e', 3, 1)
    ]
  };

  const IE = {
    id: 'ie', name: ['산업공학', 'Industrial Eng.'], procs: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    tracks: { a: ['통계·품질', 'Statistics·Quality'], b: ['생산·운영', 'Operations'], c: ['데이터·IT', 'Data·IT'], d: ['사람·안전·반도체', 'People·Safety·Chips'] },
    subjects: [
      ['ie_prog', 'c', 0, 2, ['프로그래밍', 'Programming'], ['파이썬·SQL 기초', 'Python and SQL basics'], [6],
        ['데이터 직무의 도구예요', 'The tool of data roles'],
        [[['데이터 정리', 'Data cleaning'], ['공정 데이터를 읽어 와 정리하고 표로 만들어요', 'You load, clean and tabulate process data']],
          [['자동화', 'Automation'], ['반복되는 보고 작업을 스크립트로 줄여요', 'Scripts shorten repetitive reporting']]],
        [['Python으로 공정 데이터에서 이상 로트를 찾는다면 어떻게 하겠어요?', 'How would you find an abnormal lot in process data using Python?']], 'TH-7448ae6d', ['jx', 'wmap']],
      pick('ee_prob', 'ie_prob', 'a', 1, 3),
      ['ie_or', 'b', 2, 2, ['선형계획·OR', 'Operations Research'], ['선형계획법, 최적화, 의사결정', 'Linear programming, optimization, decision-making'], [6, 7],
        ['생산 계획과 자원 배분에서 써요', 'Used in production planning and resource allocation'],
        [[['생산 계획', 'Production plan'], ['장비 능력 안에서 어떤 제품을 얼마나 만들지 정해요', 'You decide which products to make, and how many, within tool capacity']],
          [['장비 배분', 'Tool allocation'], ['제한된 장비를 어떤 제품에 먼저 쓸지 정해요', 'You decide which products get scarce tools first']]],
        [['장비 능력이 부족할 때 어떤 제품을 우선 생산할지 어떻게 정하겠어요?', 'When tool capacity is short, how would you decide which products to build first?']], 'TH-8ccda9fd', null],
      ['ie_spc', 'a', 3, 3, ['통계적 품질관리', 'Statistical Quality Control'], ['관리도, 공정능력(Cpk), 샘플링', 'Control charts, process capability (Cpk), sampling'], [3, 4, 6],
        ['품질·수율 직무의 중심이에요', 'The center of quality and yield roles'],
        [[['관리도', 'Control charts'], ['공정이 정상 범위를 벗어나는 순간을 잡아요', 'They catch the moment a process leaves its normal range']],
          [['공정능력', 'Capability'], ['Cpk로 규격을 안정적으로 맞추는지 판단해요', 'Cpk tells whether specs are met reliably']],
          [['샘플링', 'Sampling'], ['몇 개를 어떻게 재야 전체를 믿을 수 있는지 정해요', 'You decide how many to measure so the whole lot can be trusted']]],
        [['Cpk가 낮게 나오면 무엇부터 확인하겠어요?', 'If Cpk comes out low, what do you check first?']], 'TH-9d3a6f05', ['jx', 'spc']],
      ['ie_prod', 'b', 3, 3, ['생산관리', 'Production Management'], ['재공(WIP), 사이클 타임, 병목, 일정 계획', 'WIP, cycle time, bottlenecks, scheduling'], [2, 3, 4, 5],
        ['팹 라인 운영의 중심이에요', 'The center of fab line operations'],
        [[['병목', 'Bottleneck'], ['가장 느린 장비가 라인 전체의 속도를 정해요', 'The slowest tool sets the pace of the whole line']],
          [['재공 관리', 'WIP control'], ['한 공정 앞에 로트가 쌓이면 사이클 타임이 길어져요', 'Lots piling up before a step lengthen cycle time']],
          [['로트 우선순위', 'Lot priority'], ['급한 로트를 먼저 처리하도록 순서를 정해요', 'You sequence lots so urgent ones go first']]],
        [['WIP가 특정 공정 앞에 쌓인다면 어떻게 원인을 찾고 대응하겠어요?', 'If WIP piles up before a certain step, how would you find the cause and respond?']], 'TH-8ccda9fd', null],
      ['ie_data', 'c', 3, 3, ['데이터베이스·데이터마이닝', 'Databases & Data Mining'], ['SQL, 회귀, 분류, 이상 탐지', 'SQL, regression, classification, anomaly detection'], [3, 4, 6],
        ['수율·불량 분석 직무의 핵심이에요', 'Core for yield and defect analysis roles'],
        [[['수율 분석', 'Yield analysis'], ['수율이 떨어진 로트의 공통점을 데이터로 찾아요', 'Data reveals what low-yield lots have in common']],
          [['이상 탐지', 'Anomaly detection'], ['평소와 다른 장비 신호를 자동으로 찾아내요', 'You automatically flag tool signals that differ from normal']],
          [['데이터 구조', 'Data structure'], ['측정·장비·로트 정보를 한곳에 묶어 질의해요', 'Measurement, tool and lot data are joined and queried together']]],
        [['수율이 떨어진 로트들의 공통 장비를 데이터로 어떻게 찾겠어요?', 'How would you use data to find the tool common to low-yield lots?']], 'TH-09e5f6b8', ['jx', 'com']],
      ['ie_doe', 'a', 4, 3, ['실험계획법', 'Design of Experiments'], ['요인 배치, 분산분석, 반응표면', 'Factorial design, ANOVA, response surfaces'], [3, 4],
        ['공정 조건을 정할 때 쓰는 방법이에요', 'The method for settling process conditions'],
        [[['조건 최적화', 'Optimization'], ['여러 변수를 한꺼번에 바꿔 가장 좋은 조건을 찾아요', 'You vary several factors at once to find the best setting']],
          [['변수 선별', 'Screening'], ['결과에 영향이 큰 변수만 골라내요', 'You pick out the variables that matter']]],
        [['식각 속도에 영향을 주는 변수가 여러 개일 때 실험을 어떻게 설계하겠어요?', 'When several variables affect etch rate, how would you design the experiment?']], 'TH-7448ae6d', null],
      ['ie_sim', 'b', 4, 2, ['시뮬레이션', 'Simulation'], ['이산사건, 대기행렬, 용량 분석', 'Discrete-event models, queueing, capacity analysis'], [2, 3, 4, 5],
        ['라인 용량과 반송 계획을 미리 따져 봐요', 'Lets you test line capacity and transport plans in advance'],
        [[['팹 시뮬레이션', 'Fab simulation'], ['장비를 늘리면 사이클 타임이 얼마나 줄지 미리 계산해요', 'You estimate how much cycle time drops if you add a tool']],
          [['반송', 'Transport'], ['웨이퍼를 나르는 경로와 대기를 줄여요', 'You shorten transport routes and waiting']]],
        [['장비를 1대 더 들이면 사이클 타임이 얼마나 줄지 어떻게 예측하겠어요?', 'How would you predict the cycle time reduction from adding one more tool?']], 'TH-8ccda9fd', null],
      ['ie_ml', 'c', 4, 2, ['머신러닝', 'Machine Learning'], ['분류, 회귀, 이상 탐지, 예측', 'Classification, regression, anomaly detection, forecasting'], [6, 8],
        ['공정 데이터 분석에서 점점 많이 쓰여요', 'Increasingly used in process data analysis'],
        [[['불량 패턴', 'Defect patterns'], ['웨이퍼 맵의 불량 모양을 자동으로 분류해요', 'Defect shapes on wafer maps are classified automatically']],
          [['가상 계측', 'Virtual metrology'], ['장비 신호로 측정값을 미리 예측해요', 'Tool signals predict the measurement before it is taken']],
          [['예지정비', 'Predictive maintenance'], ['고장 전에 징후를 찾아 정비 시점을 정해요', 'You find early signs and schedule maintenance before failure']]],
        [['웨이퍼 맵의 불량 패턴을 자동으로 분류하려면 어떤 접근을 쓰겠어요?', 'What approach would you use to classify wafer-map defect patterns automatically?']], 'TH-5a3e7f53', ['jx', 'wmap']],
      ['ie_human', 'd', 3, 1, ['인간공학', 'Human Factors'], ['작업 설계, 표시 장치, 작업 자세', 'Work design, displays, posture'], [8],
        ['현장 작업 환경을 설계할 때 써요', 'Used when designing shop-floor work'],
        [[['알람 화면', 'Alarm screens'], ['작업자가 중요한 알람을 놓치지 않게 화면을 짜요', 'You lay out screens so operators do not miss important alarms']],
          [['작업 표준', 'Work standards'], ['실수하기 어려운 순서로 작업 절차를 만들어요', 'You build procedures that are hard to get wrong']]],
        [['알람 화면을 설계할 때 작업자가 중요한 알람을 놓치지 않게 하려면 어떻게 하겠어요?', 'How would you design an alarm screen so operators do not miss critical alarms?']], 'TH-cdb69a83', ['jx', 'alarm']],
      ['ie_scm', 'b', 5, 1, ['공급망·재고관리', 'Supply Chain & Inventory'], ['수요 예측, 재고 정책, 물류', 'Demand forecasting, inventory policy, logistics'], [7, 8],
        ['계획·물류 직무라면 중요도가 올라가요', 'Matters more for planning and logistics roles'],
        [[['수요 예측', 'Forecasting'], ['수요에 맞춰 생산량과 재고를 정해요', 'Output and inventory follow demand']],
          [['자재', 'Materials'], ['웨이퍼와 약품이 끊기지 않게 재고를 관리해요', 'You keep wafers and chemicals in stock without gaps']]],
        [['수요가 갑자기 줄었을 때 생산과 재고를 어떻게 조정하겠어요?', 'When demand suddenly drops, how would you adjust production and inventory?']], 'TH-8ccda9fd', null],
      pick('safety', 'ie_safe', 'd', 4, 1),
      pick('semi', 'ie_semi', 'd', 5, 2)
    ]
  };

  const MAJORS = [CHEM, SC, EE, MS, ME, PH, CS, EL, IC, IE];

  const CSS = `
#view-roadmap { --rm-ink:#0f172a; --rm-sub:#475569; --rm-line:#e2e8f0; --rm-card:#ffffff; --rm-soft:#f1f5f9; --rm-off:#d6dbe6; }
html.dark #view-roadmap, html.dark #rmSheet { --rm-ink:#f1f5f9; --rm-sub:#b6c2d4; --rm-line:rgba(255,255,255,.1); --rm-card:#0f1729; --rm-soft:#1a2338; --rm-off:#33405c; }
#rmSheet { --rm-ink:#0f172a; --rm-sub:#475569; --rm-line:#e2e8f0; --rm-card:#ffffff; --rm-soft:#f1f5f9; --rm-off:#d6dbe6; }
.rm-ta { --c:#96683a; --cbg:#f6efe6; } .rm-tb { --c:#3d7a78; --cbg:#e6f1f0; } .rm-tc { --c:#8d5673; --cbg:#f5ebf0; } .rm-td { --c:#4f46e5; --cbg:#eceefd; } .rm-te { --c:#475569; --cbg:#e9edf3; }
html.dark .rm-ta { --c:#d8b48a; --cbg:rgba(216,180,138,.15); } html.dark .rm-tb { --c:#86c5c0; --cbg:rgba(134,197,192,.14); } html.dark .rm-tc { --c:#d3a2bb; --cbg:rgba(211,162,187,.14); } html.dark .rm-td { --c:#a5b4fc; --cbg:rgba(129,140,248,.18); } html.dark .rm-te { --c:#a8b6cc; --cbg:rgba(148,163,184,.16); }
#view-roadmap, #rmSheet { word-break:keep-all; color:var(--rm-ink); }
.rm-pick { margin-bottom:.7rem; }
.rm-pbar { display:flex; align-items:center; gap:.75rem; width:100%; min-height:3rem; padding:.55rem .95rem; text-align:left; border-radius:.85rem; border:1px solid var(--rm-line); background:var(--rm-card); color:var(--rm-ink); }
.rm-pbar > span { flex:1; min-width:0; } .rm-pbar em { display:block; font-style:normal; font-size:.7rem; font-weight:700; color:var(--rm-sub); } .rm-pbar b { display:block; font-size:1rem; font-weight:800; letter-spacing:-.02em; }
.rm-pbar i { font-style:normal; font-size:.75rem; color:var(--rm-sub); transition:transform .2s; } .rm-pbar[aria-expanded="true"] i { transform:rotate(180deg); }
.rm-plist { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.4rem; margin-top:.4rem; padding:.5rem; border-radius:.85rem; border:1px solid var(--rm-line); background:var(--rm-card); }
.rm-plist button { min-height:2.75rem; padding:0 .75rem; text-align:left; border-radius:.7rem; border:1px solid var(--rm-off); background:transparent; color:var(--rm-ink); font-size:.9rem; font-weight:700; }
.rm-plist button[aria-pressed="true"] { background:#1e1b4b; border-color:#1e1b4b; color:#fff; } html.dark .rm-plist button[aria-pressed="true"] { background:#4b50b8; border-color:#4b50b8; }
@media (min-width:768px) { .rm-plist { grid-template-columns:repeat(5,minmax(0,1fr)); } }
.rm-tracks { display:flex; flex-wrap:wrap; gap:.4rem; margin-bottom:.75rem; }
.rm-tracks button { display:flex; align-items:center; gap:.4rem; min-height:2.25rem; padding:0 .75rem; border-radius:99px; border:1px solid var(--rm-line); background:var(--rm-card); font-size:.78rem; font-weight:700; color:var(--rm-ink); }
.rm-tracks button i { width:.9rem; height:.32rem; border-radius:3px; background:var(--c); } .rm-tracks button[aria-pressed="true"] { background:var(--cbg); border-color:var(--c); }
.rm-map { overflow-x:auto; border:1px solid var(--rm-line); border-radius:1.1rem; background:var(--rm-card); scrollbar-width:none; } .rm-map::-webkit-scrollbar { display:none; }
.rm-grid { display:grid; grid-template-columns:repeat(6,7rem); padding:.2rem .5rem .5rem; min-width:100%; width:max-content; box-sizing:border-box; }
@media (min-width:768px) { .rm-grid { width:100%; grid-template-columns:repeat(6,minmax(0,1fr)); } }
.rm-sem { grid-row:1; align-self:center; margin:0 .35rem; padding-bottom:.3rem; text-align:center; font-size:.72rem; font-weight:800; color:var(--rm-sub); border-bottom:2px solid var(--rm-line); }
.rm-line { align-self:center; height:3px; border-radius:3px; background:var(--c); opacity:.4; transition:opacity .15s; }
.rm-node { position:relative; z-index:1; align-self:center; justify-self:center; width:calc(100% - .7rem); max-width:9rem; min-height:3.7rem; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.4rem; padding:.35rem .2rem; border-radius:.9rem; border:1.5px solid color-mix(in srgb,var(--c) 60%,var(--rm-card)); background:var(--rm-card); color:var(--rm-ink); font-size:.82rem; font-weight:800; line-height:1.25; box-shadow:0 3px 8px rgba(15,23,42,.08); transition:transform .12s, opacity .15s; }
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
.rm-procs { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:.35rem; } @media (min-width:768px) { .rm-procs.rm-wide { grid-template-columns:repeat(var(--n,9),minmax(0,1fr)); } }
.rm-procs span { display:flex; align-items:center; justify-content:center; min-height:2.25rem; padding:.15rem; border-radius:.6rem; background:var(--rm-soft); color:var(--rm-sub); font-size:.72rem; font-weight:800; text-align:center; line-height:1.2; }
.rm-procs span.lit { background:var(--c,#1e1b4b); color:#fff; } html.dark .rm-procs span.lit { color:#0b1020; }
.rm-note { margin-top:.6rem; font-size:.72rem; line-height:1.6; color:var(--rm-sub); }
body.rm-lock { overflow:hidden; }
#rmSheet { position:fixed; inset:0; z-index:46; display:none; align-items:flex-end; justify-content:center; } #rmSheet.on { display:flex; }
.rm-back { position:absolute; inset:0; background:rgba(15,23,42,.5); border:0; }
.rm-panel { position:relative; width:100%; max-width:34rem; max-height:min(88dvh,46rem); display:flex; flex-direction:column; background:var(--rm-card); border-radius:1.4rem 1.4rem 0 0; box-shadow:0 -8px 28px rgba(15,23,42,.22); animation:rmUp .22s ease-out; }
@keyframes rmUp { from { transform:translateY(2.5rem); opacity:0; } to { transform:none; opacity:1; } }
@media (max-width:767px) { .rm-panel::before { content:''; position:absolute; top:.5rem; left:50%; width:2.5rem; height:.28rem; margin-left:-1.25rem; border-radius:999px; background:var(--rm-sub); opacity:.35; } .rm-panel .rm-head { padding-top:1.35rem; } }
@media (min-width:768px) { #rmSheet { align-items:center; padding:1rem; } .rm-panel { border-radius:1.4rem; } }
/* PC: 지도 옆에 과목 내용을 붙여 둔다. 지도를 가리지 않아 과목을 바꿔 가며 볼 수 있다 */
.rm-cols { display:block; }
@media (min-width:1080px) {
  #view-roadmap { max-width:none; } body.rm-lock { overflow:visible; } .rm-cols { display:grid; grid-template-columns:minmax(0,1fr) 23.5rem; gap:1.1rem; align-items:start; }
  .rm-node { width:calc(100% - .5rem); font-size:.84rem; } html.lang-en .rm-node { font-size:.72rem; } .rm-key, .rm-note { font-size:.8rem; } .rm-procs span { font-size:.78rem; min-height:2.5rem; } .rm-tracks button { font-size:.86rem; }
  .rm-side .rm-panel { max-width:none; max-height:none; border-radius:1.1rem; border:1px solid var(--rm-line); box-shadow:none; animation:none; }
  .rm-side .rm-head { padding:1.15rem 1.25rem 1rem; } .rm-side .rm-body { padding:.3rem 1.25rem 1.2rem; overflow:visible; } .rm-side .rm-foot { padding:.85rem 1.25rem 1rem; }
  .rm-side .rm-tag { font-size:.8rem; } .rm-side .rm-head h3 { font-size:1.45rem; } .rm-side .rm-lv { font-size:.85rem; } .rm-side .rm-head p { font-size:.92rem; }
  .rm-side .rm-body h4 { font-size:.95rem; } .rm-side .rm-use { font-size:.92rem; } .rm-side .rm-use b { display:block; } .rm-side .rm-q p { font-size:.92rem; } .rm-side .rm-q div { font-size:.8rem; } .rm-side .rm-q button { font-size:.82rem; } .rm-side .rm-link { font-size:.9rem; } .rm-side .rm-foot button { font-size:.86rem; }
  .rm-side .rm-x { width:2.4rem; height:2.4rem; }
}
.rm-core { padding:1.15rem 1.25rem 1.25rem; border:1px solid var(--rm-line); border-radius:1.1rem; background:var(--rm-card); }
.rm-core h3 { font-size:1.15rem; font-weight:800; letter-spacing:-.02em; } .rm-core > p { margin:.3rem 0 .6rem; font-size:.88rem; line-height:1.6; color:var(--rm-sub); }
.rm-core button { display:block; width:100%; padding:.8rem 0; text-align:left; border-top:1px solid var(--rm-line); } .rm-core button b { display:flex; align-items:center; gap:.5rem; font-size:1rem; font-weight:800; } .rm-core button b::before { content:''; width:.6rem; height:.6rem; border-radius:3px; background:var(--c); } .rm-core button span { display:block; margin-top:.2rem; padding-left:1.1rem; font-size:.86rem; line-height:1.55; color:var(--rm-sub); } .rm-core button:hover b { color:var(--c); }
@media (prefers-reduced-motion:reduce) { .rm-panel { animation:none; } .rm-node { transition:none; } }
.rm-head { display:flex; justify-content:space-between; align-items:flex-start; gap:.75rem; padding:1rem 1.1rem .8rem; border-bottom:1px solid var(--rm-line); }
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

  let C = null, root = null, major = MAJORS[0], track = '', scrollX = 0, shown = '', opener = null, pickOpen = false;
  const wideQ = window.matchMedia('(min-width:1080px)'), wide = () => wideQ.matches;
  const L = (p) => p[C.en ? 1 : 0];
  const E = (s) => C.esc(s);
  const cells = (n) => '<span class="rm-cells" aria-hidden="true">' + [0, 1, 2].map((i) => '<i class="' + (i < n ? 'f' : '') + '"></i>').join('') + '</span>';
  const subject = (id) => major.subjects.find((s) => s[0] === id);
  const procs = (lit, wide) => '<div class="rm-procs' + (wide ? ' rm-wide' : '') + '" style="--n:' + major.procs.length + '">' + major.procs.map((i) => '<span class="' + (lit.has(i) ? 'lit' : '') + '">' + E(L(PROCS[i])) + '</span>').join('') + '</div>';

  function styles() {
    if (document.getElementById('rmCss')) return;
    const st = document.createElement('style'); st.id = 'rmCss'; st.textContent = CSS; document.head.appendChild(st);
  }

  function draw() {
    const sel = subject(C.sel()), keys = Object.keys(major.tracks);
    const on = sel ? sel[1] : track;
    let h = '';
    if (MAJORS.length > 1) h += '<div class="rm-pick"><button type="button" class="rm-pbar" data-pick="1" aria-expanded="' + pickOpen + '" aria-controls="rmList"><span><em>' + (C.en ? 'Major' : '전공') + '</em><b>' + E(L(major.name)) + '</b></span><i>▾</i></button>'
      + (pickOpen ? '<div class="rm-plist" id="rmList">' + MAJORS.map((m) => '<button type="button" data-major="' + m.id + '" aria-pressed="' + (m === major) + '">' + E(L(m.name)) + '</button>').join('') + '</div>' : '') + '</div>';
    h += '<div class="rm-tracks">' + keys.map((k) => '<button type="button" class="rm-t' + k + '" data-track="' + k + '" aria-pressed="' + (track === k) + '"><i></i>' + E(L(major.tracks[k])) + '</button>').join('') + '</div>';
    h += '<div class="rm-map"><div class="rm-grid" style="grid-template-rows:2.1rem repeat(' + keys.length + ',4.85rem)">';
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
    if (wide()) h = '<div class="rm-cols"><div>' + h + '</div><aside class="rm-side">' + (sel ? panel(sel) : core()) + '</aside></div>';
    const map = root.querySelector('.rm-map'); if (map) scrollX = map.scrollLeft;
    root.innerHTML = h;
    root.querySelector('.rm-map').scrollLeft = scrollX;
  }

  // PC 에서 아직 과목을 고르지 않았을 때 옆 칸: 이 전공의 핵심 과목
  function core() {
    return '<div class="rm-core"><h3>' + (C.en ? 'Core subjects' : '핵심 과목') + '</h3><p>' + (C.en ? 'Pick a subject to see how chips use it and what interviews ask.' : '과목을 고르면 반도체에서의 쓰임과 면접 질문이 여기에 나와요.') + '</p>'
      + major.subjects.filter((s) => s[3] === 3).map((s) => '<button type="button" class="rm-t' + s[1] + '" data-sub="' + s[0] + '"><b>' + E(L(s[4])) + '</b><span>' + E(L(s[7])) + '</span></button>').join('') + '</div>';
  }

  function question(q) {
    if (typeof q === 'string') {
      const it = C.interview(q); if (!it) return '';
      return '<div class="rm-q"><p>' + E(it.question) + '</p><div><span>' + (C.en ? 'From our interview set' : '사이트 면접 문항') + '</span><button type="button" data-practice="' + q + '">' + (C.en ? 'Practice →' : '연습하기 →') + '</button></div></div>';
    }
    return '<div class="rm-q"><p>' + E(L(q)) + '</p><div><span>' + (C.en ? 'Example question' : '예시 질문') + '</span></div></div>';
  }

  function act(d) {
    if (d.close !== undefined) C.close();
    else if (d.go) C.open(d.go);
    else if (d.practice) C.practice(d.practice);
    else if (d.theory) C.openTheory(d.theory);
    else if (d.lab) C.openLab(d.lab);
    else if (d.jx) C.openJx(d.jx);
    else return false;
    return true;
  }

  function sheetEl() {
    let el = document.getElementById('rmSheet');
    if (el) return el;
    el = document.createElement('div'); el.id = 'rmSheet'; el.setAttribute('data-noi18n', '');
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (b) act(b.dataset);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && C.sel()) C.close(); });
    document.body.appendChild(el);
    return el;
  }

  function panel(s) {
    const same = major.subjects.filter((x) => x[1] === s[1]).sort((a, b) => a[2] - b[2]), i = same.indexOf(s), pv = same[i - 1], nx = same[i + 1];
    const th = C.theory(s[10]);
    const lab = s[11] && (s[11][0] === 'lab' ? C.labTitle(s[11][1]) : C.jxTitle(s[11][1]));
    const sem = L(SEM_LONG[s[2]]);
    let h = '<div class="rm-panel rm-t' + s[1] + '"' + (wide() ? '' : ' role="dialog" aria-modal="true"') + ' aria-labelledby="rmTitle"><div class="rm-head"><div><span class="rm-tag">' + E(L(major.tracks[s[1]]) + ' · ' + (C.en ? 'usually ' + sem : '보통 ' + sem)) + '</span><h3 id="rmTitle">' + E(L(s[4])) + '</h3>';
    h += '<div class="rm-lv">' + cells(s[3]) + '<span>' + E(L(LEVEL[s[3]])) + '</span></div><p>' + E(L(s[7])) + '</p><p>' + (C.en ? 'You learn: ' : '배우는 것: ') + E(L(s[5])) + '</p></div>';
    h += '<button type="button" class="rm-x" data-close aria-label="' + (C.en ? 'Close' : '닫기') + '">×</button></div>';
    h += '<div class="rm-body">' + (wide() ? '' : procs(new Set(s[6]), false));   // PC 는 지도 아래 공정 줄에 이미 불이 켜져 있다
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
    return h;
  }

  function sheet() {
    const s = subject(C.sel()), el = sheetEl();
    if (!s || wide()) {
      el.classList.remove('on'); el.innerHTML = ''; shown = '';
      if (opener) { const n = root && root.querySelector('[data-sub="' + opener + '"]'); opener = null; if (n && n.offsetParent) n.focus({ preventScroll: true }); }
      return;
    }
    el.classList.add('on');
    if (shown === s[0]) return;
    shown = s[0]; opener = s[0];
    el.innerHTML = '<button type="button" class="rm-back" data-close aria-label="' + (C.en ? 'Close' : '닫기') + '" tabindex="-1"></button>' + panel(s);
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
          if (act(d)) return;
          if (d.sub) C.open(d.sub);
          else if (d.track) {
            track = track === d.track ? '' : d.track; draw();
            // 폰에서는 공정 칸이 화면 아래에 있어서, 계열을 고르면 불 켜진 공정이 보이도록 살짝 내려 준다
            if (track && !wide()) root.querySelector('.rm-ps').scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
          }
          else if (d.pick) { pickOpen = !pickOpen; draw(); }
          else if (d.major) { major = MAJORS.find((m) => m.id === d.major) || major; pickOpen = false; track = ''; scrollX = 0; draw(); }
        });
      }
      if (!wideQ.rm) { wideQ.rm = 1; wideQ.addEventListener('change', () => { if (root && root.offsetParent) { shown = ''; draw(); sheet(); } }); }   // 창 크기를 바꾸면 배치도 바꾼다
      shown = '';
      draw(); sheet();
    },
    sync() { if (!root || !C) return; draw(); sheet(); },
    hide() { pickOpen = false; const el = document.getElementById('rmSheet'); if (el) { el.classList.remove('on'); el.innerHTML = ''; } shown = ''; opener = null; }
  };
})();
