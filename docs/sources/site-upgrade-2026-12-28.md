# 사이트 전체 보완 — 바꾼 것과 출처 기록 (2026-12-28)

## 점검 범위
- 화면 25개, 학습 묶음 19개, 글 144편을 한국어 폰·한국어 데스크톱(다크)·영어 폰(다크)에서 열어 확인
- 문제 301개와 면접 134개는 모두 읽고 틀리거나 겹치는 것을 골라냄. 무료 이론 78편은 문체와 구성으로 추려 초기 문체 11편을 다시 씀 (나머지 67편의 내용을 이번에 한 줄씩 다시 검토한 것은 아님)

## 콘텐츠
| 바꾼 것 | 규모 | 근거 |
|---|---|---|
| 면접 답안 다시 쓰기 | 72개 | 일반 반도체 지식으로 작성. 웹 출처를 하나씩 붙이지는 않음 |
| 면접 직무 질문 추가 | 10개 | 위와 같음 |
| 면접 인성·경험 질문 추가 | 12개 | 답변 예시는 만들어 낸 예시이며 화면에 "(예시)"로 표시 |
| 개념 문제 교체 | 42개 (번호·정답 위치 유지) | 일반 반도체 지식으로 작성. 계산 문제 43개는 값을 다시 계산해 이상 없음 |
| 기본 이론 글 다시 쓰기 | 11편 (한국어·영어) | 아래 표 |

실제 기업 기출이 아니라 연습용으로 만든 질문이다. 게시 뒤에도 운영자 검토가 필요하다.

## 기본 이론 11편의 수치 확인
웹 검색 13회. 모두 검색 결과의 발췌로 맞춰 보았고, 원문 전체를 열어 본 것은 없다.

| 글 | 확인한 내용 | 출처 |
|---|---|---|
| 금속 실리사이드와 콘택 | TiSi₂ 13~20, CoSi₂ 15~20, NiSi 14~20 µΩ·cm | https://technav.ieee.org/topic/silicides/ |
| | 좁은 선폭에서 TiSi₂ 상 변화가 끝나지 않음, CoSi₂의 실리콘 소모 | 미국 특허 7544610, 8101518, 6380057 |
| | NiSi가 고온에서 NiSi₂로 바뀌는 문제 | 미국 특허 6689688, 6998153 |
| 2.5D 인터포저 | HBM3까지 1,024비트, HBM4 2,048비트 (JESD270-4) | https://semiengineering.com/hbm4-elevates-ai-training-performance/ , https://www.allaboutcircuits.com/news/jedec-officially-releases-hbm4-memory-standard |
| | 노광 영역 26 × 33 mm, 약 858 mm² | 미국 특허 8869088, https://semiengineering.com/2-5d-integration-big-chip-or-small-pcb |
| | 이어 찍기와 실리콘 브리지, 유기 인터포저 배선 2 µm | https://community.intel.com/t5/Blogs/Intel-Foundry/Systems-Foundry-for-the-AI-Era/Intel-Foundry-s-Advanced-Packaging-Innovations-Lead-the-Industry/post/1738888 , https://semiengineering.com/physics-limits-interposer-line-lengths |
| TSV 공정 | 지름 5~10 µm, 깊이 50~100 µm, 비아 퍼스트·미들·라스트 | https://technav.ieee.org/topic/through-silicon-vias/ |
| | HBM은 비아 미들, 인터포저의 TSV가 더 큼, 금지 영역 | https://semiengineering.com/tsv-complexity-leads-to-manufacturing-bottleneck/ , https://semiengineering.com/whats-next-for-tsvs |
| 리페어와 리던던시 | DDR4부터의 PPR(sPPR·hPPR), 안티퓨즈 | 미국 특허 12190979, 10825544, 11481294 |
| SRAM 셀 구조 | 베타비, 읽기·쓰기 조건 | 미국 특허 7825437, https://engineering.purdue.edu/~vlsi/ECE559_Fall09/HW/HW6_Solution.pdf |
| | 나비 곡선 속 정사각형의 한 변이 SNM | 미국 특허 7643331 |
| 패키지 종류와 구조 | CSP는 칩 면적의 1.2배 이하 (IPC J-STD-012) | https://technav.ieee.org/topic/chip-scale-packaging/ |
| 플립칩 패키지 | 실리콘 약 2.5~3, 유기 기판 15~20 ppm/℃, 언더필의 역할 | 미국 특허 6367150, 6956165, 7656042 |
| 와이어 본딩 | 칩을 150~300℃로 가열, 볼 형성, 구리선의 환원 기체 | 미국 특허 7989949, 11848258, https://www.wikipedia.org/wiki/Bond_wire |
| 번인 테스트 | 욕조 곡선, 125℃ 예 | 미국 특허 6640323 |
| | MIL-STD-883 160~240시간, 양산은 짧게 | https://averroes.ai/blog/burn-in-test |
| 몰딩 공정 | 금형 175℃, 1~2분 경화, 후경화 | 미국 특허 7612458, 7898094, https://pmc.ncbi.nlm.nih.gov/articles/PMC6416563 |
| | 와이어 스윕, 필러가 많을 때의 점도 | 미국 특허 7829389, 7898094 |
| 에피택시 성장 | 기체별 성장 온도, 수소 베이크 | 미국 특허 7105055, 8753962 |
| | 선택 성장과 SiGe 500~750℃ | 미국 특허 7309660, 11018003, https://pmc.ncbi.nlm.nih.gov/articles/PMC5313396 |

검색으로 따로 확인하지 않고 일반 지식으로 쓴 값: 구리 열팽창 17 ppm/℃, SAC305 녹는점 217℃, 저마늄 격자 차이 4.2%, 필러 비율 70~90%, 패키지 기판의 배선 폭 10 µm 안팎, 와이어 지름 15~25 µm.
계산으로 확인한 값: 16 Gb = 2³⁴ ≈ 1.72 × 10¹⁰, 가속 계수 약 78 (0.7 eV, 55℃ → 125℃), QFP 약 160핀과 BGA 361볼.

## 화면과 구조
- 그림 코드를 `figs.js`(기본 이론)와 `figs-adv.js`(장비·직무·체험)로 분리. 첫 화면에서 받는 코드가 압축 기준 약 894 KB에서 153 KB로 줄어듦
- 영어 그림 문구를 `i18n/en-figs.js`, `i18n/en-figs-adv.js` 로 분리
- 그림 619개를 분리 전후로 비교해 차이 없음을 확인
- 면접 자기 평가, 단어장 검색, 폰에서 그림 크게 보기, 공유 미리보기 이미지, 404 페이지 추가
- 폰 표에서 'QFP' 같은 단어가 중간에 끊기던 것 수정
