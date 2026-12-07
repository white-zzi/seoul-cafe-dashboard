/*
 main.js - page1~10 공통 동작 (index.html 통합창 안에서 열렸을 때만)
 - 페이지 안의 pageN.html 링크를 누르면 통합창(index.html)이 화면을 바꾸도록 알림
 - page1 맨 위에서 위로 스크롤하면 INTRO로 돌아가도록 알림
 - 12/6: 페이지 맨 아래에서 한 번 더 스크롤하면 다음 페이지, 맨 위에서 위로 스크롤하면 이전 페이지
 ※ html에 embedded 클래스를 붙이는 일은 js/embed.js(<head>)가 함
*/
(function () {
    var embedded = false;
    try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
    if (!embedded) return;

    document.addEventListener("click", function (ev) {
        var a = ev.target.closest && ev.target.closest('a[href]');
        if (!a) return;
        var m = (a.getAttribute("href") || "").match(/^page([1-9]|10)\.html(#.*)?$/);
        if (!m) return;
        ev.preventDefault();
        window.parent.postMessage({ type: "dashboard-nav", page: Number(m[1]) }, "*");
    });

    /* ── 12/6: 스크롤로 페이지 넘기기 ──
       페이지 안에서는 평소처럼 스크롤해서 읽고,
       맨 아래(맨 위)에 도착해서 한 번 멈춘 뒤 다시 스크롤하면 게이지가 차오르고, 다 차면 다음(이전) 페이지로.
       - 읽다가 맨 끝에 닿은 관성 스크롤로는 넘어가지 않음 (멈췄다가 새로 스크롤해야 함)
       - 이전 페이지로 갈 때는 그 페이지 맨 아래에서 시작 (index.js가 주소 끝에 #end를 붙여 줌)
       - page1 맨 위 → INTRO는 아래 기존 동작 그대로 */
    var PAGE_NAMES = ["", "시장 상황", "개폐업 현황", "경쟁·매출수준 영향", "인구·통계 분석", "후보 상권 분류",
        "후보 구성·특성", "지도·우선검토 목록", "상권별 창업 전략", "브랜드 비교·결론", "창업비용"];
    var pm = location.pathname.match(/page(\d+)\.html$/);
    var pageNo = pm ? Number(pm[1]) : 0;

    if (pageNo) {
        var WHEEL_GOAL = 360;    // 다 차는 데 필요한 스크롤 양 (마우스 휠 약 3~4칸)
        var TOUCH_GOAL = 140;    // 손가락으로 끌어야 하는 거리(px)
        var bornAt = Date.now();
        var acc = 0, dir = 0, idleTimer = null, gone = false;
        var lastWheel = 0, gestureOk = false, lastMoved = Date.now();

        // 게이지 (화면 아래/위 가운데 작은 알약)
        var g = document.createElement("div");
        g.className = "pgnav";
        g.innerHTML = '<span class="pgnav-t"></span><span class="pgnav-bar"><i></i></span>';
        document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(g); });

        function atBottom() {
            var el = document.documentElement;
            return Math.ceil(window.scrollY + window.innerHeight) >= el.scrollHeight - 2;
        }
        function atTopNow() { return window.scrollY <= 0; }
        function target(d) { return d > 0 ? pageNo + 1 : pageNo - 1; }
        function canGo(d) { var t = target(d); return t >= 1 && t <= 10; }

        function reset() {
            acc = 0; dir = 0;
            g.classList.remove("on");
        }
        function go(d) {
            if (gone) return;
            gone = true;
            g.querySelector("i").style.width = "100%";
            window.parent.postMessage({ type: "dashboard-nav", page: target(d), at: d < 0 ? "end" : "" }, "*");
        }
        // d: +1 아래로, -1 위로 / amount: 이번에 스크롤한 양 / goal: 다 차는 양
        function push(d, amount, goal) {
            if (Date.now() - bornAt < 800) return;          // 막 열린 페이지는 잠깐 무시 (넘어온 관성으로 또 넘어가지 않게)
            if (!canGo(d)) return;
            if (dir !== d) { acc = 0; dir = d; }
            acc += amount;
            g.querySelector(".pgnav-t").textContent = d > 0 ? "↓ 다음 페이지로 넘어갑니다" : "↑ 이전 페이지로 넘어갑니다";
            g.classList.toggle("up", d < 0);
            g.querySelector("i").style.width = Math.min(100, acc / goal * 100) + "%";
            g.classList.add("on");
            clearTimeout(idleTimer);
            idleTimer = setTimeout(reset, 700);              // 멈추면 게이지가 다시 비워짐
            if (acc >= goal) go(d);
        }

        window.addEventListener("scroll", function () { lastMoved = Date.now(); if (dir) reset(); }, { passive: true });

        window.addEventListener("wheel", function (e) {
            var now = Date.now();
            // 휠 이벤트 사이가 0.25초 넘게 비면 '새로 시작한 스크롤'
            if (now - lastWheel > 250) gestureOk = (now - lastMoved > 200);   // 시작할 때 이미 페이지가 멈춰 있어야 함
            lastWheel = now;
            if (!gestureOk) return;
            if (e.target.closest && e.target.closest(".leaflet-container")) return;   // 지도 위에서는 무시
            var dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;              // 줄 단위 휠 보정
            if (dy > 0 && atBottom()) push(1, Math.min(dy, 120), WHEEL_GOAL);
            else if (dy < 0 && atTopNow() && pageNo > 1) push(-1, Math.min(-dy, 120), WHEEL_GOAL);
            else gestureOk = false;                         // 페이지가 움직이는 스크롤이면 이번 동작은 끝까지 무시
        }, { passive: true });

        // 모바일·태블릿 터치
        var tY = null, tStartBottom = false, tStartTop = false;
        window.addEventListener("touchstart", function (e) {
            tY = e.touches[0].clientY;
            tStartBottom = atBottom(); tStartTop = atTopNow();
        }, { passive: true });
        window.addEventListener("touchmove", function (e) {
            if (tY === null) return;
            var y = e.touches[0].clientY, dy = tY - y;
            tY = y;
            if (dy > 0 && tStartBottom && atBottom()) push(1, dy, TOUCH_GOAL);
            else if (dy < 0 && tStartTop && atTopNow() && pageNo > 1) push(-1, -dy, TOUCH_GOAL);
        }, { passive: true });
        window.addEventListener("touchend", function () { tY = null; }, { passive: true });

        // 이전 페이지에서 올라왔으면 맨 아래에서 시작 (차트가 늦게 그려져 높이가 늘어나도 따라감)
        if (location.hash === "#end") {
            var toEnd = function () { window.scrollTo(0, document.documentElement.scrollHeight); };
            document.addEventListener("DOMContentLoaded", toEnd);
            [300, 800, 1500].forEach(function (ms) { setTimeout(toEnd, ms); });
            try { history.replaceState(null, "", location.pathname); } catch (e) { }
        }
    }

    /* page1 맨 위에서 위로 스크롤하면 INTRO로 돌아가도록 index.html에 알림 */
    if (/page1\.html$/.test(location.pathname)) {
        var lastScrolled = Date.now();   // 마지막으로 스크롤이 움직인 시각
        var touchStartY = null;

        function atTop() {
            return (window.scrollY || document.documentElement.scrollTop || 0) <= 0;
        }
        function goIntro() {
            // 맨 위에 도착한 뒤 0.5초 이상 멈춰 있었을 때만 (관성 스크롤로 실수 방지)
            if (!atTop() || Date.now() - lastScrolled < 500) return;
            window.parent.postMessage({ type: "dashboard-up" }, "*");
        }

        window.addEventListener("scroll", function () { lastScrolled = Date.now(); }, { passive: true });
        window.addEventListener("wheel", function (e) { if (e.deltaY < -10) goIntro(); }, { passive: true });
        window.addEventListener("touchstart", function (e) { touchStartY = e.touches[0].clientY; }, { passive: true });
        window.addEventListener("touchmove", function (e) {
            if (touchStartY !== null && e.touches[0].clientY - touchStartY > 40) goIntro();
        }, { passive: true });
        window.addEventListener("keydown", function (e) {
            if (e.key === "ArrowUp" || e.key === "PageUp") goIntro();
        });
    }
})();
