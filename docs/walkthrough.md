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
