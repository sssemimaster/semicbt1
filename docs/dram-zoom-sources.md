# DRAM 확대 화면(game/zoom) 자료 출처

확인일: 2026-12-24. 화면의 "출처" 버튼에도 같은 목록이 있음.

## 표시 기준

- "공개 규격 기준": 외형 치수를 공개 자료에서 가져온 화면
- "대표 모식도": 회사별 내부 설계는 공개되지 않아, 공개된 원리와 대략의 치수로 다시 그린 화면. 특정 제품의 실제 도면이 아님

## 모듈 · 패키지

- DDR5 SO-DIMM 262핀, 69.6 × 30mm, 온모듈 PMIC · SPD 허브: https://www.farnell.com/datasheets/4530576.pdf
- SO-DIMM 기판 치수 69.6 × 30 × 1.2mm: https://resources.lexar.com/download/1561/data-sheet/14776/lexar-ddr5-standard-so-dimm-memory-datasheet-48005600.pdf
- 16GB 1Rx8 = 16Gb(2G×8) 칩 8개: https://www.uttc.com.tw/wp-content/uploads/2025/12/DDR5_SoDIMM_16Gb_A-die_based_Rev.1.1.pdf
- 16Gb DDR5 x8 패키지 7.5 × 11mm, 78볼, 32뱅크: https://mm.digikey.com/Volume0/opasdata/d220001/medias/docus/7969/16gb-ddr5-sdram-dierevd.pdf
- DDR5 PMIC가 모듈로 옮겨 온 배경: https://semiconductor.samsung.com/news-events/tech-blog/optimized-ddr5-dimm-solutions-powering-leading-edge-server-memory-modules/
- BOC 패키지와 와이어 본딩 (16Gb DDR5 분석 사례): https://www.techinsights.com/blog/nanya-1b-nm-16gb-ddr5-dram-full-process-essentials

## 다이 · 셀

- 16Gb DDR5 다이 면적 66~75mm², 셀 면적 0.0020~0.0023µm²: https://www.techinsights.com/blog/industry-leading-ddr5-technology
- CXMT 16Gb 다이·셀 배선 간격 분석: https://library.techinsights.com/public/sectioned-blog-viewer/970f67a7-929e-40b2-9879-4ab158173f98?b=banner3
- 뱅크당 65,536행: https://www.vlsimentor.com/ddr/ddr5-bank-group-enhancements
- MAT 한 변 셀 512~1,024개, 계층 구조: https://arxiv.org/pdf/2204.10387
- 감지 증폭기 · 서브 워드라인 드라이버 배치: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6545933
- 6F² 셀, 매립 워드라인, 새들핀 트랜지스터: https://arxiv.org/pdf/2306.03366
- DRAM 셀 구조와 계층: https://arxiv.org/pdf/2405.02499
- 셀 2개가 비트라인 콘택 공유: https://patents.google.com/patent/WO2013002884A1
- 커패시터 종횡비 20:1~100:1: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11289487
- 고유전막 ZrO₂/Al₂O₃/ZrO₂, TiN 전극: https://jsts.org/jsts/XmlViewer/f384696

## 제작 과정

- 뒷면 연삭 두께, 조립 공정: https://www.semiconductors.org/wp-content/uploads/2018/08/2007Assembly-Packaging.pdf
- BGA의 와이어 본딩·플립칩과 솔더볼: https://irds.ieee.org/images/files/pdf/2024/2024IRDS_EPT-Part1.pdf

## 화면에 쓴 값과 근거 수준

- 공개 규격·데이터시트 값: 모듈 69.6×30×1.2mm, 262핀, 패키지 7.5×11mm·78볼, 뱅크 32개
- 분석 업체 공개값: 다이 면적 66~75mm², 셀 면적 0.0020~0.0023µm²
- 일반 지식(위 링크에서 직접 확인하지 않음): 잉곳 성장, 웨이퍼 두께 0.775mm, DDR5 리프레시 주기 32ms, 실리콘 격자 상수
- 모식도(실제 도면 아님): 노트북 내부 배치, 모듈 소자 배치, 다이의 뱅크 배치, MAT·셀 배열·셀 단면의 형태
- 셀 배열 간격 48×42nm는 공개된 셀 면적(약 0.002µm²)에 맞춰 잡은 값
- 제작 과정의 불량 다이 위치와 다이 개수(928개)는 화면의 배치로 만든 예시
