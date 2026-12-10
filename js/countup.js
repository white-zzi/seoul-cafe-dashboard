/*
 countup.js - 숫자 카운트업 연출 (12/4 추가, page1·page2에서 사용)
 사용법: 숫자를 감싼 요소에 data-count 를 붙이면 됨.  예) <b data-count>100.8만</b>
 - 글자 안의 숫자가 모두 0부터 올라가고(예: 1.4억~1.5억은 두 숫자 함께), 단위·쉼표·소수 자릿수는 그대로 유지
 - 숫자를 스크립트로 채운 뒤 쓰려면 countUp(요소) 를 직접 부르면 됨 (12/9: page10 카운트업은 뺌)
 - 다 올라가면 원래 글자와 정확히 같아짐
 - 통합창(index.html) 안에서는 대시보드가 실제로 화면에 나타날 때 시작
   (INTRO 뒤에서 page1을 미리 불러 둘 때는 기다렸다가, index.js가 보내는 "dash-shown" 신호에 시작)
 - '동작 줄이기' 설정이면 연출 없이 최종 숫자만 보여 줌
*/
(function () {
    var DURATION = 1200;   // 올라가는 시간(ms)
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function play(el) {
        var text = el.dataset.countText || (el.dataset.countText = el.textContent);
        var re = /\d[\d,]*(\.\d+)?/g;
        if (!re.test(text) || reduce) { el.textContent = text; return; }
        // 숫자마다 자릿수·쉼표 기억
        var nums = [];
        text.replace(re, function (s, dec) {
            nums.push({ v: parseFloat(s.replace(/,/g, "")), d: dec ? dec.length - 1 : 0, comma: s.indexOf(",") !== -1 });
            return s;
        });
        var fmt = function (k) {
            var i = 0;
            return text.replace(re, function () {
                var n = nums[i++], s = (n.v * k).toFixed(n.d);
                if (n.comma) s = Number(s).toLocaleString("ko-KR", { minimumFractionDigits: n.d, maximumFractionDigits: n.d });
                return s;
            });
        };
        var start = null;
        cancelAnimationFrame(el._countRaf);
        function step(t) {
            if (start === null) start = t;
            var p = Math.min(1, (t - start) / DURATION);
            var eased = 1 - Math.pow(1 - p, 4);            // 처음엔 빠르게, 끝에서 천천히
            el.textContent = p < 1 ? fmt(eased) : text;
            if (p < 1) el._countRaf = requestAnimationFrame(step);
        }
        el.textContent = fmt(0);
        el._countRaf = requestAnimationFrame(step);
    }

    window.countUp = play;   // 다른 스크립트에서 직접 부를 수 있게

    function playAll() {
        document.querySelectorAll("[data-count]").forEach(play);
    }

    var embedded = false;
    try { embedded = window.self !== window.top; } catch (e) { embedded = true; }

    // 통합창이 "대시보드가 보이기 시작함"을 알리면 (다시 들어올 때마다) 실행
    window.addEventListener("message", function (ev) {
        if (ev.data && ev.data.type === "dash-shown") playAll();
    });

    document.addEventListener("DOMContentLoaded", function () {
        var hidden = false;
        if (embedded) {
            try { hidden = window.parent.document.body.classList.contains("intro-full"); } catch (e) { }
        }
        if (!hidden) playAll();   // 단독으로 열었거나, 이미 대시보드가 보이는 상태면 바로 시작
    });
})();
