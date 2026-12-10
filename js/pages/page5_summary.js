
/*
 page5_summary.js - 3-1. 후보 상권 분류 (요약본)
 데이터: jj_29_candidate_summary / jj_35_candidate_thresholds / jj_30_candidate_type_count
*/
(function () {
    const man = v => Math.round(v / 10000).toLocaleString();
    const pct = pct1;
    const load = f => fetchJSON(JSON_BASE + f, f);
    const set = setHTML;

    const TYPES = ["우선 검토형", "위험 검토형", "수요 검토형", "신중 검토형"];

    // 12/4: 대시보드 공통 색으로 다시 배정 (우선=초록 유지, 위험=빨강, 수요=남색, 신중=회청색), 그래프는 차분한 중간 톤
    //       (4분면 카드의 글자색은 css에서 진한 색 그대로 유지, 3-2 페이지(page6)도 같은 색)
    const COLOR = TYPE_GRAPH;   // 유형 4색은 js/shared.js 의 TYPE_TONE 한 곳에서 관리

    const DESC = {
        "우선 검토형": "매출 높음 · 폐업 낮음",
        "위험 검토형": "매출 높음 · 폐업 높음",
        "수요 검토형": "매출 낮음 · 폐업 낮음",
        "신중 검토형": "매출 낮음 · 폐업 높음"
    };

    document.addEventListener("DOMContentLoaded", async () => {
        try {
            const [sum, th, cnt] = await Promise.all([
                load("jj_E_candidate/jj_29_candidate_summary.json"),
                load("jj_E_candidate/jj_35_candidate_thresholds.json"),
                load("jj_E_candidate/jj_30_candidate_type_count.json")
            ]);

            const by = t => sum.find(r => r["창업_후보유형"] === t);
            const total = TYPES.reduce((a, t) => a + by(t)["상권수"], 0);

            const pri = by("우선 검토형");
            const dan = by("위험 검토형");

            const thS = th.find(r => r["분류지표"] === "점포당_매출");
            const thC = th.find(r => r["분류지표"] === "집계_폐업비율");

            set("p5TotalH", total.toLocaleString());
            set("p5PriH", pri["상권수"].toLocaleString());
            set("p5Total", total.toLocaleString() + "곳");
            set("p5MinChip", `점포 ${thS["최소_평균점포수"]}개 이상`);
            set("p5Pri", pri["상권수"].toLocaleString() + "곳");
            set("p5PriChip", `후보의 ${Math.round(pri["상권수"] / total * 100)}%`);
            set("p5ThSales", man(thS["기준값"]) + "만");
            set("p5ThClose", pct(thC["기준값"]));

            // 2x2 매트릭스
            document.querySelectorAll("#p5Matrix .p5c").forEach(el => {
                const r = by(el.dataset.t);

                el.innerHTML = `<div class="nm"><i style="background:${COLOR[el.dataset.t]}"></i>${el.dataset.t}</div>
                    <div class="ct">${r["상권수"]}<small>곳</small></div>
                    <div class="mt">매출 <b>${man(r["중앙값_점포당매출"])}만</b> · 폐업 <b>${pct(r["집계_폐업비율"])}</b></div>`;
            });

            // 표
            set("p5Body", TYPES.map(t => {
                const r = by(t);

                return `<tr class="${t === "우선 검토형" ? "hl" : ""}">
                    <td><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${COLOR[t]};margin-right:6px"></span>${t}<span class="tag">${DESC[t]}</span></td>
                    <td>${r["상권수"]}</td>
                    <td>${man(r["중앙값_점포당매출"])}만</td>
                    <td>${pct(r["집계_폐업비율"])}</td>
                    <td class="${r["연간_순증감점포수"] < 0 ? "neg" : ""}">${r["연간_순증감점포수"] > 0 ? "+" : ""}${r["연간_순증감점포수"]}</td>
                </tr>`;
            }).join(""));

            // 상권 종류별 구성 (가로 누적 막대)
            const ORDER = ["발달상권", "골목상권", "전통시장", "관광특구"];

            const rows = ORDER
                .map(k => cnt.find(c => c["상권_구분"] === k))
                .filter(Boolean);

            if (typeof Chart === "undefined") {
                throw new Error("Chart.js가 연결되지 않았습니다.");
            }

            Chart.defaults.font.family = CHART_FONT;

            // 짧은 글자 뒤를 얇은 공백으로 채워 긴 글자 가운데에 오게 함 (오른쪽 정렬 축에서 가운데 맞춤처럼 보이게)
            const padCenter = (short, long) => {
                const c = document.createElement("canvas").getContext("2d");
                c.font = `${Chart.defaults.font.size}px ${Chart.defaults.font.family}`;
                const sp = "\u2009", n = Math.max(0, Math.round((c.measureText(long).width - c.measureText(short).width) / c.measureText(sp).width));
                return short + sp.repeat(Math.round(n / 2));   // 차이의 절반만 채우면 가운데
            };
            new Chart(document.getElementById("p5TypeChart"), {
                type: "bar",

                data: {
                    // 12/6: 관광특구는 '(6곳)'을 다음 줄로 (차트 글자는 <br> 대신 배열로 줄바꿈)
                    //       축 글자는 그래프 쪽(오른쪽) 정렬이라, '(6곳)'이 '관광특구' 가운데에 오도록 뒤를 공백으로 채움
                    labels: rows.map(r =>
                        r["상권_구분"] === "관광특구" ? ["관광특구", padCenter("(6곳)", "관광특구")] : r["상권_구분"]
                    ),

                    datasets: TYPES.map(t => ({
                        label: t,
                        data: rows.map(r => r[t] || 0),
                        backgroundColor: COLOR[t],
                        borderWidth: 0,
                        maxBarThickness: 34
                    }))
                },

                options: {
                    indexAxis: "y",
                    maintainAspectRatio: false,

                    plugins: {
                        legend: {
                            position: "top",
                            labels: {
                                boxWidth: 12
                            }
                        },

                        tooltip: {
                            callbacks: {
                                label: c => `${c.dataset.label}: ${c.raw}곳`
                            }
                        }
                    },

                    scales: {
                        x: {
                            stacked: true,
                            grid: {
                                color: "#eef1f6"
                            },
                            title: {
                                display: true,
                                text: "상권 수 (곳)"
                            }
                        },

                        y: {
                            stacked: true,
                            grid: {
                                display: false
                            },
                            ticks: {
                                crossAlign: "near"   // 12/6: 왼쪽 정렬(far) → 그래프 쪽 오른쪽 정렬 (다른 막대그래프와 같게)
                            }
                        }
                    }
                },

                // 막대 내부 숫자 표시
                plugins: [
                    {
                        id: "p5Seg",

                        afterDatasetsDraw(chart) {
                            const { ctx } = chart;

                            ctx.save();
                            ctx.font = '600 11px "Pretendard","Noto Sans KR",sans-serif';
                            ctx.fillStyle = "#fff";   // 막대 색이 진해서 숫자는 흰색
                            ctx.textAlign = "center";
                            ctx.textBaseline = "middle";

                            chart.data.datasets.forEach((d, i) => {
                                chart.getDatasetMeta(i).data.forEach((b, j) => {
                                    if (d.data[j] >= 12 && chart.isDatasetVisible(i)) {
                                        ctx.fillText(
                                            d.data[j],
                                            (b.x + b.base) / 2,
                                            b.y
                                        );
                                    }
                                });
                            });

                            ctx.restore();
                        }
                    }
                ]
            });

            const dev = cnt.find(c => c["상권_구분"] === "발달상권");

            set("p5Chk1", `매출 ${man(pri["중앙값_점포당매출"])}만, 폐업 ${pct(pri["집계_폐업비율"])}로 가장 안정적`);

            set("p5Chk2", `위험 검토형은 매출 ${man(dan["중앙값_점포당매출"])}만이지만 폐업 ${pct(dan["집계_폐업비율"])}`);

            set("p5Chk3", `우선 검토형 ${pri["상권수"]}곳 중 ${dev["우선 검토형"]}곳(${Math.round(dev["우선 검토형"] / pri["상권수"] * 100)}%)이 발달상권`);

            set("p5Script",
                `카페가 ${thS["최소_평균점포수"]}개 이상 모인 서울 상권 ${total}곳을 매출과 분기 가중평균 폐업비율 두 기준으로 나눴습니다. ` +
                `매출이 높고 폐업이 낮은 '우선 검토형'은 ${pri["상권수"]}곳으로, 한 가게 분기 매출이 ${man(pri["중앙값_점포당매출"])}만원인데 분기 가중평균 폐업비율은 ${pct(pri["집계_폐업비율"])}에 그칩니다. ` +
                `반면 '위험 검토형'은 매출은 비슷하게 높지만 폐업이 ${pct(dan["집계_폐업비율"])}로 두 배 가까이 높습니다. 매출만 보지 말고 폐업까지 함께 봐야 하는 이유입니다.`
            );

        } catch (e) {
            console.error("후보 상권 분류 요약 페이지 오류:", e);
        }
    });
})();
