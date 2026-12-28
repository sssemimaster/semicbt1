# 웨이퍼 세정 · 칩 도감 설명 출처

게임 `game/wash/index.html`의 도감 설명에 쓴 사실과 출처. 확인일 2026-12-24. 문장은 직접 다시 씀.
칩 무늬는 종류를 구분하기 위한 그림이며 실제 회로 배치가 아님.

| 항목 | 사용한 내용 | 출처 |
|---|---|---|
| DRAM | 1비트 = 트랜지스터 1 + 커패시터 1, 휘발성, 재충전 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12690185 |
| NAND 플래시 | 비휘발성, 블록 단위 지우기, 적층, SSD·USB·메모리 카드 | https://www.ibm.com/think/topics/nand-flash · https://www.techtarget.com/searchstorage/definition/3D-NAND-flash |
| CPU | 범용 연산, 연산 장치·캐시·제어 장치 | https://www.digitalocean.com/resources/articles/cpu-vs-gpu |
| GPU | 다수의 코어로 병렬 처리, 그래픽·AI 학습과 추론 | https://aws.amazon.com/compare/the-difference-between-gpus-and-cpus/ · https://www.ibm.com/think/topics/cpu-vs-gpu-machine-learning |
| 이미지 센서 | 화소의 포토다이오드가 빛을 전기 신호로 변환 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6703653 |
| MEMS 센서 | 매달린 추의 움직임을 전기 신호로 읽음, 가속도·자이로 | https://www.analog.com/en/resources/technical-articles/accelerometer-and-gyroscopes-sensors-operation-sensing-and-applications.html |
| DDI | 화소에 전압·전류 공급, 가늘고 긴 칩 모양 | https://alsi.semi.asmpt.com/en/applications/ic-micro-logic/ · https://uspto.report/patent/app/20220028775 |
| PMIC | 전압 변환·분배, 스마트폰·노트북·자동차 | https://www.analog.com/en/resources/analog-dialogue/articles/soc-it-to-me-supercharge-with-pmic.html · https://en.wikipedia.org/wiki/Power_management_integrated_circuit |
| SiC | 밴드갭 약 3.3 eV(Si 1.1 eV), 고전압·고온, 전기차 인버터 | https://www.digikey.com/en/articles/use-sic-and-gan-power-components-ev-design-requirements · https://www.mdpi.com/2813-6640/4/1/6/xml |
| GaN | 밴드갭 약 3.4 eV, 빠른 스위칭, 고속 충전기·고주파 | 위 SiC 항목과 같음 · https://pmc.ncbi.nlm.nih.gov/articles/PMC10673564 |
| LED | 청색 LED: 사파이어 기판 위 GaN 계열 층 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5764673 |
| 베어 웨이퍼 | 거울 연마, 300 mm 두께 775 µm | https://en.wikipedia.org/wiki/Wafer_(electronics) |

MEMS 마이크와 조명·백라이트 같은 흔한 쓰임새 일부는 위 문서를 따로 대조하지 않은 일반 상식.

## 팹 부품 8종 (2026-12-28 추가)

검색 6회, 검색 결과 요약 기준(본문 전체는 열지 않음). 문장은 직접 다시 씀.
게임의 물·거품·바람은 놀이 요소이고, 실제 세정 방법은 도감의 '실제 세정' 칸에 따로 적음.

| 항목 | 사용한 내용 | 출처 |
|---|---|---|
| 샤워헤드 | 수천 개의 구멍으로 가스 분배, 챔버에서 분리해 세정 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11848218 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9406534 · https://www.uct.com/services/cleaning-coating/default.aspx |
| 정전척 | 오염물이 쌓이면 흡착력 저하, 플라즈마 세정, 분리 세정 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8454758 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10410845 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10391526 |
| 포커스 링 | 가장자리 플라즈마 균일, Si·SiC·석영, 마모 소모품 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11587770 · https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9699281/ |
| 석영 보트·튜브 | 불산 계열 세정, 로 안 가스 세정 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5259888 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7059848 |
| 포토마스크 | SPM, 오존수, 메가소닉, 초순수, 석영 기판 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7169253 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7462248 |
| CMP 패드 | 폴리우레탄, 홈, 고압 초순수 분사와 컨디셔닝 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6806193 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12344702 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9132524 |
| FOUP | 전용 세정기, 뜨거운 초순수와 건조 | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11097320 · https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9579697 |

따로 대조하지 않은 일반 상식: 샤워헤드 재질(알루미늄·실리콘), 정전척 재질(세라믹), FOUP의 25장과 플라스틱 재질.
부품 그림은 종류를 알아보기 위한 것이며 실제 치수·구조가 아님.
