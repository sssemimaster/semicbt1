# 방문·유입·사업 숫자 보는 법 (설정 가이드)

작성: 2026-12-21. 대상: 사이트 운영자(코드를 몰라도 따라 할 수 있게 적었습니다).

## 0. 어디서 무엇을 보나

| 알고 싶은 것 | 보는 곳 | 상태 |
| --- | --- | --- |
| 방문자 수·인기 페이지·국가·기기 | Cloudflare Web Analytics 대시보드 | 이미 켜져 있음 (설정 불필요) |
| 어느 경로로 왔나(인스타·검색·직접), 어디까지 갔나(가입·학습·결제) | GA4 + Looker Studio | **PR #87 병합 + 아래 2~4단계 설정 필요** |
| 가입·학습·결제·해금·환불 숫자(정확한 값) | `semicbt-api` 저장소 Actions → "운영 지표 요약" | 서버 저장소 PR #51 병합 후 버튼 한 번 |

앞의 둘(방문·유입)은 브라우저에서 모으는 숫자라 광고 차단 도구에 일부 가려질 수 있습니다. 셋째(사업 숫자)는 서버가 직접 세므로 정확합니다. 두 쪽을 같이 보면 "방문 → 가입 → 결제" 흐름이 이어집니다.

## 1. 순서 (체크리스트)

1. PR #87(이벤트 추가)을 병합한다. 병합 뒤 몇 분 안에 사이트에 반영된다.
2. Google Tag Manager(GTM)에서 변수·트리거·태그를 만든다 (3단계).
3. GA4에서 맞춤 측정기준을 등록하고 데이터 보존 기간을 14개월로 바꾼다 (4단계).
4. Looker Studio에서 대시보드 한 장을 만든다 (5단계).
5. 인스타그램 프로필·릴스 링크에 UTM을 붙인다 (6단계).
6. `semicbt-api`의 PR #51을 병합하고, Actions에서 "운영 지표 요약"을 한 번 실행한다.

## 2. 사이트가 보내는 이벤트 (PR #87)

`window.dataLayer`에 `{ event: 이름, ...값 }`을 넣는 방식입니다. 개인 식별 정보(이름·이메일·계정 ID)는 들어 있지 않습니다.

| 이벤트 | 언제 | 같이 보내는 값 |
| --- | --- | --- |
| `landing` | 사이트를 열 때(페이지를 불러올 때마다) | `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `ref_host`(이전 사이트 주소의 도메인만) |
| `view` | 화면을 옮길 때 | `view`(화면 이름) |
| `guide_open` | 사용 안내를 열 때 | - |
| `guide_cta` | 안내 안의 버튼을 누를 때 | `action`(누른 버튼) |
| `study_start` | 문제·면접 연습을 시작할 때 | `mode`, `count` |
| `study_complete` | 연습을 끝내 결과 화면이 뜰 때 | `mode`, `total` |
| `theory_open` | 이론 글을 열 때 | `theory_id`, `category` |
| `attend` | 출석(회로 새기기) | `days`(누적 일수) |
| `sign_up` / `login` | 구글 로그인 직후 (처음이면 `sign_up`) | `method` |
| `begin_checkout` | 충전 팩 결제를 시작할 때 | `pack` |
| `token_purchase` | 결제가 반영되어 토큰이 들어왔을 때 | `tokens` |
| `unlock` | 토큰으로 콘텐츠를 해금했을 때 | `content` |

## 3. GTM 설정 (Google Tag Manager, 컨테이너 `GTM-PM4J78PN`)

화면 이름은 Google이 바꾸는 일이 잦아 조금 다를 수 있습니다. 먼저 이미 있는 것을 확인하세요: **태그** 목록에 "Google 태그(GA4)" 또는 "GA4 구성" 태그가 있고 측정 ID(`G-...`)가 들어 있으면 그대로 쓰면 됩니다. 없다면 GA4 속성에서 측정 ID를 확인해 새로 만듭니다. 이 컨테이너 안을 제가 볼 수 없어서, 거기까지는 확인하지 못했습니다.

**3-1. 변수 (사용자 정의 변수 → 새로 만들기 → "데이터 영역 변수")**
이벤트 표의 "같이 보내는 값" 이름마다 하나씩 만듭니다. "데이터 영역 변수 이름"에는 표의 이름을 **글자 그대로** 적습니다(`utm_source`, `ref_host`, `view`, `mode`, `count`, `total`, `theory_id`, `category`, `action`, `days`, `method`, `pack`, `tokens`, `content`, `utm_medium`, `utm_campaign`, `utm_content`). 변수 이름은 `dlv - utm_source`처럼 붙이면 찾기 쉽습니다. 버전은 기본값(버전 2)을 둡니다.

**3-2. 트리거 (새로 만들기 → "맞춤 이벤트")**
- 이름: `사이트 이벤트 전체`
- 이벤트 이름: 아래 한 줄을 넣고 **"정규 표현식 일치 사용"**을 체크합니다.
  `^(landing|view|guide_open|guide_cta|study_start|study_complete|theory_open|attend|sign_up|login|begin_checkout|token_purchase|unlock)$`
- 발생 시점: 모든 맞춤 이벤트. Google 문서는 `.*` 같은 넓은 정규식을 조심하라고 안내하므로, 위처럼 이름을 하나씩 적은 좁은 식을 씁니다.

**3-3. 태그 (새로 만들기 → "Google 애널리틱스: GA4 이벤트")**
- 구성 태그(또는 측정 ID): 위에서 확인한 것
- 이벤트 이름: `{{Event}}` (기본 제공 변수 "Event"를 켜 두어야 보입니다. 푸시된 맞춤 이벤트 이름이 들어갑니다)
- 이벤트 매개변수: 3-1에서 만든 변수를 같은 이름으로 한 줄씩 추가 (매개변수 이름 `utm_source` ← 값 `{{dlv - utm_source}}` ...). 값이 없는 이벤트에서는 빈 값으로 가니 걱정하지 않아도 됩니다.
- 트리거: 3-2에서 만든 것

**3-4. 확인**: GTM의 "미리보기"로 사이트(`https://semicarve.com`)를 열고, 화면을 옮기거나 문제를 풀어 보면 `view`, `study_start` 같은 이벤트가 왼쪽에 쌓이고 태그가 "Fired"로 뜨면 됩니다. 마지막에 "제출(게시)"을 눌러야 실제로 적용됩니다.

## 4. GA4 설정

**4-1. 맞춤 측정기준 등록** (관리 → 데이터 표시 → 맞춤 정의 → 맞춤 측정기준 만들기, 범위 "이벤트")
이벤트 매개변수는 **등록해야 보고서에 나옵니다.** 등록 뒤 보고서에 보이기까지 보통 24~48시간이 걸립니다. 표준 속성은 이벤트 범위 맞춤 측정기준을 50개까지 만들 수 있습니다. 대시보드에 쓸 것만 등록하세요.

권장: `utm_source`, `utm_medium`, `utm_campaign`, `ref_host`, `view`, `mode`, `pack`, `content`, `category`, `action` (10개)

**4-2. 데이터 보존 기간 14개월로 변경** (관리 → 데이터 수집 및 수정 → 데이터 보존 → 이벤트 데이터 보존)
기본값은 2개월입니다. 탐색 보고서와 깔때기 보고서는 이 기간 안의 데이터만 보여 줍니다. 표준 속성에서 고를 수 있는 최댓값은 14개월입니다. 더 오래 남기려면 BigQuery로 내보내야 합니다.

**4-3. 핵심 이벤트 표시**: `sign_up`, `token_purchase`를 핵심 이벤트로 표시하면 유입 경로별 전환을 바로 비교할 수 있습니다.

## 5. Looker Studio 대시보드 (무료, 한 장)

looker studio에서 데이터 소스를 "Google 애널리틱스"로 연결하고 아래 칸을 만듭니다.

1. 위쪽 숫자 4개: 방문(세션), 신규 사용자, `sign_up` 수, `token_purchase` 수
2. 일별 선 그래프: 세션과 `study_start`
3. 유입 표: `utm_source` / `ref_host` 별 `landing` 수, `sign_up` 수 (인스타 릴스가 실제로 가입까지 이어지는지 보는 칸)
4. 깔때기(표로 충분): `landing` → `study_start` → `study_complete` → `sign_up` → `begin_checkout` → `token_purchase`
5. 인기 콘텐츠: `theory_open`의 `category`, `unlock`의 `content`

Looker Studio는 GA4 데이터 API 할당량의 제한을 받습니다. 차트를 너무 많이 넣으면 "할당량 초과"가 뜰 수 있으니 한 장에 칸 10개 안팎으로 유지하세요.

## 6. 인스타그램 링크에 UTM 붙이기

프로필 링크·릴스 설명·스토리 링크마다 주소 끝에 붙입니다. 사이트의 `landing` 이벤트가 이 값을 읽어 GA4로 보냅니다.

- 프로필 링크: `https://semicarve.com/?utm_source=instagram&utm_medium=social&utm_campaign=profile`
- 릴스마다: `utm_campaign=reel_<번호나 주제>` 처럼 구분 (예: `reel_01`)
- 규칙: 전부 영문 소문자, 공백 없이, 같은 뜻은 항상 같은 철자. (`Instagram`과 `instagram`은 다른 값으로 집계됩니다.)

## 7. 개인정보 주의

- 위 이벤트와 서버 지표는 **집계용**입니다. `privacy.html`이 설명하는 범위(Cloudflare Web Analytics, Google 태그 관리자·애널리틱스 사용)와 같습니다.
- "누가 어느 페이지를 봤는지"를 계정과 묶어 저장하거나, 이벤트에 이메일·이름·계정 ID를 넣으면 개인정보 처리 범위가 달라져 방침을 고쳐야 합니다. 그렇게 바꾸기 전에는 먼저 상의하세요.
- 운영 지표 요약(Actions)에는 계정 ID가 나오지 않습니다.

## 8. 근거와 한계

확인한 자료 (2026-12-21):

- GTM 맞춤 이벤트 트리거(정규식 사용 체크, 좁은 정규식 권장): https://support.google.com/tagmanager/answer/7679219
- GTM 데이터 영역 변수 만들기: https://support.google.com/tagmanager/answer/6164391
- GTM 데이터 레이어 / `dataLayer.push` 문법: https://developers.google.com/tag-platform/devguides/datalayer
- GA4 이벤트 범위 맞춤 측정기준(한도 50개, 반영 24~48시간): https://support.google.com/analytics/answer/14240153
- GA4 데이터 보존(이벤트 데이터 2개월/14개월, 탐색·깔때기 보고서에만 적용): https://support.google.com/analytics/answer/7667196

확인하지 못한 것:

- 우리 GTM 컨테이너와 GA4 속성의 현재 설정(구성 태그 유무, 이미 만들어 둔 태그). 3단계 첫 문단의 확인이 필요합니다.
- GTM·GA4·Looker Studio 화면의 메뉴 이름은 수시로 바뀝니다. 위 이름이 안 보이면 문서 링크의 최신 화면을 따르세요.
