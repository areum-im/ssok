# main.py
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 💡 프로젝트의 설정과 라우터를 임포트
from config import settings
from modules.router import router


# ----------------------------------------------------
# 1. FastAPI 애플리케이션 초기화
# ----------------------------------------------------
# Pydantic settings에서 값을 가져와 앱을 설정합니다.
APP_NAME = "SSOK Integrated API Server"

app = FastAPI(
    title=APP_NAME,
    version="1.0.0",
    docs_url="/api/docs" # Swagger UI 문서 경로
)


# ----------------------------------------------------
# 2. 미들웨어 설정
# ----------------------------------------------------
# CORS 설정 (Spring Boot 8080 및 Next.js 3000 포트 허용)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8080"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ----------------------------------------------------
# 3. 라우터 연결
# ----------------------------------------------------
# modules/router.py에 정의된 모든 엔드포인트를 /api 접두사로 연결합니다.
app.include_router(router, prefix="/api") 


# ----------------------------------------------------
# 4. 루트 엔드포인트
# ----------------------------------------------------
@app.get("/")
def read_root():
    return {"message": f"{APP_NAME} is running"}


# ----------------------------------------------------
# 5. 서버 실행 (uvicorn)
# ----------------------------------------------------
if __name__ == "__main__":
    # settings.DEBUG 값에 따라 --reload 옵션을 사용하여 개발 서버를 실행합니다.
    uvicorn.run(
        "main:app", 
        host="0.0.0.0", 
        port=8000, 
        reload=settings.DEBUG 
    )