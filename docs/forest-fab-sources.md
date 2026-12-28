# 숲속의 반도체공장 설명 출처

게임 `game/forest/index.html`의 건물 설명에 쓴 사실과 출처. 확인일 2026-12-28. 문장은 직접 다시 씀.
생산 시간, 개수, 가격, 동물 직원은 놀이 요소이며 실제 수치가 아님.
건식 50 nm, 습식 300 nm는 색 차이가 잘 보이도록 고른 값. 세정조 세 칸의 액체 색도 구분을 위한 그림이며 실제 용액 색이 아님.

| 건물 | 사용한 내용 | 출처 |
|---|---|---|
| 규석 채석장 | 규석과 탄소를 전기로에서 가열, 금속급 실리콘 순도 약 98~99% | https://en.wikichip.org/wiki/metallurgical-grade_silicon · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9242867 |
| 정제소 | 삼염화실란으로 바꿔 증류, 가열한 실리콘 봉에 석출(지멘스법), 전자용 순도 9N | https://www.tf.uni-kiel.de/matwis/amat/semitech_en/kap_4/backbone/r4_1_2.html · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11242252 |
| 잉곳 성장탑 | 녹는점 약 1,414 ℃, 씨결정, 회전하며 끌어 올리기 | 사이트 이론 글 초크랄스키 공정(TH-3f354574) |
| 웨이퍼 공방 | 와이어 쏘 절단과 연마, 300 mm 웨이퍼 두께 775 µm | https://en.wikichip.org/wiki/wafer_size · 사이트 이론 글 실리콘 잉곳(TH-6aca4a19) |
| 성장탑 단계 | 지름 150 → 200 → 300 mm 순서 | https://en.wikichip.org/wiki/wafer_size |
| 세정소 | 산화 같은 고온 공정 전에 하는 RCA 세정, SC-1은 유기물·파티클, SC-2는 금속 이온, 초순수 헹굼 | 사이트 이론 글 웨이퍼 세정(TH-dee783f5) · https://www.wikipedia.com/wiki/RCA_clean · https://lnf-wiki.eecs.umich.edu/wiki/RCA_Clean |
| 산화로 구조 | 수직로, 석영 보트에 웨이퍼를 여러 장 쌓아 아래에서 넣음 | https://patents.google.com/patent/US6241822 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7575431 |
| 건식 산화 | 산소 사용, 느리지만 치밀, 게이트 산화막 | 사이트 이론 글 건식 산화(TH-170e1b81) · https://www.utep.edu/engineering/nanomil/Processes/oxidation_basics.html · https://archive.nptel.ac.in/content/storage2/courses/117103066/chap3/slides/slide51.htm |
| 습식 산화 | 수증기 사용, 산화막에 녹는 산화제가 많아 빠름, 두꺼운 막 | 사이트 이론 글 습식 산화(TH-131b1f3a) · https://archive.nptel.ac.in/content/storage2/courses/117103066/chap3/slides/slide51.htm |
| 산화막 색 | 두께에 따른 간섭색 순서. 50 nm 황갈색, 70 갈색, 100 자주색, 120 군청, 150 하늘색, 200 연한 금색, 250 주황, 270 적자색, 300 청보라 | https://www.globalsino.com/EM/page2075.html · https://roguevalleymicrodevices.com/thermal-oxide-color-chart/ · 원자료 Pliskin·Conrad, IBM J. Res. Dev. 8, 43 (1964) |
| 산화막 성장 곡선 | 딜-그로브 모델 식 x² + Ax = Bt 의 모양만 사용 | 사이트 이론 글 게이트 산화막(TH-c23a5bb2) |

## 그림·소리·글꼴

- 그림: `scripts/forest/`의 코드로 직접 그림. 외부 그림 사용 없음.
- 음악·효과음: 브라우저에서 바로 합성. 외부 음원 사용 없음.
- 글꼴: 주아, 도현, 베이글 팻 원 (각 SIL Open Font License 1.1, npm @fontsource 6.0.0). 게임에 쓰는 글자만 추려 넣음.
