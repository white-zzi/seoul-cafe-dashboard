/*
 page7_summary.js - 3-3. 지도·우선검토 목록 (요약본)
 데이터: jj_28_priority_detail / web_data/candidate_gu.json(상권→구, 경계 겹침 기준) / web_data/seoul_gu_boundary.json
*/
(function () {
    const man = v => Math.round(v).toLocaleString();
    const pct = pct1;
    const load = fetchJSON;
    const set = setHTML;
    const short = g => g.length > 2 ? g.replace(/구$/, "") : g;
    const bar = (label, val, max, color, txt) => barRow(label, val, max, color, txt);
    const SHADES = ["#f3f8f6", "#cfe9df", "#97d0bb", "#4fae8d", "#16856A"];
    const shade = n => n === 0 ? "#ffffff" : n < 4 ? SHADES[0] : n < 8 ? SHADES[1] : n < 12 ? SHADES[2] : n < 18 ? SHADES[3] : SHADES[4];

    document.addEventListener("DOMContentLoaded", async () => {
        try {
            const [pri, map, gu] = await Promise.all([
                load(JSON_BASE + "jj_E_candidate/jj_28_priority_detail.json"),
                load("web_data/candidate_gu.json"),
                load("web_data/seoul_gu_boundary.json")
            ]);
            pri.forEach(r => r.gu = (map[String(r["상권_코드"])] || {}).gu || "-");
            pri.sort((a, b) => b["점포당_매출(만원)"] - a["점포당_매출(만원)"]);
            const MIN = 20;   // 점포 수가 적은 상권은 매출·폐업이 크게 흔들려 순위에서 제외
            const big = pri.filter(r => r["평균_전체점포수"] >= MIN);
            const priCnt = {}, allCnt = {};
            gu.features.forEach(f => { priCnt[f.properties.name] = 0; allCnt[f.properties.name] = 0; });
            Object.values(map).forEach(v => { allCnt[v.gu]++; if (v.type === "우선 검토형") priCnt[v.gu]++; });
            const rank = Object.keys(priCnt).sort((a, b) => priCnt[b] - priCnt[a] || allCnt[b] - allCnt[a]);
            const total = pri.length, top3 = rank.slice(0, 3), top3n = top3.reduce((a, g) => a + priCnt[g], 0);

            set("p7TopH", top3.map(short).join("·"));
            set("p7C1", `${rank[0]} ${priCnt[rank[0]]}곳`);
            set("p7C1Chip", `우선 ${total}곳의 ${Math.round(priCnt[rank[0]] / total * 100)}%`);
            set("p7C1Bars", rank.slice(0, 5).map((g, i) => bar(g, priCnt[g], priCnt[rank[0]], i === 0 ? "#16856A" : "#97d0bb", priCnt[g] + "곳")).join(""));
            set("p7C2", Math.round(top3n / total * 100) + "%");
            set("p7C2Chip", `25개 구 중 3곳`);
            set("p7C2Cap", `${top3.join("·")}에 우선 검토 ${top3n}곳`);
            set("p7C2Bars", bar("상위 3개 구", top3n, total, "#2f5aa8", top3n + "곳") + bar("나머지 22개 구", total - top3n, total, "#b7c4dc", (total - top3n) + "곳"));
            const t1 = big[0];
            set("p7C3", t1["상권_코드_명"]);
            set("p7C3Chip", `${t1.gu} · ${t1["상권_구분"]}`);
            set("p7C3Cap", "점포당 분기 매출(만원) · 분기 가중평균 폐업비율");
            set("p7C3Bars", `<div class="p4c-row" style="grid-template-columns:88px 1fr"><span>분기 매출</span><b style="text-align:left;font-size:18px">${man(t1["점포당_매출(만원)"])}만</b></div>
                <div class="p4c-row" style="grid-template-columns:88px 1fr"><span>분기 가중평균<br>폐업비율</span><b style="text-align:left;font-size:18px">${pct(t1["집계_폐업비율"])}</b></div>`);

            // 목록
            const reset = document.getElementById("p7Reset");
            const renderList = g => {
                const rows = (g ? big.filter(r => r.gu === g) : big).slice(0, 10);
                set("p7ListTitle", g ? `${g} 우선 검토 상권 <span style="color:#8a95a8;font-weight:500;font-size:14px">점포 ${MIN}개 이상 ${big.filter(r => r.gu === g).length}곳 / 전체 ${priCnt[g]}곳</span>` : "우선 검토 상권 TOP 10");
                reset.hidden = !g;
                set("p7List", rows.length ? rows.map((r, i) => `<li><span class="rk">${i + 1}</span>
                    <span class="nm">${r["상권_코드_명"]}<small>${r.gu} · ${r["상권_구분"]}</small></span>
                    <span class="v">${man(r["점포당_매출(만원)"])}만<small>폐업 ${pct(r["집계_폐업비율"])} · 점포 ${Math.round(r["평균_전체점포수"])}개</small></span></li>`).join("")
                    : `<li style="display:block;color:#8a95a8;font-size:14px">이 구에는 점포 20개 이상인 우선 검토 상권이 없습니다.</li>`);
            };
            reset.addEventListener("click", () => { renderList(null); paintSel(null); });
            renderList(null);

            // 구별 단계구분도 (배경 타일 없이 자치구 경계만)
            if (typeof L === "undefined") throw new Error("Leaflet이 연결되지 않았습니다.");
            const m = L.map("p7Map", { zoomControl: false, attributionControl: false, scrollWheelZoom: false, dragging: true, zoomSnap: 0.1 });
            // 12/4: 클릭한 구 선택 표시 - 선택한 구는 색을 진하게 + 진한 테두리, 나머지 구는 살짝 흐리게
            let selGu = null;
            const darker = hex => {                               // 같은 색을 약 30% 어둡게
                const n = parseInt(hex.slice(1), 16), k = 0.7;
                const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * k));
                return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
            };
            const baseStyle = g => ({ color: "#ffffff", weight: 1.5, fillColor: shade(priCnt[g]), fillOpacity: 1 });
            const styleOf = g => {
                if (!selGu) return baseStyle(g);
                if (g === selGu) return { color: "#17243a", weight: 2.5, fillColor: darker(shade(priCnt[g]) === "#ffffff" ? "#e8edf3" : shade(priCnt[g])), fillOpacity: 1 };
                return { ...baseStyle(g), fillOpacity: 0.45 };
            };
            const paintSel = g => {
                selGu = g;
                layer.eachLayer(l => {
                    l.setStyle(styleOf(l.feature.properties.name));
                    if (l.feature.properties.name === g) l.bringToFront();   // 선택한 구 테두리가 이웃 구에 가리지 않게
                });
                Object.entries(labels).forEach(([n, mk]) => {     // 선택한 구 이름은 흰 글자로
                    const el = mk.getElement(); if (el) el.classList.toggle("on", n === g);
                });
            };
            const layer = L.geoJSON(gu, {
                style: f => baseStyle(f.properties.name),
                onEachFeature: (f, lyr) => {
                    const g = f.properties.name;
                    lyr.on("click", e => {                        // 같은 구를 다시 누르면 선택 해제
                        L.DomEvent.stopPropagation(e);            // 아래 '빈 곳 클릭'까지 같이 실행되지 않게
                        const next = selGu === g ? null : g;
                        renderList(next); paintSel(next);
                    });
                    lyr.on("mouseover", () => { if (g !== selGu) lyr.setStyle({ color: "#17243a", weight: 2 }); });
                    lyr.on("mouseout", () => lyr.setStyle(styleOf(g)));
                    lyr.bindTooltip(`${g} · 우선 ${priCnt[g]}곳 / 후보 ${allCnt[g]}곳`, { sticky: true });
                }
            }).addTo(m);
            const labels = {};
            layer.eachLayer(lyr => {
                const g = lyr.feature.properties.name;
                labels[g] = L.marker(lyr.getBounds().getCenter(), { interactive: false, keyboard: false,
                    icon: L.divIcon({ className: "p7lab", html: `${short(g)}<b>${priCnt[g]}</b>`, iconSize: [50, 30], iconAnchor: [25, 15] }) }).addTo(m);
            });
            m.fitBounds(layer.getBounds(), { padding: [8, 8] });
            // 12/4: 지도 상자 안에서 서울 바깥(빈 곳)을 누르면 선택 해제
            m.on("click", () => { if (selGu) { renderList(null); paintSel(null); } });
            new ResizeObserver(() => { m.invalidateSize(); m.fitBounds(layer.getBounds(), { padding: [8, 8] }); }).observe(document.getElementById("p7Map"));
            set("p7Leg", "우선 검토 상권 수 " + [["0", "#ffffff"], ["1–3", SHADES[0]], ["4–7", SHADES[1]], ["8–11", SHADES[2]], ["12–17", SHADES[3]], ["18+", SHADES[4]]]
                .map(([t, c]) => `<i style="background:${c};border:1px solid #e1e6ee"></i>${t}`).join(" "));

            // 구별 표
            set("p7GuBody", rank.slice(0, 8).map((g, i) => `<tr class="${i < 3 ? "hl" : ""}"><td>${g}</td><td>${priCnt[g]}</td><td>${allCnt[g]}</td><td>${Math.round(priCnt[g] / allCnt[g] * 100)}%</td></tr>`).join(""));
            document.querySelectorAll("#p7GuBody tr.hl td").forEach(td => td.style.background = "#eef7f3");

            const lowRatio = rank.filter(g => allCnt[g] >= 20).sort((a, b) => priCnt[a] / allCnt[a] - priCnt[b] / allCnt[b])[0];
            set("p7Chk1", `${top3.join("·")} 세 곳에 우선 검토 상권의 ${Math.round(top3n / total * 100)}%가 있음`);
            set("p7Chk2", `${lowRatio}는 후보 ${allCnt[lowRatio]}곳 중 우선 검토 ${priCnt[lowRatio]}곳(${Math.round(priCnt[lowRatio] / allCnt[lowRatio] * 100)}%)뿐`);
            set("p7Chk3", `점포 ${MIN}개 미만 상권은 매출·폐업이 크게 흔들려 목록에서 뺌`);
            set("p7Script",
                `우선 검토 상권 ${total}곳을 구별로 보면 ${top3.join(", ")} 순으로 많고, 이 세 구에만 ${Math.round(top3n / total * 100)}%가 몰려 있습니다. ` +
                `점포당 매출이 가장 높은 곳은 ${t1.gu}의 ${t1["상권_코드_명"]}로 한 가게 분기 매출이 ${man(t1["점포당_매출(만원)"])}만원입니다. ` +
                `다만 ${lowRatio}처럼 후보는 많아도 우선 검토 비율이 낮은 구도 있으니, 관심 지역의 구를 눌러 실제 목록을 확인해 보시길 권합니다.`);
        } catch (e) {
            console.error("지도·우선검토 요약 페이지 오류:", e);
        }
    });
})();
