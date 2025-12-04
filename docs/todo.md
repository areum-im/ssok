현재 상황 분석

✅ 이미 완료된 것들
필터링 로직 - PartnerRequests.tsx:104-115에 이미 구현됨
지역 필터 (서울/경기 등)
이사 유형 필터 (원룸/아파트 등)

견적 제출 폼 - PartnerRequests.tsx:131-184에 이미 구현됨
금액 입력 (숫자만)
코멘트 입력
API 전송 (submitQuote from vendorService.ts)

⚠️ 아직 안 된 것들
3D 뷰어 통합 - LayoutViewer.tsx는 있지만 실제 Canvas3D와 연동 필요
ReadOnly 모드 - Canvas3D에 props가 없음
메모 표시 - 레이아웃 데이터에서 메모를 파싱해서 보여주는 로직 필요
계약 상태 변경 - API와 UI 연동 필요

---


🎯 작업 계획 (우선순위별)

Phase 1: 3D 뷰어 ReadOnly 통합 (최우선)

목표: 파트너가 사용자의 3D 레이아웃을 볼 수만 있고 수정은 못하게


작업 내역:

Canvas3D에 isReadOnly prop 추가
TransformControls 비활성화
가구 클릭/드래그 막기
저장 버튼 숨기기

LayoutViewer에서 Canvas3D 임포트
현재 Layout3DViewer.tsx는 임시 컴포넌트
실제 /editor/components/Canvas3D.tsx 사용하도록 변경
isReadOnly={true} prop 전달

레이아웃 데이터 파싱
VendorEstimateListResponse의 layoutId로 실제 3D 데이터 조회
layoutData JSON을 Canvas3D에 전달

예상 코드 위치:

src/app/editor/components/Canvas3D.tsx (ReadOnly 모드 추가)
src/app/partnerMyPage/components/Layout3DViewer.tsx (Canvas3D 임포트)
src/app/partnerMyPage/components/PartnerRequests.tsx (레이아웃 데이터 연동)

---


Phase 2: 메모 표시 기능 (완료 ✅)

목표: 사용자가 남긴 가구별 메모를 파트너가 볼 수 있게


작업 내역:

레이아웃 데이터에서 메모 추출
layoutData JSON에서 furniture[] 객체의 memo 필드 파싱

ItemsList 컴포넌트에 메모 표시
현재 ItemsList.tsx에 메모 UI 추가
메모가 있는 아이템에 📝 아이콘 표시

3D 뷰에서 메모 표시
Canvas3D에서 메모가 있는 가구에 말풍선 표시
호버 시 메모 내용 팝업

예상 코드 위치:

src/app/partnerMyPage/components/ItemsList.tsx (메모 UI)
src/app/editor/components/Canvas3D.tsx (3D 메모 표시)

---


Phase 3: 계약 상태 변경 로직 (완료 ✅)

목표: 견적 중 → 계약 성사 → 완료 단계별 상태 관리


작업 내역:

상태 변경 API 확인
백엔드에 견적 상태 변경 API 있는지 확인 필요
없으면 PUT /api/v1/vendors/quotes/{quoteId}/status 같은 엔드포인트 필요

UI에 상태 변경 버튼 추가
PartnerRequests.tsx 또는 PartnerSentQuotes.tsx에
"계약 성사" 버튼 (PENDING → ACCEPTED)
"완료 처리" 버튼 (ACCEPTED → COMPLETED)

상태 변경 플로우 구현
typescript

   // vendorService.ts에 추가
   export async function updateQuoteStatus(
     quoteId: string, 
     status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED'
   ): Promise<void> {
     await api.put(`/vendors/quotes/${quoteId}/status`, { status });
   }
   

예상 코드 위치:

src/app/api/vendorService.ts (API 함수 추가)
src/app/partnerMyPage/components/PartnerSentQuotes.tsx (상태 변경 UI)

---


📝 구체적인 작업 순서 (Step by Step)

plaintext

1. Canvas3D에 isReadOnly prop 추가
   └─ TransformControls 조건부 렌더링
   └─ 가구 선택 이벤트 막기
2. Layout3DViewer를 Canvas3D로 교체
   └─ layoutData JSON 파싱
   └─ isReadOnly={true} 전달
3. PartnerRequests에서 레이아웃 조회 API 호출
   └─ getLayoutById(layoutId) 추가
   └─ 3D 데이터를 LayoutViewer에 전달
4. 메모 표시 기능 추가
   └─ ItemsList에 memo 필드 표시
   └─ Canvas3D에 메모 툴팁 추가
5. 계약 상태 변경 API 구현
   └─ vendorService.ts에 updateQuoteStatus 추가
   └─ PartnerSentQuotes에 상태 변경 버튼 추가

---


🚀 바로 시작할 것 추천

1번 우선순위: Canvas3D ReadOnly 모드 추가

가장 핵심 기능
다른 기능들의 기반이 됨
코드 양: 약 50-80줄

Todo List Update:
✅ Canvas3D에 isReadOnly prop 추가 및 TransformControls 비활성화
✅ Furniture3D 컴포넌트에 드래그 비활성화 로직 추가
✅ Canvas3D에 initialData prop 추가 (외부 데이터 지원)
✅ 파트너 페이지에 Layout3D 뷰어 컴포넌트 생성 및 통합
📊 Tokens: 1,711 • 695 cache created • 103,047 cache read
🤖
Claude

완벽합니다! 이제 작업한 내용을 정리해서 설명드리겠습니다:


✅ 1번 작업 완료: Canvas3D ReadOnly 모드 + 파트너 페이지 통합

📝 완료된 작업 내용

1. Canvas3D에 ReadOnly 기능 추가

수정된 파일: src/app/editor/components/Canvas3D.tsx


주요 변경사항:

✅ isReadOnly prop 추가 - 읽기 전용 모드 지원
✅ initialData prop 추가 - 외부 데이터 주입 가능
✅ Furniture3D 컴포넌트에서 ReadOnly 모드 시:
드래그 이벤트 비활성화 (handlePointerDown, handlePointerMove, handlePointerUp)
TransformControls 렌더링 안 함 (가구 이동/회전 불가)
✅ UI에 "보기 전용" 표시 추가

typescript

// 사용 예시
<Canvas3D 
  isReadOnly={true}              // 편집 불가
  initialData={{                 // 외부 데이터 사용
    walls: [...],
    rooms: [...],
    furniture: [...]
  }}
/>

2. 파트너 전용 3D 뷰어 컴포넌트 생성

새 파일: src/app/partnerMyPage/components/PartnerLayout3DViewer.tsx


기능:

✅ layoutId를 받아서 자동으로 레이아웃 데이터 로딩
✅ getLayoutById API 호출로 서버에서 데이터 가져오기
✅ 로딩 상태 표시 (스피너)
✅ 에러 상태 처리
✅ Canvas3D에 isReadOnly={true} 전달

코드 흐름:

plaintext

layoutId 입력
    ↓
getLayoutById(layoutId) API 호출
    ↓
JSON.parse(layout.layoutData)
    ↓
Canvas3D에 데이터 전달 (ReadOnly 모드)
    ↓
파트너는 보기만 가능 (편집 불가)

3. 파트너 요청 페이지에 3D 뷰어 통합

수정된 파일: src/app/partnerMyPage/components/PartnerRequests.tsx


변경사항:

✅ PartnerLayout3DViewer 컴포넌트 import
✅ 견적 요청 상세 화면에 "3D 레이아웃" 섹션 추가
✅ selectedRequest.layoutId가 있을 때만 3D 뷰어 표시
✅ 도면 이미지/PDF 섹션 위에 배치

UI 구조:

plaintext

[견적 요청 상세]
├─ 고객 정보
├─ 이사 정보
├─ 상세 정보
├─ 3D 레이아웃 (NEW! 🎉)  ← 여기에 ReadOnly 3D 뷰어
├─ 도면 (PDF/이미지)
└─ 견적 제출 폼

---


🎯 작동 방식

파트너가 견적 요청을 선택
plaintext

   파트너 → 견적 요청 클릭
   

layoutId가 있으면 3D 뷰어 표시
plaintext

   PartnerRequests
   └─ selectedRequest.layoutId가 있음?
       ├─ Yes → PartnerLayout3DViewer 렌더링
       └─ No → 3D 레이아웃 섹션 숨김
   

PartnerLayout3DViewer가 데이터 로딩
plaintext

   useEffect → getLayoutById(layoutId)
            → JSON.parse(layoutData)
            → Canvas3D에 전달
   

Canvas3D가 ReadOnly 모드로 렌더링
plaintext

   Canvas3D (isReadOnly=true, initialData={...})
   └─ 가구 클릭/드래그 불가
   └─ TransformControls 비활성화
   └─ 카메라 회전/줌만 가능
   

---


✨ 결과

파트너가 할 수 있는 것:

✅ 3D 레이아웃 보기 (회전, 줌)
✅ 벽, 방, 가구 배치 확인
✅ 실제 공간 파악

파트너가 할 수 없는 것:

❌ 가구 이동/회전
❌ 가구 추가/삭제
❌ 벽/방 수정
❌ 레이아웃 저장

---


📦 생성/수정된 파일 목록

plaintext

✏️ 수정:
  - src/app/editor/components/Canvas3D.tsx
✨ 생성:
  - src/app/partnerMyPage/components/PartnerLayout3DViewer.tsx
✏️ 수정:
  - src/app/partnerMyPage/components/PartnerRequests.tsx

---


1번 작업 완료! 🎉


파트너는 이제 견적 요청을 볼 때 사용자가 만든 3D 레이아웃을 ReadOnly 모드로 확인할 수 있습니다. 가구 배치, 방 구조, 이사할 물품들을 정확히 파악해서 더 정확한 견적을 제출할 수 있게 되었습니다!