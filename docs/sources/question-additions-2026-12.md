# 이론 연결 문제 추가 (2026-12) — 근거와 출처

무료 이론 가운데 연결 문제가 3개 미만이던 18개 이론에 문제 34개를 추가했다.
새 문제는 `data/draft_questions.json`(검수 대기열)에만 들어 있다. 관리자 화면의 "시험 등재"로 승인해야 사이트에 나온다.

## 구조 변경
- `data/questions.json` 항목에 `extra: true` 를 달면 그 문제는 **문제 풀이에서만** 나온다.
- 이론 끝의 "실전 문제"(`matchItems`), 오늘의 경로 문제(`pathQuestions`), 폴더 단위 풀기(`folderPool`)에서는 빠진다.
- 이번 추가분은 이론당 3문제를 채우는 용도라 `extra` 를 달지 않았다. 앞으로 3문제를 넘기는 문제를 추가할 때 `extra: true` 를 붙인다.

## 추가한 문제 수
| 이론 | 추가 |
| --- | --- |
| 핫 캐리어 효과 | 1 |
| 패키지 종류와 구조 | 1 |
| CMOS 인버터 한 개를 8대 공정으로 만들어 보기 | 3 |
| High-k/Metal Gate | 1 |
| 하이브리드 본딩 | 1 |
| 번인 테스트 | 1 |
| NAND 플래시 구조 | 1 |
| 패키지 열 방출 | 1 |
| 에너지 밴드 | 1 |
| 노광 공정 | 2 |
| 건식 산화 | 2 |
| 에피택시 성장 | 1 |
| DRAM 동작 원리 | 3 |
| EDS 테스트 흐름 | 3 |
| PN 접합 | 3 |
| 페르미 준위 | 3 |
| 플라즈마 식각 | 3 |
| 반도체 종류와 산업 구조 한눈에 보기 | 3 |
| **합계** | **34** |

제외: 심화 이론 66개(유료 본문이라 무료 문제에 답과 해설이 새어 나갈 수 있음), 본문이 비어 숨겨 둔 12개.

## 검증 방식
- 생성기와 같은 규칙(`check_quiz_item`: 부정형 금지, 극단어 금지, 정답이 가장 길지 않을 것, 해설 길이, 평서체)을 34개 모두 통과했다.
- 이론 본문의 의심스러운 문장(핫 캐리어의 채널 길이 설명, BGA 열 방출, 하이브리드 본딩의 냉각 시스템 등)은 문제에 쓰지 않았다.

## 웹으로 확인한 사실 (2026-12-21, 검색 6건, 결과 약 60건)
| 주제 | 확인한 내용 | 출처 |
| --- | --- | --- |
| 하이브리드 본딩 | 솔더 접합은 피치가 30 µm 아래로 줄면 범프 브리징이 생기고, 하이브리드 본딩은 솔더·언더필이 없다 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11088101 , https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12733531 , https://link.springer.com/article/10.1007/s44275-025-00036-1 |
| NAND/NOR | NAND는 셀을 직렬로 이어 집적도가 높고 셀 전류가 작다. NOR는 셀마다 접점이 필요하다 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6797570 , https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8716138 |
| 열산화 | 얇은 막은 표면 반응이, 두꺼운 막은 산화제 확산이 속도를 정한다(딜-그로브, x≈√(Bt)) | https://www.iue.tuwien.ac.at/phd/hollauer/node16.html , https://arxiv.org/pdf/1106.4289 |
| DRAM | 읽기는 파괴 읽기이며 전하 공유 뒤 센스 앰프가 값을 복원한다. 셀은 누설로 전하를 잃어 리프레시가 필요하다 | https://arxiv.org/pdf/1807.05102 , https://arxiv.org/pdf/2204.10387 , https://www.pdl.cmu.edu/ftp/NVM/dram-retention_isca13.pdf |
| 폴리실리콘 식각 | 염소·브롬계 식각이 불소계보다 폴리/산화막 선택비가 높다 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6299788 , https://patents.justia.com/patent/5242536 |
| 번인 | 고온·고전압 가속 조건에서 초기 고장(욕조 곡선 앞부분)을 걸러 낸다 | https://technav.ieee.org/topic/burn-in/ , https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6215324 |

## 이번 세션에서 웹으로 확인하지 못한 문제
아래 문제는 교과서 수준의 일반 지식에 근거했고 이번에 출처를 찾아 대조하지 않았다. 검수 때 사람이 한 번 더 봐 주길 바란다.
- 핫 캐리어(전계), High-k(EOT), 에너지 밴드, 페르미 준위, PN 접합(공핍층·역방향·온도)
- 노광(레일리 해상도·초점 심도 식), 에피택시 전처리, 패키지 CSP·TIM
- 플라즈마 식각의 압력·라디칼/이온 역할, STI 홈 채우기
- EDS 흐름·리페어, 팹리스·메모리/시스템 반도체 구분
