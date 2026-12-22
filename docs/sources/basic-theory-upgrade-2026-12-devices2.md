# 기초 이론 보강 4차 (핫 캐리어·채널 길이 변조·게이트 산화막·FinFET·GAA 나노시트) — 출처와 확인 기록

작성: 2026-12-22. 대상: 핫 캐리어 효과(TH-15816e5b), 채널 길이 변조(TH-b3ef7bb0), 게이트 산화막(TH-c23a5bb2), FinFET 구조(TH-9956cde7), GAA 나노시트(TH-b74a53b7).
새 그림 7개(`hci-bias`, `hci-bond`, `clm-output`, `oxide-growth`, `oxide-defects`, `fin-width`, `nanosheet-flow`)는 site.js 에 있고 scripts/diagram_rules.py 에 등록했다. 기존 그림 5개는 그대로 쓴다.
단어장(data/glossary.json)에 10개를 더했다(충돌 이온화, 기판 전류, 럭키 일렉트론 모형, 계면 결함, 중수소 열처리, 얼리 전압, 딜-그로브 모델, 폭의 양자화, 안쪽 스페이서, 채널 해방).

## 확인 방법과 규모
- 웹 검색 16회와 페이지 직접 열람 4건(MIT 6.720J 29강, Wikipedia Deal–Grove, Intel 22 nm VLSI 2012 발표, SemiEngineering GAA 해설)을 했다.
- 논문 원문은 대부분 열지 못했다. 검색 결과 요약, 학위논문, 강의 자료, 특허 문서로 대조했고 확인 정도를 표에 적었다.
- 본문의 계산 값은 없다. 숫자는 모두 아래 출처에서 가져온 값이다.
- 웹에서 확인하지 못한 일반 지식은 맨 아래에 따로 모았다. DOI는 웹에서 확인한 것만 본문에 적었다.

## 대조한 출처

### 핫 캐리어 효과
| 확인한 내용 | 출처 | 확인 정도 |
|---|---|---|
| 럭키 일렉트론 모형(Hu 등), 연도는 자료마다 달라 본문에 쓰지 않음 | TU Wien Starkov 학위논문, Tyaginov 논문들 | 검색 결과 요약. Hu 1985 IEEE TED 32, 375 (10.1109/T-ED.1985.21952)는 확인하지 못함 |
| 최악 조건은 기판 전류 최대점, 게이트 전압 약 0.4~0.5 VDS 또는 VDS/3~VDS/2 | TU Wien Starkov 학위논문, MDPI Electronics 9(12), 2095 | 검색 결과·초록 |
| 수명이 기판 전류/드레인 전류 비의 거듭제곱에 반비례 | MDPI Electronics 9(12), 2095 | 초록 수준 |
| DAHC·CHE·SHE·SGHE 분류 | Arizona State Univ. 학위논문(Muthuseenu) | 검색 결과 |
| 열화는 Si–H 결합이 끊겨 계면 결함이 생기는 것, 홀이 무거워 주입이 적음 | TU Wien(Jech 학위논문, ib_2012 논문), Sharma 학위논문, arXiv 2503.21165 | 요약 수준 |
| 저온에서 핫 캐리어 효과가 훨씬 심함 | MacWilliams, Woo & Song, IEEE TED 44, 268 (1997), DOI 10.1109/16.557714 | 초록 |
| 온도 의존성(Si–H 진동 수명, 전자-전자 산란) | Tyaginov 등, IEEE EDL 37(1), 84 (2016); 소형 모델 논문 DOI 10.3390/mi16121424 | 초록 |
| 자체 발열은 n형에서 열화를 조금 억제, p형에서 가속 | Tyaginov 등(KU Leuven lirias 713042) | 초록 |
| 발열이 FinFET 최대 +12 K, GAA +17 K, 노화 최대 25%/39% | Chhabria & Sapatnekar (NSF PAR 10110526) | 초록 |
| GAA 나노시트 핫 캐리어 열화 | MDPI Micromachines 16(3), 311 | 요약 |
| LDD가 게이트 산화막으로 주입되는 핫 캐리어를 줄임 | 특허 문서 여러 건 | 본문 열람 |
| 중수소 열처리로 수명 약 10배(특허 US 6888204 실험), 5~17배(후지쯔) | US 6888204; Fujitsu Sci. Tech. J. 39(1) (Watanabe 등); US 5872387; US 6143632 | 특허·논문 요약 |
| 핀이 좁아질수록 산화막 주입 확률이 커진다는 서술 | 특허 9000536 | 약한 출처. 본문에 "특허 문서에 나올 정도"로만 적음 |

### 채널 길이 변조
| 확인한 내용 | 출처 | 확인 정도 |
|---|---|---|
| 핀치오프 구간 길이, ID가 1/(L−lp)에 비례, λ=1/(|Ep|L), go≈λ·ID, λ∝1/L | MIT 6.720J 29강(del Alamo) | 페이지 열람 |
| ro 식, 얼리 효과와의 유사성, DIBL이 약반전의 대응 효과 | Wikipedia, Channel length modulation | 열람 |
| 드레인 공핍 영역 증가가 원인, 짧은 채널에서 ro 스케일링이 느려짐 | UC Berkeley EECS 240 3강(Niknejad) | 열람 |
| 강반전에서는 속도 포화와 CLM, 약반전에서는 DIBL이 gds를 정함 | EPFL ICECS 2000 논문 | 초록 |
| CLM과 DIBL을 별개 모형 항으로 다룸 | BSIM3v3 매뉴얼 | 목차·본문 일부 |
| go≈λ·ID | MIT 6.6000 강의 노트, KIT 강의, AllAboutCircuits | 열람 |

### 게이트 산화막
| 확인한 내용 | 출처 | 확인 정도 |
|---|---|---|
| 직렬 3단계(기체 수송, 산화막 확산, 표면 반응), B 포물선·B/A 선형 상수, 25 nm 이하 박막 이상, Massoud 보정, 아레니우스 의존성 | Wikipedia, Deal–Grove model | 페이지 열람 |
| Deal & Grove, J. Appl. Phys. 36, 3770 (1965) | 위 문서와 강의 자료의 인용 | DOI(10.1063/1.1713945)는 웹에서 확인하지 못해 본문에 쓰지 않음 |
| 짧은 시간 X=(B/A)t, 긴 시간 X=√(Bt), 30 nm 이하에서 모델 실패, A·B는 맞춤 매개변수 | TU Wien Hollauer·Filipovic·Radi 학위논문 | 본문 열람 |
| 건식 저온 나노미터 산화에서 초기 빠른 성장 | arXiv 1106.3160 | 초록 |
| 산화막 100 nm에서 1.2 nm, 1.2 nm는 원자 5개 층, High-k로 누설 100배 이상 감소 | IEEE Spectrum "The High-k Solution", Intel 2003 보도자료 | 열람 |
| 180 nm 세대부터 질화 산화막으로 붕소 침투 방지, SiON 질소 약 10 at% | Semiconductor Digest; Electrochem. Soc. Interface 2007 가을 | 열람 |
| Intel 45 nm HKMG: 게이트 누설 NMOS 25배 이상, PMOS 1000배 감소 | Intel IEDM 2008 발표 자료(UCSB 소장 사본) | 열람 |
| Intel 22 nm: EOT 0.9 nm, High-k와 금속 게이트 | Auth 등, VLSI 2012 | 열람 |
| TDDB: 결함이 무작위로 생겨 이어지면 파괴, 연성·경성 파괴, 얇을수록 불리 | arXiv 2503.21165; Wikipedia, TDDB; UMD percolation 학위논문; IIT Bombay SISPAD 2023 | 요약 |
| Pb 센터, 포밍 가스 열처리로 수소 부동태화 | TU Wien Entner·Pobegen; NJIT ECS 논문; arXiv 2505.23574; Stanford EE311 | 요약 |
| 증착된 High-k에는 열처리 후에도 약 1% 결합이 남음 | 특허 US 6913961 | 특허 본문(약한 출처) |

### FinFET
| 확인한 내용 | 출처 | 확인 정도 |
|---|---|---|
| FinFET 자기정렬 이중 게이트, 게이트 길이 17 nm 보고 | Hisamoto 등, IEEE TED 47(12), 2320 (2000), DOI 10.1109/16.887014 | 초록 |
| 1998년 최초의 n채널 FinFET(IEDM) | Hisamoto 등, "A folded-channel MOSFET…" | 검색 결과 |
| 몸체 두께가 게이트 길이의 약 1/4 이하 | UC Berkeley 강의(Tsu-Jae King Liu) | 슬라이드 열람 |
| 22 nm 트라이게이트: 핀 폭 8 nm, 높이 34 nm, 핀 피치 60 nm, 스윙 약 70 mV/dec, DIBL 약 50 mV/V, PMOS SiGe | Auth 등, VLSI 2012 | 열람 |
| 14 nm: 핀 폭 8 nm, 피치 42 nm, 높이 42 nm | Intel IDF 2014 슬라이드 | 검색 결과 |
| 유효 폭=2×높이+핀 폭, 평면의 약 2배 | RealWorldTech; TSMC IEDM 2010 발표 | 열람·요약 |
| 폭의 양자화 | 특허 9362178, 7060539, 11881511 | 본문 열람 |
| 핀을 얇게 하면 SCE는 줄지만 이동도 저하 | SemiEngineering "Moving to GAA FETs"; 특허 7407847 | 열람 |

### GAA 나노시트
| 확인한 내용 | 출처 | 확인 정도 |
|---|---|---|
| 시트 두께 약 5 nm, 폭 20~30 nm, 3→4장에서 성능 약 33%, 3~4장이 적정, SRAM 불리 | SemiEngineering, "What designers need to know about GAA" | 페이지 열람(안쪽 스페이서·표면 방위·시트 간격은 다루지 않음) |
| Si/SiGe 적층, 더미 게이트, SiGe 소스·드레인, 안쪽 스페이서, 선택 식각, HfO₂/TiN/W 게이트 | PMC9920338 (DOI 10.3390/nano13030504); MDPI Nanomaterials 14(11), 928; 특허 12520555, 10446664, 10566445 | 요약 |
| SiGe 대 Si 식각 선택비 최대 87, 비플라즈마 기체 식각 | MDPI Nanomaterials 16(12), 716 | 초록 |
| 안쪽 스페이서·시트 간격으로 기생 용량 감소 | imec(SEMI 기사), Barraud 등 IEDM 2017 | 요약 |
| FinFET (110) 측면 vs 나노시트 (100) 윗면 | SemiEngineering "What's different about next-gen transistors"; PMC10892190 | 요약 |
| 삼성 2022년 6월 말 3 nm GAA 양산 시작, 5 nm 대비 전력 45%↓, 성능 23%↑, 면적 16%↓ | 삼성전자 보도자료 | 열람 |
| TSMC N3는 FinFET 유지 | 업계 로드맵 기사 | 요약 |
| 삼성 PDK의 나노시트 폭 4종 | RS DesignSpark | 요약 |
| 인텔 18A RibbonFET + PowerVia 계획 | Tom's Hardware 로드맵 기사 | 요약. 일정 표현은 본문에서 단정하지 않음 |

## 이전 본문에서 고친 오류
- 핫 캐리어: 온도가 오르면 심해진다고 쓴 부분을 삭제하고 낮은 온도에서 더 심하다는 것으로 고쳤다(MacWilliams 등 1997). 채널이 짧을수록 경로가 짧아 심해진다는 설명은 가로 전계가 커지기 때문이라고 바꿨다. High-k가 트랩을 줄이고 FinFET이 핫 캐리어를 줄인다는 단정은 근거를 찾지 못해 뺐다.
- 게이트 산화막: Deal-Grove에서 B와 B/A의 의미를 분명히 하고, A·B가 맞춤 매개변수이며 얇은 막에서는 어긋난다는 점을 추가했다.
- 모든 글에서 표와 `{{term:}}`를 없앴다.

## 웹에서 확인하지 못한 항목
- 기판 전류가 게이트 전압 중간에서 최대가 되는 이유(전자가 적다/전계가 약하다)는 정성적 설명이며 자료에서 직접 확인하지 못했다.
- 핫 캐리어가 여러 번의 충돌로 결합을 끊는다는 서술, NMOS가 전통적으로 더 문제였다는 서술은 검색 요약 수준이다.
- 평면 소자가 채널 도핑으로 SCE를 눌렀고 그 때문에 이동도 저하와 도핑 원자 수 변동으로 문턱 전압 산포가 커졌다는 설명은 일반 지식이다.
- 핀 사이를 절연막으로 채우고 되파내 노출 높이를 정한다는 공정 설명, 핀 사이 ALD 사용은 일반 지식이다.
- 산화막이 안쪽으로 자라며 계면이 원래 표면보다 아래에 놓인다는 설명, 습식이 건식보다 빠른 이유는 일반 지식이다.
- 나노시트 윗면 (100) 때문에 응력 기법을 따로 쓴다는 서술과 CFET 언급은 일반 지식이다.
- 인텔 2나노급(18A) 일정, TSMC N3의 FinFET 유지는 로드맵 기사에 의존하므로 시점이 바뀔 수 있다.
- 그림 속 곡선은 모양을 보이기 위한 개략도이며 실측값이 아니다.
- 영어 번역(data/en/theories.json)은 본문이 바뀌어 낡았다. 다시 만들지 않았다.
