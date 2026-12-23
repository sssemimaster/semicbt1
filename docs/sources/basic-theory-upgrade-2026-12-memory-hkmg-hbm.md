# 기초 이론 보강 10차 (DRAM 동작 원리·NAND 플래시 구조·3D NAND 적층 구조·High-k/Metal Gate·HBM 구조) — 출처와 확인 기록

작성: 2026-12-23. 대상: DRAM 동작 원리(TH-00391f63), NAND 플래시 구조(TH-c78add93), 3D NAND 적층 구조(TH-2db3a428) — 이상 "반도체 소자 / 메모리 반도체". High-k/Metal Gate(TH-7de81ff2) — "차세대 첨단 기술 / 차세대 소자 기술". HBM 구조(TH-8f8e019c) — "차세대 첨단 기술 / 어드밴스드 패키징".
새 그림은 11개이다: `dram-sense`, `dram-cap`, `dram-leak`(DRAM), `nand-org`, `nand-vth`(NAND), `v3d-cell`, `v3d-flow`, `v3d-stack`(3D NAND), `hk-eot`, `hk-flow`(High-k/Metal Gate), `hbm-width`(HBM). 모두 site.js 에 넣고 scripts/diagram_rules.py 에 등록했다. 기존 그림(`dram-cell`, `nand-string`, `gate-oxide`, `hbm-tsv`)은 본문에 그대로 두었고, 유료 심화 이론 전용 그림은 쓰지 않았다(`scripts/check_paid_diagrams.py` 통과).
단어장(data/glossary.json)에 28개를 더했다(472→500): 1T1C 셀, 파괴 읽기, 스택 커패시터, 트렌치 커패시터, 매몰 워드라인, 쓰기 증폭, 가비지 컬렉션, FTL, SLC, 읽기 교란, 프로그램 교란, 채널 홀, 계단 구조, 게이트 교체, 희생층, 스트링 적층, CuA, High-k, 하프늄 산화물, 계면층, 폴리 공핍, 페르미 준위 고정, 게이트 라스트, 게이트 퍼스트, 더미 게이트, PBTI, 베이스 다이, TC-NCF.
`site.js?v=52` 를 `v=53` 으로 올렸다.
영어 번역(data/en/theories.json)은 이번에 다시 쓰지 않았다. 한국어 본문이 바뀐 5편은 영어판과 내용이 어긋난다.

## 확인 방법과 규모
- 웹 검색 약 50회(standard)를 했고 페이지를 직접 열람한 것은 없다. 아래 내용은 모두 검색 결과의 요약·초록·특허 발췌·강의 자료·보도자료 수준에서 대조했다. DRAM·NAND 약 24회, 3D NAND 9회, High-k/Metal Gate 8회, HBM 4회와 보충 검색이다.
- 논문 원문은 열지 못했다. arXiv 번호는 검색 결과에서 확인한 것만 적었다.
- 웹에서 확인하지 못한 일반 지식은 맨 아래에 따로 모았다.

## 대조한 출처

### DRAM 동작 원리
| 확인한 내용 | 출처 | 확인 정도 |
|---|---|---|
| 1T1C 셀, 워드라인·비트라인 배열, 프리차지(½VDD)와 전하 공유, 센스 앰프 증폭, 읽기가 파괴적이라 복원이 필요함 | Duke CPS104, UMD ENEE359a, UCSB ECE225 강의 자료, Mutlu 연구실 arXiv 1610.09603·1605.06483·1611.09988·1905.09822·2005.12775, 특허 8009459·6594187 | 강의 자료·초록 |
| 셀 용량 10~25 fF 안팎, 스택 커패시터의 종횡비 20~30·높이 1.5~2 μm 수준, 고유전율 유전체 | 특허 8581319(10~25 fF), 7271058(종횡비 20~30, 1.5~2 μm), 7655969 외, halbleiter.org | 특허 발췌 |
| 갱신 주기: 85 ℃ 이하 64 ms, 85~95 ℃ 32 ms, 95~105 ℃ 16 ms(DDR4 규정), 행 간격 약 7.8 μs | Micron DDR3L·DDR4 데이터시트, 특허 11798613·12706133, Wikipedia "Memory refresh" | 데이터시트·요약 |
| 누설 경로(접합·서브스레숄드·GIDL·유전체), 매몰 워드라인 구조 | SemiEngineering "dual work-function BWL", 특허 10497704 외, 고려대 자료 | 요약·특허 발췌 |
| 셀 면적 6F²와 이후 4F²·3D DRAM 논의 | SemiEngineering 3D DRAM, 특허 9035368·11563007, SemiAnalysis, Tom's Hardware(Micron이 4F² 건너뜀), bits-chips 2026-12-18 | 기사·요약 |
| 오픈·폴디드 비트라인 구조 | 관련 특허 발췌 | 특허 발췌 |
| 로우 해머: 이웃 행을 반복 접근해 오류가 생김, 보호 기법 | Mutlu 연구실 arXiv 1903.11056·1904.09724·1805.03283·1711.11427·2110.10603·2510.14750, Google Project Zero, Wikipedia | 초록·요약 |

### NAND 플래시 구조
| 확인한 내용 | 출처 | 확인 정도 |
|---|---|---|
| 직렬 스트링 구조, NOR와 NAND의 비교, 읽기는 비선택 셀에 패스 전압을 줌 | 특허 7414891·7512002·8218367·7271063·7372754, Intel Hot Chips 25, TechTarget "NOR vs NAND" | 특허 발췌·요약 |
| 페이지 단위 쓰기·블록 단위 지우기, FTL·가비지 컬렉션·웨어 레벨링 | arXiv 2507.10573(FTL), CMU PDL 자료, NYCU·Phison 자료 | 초록·강의 자료 |
| 다중 비트와 문턱 전압 분포, ISPP, 열화·보존·읽기 교란 | Cai·Mutlu arXiv 1706.08642·1711.11427·1805.03283, arXiv 1807.05140, Ghose DSN 2015, SISPAD 2024(산화막 트랩) | 초록·요약 |
| 오류 정정 부호(BCH에서 LDPC로) | NYCU·Phison ECC 자료, 관련 논문 초록 | 강의 자료 |

### 3D NAND 적층 구조
| 확인한 내용 | 출처 | 확인 정도 |
|---|---|---|
| 2013년 삼성 24단 V-NAND(128 Gb), 2014년 32단 3비트 | 삼성전자 보도자료, AnandTech, PCWorld, Engadget, StorageReview | 기사 요약 |
| 단수 현황: SK hynix 321단(트리플 스택, PUC), Kioxia BiCS10 332단 | TrendForce(2025-09·2026-06·2026-10), Tom's Hardware 로드맵, TechInsights, Blocks & Files(2026-07) | 기사 요약 |
| 게이트 교체(질화막 희생층을 텅스텐으로), 슬릿, 계단 | 특허 US9716101·20160343718, SPIE 도서 발췌(콘택 식각) | 특허·도서 발췌 |
| 채널 홀 식각: 종횡비 50 초과, 극저온 식각, 휨(bowing)·비틀림(twisting) | SemiEngineering 극저온 식각, Lam/SPIE DECO, SISPAD 2025_049(기울기·비틀림), Lam 특허 11171012 | 요약·초록 |
| 전하 트랩과 플로팅 게이트: 주류는 전하 트랩, Micron은 플로팅 게이트에서 전하 트랩 대체 게이트로 | TechTarget, Electronic Design(imec), Micron RG 백서·EE Asia(176단), Tom's Hardware(3D XPoint), Polimi EDL 2024(횡방향 전하 손실) | 요약·초록 |
| CuA·웨이퍼 접합 | 특허 20220359441·10651153·12642128·10600781 | 특허 발췌 |
| 웨이퍼 휨은 응력×막 두께에 비례하고 기판 두께의 제곱에 반비례 | 특허 10896821·11450770·10825929·12713848 | 특허 발췌 |
| 폴리실리콘 채널 이동도(1~50 cm²/Vs 범위), 결정립 경계 트랩 | 특허 9437609, SISPAD 2025_026·2019, NYCU, IEEE TED 2018(Kumar) | 초록·특허 발췌 |

### High-k/Metal Gate
| 확인한 내용 | 출처 | 확인 정도 |
|---|---|---|
| 2007년 Intel 45 nm 도입. 게이트 누설이 NMOS 25배 이상, PMOS 1000배 이상 감소, 구동 전류 약 20 % 증가 | Intel 2007 보도자료·키트, IEEE Spectrum "The High-k Solution" | 보도자료·기사 |
| HfO₂ 유전율 약 20~25, 밴드갭 약 5.7 eV, 실리콘과의 전도대 오프셋 약 1.5 eV | IEEE Xplore 기술 탐색, arXiv 2207.13054, arXiv cond-mat/0609403, UCSB HiKMG 자료 | 초록·강의 자료 |
| 폴리 공핍과 EOT 증가 | 특허 7892909·7790535 외 | 특허 발췌 |
| 페르미 준위 고정, 일함수 조절 | Hobbs 등 VLSI 2003(1부·2부) | 요약 |
| TiN·TiAl의 일함수 약 4.15·5.04 eV, 일함수 금속 | ECS 2014, 특허 7985690 | 초록·특허 발췌 |
| 게이트 퍼스트와 게이트 라스트, 대체 금속 게이트 공정 | Semiconductor Digest, Chipworks 2013 자료, 특허 8735987·9508728·9281248·8617946, RMG 특허 8294202·8673759·9263344·10014225 | 기사·특허 발췌 |
| EOT 개념과 SiO₂의 한계(1.3 nm 미만에서 비현실적) | Wikipedia "Equivalent oxide thickness", Stanford EE311, Notre Dame 논문, arXiv 1407.2358 | 요약 |
| 신뢰성: PBTI, TDDB, 결정화, 게이트 퍼스트의 약 1000 ℃ 열처리가 BTI를 줄인다는 보고 | arXiv 1609.05947, TU Wien Rzepa 2018, imec Franco 2019, Intel Kerber 자료, PMC4151535 | 초록·강의 자료 |

### HBM 구조
| 확인한 내용 | 출처 | 확인 정도 |
|---|---|---|
| HBM4(JESD270-4): 2048비트, 핀당 최대 8 Gb/s, 2 TB/s, 32채널, 4·8·12·16단, 24·32 Gb 다이, 최대 64 GB, DRFM, VDDQ·VDDC | JEDEC 보도자료, BusinessWire, Tom's Hardware, All About Circuits, TrendForce | 보도자료·기사 |
| HBM3 6.4 Gbps·819 GB/s, HBM3E 약 9.2 Gbps·약 1.18 TB/s(삼성은 9.8~10 Gbps 발표) | AnandTech, 삼성 보도 자료 | 기사 요약 |
| TC-NCF(삼성·마이크론)와 MR-MUF(SK hynix) 비교, 평가는 서로 엇갈림 | TrendForce 2024, SemiAnalysis, SemiEngineering, ServeTheHome(Hot Chips 2026 SK hynix), ECTC 2023 SK hynix, 삼성 HBM3E 페이지 | 기사 요약 |
| HBM4 베이스 다이의 파운드리 로직 공정(SK hynix: TSMC 12 nm, 삼성: 4 nm) | Tom's Hardware(TSMC 12FFC+·N5), TrendForce 2026-01 | 기사 요약 |
| 하이브리드 본딩은 HBM4E 이후로 미뤄짐, 적층 높이 제한 완화 | Tom's Hardware 2026 | 기사 요약 |
| 패키지 두께 775 μm, TSV 약 2만 개, HBM3 12단 다이 약 30 μm | SK hynix 관련 보도 | 기사 요약 |

## 이전 본문에서 고친 오류와 문제
- 3D NAND: 모든 셀이 플로팅 게이트라는 식의 서술이 있었다. 현재 주류는 전하 트랩이며 마이크론이 플로팅 게이트 방식을 거쳐 전하 트랩 대체 게이트로 옮겼다는 내용으로 고쳤다.
- 표가 있던 곳(HBM 등)은 모두 문장으로 바꿨다(모바일에서 세로로 길어짐).
- HBM의 `{{term:}}` 지시문과 본문 속 수식은 용어 풀이와 눌러 보는 항목(`{{toggle:}}`, `{{val:}}`)으로 옮겼다.
- 근거를 찾지 못한 온도·전자 이동도 수치와 군더더기 문장("냉각 시스템" 등)을 지웠다.
- High-k의 "40년" 표현은 Intel이 "1960년대 폴리실리콘 게이트 이후 가장 큰 변화"라고 한 것을 바꿔 쓴 문장으로 교체했다.

## 웹에서 확인하지 못한 일반 지식
- HBM 12단 수율 예시(0.98¹²≈0.78)는 가정한 값이며 본문에도 가정이라고 적었다.
- DRAM 커패시터 유전체가 ZrO₂·HfO₂ 계열 MIM이라는 설명, 셀 용량과 비트라인 용량의 비를 질적으로 다룬 부분.
- "채널 도핑이 늘면 접합 누설이 늘어난다"는 상충 관계.
- NAND 페이지 크기의 일반적 범위, SSD의 쓰기 증폭 설명.
- 3D NAND에서 질화막을 희생층으로 쓰는 이유(고온 공정 내성), 채널 홀 지름 100 nm 안팎, 3D NAND의 GIDL 지우기(본문에서 "알려져 있다"로 완화).
- HfO₂가 결정화되면 누설 경로가 생긴다는 설명, 3D NAND·DRAM의 High-k 차단 산화막 언급.
- Intel 45 nm가 게이트 라스트였다는 내용은 Semiconductor Digest 한 곳에서만 확인했다.
- 3D NAND 워드라인의 몰리브덴 사용은 뉴스 수준의 언급이라 본문에서 "거론된다"로 썼다.
