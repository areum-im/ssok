# modules/__init__.py

# 이 파일은 해당 디렉토리가 Python 패키지임을 알려줍니다.
# 현재 구조에서는 파일 내부에 별도의 코드가 필요하지 않으며,
# 비워두는 것이 일반적입니다.

# 하지만 다른 모듈에서 'from modules import router'처럼 사용하기 위해
# 필요한 서브모듈을 명시적으로 임포트할 수도 있습니다 (선택 사항).
# 예:
# from . import layout_service
# from . import ai_service
# from .router import router