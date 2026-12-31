# 전공 로드맵 개편 자료 출처 (2026-12-31)

과목 91개(전공 10개가 함께 씀)에 핵심 개념 274개, 대표 그림 91개, 헷갈리기 쉬운 점 74개, 전공별 준비 가이드 10편을 추가했다. 데이터는 `data/track.json`.

## 어떻게 썼나

- 개념 설명과 그림은 학부 교과서 수준의 일반 지식으로 새로 썼다. 문장이나 그림을 옮겨 오지 않았다.
- 아래 표의 항목만 외부 자료의 검색 결과 발췌와 대조했다. 원문 전체를 정독한 것은 아니다. 나머지 개념은 개별 문헌과 하나씩 대조하지 않았다.
- 그래프는 모양을 보여 주는 개형이다. 막대그래프의 수치만 실제 값이다.
- 전공 교수나 현직자의 검수는 받지 않았다.

## 과목 배치

| 확인한 내용 | 자료 |
|---|---|
| 화공양론·물리화학 2학년, 반응공학 3학년 1학기 배치 | 서울과학기술대 화공생명공학과 2025·2026 교육과정 https://seoultech.ac.kr/storage/www/ckfinder/files/D6390C4A89C84B96A5DEF778A4AC5F68.pdf , https://www.seoultech.ac.kr/storage/www/ckfinder/files/C606E1B3964E406A8D136534A6E9F27D.pdf |
| 화학공학 공통 과목 구성 | 국내·외 대학 화학공학 유관학과 교육과정 분석(2018) https://www.koreascience.or.kr/article/JAKO201810263415193.pdf |
| 신소재 과목 구성(재료열역학, 상변태, 전자재료, 박막) | 영남대 https://www.yu.ac.kr/abeekcenter/program/mse.do , 서울대 재료공학부 https://mse.snu.ac.kr/wp-content/uploads/2025/08/재료공학부-공학인증-이수기준2025.pdf , 인하대 2022 이수체계도 |

나머지 8개 전공의 학기 배치는 이번에 바꾸지 않았다.

## 대조한 개념

| 개념 | 자료 |
|---|---|
| CVD의 반응 지배·물질전달 지배 구간 | https://www.sfu.ca/~gchapman/e495/e495l10l.pdf , https://archive.nptel.ac.in/content/storage2/courses/103106075/Courses/3_3_3.html , MIT OCW 6.774 강의록, https://www.mks.com/n/cvd-physics |
| 파셴 곡선(압력×간격, 최솟값) | https://w3.pppl.gov/scied/docs/Paschens_law.pdf , https://arxiv.org/pdf/1404.0918 |
| 박막 성장 방식(FM·VW·SK)과 표면 에너지 조건 | https://www.tf.uni-kiel.de/matwis/amat/semitech_en/kap_3/backbone/r3_3_2.html , https://infoscience.epfl.ch/record/135795/files/2001_Brune_EN.pdf |
| 리틀의 법칙, 가동률과 대기 시간 | https://www.semi.org/en/blogs/where-fab-cycle-time-really-goes-scheduling-around-the-bottleneck-tools-in-high-mix-wafer-fabs , INFICON FabTime 튜토리얼 |
| 편석 계수(붕소 약 0.8, 인 약 0.35) | 미국 특허 11326270, 10273597, https://www.osti.gov/biblio/6453972 |
| 화학 증폭형 감광액의 산 촉매 반응과 확산 | https://www.nist.gov/publications/deprotection-reaction-front-profile-model-193-nm-methacrylate-based-chemically |
| 구리 도금의 바닥부터 채우기와 첨가제 | https://www.nist.gov/node/719666 , https://iopscience.iop.org/article/10.1149/2.0261606jes |
| 열팽창 차이, 솔더 피로, 언더필 | https://ansys.com/blog/enhancing-solder-joint-reliability-with-underfill , 미국 특허 6956165 |

## 잘 맞는 직무

`data/majors.json`의 기존 연결을 그대로 쓴다. 근거는 `career-map-2026-12-30.md`.

## 이용권 전환 (같은 날)

`data/track.json` 에는 맛보기(전공별 '먼저 볼 개념'과 일부 과목의 '헷갈리기 쉬운 점')만 전문을 남기고, 나머지 개념은 이름·뜻·식까지 지워 id 만 남겼다. 원본은 비공개 저장소 `semicbt-api` 의 `premium-track/track.json` 에 있다. 내용과 위의 대조 범위는 그대로이며 새로 가져온 자료는 없다.

## '쓰임' 심화 (같은 날)

과목 91개에 장비·현장 3개, 문제 상황 3개, 직무 2개씩 모두 728개 항목을 두 언어로 추가했다.

- 학부 교과서·공정 실무의 일반 지식으로 새로 썼다. 문장을 옮겨 오지 않았고 회사별 정보는 넣지 않았다.
- 아래 6개 주제만 외부 자료의 검색 결과 발췌와 대조했다. 원문 전체를 정독한 것은 아니다. 나머지 항목은 개별 문헌과 대조하지 않았고, 현직자 검수도 받지 않았다.

| 확인한 내용 | 자료 |
|---|---|
| 불산 노출은 통증이 늦을 수 있고 칼슘 글루코네이트를 바른 뒤 진료 | https://UIdaho.edu/sci/chem/lab-safety/first-aid/hydrofluoric-acid-exposure , https://www.rch.org.au/clinicalguide/guideline_index/Hydrofluoric_acid_exposure/ |
| 도금한 구리의 상온 결정립 성장과 저항 감소 | 미국 특허 7204924, https://ir.lib.nycu.edu.tw/bitstream/11536/32127/1/000282915100067.pdf |
| 화학 증폭형 감광액의 T자 형상과 공기 중 아민 | 미국 특허 7179581, https://www.nist.gov/node/712601 |
| 좁은 배선의 저항 증가와 Ru·Mo 후보 | https://arxiv.org/abs/1712.03859 , https://dspace.kaist.ac.kr/handle/10203/295421 |
| 알루미늄 스파이킹과 장벽층 | 미국 특허 7524749, 5421974 |
| 플라즈마 공정의 안테나 효과 | https://en.wikipedia.org/wiki/Antenna_effect , 미국 특허 5998299 |

무료·이용권 경계는 개념 해설과 같다. 전공별 첫 '먼저 볼 개념'이 속한 과목 9개만 공개하고, 나머지는 개수만 보여 준다. 기존 '쓰임' 항목은 그대로 무료다.
