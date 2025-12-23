import google.generativeai as genai
from config import settings

# API 키 설정
genai.configure(api_key=settings.GEMINI_API_KEY)

print("Available Gemini Models:\n")

# 모든 모델 나열
for model in genai.list_models():
    if 'generateContent' in model.supported_generation_methods:
        print(f"OK {model.name}")
        print(f"   - Display Name: {model.display_name}")
        print(f"   - Description: {model.description}")
        print()
