# 면접 문항 추가 근거 (2026-12-29)

## 추가한 것

- 인성·경험 10문항 (12 → 22)
- 직무 실무 18문항 신설 (설비·현장 6, 품질·분석 6, 설계 6)
- 전체 156 → 184문항, 한국어·영어

## 주제를 고를 때 본 자료

검색 3번으로 나온 취업 사이트의 면접 후기·예상 질문 글을 읽고 주제만 참고. 질문과 답변 문장은 가져오지 않고 새로 작성. 공식 기출이 아닌 2차 자료.

| 자료 | 본 내용 |
| --- | --- |
| https://www.jobplanet.co.kr/contents/news-8235 | SK하이닉스 면접 예상 질문, 인재상(패기·VWBE) |
| https://www.jobplanet.co.kr/contents/news-8503 | 새 기술을 빠르게 익힌 경험, 다른 관점을 받아들인 경험 |
| https://www.jobplanet.co.kr/contents/news-8364 | 생산·제조 직군의 안전·납기 판단 질문 |
| https://www.comento.kr/job-questions/삼성전자/모든직무/삼성전자ds_인턴%20면접-626359 | 자기소개서 기반 경험 검증 비중 |
| https://people.incruit.com/community/bbsintvview.asp?BdNo=103&cmmno=19077 | 인성 면접 비중, 최근 이슈 질문 |

## 답변 내용

- 인성 답변은 가상의 예시. 실제 인물의 경험이 아님
- 직무 답변은 새로 작성한 뒤 아래 자료와 주제별로 대조함. 자료 문장은 옮기지 않음
- 유료 심화 글의 본문은 사용하지 않음
- 인성·경험과 직무 실무의 질문·답안 원본은 비공개 서버 저장소에 두고, 이 저장소에는 번호·분류만 둠

## 직무 답변 대조 자료 (2026-12-29 검색)

검색 결과의 요약·발췌를 읽고 대조. 원문 전체를 정독한 것은 아님.

| 주제 | 자료 |
| --- | --- |
| 관리 한계와 규격 한계 | https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/capability-analysis/supporting-topics/basics/specification-limits/ |
| Cp·Cpk | https://itl.nist.gov/div898/handbook/pmc/section1/pmc16.htm |
| 반복성·재현성·치우침 | https://itl.nist.gov/div898/handbook/mpc/section4/mpc4.htm |
| 8D와 임시 봉쇄 | https://asq.org/quality-resources/eight-disciplines-8d |
| 압력 상승 곡선, 누설·아웃개싱 | https://normandale.edu/academics/degrees-certificates/vacuum-and-thin-film-technology/articles/rate-of-rise-curves-as-a-diagnostic-tool.html |
| 챔버 시즈닝 | 미국 특허 7067432, 12032355 |
| 특수가스 | https://portal.kosha.or.kr/openapi/v1/file/down/FL00015884118/3 (KOSHA GUIDE P-12-2012) |
| 장비 안전 인터락 | https://www.semi.org/en/standards-watch-2022-June/safety-interlock-design-systems-in-semi-s2 |
| 공통점 분석 | https://www.informs-sim.org/wsc12papers/includes/files/inv222.pdf |
| 클록 도메인 교차 | https://web.stanford.edu/class/ee183/handouts/synchronization_pres.pdf |
| 셋업·홀드 | https://docs.amd.com/r/en-US/ug906-vivado-design-analysis/Determining-if-Hold-Fixing-is-Negatively-Impacting-the-Design |
| 코드·기능 커버리지 | https://dvcon-proceedings.org/wp-content/uploads/lies-damned-lies-and-coverage.pdf |
| 저전력 설계 | https://synopsys.com/glossary/what-is-low-power-design.html |
| DRC·LVS | https://www.allaboutcircuits.com/TEXTBOOK/designing-analog-chips/layout/drc-and-lvs/ |
| 스캔·ATPG | 미국 특허 10963612 |

파티클 증가 접근, 알람 대응 순서, PM 복귀 점검 순서는 일반적인 현장 절차를 정리한 것으로, 문항 전체를 뒷받침하는 단일 문헌은 없음.

## 대조 뒤 고친 곳

- 8D: 임시 봉쇄를 재현 시험보다 앞으로
- 영향 범위 좁히기: 간헐적 이상에는 중간 표본 방식이 통하지 않는다는 조건 추가
- Gauge R&R: 반복성과 재현성 구분
- 압력 상승: 내부에 갇힌 기체 언급 추가
- 비동기 FIFO(주소 → 읽기·쓰기 포인터), 스캔(한두 클록), 전압 효과 표현

## 직무 실무 12문항 추가 (공정 6 · 설비 3 · 테스트·패키지 3)

질문·답안 원문은 비공개 저장소에 두고, 여기에는 주제와 확인에 쓴 자료만 적는다. 면접 기출을 옮긴 것이 아니라 직접 쓴 문항이다. 답안의 일반적인 공학 설명 가운데 아래 자료에 직접 적혀 있지 않은 부분은 교과 지식에 따른 서술이다.

| 주제 | 확인한 내용 | 자료 |
|---|---|---|
| 식각 후 CD 이탈 | ADI·AEI와 식각 편차의 정의 | 미국 특허 7306746, 8255838, 7319067 |
| 웨이퍼 내 균일도 | 가스 중앙·가장자리 분배, 온도 구역, 포커스 링 침식 | https://sst.semiconductor-digest.com/2016/08/evolution-of-across-wafer-uniformity-control-in-plasma-etch/ , https://par.nsf.gov/servlets/purl/10337227 , 미국 특허 12027345 |
| 웨이퍼 맵 패턴 | 패턴 분류와 패턴별 원인 후보 | https://arxiv.org/pdf/2303.11632 , https://arxiv.org/pdf/2006.13824 |
| 실험계획법(DOE) | 요인 설계, 무작위화, 중심점의 목적 | https://itl.nist.gov/div898/handbook/pri/section7/pri7.htm , https://itl.nist.gov/div898/handbook/pri/section3/pri337.htm |
| 노광 공정 윈도우 | FEM, Bossung 곡선, 초점 심도·노광 여유 | https://www.iue.tuwien.ac.at/phd/kirchauer/node41.html , 미국 특허 10101674, 7642019 |
| CMP 디싱·에로전 | 정의, 패턴 밀도 의존, 더미 패턴 | 미국 특허 7774726, 7380220 |
| RF 반사파 | 정합기, 챔버 증착의 영향, 더미 로드 | https://mtl.mit.edu/pipermail/labnetwork/2013-May/000915.html , 미국 특허 10854427 |
| ESC 헬륨 누설 | 뒷면 냉각, 실링 면, 뒷면 이물 | 미국 특허 11260498, 6628503 , https://mtl.mit.edu/pipermail/labnetwork/2018-February/003009.html |
| 장비 지표 (MTBF·MTTR) | SEMI E10·E79의 지표 체계 | https://store-us.semi.org/products/e01000-semi-e10-specification-for-definition-and-measurement-of-equipment-reliability-availability-and-maintainability-ram-and-utilization , https://semi.org/en/products-services/standards/step/equipment-performance-metrics |
| 프로브 테스트 수율 | 접촉 저항, 세정, 재검사 | https://semiengineering.com/managing-wafer-retest , https://semiengineering.com/cleaning-up-during-ic-test |
| 패키지 휨 | 열팽창 차이, 충전재와 점도 | https://semiengineering.com/controlling-warpage-in-advanced-packages , 미국 특허 10269771 |
| 신뢰성 가속 시험 | HTOL·온도 사이클·HAST가 거는 스트레스 | https://www.ti.com/quality-reliability/reliability/testing.html , https://ti.com/support-quality/reliability/reliability-testing.html |

## 34문항 추가 (기초 5 · 소자 6 · 8대 공정 8 · 첨단 3 · 직무 실무 5 · 인성·경험 7)

### 질문 주제를 고른 근거

국내 반도체 면접 후기·멘토 답변·취업 준비 글에서 반복해 나온 주제와 기존 196문항을 비교해 빠진 것을 골랐다. 일부 글은 취업 준비 업체나 모음 사이트의 것이라 실제 출제 여부를 확인할 수 없다. 문항과 답안은 원문을 옮기지 않고 직접 썼다.

- 후기·답변: https://www.catch.co.kr/News/RecruitNews/296883 , https://www.catch.co.kr/News/RecruitNews/296934 , https://community.linkareer.com/employment_data/5861567 , https://community.linkareer.com/employment_data/4198205 , https://community.linkareer.com/employment_data/5013893 , https://community.linkareer.com/mentor-qna/4218198
- 그 밖: comento.kr 의 삼성전자 공정·설비기술, SK하이닉스 양산기술 질문답변, saramin·jobkorea 의 DB하이텍 면접 후기, ecareer.co.kr, gooinjob.com, ohmyinterview.work, jobplanet.co.kr, Glassdoor(Applied Materials, Micron)

### 사실 확인에 쓴 자료

검색 결과에 보이는 부분으로 확인했다. 표에 없는 문항(에너지 밴드, 도핑, PN 접합, 항복, 접촉, 누설, 핀치오프, CMOS, BJT, NAND 비트 수, 진공, 플라즈마, CMP, 확산, 장비 정비·매칭·판단·균일도)은 교과 지식에 따른 서술이며 별도 문헌 대조를 하지 않았다. 인성·경험의 답변 예시는 지어낸 예시임을 (예시)로 표시했다.

| 주제 | 확인한 내용 | 자료 |
|---|---|---|
| MR-MUF·TC-NCF | 접합 방식, 방열·생산성·휨의 차이 | https://news.skhynix.com/en/?p=1917 , https://wccftech.com/sk-hynix-advanced-packaging-technologies-intel-emib-next-gen-hbm-memory/ |
| LPCVD·PECVD | 에너지원, 온도, 막 속 수소, 단차 피복성 | https://inst.eecs.berkeley.edu/~ee143/sp10/lectures/Lec12m.FilmDeposition.pdf , https://ece.umd.edu/class/enee416/GroupActivities/LPCVD-PECVD%20Presentation.pdf , 미국 특허 6500772, 5013690 |
| CCP·ICP | 밀도·이온 에너지와 독립 조절, 식각 대상 | 미국 특허 9287096, 9607853, 7771562 , https://arxiv.org/pdf/2311.00715 |
| 채널링 | 7도 기울임, 산화막 통과, 선비정질화, 그림자 효과 | https://inst.eecs.berkeley.edu/~ee143/fa16/lectures/Lecture07-Ion%20Implantation.pdf , 미국 특허 6777251, 4877962 |
| 정재파·PEB | 정재파 원인, PEB와 BARC | 미국 특허 6998226, 7070911 |
| CTF | 저장층 재료와 장단점 | https://www.techtarget.com/searchstorage/tip/Charge-trap-technology-advantages-for-3D-NAND-flash-drives , https://en.wikipedia.org/wiki/Charge_trap_flash |
| CXL | PCIe 기반, 장치 유형, 확장·풀링 | https://lenovopress.lenovo.com/lp2146.pdf , https://semiconductor.samsung.com/newsroom/tech-blog/expanding-the-limits-of-memory-bandwidth-and-density-samsungs-cxl-dram-memory-expander/ , https://arxiv.org/pdf/2306.11227 |
| FDC·APC | 정의와 센서 데이터 감시 | 미국 특허 7477960, 7010382, 5859964 |
| EUV | 파장, 반사 광학계, 진공, 확률적 결함 | https://en.wikipedia.org/wiki/Extreme_ultraviolet_lithography , https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12695894/ |
