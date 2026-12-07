"""
main.py - Render 배포용 FastAPI 서버
폴더 안의 html·css·js·데이터를 그대로 웹사이트로 보여 줌 (주소 / 로 들어오면 index.html)

내 컴퓨터에서 확인:  uvicorn main:app --reload   →  http://127.0.0.1:8000
Render Start Command:  uvicorn main:app --host 0.0.0.0 --port $PORT
"""
from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

app = FastAPI()
BASE = Path(__file__).parent

app.mount("/", StaticFiles(directory=BASE, html=True), name="site")
