/*
 shared.js - 요약 페이지(page3~10) 공통 설정과 도우미 함수
 각 페이지 js(js/pages/pageN_summary.js)보다 먼저 불러와야 함.
*/

/* JSON 데이터 폴더 (원본: ../outputs(차트,결과표)/jj_visualization_guide/jj_json/) */
const JSON_BASE = "data/jj_json/";

/* 차트 글꼴 (Chart.js 전체 기본값으로 씀) */
const CHART_FONT = '"Pretendard","Noto Sans KR",sans-serif';

/* id로 요소를 찾아 내용(HTML)을 넣음. 요소가 없으면 그냥 넘어감 */
function setHTML(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

/* JSON 파일 읽기. 실패하면 name(없으면 주소)을 담은 오류를 냄 */
function fetchJSON(url, name) {
    return fetch(url).then(r => {
        if (!r.ok) throw new Error(name || url);
        return r.json();
    });
}

/* 소수 첫째 자리 퍼센트: 12.345 → "12.3%" */
function pct1(v) {
    return v.toFixed(1) + "%";
}

/* 가로 막대 한 줄 (라벨 | 막대 | 값). 최소 2% 너비는 보이게 함
   rowClass: 줄에 붙일 클래스, rowStyle: 줄에 직접 줄 스타일(없으면 생략) */
function barRow(label, val, max, color, txt, rowClass = "p4c-row", rowStyle = "") {
    const style = rowStyle ? ` style="${rowStyle}"` : "";
    return `<div class="${rowClass}"${style}><span>${label}</span><span class="t"><i style="width:${Math.max(2, val / max * 100)}%;background:${color}"></i></span><b>${txt}</b></div>`;
}

/* 참고: 만원 표시 함수 man 은 일부러 페이지마다 따로 둠.
   page3~6은 "원" 단위 값을 받아 만원으로 바꾸고(÷10000),
   page7·8·10은 이미 "만원" 단위인 값을 받음(page10은 뒤에 "만"까지 붙임). 이름은 같지만 하는 일이 달라 합치면 숫자가 틀어짐. */

/* 12/4: 숫자 축(linear)의 가로 눈금선이 축 바깥 왼쪽으로 삐져나오던 짧은 선(tick 표시) 없앰
   (ㄴ자 축 선 안쪽에서만 눈금선이 보이게). 대신 숫자와 축 사이 간격은 예전과 같게 11px 유지
   - 차트가 있는 page3·4·5·6·9·10에 한 번에 적용 */
if (window.Chart) {
    Chart.defaults.set("scales.linear", { grid: { drawTicks: false }, ticks: { padding: 11 } });
}

/* 12/4: 후보 유형 4색 기준 (page5·6 전용, 브랜드 색과 별개). css/summary.css 의 :root 변수와 같은 값
   text: 글자 / graph: 그래프·점 / bg: 바탕 */
const TYPE_TONE = {
    "우선 검토형": { text: "#16856A", graph: "#16856A", bg: "#eaf5f1" },
    "위험 검토형": { text: "#d6336c", graph: "#d6336c", bg: "#fdecef" },
    "수요 검토형": { text: "#2f5aa8", graph: "#2f5aa8", bg: "#e8eef8" },
    "신중 검토형": { text: "#c47f00", graph: "#f19e04", bg: "#fef6e7" }
};
/* 그래프용 색만 뽑은 것: TYPE_GRAPH["우선 검토형"] → "#6db59c" */
const TYPE_GRAPH = Object.fromEntries(Object.entries(TYPE_TONE).map(([k, v]) => [k, v.graph]));

/* 12/4: 브랜드 5색 기준 (page9·page10 전용). css/summary.css 의 --br-* 변수와 같은 값
   graph: 그래프 / text: 글자·큰 숫자. 브랜드 색은 여기서만 정하고 페이지에서는 가져다 씀 */
const BRAND_TONE = {
    "투썸플레이스": { graph: "#d0384a", text: "#d0384a" },
    "메가MGC커피":  { graph: "#e0a800", text: "#c49200" },
    "이디야커피":   { graph: "#2f5aa8", text: "#2f5aa8" },
    "빽다방":       { graph: "#2a9d8f", text: "#2a9d8f" },
    "컴포즈커피":   { graph: "#5c4a3d", text: "#5c4a3d" }
};
/* 그래프용 색만 뽑은 것: BRAND_GRAPH["투썸플레이스"] → "#d0384a" */
const BRAND_GRAPH = Object.fromEntries(Object.entries(BRAND_TONE).map(([k, v]) => [k, v.graph]));
