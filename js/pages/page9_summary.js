/*
 page9_summary.js - 4-2. 브랜드 비교·결론 (요약본)
 데이터: jj_40_brand_final / jj_41_brand_history / jj_44_decision_process
 결론 숫자: jj_20 개폐업, jj_12 경쟁별 매출, jj_14 상관, jj_29 후보 요약 (모두 재정 데이터)
*/
(function () {
    const eok = v => (v / 100000).toFixed(1) + "억";             // 천 원 → 억 원
    const sign = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toLocaleString();
    const load = f => fetchJSON(JSON_BASE + f, f);
    const set = setHTML;
    const COLOR = BRAND_GRAPH;   // 브랜드 색은 js/shared.js 의 BRAND_TONE 한 곳에서 관리
    const short = b => b.replace("플레이스", "").replace("MGC커피", "").replace("커피", "");
    const bar = (label, val, max, color, txt) => barRow(label, val, max, color, txt, "p4c-row p9c-row");

    document.addEventListener("DOMContentLoaded", async () => {
        try {
            const [fin, hist, steps, oc, sales, sum] = await Promise.all([
                load("jj_F_strategy_brand/jj_40_brand_final.json"),
                load("jj_F_strategy_brand/jj_41_brand_history.json"),
                load("jj_F_strategy_brand/jj_44_decision_process.json"),
                load("jj_D_openclose/jj_20_annual_openclose.json"),
                load("jj_B_sales_store/jj_12_competition_sales.json"),
                load("jj_E_candidate/jj_29_candidate_summary.json")
            ]);
            const by = b => fin.find(r => r["브랜드"] === b);
            const tw = by("투썸플레이스"), mg = by("메가MGC커피"), ed = by("이디야커피");
            const bySales = [...fin].sort((a, b) => b["평균매출_원본값"] - a["평균매출_원본값"]);
            const byStore = [...fin].sort((a, b) => b["가맹점수"] - a["가맹점수"]);
            const byChg = [...fin].sort((a, b) => b["가맹점수_증감"] - a["가맹점수_증감"]);

            // 12/9: 카드에서 강조하는 브랜드는 막대 이름도 브랜드 글자색 (BRAND_TONE)
            const hl = (r, on) => on ? `<span style="color:${BRAND_TONE[r["브랜드"]].text};font-weight:600">${short(r["브랜드"])}</span>` : short(r["브랜드"]);
            set("p9C1", eok(tw["평균매출_원본값"]));
            set("p9C1Chip", `전년 +${tw["평균매출_증감률"].toFixed(1)}%`);
            set("p9C1Bars", bySales.map(r => bar(hl(r, r === tw), r["평균매출_원본값"], bySales[0]["평균매출_원본값"], r === tw ? COLOR[r["브랜드"]] : "#c9d1de", eok(r["평균매출_원본값"]))).join(""));
            set("p9C2", mg["가맹점수"].toLocaleString() + "개");
            set("p9C2Chip", `+${Math.round(mg["가맹점수_증감"])}개 (+${Math.round(mg["가맹점수_증감률"])}%)`);
            set("p9C2Bars", byStore.map(r => bar(hl(r, r === mg), r["가맹점수"], byStore[0]["가맹점수"], r === mg ? COLOR[r["브랜드"]] : "#c9d1de", r["가맹점수"].toLocaleString() + "개")).join(""));
            set("p9C3", sign(Math.round(ed["가맹점수_증감"])) + "개");
            set("p9C3Chip", `${ed["가맹점수_증감률"].toFixed(1)}%`);
            const mx = Math.max(...fin.map(r => Math.abs(r["가맹점수_증감"])));
            set("p9C3Bars", byChg.map(r => bar(hl(r, r === ed), Math.abs(r["가맹점수_증감"]), mx, r["가맹점수_증감"] < 0 ? COLOR["이디야커피"] : "#c9d1de", sign(Math.round(r["가맹점수_증감"])) + "개")).join(""));

            set("p9Body", bySales.map(r => `<tr><td><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${COLOR[r["브랜드"]]};margin-right:6px"></span>${r["브랜드"]}</td>
                <td>${r["가맹점수"].toLocaleString()}</td><td class="${r["가맹점수_증감"] < 0 ? "neg" : ""}">${sign(Math.round(r["가맹점수_증감"]))}</td>
                <td>${eok(r["평균매출_원본값"])}</td><td class="${r["평균매출_증감률"] < 0 ? "neg" : ""}">${r["평균매출_증감률"] > 0 ? "+" : ""}${r["평균매출_증감률"].toFixed(1)}%</td></tr>`).join(""));

            if (typeof Chart === "undefined") throw new Error("Chart.js가 연결되지 않았습니다.");
            Chart.defaults.font.family = CHART_FONT;
            const years = [...new Set(hist.map(h => h.yr))].sort();
            new Chart(document.getElementById("p9HistChart"), {
                type: "line",
                data: { labels: years.map(String), datasets: byStore.map(r => ({ label: short(r["브랜드"]),
                    data: years.map(y => { const h = hist.find(x => x.yr === y && x.brand === r["브랜드"]); return h && h.frcsCnt != null ? h.frcsCnt : null; }),
                    borderColor: COLOR[r["브랜드"]], backgroundColor: COLOR[r["브랜드"]], borderWidth: 2.5, pointRadius: 3, spanGaps: false, tension: .25 })) },
                options: { maintainAspectRatio: false,
                    plugins: { legend: { position: "top", labels: { boxWidth: 12 } },
                        tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.raw == null ? "자료 없음" : c.raw.toLocaleString() + "개"}` } } },
                    scales: { y: { title: { display: true, text: "가맹점 수 (개)" }, grid: { color: "#eef1f6" }, ticks: { callback: v => v.toLocaleString() } }, x: { grid: { display: false } } } }
            });

            // 결론 다섯 줄 (재정 데이터 숫자)
            const o24 = oc.find(r => r["연도"] === 2024) || {}, o25 = oc.find(r => r["연도"] === 2025) || {};
            const sL = sales.find(r => r["연도"] === 2025 && r["경쟁_수준"] === "낮음"), sH = sales.find(r => r["연도"] === 2025 && r["경쟁_수준"] === "높음");
            const pri = sum.find(r => r["창업_후보유형"] === "우선 검토형");
            const open25 = o25["연간_개업점포수"] ?? o25["개업점포수"], close25 = o25["연간_폐업점포수"] ?? o25["폐업점포수"];
            set("p9Con", [
                [sign(open25 - close25), "red", "시장은 줄고 있다", `2025년 개업 ${open25.toLocaleString()} · 폐업 ${close25.toLocaleString()}, 폐업이 더 많음`],
                [(sH["중앙값_점포당매출"] / sL["중앙값_점포당매출"]).toFixed(1) + "배", "", "가게 많은 상권, 매출이 높았다", "한 가게 매출이 높고 분기 가중평균 폐업비율은 조금 낮음"],
                ["직장인", "", "매출과 가장 관련 큰 인구는 직장인구", "유동·상주인구보다 관련이 크지만, 설명되는 매출 차이는 약 33%"],
                [pri["상권수"] + "곳", "", "우선 검토 상권부터", "후보 561곳 중 매출은 높고 폐업은 낮은 곳, 64%가 발달상권"],
                ["현장", "red", "숫자 다음엔 발로 확인", "실제 임대 조건·손익분기점은 현장에서 확인"]
            ].map(([n, c, t, d]) => `<li><span class="num ${c}">${n}</span><span><b>${t}</b><small>${d}</small></span></li>`).join(""));

            set("p9Flow", steps.sort((a, b) => a["단계"] - b["단계"]).map(s => `<li class="${s["단계"] >= 6 ? "field" : ""}"><span class="n">${s["단계"]}</span>
                <span><b>${s["검토영역"]}</b><small>${String(s["주요검토지표"]).replace("집계 폐업 비율", "분기 가중평균 폐업비율")}</small></span></li>`).join(""));

            set("p9Script",
                `프랜차이즈를 고민한다면, 가맹점 한 곳 매출은 투썸플레이스가 ${eok(tw["평균매출_원본값"])}으로 가장 높고, 매장 수는 메가MGC커피가 1년 새 ${Math.round(mg["가맹점수_증감"])}개 늘어 ${mg["가맹점수"].toLocaleString()}개로 가장 많습니다. ` +
                `정리하면, 서울 카페 시장은 줄고 있지만 가게가 몰린 상권, 직장인이 많은 상권은 여전히 기회가 있습니다. ` +
                `우선 검토 상권 ${pri["상권수"]}곳에서 출발해, 임대료와 투자비는 현장에서 꼭 확인하시길 권합니다.`);
        } catch (e) {
            console.error("브랜드 비교·결론 요약 페이지 오류:", e);
        }
    });
})();
