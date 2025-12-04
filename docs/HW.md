✅ 필요한 것
PowerShell (Windows 터미널)
fastapi-server 폴더 위치 확인
파노라라마 이미지 (이미 test_imgs에 6개 있음)

---

🚀 Step 1: PowerShell 열기

1-1. VS Code에서 PowerShell 터미널 열기

powershell

# VS Code에서

Ctrl + ` (백틱 키)

또는

plaintext

상단 메뉴 → Terminal → New Terminal

1-2. 터미널이 PowerShell인지 확인

터미널 우측 상단에 "powershell" 또는 "pwsh"라고 표시되어야 합니다.

만약 Git Bash라면:

plaintext

터미널 우측 + 버튼 옆 ▼ 클릭 → PowerShell 선택

---

📁 Step 2: 폴더 이동

2-1. fastapi-server 폴더로 이동

powershell

cd C:\workspace\ssok\fastapi-server

2-2. 현재 위치 확인

powershell

pwd

출력 예시:

plaintext

## Path

C:\workspace\ssok\fastapi-server

---

🐍 Step 3: 가상환경 활성화

3-1. 가상환경 활성화

powershell

venv\Scripts\activate

3-2. 활성화 확인

프롬프트가 다음처럼 바뀌어야 합니다:

powershell

(venv) PS C:\workspace\ssok\fastapi-server>

⚠️ 주의:

(venv) 표시가 반드시 있어야 함!
없으면 가상환경이 활성화 안 된 것

---

🤖 Step 4: HorizonNet 폴더로 이동

powershell

cd horizonnet

현재 위치 확인:

powershell

pwd

출력:

plaintext

C:\workspace\ssok\fastapi-server\horizonnet

---

🖼️ Step 5: 테스트 이미지 확인

5-1. 테스트 이미지 목록 보기

powershell

ls test_imgs

출력:

plaintext

Mode LastWriteTime Length Name

---

-a---- 12/3/2024 9:23 AM 126976 test_1.raw.png
-a---- 12/3/2024 9:23 AM 128000 test_2.raw.png
-a---- 12/3/2024 9:23 AM 110592 test_3.raw.png
-a---- 12/3/2024 9:23 AM 130048 test_4.raw.png
-a---- 12/3/2024 9:23 AM 144384 test_5.raw.png
-a---- 12/3/2024 9:23 AM 110592 test_6.raw.png

✅ 6개의 파노라마 이미지가 있습니다!

---

🧪 Step 6: AI 추론 실행

6-1. 한 장 테스트 (빠름 - 약 2초)

powershell

python inference.py --pth pretrained/resnet50_rnn\_\_st3d.pth --img_glob "test_imgs/test_1.raw.png" --output_dir output/my_test --visualize --no_cuda

6-2. 실행되면 이런 메시지가 나옵니다:

plaintext

Output directory output/my_test not existed. Create one.
Inferencing: 100%|██████████| 1/1 [00:02<00:00, 2.14s/it]

✅ 성공! 약 2초 후 완료됩니다.

---

📊 Step 7: 결과 확인

7-1. 생성된 파일 목록 보기

powershell

ls output/my_test

출력:

plaintext

Mode LastWriteTime Length Name

---

-a---- 12/4/2024 5:11 PM 670 test_1.raw.json
-a---- 12/4/2024 5:11 PM 97280 test_1.raw.raw.png

2개 파일 생성:

✅ test_1.raw.json - 방 레이아웃 좌표 (텍스트)
✅ test_1.raw.raw.png - 시각화 이미지 (벽 경계선)

7-2. JSON 내용 보기

powershell

cat output/my_test/test_1.raw.json

출력:

json

{
"z0": 50.0,
"z1": -52.058,
"uv": [[0.377, 0.334], [0.377, 0.669], ...]
}

의미:

z0: 천장 높이
z1: 바닥 높이
uv: 벽 모서리 좌표 (16개)

---

🎨 Step 8: 시각화 이미지 보기

8-1. VS Code에서 이미지 열기

powershell

code output/my_test/test_1.raw.raw.png

또는

plaintext

VS Code 왼쪽 탐색기 →
fastapi-server → horizonnet → output → my_test →
test_1.raw.raw.png 클릭

보이는 것:

파노라마 이미지 위에 빨간색 선으로 벽 경계가 표시됨
방의 구조를 AI가 자동으로 인식한 결과

---

🔥 Step 9: 여러 이미지 한 번에 테스트 (선택)

9-1. 6개 이미지 모두 처리

powershell

python inference.py --pth pretrained/resnet50_rnn\_\_st3d.pth --img_glob "test_imgs/\*.png" --output_dir output/batch_test --visualize --no_cuda

9-2. 진행 상황 확인

plaintext

Inferencing: 0%| | 0/6 [00:00<?, ?it/s]
Inferencing: 17%|█▋ | 1/6 [00:02<00:10, 2.14s/it]
Inferencing: 33%|███▎ | 2/6 [00:04<00:08, 2.12s/it]
...
Inferencing: 100%|██████████| 6/6 [00:12<00:00, 2.13s/it]

⏱️ 소요 시간: 약 12~15초 (6장)

9-3. 결과 확인

powershell

ls output/batch_test

12개 파일 생성:

6개 JSON 파일 (좌표 데이터)
6개 PNG 파일 (시각화 이미지)

---

🖼️ Step 10: 자신의 파노라마 이미지로 테스트 (선택)

10-1. 이미지 준비

360도 파노라마 사진 필요
스마트폰 360 카메라 앱 사용
또는 구글에서 "360 panorama image sample" 검색

이미지를 test_imgs/ 폴더에 복사
파일명: my_room.png

10-2. 실행

powershell

python inference.py --pth pretrained/resnet50_rnn\_\_st3d.pth --img_glob "test_imgs/my_room.png" --output_dir output/my_room --visualize --no_cuda

10-3. 결과 확인

powershell

code output/my_room/my_room.raw.png

---

📝 명령어 옵션 설명

| 옵션 | 의미 | 예시 |

|------|------|------|

| --pth | 학습된 모델 파일 경로 | pretrained/resnet50_rnn\_\_st3d.pth |

| --img_glob | 입력 이미지 경로 (와일드카드 가능) | "test_imgs/\*.png" |

| --output_dir | 결과 저장 폴더 | output/my_test |

| --visualize | 시각화 이미지 생성 | (옵션) |

| --no_cuda | CPU 모드 사용 (GPU 없을 때) | (필수) |

---

❌ 문제 해결

1. "가상환경이 활성화되지 않았습니다"
   powershell

venv\Scripts\activate

2. "python 명령을 찾을 수 없습니다"
   powershell

# Python 3.11 경로 확인

C:\Users\<사용자명>\AppData\Local\Programs\Python\Python311\python.exe --version

3. "output 폴더를 만들 수 없습니다"
   powershell

# 수동으로 폴더 생성

mkdir output/my_test

4. "이미지를 찾을 수 없습니다"
   powershell

# 경로 확인

ls test_imgs/

---

🎉 성공 체크리스트

완료했으면 체크! ✅

[ ] PowerShell 열기
[ ] fastapi-server 폴더 이동
[ ] 가상환경 활성화 (venv) 표시 확인
[ ] horizonnet 폴더 이동
[ ] 테스트 이미지 확인 (6개)
[ ] AI 추론 실행 (2초)
[ ] JSON 결과 확인
[ ] 시각화 이미지 열기
[ ] 벽 경계선 확인

---

💡 다음 단계

테스트가 성공했다면:

여러 이미지 동시 처리 (Step 9)
자신의 파노라마 이미지 테스트 (Step 10)
FastAPI에 통합 (프론트엔드에서 호출 가능)
