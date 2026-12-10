/*
 page3_summary.js - 3. 경쟁·매출수준 영향 (요약본)
 원본 page3.js 의 차트 4개 중 발표·창업 판단에 필요한 숫자만 추려 한 화면으로 묶음.
 데이터: jj_12_competition_sales / jj_22_competition_openclose / jj_24_sales_level_openclose / jj_21_type_openclose
*/
(function () {
    const YEAR = 2025;
    const man = v => Math.round(v / 10000).toLocaleString();       // 원 → 만원
    const pct = pct1;
    const bars = (id, rows, color, fmt) => { const mx = Math.max(...rows.map(r => r[1]));
        document.getElementById(id).innerHTML = rows.map(([t, v], i) =>
            `<div class="p4c-row"><span>${t}</span><span class="t"><i style="width:${(v / mx * 100).toFixed(1)}%;background:${i === 0 ? color : "#c9d1de"}"></i></span><b>${fmt(v)}</b></div>`).join(""); };
    const load = f => fetchJSON(JSON_BASE + f, f);

    document.addEventListener("DOMContentLoaded", async () => {
        try {
            const [sales, comp, lvl, type] = await Promise.all([
                load("jj_B_sales_store/jj_12_competition_sales.json"),
                load("jj_D_openclose/jj_22_competition_openclose.json"),
                load("jj_D_openclose/jj_24_sales_level_openclose.json"),
                load("jj_D_openclose/jj_21_type_openclose.json")
            ]);
            const pick = (rows, key, val) => rows.find(r => r["연도"] === YEAR && r[key] === val);

            // ① 매출
            const sLow = pick(sales, "경쟁_수준", "낮음"), sMid = pick(sales, "경쟁_수준", "중간"), sHigh = pick(sales, "경쟁_수준", "높음");
            const ratio = sHigh["중앙값_점포당매출"] / sLow["중앙값_점포당매출"];
            document.getElementById("p3sSalesX").textContent = ratio.toFixed(1) + "배";
            bars("p3sSalesBars", [["많은 상권", sHigh["중앙값_점포당매출"]], ["적은 상권", sLow["중앙값_점포당매출"]]], "#2f5aa8", v => man(v) + "만");

            // ② 경쟁 수준별 폐업
            const cLow = pick(comp, "경쟁_수준", "저경쟁"), cMid = pick(comp, "경쟁_수준", "중경쟁"), cHigh = pick(comp, "경쟁_수준", "고경쟁");
            document.getElementById("p3sCloseComp").textContent = "−" + (cLow["집계_폐업비율"] - cHigh["집계_폐업비율"]).toFixed(1) + "%p";
            bars("p3sCloseCompBars", [["많은 상권", cHigh["집계_폐업비율"]], ["적은 상권", cLow["집계_폐업비율"]]], "#d6336c", pct);

            // ③ 매출 수준별 폐업
            const lLow = pick(lvl, "매출_수준", "저매출"), lMid = pick(lvl, "매출_수준", "중매출"), lHigh = pick(lvl, "매출_수준", "고매출");
            document.getElementById("p3sCloseSales").textContent = "−" + (lLow["집계_폐업비율"] - lHigh["집계_폐업비율"]).toFixed(1) + "%p";
            bars("p3sCloseSalesBars", [["매출 상위", lHigh["집계_폐업비율"]], ["매출 하위", lLow["집계_폐업비율"]]], "#d6336c", pct);

            const scriptEl = document.getElementById("p3sScript"); // 발표 멘트 칸은 12/4 삭제
            if (scriptEl) scriptEl.textContent =
                `흔히 카페가 많은 곳은 경쟁이 심해서 피해야 한다고 생각합니다. 그런데 데이터는 반대였습니다. ` +
                `카페가 많은 상권의 한 가게 분기 매출은 ${man(sHigh["중앙값_점포당매출"])}만원으로, 카페가 적은 상권(${man(sLow["중앙값_점포당매출"])}만원)의 약 ${ratio.toFixed(1)}배입니다. ` +
                `분기 가중평균 폐업비율도 ${pct(cHigh["집계_폐업비율"])}로 조금 낮았습니다. 다만 장사가 잘되는 곳에 가게가 몰렸을 수도 있어 원인은 단정할 수 없습니다.`;

            // 차트 A: 경쟁 수준별 점포당 매출 중앙값
            const navy = "#2f5aa8", grayA = "#b9c5d8", grayB = "#93a7c6";
            if (typeof Chart === "undefined") throw new Error("Chart.js가 연결되지 않았습니다.");
            Chart.defaults.font.family = CHART_FONT;
            new Chart(document.getElementById("p3sSalesChart"), {
                type: "bar",
                data: {
                    labels: [
                        [`적은 상권`, `(평균 ${sLow["평균_점포수"].toFixed(0)}개)`],
                        [`중간`, `(평균 ${sMid["평균_점포수"].toFixed(0)}개)`],
                        [`가게 많은 상권`, `(평균 ${sHigh["평균_점포수"].toFixed(0)}개)`]
                    ],
                    datasets: [{
                        data: [sLow, sMid, sHigh].map(r => Math.round(r["중앙값_점포당매출"] / 10000)),
                        backgroundColor: [grayA, grayB, navy], borderRadius: 6, maxBarThickness: 72
                    }]
                },
                options: {
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false },
                        tooltip: { callbacks: { label: c => `점포당 매출 중앙값 ${c.raw.toLocaleString()}만원` } } },
                    scales: {
                        y: { beginAtZero: true, title: { display: true, text: "만원" }, grid: { color: "#eef1f6" } },
                        x: { grid: { display: false } }
                    }
                },
                plugins: [valueLabels(v => v.toLocaleString() + "만")]
            });

            // 차트 B: 분기 가중평균 폐업비율 (경쟁 수준별 / 매출 수준별)
            new Chart(document.getElementById("p3sCloseChart"), {
                type: "bar",
                data: {
                    labels: ["낮음", "중간", "높음"],
                    datasets: [
                        { label: "경쟁 수준별 (가게 수)", data: [cLow, cMid, cHigh].map(r => +r["집계_폐업비율"].toFixed(2)),
                          backgroundColor: ["#f2b8c6", "#f2b8c6", "#e03a5a"], borderRadius: 5, maxBarThickness: 40 },
                        { label: "매출 수준별", data: [lLow, lMid, lHigh].map(r => +r["집계_폐업비율"].toFixed(2)),
                          backgroundColor: ["#c9d3e3", "#c9d3e3", "#5b6f93"], borderRadius: 5, maxBarThickness: 40 }
                    ]
                },
                options: {
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: "top", labels: { boxWidth: 12, generateLabels: ch => ch.data.datasets.map((d, i) => ({
                            text: d.label, fillStyle: d.backgroundColor[2], strokeStyle: d.backgroundColor[2], datasetIndex: i, hidden: !ch.isDatasetVisible(i) })) } },
                        tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.raw.toFixed(1)}%` } }
                    },
                    scales: {
                        y: { beginAtZero: true, suggestedMax: 6, title: { display: true, text: "분기 가중평균 폐업비율 (%)", font: { size: 11 } }, grid: { color: "#eef1f6" } },
                        x: { grid: { display: false } }
                    }
                },
                plugins: [valueLabels(v => v.toFixed(1) + "%")]
            });

            // 상권 유형 표
            const order = ["골목상권", "발달상권", "전통시장", "관광특구"];
            const rows = order.map(t => type.find(r => r["연도"] === YEAR && r["상권_구분"] === t)).filter(Boolean);
            const maxClose = Math.max(...rows.map(r => r["집계_폐업비율"]));
            document.getElementById("p3sTypeBody").innerHTML = rows.map(r => `
                <tr class="${r["집계_폐업비율"] === maxClose ? "hl" : ""}">
                    <td>${r["상권_구분"]}${r["관측_상권수"] < 30 ? `<span class="tag">(${r["관측_상권수"]}곳·소표본)</span>` : `<span class="tag">(${r["관측_상권수"].toLocaleString()}곳)</span>`}</td>
                    <td>${r["연간_개업점포수"].toLocaleString()}</td>
                    <td>${r["연간_폐업점포수"].toLocaleString()}</td>
                    <td class="${r["연간_순증감점포수"] < 0 ? "neg" : ""}">${r["연간_순증감점포수"] > 0 ? "+" : ""}${r["연간_순증감점포수"].toLocaleString()}</td>
                    <td>${pct(r["집계_폐업비율"])}</td>
                </tr>`).join("");
        } catch (e) {
            console.error("3번 요약 페이지 오류:", e);
        }
    });

    // 막대 위 숫자 표시
    function valueLabels(fmt) {
        return {
            id: "p3sValueLabels",
            afterDatasetsDraw(chart) {
                const { ctx } = chart;
                ctx.save();
                ctx.font = '600 12px "Pretendard","Noto Sans KR",sans-serif';
                ctx.fillStyle = "#344c70"; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
                chart.data.datasets.forEach((d, i) => {
                    if (!chart.isDatasetVisible(i)) return;
                    chart.getDatasetMeta(i).data.forEach((bar, j) => ctx.fillText(fmt(d.data[j]), bar.x, bar.y - 4));
                });
                ctx.restore();
            }
        };
    }
})();
