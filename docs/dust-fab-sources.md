# Dust of Mind(옛 이름: 먼지에 묻힌 팹) 참고 자료와 출처

게임 `game/dust/index.html`(원본 `scripts/dust/game.html`)을 만들며 참고한 자료. 확인일 2026-12-29 ~ 2026-12-30. 문장은 직접 다시 씀.
보스, 정화 웨이퍼, 근무 상황, 수율 수치, 이야기 속 메일·채팅·자기소개서는 모두 지어낸 내용이며 실제 인물·회사와 관계없음.
구역의 방 구조, 조명 색, 감광액·플라즈마의 색, 보스의 약점은 놀이 요소이며 실제 설비와 다름.

## 연출 참고

| 무엇 | 사용한 내용 | 출처 |
|---|---|---|
| 타이탄 소울 설계 글 | 조용한 이동과 전투의 대비, 정해진 공격 방식, 체력 막대보다 약점이 드러나는 순간 | https://gamedeveloper.com/design/game-design-deep-dive-one-hit-kills-in-i-titan-souls-i- |
| 타이탄 소울 보스 공략 | 보스가 스스로의 공격으로 약점을 드러내는 방식의 예 | https://www.gamerevolution.com/?p=67599 |
| 영화 에이리언(1979) 해설 | 도입부에서 빈 공간을 천천히 훑고, 정체를 늦게 드러내 긴장을 키우는 방식 | https://www.deepfocusreview.com/definitives/alien · https://www.bfi.org.uk/features/alien-40-ridley-scott-sigourney-weaver |
| 8번 출구 해설 | 늘 보던 장소의 작은 변화를 알아차리게 해 불안을 만드는 방식, CCTV 관찰 게임의 흐름 | https://adrianhon.substack.com/p/the-exit-8 · https://www.gameindustry.com/?p=155086 |
| 투 더 문 해설 | 한 사람의 지난 일을 시점을 옮겨 가며 보여 주고, 앞에서 본 사물의 뜻을 뒤에서 알게 하는 구성 | https://nintendowire.com/news/2020/01/15/review-to-the-moon-on-switch/ · https://www.gamespot.com/to-the-moon/reviews/to-the-moon-review-6346555/ |
| 셀레스트 서사 해설 | 이겨야 할 상대가 자신의 일부이고, 쓰러뜨리는 대신 받아들이는 결말 | https://media.gdcvault.com/gdc2023/GNR/Will+Farhat+Game+Narrative+Review.pdf · https://issuu.com/levelstorymag/docs/005_-_celeste_final/15 |
| 오모리 서사 해설 | 숨긴 사실을 작은 단서로 먼저 보여 주고, 마지막 싸움이 자신과의 싸움이 되는 구성 | https://media.gdcvault.com/gdc2024/GNR/Papers/PhamKelsey_UniversityOfSiliconValley_GNR2024.pdf · https://media.gdcvault.com/gdc2024/GNR/Papers/Douglas+Kuras+-+Game+Narrative+Review+-+OMORI.pdf |

마지막 이야기의 인물, 사건, 대사는 직접 씀. 위 세 게임은 검색 결과의 발췌와 해설로 구성 방식만 참고했고, 장면이나 문장은 쓰지 않음. (2026-12-30 확인)

그림, 배경음악 악보, 보스 디자인, 이야기는 새로 만든 것이며(소리에 쓴 녹음은 아래 표) 위 게임의 그림이나 소리는 쓰지 않음. 실제 플레이 영상은 보지 않음.

## 설정에 쓴 사실

| 장면 | 사용한 내용 | 출처 |
|---|---|---|
| 통합관제실 | 전력·용수·공조·가스 설비를 한곳에서 감시하는 시설 감시 제어(FMCS) | https://www.rockwellautomation.com/en-dk/industries/semiconductor.html |
| 통합관제실 | 가스 누출 상시 감지 | https://www.honeywell.com/us/en/insights/articles/gas-detection-for-semiconductor-manufacturing-plants |
| 제전봉 | 정전기로 달라붙는 입자를 이온으로 중화해 막는 바형 제전기 | https://www.keyence.com/products/static/applications/foreign-particle-adhesion.jsp · https://www.terrauniversal.com/blog/grounding-isnt-enough-static-control |
| 포토실 | 노란 조명, 노광·현상 순서, 스핀 코팅, 빛을 받아 성질이 바뀌는 감광액 | `docs/forest-fab-sources.md`의 도포소·노란 조명·노광탑 항목 |
| 식각실 | 고주파 13.56 MHz, 가스 분사판(샤워헤드)과 전극 사이의 플라즈마 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9484190 · https://patents.google.com/patent/US4579618 |
| 배선실 | 절연막에 홈을 파고 구리를 채우는 다마신 배선, 구리 배선의 일렉트로마이그레이션 | https://en.wikipedia.org/wiki/Copper_interconnects · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6010960 |
| CMP실 | 회전하는 판 위의 연마 패드, 웨이퍼를 눌러 붙이는 헤드, 패드에 공급되는 연마액, 다이아몬드 원판으로 패드를 고르는 컨디셔너 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6821190 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12293917 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7025663 |
| 검사실 | 탐침 카드의 바늘을 칩 접점에 대어 전기적으로 검사, 칩별 합격·불합격을 웨이퍼 지도에 기록, 불합격 칩에 잉크 점 표시 | https://en.wikipedia.org/wiki/Wafer_testing · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6021380 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10620236 |

특허는 검색 결과의 발췌로 확인함. 감광액이 빛을 받아 단단해지는 것은 네거티브 감광액의 성질이며, 게임에서는 굳는 모습을 과장함. 배선실의 뱀이 지나간 홈에 구리가 남는 것은 홈을 구리로 채우는 배선 방식에서 따온 것이며, 단자·합선·녹슨 뱀은 놀이 요소임. CMP실에서 연마액이 판과 함께 돌고, 연마액이 있어야 갈리는 규칙은 실제 연마 방식에서 따온 것이며, 판을 닦는 원판 손과 가장자리의 열, 껍질이 갈리는 보스는 놀이 요소임. 검사실의 바늘, 붉은 잉크, 벽의 웨이퍼 지도는 실제 웨이퍼 검사에서 따온 것이며, 렌즈가 움직임을 기록해 분신을 내보내는 것과 발판은 놀이 요소임.

## 소리에 쓴 녹음

배경음악은 새로 쓴 악보를 아래 악기 녹음으로 연주(렌더링)한 것이고, 효과음은 아래 녹음을 겹쳐 만든 것. 모두 CC0(상업 이용 가능, 출처 표시 의무 없음). (2026-12-30 확인)

| 무엇 | 사용한 내용 | 출처 |
|---|---|---|
| VSCO 2 Community Edition (Versilian Studios·Sam Gossner, Ivy Audio·Simon Dalzell) | 배경음악의 모든 악기(업라이트 피아노, 하프, 현악기, 관악기, 오르간, 타악기), 효과음의 징·심벌·금속·유리·북 녹음 | https://github.com/sgossner/VSCO-2-CE |
| Kenney 효과음 묶음 | 타격, 발소리, 문, 종이, 스위치 | https://kenney.nl (npm `game-sound-effects@0.2.6`에 담긴 파일) |
| OpenGameArt 작가들의 녹음 | 천둥, 바람, 빗소리, 물, 전기, 으르렁거림 등 | https://opengameart.org (같은 npm 묶음, 파일별 원본은 `scripts/dust/sound/used-sources.json`) |
| Freesound 작가들의 녹음(FSD50K 가운데 CC0) | 냉장고·발전기 소리, 문, 도자기, 벌, 차 소리 | https://zenodo.org/records/4060432 (같은 npm 묶음) |

사용한 파일 목록은 `scripts/dust/sound/used.json`. SFX Kit(Wyzowl)은 녹음이 아니라 코드로 만든 소리라 쓰지 않음.
