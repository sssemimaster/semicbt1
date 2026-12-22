# 기초 이론 보강 2차 (반도체 물리 4편) — 출처와 확인 기록

작성: 2026-12-22. 대상: 에너지 밴드(TH-cde4e3c7), 캐리어 농도(TH-900d0317), 페르미 준위(TH-cff1d71d), 드리프트와 확산 전류(TH-32ed38c1).
새 그림 4개(`band-formation`, `carrier-dos`, `fermi-shift`, `carrier-walk`)는 site.js 에 있고 scripts/diagram_rules.py 에 등록했다. 기존 그림(`band-doping`, `carrier-conc`, `fermi-dirac`, `drift-diffusion`)은 그대로 쓴다.
단어장(data/glossary.json)에 13개를 더했다(상태 밀도, 페르미-디랙 분포, 진성 캐리어 농도, 질량 작용 법칙, 간접 천이 반도체, 포논, 캐리어 산란, 아인슈타인 관계, 열 전압, 속도 포화, 동결 영역, 소진 영역, 축퇴 반도체).

## 확인 방법과 규모
- 웹 검색 6회(결과 약 60건)와 페이지 직접 열람 5건(ioffe 3쪽, NPTEL, MIT 6.012)을 했다. 그 가운데 아래 표의 출처를 수치·내용 대조에 썼다.
- 책(Sze, Neamen, Pierret, Kittel)은 직접 열어 보지 않았고, 같은 내용이 실린 대학 강의 노트와 공개 자료로 대조했다.
- 본문과 팝업의 예시 숫자는 직접 계산했고, 계산 결과는 아래에 적었다.
- 값이 자료마다 다른 경우(진성 캐리어 농도, Nv)는 본문에 "약"으로 쓰고 팝업에 범위를 적었다.

## 대조한 출처
| 확인한 내용 | 출처 |
|---|---|
| Si 밴드갭 1.12 eV, Eg(T) 경험식, 유효 상태 밀도 Nc·Nv, 진성 캐리어 농도 1×10¹⁰, 도너·억셉터 이온화 에너지(P 45, As 54, Sb 43, B 45, Al 72, Ga 74, In 157 meV), 유효 질량, 고농도 도핑에서의 밴드갭 축소식 | ioffe NSM Archive, Si Band structure and carrier concentration, https://www.ioffe.ru/SVA/NSM/Semicond/Si/bandstr.html |
| 원자 밀도 5×10²² cm⁻³, 광학 포논 에너지 0.063 eV, 격자 상수, 유전율 | ioffe NSM Archive, Si Basic parameters, https://www.ioffe.ru/SVA/NSM/Semicond/Si/basic.html |
| 이동도 상한(전자 1400, 정공 450), 확산 계수 상한(36, 12 cm²/s), 포화 속도 계산식 | ioffe NSM Archive, Si Electrical properties, https://www.ioffe.ru/SVA/NSM/Semicond/Si/electric.html |
| 동결·소진(포화)·진성 세 영역, 예(N_D = 10¹⁶, N_A = 10¹⁴)에서 약 150 K 경계, 도너 준위 P 0.045 / As 0.054 / Sb 0.043 eV | NPTEL, Fundamental concepts of semiconductors, https://archive.nptel.ac.in/content/storage2/courses/115102025/module2/2.html |
| 열운동 속도 약 10⁷ cm/s, 충돌 시간 약 10⁻¹³ s, 평균 자유 행로 약 0.01 µm, 이동도 1000/400, 아인슈타인 관계, 드리프트 속도 예(1 kV/cm에서 약 10⁶ cm/s) | MIT 6.012 (2000) Lecture 3, https://web.mit.edu/6.012/FALL00/www/handouts/lec3.pdf ; 2005판 https://www.ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/9bb1515169363c8c2835891d9a5a8814_lec3.pdf |
| 이동도 1350/480, 진성 저항률 약 2×10⁵ Ω·cm, 아인슈타인 관계 D/μ = kT/q | Purdue ECE255 (2018) Lecture 2, https://engineering.purdue.edu/wcchew/ece255s18/ece%20255%20s18%20latex%20pdf%20files/ece255Lecture_2_Jan11_PN_Junction.pdf |
| 도너 에너지 ≈ 0.05 eV, n = N_D, p = n_i²/n, 예 N_D = 10¹⁶ | Purdue ECE255 L3.2 (Lundstrom 2019), https://nanohub.org/groups/ece255_2019/File:/uploads/ECE_255_L3.2_Doped_SemiconductorsV2.pdf |
| 진성 페르미 준위, 질량 작용 법칙, 온도 의존성 | Purdue ECE606 (2012) Lecture 7, https://engineering.purdue.edu/~ee606/downloads/ECE606_f12_Lecture7.pdf |
| 열속도, 평균 자유 시간, 드리프트와 확산의 유도, 이동도 1000/400의 전형값 | UC Berkeley EE105, https://rfic.eecs.berkeley.edu/courses/ee105/pdf/module2-1_semi_ann.pdf |
| n = ∫D(E)f(E)dE 와 볼츠만 근사, 온도가 오르면 페르미 에너지가 상태 밀도가 작은 띠 쪽으로 움직임 | TU Graz (Hadley), https://lampz.tugraz.at/~hadley/ss1/book/bands/boltzmann.php |
| 전체 상태 밀도 × 페르미 함수 = 캐리어 분포, 유효 상태 밀도 | NPTEL LMB2A, https://archive.nptel.ac.in/content/storage2/courses/117102061/LMB2A/2c.htm ; Univ. Houston ECE4339, https://courses.egr.uh.edu/ECE/ECE4339/Class%20Notes/Chapter%203%20-%20Carriers%20in%20semiconductor%20-Part%202.html |
| 진성 반도체의 페르미 준위가 갭 가운데, 도핑 시 다수 캐리어 쪽으로 이동 | Liverpool PHYS389 Lecture 3, https://hep.ph.liv.ac.uk/~gcasse/Phys389/PHYS389-lecture3.pdf ; arXiv:1711.09969 |
| sp³ 혼성과 결합·반결합 갈라짐, 원자 N개가 모일 때 띠 형성, 단위 셀 8개 궤도 → 가득 찬 4개 결합 궤도 | Univ. Illinois ECE340 Lecture 3·4, https://ursemiconductors.web.illinois.edu/ECE340/Lecture04.pdf ; Illinois PHYS214 Lecture 21, https://timan.cs.illinois.edu/pdfjs_csintro//static/slides/PHYS214/lecture21/PHYS214---lecture21---slide8.pdf ; An-Najah 강의 노트, https://staff-old.najah.edu/sites/default/files/Lec2.pdf ; Georgia Tech LearnQM, https://learnqm.gatech.edu/Semiconductor-Physics-Visualization/ch4/index.html |
| Si 전도대 바닥은 X점 근처 6개 골짜기, 가전자대 꼭대기는 Γ(간접 천이) | arXiv:1406.7167, https://arxiv.org/abs/1406.7167 |
| Eg(0) = 1.169 eV, Nc = 2M_c(2πm kT/h²)^{3/2} 등 식의 형태 | arXiv:1901.09521 부록 B, https://arxiv.org/abs/1901.09521 |
| 실리콘의 Tauc 도시(흡수단에서 갭 읽기) | arXiv:1604.02394, https://arxiv.org/abs/1604.02394 |
| 1949년 저항·홀 측정(87~900 K)으로 갭 약 1.12 eV | Pearson & Bardeen, Phys. Rev. 75, 865, DOI 10.1103/PhysRev.75.865 |
| As 도너 0.049 eV, B 억셉터 0.045 eV(홀 측정) | Morin & Maita, Phys. Rev. 96, 28, DOI 10.1103/PhysRev.96.28 |
| 상온 n_i = 1.08×10¹⁰ cm⁻³, Nv = 3.1×10¹⁹ cm⁻³ (재평가) | Green, J. Appl. Phys. 67, 2944 (1990), DOI 10.1063/1.345414 |
| 6H-SiC에서 알루미늄 억셉터를 약 200 meV로 가정 | TU Wien (Ayalew 학위논문), https://iue.tuwien.ac.at/phd/ayalew/node75.html |
| Si 도너 이온화 에너지 45 meV(수치 예) | BYU PHY581, https://physics.byu.edu/faculty/colton/docs/phy581-resources/solving-n-T-for-extrinsic-materials.pdf |
| 스트레인드 실리콘이 유효 질량을 낮추고 이동도를 높임, 이동도와 산란 | TU Delft OCW, https://ocw.tudelft.nl/wp-content/uploads/SSP_L5_chapter5_OCW.pdf |
| 불균일 도핑에서 평형 시 확산과 드리프트가 상쇄(아인슈타인 관계의 유도) | Univ. Trieste (Lanceri), https://moodle2.units.it/pluginfile.php/23437/mod_resource/content/1/CF2012_L31_v06_ho.pdf |
| (참고용 2차 자료) n_i ≈ 9.65×10⁹, 도너 이온화 에너지 표 | dmccreary 반도체 물리 강좌 7장, https://dmccreary.github.io/semiconductor-physics-course/chapters/07-doping-extrinsic-carriers/ |

## 계산 기록 (본문·그림·팝업의 숫자)
가정: T = 300 K, kT = 25.85 meV, Nc = 3.2×10¹⁹, Nv = 1.8×10¹⁹ cm⁻³(ioffe), Eg = 1.12 eV.

| 값 | 계산 | 결과 |
|---|---|---|
| Eg/kT | 1.12 / 0.02585 | 43.3 |
| e^(−Eg/2kT) | | 3.9×10⁻¹⁰ |
| √(Nc·Nv) | | 2.4×10¹⁹ cm⁻³ |
| n_i | 위 둘의 곱 | 약 9.4×10⁹ cm⁻³ (본문 "약 9×10⁹", 자료값 1.0×10¹⁰) |
| 갭 0.1 eV 차이의 n_i 배율 | e^(0.1/2kT) | 6.9배 |
| f(E_F + 0.1 eV) | 1/(1+e^(0.1/kT)) | 2.0 % |
| E_c − E_F (n = 10¹⁶) | kT·ln(Nc/n) | 0.209 eV |
| E_c − E_F (n = 10¹⁸) | | 0.090 eV |
| E_F − E_v (p = 10¹⁶) | kT·ln(Nv/p) | 0.194 eV |
| E_i의 갭 가운데에서의 어긋남 | (kT/2)·ln(Nv/Nc) | −7.4 meV |
| Eg(300 K), dEg/dT | 1.17 − 4.73×10⁻⁴T²/(T+636) | 1.1245 eV, −0.25 meV/K |
| n_i의 온도 변화율, 두 배가 되는 온도 | n_i ∝ T^1.5·e^(−1.17/2kT) | 약 8.4 %/K, 9 K에 2.02배 |
| D_n, D_p | kT/q × 1350, × 480 | 34.9, 12.4 cm²/s |
| 1.12 eV에 해당하는 파장 | 1.24 / 1.12 | 1.11 µm |
| 밴드갭 축소 | 3.5×10⁻⁸·N^(1/3) | 10¹⁷에서 16 meV, 3×10¹⁷에서 23 meV |
| Nc, Nv(300 K) 경험식 확인 | 6.2×10¹⁵·T^1.5, 3.5×10¹⁵·T^1.5 | 3.22×10¹⁹, 1.82×10¹⁹ |
| 드리프트 속도(예) | μE = 1000 × 1000 | 10⁶ cm/s |

## 웹에서 직접 확인하지 못한 내용
다음은 일반적으로 알려진 내용을 썼고, 위 출처에서 같은 문장으로 확인하지는 못했다. 고치거나 출처를 붙일 수 있다.
- SiO₂ 밴드갭 약 9 eV, 4H-SiC 약 3.3 eV, GaN 약 3.4 eV(사이트에 이미 있던 값).
- 소자에 쓰는 도핑 농도 범위 10¹⁵~10²⁰ cm⁻³.
- 실리콘 포화 속도 약 10⁷ cm/s(ioffe 경험식의 계산값이며 본문은 "약"으로 적음).
- 서브스레숄드 전류가 확산 전류라는 설명, 속도 포화로 짧은 채널의 전류가 선형에 가까워진다는 설명.
- 채널 표면(산화막 계면) 산란으로 채널 이동도가 벌크보다 낮다는 설명, 채널을 옅게 도핑하는 설계.
- 이온 주입 도펀트의 활성화, 고용도 한계, SIMS가 비활성 도펀트도 센다는 설명.
- 실리콘 태양전지를 두껍게 만들어야 하는 이유(간접 천이)와 GaAs·GaN 계열을 광소자에 쓰는 이유.
- 극저온에서 아주 진한 도핑은 동결되지 않는다는 점(본문에는 쓰지 않음).

## 고친 내용 (기존 본문에서 바꾼 점)
- 기존 본문의 "재결합 속도가 캐리어 농도를 정한다"는 설명은 평형 농도에는 맞지 않아 뺐고, 평형에서는 생성과 재결합이 균형을 이룬다는 설명으로 바꿨다.
- 기존 확산 전류식의 부호 표기를 전자와 정공으로 나누어 썼다.
- 기존 표(밴드갭 영향 요인, 캐리어 농도 변수, 페르미 준위 분류·변수)는 모두 줄글로 바꿨다.
- 기존 "[실무 이슈]·[개선 방법]" 일반론은 근거가 약한 문장(스위칭 속도가 캐리어 농도에 비례한다는 식)을 덜어 냈다.
