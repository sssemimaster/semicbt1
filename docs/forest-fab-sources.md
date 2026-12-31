# 숲속의 반도체공장 설명 출처

게임 `game/forest/index.html`의 건물 설명에 쓴 사실과 출처. 확인일 2026-12-28. 문장은 직접 다시 씀.
생산 시간, 개수, 가격, 동물 직원은 놀이 요소이며 실제 수치가 아님.
건식 50 nm, 습식 300 nm는 색 차이가 잘 보이도록 고른 값. 세정조 세 칸의 액체 색도 구분을 위한 그림이며 실제 용액 색이 아님.
감광막의 주황색, 노광 빛의 보라색, 현상액의 초록색도 구분을 위한 그림. 자외선은 눈에 보이지 않음. 정렬 합격선 6 nm는 놀이용 값이며, 표시 방식만 네모 안에 십자를 맞추는 정렬 표시에서 따옴.
식각 시간, 종점이 오는 시점, 신호 그래프 모양, 단면과 플라즈마의 색은 놀이와 구분을 위한 그림이며 실제 값이 아님.
주입 에너지(10~90 keV)와 합격 범위, 깊이 그림, 격자 그림, 홈 단면의 막 두께, CVD·PVD·ALD 작업 시간은 놀이용 값이며 실제 값이 아님. 실제 라인은 증착·식각·주입을 여러 번 되풀이하고 순서도 제품마다 다름.
첨가제 농도 눈금과 합격 범위, 3초 유지, 마찰 신호 모양과 종점 시점, 배선 홈 단면은 놀이용 값이며 실제 값이 아님. 콘택·캡핑 공정은 작업으로 만들지 않음.
구역 풍경(은행나무 숲, 협곡, 눈 고원, 호수, 온천 마을, 바닷가 항구), 건물 겉모습, 케이블카·썰매·뗏목·손수레·꼬마 기차는 놀이 요소. 실제 공정은 모두 한 클린룸 안에서 이루어지고 웨이퍼는 천장 레일(OHT) 등으로 옮김.
다이싱·본딩·몰딩·출하 검사의 작업 시간, 절단 오차, 점도 곡선의 모양과 채우는 구간, 측정 속도의 수치와 등급 기준(65, 85)은 놀이용이며 실제 값이 아님. 실제로는 웨이퍼 한 장에서 칩이 수백 개 이상 나오지만 게임에서는 같은 개수로 셈. 특허는 검색 결과의 발췌로 확인함.
번인·검사·리페어의 작업 시간, 욕조 곡선과 웨이퍼 맵의 모양, 불량 위치와 비율, 탐침이 더러워지는 시점, 6×6 셀과 여분 2행·2열 문제는 놀이용이며 실제 값이 아님. 번인은 제품에 따라 생략하거나 패키지 뒤에 함.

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
| 도포소 | 스핀 코팅으로 감광액을 얇고 고르게 도포 | 사이트 이론 글 포토레지스트(TH-761ee350) |
| 노란 조명 | 감광막은 자외선과 파란빛에 반응하므로 짧은 파장을 걸러 낸 조명 사용 | https://cleanroomtechnology.com/why-yellow-tinted-glass-walls-are-necessary-in · https://core.ac.uk/download/13720077.pdf · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10465878 |
| 노광탑 | 마스크 무늬를 4분의 1로 축소, 웨이퍼를 한 칸씩 옮겨 반복 노광, 앞 층과의 오버레이 | 사이트 이론 글 노광 공정(TH-3345b97f) · 니콘 노광 장비 제원표(축소 1:4, 오버레이 ArF 액침 2.1 nm 이하, KrF 6 nm 이하) · Newport 스텝 앤 스캔 설명 |
| 노광탑 단계 | 광원 i-line 365 → KrF 248 → ArF 193 nm 순서, 파장이 짧을수록 가는 무늬 | 사이트 이론 글 해상도(TH-d601e628) · 워싱턴대 Dunham 강의 자료 5장(dunham.ece.uw.edu) |
| 현상소 | 포지티브는 빛 받은 곳, 네거티브는 받지 않은 곳이 녹음. 도포와 현상은 트랙이 담당 | 사이트 이론 글 포토 공정 단계별 흐름(TH-fb4b421d) · 텍사스대 엘패소 positive lithography 자료(utep.edu) · 미국 특허 12468224 |
| 식각소 건식 | 이온의 수직 충돌과 라디칼 반응, 방향성 덕분에 곧은 옆면(측벽 보호도 필요) | 사이트 이론 글 건식 식각(TH-bf6c60f4) · 플라즈마 식각(TH-38867) |
| 식각소 습식 | 약액에 담가 녹임, 등방성이라 마스크 아래가 깎임(언더컷), 산화막은 HF·BOE, 선폭이 막 두께보다 가늘면 부적합 | 사이트 이론 글 습식 식각(TH-d61158aa) |
| 종점 검출 | 깎는 막의 부산물이 내는 빛이 막이 사라지면 변함(OES), 과식각 단축. 건식(플라즈마)에서 쓰는 방법 | 사이트 이론 글 건식 식각(TH-bf6c60f4) · 미국 특허 8268181, 6492186 |
| 애싱소 | 식각 뒤 남은 감광막을 산소 플라즈마로 제거, 휘발성 부산물, 이어서 세정 | https://patents.google.com/patent/US6492186B1 · 미국 특허 6547458 · 사이트 이론 글 플라즈마 식각(TH-38867) |
| 이온주입소 | 이온을 가속해 주입, 깊이는 에너지·양은 도즈, 산화막 등이 가림막, 결정 손상 때문에 열처리 필요, 농도 봉우리는 표면 아래 | 사이트 이론 글 이온 주입(TH-8f966f95) · https://inst.eecs.berkeley.edu/~ee143/fa16/lectures/Lecture07-Ion%20Implantation.pdf · 미국 특허 6013566 |
| 열처리로 | 손상 복구와 도펀트 활성화, 주입 직후 도펀트는 대부분 비활성, 열에 의한 확산을 줄이려고 짧은 고온 가열(RTP) | 사이트 이론 글 어닐링과 RTP(TH-c43c6705) · https://archive.nptel.ac.in/content/storage2/courses/117103066/chap3/slides/slide165.htm · https://arxiv.org/abs/cond-mat/0201549 |
| 증착소 CVD | 기체 원료를 표면에서 반응시켜 막 형성, 절연막·폴리실리콘, PVD보다 고른 피복(조건에 따라 다름) | 사이트 이론 글 CVD 공정(TH-a749ea08), 단차 피복성(TH-2c6a2107) · 미국 특허 7601393 |
| 증착소 PVD | 아르곤 이온 스퍼터링, 주로 금속 막, 직진성 때문에 홈 옆면·바닥이 얇고 입구에 오버행 | 사이트 이론 글 PVD 공정(TH-1b001cd2), 단차 피복성(TH-2c6a2107) · 미국 특허 6878402 |
| 증착소 ALD | 두 기체를 번갈아 주입, 자기 제한 반응, 두께는 사이클 수, 고른 피복, 느림 | 사이트 이론 글 ALD 공정(TH-f360b13a) · https://arxiv.org/abs/2309.09375 |
| 배리어·시드실 | 구리가 절연막으로 번지지 않게 막는 Ta/TaN 배리어, 도금 바탕이 되는 구리 시드, PVD 사용, 끊긴 곳이 없어야 함 | 사이트 이론 글 배리어 메탈(TH-262a617f), 구리 다마신(TH-875b276d) |
| 도금소 | 다마신 순서, 웨이퍼를 음극으로 전해도금, 첨가제의 슈퍼필링, 첨가제 소모와 보충, 알맞은 농도 범위 | 사이트 이론 글 구리 다마신(TH-875b276d), ECP 장비(TH-2a6e0341, 공개 부분) · 미국 특허 7678258, 8372258, 6773569 (https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7678258 · /8372258 · /6773569) |
| 연마소 | 슬러리의 화학 작용과 패드 마찰, 구리가 걷히면 마찰 신호 변화(종점), 과연마 때 디싱, 캡핑막 | 사이트 이론 글 웨이퍼 연마(TH-dd4a160d), 구리 다마신(TH-875b276d) · https://patents.google.com/patent/US6293845 · 미국 특허 6106662, 6179688 |
| 번인실 | 스크라이브 라인 시험 패턴의 전기 측정(ET 테스트), 고온·고전압으로 초기 불량 드러내기(번인), 욕조 곡선, 과한 번인의 수명 손실, 웨이퍼·패키지 번인 | 사이트 이론 글 번인 테스트(TH-c222f819) · 미국 특허 9748150, 8476629 |
| 프로브 검사소 | 프로브 카드·테스터 판정, 웨이퍼 맵, DC→기능·AC→리페어→최종 분류 순서, 탐침 오염에 의한 거짓 불량과 세척, 잉크 표시에서 웨이퍼 맵으로 | 사이트 이론 글 EDS 테스트 흐름(TH-cc0d3a71) · https://patents.google.com/patent/US4928002 · https://patents.google.com/patent/US7534655 · 미국 특허 8801869, 8371316 |
| 리페어 공방 | 여분 행·열로 불량 줄 주소 대체, 레이저·전기 퓨즈 기록, 재검사, 수율(양품 칩 비율) | 사이트 이론 글 리페어와 리던던시(TH-9f7d13d4), 수율(TH-a7912602) |
| 다이싱소 | 뒷면 연삭으로 얇게 만들기, 절단선을 따라 다이아몬드 날·레이저로 분리, 얇게 간 두께의 예(100 µm 이하) | 사이트 이론 글 웨이퍼 백그라인딩과 다이싱(TH-06f971c7) · 미국 특허 7824932, 8574933 |
| 본딩소 | 볼 형성·1차·루프·2차 본딩, 열·힘·초음파, 선 지름 15~25 µm, 플립칩의 범프·리플로우 자기 정렬·언더필 | 사이트 이론 글 와이어 본딩(TH-d25be160), 플립칩 패키지(TH-d2cc8f76) · 미국 특허 10195685, 9704797, 6121689, 6518677 |
| 몰딩소 | EMC로 감싸 보호, 가열 때 점도가 내려갔다 다시 오름, 채우는 때와 속도에 따른 와이어 쏠림·빈틈 | 사이트 이론 글 몰딩 공정(TH-dfd15a32) · 미국 특허 5965078, 5888443, 7829389 |
| 출하 검사소 | 자른 뒤의 최종 검사와 등급 분류, 패키지의 역할과 종류 | 사이트 이론 글 패키지 종류와 구조(TH-e1657ca9) · 미국 특허 11919046, 6563223 |

## 칩 설계소

확인일 2026-12-31. 점수, 감점 폭, 별 기준, 수율 식의 상수, 웨이퍼당 칩 개수, 제품 주문은 모두 놀이용 값이며 실제 수치가 아님. 블록 배치 규칙은 실제 설계의 원칙 일부만 단순화함.

| 사용한 내용 | 출처 |
|---|---|
| 배치(플로어플랜)에서 배선 길이와 열 균형을 함께 봄, 입출력 패드는 다이 가장자리 | [Wikipedia: Floorplan (microelectronics)](https://en.wikipedia.org/wiki/Floorplan_(microelectronics)) · [Bar-Ilan 대학 강의 자료](https://www.eng.biu.ac.il/temanad/files/2018/12/Lecture-6-Import-Design-and-Floorplan.pdf) |
| 아날로그 블록은 디지털 잡음에 약해 거리를 둠 | [AnySilicon: SoC floorplan](https://anysilicon.com/soc-floorplan/) · [Semiconductor Engineering](https://semiengineering.com/the-ultimate-shift-left-2) |
| 다이가 작을수록 웨이퍼에서 많이 나오고, 수율은 다이 면적과 결함 밀도에 따름 | [Intel: 반도체 용어 설명](https://www.intel.com/content/www/us/en/newsroom/tech101/explaining-common-chip-terms.html) · [IEEE Technology Navigator](https://technav.ieee.org/topic/integrated-circuit-yield/) · [WPI 강의 자료](https://users.wpi.edu/~mcneill/handouts/iceconomics.pdf) |

## 숲 생활 (낚시·채집·도감)

- 확인일 2026-12-31. 외부 자료를 가져오지 않음.
- 물고기와 채집물의 사는 곳·나타나는 비중·값·크기·힘은 게임을 위해 정한 값이며 실제 생태 자료가 아님.
- 도감의 한 줄 소개는 게임용 문구.
- 친구의 부탁·편지·꾸미기 소품과 값, 마음 수는 게임을 위해 정한 것. 편지에 비친 공정 이야기(도포·도금 등)는 위 각 공정 절의 출처와 같은 범위이며 새로 가져온 자료 없음.

## 그림·소리·글꼴

- 그림: `scripts/forest/`의 코드로 직접 그림. 외부 그림 사용 없음.
- 음악·효과음: 브라우저에서 바로 합성. 외부 음원 사용 없음.
- 글꼴: 갈무리11, 갈무리11 Bold (SIL Open Font License 1.1, npm galmuri). 로고 글자는 블랙 한 산스와 베이글 팻 원(각 SIL Open Font License 1.1, npm @fontsource)의 윤곽을 도트로 옮긴 그림. 게임에 쓰는 글자만 추려 넣음.
