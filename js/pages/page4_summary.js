/*
 page4_summary.js - 4. 인구·통계 분석 (요약본)
 데이터: jj_02_annual_market_data(인구 3구간 계산) / jj_14_correlation_result / jj_16_model_performance / jj_17_main_coefficients
*/
(function () {
    const YEAR = 2025;
    const man = v => Math.round(v / 10000).toLocaleString();
    const load = f => fetchJSON(JSON_BASE + f, f);
    const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
    const POPS = ["직장인구", "유동인구", "상주인구"];
    const set = setHTML;

    document.addEventListener("DOMContentLoaded", async () => {
        try {
            const [annual, corr, perf, coef] = await Promise.all([
                load("jj_A_market_data/jj_02_annual_market_data.json"),
                load("jj_C_statistical_analysis/jj_14_correlation_result.json"),
                load("jj_C_statistical_analysis/jj_16_model_performance.json"),
                load("jj_C_statistical_analysis/jj_17_main_coefficients.json")
            ]);

            // 2025년 4개 분기 모두 관측된 상권 (상관분석 표본과 같은 1,038곳)
            const rows = annual.filter(r => r["연도"] === YEAR && r["분기수"] === 4 &&
                [r["점포당_매출"], ...POPS.map(k => r[k])].every(v => typeof v === "number" && isFinite(v)));

            // 인구별 3구간 중앙값
            const tiers = {};
            POPS.forEach(k => {
                const s = [...rows].sort((a, b) => a[k] - b[k]), n = s.length;
                const g = [s.slice(0, Math.floor(n / 3)), s.slice(Math.floor(n / 3), Math.floor(2 * n / 3)), s.slice(Math.floor(2 * n / 3))];
                tiers[k] = g.map(x => median(x.map(r => r["점포당_매출"])));
            });
            const r = k => corr.find(c => c["연도"] === YEAR && c["변수"] === k);
            const rTxt = k => `상관계수 r = ${r(k)["Pearson_r"].toFixed(2)}${r(k)["Pearson_유의성"] === "유의" ? "" : " (의미 없음)"}`;

            const [wL, , wH] = tiers["직장인구"], [fL, , fH] = tiers["유동인구"], [rL, , rH] = tiers["상주인구"];
            const corrRow = r;
            const chip = (id, k) => { const c = corrRow(k), el = document.getElementById(id);
                el.textContent = "r " + c["Pearson_r"].toFixed(2) + (c["Pearson_유의성"] === "유의" ? "" : " · 무관");
                if (c["Pearson_유의성"] !== "유의") el.classList.add("dim"); };
            const maxV = Math.max(wH, wL, fH, fL, rH, rL);
            const bars = (id, hi, lo, color) => set(id,
                [["많은 상권", hi], ["적은 상권", lo]].map(([t, v]) =>
                    `<div class="p4c-row"><span>${t}</span><span class="t"><i style="width:${(v / maxV * 100).toFixed(1)}%;background:${t === "많은 상권" ? color : "#c9d1de"}"></i></span><b>${man(v)}만</b></div>`).join(""));
            set("p4Worker", (wH / wL).toFixed(1) + "배");     chip("p4WorkerR", "직장인구");   bars("p4WorkerBars", wH, wL, "#2f5aa8");
            set("p4Float", "거의 무관");                      chip("p4FloatR", "유동인구");    bars("p4FloatBars", fH, fL, "#9aa7bd");
            set("p4Resident", "−" + Math.round((1 - rH / rL) * 100) + "%"); chip("p4ResidentR", "상주인구"); bars("p4ResidentBars", rH, rL, "#e03a5a");
            set("p4Chk1", `직장인구 많은 상권 매출이 적은 상권의 ${(wH / wL).toFixed(1)}배`);
            set("p4Chk3", `상주인구 많은 상권은 매출이 ${Math.round((1 - rH / rL) * 100)}% 낮음`);

            if (typeof Chart === "undefined") throw new Error("Chart.js가 연결되지 않았습니다.");
            Chart.defaults.font.family = CHART_FONT;
            const COLORS = { "직장인구": "#2f5aa8", "유동인구": "#b9c5d8", "상주인구": "#e03a5a" };

            // 차트 A: 인구 3구간별 점포당 매출 중앙값
            new Chart(document.getElementById("p4TierChart"), {
                type: "bar",
                data: {
                    labels: ["인구 적은 상권", "중간", "인구 많은 상권"],
                    datasets: POPS.map(k => ({ label: k, data: tiers[k].map(v => Math.round(v / 10000)),
                        backgroundColor: COLORS[k], borderRadius: 5, maxBarThickness: 34 }))
                },
                options: {
                    maintainAspectRatio: false,
                    plugins: { legend: { position: "top", labels: { boxWidth: 12 } },
                        tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.raw.toLocaleString()}만원` } } },
                    scales: { y: { beginAtZero: true, title: { display: true, text: "만원" }, grid: { color: "#eef1f6" } },
                              x: { grid: { display: false } } }
                },
                plugins: [valueLabels(v => v.toLocaleString())]
            });

            // 차트 B: 상관계수 (가로 막대)
            const vars = [["직장인구", "직장인구"], ["유동인구", "유동인구"], ["상주인구", "상주인구"],
                          ["평균_전체점포수", "카페 점포 수"], ["프랜차이즈_비중", "프랜차이즈 비중"]];
            const cr = vars.map(([k]) => r(k));
            new Chart(document.getElementById("p4CorrChart"), {
                type: "bar",
                data: {
                    labels: vars.map(v => v[1]),
                    datasets: [{
                        data: cr.map(c => +c["Pearson_r"].toFixed(2)),
                        backgroundColor: cr.map((c, i) => c["Pearson_유의성"] !== "유의" ? "#dde3ec"
                            : i === 0 ? "#2f5aa8" : c["Pearson_r"] < 0 ? "#e03a5a" : "#93a7c6"),
                        borderRadius: 4, maxBarThickness: 26
                    }]
                },
                options: {
                    indexAxis: "y", maintainAspectRatio: false,
                    plugins: { legend: { display: false },
                        tooltip: { callbacks: { label: c => `r = ${c.raw.toFixed(2)}${cr[c.dataIndex]["Pearson_유의성"] === "유의" ? "" : " (의미 없음)"}` } } },
                    scales: { x: { min: -0.4, max: 0.4, grid: { color: c => c.tick.value === 0 ? "#9aa5b8" : "#eef1f6" } },
                              y: { grid: { display: false } } }
                },
                plugins: [hValueLabels()]
            });

            // 회귀 표
            const m3 = perf.find(p => p["연도"] === YEAR && p["모형"] === "Model 3");
            set("p4R2", "인구·점포 요인을 함께 넣어도 같은 방향 (2025)");
            // 12/9 피드백: 설명력(R²)과 나머지 몫을 본문에 같이 표시
            set("p4KeyR2", `약 ${Math.round(m3["R2"] * 100)}%`);
            set("p4KeyRest", `약 ${100 - Math.round(m3["R2"] * 100)}%`);
            const NAME = { log_worker: "직장인구", log_floating: "유동인구", log_resident: "상주인구", log_stores: "카페 점포 수", franchise_share_10: "프랜차이즈 비중" };
            const ORDER = ["log_worker", "log_floating", "log_resident", "log_stores", "franchise_share_10"];
            set("p4CoefBody", ORDER.map(v => coef.find(c => c["연도"] === YEAR && c["모형"] === "Model 3" && c["변수"] === v)).filter(Boolean).map(c => {
                const sig = c["유의성"] === "유의";
                const dir = !sig ? `<span style="color:#8a95a8">관계 없음</span>` : c["회귀계수"] > 0
                    ? `<span style="color:#2f5aa8;font-weight:600">▲ 많을수록 매출↑</span>` : `<span class="neg">▼ 많을수록 매출↓</span>`;
                return `<tr class="${c["변수"] === "log_worker" ? "hl" : ""}"><td>${NAME[c["변수"]]}</td><td>${dir}</td><td>${sig ? "있음" : "없음"}</td></tr>`;
            }).join(""));

            set("p4Script",
                `카페 매출은 어떤 인구와 가장 관련이 있을까요? 많은 분들이 유동인구를 떠올리지만, 데이터로는 거의 관계가 없었습니다. ` +
                `매출과 가장 관련 있는 건 직장인구였습니다. 직장인구가 많은 상권의 한 가게 매출은 ${man(wH)}만원으로 적은 상권의 ${(wH / wL).toFixed(1)}배입니다. ` +
                `반대로 주거지처럼 상주인구가 많은 상권은 매출이 오히려 ${Math.round((1 - rH / rL) * 100)}% 낮았습니다. 회귀분석으로 다른 요인을 함께 넣어도 방향은 같았지만, 설명되는 매출 차이는 약 3분의 1입니다.`);
        } catch (e) {
            console.error("4번 요약 페이지 오류:", e);
        }
    });

    function valueLabels(fmt) {
        return { id: "p4ValueLabels", afterDatasetsDraw(chart) {
            const { ctx } = chart; ctx.save();
            ctx.font = '600 11px "Pretendard","Noto Sans KR",sans-serif'; ctx.fillStyle = "#344c70";
            ctx.textAlign = "center"; ctx.textBaseline = "bottom";
            chart.data.datasets.forEach((d, i) => { if (!chart.isDatasetVisible(i)) return;
                chart.getDatasetMeta(i).data.forEach((b, j) => ctx.fillText(fmt(d.data[j]), b.x, b.y - 3)); });
            ctx.restore(); } };
    }
    function hValueLabels() {
        return { id: "p4HValueLabels", afterDatasetsDraw(chart) {
            const { ctx } = chart; ctx.save();
            ctx.font = '600 12px "Pretendard","Noto Sans KR",sans-serif'; ctx.fillStyle = "#344c70"; ctx.textBaseline = "middle";
            const d = chart.data.datasets[0];
            chart.getDatasetMeta(0).data.forEach((b, j) => { const v = d.data[j];
                ctx.textAlign = v < 0 ? "right" : "left"; ctx.fillText(v.toFixed(2), b.x + (v < 0 ? -6 : 6), b.y); });
            ctx.restore(); } };
    }
})();
