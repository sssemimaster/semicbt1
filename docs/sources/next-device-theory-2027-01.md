# 차세대 소자 이론 4편 보강 자료 (2027-01-02)

대상: High-k/Metal Gate, BSPDN, FinFET, GAA 나노시트.

## 검색으로 확인한 것 (4회)

| 내용 | 출처 |
|---|---|
| 후면 전력 공급의 전압 강하 손실 약 30% 감소 | SemiEngineering "Backside Power Delivery Nears Production", "gears up for 2nm devices" |
| 전원 연결 방식 세 가지(묻힌 전원선·전원 비아·소스/드레인 직결) | SemiEngineering "Challenges in Backside Power Delivery", "IEDM: Backside Power Delivery" |
| 묻힌 전원선과 나노 TSV, 표준 셀 높이 | imec 기사 "Backside power delivery: a game changer for next-generation logic", "How to power chips from the backside", Georgia Tech ISLPED 2023 논문 |
| 채널 해방의 선택비, 잔류물, 안쪽 스페이서, 포크시트·CFET | imec "Entering the nanosheet transistor era", "outer wall forksheet" 기사, SemiEngineering "Stacked Nanosheets and Forksheet FETs", PMC9920338 |
| GAA에서 쌍극자를 이용한 문턱 전압 조절 | US11152264, arXiv 2512.22505 |

## 그림의 계산과 가정 (검증하지 않은 모형)

- 게이트 누설: 직접 터널링의 지수 근사(SiO₂ 12.8/nm, High-k 4.2/nm, 계면층 0.5 nm, k=20). 절댓값이 아니라 경향을 보이는 값.
- EOT: 계면층 + t×3.9/k, 폴리 공핍 0.4 nm는 대표값 가정.
- 전압 강하: 최대 전류에서 80 mV, 후면 공급은 30% 감소로 가정.
- 전원 방식별 셀 면적(100·85·80·75%)은 순서를 보이는 예시.
- FinFET 유효 폭: 2H+W, 핀 폭 8 nm.
- DIBL·스윙: 특성 길이 λ=√((3/n)·t_si·t_ox)에 지수 감쇠를 둔 모형. 계수는 가정.
- 나노시트: 두께 5 nm, 아래 시트의 몫이 줄어드는 계수 0.035는 가정.
- 채널 해방: 양쪽에서 20% 과식각, 손실 = 2×(폭/2)×1.2/선택비.

## 따로 검색하지 않은 내용

기존 본문에 있던 수치와 문헌(FinFET 원논문 DOI 10.1109/16.887014 등)은 그대로 두었다. 세 구조 비교표, 기생 성분·자체 발열 설명은 교과서 수준 내용이다.

회사 이름을 든 문장은 본문에서 뺐다.
