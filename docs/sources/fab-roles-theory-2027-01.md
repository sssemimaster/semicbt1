# 현장 직무 이론 10편 보강 (2027-01-02)

대상: 심화 이론 '현장 직무' 폴더 10편.

## 자료
- 인체 모형 방전(100 pF, 1.5 kΩ, ANSI/ESDA/JEDEC JS-001): Texas Instruments 데이터시트 ESD 정격 주석 https://www.ti.com/document-viewer/LM21212-1/datasheet/esd-ratings-esd-rating-1 , Wikipedia 'Human-body model' https://wikipedia.com/wiki/Human-body_model
- 본문의 나머지 설명은 기존 글의 내용을 풀어 쓴 것이다.

## 움직이는 그림의 모형 (live-fab.js)
- fab-avail: 가동 가능 비율 = MTBF / (MTBF + MTTR). 30일(720시간), 고장 정지만.
- fab-fall: 스토크스 침강식에 커닝햄 보정. 입자 밀도 2,000 kg/m³, 공기 점도 1.81e-5 Pa·s, 평균 자유 행로 66 nm, 높이 3 m, 하강 기류 0.4 m/s.
- fab-esd: RC 방전. 100 pF, 1.5 kΩ(인체 모형) 또는 1 MΩ(접지띠).
- fab-vent: 완전 혼합 모형. 농도는 경보값을 1로 둔 상댓값이며 실제 설비 기준이 아니다.
- fab-lock, fab-track: 조건의 논리곱.
- fab-little: 병목 하루 5로트, 처리 시간 2일, 변동이 없는 이상적인 라인. WIP = 처리량 × 사이클 타임.
- fab-queue: M/M/1 대기열. 평균 대기 / 처리 시간 = u / (1 - u).
- fab-oee: 상태 비율의 합이 100 %.
- fab-map: 매핑 이상 유형의 개념도.
- fab-purge: 30 L 용기의 완전 혼합, 주변 상대 습도 45 %. 가정값이다.
- fab-log: 일지 항목의 개념도.
- fab-drift: 정규분포 혼합. 한 방식의 표준편차 1, 규격 ±4, 방식별 중심 어긋남은 가정값이다.
