/*
 page10_summary.js - 4-3. 창업비용 (발달상권 104곳)
 데이터: data/startup_cost/startup_cost.json
   (원자료 /startup-cost/*.csv, 2026-12-04 조사: 공정위 정보공개서 + 네모 1층 매물 호가)
 금액 단위: 만 원
*/
(function () {
    const DATA = "data/startup_cost/startup_cost.json";
    const eok = v => (v / 10000).toFixed(1) + "억";
    const man = v => Math.round(v).toLocaleString() + "만";
    const set = setHTML;
    const NAMES = ["메가MGC커피", "빽다방", "컴포즈커피", "개인카페", "이디야커피", "투썸플레이스"];
    const SHORT = { "메가MGC커피": "메가MGC", "빽다방": "빽다방", "컴포즈커피": "컴포즈", "개인카페": "개인 카페", "이디야커피": "이디야", "투썸플레이스": "투썸" };
    // 브랜드 색은 js/shared.js 의 BRAND_TONE 한 곳에서 관리 (개인 카페는 브랜드가 아니라 여기서만 추가)
    // 표의 브랜드 아이콘(BADGE)은 간판 색 그대로
    const COLOR = { ...BRAND_GRAPH, "개인카페": "#8B6B4A" };
    const BADGE = {
        "메가MGC커피": { bg: "#FFD300", fg: "#3E2723", t: "M" },
        "빽다방": { bg: "#FFE100", fg: "#1D3C8F", t: "빽" },
        "컴포즈커피": { bg: "#FFC600", fg: "#111111", t: "C" },
        "개인카페": { bg: "#EFE6DC", fg: "#8B6B4A", t: "☕" },
        "이디야커피": { bg: "#1B2D6B", fg: "#FFFFFF", t: "E" },
        "투썸플레이스": { bg: "#D7001F", fg: "#FFFFFF", t: "T" }
    };
    const badge = b => { const x = BADGE[b]; return `<span class="bi" style="background:${x.bg};color:${x.fg}">${x.t}</span>`; };
    const BAND = { "10평": "10~15평", "20평": "17~24평", "45평": "40~55평" };
    const RSHORT = r => r.replace("권", "");
    const bar = (label, val, max, color, txt) => barRow(label, val, max, color, txt, "p4c-row p10-row");
    // 12/9 피드백: 표본(매물 건수)이 30건 미만이면 숫자 옆에 n 표시
    const SMALL_N = 30;
    // 12/9: 표본(매물 건수)은 숫자 옆이 아니라 브랜드 이름 쪽에 범위로 표시 (숫자 칸은 금액만)
    const nRange = b => { const ns = d.regions.filter(r => r !== "전체").map(r => d.total.find(t => t["권역"] === r && t["브랜드"] === b).표본);
        return `매물 ${Math.min(...ns)}~${Math.max(...ns)}건`; };
    let d;
    const median = a => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };

    document.addEventListener("DOMContentLoaded", async () => {
        try {
            d = await fetchJSON(DATA);
            const regions = d.regions.filter(r => r !== "전체");
            const tot = (reg, b) => d.total.find(t => t["권역"] === reg && t["브랜드"] === b);
            const site = (reg, band) => d.sites.find(s => s["권역"] === reg && s["평수구간"] === band);
            const brand = b => d.brands.find(x => x["브랜드"] === b);

            // ── 기준: 5대 생활권 ──
            set("p10Regions", regions.map(r => `<li><b>${r}</b><span>${site(r, "10~15평")["포함_구"]}</span></li>`).join(""));

            // ── 카드 3장 ──
            const low = ["메가MGC커피", "빽다방", "컴포즈커피"];
            const lowAll = low.map(b => tot("전체", b).최소);
            const lowReg = d.total.filter(t => low.includes(t["브랜드"]) && t["권역"] !== "전체").map(t => t.최소);
            set("p10C1", `${eok(Math.min(...lowAll))}~${eok(Math.max(...lowAll)).replace("억", "")}억`);
            set("p10C1Chip", `권역별 ${eok(Math.min(...lowReg))}~${eok(Math.max(...lowReg))}`);
            const megaMax = Math.max(...regions.map(r => tot(r, "메가MGC커피").최소));
            set("p10C1Bars", regions.map(r => { const v = tot(r, "메가MGC커피").최소;
                return bar(RSHORT(r), v, megaMax, v === megaMax ? COLOR["메가MGC커피"] : "#c9d1de", eok(v)); }).join("")
                );

            // 12/4: 카드 색은 브랜드 색 기준(BRAND_TONE)에서 가져옴 (저가 브랜드 = 메가 색)
            const cardFor = (b, idBig, idChip, idBars, color) => {
                const vals = regions.map(r => tot(r, b));
                const mx = Math.max(...vals.map(v => v.최소)), mn = Math.min(...vals.map(v => v.최소));
                set(idBig, eok(tot("전체", b).최소));
                set(idChip, `권역별 ${eok(mn)}~${eok(mx)}`);
                set(idBars, vals.map(v => bar(RSHORT(v["권역"]), v.최소, mx,
                    v.최소 === mx ? color : "#c9d1de", eok(v.최소))).join(""));
            };
            cardFor("이디야커피", "p10C2", "p10C2Chip", "p10C2Bars", COLOR["이디야커피"]);
            cardFor("투썸플레이스", "p10C3", "p10C3Chip", "p10C3Bars", COLOR["투썸플레이스"]);

            // ── 권역 × 브랜드 표: 행 = 브랜드(싼 순), 열 = 전체 + 5개 권역 + 권역 차이 ──
            const gaps = NAMES.map(b => { const v = regions.map(r => tot(r, b).최소); return Math.max(...v) - Math.min(...v); });
            const gMax = Math.max(...gaps);
            set("p10Head", `<tr><th>브랜드</th><th class="all">전체<small>104곳</small></th>${regions.map(r => `<th title="${site(r, "10~15평")["포함_구"]}">${r}</th>`).join("")}<th style="text-align:left !important">권역 차이</th></tr>`);
            set("p10Body", NAMES.map((b, i) => {
                const v = regions.map(r => tot(r, b));
                const mx = Math.max(...v.map(t => t.최소)), mn = Math.min(...v.map(t => t.최소));
                const cell = t => { const cls = t.최소 === mx ? "pill hi" : t.최소 === mn ? "pill lo" : "";
                    const txt = t["표시"];
                    return `<td${t.표본주의 ? ` title="표본 ${t.표본}건"` : ""}>${cls ? `<span class="${cls}">${txt}</span>` : txt}</td>`; };
                const grp = (b === "이디야커피" || b === "투썸플레이스") ? ' class="grp"' : "";
                return `<tr${grp}><td class="br">${badge(b)}${SHORT[b]}<small>${brand(b)["기준평수"]} · ${nRange(b)}</small></td>` +
                    `<td class="all">${tot("전체", b)["표시"]}</td>${v.map(cell).join("")}` +
                    `<td class="gap"><b>${(gaps[i] / 10000).toFixed(1)}억</b><span style="width:${Math.round(gaps[i] / gMax * 60)}px"></span></td></tr>`;
            }).join(""));
            // 12/9: 표 칸에는 n을 넣지 않고, 매물이 30건 미만인 칸의 n을 표 아래 '표본' 설명에 모아 적음
            const nGroup = (label, brand) => {
                const items = regions.map(r => tot(r, brand)).filter(t => t.표본 < SMALL_N).map(t => `${RSHORT(t["권역"])} n=${t.표본}`);
                return items.length ? `${label} ${items.join(", ")}` : "";
            };
            const nText = [nGroup("10평", "메가MGC커피"), nGroup("이디야", "이디야커피"), nGroup("투썸", "투썸플레이스")].filter(Boolean).join(" · ");
            set("p10Star", `매물 ${SMALL_N}건 미만: ${nText}. 매물이 적은 칸은 참고만 하세요.`);
            set("p10C1N", " · " + nRange("메가MGC커피"));
            set("p10C2N", " · " + nRange("이디야커피"));
            set("p10C3N", " · " + nRange("투썸플레이스"));

            // ── 12/9 피드백: 월세 ÷ 월매출 (권역별) ──
            // 월매출 = 우선 검토형 발달상권(104곳) 점포당 분기 매출 ÷ 3, 권역은 상권→구(web_data/candidate_gu.json)로 배정
            const [pri, guMap] = await Promise.all([
                fetchJSON(JSON_BASE + "jj_E_candidate/jj_28_priority_detail.json"),
                fetchJSON("web_data/candidate_gu.json")
            ]);
            const guToReg = {};
            regions.forEach(r => site(r, "10~15평")["포함_구"].split("·").forEach(g => { guToReg[g.endsWith("구") ? g : g + "구"] = r; }));
            const dev = pri.filter(p => p["상권_구분"] === "발달상권");
            const rentRows = regions.map(r => {
                const sales = dev.filter(p => guToReg[(guMap[String(p["상권_코드"])] || {}).gu] === r).map(p => p["점포당_매출(만원)"] / 3);
                const s = site(r, "10~15평");
                return { r, n: sales.length, sales: median(sales), rent: s["월세_중앙값"], rn: s["건수"] };
            }).map(x => ({ ...x, ratio: x.rent / x.sales * 100 })).sort((a, b) => b.sales - a.sales);
            const allSales = dev.map(p => p["점포당_매출(만원)"] / 3);
            const allRatio = site("전체", "10~15평")["월세_중앙값"] / median(allSales) * 100;
            const rMax = Math.max(...rentRows.map(x => x.ratio)), rMin = Math.min(...rentRows.map(x => x.ratio));
            set("p10RentBody", rentRows.map(x => {
                const cls = x.ratio === rMax ? "hi" : x.ratio === rMin ? "lo" : "";
                return `<tr><td><b>${x.r}</b></td>` +
                    `<td>${man(x.sales)} 원 <span class="p10-n">상권 ${x.n}곳</span></td>` +
                    `<td>${man(x.rent)} 원 <span class="p10-n">n=${x.rn}</span></td>` +
                    `<td><span class="ratio ${cls}"><span class="t"><i style="width:${Math.max(2, x.ratio / rMax * 100)}%"></i></span><b>${x.ratio.toFixed(1)}%</b></span></td></tr>`;
            }).join(""));
            const hi = rentRows.find(x => x.ratio === rMax), lo = rentRows.find(x => x.ratio === rMin);
            const top = rentRows[0], bottom = rentRows[rentRows.length - 1];
            set("p10RentKey",
                `월세는 점포당 월매출의 약 ${Math.round(allRatio)}%입니다. ${hi.r}은 매출이 가장 낮은데 월세는 높아 부담이 ${hi.ratio.toFixed(0)}%로 가장 큽니다(매물 n=${hi.rn}, 표본 작음). 월세는 매물 호가 기준입니다.`);

            // ── 차트 ──
            if (typeof Chart === "undefined") throw new Error("Chart.js가 연결되지 않았습니다.");
            Chart.defaults.font.family = CHART_FONT;

            // 브랜드별 구성 (전체 기준)
            const parts = NAMES.map(b => {
                const br = brand(b), s = site("전체", BAND[br["기준평수"]]);
                return { hq: br["본사비용"] ?? br["본사비용_최소"], est: br["추정"] ? br["본사비용_최대"] - br["본사비용_최소"] : 0,
                         dep: s["보증금_중앙값"], key: s["권리금_중앙값"], band: s["평수구간"], n: s["건수"] };
            });
            new Chart(document.getElementById("p10StackChart"), {
                type: "bar",
                data: { labels: NAMES.map(b => [SHORT[b], brand(b)["기준평수"]]), datasets: [
                    { label: "본사 비용", data: parts.map(p => p.hq), backgroundColor: "#2f5aa8", borderColor: "#fff", borderWidth: 1 },
                    { label: "개인 카페 추정 범위", data: parts.map(p => p.est || null), backgroundColor: "rgba(47,90,168,.3)", borderColor: "#fff", borderWidth: 1 },
                    { label: "보증금", data: parts.map(p => p.dep), backgroundColor: "#93a7c6", borderColor: "#fff", borderWidth: 1 },
                    { label: "권리금", data: parts.map(p => p.key), backgroundColor: "#e03a5a", borderColor: "#fff", borderWidth: 1 }
                ] },
                options: { maintainAspectRatio: false,
                    plugins: { legend: { position: "top", labels: { boxWidth: 12, filter: i => true } },
                        tooltip: { callbacks: {
                            label: c => c.raw == null ? null : `${c.dataset.label}: ${man(c.raw)} 원`,
                            footer: items => { const p = parts[items[0].dataIndex];
                                const sum = p.hq + p.dep + p.key;
                                return `합계 ${eok(sum)}${p.est ? "~" + eok(sum + p.est) : ""} · 매물 ${p.band} ${p.n}건`; } } } },
                    scales: { x: { stacked: true, grid: { display: false } },
                        y: { stacked: true, grid: { color: "#eef1f6" }, ticks: { callback: v => (v / 10000) + "억" } } } }
            });

            // 권역별 자리 비용 (10~15평)
            const sRows = d.regions.map(r => site(r, "10~15평"));
            new Chart(document.getElementById("p10SiteChart"), {
                type: "bar",
                data: { labels: sRows.map(s => [s["권역"], `${s["건수"]}건`]), datasets: [
                    { label: "보증금", data: sRows.map(s => s["보증금_중앙값"]), backgroundColor: "#93a7c6", borderColor: "#fff", borderWidth: 1 },
                    { label: "권리금", data: sRows.map(s => s["권리금_중앙값"]), backgroundColor: sRows.map(s => s["권역"] === "도심권" ? "#e03a5a" : "#f2b8c6"), borderColor: "#fff", borderWidth: 1 }
                ] },
                options: { maintainAspectRatio: false,
                    plugins: { legend: { position: "top", labels: { boxWidth: 12 } },
                        tooltip: { callbacks: {
                            label: c => { const s = sRows[c.dataIndex]; const iqr = c.datasetIndex === 0 ? s["보증금_IQR"] : s["권리금_IQR"];
                                return `${c.dataset.label}: ${man(c.raw)} 원 (사분위 ${iqr})`; },
                            footer: items => { const s = sRows[items[0].dataIndex]; return `월세 ${man(s["월세_중앙값"])} 원 (사분위 ${s["월세_IQR"]})`; } } } },
                    scales: { x: { stacked: true, grid: { display: false } },
                        y: { stacked: true, grid: { color: "#eef1f6" }, ticks: { callback: v => (v / 10000).toFixed(1) + "억" } } } }
            });

            const r10 = site("전체", "10~15평");
            set("p10Rent", `${man(r10["월세_중앙값"])} 원(사분위 ${r10["월세_IQR"]}만)`);
        } catch (e) {
            console.error("창업비용 페이지 오류:", e);
        }
    });
})();
