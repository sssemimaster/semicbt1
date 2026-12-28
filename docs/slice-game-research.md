# 웨이퍼 썰기: 손맛 자료 조사 (2026-12-28)

검색 6회, 본문 확인 4건, GitHub 확인 1회. 게임을 직접 해 본 것이 아니라 글 자료 기준.

## 읽은 자료
| 출처 | 가져온 내용 |
|---|---|
| https://en.wikipedia.org/wiki/Fruit_Ninja | 한 번의 긋기 콤보, 특수 바나나(시간 정지·폭주·점수 2배), 아케이드 끝의 여러 번 베는 석류 |
| https://faculty.washington.edu/zkwen/articles/lin22features.pdf | 타격감에 영향이 큰 요소: 역경직(hit stop), 소리의 일치, 카메라 연출. 대전 게임 예: 약공격 약 7프레임, 강공격 약 10프레임 정지 |
| https://roadtovr.com/beat-saber-instructed-motion-until-you-fall-inside-xr-design/ | Beat Saber는 타이밍이 아니라 동작에 점수. 화살표로 베는 방향을 안내 |
| https://www.gamesradar.com/sweet-success-how-fruit-ninja-sliced-top/ | 매 번의 베기가 주는 '부수는 만족감'을 목표로 함(연출 상세는 없음) |

## 검색 결과 요약에서 참고
- https://www.abc.net.au/news/2023-05-29/qld-fruit-ninja-iphone-game-created-in-brisbane-luke-muscat/102393110 : 벤 과즙이 배경 벽에 튐
- https://baike.baidu.com/en/item/Fruit%20Ninja/1459322 : 과즙이 베인 방향으로 튀고 서서히 사라지는 세부 연출

## 녹음 효과음 후보
- https://github.com/Boyquotes/kenney-impact-sounds-for-godot : Kenney Impact Sounds 사본, 저장소 표기 CC0-1.0. 사용 전 파일과 라이선스 확인 필요.

## 판단(자료가 아닌 제작 판단)
- 합성 효과음이 손맛 부족의 가장 큰 원인으로 추정
- 아무 때나 눌러도 같은 결과라 기다림과 노림이 없음 → 접근 링 + 절단선 타이밍 제안

## 적용 (2026-12-28)
| 적용한 것 | 근거 |
|---|---|
| 도착 원에 맞춰 누르는 PERFECT 판정 | 제작 판단 |
| 절단선 방향으로 쪼개기 | Beat Saber의 방향 안내에서 착안 |
| PERFECT 순간의 멈춤·확대 | 타격감 연구(Lin 외) |
| 벤 자리에 남는 가루 | Fruit Ninja의 흔적 연출에서 착안 |
| 녹음 효과음 10개 | Kenney Impact Sounds, CC0 1.0 |

효과음 파일: `impact_glass_light_000~002`, `impact_glass_medium_000~002`, `impact_glass_heavy_000·001·004`, `impact_punch_heavy_000`.
원 배포처는 https://kenney.nl/assets/impact-sounds 이고, 이 작업 환경에서는 접속이 막혀 위 GitHub 사본에서 받음. 라이선스는 사본의 LICENSE 파일(CC0 1.0)로 확인.
32kHz 모노 WAV로 바꾸고 0.45초 이내로 자름.
