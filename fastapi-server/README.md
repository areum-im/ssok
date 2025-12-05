# FastAPI 서버 설정 및 실행 가이드 🚀

이 FastAPI 서버는 **가구 부피 계산**, **트럭 추천**, **AI 분석** 기능을 제공합니다.

## 📋 목차
1. [필수 요구사항](#필수-요구사항)
2. [Python 3.11 설치](#1-python-311-설치)
3. [가상환경 설정](#2-가상환경-설정)
4. [패키지 설치](#3-패키지-설치)
5. [환경 변수 설정](#4-환경-변수-설정)
6. [서버 실행](#서버-실행)
7. [트러블슈팅](#트러블슈팅)

---

## 필수 요구사항

- ✅ **Python 3.11** (⚠️ 3.13은 torch/open3d 호환 안됨)
- ✅ **PowerShell** (Windows 터미널)
- ✅ **가상환경** (venv)

---

## 1. Python 3.11 설치

### 1-1. 현재 Python 버전 확인
```powershell
python --version
```

**출력 예시:**
```
Python 3.13.7  # ❌ 3.13은 안됨!
```

### 1-2. Python 3.11 다운로드 및 설치

1. **공식 사이트에서 다운로드**
   - URL: https://www.python.org/downloads/release/python-3110/
   - `Windows installer (64-bit)` 다운로드

2. **설치 시 주의사항**
   - ✅ **"Add Python 3.11 to PATH"** 체크 (중요!)
   - ✅ **"Install for all users"** 선택 권장
   - 설치 경로: `C:\Users\<사용자명>\AppData\Local\Programs\Python\Python311`

3. **설치 확인**
   ```powershell
   # Python 3.11이 제대로 설치되었는지 확인
   C:\Users\<사용자명>\AppData\Local\Programs\Python\Python311\python.exe --version
   ```

   **출력:**
   ```
   Python 3.11.x
   ```

### 1-3. 여러 버전의 Python이 설치된 경우

- Python 3.13과 3.11을 **동시에** 설치해도 괜찮음
- 가상환경 생성 시 Python 3.11 경로를 **명시적으로** 지정하면 됨

---

## 2. 가상환경 설정

### 2-1. fastapi-server 폴더로 이동
```powershell
cd C:\workspace\ssok\fastapi-server
```

### 2-2. 가상환경 생성 (처음 한 번만)

**⚠️ 중요: Python 3.11 경로를 명시해야 함!**

```powershell
# 자신의 사용자명으로 변경!
C:\Users\<사용자명>\AppData\Local\Programs\Python\Python311\python.exe -m venv venv
```

**예시 (사용자명이 'it'인 경우):**
```powershell
C:\Users\it\AppData\Local\Programs\Python\Python311\python.exe -m venv venv
```

**성공하면:**
- `fastapi-server/venv` 폴더가 생성됨

### 2-3. 가상환경 활성화

```powershell
venv\Scripts\activate
```

**성공하면 프롬프트가 다음처럼 바뀜:**
```powershell
(venv) PS C:\workspace\ssok\fastapi-server>
```

**⚠️ 주의:**
- Git Bash에서는 경로 인식 문제로 실행 안됨
- **반드시 PowerShell 사용!**

### 2-4. 가상환경 확인

```powershell
python --version
```

**출력:**
```
Python 3.11.x  # ✅ 3.11이어야 함!
```

---

## 3. 패키지 설치

### 3-1. pip 업그레이드 (선택사항이지만 권장)

```powershell
python -m pip install --upgrade pip
```

### 3-2. requirements.txt에서 의존성 설치

```powershell
pip install -r requirements.txt
```

**설치되는 주요 패키지:**
- `torch>=1.10` - PyTorch (딥러닝 프레임워크)
- `torchvision>=0.11` - 이미지 처리
- `open3d>=0.17` - 3D 데이터 처리
- `opencv-python>=4.5` - 컴퓨터 비전
- `pymongo` - MongoDB 연결
- `pillow` - 이미지 처리
- `shapely` - 기하학 연산
- 기타 numpy, scipy 등

**⏱️ 소요 시간:** 5-10분 (torch, open3d가 용량 큼)

### 3-3. 추가 필수 패키지 설치

```powershell
pip install fastapi uvicorn python-multipart pydantic-settings google-generativeai
```

**각 패키지 설명:**
- `fastapi` - 웹 프레임워크
- `uvicorn` - ASGI 서버 (FastAPI 실행용)
- `python-multipart` - 파일 업로드 처리
- `pydantic-settings` - 환경 변수 관리
- `google-generativeai` - Google Gemini AI SDK

### 3-4. 설치 확인

```powershell
pip list
```

주요 패키지가 설치되었는지 확인:
```
fastapi          x.x.x
uvicorn          x.x.x
torch            x.x.x
open3d           x.x.x
google-generativeai x.x.x
```

---

## 4. 환경 변수 설정

### 4-1. .env 파일 생성

`fastapi-server` 폴더에 `.env` 파일을 생성하세요.

**VS Code에서:**
1. `fastapi-server` 폴더에서 우클릭
2. "New File" 클릭
3. 파일명: `.env`

### 4-2. .env 파일 내용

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

**각 변수 설명:**
- `DEBUG`: 개발 모드 (True/False)
- `SECRET_KEY`: 서버 보안 키 (아무 문자열)
- `INFERENCE_TIMEOUT`: AI 추론 타임아웃 (초)
- `GEMINI_API_KEY`: Google Gemini API 키 (나중에 필요)
- `MONGO_URI`: MongoDB 연결 주소 (로컬)
- `DB_NAME`: 데이터베이스 이름
- `UPLOAD_FOLDER`: 업로드 파일 저장 경로
- `OUTPUT_FOLDER`: 출력 파일 저장 경로

**⚠️ 주의:**
- `.env` 파일은 **절대 Git에 커밋하지 마세요!** (`.gitignore`에 이미 추가됨)
- Gemini API 키는 나중에 파노라마 AI 기능 사용 시 필요 (현재는 임시값으로 두면 됨)

---

## 서버 실행

### 실행 전 체크리스트
- ✅ 가상환경 활성화되어 있음 (`(venv)` 표시)
- ✅ `fastapi-server` 폴더에 있음
- ✅ `.env` 파일 생성 완료

### 서버 시작

```powershell
python main.py
```

### 성공 시 출력

```
INFO:     Will watch for changes in these directories: ['C:\\workspace\\ssok\\fastapi-server']
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [9448] using StatReload
INFO:     Started server process [7844]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

✅ **서버가 정상적으로 실행되었습니다!**

### 서버 접속 확인

1. **브라우저에서 확인**
   - http://localhost:8000 접속
   - 다음 메시지가 표시되면 성공:
     ```json
     {"message": "SSOK Integrated API Server is running"}
     ```

2. **API 문서 확인**
   - http://localhost:8000/api/docs 접속
   - Swagger UI 문서 표시

### 서버 종료

```powershell
Ctrl + C
```

### 다음번 실행 시

```powershell
# 1. fastapi-server 폴더로 이동
cd C:\workspace\ssok\fastapi-server

# 2. 가상환경 활성화
venv\Scripts\activate

# 3. 서버 실행
python main.py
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

---

## 주의사항 ⚠️

### Git 커밋 시
- ❌ `.env` 파일 커밋 금지 (민감한 정보 포함)
- ❌ `venv/` 폴더 커밋 금지 (용량 4만+ 파일)
- ✅ `.gitignore`에 이미 추가되어 있음

### 서버 실행 시
- 프론트엔드(`npm run dev`)와 **동시 실행** 필요
- 서버를 종료하면 API 호출 불가
- 서버 종료: `Ctrl + C`

---

## 트러블슈팅 🔧

### 1. ModuleNotFoundError: No module named 'xxx'

**원인:** 패키지가 설치되지 않음

**해결:**
```powershell
# 가상환경이 활성화되었는지 확인
# 프롬프트에 (venv) 표시가 있어야 함

# 해당 모듈 설치
pip install <모듈명>
```

**자주 발생하는 경우:**
- `uvicorn` → `pip install uvicorn`
- `pydantic_settings` → `pip install pydantic-settings`
- `google.generativeai` → `pip install google-generativeai`

---

### 2. Python 버전 오류 (torch, open3d 설치 실패)

**에러 메시지:**
```
ERROR: Could not find a version that satisfies the requirement torch>=1.10
ERROR: Could not find a version that satisfies the requirement open3d>=0.17
```

**원인:** Python 3.13 사용 중 (torch는 3.11까지만 지원)

**해결:**
1. Python 3.11 설치 ([1. Python 3.11 설치](#1-python-311-설치) 참고)
2. 가상환경 재생성:
   ```powershell
   # 기존 venv 폴더 삭제
   Remove-Item -Recurse -Force venv

   # Python 3.11로 가상환경 재생성
   C:\Users\<사용자명>\AppData\Local\Programs\Python\Python311\python.exe -m venv venv

   # 활성화
   venv\Scripts\activate

   # 패키지 재설치
   pip install -r requirements.txt
   pip install fastapi uvicorn python-multipart pydantic-settings google-generativeai
   ```

---

### 3. ImportError: cannot import name 'genai' from 'google'

**원인:** `google-generativeai` 패키지 미설치 또는 import 경로 오류

**해결:**
```powershell
pip install google-generativeai
```

**이미 해결됨:** `ai_service.py`에서 올바른 import 사용 중
```python
import google.generativeai as genai
```

---

### 4. ValidationError: ... field required

**에러 메시지:**
```
pydantic_core._pydantic_core.ValidationError: 5 validation errors for Settings
DEBUG
  Field required
SECRET_KEY
  Field required
...
```

**원인:** `.env` 파일이 없거나 필수 변수 누락

**해결:**
1. `fastapi-server/.env` 파일 생성
2. [4-2. .env 파일 내용](#4-2-env-파일-내용) 참고하여 작성

---

### 5. Git Bash에서 가상환경 활성화 실패

**에러 메시지:**
```bash
bash: C:UsersitAppDataLocalProgramsPythonPython311python.exe: command not found
```

**원인:** Git Bash는 Windows 경로 인식 못함

**해결:** PowerShell 사용
```powershell
# VS Code에서 터미널 변경
# Ctrl + Shift + P → "Terminal: Select Default Profile" → PowerShell 선택
```

---

### 6. 포트 8000 이미 사용 중

**에러 메시지:**
```
ERROR: [Errno 10048] error while attempting to bind on address ('0.0.0.0', 8000)
```

**원인:** 다른 프로그램이 8000번 포트 사용 중

**해결:**
```powershell
# 포트 사용 중인 프로세스 확인
netstat -ano | findstr :8000

# PID 확인 후 종료 (관리자 권한 필요)
taskkill /PID <PID> /F
```

또는 `main.py`에서 포트 변경:
```python
uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=settings.DEBUG)
```

---

### 7. 프론트엔드에서 ERR_CONNECTION_REFUSED

**원인:** FastAPI 서버가 실행되지 않음

**해결:**
1. PowerShell에서 FastAPI 서버 실행 확인
   ```powershell
   cd C:\workspace\ssok\fastapi-server
   venv\Scripts\activate
   python main.py
   ```
2. `http://localhost:8000` 접속 가능한지 브라우저에서 확인

---

### 8. 프론트엔드에서 404 Not Found

**원인:** API 엔드포인트 경로 오류

**확인:**
- FastAPI 엔드포인트: `/api/optimize-logistics` (O)
- 잘못된 경로: `/optimize-logistics` (X)

**프론트엔드 코드 확인:**
```typescript
// layoutService.ts
const response = await fetch("http://localhost:8000/api/optimize-logistics", {
  method: "POST",
  // ...
});
```

---

## 프론트엔드 연동 테스트

### 1. FastAPI 서버 실행
```powershell
cd C:\workspace\ssok\fastapi-server
venv\Scripts\activate
python main.py
```

### 2. 프론트엔드 실행 (새 터미널)
```powershell
cd C:\workspace\ssok
npm run dev
```

### 3. 테스트
1. http://localhost:3000 접속
2. 도면 에디터 열기
3. 가구 배치 후 저장
4. AI 계산 결과 확인 (총 부피, 트럭 추천)

**성공 시:**
- 우측 패널에 "⚡ AI가 계산한 최적 조합" 표시
- 예: "8.31 m³, 5톤 트럭 1대"

---

## 팀원 공유용 요약

### 빠른 시작 (이미 설정된 경우)
```powershell
cd C:\workspace\ssok\fastapi-server
venv\Scripts\activate
python main.py
```

### 처음 설정하는 경우
1. Python 3.11 설치 (3.13 안됨!)
2. 가상환경 생성 (Python 3.11 경로 명시)
3. 패키지 설치 (5-10분 소요)
4. `.env` 파일 생성
5. 서버 실행

**상세 과정은 위 가이드 참고!**
