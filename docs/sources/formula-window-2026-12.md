# 수식 암기창 출처 기록 (2026-12-23)

수식 암기창(`formula.js`, `data/formulas.json`)의 대표 수식 14개를 어디서 가져왔는지 적은 기록이다.
이번 작업에서 새로 웹 검색을 한 것은 4건이다. 나머지는 사이트 이론 글과 앞선 보강 작업의 출처 문서를 바탕으로 했다.
논문 원문은 열지 못했고, 검색 결과의 초록·강의 노트·특허 본문 발췌로 확인했다.

## 이번에 새로 확인한 것 (웹 검색 4건)

| 내용 | 출처 | 확인한 방법 |
|---|---|---|
| Black 식 MTTF = A j^-n exp(Ea/kT), 원래는 j^-2, 이후 n을 1~2 사이 값으로 맞춤(Blair 1971), 구리 1~2·알루미늄 2~3이라는 정리 | TU Wien 박사논문(Rovitto) 1.4.3절·2.1.3절 https://www.iue.tuwien.ac.at/phd/rovitto/node24.html , https://www.iue.tuwien.ac.at/phd/rovitto/node33.html ; arXiv:1712.05562 ; arXiv:2503.21165 | 본문 발췌 |
| 레일리 해상도 R = k1 λ/NA, 초점 심도 DOF = k2 λ/NA², NA를 키우면 DOF가 NA 제곱에 반비례해 줄어듦, 단일 노광에서 k1 하한 0.25 | TU Wien 박사논문(Kirchauer) https://www.iue.tuwien.ac.at/phd/kirchauer/node16.html ; 특허 US 6632592, US 7906270, US 7781149 | 본문·특허 발췌 |
| 서브스레숄드 스윙 SS = (1 + Cd/Cox)(kT/q) ln10, 상온 약 60 mV/dec가 하한 | arXiv:1212.2684 식 (6) ; arXiv:1811.09146 ; arXiv:2506.21366 ; 특허 US 12021127 | 초록·본문 발췌 |
| 바디 효과 Vt = Vt0 + γ(√(2φF + VSB) − √(2φF)), VSB가 크면 Vt 상승 | 토론토대 ECE331 강의 노트 https://www.eecg.utoronto.ca/~johns/ece331/lecture_notes/07b_bodyEffect.pdf ; MIT 6.012 Lecture 9 ; MIT 6.720J Lecture 28 ; 맥마스터대 ECE2EI4 Lecture 16 | 강의 노트 발췌 |

## 앞선 보강 작업의 출처 문서를 따른 것

| 수식 카드 | 이론 글 | 출처 문서 |
|---|---|---|
| 질량 작용 법칙, 드리프트 전류, 아인슈타인 관계 | 캐리어 농도, 드리프트와 확산 전류 | basic-theory-upgrade-2026-12-physics.md (Purdue ECE255·ECE606, Berkeley EE105 등) |
| PN 접합 내장 전위, 문턱 전압, MOSFET 포화 전류 | PN 접합, 문턱 전압, MOSFET | basic-theory-upgrade-2026-12.md, basic-theory-upgrade-2026-12-devices.md, basic-theory-upgrade-2026-12-devices2.md |
| Deal-Grove 산화 모델 | Deal-Grove 모델 | basic-theory-upgrade-2026-12-oxidation-wetetch-photo.md (Deal & Grove, J. Appl. Phys. 36, 3770, 1965; Massoud 보정) |
| RC 지연 | RC 지연 | basic-theory-upgrade-2026-12-metal-interconnect.md |
| 등가 산화막 두께(EOT) | High-k/Metal Gate | basic-theory-upgrade-2026-12-memory-hkmg-hbm.md |

## 알아둘 점

- 카드 속 숫자 예시(내장 전위 약 0.83 V, 포화 전류 0.25 mA, EUV 해상도 약 16 nm 등)는 식에 넣어 직접 계산한 값이다. 계산 과정은 카드의 "변수" 항목에 적어 두었다.
- 면접 질문과 답의 뼈대, 말하기 순서, 방향 감각 문제는 위 식과 사이트 이론 글의 설명을 바탕으로 새로 쓴 것이고, 따로 인용한 출처는 없다.
- 수식을 늘릴 때마다 이 문서에 출처를 이어서 적는다. (아래: 30개 추가)

---

# 추가 수식 30개 출처 (2026-12-23)

수식이 14개에서 44개로 늘었다. 새로 한 웹 검색은 12건이고, 원문 전체를 연 것은 없으며 검색 결과에 나온 강의 노트·제조사 문서·특허·논문의 본문 발췌로 확인했다.
나머지는 사이트 이론 글과 앞선 보강 작업의 출처 문서를 따랐다.

## 이번에 새로 확인한 것 (웹 검색 12건)

| 수식 카드 | 확인한 내용 | 출처 |
|---|---|---|
| 프레스턴 식 | RR = Kp·P·V, Kp는 막 경도·슬러리·패드에 따라 달라짐, 실제로는 벗어나는 경우가 있어 수정식을 씀 | UC Berkeley EE143 Lecture 9 https://inst.eecs.berkeley.edu/~ee143/fa16/lectures/Lecture10-CMP.pdf ; MIT 박사논문(Lai) 3장 https://mit.edu/cmp/publications/thesis/jiunyulai/ch3.pdf ; J. Electrochem. Soc. 1999(NYCU 저장소) ; Friction 2013, DOI 10.1007/s40544-013-0026-y |
| 푸아송 수율 모델 | Y = exp(−A·D0), 큰 칩에서는 지나치게 낮게 예측, 머피·음이항 모델 | MIT 2.830J Lecture 10 ; Aalto대 Microfabrication Lecture 15 ; KIT Testing Digital Systems Lecture 3 |
| 웨이퍼당 칩 수 | πd²/4S − πd/√(2S) 어림식 | averroes.ai, calculator.academy (널리 쓰이는 어림식임을 확인한 정도. 교재 원문은 확인하지 못함) |
| 공정 능력 지수 Cpk | min[(USL−μ)/3σ, (μ−LSL)/3σ], 정규분포 가정 | NIST/SEMATECH e-Handbook 6.1.6 https://itl.nist.gov/div898/handbook/pmc/section1/pmc16.htm |
| 온도 가속 계수 | AF = exp[(Ea/k)(1/Tuse − 1/Tstress)], 0.7 eV·55 ℃·125 ℃에서 77 (카드의 78은 직접 계산한 값) | Analog Devices 신뢰성 계산 설명 ; NIST e-Handbook 8.1.5.1 ; Renesas 고장률 계산 문서 ; TI 장기 안정성 자료 |
| 핀의 유효 채널 폭 | Weff = 2H + W, 핀 개수로만 바꿀 수 있음(폭의 양자화) | 특허 US 12641871, US 9252145, US 12727191 ; EEPower 해설 |
| CMOS 동적 전력 | P = α·C·VDD²·f, 일반 논리의 α 약 0.1 | Harvey Mudd E158 Lecture 7·18 ; UT Austin VLSI Lecture 16·18 |
| 평균 자유 경로 | λ = kT/(√2·π·d²·P), 1 mTorr에서 수 cm, 상온 공기 λ(cm) ≈ 5×10⁻³/P(Torr) | arXiv:2006.01464 식 (22) ; MIT 6.152J 진공 강의 ; Michigan State PHY451 (비례 상수는 지름 0.37 nm로 직접 계산) |
| 면저항 | Rs = ρ/t, 4점 탐침 Rs = (π/ln2)·V/I = 4.532·V/I | Univ. of Arizona ResMap 168 사용 설명서 ; Georgia Tech ECE4813 Lecture 2 ; TU Graz 4점 측정 페이지 |
| 접합 온도 | TJ = TA + P·θJA, θJA는 정해진 시험 기판 값이라 실제 보드와 다름 | Microchip 온라인 문서 ; TI SPRA953 |
| 확산 거리 | 확산 거리 2√(Dt), 주입 분포는 ΔRp² + 2Dt로 넓어짐 | MIT 6.152J Lecture 4·6 ; UC Berkeley EE143 Lecture 9 |
| 아레니우스 식의 숫자 예시 | 실란 폴리실리콘 증착의 활성화 에너지. 560~600 ℃에서 1.7 eV라는 논문, 600~700 ℃에서 133 kJ/mol(약 1.4 eV)이라는 보고, 급속 열처리 장비에서 약 1.5 eV라는 논문이 있어 1.4~1.7 eV로 자료마다 다르다. 카드에는 1.7 eV를 썼다 | J. Electrochem. Soc.(Iizuka, scite.ai 발췌) ; LBL-6901(1977) ; MRS Proc.(Liao, Crowley, Kamins) |
| 전달 컨덕턴스, MOSFET 선형 영역 전류 | gm = 2ID/(VGS−Vth) = μCox(W/L)(VGS−Vth), ID = μCox(W/L)(VGS − VDS/2 − Vth)VDS | MIT 6.012 Lecture 10·11 ; MIT 6.720J Lecture 27 ; Purdue ECE255 |

## 앞선 보강 작업의 출처 문서를 따른 것

| 수식 카드 | 이론 글 | 출처 문서 |
|---|---|---|
| 진성 캐리어 농도, 도핑과 페르미 준위, 이동도, 비저항, 확산 전류 밀도 | 캐리어 농도, 페르미 준위, 유효 질량, 드리프트와 확산 전류 | basic-theory-upgrade-2026-12-physics.md, basic-theory-upgrade-2026-12-devices.md |
| 공핍층 폭, 다이오드 전류, 게이트 산화막 용량 | PN 접합, MOS 커패시터 | basic-theory-upgrade-2026-12.md |
| DIBL, 채널 길이 변조 | 단채널 효과, 채널 길이 변조 | basic-theory-upgrade-2026-12-devices.md, basic-theory-upgrade-2026-12-devices2.md |
| 산화에 소모되는 실리콘(0.44) | 건식 산화 | basic-theory-upgrade-2026-12-oxidation-wetetch-photo.md |
| 이온 주입 최대 농도 | 이온 주입 | basic-theory-upgrade-2026-12-process.md |
| 아레니우스 식, 식각 선택비, 단차 피복성 | CVD 공정, 식각 선택비, 단차 피복성 | basic-theory-upgrade-2026-12-deposition-etch.md |
| DRAM 비트라인 신호, 메모리 대역폭 | DRAM 동작 원리, HBM 구조 | basic-theory-upgrade-2026-12-memory-hkmg-hbm.md |

## 알아둘 점

- 카드의 숫자 예시는 모두 식에 넣어 직접 계산했다. 예: 공핍층 폭 0.147 μm(양쪽 10¹⁷, 0 V)·0.388 μm(−5 V), Cox 1.73 μF/cm²(2 nm), 이온 주입 2.0×10²⁰ cm⁻³, 가속 계수 77.9, 칩 수 640·90개, DRAM 신호 0.11 V.
- DRAM 셀 용량 10 fF 안팎과 비트라인 40 fF, 연마 속도의 배수 예시는 계산을 보여 주려고 고른 대표값이다. 장비와 세대에 따라 다르다.
- 방향 감각 문제, 상황 문제, 면접 질문과 답의 뼈대는 위 식을 바탕으로 새로 쓴 것이다.
