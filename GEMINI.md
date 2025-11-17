# 쏙 프로젝트 작업 히스토리

---

## 2025년 11월 17일 - React Key Prop 에러 수정

### 문제 상황
리뷰 작성 후 콘솔에 다음 에러 발생:
```
Warning: Each child in a list should have a unique "key" prop.
Check the render method of `ReviewPage`.
```

### 원인 분석
1. **백엔드 응답 불일치**:
   - POST /api/v1/reviews 엔드포인트가 Review 엔티티를 직접 반환
   - Review 엔티티는 id 필드 사용
   - 프론트엔드는 ReviewResponse 타입의 reviewId 필드 기대

2. **결과**:
   - 새로 작성된 리뷰의 review.reviewId가 undefined
   - ReviewCardNew 컴포넌트의 key={review.reviewId}가 제대로 작동하지 않음
   - React가 key prop 경고 발생

### 해결 방법

#### 1. ReviewResponse DTO 필드 추가
파일: ssok_back/src/main/java/com/ssok/movequote/ssok/dto/ReviewResponse.java

기존에 누락되었던 UI 필수 필드들을 추가:
- private String partnerName;           // 파트너(업체) 이름
- private String vendorId;              // 업체 ID
- private String region;                // 지역
- private String serviceType;           // 서비스 타입
- private List<String> keywords;        // 키워드
- private Integer helpfulCount;         // 도움돼요 카운트

#### 2. ReviewController 엔드포인트 수정
파일: ssok_back/src/main/java/com/ssok/movequote/ssok/controller/ReviewController.java

모든 리뷰 반환 엔드포인트를 Review → ReviewResponse 변환하도록 수정:

##### POST /api/v1/reviews (리뷰 생성)
- Review 엔티티를 ReviewResponse DTO로 변환
- id 필드를 reviewId로 매핑
- 모든 추가 필드 포함 (partnerName, vendorId, region, serviceType, keywords, helpfulCount)

##### GET /api/v1/reviews/vendor/{vendorId} (특정 업체 리뷰 조회)
- userId를 reviewerName으로 변경
- 모든 필드 올바르게 매핑

##### GET /api/v1/reviews/all (전체 리뷰 조회)
- userId를 reviewerName으로 변경
- 모든 필드 올바르게 매핑

##### PUT /api/v1/reviews/{reviewId} (리뷰 수정)
- Review 엔티티를 ReviewResponse DTO로 변환
- 모든 필드 올바르게 매핑

### 수정된 파일 목록
1. ReviewResponse.java
   - partnerName, vendorId, region, serviceType, keywords, helpfulCount 필드 추가

2. ReviewController.java
   - createReview(): Review → ReviewResponse 변환 로직 추가
   - getVendorReviews(): 모든 필드 올바르게 매핑
   - getAllReviews(): 모든 필드 올바르게 매핑
   - updateReview(): Review → ReviewResponse 변환 로직 추가

### 결과
- 리뷰 작성 시 reviewId 필드가 올바르게 반환됨
- React key prop 경고 해결
- 프론트엔드-백엔드 데이터 타입 일치
- 빌드 성공: BUILD SUCCESSFUL in 21s

### 교훈
- DTO와 Entity 구분의 중요성: 내부 Entity를 그대로 노출하지 말고, 항상 DTO로 변환하여 반환
- 필드 이름 일관성: 프론트엔드와 백엔드의 필드명을 일치시켜야 함 (id vs reviewId)
- 완전한 데이터 매핑: 새로 추가된 필드들을 모든 엔드포인트에서 일관되게 매핑해야 함

---
### 2025년 11월 17일 작업 요약 (리뷰 페이지 기능 개선)

**목표:** 리뷰 페이지의 사용자 경험 향상을 위해 '키워드 클릭 필터링' 및 '리뷰 작성 즉시 업데이트' 기능 구현

**1. 키워드 클릭 필터링 기능 구현**
*   **문제점:** 리뷰 카드에 표시된 키워드는 단순 텍스트로, 클릭해도 아무런 동작을 하지 않았습니다.
*   **해결:**
    *   `src/app/review/components/ReviewCardNew.tsx`:
        *   키워드 표시 부분을 `div`에서 `button`으로 변경하고, 클릭 시 부모 컴포넌트의 함수를 호출하도록 `onKeywordClick` prop을 추가했습니다.
        *   클릭 이벤트가 카드 전체로 전파되지 않도록 `e.stopPropagation()`을 추가했습니다.
    *   `src/app/review/page.tsx`:
        *   `ReviewCardNew` 컴포넌트에 `onKeywordClick` 핸들러를 전달했습니다.
        *   이 핸들러는 클릭된 키워드를 `selectedKeyword` 상태에 저장하여, 기존 필터링 로직이 즉시 재실행되도록 합니다.
*   **기대 효과:** 사용자는 이제 리뷰 카드에서 특정 키워드를 클릭하여 해당 키워드가 포함된 리뷰만 빠르고 직관적으로 모아볼 수 있습니다.

**2. 리뷰 작성 즉시 업데이트 기능 구현**
*   **문제점:** 새 리뷰를 작성하면, 전체 리뷰 목록을 서버에서 다시 불러와(re-fetching) UI에 반영했기 때문에 비효율적이고 사용자에게 지연 시간으로 느껴질 수 있었습니다.
*   **해결:**
    *   `src/app/review/page.tsx`:
        *   `handleReviewSubmit` 함수를 리팩토링했습니다.
        *   `createReview` API가 반환하는 새로 생성된 리뷰 객체(`newReview`)를 받아, 기존 `reviews` 상태 배열의 맨 앞에 추가(`setReviews([newReview, ...prevReviews])`)하는 방식으로 변경했습니다.
*   **기대 효과:** 이제 새 리뷰를 작성하면 네트워크 요청 없이 즉시 리뷰 목록 최상단에 나타나므로, 사용자는 자신의 행동에 대한 즉각적인 피드백을 받을 수 있어 사용자 경험이 크게 향상됩니다.

**3. 영향 받은 파일 목록**
*   **수정:**
    *   `src/app/review/components/ReviewCardNew.tsx`
    *   `src/app/review/page.tsx`
---
### 2025년 11월 17일 작업 요약 (리뷰 작성 이미지 업로드 및 미리보기)

**목표:** 리뷰 작성 모달에 이미지 업로드 및 미리보기 기능 구현

**1. 문제 진단**
*   리뷰 작성 모달(`ReviewFormModal.tsx`)에 이미지 첨부 기능이 없었으며, `review_test` 폴더에도 해당 기능에 대한 참고 구현이 없었습니다.

**2. 해결**
*   `src/app/review/components/ReviewFormModal.tsx` 컴포넌트에 이미지 업로드 및 미리보기 기능을 새로 구현했습니다.
    *   **상태 관리:** 선택된 이미지 파일(`imageFiles`), 미리보기 URL(`imagePreviews`), 업로드 중 상태(`isUploading`)를 위한 `useState`를 추가했습니다.
    *   **파일 입력:** 숨겨진 `<input type="file" multiple accept="image/*" />` 요소를 추가하고, `useRef`를 사용하여 버튼 클릭 시 파일 선택 대화상자를 열도록 했습니다.
    *   **미리보기 UI:** 선택된 이미지들을 썸네일 형태로 표시하고, 각 썸네일에는 이미지를 제거할 수 있는 'X' 버튼을 추가했습니다. 이미지 개수는 최대 5개로 제한했습니다.
    *   **핸들러 함수:**
        *   `handleImageSelect`: 파일 선택 시 호출되며, `URL.createObjectURL`을 사용하여 미리보기 URL을 생성하고 상태를 업데이트합니다.
        *   `handleRemoveImage`: 이미지 제거 시 호출되며, 해당 이미지의 미리보기 URL을 `URL.revokeObjectURL`로 해지하여 메모리 누수를 방지합니다.
    *   **제출 로직 통합:** `handleSubmit` 함수를 수정하여, 리뷰 데이터를 제출하기 전에 `imageFiles`에 있는 각 이미지를 `uploadReviewImage` API를 통해 서버에 업로드하도록 했습니다. 업로드된 이미지 URL들은 `ReviewSaveRequest`에 포함되어 최종 제출됩니다. `isUploading` 상태를 통해 사용자에게 업로드 진행 상황을 알립니다.
    *   **메모리 관리:** 컴포넌트 언마운트 시 또는 `imagePreviews` 변경 시 `URL.revokeObjectURL`을 호출하는 `useEffect`를 추가하여 메모리 누수를 방지했습니다.

**3. 기대 효과**
*   사용자는 이제 리뷰 작성 시 사진을 첨부하고 미리보기를 통해 확인하며, 불필요한 사진은 쉽게 제거할 수 있습니다.
*   사진 첨부 기능은 리뷰의 신뢰도와 정보성을 높여 사용자 경험을 향상시킵니다.

**4. 영향 받은 파일 목록**
*   **수정:**
    *   `src/app/review/components/ReviewFormModal.tsx`
---
### 2025년 11월 17일 작업 요약 (리뷰 페이지 필터링 기능 확장)

**목표:** 리뷰 카드 내 '업체명', '지역', '이사종류'를 클릭하여 해당 기준으로 리뷰를 필터링하는 기능 추가

**1. 문제점:**
*   기존에는 키워드만 클릭하여 필터링할 수 있었습니다. 업체명, 지역, 이사종류는 단순 텍스트로 표시되어 사용자 편의성이 떨어졌습니다.

**2. 해결:**
*   **`src/app/review/components/ReviewCardNew.tsx` 수정:**
    *   업체명, 지역, 이사종류를 표시하던 `<span>` 태그를 `<button>` 태그로 변경했습니다.
    *   각 버튼에 `onClick` 이벤트를 추가하고, 상위 컴포넌트로부터 `onPartnerNameClick`, `onRegionClick`, `onServiceTypeClick` 함수를 props로 받아 호출하도록 구현했습니다.
    *   이벤트 버블링을 막기 위해 `e.stopPropagation()`을 추가했습니다.
    *   일관된 UI를 위해 키워드와 유사한 스타일을 적용했습니다.

*   **`src/app/review/page.tsx` 수정:**
    *   **상태 추가:** `selectedPartnerName` 상태를 추가하여 선택된 업체명을 관리합니다.
    *   **핸들러 추가:** `handlePartnerNameClick`, `handleRegionClick`, `handleServiceTypeClick` 함수를 구현하여, 각 버튼 클릭 시 해당 필터 상태를 업데이트하도록 했습니다.
    *   **필터 로직 확장:** `filteredReviews`를 계산하는 `useMemo` 훅에 `selectedPartnerName`에 대한 필터링 조건을 추가했습니다.
    *   **UI 개선:**
        *   현재 활성화된 모든 필터(키워드, 지역, 이사종류, 업체명)를 화면 상단에 표시하고, 개별적으로 제거할 수 있는 'X' 버튼을 추가했습니다.
        *   필터 초기화 함수의 이름을 `handleFilterChange`에서 `handleClearFilters`로 명확하게 변경하고, 모든 필터 상태를 초기화하도록 수정했습니다.
    *   **Props 전달:** 수정한 핸들러 함수들을 `ReviewCardNew` 컴포넌트에 props로 전달했습니다.

*   **`src/app/review/components/ReviewFilterBar.tsx` 수정:**
    *   `review/page.tsx`에서 변경된 함수 이름에 맞춰 `handleFilterChange` prop을 `handleClearFilters`로 수정했습니다.

**3. 기대 효과:**
*   사용자는 이제 리뷰 카드에서 업체명, 지역, 이사종류 등 다양한 정보를 직접 클릭하여 원하는 리뷰를 빠르고 직관적으로 필터링할 수 있게 되어 사용자 경험이 크게 향상됩니다.
*   현재 적용된 필터 조건을 명확하게 인지하고 쉽게 제어할 수 있습니다.

**4. 영향 받은 파일 목록:**
*   **수정:**
    *   `src/app/review/components/ReviewCardNew.tsx`
    *   `src/app/review/page.tsx`
    *   `src/app/review/components/ReviewFilterBar.tsx`
---
### 2025년 11월 17일 작업 요약 (리뷰 작성 폼 유효성 검사 개선)

**목표:** 리뷰 작성 폼의 유효성 검사를 강화하고 사용자 경험을 개선

**1. 문제점:**
*   기존 유효성 검사는 `alert()` 창을 사용하여 사용자 경험을 저해했습니다.
*   리뷰 내용의 최소 길이 제한이 없었고, 키워드 선택이 필수가 아니어서 리뷰의 질이 낮아질 수 있었습니다.
*   폼 제출 버튼이 유효성 검사 상태와 관계없이 항상 활성화되어 있어, 사용자가 불필요하게 제출을 시도할 수 있었습니다.

**2. 해결:**
*   **인라인 에러 메시지 도입:**
    *   `ReviewFormModal.tsx`에 `errors` 상태를 추가하여 각 필드별 에러 메시지를 관리하도록 했습니다.
    *   `handleSubmit` 함수 내에서 `validate` 함수를 호출하여 유효성 검사를 수행하고, 에러 발생 시 `errors` 상태를 업데이트하도록 변경했습니다.
    *   각 입력 필드 아래에 에러 메시지를 표시하는 `<p>` 태그를 추가하여 사용자에게 즉각적인 피드백을 제공합니다.
    *   사용자가 필드 값을 변경할 때 해당 필드의 에러 메시지를 초기화하는 핸들러(`handlePartnerChange`, `handleRatingChange`, `handleCommentChange`, `handleKeywordToggle`)를 추가했습니다.

*   **새로운 유효성 검사 규칙 추가:**
    *   **리뷰 내용 최소 길이:** `comment` 필드에 최소 10자 이상을 입력해야 한다는 규칙을 추가했습니다.
    *   **키워드 필수 선택:** `selectedKeywords` 배열에 최소 1개 이상의 키워드가 선택되어야 한다는 규칙을 추가했습니다.

*   **폼 제출 버튼 조건부 비활성화:**
    *   '리뷰 등록' 버튼의 `disabled` 속성을 `!partnerId || rating === 0 || comment.trim().length < 10 || selectedKeywords.length === 0 || isUploading` 조건으로 설정했습니다.
    *   이를 통해 모든 필수 필드가 유효하게 채워지고 업로드 중이 아닐 때만 버튼이 활성화되도록 하여, 사용자가 유효하지 않은 상태로 폼을 제출하는 것을 방지하고 명확한 시각적 피드백을 제공합니다.

**3. 기대 효과:**
*   `alert()` 창 대신 인라인 에러 메시지를 통해 사용자 경험이 크게 향상되었습니다.
*   리뷰 내용의 질이 향상되고, 더 유용한 키워드 데이터가 수집될 수 있습니다.
*   사용자가 폼을 더 쉽게 작성하고, 유효하지 않은 제출 시도를 줄일 수 있습니다.

**4. 영향 받은 파일 목록:**
*   **수정:**
    *   `src/app/review/components/ReviewFormModal.tsx`
---
### 2025년 11월 17일 작업 요약 (리뷰 페이지 구조 리팩토링)

**목표:** `review/page.tsx` 컴포넌트의 복잡도를 낮추고, 코드 가독성 및 유지보수성 향상

**1. 문제점:**
*   `review/page.tsx` 컴포넌트가 데이터 로딩, 필터링, 정렬, 페이지네이션, 모달 관리 등 너무 많은 책임을 가지고 있어 코드가 비대하고 파악하기 어려웠습니다.

**2. 해결:**
*   **관심사 분리 원칙**에 따라, `review/page.tsx`의 핵심 로직들을 역할별로 커스텀 훅(Custom Hook)으로 분리했습니다.
    *   **`useReviewData.ts`:** 서버로부터 리뷰 데이터를 가져오고, '도움돼요' 및 리뷰 제출과 같은 데이터 관련 상호작용을 처리합니다.
    *   **`useReviewFilters.ts`:** 원본 리뷰 데이터를 받아 필터링 및 정렬 로직을 전담합니다. 필터 상태와 핸들러를 관리합니다.
    *   **`usePagination.ts`:** 정렬된 리뷰 목록을 받아 페이지네이션 및 '더보기' 관련 로직을 처리합니다.
    *   **`useTopKeywords.ts`:** 인기 키워드 데이터를 가져오는 로직을 분리했습니다.

*   UI 로직 또한 역할에 따라 컴포넌트로 분리했습니다.
    *   **`TopKeywords.tsx`:** 인기 키워드를 표시하는 UI를 담당합니다.
    *   **`RegionFilterModal.tsx`:** 지역 필터 모달 UI 및 관련 상태를 관리합니다.
    *   **`ServiceTypeFilterModal.tsx`:** 이사 종류 필터 모달 UI 및 관련 상태를 관리합니다.

*   **`review/page.tsx` 리팩토링:**
    *   위에서 생성한 커스텀 훅들을 호출하여 필요한 데이터와 함수를 가져옵니다.
    *   컴포넌트 자체는 모달의 열림/닫힘 상태만 관리하고, 각 하위 컴포넌트에 필요한 데이터(props)를 전달하는 역할에 집중하도록 코드를 대폭 간소화했습니다.

**3. 기대 효과:**
*   **가독성 및 유지보수성 향상:** 각 파일이 하나의 책임만 갖게 되어 코드를 이해하고 수정하기가 훨씬 쉬워졌습니다.
*   **재사용성 증가:** 커스텀 훅은 다른 곳에서도 재사용될 수 있는 독립적인 로직 단위가 되었습니다.
*   **디버깅 용이:** 특정 기능에 문제가 발생했을 때, 해당 로직을 담고 있는 훅 파일만 집중적으로 살펴보면 되므로 디버깅이 간편해집니다.

**4. 영향 받은 파일 목록:**
*   **생성:**
    *   `src/app/review/hooks/useReviewData.ts`
    *   `src/app/review/hooks/useReviewFilters.ts`
    *   `src/app/review/hooks/usePagination.ts`
    *   `src/app/review/hooks/useTopKeywords.ts`
    *   `src/app/review/components/TopKeywords.tsx`
    *   `src/app/review/components/RegionFilterModal.tsx`
    *   `src/app/review/components/ServiceTypeFilterModal.tsx`
*   **수정:**
    *   `src/app/review/page.tsx`
---