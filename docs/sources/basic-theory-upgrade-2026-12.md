# 기초 이론 보강 1차 (소자 4편) — 출처와 확인 기록

작성: 2026-12-21. 대상: PN 접합(TH-18535), MOS 커패시터(TH-11d46005), MOSFET(TH-9bb48fbc), 문턱 전압(TH-d16eb481).
새 그림 4개(`pn-bands`, `mos-bands`, `mosfet-iv`, `vth-build`)는 site.js 에 있고 scripts/diagram_rules.py 에 등록했다.

## 확인 방법과 규모
- 웹 검색 5회(결과 약 50건). 그 가운데 아래 표의 16건을 수식·수치 대조에 썼다.
- 책(Sze, Neamen, Hu, Taur & Ning, Sedra/Smith)은 직접 열어 보지 않았고, 같은 식이 실린 대학 강의 노트와 공개 자료로 대조했다.
- 본문의 예시 숫자는 직접 계산했다(아래 "계산 기록").

## 대조한 출처
| 확인한 내용 | 출처 |
|---|---|
| 내장 전위 V_bi, 공핍층 폭 W (바이어스 포함), 양쪽 공핍층 분배 | MIT OCW 6.012 (2005) Lecture 5, https://www.ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/188f6340d4d10b0e923d1c0166c8fba1_lec5.pdf |
| 같은 식과 예제(V_bi, W, 바이어스 시 V_bi − V) | UC Berkeley EE105 Lecture 6, https://inst.eecs.berkeley.edu/~ee105/fa15/lectures/Lecture06-pn%20Junction%20(with%20appendix).pdf |
| W = √(2ε(N_A+N_D)(V_bi−V)/(qN_AN_D)) 유도 | TU Graz, https://lampz.tugraz.at/~hadley/psd/L6/abrupt.html |
| 같은 식과 수치 예(약 100 nm대 폭) | Purdue ECE255, https://engineering.purdue.edu/wcchew/ece255s18/ece%20255%20s18%20latex%20pdf%20files/ece255Lecture_3_Jan16_PN_Junction_Diode.pdf |
| 약 60 mV/decade (n=1), 이상 계수 1~2 | KU EECS312 Junction Diode, https://people.eecs.ku.edu/~leuschen/EECS312_02_Junction_Diode.pdf |
| I_s 가 약 5 °C(실리콘)마다 2배, 순방향 전압 약 −2 mV/°C | NPTEL Diode lecture, https://archive.nptel.ac.in/content/storage2/courses/117107095/lecturers/lecture_2/lecture2_page2.htm ; CMU 18-321 lect10, https://course.ece.cmu.edu/~ee321/spring99/LECT/lect10feb17.pdf |
| (참고) I_s 가 10 °C마다 2배라는 어림 규칙도 있음 → 본문에 "5~10 °C"로 적음 | Wikipedia "Saturation current", https://en.wikipedia.org/wiki/Saturation_current |
| 제너(터널링) 약 5 V 이하, 애벌런치 약 6 V 이상, 온도 계수 부호 | Wikipedia "Zener diode", https://en.wikipedia.org/wiki/Zener_diode ; Toshiba FAQ, https://toshiba.semicon-storage.com/us/semiconductor/knowledge/faq/diode/are-there-any-special-considerations-for-the-temperature-coeffic.html |
| MOS 커패시터 C–V, C_min = C_ox·C_d,min/(C_ox + C_d,min) | Keithley 4200-SCS C–V 자료, https://courses.ece.ucsb.edu/ECE225/225_W21Banerjee/References/4200-SCS_Keithley.pdf ; NPTEL MOS Capacitor, https://archive.nptel.ac.in/content/storage2/courses/117102061/LMB2A/4c/4c.htm |
| 고주파 약 1 MHz, 저주파 5~100 Hz 부근 구분 | Neamen 10장 요약 슬라이드, https://www.slideshare.net/slideshow/chapter-10-48704883/48704883 |
| V_t = V_fb + 2ψ_B + √(4ε q N_a ψ_B)/C_ox, N⁺ 폴리 NMOS의 V_fb 가 음수(약 −0.7 V 예) | Chenming Hu, Modern Semiconductor Devices for ICs 5장 자료, https://www.chu.berkeley.edu/wp-content/uploads/2020/01/Chenming-Hu_ch5-1.pdf |
| N⁺ 폴리 NMOS: V_fb = −E_g/2q − ψ_B, dV_t/dT ≈ −1 mV/K (N_a ~ 10¹⁶) | Taur 강의 자료 (UCR EE612), https://intra.ece.ucr.edu/~rlake/EE203/ee612_Taur3.pdf |
| V_t 온도 계수 대략 −4 ~ −2 mV/K | Wikipedia "Threshold voltage", https://en.wikipedia.org/wiki/Threshold_voltage |
| V_t 온도 계수가 음수 | ST AN2386, https://www.st.com/resource/en/application_note/cd00115755-how-to-achieve-the-threshold-voltage-thermal-coefficient-of-the-mosfet-acting-on-design-parameters-stmicroelectronics.pdf |
| 강반전 기준 ψ_s = 2φ_F, V_FB 식 | Dao et al., Microelectronics Reliability (2017), https://doi.org/10.1016/j.microrel.2016.12.007 |
| 반전 용량, 고주파·저주파 C–V 의 차이 | Purdue ECE606 Lecture 22, https://engineering.purdue.edu/~ee606/downloads/ECE606_f12_Lecture22.pdf |

본문 온도 계수는 자료마다 범위가 달라 "대략 −1 ~ −4 mV/K(도핑에 따라)"로 적었다.

## 계산 기록 (본문·그림의 숫자)
가정: T = 300 K, kT/q = 25.85 mV, n_i = 1.0×10¹⁰ cm⁻³, ε_s = 11.7ε₀, ε_ox = 3.9ε₀.

| 값 | 조건 | 결과 |
|---|---|---|
| V_bi | N_A = N_D = 10¹⁷ cm⁻³ | 0.833 V (본문 "약 0.8 V") |
| 공핍층 폭 W (V = 0) | 같은 조건 | 0.147 µm (본문 "약 0.15 µm") |
| φ_F, 2φ_F | N_A = 10¹⁷ | 0.417 V, 0.833 V (본문 "약 0.42 V", "0.83 V") |
| W_d,max | N_A = 10¹⁷ | 104 nm (본문 "약 0.1 µm") |
| C_ox | t_ox = 5 nm | 0.691 µF/cm² |
| C_d,min, C_min, C_min/C_ox | 같은 조건 | 0.0998, 0.0872 µF/cm², 0.126 (본문 "약 0.13") |
| Q_dep/C_ox | N_A = 10¹⁷, t_ox = 5 nm | 0.241 V (본문 "약 0.24 V") |
| V_th (V_FB = 0 가정) | 같은 조건 | 1.07 V |
| V_FB (N⁺ 폴리 NMOS) | −(E_g/2q + φ_F), E_g = 1.12 eV | −0.98 V (본문 "약 −1 V"), 이때 V_th ≈ 0.1 V |
| 60 mV/decade | ln10·kT/q | 59.5 mV |
| MOSFET 예 | µ_nC_ox = 200 µA/V², W/L = 10, V_ov = 0.5 V | I_D = 0.25 mA, g_m = 1 mS |

## 웹으로 확인하지 못한 항목 (교과서 일반 지식)
다음은 일반적인 교과서 내용이라 이번에 따로 출처를 대조하지 않았다. 검수 때 확인이 필요하다.
- 전자 이동도가 정공의 약 2~3배
- 짧은 채널에서 속도 포화로 I_D 가 V_ov 의 제곱이 아니라 거의 1제곱에 가까워짐
- 채널 이온 주입(Vt implant), 일함수 금속, LVT/SVT/HVT 다중 문턱 전압 설계
- 랜덤 도펀트 요동(RDF), BTI 에 의한 V_th 이동
- 산화막 속 + 고정 전하가 있으면 C–V 가 왼쪽(음전압)으로 이동
- 수 nm 산화막에서 양자 효과·폴리 공핍 때문에 전기적 두께가 두꺼워짐
- 접합 모서리 항복을 막는 가드 링, CMOS 래치업(기생 사이리스터)

## 영어 보기
이 네 편의 한국어 본문이 바뀌었으므로 data/en/theories.json 의 영어 번역은 낡은 상태가 된다(해시가 달라져 한국어 원본이 대신 보인다).
새 그림의 글자도 영어 사전에 없는 것은 한국어로 보인다. 번역은 "Translate English" 작업으로 다시 만든다.

## 2차 수정 (2026-12-21): 본문 다시 쓰기와 그림 4종 추가
수식이 너무 많아 읽기 어렵다는 지적에 따라 4편의 본문을 다시 썼다.
- 문장 속 수식을 편당 15~23개로 줄이고(수정 전 37~73개), 핵심 식(편당 2~4개)은 변수 설명과 읽는 법을 붙여 남겼다.
- 용어는 바꿔 말하지 않고 정식 용어를 쓰되 처음 나올 때 정의했다(PN 접합은 용어 정리 표 추가).
- 새 그림: `pn-build`(PN 접합 형성·분포), `mos-split`(MOS 적층·전압·전하 분배), `mosfet-struct`(단면·W/L·NMOS/PMOS·스위치 모델), `vth-measure`(문턱 전압 측정 3방법). MOSFET 글에는 사이트에 있던 `finfet-gaa`를 함께 넣었다.
- 새로 확인한 출처는 없다. 위 표의 출처와 계산 기록이 그대로 적용된다. 새 글과 그림에 들어간 값(0.83 V, 0.24 V, 1.07 V, 0.13, 1 mS 등)은 모두 위 계산 기록과 같다.
- 웹으로 대조하지 못한 항목(교과서 일반 지식)이 새로 추가되었다. 검수 때 확인이 필요하다.
  - 도너(인·비소)와 억셉터(붕소)의 예, 소스·드레인의 정의(캐리어를 공급하는 쪽·빠져나가는 쪽)
  - 소자 분리(STI) 구조, PMOS를 N웰 안에 만드는 구조, CMOS에서 소스가 접지·전원에 연결된다는 설명
  - 선형 외삽·일정 전류(예: 100 nA × W/L)·√I_D 외삽법의 장단점 서술
  - 그림 속 곡선은 개념 설명용 모형이며 실측 곡선이 아니다

## 3차 수정 (2026-12-22): 이론은 논리 설명, 수식·용어는 별도 창으로
"수식은 수식창에서, 용어는 단어창에서 다루고 이론은 내용을 이해하도록 논리적으로 풀어 주는 역할"이라는 방향에 따라 4편을 다시 썼다.
- 문장 속 수식을 편당 3~9개로 더 줄였다(2차 15~23개). 핵심 식만 남기고 변수 설명 목록과 PN 접합의 용어 정리 표는 뺐다. 식에 나오는 기호는 문장 속에서 한 번만 짚는다.
- 용어 뜻풀이는 본문에서 빼고, 이론 글이 자동으로 밑줄을 그어 주는 단어장에 맡겼다. 본문은 "왜 그렇게 되는가"의 순서(원인 → 결과)로 다시 정리했다.
- 단어장(`data/glossary.json`, 기초 이론 > 반도체 물리)에 16개를 새로 넣었다: 내장 전위, 드리프트, 다수 캐리어, 소수 캐리어, 열평형, 도너, 억셉터, 역방향 포화 전류, 항복, 플랫밴드 전압, 표면 전위, 축적 상태, 웰, 과구동 전압, 전달 컨덕턴스, 외삽. 정의는 위 출처 표의 교과서·강의 자료와 같은 내용이며 새로 조사한 출처는 없다.
- 새로 확인한 웹 출처는 없다. 본문의 값(0.83 V, 0.24 V, 1.07 V, 0.13, 1 mS 등)은 위 계산 기록과 같다.
- 웹으로 대조하지 못한 새 서술(검수 때 확인): 포화 전류가 과구동 전압의 제곱이 되는 이유를 "전자 수 × 전자를 미는 전압"으로 풀어 쓴 문장, 바디 효과를 공핍층 깊이로 설명한 문장, 문턱 전압을 "세 가지 일"로 나눈 비유 구성(식 자체는 교과서의 표준형 그대로).

## 4차 수정 (2026-12-22): 설명 중심 문장, 눌러서 보는 수치, 소제목·표 정리
가독성 지적에 따라 4편을 다시 다듬었다. 새로 조사한 출처는 없다.
- 소제목을 명사형으로 고쳤다("게이트 전압은 어디에 걸리는가" → "게이트 전압의 분배" 등). 다른 이론의 소제목도 점검했으나 같은 문제는 없었다.
- 문장 속 수치와 수식을 거의 빼고 설명문 위주로 썼다. 정확한 값은 새 표기 `{{val:보이는 말|정확한 값}}`으로 옮겨, 글에서는 말로만 쓰고 눌러야 값이 뜨게 했다(site.js, scripts/build_pages.py, index.html 에 추가). 수식은 "수식으로 보기" 접기 안으로 옮겼다.
- 본문의 표를 모두 문장으로 풀었다. 이론 본문 표 전체에는 모바일용 글자·여백·줄바꿈 규칙을 추가했다(index.html).
- 눌러서 보는 값은 위 출처 표와 계산 기록의 값과 같다(내장 전위 0.83 V, 페르미 전위 0.42 V, 최대 공핍층 폭 104 nm, 최소 용량 0.13배, 전달 컨덕턴스 1 mS, 문턱 전압 항별 값 등). 나머지는 교과서 일반 지식이며 위 "웹으로 확인하지 못한 항목"과 같은 성격이다: 5~6 V 부근에서 항복 종류가 갈린다는 값, 포화 전류가 5~10 °C마다 2배, 순방향 전압 약 −2 mV/°C, 온도에 따른 문턱 전압 이동 −1~−4 mV/K.

## 5차 수정 (2026-12-22): 그림 속 수식·설명문 정리
그림 8종의 그림 속 글자와 단계 설명에서 긴 수식을 말로 바꿨다. 새로 조사한 출처는 없고 내용은 그대로이며 표현만 바뀌었다.
- 그림 속 수식(문턱 전압의 세 항 합, 다이오드 전류식, 산화막 용량식, 직렬 용량식, 전하 균형식, 포화 전류식, 외삽 보정식)을 "문턱 전압 = 출발선 맞추기 + 표면 뒤집기 + 이온 전하 받치기"처럼 짧은 말로 바꿨다.
- 단계 설명(그림 아래 문단)에서 수식과 기호 나열을 줄였다. 그림 제목 두 개도 명사형으로 고쳤다.
