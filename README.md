# 서울시 카페 창업 전략 대시보드 — web 폴더 가이드

학원 팀프로젝트(이재정 · 김희진 · 이상원) 웹 대시보드입니다.
서울시 골목상권분석정보(2024–2025, 분기 평균)로 카페 창업 후보 상권과 전략을 보여 줍니다.

이 문서는 **폴더를 처음 여는 사람이 화면을 열고, 원하는 곳을 찾아 고칠 수 있도록** 정리한 안내서입니다.
날짜별로 무엇을 바꿨는지는 아래 [작업 기록](#8-작업-기록) 파일을 보세요.

---

## 1. 여는 방법

| 방법 | 설명 |
|---|---|
| **더블클릭** | `index.html`을 바로 열어도 됩니다. 데이터가 `js/offline-data.js`에 묶여 있어 서버 없이도 차트·지도가 나옵니다. |
| **로컬 서버** (권장) | VS Code의 Live Server, 또는 이 폴더에서 `python -m http.server` 실행 후 http://localhost:8000/ |

- 처음 열면 **INTRO(표지)** 가 나오고, 아래로 스크롤하거나 화면을 위로 끌면 대시보드가 올라옵니다.
- 페이지 하나만 따로 볼 때는 `page3.html`처럼 직접 열면 됩니다 (헤더·사이드바가 함께 보이는 단독 화면).

### 주소(해시)로 바로 가기
| 주소 | 화면 |
|---|---|
| `index.html#intro-cover` | INTRO 표지 |
| `index.html#intro-workflow` | INTRO 프로젝트 워크플로우 |
| `index.html#page1` ~ `#page10` | 대시보드 각 페이지 |

---

## 2. 화면 구성

`index.html`은 껍데기(헤더 + 사이드바)이고, 오른쪽 화면은 iframe 안에 각 페이지 html을 불러와 보여 줍니다.

| 사이드바 | 페이지 | 파일 | 페이지 스크립트 | 쓰는 데이터 |
|---|---|---|---|---|
| INTRO | 표지 · 워크플로우 | `intro.html` | `js/intro.js` | — |
| 1. 시장 | 시장 상황 | `page1.html` | (html에 숫자 직접 입력) | — |
| | 개폐업 현황 | `page2.html` | (html에 숫자 직접 입력) | jj_09 · 10 · 21 기준 값 |
| 2. 영향 요인 | 경쟁·매출수준 영향 | `page3.html` | `js/pages/page3_summary.js` | jj_12 · 21 · 22 · 24 |
| | 인구·통계 분석 | `page4.html` | `js/pages/page4_summary.js` | jj_02 · 14 · 16 · 17 |
| 3. 후보 상권 | 후보 상권 분류 | `page5.html` | `js/pages/page5_summary.js` | jj_29 · 30 · 35 |
| | 후보 구성·특성 | `page6.html` | `js/pages/page6_summary.js` | jj_30 · 32 · 34 |
| | 지도·우선검토 목록 | `page7.html` | `js/pages/page7_summary.js` | jj_28, `web_data/candidate_gu.json`, `web_data/seoul_gu_boundary.json` |
| 4. 전략 | 상권별 창업 전략 | `page8.html` | `js/pages/page8_summary.js` | jj_34 · 37 · 38 · 39 |
| | 브랜드 비교·결론 | `page9.html` | `js/pages/page9_summary.js` | jj_12 · 14 · 20 · 29 · 40 · 41 · 44 |
| | 창업비용 | `page10.html` | `js/pages/page10_summary.js` | `data/startup_cost/startup_cost.json` |

- page1·page2는 숫자가 html에 바로 적혀 있습니다. 숫자를 바꾸려면 html을 고치세요.
- page3~10은 스크립트가 JSON을 읽어 카드·표·차트를 그립니다. 제목과 설명 글은 html에, 숫자와 그래프는 스크립트에 있습니다.
- 데이터 출처는 각 페이지 하단 푸터에 적혀 있습니다.

### 화면 동작
| 동작 | 담당 파일 |
|---|---|
| 사이드바 메뉴 · 주소에 따라 화면 바꾸기 | `js/index.js` |
| INTRO에서 스크롤·드래그하면 대시보드가 올라옴 | `js/index.js`, `js/intro.js` |
| PROJECT WORKFLOW 열기/닫기 (버튼이 벽 안으로 숨었다 나옴) | `js/intro.js`, `css/pages/intro.css` |
| 페이지 맨 아래/맨 위에서 더 스크롤하면 다음/이전 페이지 (게이지 표시) | `js/main.js`, `css/style.css` 10번 섹션 |
| page1 맨 위에서 위로 스크롤하면 INTRO로 | `js/main.js` |
| 요소가 위에서부터 하나씩 떠오르는 등장 효과 | `js/reveal.js`, `css/style.css` 8번 섹션 |
| 큰 숫자 카운트업 (page1 · page2 · page10) | `js/countup.js` — 숫자 요소에 `data-count`만 붙이면 됨 |

> 컴퓨터에서 '동작 줄이기(reduce motion)'를 켜 두면 등장 효과와 카운트업 없이 바로 보입니다.

---

## 3. 폴더 구조

```
web(대시보드 개발 영역)/
├─ index.html            통합 화면 (헤더 + 사이드바 + 페이지 iframe)
├─ intro.html            INTRO 표지 + 프로젝트 워크플로우
├─ page1.html ~ page10.html
│
├─ css/
│  ├─ style.css          전체 공통 (섹션 1~10)
│  ├─ summary.css        page3~10 공통 부품 + 색 기준 변수
│  └─ pages/             페이지 전용 스타일 (index, intro, page1~10)
│
├─ js/
│  ├─ embed.js           iframe 안에서 열렸는지 표시 (모든 page의 <head>)
│  ├─ reveal.js          등장 효과
│  ├─ countup.js         숫자 카운트업
│  ├─ main.js            page1~10 공통: 페이지 이동 · 스크롤 페이지 넘기기
│  ├─ shared.js          요약 페이지 공통 도우미 + 색 기준 + Chart.js 기본값
│  ├─ index.js           index.html 동작
│  ├─ intro.js           intro.html 동작
│  ├─ offline-data.js    모든 JSON을 묶어 둔 파일 (자동 생성, 직접 고치지 않기)
│  └─ pages/             page3~10 그리는 스크립트 (pageN_summary.js)
│
├─ data/
│  ├─ jj_json/           분석 결과 JSON 33개 (jj_A ~ jj_F)
│  ├─ outputs/           창업 위험 · 특수상권 시각화 JSON
│  └─ startup_cost/      창업비용 JSON (page10)
├─ web_data/             지도용 데이터 (후보 상권 경계, 상권→구 배정, 서울 자치구 경계)
├─ img/cover-bg.jpg      INTRO 배경 사진
├─ vendor/               Chart.js, Leaflet (인터넷 없이도 동작하도록 폴더에 포함)
├─ tools/make_offline_data.py   offline-data.js 다시 만들기
├─ archive/              백업 · 테스트 · 정리 때 뺀 코드 (화면에서 쓰지 않음)
│
├─ README.md             이 문서
├─ 변경내역_1204.md       12/4 디자인 수정 내역
└─ 작업기록_1204_1206.md  12/4 · 12/6 날짜별 작업 기록
```

### data/jj_json 묶음
| 폴더 | 내용 |
|---|---|
| `jj_A_market_data` | 상권별 분기·연간 기본 데이터 |
| `jj_B_sales_store` | 상권 종류별 매출 · 점포 수 · 경쟁 수준 |
| `jj_C_statistical_analysis` | 상관분석 · 회귀모형 성능 · 주요 계수 |
| `jj_D_openclose` | 개업 · 폐업 |
| `jj_E_candidate` | 후보 상권 561곳 · 우선 검토 상권 · 분류 기준값 |
| `jj_F_strategy_brand` | 창업 전략 · 브랜드 비교 · 최종 결론 |

---

## 4. CSS 규칙

**불러오는 순서:** `style.css` → `summary.css` (page3~10만) → `pages/페이지명.css`
뒤에 오는 파일이 우선입니다. 한 페이지만 바꾸려면 `pages/페이지명.css`에 쓰세요.

| 파일 | 고칠 때 |
|---|---|
| `css/style.css` | 모든 페이지에 똑같이 적용할 것 (제목 크기, 푸터, 사이드바, 모바일 등) |
| `css/summary.css` | page3~10의 카드(`p3s-`), 막대(`p4c-`), 표, 색 기준 변수 |
| `css/pages/intro.css` | INTRO 표지·워크플로우 (12/6 다크 테마는 파일 맨 끝 블록) |
| `css/pages/index.css` | 통합 화면 헤더·사이드바 |
| `css/pages/pageN.css` | 해당 페이지 전용 (page4는 공통만 써서 파일 없음) |

`style.css` 섹션: 1 기본 · 2 헤더 · 3 레이아웃·제목 · 4 사이드바 · 5 패널·푸터 · 6 모바일(760px 이하) · 7 통합창 · 8 등장 효과 · 9 요약 페이지 카드 간격 · 10 스크롤 페이지 넘기기 게이지

> 일부 기본 규칙에 `!important`가 걸려 있습니다. 페이지 css에서 값을 바꿨는데 반영되지 않으면 원래 규칙에 `!important`가 있는지 확인하세요.

---

## 5. 색 기준

색은 아래 두 곳에 **같은 값**으로 적혀 있습니다. 바꿀 때는 두 곳을 함께 고치세요.
- CSS: `css/summary.css` 맨 위 `:root` 변수
- 차트(JS): `js/shared.js`의 `TYPE_TONE`, `BRAND_TONE`

### 후보 유형 4색 (page5 · 6)
| 유형 | 글자 | 그래프 | 바탕 | CSS 변수 |
|---|---|---|---|---|
| 우선 검토형 | `#16856A` | `#16856A` | `#eaf5f1` | `--pri-*` |
| 위험 검토형 | `#d6336c` | `#d6336c` | `#fdecef` | `--dan-*` |
| 수요 검토형 | `#2f5aa8` | `#2f5aa8` | `#e8eef8` | `--dem-*` |
| 신중 검토형 | `#c47f00` | `#f19e04` | `#fef6e7` | `--cau-*` |

### 브랜드 5색 (page9 · 10)
| 브랜드 | 그래프 | 글자 | CSS 변수 |
|---|---|---|---|
| 투썸플레이스 | `#d0384a` | `#d0384a` | `--br-twosome` |
| 메가MGC커피 | `#e0a800` | `#c49200` | `--br-mega` |
| 이디야커피 | `#2f5aa8` | `#2f5aa8` | `--br-ediya` |
| 빽다방 | `#2a9d8f` | `#2a9d8f` | `--br-paik` |
| 컴포즈커피 | `#5c4a3d` | `#5c4a3d` | `--br-compose` |

### 그 밖의 색
- 남색 `#17243a`: 헤더, INTRO 배경, 페이지 넘기기 게이지
- 하늘색 `#8fb3f0`: INTRO 강조 글자, 게이지 채움
- 글꼴: Pretendard → Noto Sans KR 순서 (`css/style.css` 1번 섹션)

---

## 6. 자주 하는 수정

| 하고 싶은 것 | 고칠 곳 |
|---|---|
| 페이지 제목·설명 문구 | page3~10은 `pageN.html`의 `.page-title`, page1·2는 맨 위 `<h1>`(`.sx-h`, `.oc-h`) 주변 |
| page1·page2 숫자 | `page1.html`, `page2.html` (카운트업은 `data-count` 붙은 글자 그대로 끝남) |
| page3~10 숫자·차트 | `js/pages/pageN_summary.js` 또는 원본 JSON |
| 그래프 단위 표시 | 차트 축 제목은 `pageN_summary.js`, 그래프 아래 설명(`p4c-cap`)은 html |
| 사이드바 메뉴 이름 | `index.html`의 `#shellNav` (각 페이지 `<title>`도 함께) |
| INTRO 문구·워크플로우 카드 | `intro.html` |
| 출처 | 각 페이지 하단 `<footer>` |
| 등장 효과 속도 | `js/reveal.js` 맨 위 `STEP`, 움직임은 `css/style.css` 8번 섹션 |
| 카운트업 속도 | `js/countup.js`의 `DURATION` |
| 스크롤로 넘어가는 데 필요한 양 | `js/main.js`의 `WHEEL_GOAL`(휠), `TOUCH_GOAL`(터치) |

### ⚠ JSON을 고쳤다면 꼭 할 일
`js/offline-data.js`가 데이터 요청을 가로채 **미리 묶어 둔 JSON**을 돌려줍니다.
`data/`나 `web_data/`의 파일을 고친 뒤 아래를 실행하지 않으면, 서버로 열어도 **고치기 전 숫자**가 보입니다.

```
python tools/make_offline_data.py
```

---

## 7. 알아 둘 점

- **만원 표시 함수 `man`은 페이지마다 다릅니다.** page3~6은 '원' 값을 만원으로 바꾸고, page7·8·10은 이미 '만원'인 값을 받습니다. 이름이 같아도 합치면 숫자가 틀어집니다 (`js/shared.js` 끝 설명).
- **지도(page7)** 는 외부 지도 타일 대신 서울 자치구 경계(`web_data/seoul_gu_boundary.json`)를 배경으로 그립니다. 상권→구 배정은 경계가 가장 많이 겹치는 구 기준입니다 (`web_data/candidate_gu.json`).
- **후보 상권 수는 561곳**, 3-3 TOP 10은 점포 20개 이상 상권만 대상입니다.
- `archive/`는 화면에서 쓰지 않습니다. 원본 상세 페이지(`pageN_detail.html`), 수정 전 백업, 테스트 html, 점검 스크립트가 들어 있습니다.

### 남은 확인 사항
- page3~9 하단 '상세 페이지' 링크: 파일이 `archive/`에 있어 지금은 열리지 않음 (링크를 뺄지, 파일을 되돌릴지 결정 필요)
- page1 원 통계 출처: 지금 푸터는 유튜브 영상을 출처로 적고 있음

---

## 8. 작업 기록

| 파일 | 내용 |
|---|---|
| `작업기록_1204_1206.md` | 12/4 코드 정리 · 디자인 수정, 12/6 최종 다듬기 (INTRO 업그레이드, 글자 다듬기, 스크롤 페이지 넘기기, 단위·설명 보강, 그래프 계산 점검) |
| `변경내역_1204.md` | 12/4 저녁 디자인 수정을 요청별로 정리한 표, 색 기준 |

### 통합 과정 요약 (12/3)
- 팀원별로 만든 page1~9와 데이터를 한 폴더로 묶고 `index.html`(헤더 + 사이드바 + iframe)을 새로 만듦
- 데이터 경로를 폴더 안(`data/jj_json/`, `data/outputs/`)으로 변경
- page3~9를 발표용 요약 화면(`pageN_summary.js`)으로 교체, 원본은 `pageN_detail.html`로 `archive/`에 보관
- 지도 라이브러리(Leaflet)·Chart.js를 `vendor/`에 넣어 인터넷 없이도 동작
- 12/3 검토 반영: 후보 563 → 561곳, 4-1 매출을 중앙값(jj_34)으로 통일
