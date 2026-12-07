/*
 page6_summary.js - 3-2. 후보 구성·특성 (요약본)
 데이터: jj_32_candidate_competition_ratio / jj_30_candidate_type_count / jj_34_priority_profile / outputs/jj_startup_risk_viz
*/
(function () {
    const man = v => Math.round(v / 10000).toLocaleString();
    const pct = pct1;
    const load = fetchJSON;
    const set = setHTML;
    const TYPES = ["우선 검토형", "위험 검토형", "수요 검토형", "신중 검토형"];
    const COLOR = TYPE_GRAPH;   // 유형 4색은 js/shared.js 의 TYPE_TONE 한 곳에서 관리
    const KINDS = ["발달상권", "골목상권", "전통시장", "관광특구"];
    const bar = (label, val, max, color, txt) => barRow(label, val, max, color, txt);

    document.addEventListener("DOMContentLoaded", async () => {
        try {
            const [comp, cnt, prof, risk] = await Promise.all([
                load(JSON_BASE + "jj_E_candidate/jj_32_candidate_competition_ratio.json"),
                load(JSON_BASE + "jj_E_candidate/jj_30_candidate_type_count.json"),
                load(JSON_BASE + "jj_E_candidate/jj_34_priority_profile.json"),
                load("data/outputs/jj_startup_risk_viz.json")
            ]);
            const cBy = t => comp.find(r => r["창업_후보유형"] === t);
            const rBy = t => risk.summary.find(r => r["본인_후보유형"] === t);
            const pBy = k => prof.find(r => r["상권_구분"] === k);
            const priTotal = KINDS.reduce((a, k) => a + (pBy(k) ? pBy(k)["상권수"] : 0), 0);

            // ① 고경쟁
            const hi = cBy("우선 검토형")["고경쟁"];
            const lowAvg = (cBy("수요 검토형")["고경쟁"] + cBy("신중 검토형")["고경쟁"]) / 2;
            set("p6C1", Math.round(hi) + "%");
            set("p6C1Chip", "10곳 중 8곳");
            set("p6C1Bars", TYPES.map(t => bar(t.replace(" 검토형", ""), cBy(t)["고경쟁"], 100, COLOR[t], Math.round(cBy(t)["고경쟁"]) + "%")).join(""));

            // ② 발달상권
            const dev = pBy("발달상권");
            set("p6C2", dev["상권수"] + "곳");
            set("p6C2Chip", `우선 ${priTotal}곳의 ${Math.round(dev["상권수"] / priTotal * 100)}%`);
            set("p6C2Bars", KINDS.map(k => bar(k, pBy(k)["상권수"], dev["상권수"], k === "발달상권" ? "#2f5aa8" : "#b7c4dc", pBy(k)["상권수"] + "곳")).join(""));

            // ③ 위험 신호
            const pr = rBy("우선 검토형");
            set("p6C3", pr["외식업_위축신호"] + "곳");
            set("p6C3Chip", `3곳 중 1곳 (${Math.round(pr["외식업_위축신호_비율"])}%)`);
            set("p6C3Bars",
                bar("외식업 위축", pr["외식업_위축신호_비율"], 100, TYPE_TONE["위험 검토형"].graph, Math.round(pr["외식업_위축신호_비율"]) + "%") +
                bar("수요 감소", pr["수요_감소우려_비율"], 100, TYPE_TONE["위험 검토형"].graph, Math.round(pr["수요_감소우려_비율"]) + "%"));

            // 경쟁 차트
            if (typeof Chart === "undefined") throw new Error("Chart.js가 연결되지 않았습니다.");
            Chart.defaults.font.family = CHART_FONT;
            new Chart(document.getElementById("p6CompChart"), {
                type: "bar",
                data: { labels: TYPES,
                    datasets: [
                        { label: "고경쟁", data: TYPES.map(t => cBy(t)["고경쟁"]), backgroundColor: "#d6336c", maxBarThickness: 34 },
                        { label: "중경쟁", data: TYPES.map(t => cBy(t)["중경쟁"]), backgroundColor: "#c9d3e3", maxBarThickness: 34 }
                    ] },
                options: {
                    indexAxis: "y", maintainAspectRatio: false,
                    plugins: { legend: { position: "top", labels: { boxWidth: 12 } },
                        tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.raw.toFixed(1)}%` } } },
                    scales: { x: { stacked: true, max: 100, grid: { color: "#eef1f6" }, ticks: { callback: v => v + "%" } },
                              y: { stacked: true, grid: { display: false } } }
                },
                plugins: [{ id: "p6Seg", afterDatasetsDraw(chart) {
                    const { ctx } = chart; ctx.save(); ctx.font = '600 12px "Pretendard","Noto Sans KR",sans-serif';
                    ctx.textAlign = "center"; ctx.textBaseline = "middle";
                    chart.data.datasets.forEach((d, i) => chart.getDatasetMeta(i).data.forEach((b, j) => {
                        if (!chart.isDatasetVisible(i)) return;
                        ctx.fillStyle = i === 0 ? "#fff" : "#4a5672";
                        ctx.fillText(Math.round(d.data[j]) + "%", (b.x + b.base) / 2, b.y); }));
                    ctx.restore(); } }]
            });

            // 우선 검토 상권 종류별 표
            set("p6Body", KINDS.map(k => { const r = pBy(k);
                return `<tr class="${k === "발달상권" ? "hl" : ""}">
                    <td>${k}${k === "관광특구" ? '<span class="tag">소표본</span>' : ""}</td><td>${r["상권수"]}</td>
                    <td>${man(r["중앙값_점포당매출"])}만</td><td>${Math.round(r["평균_점포수"])}개</td>
                    <td>${pct(r["집계_폐업비율"])}</td><td>${Math.round(r["집계_프랜차이즈비중"])}%</td></tr>`; }).join(""));
            document.querySelectorAll("#p6Body tr.hl td").forEach(td => td.style.background = "#eef3fb");

            // 유형별 위험 신호 (표)
            const SIG = [["외식업_위축신호", "o"], ["수요_감소우려", "g"], ["복합_위험신호", "r"]];
            set("p6Risk", TYPES.map(t => { const r = rBy(t);
                const cells = SIG.map(([k, c]) => r[k] > 0
                    ? `<td><span class="pill ${c}" title="${r[k]}곳">${Math.round(r[k + "_비율"])}%</span></td>`
                    : `<td class="no">–</td>`).join("");
                return `<tr><td><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${COLOR[t]};margin-right:6px"></span>${t}<small>${r["상권수"]}곳</small></td>${cells}</tr>`; }).join(""));

            const alley = pBy("골목상권"), dan = rBy("위험 검토형"), cau = rBy("신중 검토형");
            set("p6Chk1", `우선 검토형 ${Math.round(hi)}%가 고경쟁, 차별화 없이 들어가면 힘듦`);
            set("p6Chk2", `발달상권 ${dev["상권수"]}곳 매출 ${man(dev["중앙값_점포당매출"])}만 · 골목 ${alley["상권수"]}곳은 폐업 ${pct(alley["집계_폐업비율"])}로 발달보다 낮음`);
            set("p6Chk3", `우선 검토형도 ${Math.round(pr["외식업_위축신호_비율"])}%는 주변 외식업 폐업이 높음`);
            set("p6Script",
                `후보 상권의 성격을 보면, 매출이 높고 폐업이 낮은 우선 검토형의 ${Math.round(hi)}%가 이미 카페가 많은 고경쟁 상권입니다. ` +
                `좋은 상권에는 경쟁자도 몰린다는 뜻입니다. 우선 검토형 ${priTotal}곳 중 ${dev["상권수"]}곳이 발달상권이고, ` +
                `그중 3곳 중 1곳은 카페 폐업은 낮지만 주변 식당 폐업이 높아 상권 분위기를 함께 확인해야 합니다. ` +
                `위험·신중 검토형은 ${Math.round(dan["복합_위험신호_비율"])}~${Math.round(cau["복합_위험신호_비율"])}%가 카페·식당 폐업과 직장인구 감소가 겹친 복합 위험 상권입니다.`);
        } catch (e) {
            console.error("후보 구성·특성 요약 페이지 오류:", e);
        }
    });
})();
