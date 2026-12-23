# 수식 암기창 출처 기록 (2026-12-23)

수식 암기창(`formula.js`, `data/formulas.json`)의 대표 수식 14개를 어디서 가져왔는지 적은 기록이다.
이번 작업에서 새로 웹 검색을 한 것은 4건이다. 나머지는 사이트 이론 글과 앞선 보강 작업의 출처 문서를 바탕으로 했다.
논문 원문은 열지 못했고, 검색 결과의 초록·강의 노트·특허 본문 발췌로 확인했다.

## 이번에 새로 확인한 것 (웹 검색 4건)

| 내용 | 출처 | 확인한 방법 |
|---|---|---|
| Black 식 MTTF = A j^-n exp(Ea/kT), 원래는 j^-2, 이후 n을 1~2 사이 값으로 맞춤(Blair 1971), 구리 1~2·알루미늄 2~3이라는 정리 | TU Wien 박사논문(Rovitto) 1.4.3절·2.1.3절 https://www.iue.tuwien.ac.at/phd/rovitto/node24.html , https://www.iue.tuwien.ac.at/phd/rovitto/node33.html ; arXiv:1712.05562 ; arXiv:2503.21165 | 본문 발췌 |
| 레일리 해상도 R = k1 λ/NA, 초점 심도 DOF = k2 λ/NA², NA를 키우면 DOF가 NA 제곱에 반비례해 줄어듦, 단일 노광에서 k1 하한 0.25 | TU Wien 박사논문(Kirchauer) https://www.iue.tuwien.ac.at/phd/kirchauer/node16.html ; 특허 US 6632592, US 7906270, US 7781149 | 본문·특허 발췌 |
| 서브스레숄드 스윙 SS = (1 + Cd/Cox)(kT/q) ln10, 상온 약 60 mV/dec가 하한 | arXiv:1212.2684 식 (6) ; arXiv:1811.09146 ; arXiv:2506.21366 ; 특허 US 12021127 | 초록·본문 발췌 |
| 바디 효과 Vt = Vt0 + γ(√(2φF + VSB) − √(2φF)), VSB가 크면 Vt 상승 | 토론토대 ECE331 강의 노트 https://www.eecg.utoronto.ca/~johns/ece331/lecture_notes/07b_bodyEffect.pdf ; MIT 6.012 Lecture 9 ; MIT 6.720J Lecture 28 ; 맥마스터대 ECE2EI4 Lecture 16 | 강의 노트 발췌 |

## 앞선 보강 작업의 출처 문서를 따른 것

| 수식 카드 | 이론 글 | 출처 문서 |
|---|---|---|
| 질량 작용 법칙, 드리프트 전류, 아인슈타인 관계 | 캐리어 농도, 드리프트와 확산 전류 | basic-theory-upgrade-2026-12-physics.md (Purdue ECE255·ECE606, Berkeley EE105 등) |
| PN 접합 내장 전위, 문턱 전압, MOSFET 포화 전류 | PN 접합, 문턱 전압, MOSFET | basic-theory-upgrade-2026-12.md, basic-theory-upgrade-2026-12-devices.md, basic-theory-upgrade-2026-12-devices2.md |
| Deal-Grove 산화 모델 | Deal-Grove 모델 | basic-theory-upgrade-2026-12-oxidation-wetetch-photo.md (Deal & Grove, J. Appl. Phys. 36, 3770, 1965; Massoud 보정) |
| RC 지연 | RC 지연 | basic-theory-upgrade-2026-12-metal-interconnect.md |
| 등가 산화막 두께(EOT) | High-k/Metal Gate | basic-theory-upgrade-2026-12-memory-hkmg-hbm.md |

## 알아둘 점

- 카드 속 숫자 예시(내장 전위 약 0.83 V, 포화 전류 0.25 mA, EUV 해상도 약 16 nm 등)는 식에 넣어 직접 계산한 값이다. 계산 과정은 카드의 "변수" 항목에 적어 두었다.
- 면접 질문과 답의 뼈대, 말하기 순서, 방향 감각 문제는 위 식과 사이트 이론 글의 설명을 바탕으로 새로 쓴 것이고, 따로 인용한 출처는 없다.
- 지금은 틀과 대표 수식 14개만 담겨 있다. 수식을 늘릴 때마다 이 문서에 출처를 이어서 적는다.
