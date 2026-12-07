/*
 intro.js - INTRO(intro.html) 동작
 1. 워크플로우 패널 열기 / 닫기
 2. 스크롤(휠·터치·키보드)하면 index.html에 알려서 대시보드로 넘어감 (워크플로우가 닫혀 있을 때만)
 3. index.html이 보내는 메시지 처리
*/
(function () {
    var body = document.body;
    var leaving = false;

    /* ── 1. 워크플로우 열기 / 닫기 ── */
    function openWf() { body.classList.add("wf-open"); document.getElementById("workflow").scrollTop = 0; }
    function closeWf() { body.classList.remove("wf-open"); }
    document.getElementById("wfOpen").addEventListener("click", openWf);
    document.getElementById("wfClose").addEventListener("click", closeWf);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeWf(); });

    /* ── 2. 스크롤하면 대시보드로 ── */
    function leave() {
        if (leaving || body.classList.contains("wf-open")) return;
        if (window.parent === window) return;               // index.html 밖에서 단독으로 열었을 때는 동작 안 함
        leaving = true;
        window.parent.postMessage({ type: "intro-leave" }, "*");
    }
    // 스크롤한 양을 index.html로 보내서, 대시보드가 그만큼 따라 올라오게 함
    function drag(dy) {
        if (leaving || body.classList.contains("wf-open")) return;
        if (window.parent === window) return;
        window.parent.postMessage({ type: "intro-drag", dy: dy }, "*");
    }
    window.addEventListener("wheel", function (e) { drag(e.deltaY); }, { passive: true });

    var touchY = null;                                     // 모바일 터치
    window.addEventListener("touchstart", function (e) { touchY = e.touches[0].clientY; }, { passive: true });
    window.addEventListener("touchmove", function (e) {
        if (touchY === null) return;
        var y = e.touches[0].clientY;
        drag(touchY - y);
        touchY = y;
    }, { passive: true });

    window.addEventListener("keydown", function (e) {     // 키보드
        if (["ArrowDown", "PageDown", " "].indexOf(e.key) !== -1) { e.preventDefault(); leave(); }
    });

    /* ── 3. index.html이 보내는 메시지 ── */
    window.addEventListener("message", function (ev) {
        var d = ev.data;
        if (!d) return;
        if (d.type === "intro-scroll") {                   // 사이드바·로고로 INTRO 화면 이동
            var el = document.getElementById(d.id);
            if (el) el.scrollIntoView({ behavior: "smooth" });
        } else if (d.type === "intro-reset") {             // 대시보드에서 INTRO로 돌아오면 다시 스크롤 감지
            leaving = false;
        }
    });
})();
