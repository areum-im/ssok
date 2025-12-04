# FastAPI 서버 설정 및 실행 가이드

이 FastAPI 서버는 부피 계산 및 AI 분석 기능을 제공합니다.

## 필수 요구사항

- **Python 3.11** (3.13은 호환 안됨)
- 가상환경 (venv)

## 설치 방법

### 1. Python 3.11 설치 확인
```powershell
python --version
```

### 2. 가상환경 생성 (처음 한 번만)
```powershell
# Python 3.11 경로로 가상환경 생성
C:\Users\<사용자명>\AppData\Local\Programs\Python\Python311\python.exe -m venv venv
```

### 3. 가상환경 활성화
```powershell
# PowerShell에서
venv\Scripts\activate

# 성공하면 (venv) 표시됨
```

### 4. 필수 패키지 설치
```powershell
# pip 업그레이드
python -m pip install --upgrade pip

# 의존성 설치
pip install -r requirements.txt

# 추가 필수 패키지
pip install fastapi uvicorn python-multipart pydantic-settings google-generativeai
```

### 5. 환경 변수 설정
`.env` 파일을 생성하고 다음 내용 입력:
```env
DEBUG=True
SECRET_KEY=your-secret-key-here
INFERENCE_TIMEOUT=300
GEMINI_API_KEY=your-gemini-api-key
MONGO_URI=mongodb://localhost:27017
DB_NAME=ssok_db
UPLOAD_FOLDER=uploads
OUTPUT_FOLDER=outputs
```

## 서버 실행

```powershell
# 가상환경 활성화 상태에서
python main.py
```

서버가 실행되면:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started server process [xxxxx]
INFO:     Application startup complete.
```

## API 엔드포인트

### 부피 계산 및 트럭 추천
- **URL**: `POST /api/optimize-logistics`
- **설명**: 가구 부피를 계산하고 최적 트럭 조합 추천
- **요청 예시**:
```json
{
  "layoutId": "layout-123",
  "rawLayoutData": {
    "objects": [
      {
        "dims": [1.5, 2.0, 0.8],
        "count": 1,
        "name": "퀸 침대",
        "type": "bed"
      }
    ]
  }
}
```
- **응답 예시**:
```json
{
  "totalVolume": 8.31,
  "estimatedTrucks": "5톤 트럭 1대"
}
```

### API 문서
서버 실행 후 다음 URL에서 자동 생성된 API 문서 확인 가능:
- Swagger UI: http://localhost:8000/api/docs

## 주의사항

- `.env` 파일은 Git에 커밋하지 마세요 (민감한 정보 포함)
- `venv/` 폴더는 Git에 커밋하지 마세요 (용량 큼)
- 서버 종료: `Ctrl + C`

## 트러블슈팅

### ModuleNotFoundError 발생 시
```powershell
# 가상환경이 활성화되었는지 확인
# (venv) 표시가 있어야 함

# 해당 모듈 재설치
pip install <모듈명>
```

### Python 버전 오류
- Python 3.11 사용 필수
- `python --version`으로 버전 확인
