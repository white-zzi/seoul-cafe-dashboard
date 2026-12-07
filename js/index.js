/*
 index.js - 통합창(index.html) 동작
 1. 주소(#page1~#page10, #intro-...)에 맞춰 오른쪽 화면(iframe)을 바꿈
 2. 사이드바 1차 메뉴 아코디언
 3. INTRO에서 휠·터치로 스크롤하면 대시보드가 따라 올라옴
 4. 페이지·INTRO가 보내는 메시지 처리
*/
(function () {
    var frame = document.getElementById("pageFrame");
    var introFrame = document.getElementById("introFrame");
    var stage = document.getElementById("dashStage");
    var links = document.querySelectorAll("#shellNav a[data-page]");
    var groups = document.querySelectorAll("#shellNav .nav-group");
    var currentSrc = "";
    var wasIntro = true;
    var preTimer = null;
    var landAtEnd = false;   // 12/6: 이전 페이지로 스크롤해 올라갈 때 그 페이지 맨 아래에서 시작

    /* ── 1. 주소에 맞춰 화면 바꾸기 ──
       #intro-cover / #intro-workflow / #intro-saturation / #intro-openclose → intro.html 안의 해당 화면
       #page1 ~ #page10 → page1~10.html */
    function route() {
        var h = location.hash.replace("#", "");
        var m = h.match(/^page([1-9]|10)$/);
        var introId = null;
        if (!m) introId = (h.match(/^intro-(cover|workflow|saturation|openclose)$/) || [0, "cover"])[1];

        // INTRO면 대시보드가 아래로 내려가고, page면 올라와 덮음 (CSS가 처리)
        document.body.classList.toggle("intro-full", !!introId);

        // 지금 보는 페이지가 속한 메뉴 그룹은 자동으로 펼침
        var activeLink = document.querySelector('#shellNav a[href="#' + h + '"]');
        if (activeLink) {
            groups.forEach(function (g) { g.classList.remove("open"); });
            activeLink.closest(".nav-group").classList.add("open");
        }

        // INTRO일 때는 사이드바에 선택 표시 없음
        links.forEach(function (a) {
            a.classList.toggle("active", !introId && a.getAttribute("href") === "#" + h);
        });

        if (m) {
            var src = "page" + m[1] + ".html";
            if (src !== currentSrc) {
                currentSrc = src;
                // 12/6: 아래 페이지에서 위로 스크롤해 올라왔으면 이전 페이지의 맨 아래로 (#end, js/main.js)
                frame.src = landAtEnd ? src + "#end" : src;
            }
            // 12/4: 페이지가 화면에 나타났다고 알림 → 미리 불러 둔 page1의 숫자 카운트업이 이때 시작 (js/countup.js)
            else if (frame.contentWindow) frame.contentWindow.postMessage({ type: "dash-shown" }, "*");
            landAtEnd = false;
        } else {
            // INTRO로 돌아오면 스크롤 감지를 다시 켠다
            if (!wasIntro) introFrame.contentWindow.postMessage({ type: "intro-reset" }, "*");
            introFrame.contentWindow.postMessage({ type: "intro-scroll", id: introId }, "*");
            // 덮고 올라올 page1을 뒤에서 미리 불러 둔다 (올라오는 순간 빈 화면 방지)
            clearTimeout(preTimer);
            if (currentSrc !== "page1.html") {
                preTimer = setTimeout(function () {
                    if (document.body.classList.contains("intro-full")) {
                        currentSrc = "page1.html";
                        frame.src = "page1.html";
                    }
                }, wasIntro ? 600 : 1100);
            }
        }
        wasIntro = !!introId;
    }

    /* ── 2. 1차 메뉴를 누르면 그 그룹만 펼침 ── */
    document.querySelectorAll("#shellNav .nav-chapter").forEach(function (title) {
        title.addEventListener("click", function () {
            var group = title.closest(".nav-group");
            var willOpen = !group.classList.contains("open");
            groups.forEach(function (g) { g.classList.remove("open"); });
            if (willOpen) group.classList.add("open");
        });
    });

    /* ── 3. INTRO → page1: 휠·터치로 스크롤한 만큼 대시보드가 따라 올라옴 ── */
    var leftIntroAt = 0, dragP = 0, dragging = false, dragTimer = null;
    var DRAG_DIST = 0.4;    // 화면 높이의 40%만큼 스크롤하면 끝까지 올라오는 속도 (작을수록 민감)
    var COMMIT_AT = 0.25;   // 이만큼(25%) 올라오면 나머지는 자동으로 부드럽게 올라옴

    function dragBy(dy) {
        if (!document.body.classList.contains("intro-full")) return;
        if (!dragging) {                                   // 지금 보이는 위치에서 이어서 시작
            dragging = true;
            var top = stage.getBoundingClientRect().top;
            dragP = Math.max(0, Math.min(1, 1 - top / window.innerHeight));
            document.body.classList.add("dragging");
            stage.style.visibility = "visible";
        }
        dragP = Math.max(0, Math.min(1, dragP + dy / (window.innerHeight * DRAG_DIST)));
        stage.style.transform = "translate3d(0," + (1 - dragP) * 100 + "%,0)";
        clearTimeout(dragTimer);
        if (dragP >= COMMIT_AT) endDrag(true);             // 충분히 올라왔으면 끝까지
        else dragTimer = setTimeout(function () { endDrag(false); }, 220);   // 멈추면 제자리로
    }

    function endDrag(commit) {
        clearTimeout(dragTimer);
        void stage.offsetHeight;                           // 지금 위치를 확정해야 거기서부터 부드럽게 이어짐
        dragging = false;
        document.body.classList.remove("dragging");
        if (commit) {
            document.body.classList.remove("intro-full");
            leftIntroAt = Date.now();
            if (location.hash !== "#page1") location.hash = "page1";
        }
        stage.style.transform = "";
        stage.style.visibility = "";
    }

    /* ── 4. 메시지 처리 (예전에는 두 곳에 나뉘어 있던 것을 하나로) ── */
    window.addEventListener("message", function (ev) {
        var d = ev.data;
        if (!d) return;
        if (d.type === "dashboard-nav") {                  // 페이지 안 링크 클릭, 또는 페이지 끝에서 스크롤 (12/6)
            if (location.hash === "#page" + d.page) return;
            landAtEnd = d.at === "end";                     // route()가 쓰고 나서 끔 (hashchange는 조금 뒤에 실행됨)
            location.hash = "page" + d.page;
        } else if (d.type === "intro-drag") {              // INTRO에서 휠·터치로 스크롤
            dragBy(Number(d.dy) || 0);
        } else if (d.type === "intro-leave") {             // INTRO에서 키보드(↓, PageDown, 스페이스)
            dragBy(window.innerHeight);
        } else if (d.type === "dashboard-up") {            // page1 맨 위에서 위로 스크롤 → INTRO
            if (location.hash === "#page1" && Date.now() - leftIntroAt > 1000) {
                location.hash = "intro-cover";
            }
        }
    });

    window.addEventListener("hashchange", route);
    route();
    // 첫 화면이 자리 잡은 뒤부터 전환 효과를 켠다
    requestAnimationFrame(function () {
        requestAnimationFrame(function () { document.body.classList.remove("no-anim"); });
    });
})();
