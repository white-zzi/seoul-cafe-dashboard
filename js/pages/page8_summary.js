/*
 page8_summary.js - 4-1. 상권별 창업 전략 (요약본)
 데이터: jj_38_strategy_market / jj_39_strategy_cases / jj_37_strategy_criteria
*/
(function () {
    const man = v => Math.round(v).toLocaleString();
    const pct = pct1;
    const load = f => fetchJSON(JSON_BASE + "jj_F_strategy_brand/" + f, f);
    const set = setHTML;
    const bar = (label, val, max, color, txt) => barRow(label, val, max, color, txt, "p4c-row", "grid-template-columns:62px 1fr 64px");
    const ORDER = ["발달상권", "골목상권", "전통시장", "관광특구"];
    const META = {
        "발달상권": { c: "#2f5aa8", kw: "직장인 수요 · 차별화" },
        "골목상권": { c: "#16856A", kw: "동네 단골 · 개인 카페" },
        "전통시장": { c: "#c47f00", kw: "시장 방문객 · 실구매" },
        "관광특구": { c: "#d6336c", kw: "방문객 · 고매출 고비용" }
    };

    document.addEventListener("DOMContentLoaded", async () => {
        try {
            const [mk, cases, crit, prof] = await Promise.all([load("jj_38_strategy_market.json"), load("jj_39_strategy_cases.json"), load("jj_37_strategy_criteria.json"),
                fetchJSON(JSON_BASE + "jj_E_candidate/jj_34_priority_profile.json")]);
            // 매출은 3-1·3-2와 같게 점포당 분기 매출 중앙값(jj_34)을 사용
            mk.forEach(r => { const p = prof.find(x => x["상권_구분"] === r["상권_구분"]); if (p) r["중앙값_매출(만원)"] = p["중앙값_점포당매출"] / 10000; });
            const by = k => mk.find(r => r["상권_구분"] === k);
            const dev = by("발달상권"), alley = by("골목상권"), tour = by("관광특구"), mkt = by("전통시장");
            const wk = v => (v / 10000 >= 1 ? (v / 10000).toFixed(1) + "만" : Math.round(v).toLocaleString()) + "명";

            // 카드
            set("p8C1", wk(dev["평균_직장인구"]));
            set("p8C1Chip", `골목의 ${(dev["평균_직장인구"] / alley["평균_직장인구"]).toFixed(0)}배`);
            set("p8C1Bars", bar("발달상권", dev["평균_직장인구"], dev["평균_직장인구"], "#2f5aa8", wk(dev["평균_직장인구"])) + bar("골목상권", alley["평균_직장인구"], dev["평균_직장인구"], "#c9d1de", wk(alley["평균_직장인구"])));
            set("p8C2", Math.round(alley["집계_비프랜차이즈비중"]) + "%");
            set("p8C2Chip", `폐업 ${pct(alley["집계_폐업비율"])}`);
            set("p8C2Bars", ORDER.map(k => bar(k, by(k)["집계_비프랜차이즈비중"], 100, k === "골목상권" ? "#16856A" : "#c9d1de", Math.round(by(k)["집계_비프랜차이즈비중"]) + "%")).join(""));
            set("p8C3", man(tour["중앙값_매출(만원)"]) + "만");
            set("p8C3Chip", `${tour["상권수"]}곳 · 소표본`);
            set("p8C3Bars", ORDER.map(k => { const v = by(k)["연간_순증감점포수"];
                return `<div class="p4c-row" style="grid-template-columns:62px 1fr 64px"><span>${k}</span><span style="font-size:12px;color:#8a95a8">순증감</span><b style="color:${v < 0 ? "#d6336c" : "#16856A"}">${v > 0 ? "+" : ""}${v}개</b></div>`; }).join(""));

            // 상권 종류별 전략 카드
            set("p8Grid", ORDER.map(k => { const r = by(k), m = META[k];
                const cs = cases.find(c => c["상권_구분"] === k && c["상권유형_사례순위"] === 1);
                return `<article class="p8c" style="--c:${m.c}">
                    <div class="hd"><b>${k}</b><span class="p4c-chip">우선 검토 ${r["상권수"]}곳</span></div>
                    <div class="kw">${m.kw}</div>
                    <dl><dt>분기 매출</dt><dd>${man(r["중앙값_매출(만원)"])}만</dd>
                        <dt>분기 가중평균 폐업비율</dt><dd>${pct(r["집계_폐업비율"])}</dd>
                        <dt>프랜차이즈</dt><dd>${Math.round(r["집계_프랜차이즈비중"])}%</dd>
                        <dt>평균 점포</dt><dd>${Math.round(r["평균_점포수"])}개</dd></dl>
                    <div class="st"><p><em>개인</em>${r["개인카페_검토방향"]}</p><p><em>프랜차이즈</em>${r["프랜차이즈_검토방향"]}</p><p><em>주의</em>${r["공통_주의사항"]}</p></div>
                    ${cs ? `<div class="cs">대표 사례<b>${cs["상권_코드_명"]}</b><span>매출 ${man(cs["점포당_매출(만원)"])}만</span> · <span>폐업 ${pct(cs["집계_폐업비율"])}</span> · <span>점포 ${Math.round(cs["평균_전체점포수"])}개</span></div>` : ""}
                </article>`; }).join(""));

            // 창업 형태별 체크
            set("p8Chk", ["개인 카페", "프랜차이즈", "공통"].map(t => `<div><h3>${t}</h3><ul>${crit.filter(c => c["창업형태"] === t).map(c =>
                `<li class="${/추가 조사/.test(c["활용방안"]) ? "todo" : ""}">${String(c["검토지표"]).replace("집계 폐업 비율", "분기 가중평균 폐업비율")}<small>${c["검토영역"]}</small></li>`).join("")}</ul></div>`).join(""));

            set("p8Chk1", `개인 카페는 비프랜차이즈 ${Math.round(alley["집계_비프랜차이즈비중"])}%인 골목, 프랜차이즈는 직장인 많은 발달상권이 출발점`);
            set("p8Chk2", `관광특구는 매출 ${man(tour["중앙값_매출(만원)"])}만이지만 점포가 연간 ${Math.abs(tour["연간_순증감점포수"])}개 줄었음`);
            set("p8Script",
                `같은 우선 검토 상권이라도 종류마다 전략이 다릅니다. 발달상권은 직장인이 평균 ${wk(dev["평균_직장인구"])}으로 골목의 ${(dev["평균_직장인구"] / alley["평균_직장인구"]).toFixed(0)}배라 직장인 수요와 차별화가 핵심이고, ` +
                `골목상권은 개인 카페 비중이 ${Math.round(alley["집계_비프랜차이즈비중"])}%, 분기 가중평균 폐업비율 ${pct(alley["집계_폐업비율"])}로 동네 단골을 노리는 개인 카페에 맞습니다. ` +
                `관광특구는 한 가게 분기 매출이 ${man(tour["중앙값_매출(만원)"])}만원으로 가장 높지만 점포가 오히려 줄고 있어 임대료 같은 비용을 꼭 따져봐야 합니다.`);
        } catch (e) {
            console.error("상권별 창업 전략 요약 페이지 오류:", e);
        }
    });
})();
