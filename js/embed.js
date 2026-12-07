/* embed.js - <head>에서 가장 먼저 불러옴.
   index.html 안(iframe)에서 열렸으면, 화면이 그려지기 전에 html에 embedded 클래스를 붙여
   각 페이지 자체 헤더·사이드바를 숨김 (css/style.css 7번 참고) */
try { if (window.self !== window.top) document.documentElement.classList.add("embedded"); }
catch (e) { document.documentElement.classList.add("embedded"); }
