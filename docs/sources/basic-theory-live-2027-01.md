# 기초 이론 개편 1차 (2027-01) — PN 접합 · MOS 커패시터 · MOSFET · 문턱 전압

네 글을 새로 쓰고 움직이는 그림 14개(`live.js` 6개, `live-fet.js` 8개)를 만들었다. 기초 이론 전체에서 직전 체크 절과 면접 팁을 없앴다.

## 웹에서 확인한 내용

| 내용 | 쓰인 곳 | 출처 |
| --- | --- | --- |
| 1940년 러셀 올의 PN 접합 발견 | PN 접합 | Computer History Museum, The Silicon Engine: Discovery of the p-n Junction (computerhistory.org/siliconengine/discovery-of-the-p-n-junction) |
| 1960년 아탈라·강대원의 MOS 트랜지스터, 표면 준위 감소 | MOSFET | Computer History Museum: Metal Oxide Semiconductor Transistor Demonstrated (computerhistory.org/siliconengine/metal-oxide-semiconductor-mos-transistor-demonstrated) |
| DDR4 리프레시 간격 7.8 µs / 3.9 µs(85 °C 초과) | PN 접합 | 8Gb DDR4 데이터시트, Alliance AS4C256M16D4 데이터시트 |
| 제너·애벌런치 항복의 경계와 온도 특성 | PN 접합 | Toshiba 반도체 e-learning·FAQ |
| 산화막이 약 2 nm보다 얇으면 터널링으로 대기 전력이 문제 | MOS 커패시터 | Lo 외, IEEE Electron Device Letters 18 (1997), DOI 10.1109/55.568766 (초록 확인) |
| 문턱 전압의 음의 온도 계수 | 문턱 전압 | STMicroelectronics AN2386 |
| 이동도와 문턱 전압의 온도 변화가 상쇄되는 바이어스 점 | MOSFET | US 5977832, IIT Madras 학위논문(ee10b066) |
| 게이트 면 수와 단채널 효과, 특성 길이(natural length) | MOSFET | Ferain 외, Nature 479 (2011), DOI 10.1038/nature10676 과 그 참고문헌 Colinge, Solid-State Electronics 48 (2004) (초록·참고문헌 설명 확인) |

## 직접 계산한 값

- 실리콘 300 K: n_i 10¹⁰ cm⁻³, kT/q 25.85 mV, E_g 1.12 eV. 산화막 유전율 3.9.
- N_A 10¹⁷ cm⁻³, 산화막 5 nm: φ_F 0.42 V, 2φ_F 0.83 V, 최대 공핍층 104 nm, C_ox 0.69 µF/cm², 공핍 전하 항 0.24 V, N⁺ 폴리 플랫밴드 −0.98 V, 문턱 전압 0.10 V, 1 V 역방향 기판 전압에서 +0.12 V.
- 산화막 터널링의 두께 의존(0.2 nm마다 약 10배): 장벽 3.1 eV, 유효 질량 0.42 m₀의 WKB 계산값과 맞는다.
- 스윙 77 mV/dec에서 문턱 전압을 100 mV 낮추면 누설 약 20배.

## 그림에 쓴 식과 단순화

- 표면 전위와 C–V: 다수·소수 캐리어와 이온을 모두 넣은 1차원 전하식을 수치로 푼다. 높은 주파수 곡선은 강한 반전에서 공핍층을 고정했다. 양자 효과와 폴리 공핍은 넣지 않았다.
- 드레인 전류: 긴 채널 제곱 법칙과 채널 길이 변조(λ 0.06 /V). 문턱 전압 0.5 V, W/L 10.
- 단채널 장벽: 특성 길이 √(ε_si t_si t_ox / (n ε_ox))의 2차원 근사. 채널 두께는 평면 20 nm, 핀 8 nm, 시트 5 nm, 산화막 1 nm로 두었다. 구조 사이의 경향을 보이는 그림이며 특정 공정의 값이 아니다.
- 구동 전류와 누설: 약한 반전과 강한 반전을 잇는 EKV 꼴의 식, 스윙 계수 1.3, 문턱 전압 −1 mV/K.
- 추출 방법: 실제 문턱 0.45 V, 이동도 저하 계수 0.35 /V인 가상의 곡선에서 세 방법으로 읽은 값이다.

## 교과서 수준의 일반 지식

속도 포화(약 10⁴ V/cm, 10⁷ cm/s), 전자·정공 이동도 비, 서브스레숄드 한계 60 mV/dec, 공정 세대별 구조, BTI·GIDL·DIBL의 정의는 널리 쓰이는 교과서 내용이며 이번에 따로 원문을 대조하지 않았다.
