# 레이아웃 이미지 문제 해결 결과

파트너 마이페이지의 견적 요청 목록에서 도면 이미지가 보이지 않던 문제를 해결했습니다.

## 변경된 내용

### 백엔드 (`ssok_back`)

1.  **[Layout.java](file:///c:/workspace/ssok/ssok_back/src/main/java/com/ssok/movequote/ssok/domain/Layout.java)**
    *   MongoDB 엔티티에 `imageUrl`과 `pdfUrl` 필드를 추가했습니다.

2.  **DTO (데이터 전송 객체)**
    *   **[LayoutResponse.java](file:///c:/workspace/ssok/ssok_back/src/main/java/com/ssok/movequote/ssok/dto/LayoutResponse.java)**: `imageUrl`, `pdfUrl` 추가.
    *   **[VendorEstimateListResponse.java](file:///c:/workspace/ssok/ssok_back/src/main/java/com/ssok/movequote/ssok/dto/VendorEstimateListResponse.java)**: `imageUrl` 추가.
    *   **[SentQuoteResponse.java](file:///c:/workspace/ssok/ssok_back/src/main/java/com/ssok/movequote/ssok/dto/SentQuoteResponse.java)**: `imageUrl` 추가.

3.  **서비스 로직**
    *   **[LayoutService.java](file:///c:/workspace/ssok/ssok_back/src/main/java/com/ssok/movequote/ssok/service/LayoutService.java)**
        *   도면 저장(`saveLayout`), 업로드(`uploadLayout`), 수정(`updateLayout`) 시 `thumbnailImage`(썸네일) 데이터를 `imageUrl` 필드에도 자동으로 복사하여 저장하도록 수정했습니다.
    *   **[VendorService.java](file:///c:/workspace/ssok/ssok_back/src/main/java/com/ssok/movequote/ssok/service/VendorService.java)**
        *   견적 요청 목록 조회(`getOpenEstimates`) 시 `imageUrl` 정보를 포함해서 프론트엔드로 보내주도록 수정했습니다.

### 프론트엔드 (`ssok`)

1.  **[src/types/index.ts](file:///c:/workspace/ssok/src/types/index.ts)**
    *   `VendorEstimateListResponse` 인터페이스에 `imageUrl` 필드를 추가하여 백엔드에서 오는 이미지 데이터를 받을 수 있게 했습니다.

2.  **[src/app/partnerMyPage/components/PartnerRequests.tsx](file:///c:/workspace/ssok/src/app/partnerMyPage/components/PartnerRequests.tsx)**
    *   `RequestData` 인터페이스에 `imageUrl`을 추가했습니다.
    *   견적 요청 카드 UI에 이미지가 있을 경우 이를 표시하는 영역(`img` 태그)을 추가했습니다.

3.  **[src/app/partnerMyPage/page.tsx](file:///c:/workspace/ssok/src/app/partnerMyPage/page.tsx)**
    *   백엔드 API 응답에서 받은 `imageUrl` 데이터를 `PartnerRequests` 컴포넌트로 올바르게 전달하도록 매핑 로직을 수정했습니다.

## 확인 방법 (테스트)

1.  **백엔드 서버 재시작**: 코드가 수정되었으므로 서버를 재시작해야 적용됩니다. (이미 재시작 명령을 실행했습니다.)
2.  **새 도면 저장**:
    *   3D 에디터로 가서 **새로운 도면을 저장**해주세요.
    *   (주의: 이전에 저장했던 옛날 도면들은 `imageUrl` 값이 없어서 여전히 이미지가 안 나올 수 있습니다. 새로 저장하는 도면부터 이미지가 생깁니다.)
3.  **견적 요청 생성**:
    *   방금 저장한 새 도면으로 견적 요청을 보냅니다.
4.  **파트너 마이페이지 확인**:
    *   파트너 아이디로 로그인해서 "견적 요청" 탭을 확인해보세요.
    *   이제 도면 이미지가 보일 것입니다!

> [!NOTE]
> 참고: 기존에 저장된 도면들은 이미지가 계속 안 보일 수 있습니다. 수정된 코드는 **새로 저장하거나 수정하는 도면**부터 적용됩니다.

---

## 2025-11-27 16:00 - 견적 제출 오류 및 보낸 견적 목록 수정

### 작업 내용
- **백엔드 (VendorController.java)**: 견적 제출 시 400 에러 디버깅을 위해 로그를 추가하고, 실수로 발생한 문법 오류를 수정하여 정상 복구했습니다.
- **백엔드 (SentQuoteResponse.java)**: `estimatedDuration` 필드가 누락되어 추가했습니다.
- **프론트엔드 (PartnerSentQuotes.tsx)**:
  - `TypeError: Cannot read properties of undefined` 에러 해결 (날짜 필드 안전하게 처리).
  - 백엔드 DTO와 필드명이 일치하도록 수정 (`amount` -> `quotePrice`, `design` -> `layoutName` 등).
- **프론트엔드 (types/index.ts)**: `SentQuoteResponse` 인터페이스에 `estimatedDuration` 필드 추가.

### 결과
- 견적 제출 기능이 정상 작동하며, 제출 후 "보낸 견적" 탭에서 에러 없이 목록을 확인할 수 있습니다.

---

## 2025-11-27 18:20 - 파트너 마이페이지 기능 복구 및 VendorService 리팩토링

### 🚨 문제 상황
- `VendorService.java` 파일 내에 중복된 메서드(`getOpenEstimates`, `submitQuote` 등)와 중첩된 클래스 구조로 인해 컴파일 오류가 다수 발생.
- 이로 인해 백엔드 서버 실행이 불가능하여 파트너 마이페이지 접속 불가.

### 🛠️ 해결 방법 (VendorService.java 전체 리팩토링)
1. **중복 코드 제거**: 파일 내에 두 번씩 정의되어 있던 모든 메서드를 하나로 통합하고 정리했습니다.
2. **메서드 분리**: `getAllPartners` 메서드 내부에 잘못 포함되어 있던 `getMySentQuotes` 메서드를 밖으로 꺼내어 올바르게 분리했습니다.
3. **누락 기능 복구**: `getDashboardSummary`(대시보드 통계), `getFilteredAndSortedPartners`(파트너 목록 필터링) 등 컴파일 오류를 유발하던 메서드들을 모두 정상적으로 복구했습니다.

### 📊 DB 연동 구조 설명 (파트너 마이페이지)
- **업체 정보**: `users` (기본 정보) + `partners` (상세 정보) 테이블 연동
- **대시보드 통계**: `estimate_requests` (요청 수) + `quotes` (견적 및 성사 건수) 테이블 연동
- **견적 요청 목록**: `estimate_requests` + `layouts` (도면 이미지) 테이블 연동
- **보낸 견적 목록**: `quotes` 테이블 연동

### ✅ 결과
- 백엔드 서버(`bootRun`)가 정상적으로 컴파일 및 실행됨.
- 파트너 마이페이지의 대시보드, 견적 요청, 보낸 견적 탭이 모두 정상적으로 데이터를 불러옴.

---

## 3D 에디터 MVP 기능 구현 (2025-12-01)

### 1. 가구 배치 (2D)
- **기능**: 좌측 라이브러리에서 가구를 드래그하여 캔버스에 배치.
- **조작**: 선택(클릭), 이동(드래그), 회전(R키).
- **구현**: `Canvas2D.tsx`에 드롭 이벤트 및 렌더링 로직 추가.

### 2. 3D 렌더링
- **기능**: 2D에 배치된 가구가 3D 뷰어에서 자동으로 렌더링됨.
- **구현**: `Canvas3D.tsx`에 `Furniture3D` 컴포넌트 추가 (Box Geometry 활용).

### 3. 저장 기능
- **기능**: '저장하기' 버튼 클릭 시 도면 데이터(벽, 방, 가구)를 백엔드로 전송.
- **API**: `POST /api/v1/layouts` 연동.
- **자동 저장**: 30초마다 자동 저장 시뮬레이션 (콘솔 로그).
