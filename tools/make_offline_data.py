"""
make_offline_data.py — js/offline-data.js 다시 만들기

data/ 아래 JSON이나 web_data/ 지도 파일을 고쳤다면 이 스크립트를 한 번 실행하세요.
offline-data.js가 fetch를 가로채 미리 묶어 둔 데이터를 돌려주기 때문에,
다시 만들지 않으면 로컬 서버로 열어도 고치기 전 데이터가 보입니다.

실행 (web 폴더에서):  python tools/make_offline_data.py
"""
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # web 폴더
OUT = ROOT / "js" / "offline-data.js"

# 묶을 파일: data/ 아래 모든 .json + 지도용 web_data 파일
WEB_DATA = [
    "web_data/candidate_561_no_simplify_test.json",
    "web_data/candidate_561_overlap.json",
    "web_data/candidate_gu.json",
    "web_data/seoul_gu_boundary.json",
]

def files():
    out = sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / "data").rglob("*.json"))
    return out + [f for f in WEB_DATA if (ROOT / f).exists()]

TAIL = r"""var base=location.href.replace(/[#?].*$/,'').replace(/[^\/]*$/,'');
var real=window.fetch?window.fetch.bind(window):null;
window.fetch=function(input,init){var u=typeof input==='string'?input:input.url;var abs;try{abs=new URL(u,location.href).href}catch(e){abs=u}
var key=decodeURIComponent(abs.indexOf(base)===0?abs.slice(base.length):u).replace(/^\.\//,'');
if(Object.prototype.hasOwnProperty.call(D,key)){return Promise.resolve(new Response(JSON.stringify(D[key]),{status:200,headers:{'Content-Type':'application/json'}}));}
return real?real(input,init):Promise.reject(new Error('no fetch'));};})();"""

def main():
    lines = [
        "/* 오프라인용 데이터 묶음: index.html 더블클릭(file://)으로도 열리도록 fetch를 대신함. "
        f"원본 JSON에서 자동 생성 (tools/make_offline_data.py, {date.today().isoformat()}) */",
        "(function(){var D={};",
    ]
    for f in files():
        data = json.loads((ROOT / f).read_text(encoding="utf-8"))
        lines.append(f'D["{f}"]=' + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";")
    OUT.write_text("\n".join(lines) + "\n" + TAIL, encoding="utf-8")
    print(f"완료: {len(files())}개 파일 → {OUT.relative_to(ROOT)}")

if __name__ == "__main__":
    main()
