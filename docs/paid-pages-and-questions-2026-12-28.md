# 유료 글 검색 페이지와 면접 대비 질문 (2026-12-28)

## 문제
`theory/<id>/` 의 유료 글 47편은 본문과 설명(meta description)이 안내문 한 줄로 모두 같았다. (근거: `data/theories.json`, `scripts/build_pages.py`)

## 바꾼 것
- 페이지 생성 때 서버 `/preview/<id>` 응답(잠긴 글은 첫 절, 무료 맛보기는 전체)을 받아 넣고 `data/teasers.json` 에 보관
- 유료 구간 표시용 구조화 데이터(`isAccessibleForFree`, `hasPart.cssSelector`)
- `data/guide_questions.json`: 유료 글 47편 × 질문 3개(ko·en)

## 출처
| 내용 | 출처 |
|---|---|
| 유료 콘텐츠 구조화 데이터 작성법 | https://developers.google.com/search/docs/appearance/structured-data/paywalled-content |
| 질문의 근거 | 각 글의 절 제목과 상황별 대처 항목 (semicbt-api `premium-ko`, 한국어 파일이 없는 글은 `premium-en`) |

## 주의
- 질문은 실제 기업 기출이 아니라 본문으로 만든 연습 질문 (화면에도 같은 안내). 운영자 검토 필요
- 검색 노출과 유입이 늘어나는지는 아직 측정하지 않음
