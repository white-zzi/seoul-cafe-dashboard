/*
 reveal.js - 대시보드 요소가 위에서부터 하나씩 떠오르는 등장 효과 (12/4 추가, page1~10)
 - <head>에서 불러옴: html에 rv 클래스를 붙여 첫 화면이 그려지기 전에 내용을 숨겨 둠
 - 제목 → 카드 하나하나 → 큰 박스 하나하나 → 푸터 순서로 STEP ms씩 늦게 올라옴
   (카드·박스 묶음은 묶음 전체가 아니라 안의 카드가 각각 올라옴)
 - 통합창(index.html) 안에서 INTRO 뒤에 미리 불러 둔 page1은 대시보드가 화면에 나타날 때 시작
   (index.js가 보내는 "dash-shown" 신호, 다시 들어올 때마다 다시 재생)
 - '동작 줄이기' 설정이면 효과 없이 바로 보임
 - 실제 움직임(속도·거리)은 css/style.css 8번 섹션
*/
(function () {
    var STEP = 60;        // 요소 사이 시간차(ms)
    var MAX_STEPS = 10;   // 아래쪽 요소가 너무 늦게 나오지 않도록 최대 지연 = STEP × 10
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    var root = document.documentElement;
    root.classList.add("rv");

    // 이 안의 자식들을 하나씩 따로 올림 (묶음 상자 자체는 움직이지 않음)
    var EXPAND = ".sx, .sx-in, .oc, .oc-in, .p3s-cards, .p3s-grid, .sx-grid, .oc-grid, .p8grid";

    function collect() {
        var main = document.querySelector(".main-content");
        var items = [];
        if (!main) return items;
        (function walk(el) {
            Array.prototype.forEach.call(el.children, function (c) {
                if (/^(STYLE|SCRIPT|TEMPLATE)$/.test(c.tagName)) return;
                if (c.matches(EXPAND)) { c._rvBase = items.length; walk(c); }   // 묶음이 몇 번째 순서인지 기억
                else items.push(c);
            });
        })(main);
        return items;
    }

    // 12/4: 데이터를 불러온 뒤에 스크립트가 채우는 묶음(예: page8 상권별 전략 카드 4장)은
    //       처음 순서를 정할 때 비어 있어서 효과 없이 '떡' 나타났음 →
    //       묶음에 나중에 들어온 카드도 그때부터 하나씩 STEP 간격으로 올라오게 함
    var watched = false;
    function watchLate() {
        if (watched || !window.MutationObserver) return;
        watched = true;
        document.querySelectorAll(".main-content " + EXPAND.split(",").join(", .main-content ")).forEach(function (box) {
            new MutationObserver(function () {
                var fresh = Array.prototype.filter.call(box.children, function (c) {
                    return !c.classList.contains("rv-item") && !/^(STYLE|SCRIPT|TEMPLATE)$/.test(c.tagName);
                });
                fresh.forEach(function (el, i) {
                    // 위쪽 요소들 다음 순서로 (묶음 자리 + 카드 순번)
                    el.style.setProperty("--rv-delay", Math.min((box._rvBase || 0) + i, MAX_STEPS) * STEP + "ms");
                    el.classList.add("rv-item");
                });
            }).observe(box, { childList: true });
        });
    }

    function play() {
        watchLate();
        var items = collect();
        items.forEach(function (el, i) {
            el.classList.add("rv-item");
            el.style.setProperty("--rv-delay", Math.min(i, MAX_STEPS) * STEP + "ms");
        });
        root.classList.remove("rv-go");
        void root.offsetHeight;          // 다시 재생할 때 처음 상태로 되돌린 뒤 시작
        root.classList.add("rv-go");
    }

    var embedded = false;
    try { embedded = window.self !== window.top; } catch (e) { embedded = true; }

    window.addEventListener("message", function (ev) {
        if (ev.data && ev.data.type === "dash-shown") play();
    });

    document.addEventListener("DOMContentLoaded", function () {
        var hidden = false;
        if (embedded) {
            try { hidden = window.parent.document.body.classList.contains("intro-full"); } catch (e) { }
        }
        if (!hidden) play();
    });
})();
