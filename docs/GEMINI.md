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
## 2025년 11월 17일 - 프로젝트 기획서 작성 및 HorizonNet(CNN) 적용 방향 설정

### 목표
프로젝트 화면 설계서를 작성하고, DXF 방식에서 HorizonNet(CNN) 기반 파노라마 처리 방식으로 핵심 기능 변경

### 작업 내용

#### 1. SCREEN_DESIGN.md 작성 (신규)
**파일**: `SCREEN_DESIGN.md`

전체 15개 화면에 대한 상세 UI/UX 설계서 작성:

**주요 섹션**:
- 프로젝트 개요 및 서비스 컨셉
- 사용자 플로우 (일반 사용자 / 업체 사용자)
- 전체 화면 목록 및 접근 권한
- 화면별 상세 설계 (레이아웃, UI 요소, 인터랙션)
- 공통 컴포넌트 (헤더, 푸터, 모달, 버튼, 카드 등)
- 반응형 디자인 (모바일/태블릿/데스크톱)
- 디자인 시스템 (컬러, 타이포그래피, 스페이싱, 애니메이션)
- 접근성 (ARIA, 키보드 네비게이션)

**핵심 화면 설계**:
1. **3D 에디터 (`/editor`)** - 파노라마 기반 배치도 작성
2. **리뷰 페이지 (`/review`)** - 필터링, 키워드, 도움돼요 기능

#### 2. ARCHITECTURE.md 수정 - HorizonNet 적용

**변경 사항**:

##### 기존 방식 (제거됨)
- DXF 파일 업로드
- dxf-parser 라이브러리
- 수동 스케일 입력

##### 신규 방식 (HorizonNet CNN)
- 360도 파노라마 사진 업로드
- HorizonNet 모델 (CNN/ResNet) - 방 구조 자동 추출
- Python ML 서버 (Flask/FastAPI)
- JSON 좌표 데이터 반환

**시스템 구성도 업데이트**:
```
Spring Boot 백엔드
    ↓
  ┌─────────────────┬─────────────────┐
  │                 │                 │
MongoDB         Python ML Server
              (HorizonNet PyTorch)
```

**기술 스택 추가**:
- AI/ML: HorizonNet (CNN/ResNet) - 파노라마 → 방 구조 추출
- ML Inference: Python 3.10, PyTorch - HorizonNet 모델 실행

**데이터 흐름 (신규)**:
```
1. 사용자가 360도 파노라마 사진 업로드
   ↓
2. 프론트엔드 → Spring Boot
   POST /api/v1/panorama/process
   ↓
3. Spring Boot → Python ML Server
   HTTP/gRPC 호출
   ↓
4. HorizonNet CNN 처리
   - ResNet Encoder
   - 천장/바닥 경계선 예측 (ceiling-wall, floor-wall)
   - Depth estimation
   ↓
5. JSON 응답
   {
     "layoutId": "pano_xxx",
     "floorPoints": [[x1,z1], [x2,z2], ...],
     "walls": [
       { "from": [x1,z1], "to": [x2,z2], "height": 2.8 }
     ],
     "roomDimensions": { "width": 4.5, "depth": 3.2, "height": 2.8 }
   }
   ↓
6. Three.js로 3D 벽 자동 생성
   ↓
7. 사용자가 가구/짐 배치
```

#### 3. SCREEN_DESIGN.md - 3D 에디터 화면 수정

**변경 사항**:

**사이드바 (좌측)**:
- 추가: 파노라마 업로드 섹션
  - 파일 업로드 버튼 (JPG, PNG)
  - 처리 상태 표시 (업로드 중 → HorizonNet 분석 중 → 완료)

**3D Canvas (중앙)**:
- 변경: 벽 생성 방식
  - 기존: 수동 룸 레이아웃 선택 또는 DXF 파일
  - 신규: HorizonNet으로 자동 생성

**하단 툴바**:
- 제거: "룸 레이아웃 선택" 드롭다운
- 제거: "DXF 파일 불러오기"

**인터랙션 (신규 1순위)**:
```
1. 파노라마 업로드 (핵심 기능)
   - 사이드바에서 "파노라마 업로드" 클릭
   - 파일 선택 (JPG, PNG)
   - 서버로 전송 → HorizonNet 모델 처리
   - CNN이 방 구조 분석 (벽/천장/바닥 경계)
   - 좌표 데이터 반환 (JSON)
   - Three.js로 3D 벽 자동 생성
```

### HorizonNet CNN 모델 이해

**CNN (Convolutional Neural Network)**:
- 공간적 구조(이미지/영상)를 잘 이해하는 모델
- ResNet backbone 사용 → skip connection → 깊은 네트워크에서도 안정적 학습

**HorizonNet 처리 단계**:
1. Input: 360도 파노라마 이미지 (512x256 또는 1024x512)
2. CNN Processing:
   - ResNet 기반 Encoder
   - 천장/바닥 경계선 예측 (ceiling-wall, floor-wall)
   - 각 픽셀의 depth 추정
3. Output:
   - Corner coordinates (방 모서리 좌표)
   - Wall segments (벽 구간 좌표)
   - Room dimensions (방 크기)

### 수정된 파일 목록
1. 신규 작성:
   - SCREEN_DESIGN.md - 전체 화면 설계서 (15개 화면)

2. 수정:
   - ARCHITECTURE.md
     - 시스템 구성도에 Python ML Server 추가
     - 기술 스택에 HorizonNet, PyTorch 추가
     - DXF 처리 플로우 → 파노라마 처리 플로우 변경

   - SCREEN_DESIGN.md - 3D 에디터 섹션
     - 파노라마 업로드 UI 추가
     - DXF 관련 내용 제거
     - HorizonNet 처리 플로우 설명 추가

### 결과
- 전체 프로젝트 화면 설계서 완성 (15개 화면)
- DXF 방식에서 CNN 기반 파노라마 방식으로 전환
- 아키텍처 문서에 ML 서버 통합
- JSON 기반 데이터 통신 명확화

### 교훈
- AI/ML 통합: 기존 수동 입력(DXF) → AI 자동화(CNN)로 UX 향상
- 마이크로서비스: Spring Boot + Python ML Server 분리 아키텍처
- 명확한 문서화: 기획서, 아키텍처, 화면설계서로 프로젝트 전체 구조 파악 용이

---
### 2025년 11월 17일 - 3D 에디터 모달 버그 수정 및 파트너 상세 페이지 구현/오류 해결

**목표:**
1.  3D 에디터 내 테스트용 JSON 선택 모달 및 파노라마 업로더 모달이 닫히지 않는 버그 수정.
2.  '파트너 업체 상세 페이지' 구현 및 백엔드 연동, 발생한 오류 해결.
3.  프로젝트 기획서 프롬프트 업데이트.

**1. 3D 에디터 모달 버그 수정**

*   **문제점:**
    *   `HorizonNetTestRunner` (테스트 JSON 선택 카드)가 선택 후 닫히지 않음.
    *   `PanoramaUploader` 모달이 파일 업로드 후 또는 'X' 버튼 클릭 시 닫히지 않음.
    *   `isRoomSelectionModalOpen` 상태가 모달을 계속 열어두는 원인 파악.
*   **해결:**
    *   `src/app/editor/page.tsx`에 `showTestRunner` 상태를 추가하고, 선택 시 `false`로 설정하여 `HorizonNetTestRunner`가 닫히도록 수정. 다시 열 수 있는 버튼 추가.
    *   `useEditorState.ts`에서 `setIsRoomSelectionModalOpen`을 export.
    *   `src/app/editor/page.tsx`의 `PanoramaUploader` `onClose` 핸들러 및 업로드 성공 핸들러에서 `setShowPanoramaUploader(false)`와 `setIsRoomSelectionModalOpen(false)`를 모두 호출하도록 수정하여 모달이 정상적으로 닫히도록 함.
*   **영향 받은 파일:**
    *   `src/app/editor/page.tsx`
    *   `src/app/editor/hooks/useEditorState.ts`

**2. 파트너 업체 상세 페이지 (`/partner_detail/[id]`) 구현 및 오류 해결**

*   **목표:** 파트너 상세 정보 및 리뷰를 표시하는 페이지 구현 및 백엔드 연동.
*   **구현 내용:**
    *   `src/app/partner_detail/[id]/page.tsx` 파일 생성 및 프로젝트 디자인 원칙에 맞는 UI 구현.
    *   API 서비스 리팩토링:
        *   `src/app/api/partnerService.ts` 파일 생성.
        *   `getAllPartners` 및 `PartnerListItem`을 `reviewService.ts`에서 `partnerService.ts`로 이동.
        *   `ReviewFormModal.tsx`가 `partnerService.ts`에서 `getAllPartners`를 import하도록 업데이트.
    *   `PartnerDetailPage`를 실제 백엔드 API와 연결:
        *   `partnerService.ts`의 `getPartnerDetails` 함수를 `GET /api/v1/partners/{id}` 실제 API 호출로 업데이트.
        *   `reviewService.ts`의 `getReviewsByVendor` 함수는 이미 실제 API를 호출하고 있음을 확인.
*   **발생 및 해결된 오류:**
    *   **백엔드 500 에러 (Null/Duplicate Key):**
        *   `Null key for a Map not allowed in JSON` 및 `Duplicate key null` 오류 진단.
        *   `ssok_back/src/main/java/com/ssok/movequote/ssok/repository/ReviewRepositoryImpl.java`의 `getRatingDistributionByVendorId` 메소드를 수정하여 `null` 키를 필터링하고 중복 키 발생 시 값을 합산하도록 로직 강화.
    *   **프론트엔드 `TypeError`:**
        *   `partner.rating`에서 `TypeError: Cannot read properties of undefined (reading 'toFixed')` 발생.
        *   `src/app/partner_detail/[id]/page.tsx`에 `partner.rating ? partner.rating.toFixed(1) : 'N/A'` 방어적 코드 추가.
        *   `partner.portfolioImages`에서 `TypeError: Cannot read properties of undefined (reading 'map')` 발생.
        *   `src/types/index.ts`를 업데이트하여 `PortfolioSummaryResponse`, `ReviewSummaryResponse` 인터페이스를 정의하고, `PartnerDetail` 인터페이스를 백엔드 DTO와 일치하도록 수정 (`portfolios: PortfolioSummaryResponse[]` 및 `ratingDistribution` 추가).
        *   `src/app/partner_detail/[id]/page.tsx`의 포트폴리오 이미지 렌더링 로직을 `partner.portfolios.map`을 사용하도록 수정.
    *   **데이터 불일치:** "파트너 쇼쇼쇼"의 `reviewCount`와 실제 리뷰 개수 불일치 문제 발생. 사용자께서 직접 테스트 데이터를 정리하고 새로운 파트너 및 리뷰를 생성하여 문제 해결.
*   **영향 받은 파일:**
    *   `src/app/editor/page.tsx`
    *   `src/app/editor/hooks/useEditorState.ts`
    *   `src/app/partner_detail/[id]/page.tsx` (생성 및 수정)
    *   `src/app/api/partnerService.ts` (생성 및 수정)
    *   `src/app/api/reviewService.ts` (수정)
    *   `src/app/review/components/ReviewFormModal.tsx` (수정)
    *   `src/types/index.ts` (수정)
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/service/VendorService.java` (수정)
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/repository/ReviewRepositoryImpl.java` (수정)

**3. 프로젝트 기획서 프롬프트 (`PROJECT_PLAN_PROMPT.md`) 업데이트**

*   **내용:**
    *   프로젝트 목표, 핵심 기능, 기술 스택, UI/UX 디자인 원칙, 시스템 아키텍처 및 데이터 흐름에 대한 상세 프롬프트 생성.
    *   "경쟁사 분석: '오늘의집'과의 차별점" 섹션 추가.
    *   AI 기술 스택에 `CNN (Convolutional Neural Network)` 계열의 `ResNet` 및 `Skip Connection` 활용 상세 내용 추가.
*   **영향 받은 파일:**
    *   `PROJECT_PLAN_PROMPT.md` (생성 및 수정)

---
## 2025년 11월 17일 - 파트너 목록 페이지 기능 개선 및 파트너 상세 페이지 리뷰 기능 추가

### 목표
1.  파트너 목록 페이지에 '최신순' 정렬 기능 구현 및 페이지네이션 로직 개선.
2.  파트너 상세 페이지에 리뷰 정렬 및 필터링 기능 추가.
3.  파트너 목록 페이지의 지역 필터 로직 개선.
4.  디자인 일관성 문제 해결 시도 및 되돌리기.

### 작업 내용

#### 1. 파트너 목록 페이지 - '최신순' 정렬 및 페이지네이션 개선

*   **문제점:**
    *   '최신순' 정렬이 작동하지 않음 (백엔드 `Partner` 엔티티에 `createdAt` 필드 부재).
    *   데스크톱 페이지네이션 `itemsPerPage`가 12개로 설정되어 8개(2줄) 대신 3줄로 표시됨.
    *   모바일 '더보기' 기능이 기존 목록에 추가하는 대신 교체하는 문제.
*   **해결:**
    *   **백엔드:**
        *   `ssok_back/src/main/java/com/ssok/movequote/ssok/domain/Partner.java`: `createdAt: LocalDateTime` 필드 및 `@CreatedDate` 추가.
        *   `ssok_back/src/main/java/com/ssok/movequote/ssok/service/VendorService.java`: `getFilteredAndSortedPartners`에서 `createdAt` 정렬 처리 로직 추가.
        *   `ssok_back/src/main/java/com/ssok/movequote/ssok/service/UserService.java`: `signUp` 시 `createdAt` 초기화.
        *   `ssok_back/src/main/java/com/ssok/movequote/ssok/controller/PartnerController.java`: `sortDirection` 파라미터 추가.
        *   `ssok_back/src/main/java/com/ssok/movequote/ssok/config/MongoAuditingConfig.java`: `@EnableMongoAuditing` 설정 추가.
        *   `ssok_back/src/main/java/com/ssok/movequote/ssok/dto/PartnerResponse.java`: `createdAt: String` 필드 추가 및 매핑 로직 업데이트.
    *   **프론트엔드:**
        *   `src/app/partners/page.tsx`: `itemsPerPage`를 8로 변경. 모바일 '더보기' 시 기존 목록에 추가하는 로직 구현. `getFilteredPartners` 사용.
        *   `src/app/api/partnerService.ts`: `getFilteredPartners` 함수 추가 및 `getAllPartners` 반환 타입 수정.
        *   `src/types/index.ts`: `PartnerResponse`, `PartnerPageResponse` 정의 및 `Partner` 인터페이스 조정.
        *   `src/app/api/requestService.ts`: `getPartnerList` 함수 제거.
        *   `src/app/request/context/RequestFormContext.tsx`: `getAllPartners` 사용하도록 업데이트.
        *   `src/types/index.ts`: `PARTNERS_DATA` 및 `PARTNER_DETAILS_MOCK` 데이터 업데이트 및 `PartnerDetail` 인터페이스에 `longDescription?: string;` 추가.
*   **영향 받은 파일:**
    *   `src/app/partners/page.tsx`
    *   `src/app/api/partnerService.ts`
    *   `src/types/index.ts`
    *   `src/app/api/requestService.ts`
    *   `src/app/request/context/RequestFormContext.tsx`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/domain/Partner.java`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/service/VendorService.java`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/service/UserService.java`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/controller/PartnerController.java`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/config/MongoAuditingConfig.java`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/dto/PartnerResponse.java`

#### 2. 파트너 상세 페이지 - 리뷰 정렬 및 필터링 기능 추가

*   **목표:** 파트너 상세 페이지에 리뷰를 '최신순', '별점 높은 순', '별점 낮은 순'으로 정렬하고, 특정 별점으로 필터링하는 기능 구현.
*   **해결:**
    *   `src/app/partner_detail/[id]/page.tsx`:
        *   `reviewSort` 및 `ratingFilter` 상태 변수 추가.
        *   `useMemo`를 사용하여 `sortedAndFilteredReviews`를 구현, 프론트엔드에서 정렬 및 필터링 처리.
        *   정렬을 위한 드롭다운 UI 및 필터링을 위한 클릭 가능한 평점 분포 차트 UI 추가.
        *   네이티브 `<select>`를 `shadcn/ui`의 `Select` 컴포넌트로 교체하여 디자인 통일성 확보.
        *   `ReviewCardNew` 컴포넌트의 `onHelpfulClick` 등 props 업데이트.
    *   `src/types/index.ts`: `PartnerDetail` 인터페이스에 `longDescription?: string;` 필드 추가 (임시).
*   **영향 받은 파일:**
    *   `src/app/partner_detail/[id]/page.tsx`
    *   `src/types/index.ts`

#### 3. 파트너 목록 페이지 - 지역 필터 로직 개선

*   **문제점:** 지역 필터가 너무 엄격하여 '서울시 강남구' 선택 시 '서울시' 전체를 서비스하는 파트너가 검색되지 않는 문제.
*   **해결:**
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/repository/PartnerRepositoryImpl.java`: `findPartnersByCriteria` 메소드 수정. `region` 파라미터가 '서울시 강남구'와 같이 상세 지역일 경우, '서울시 강남구'와 '서울시'를 모두 검색하도록 로직 변경.
*   **영향 받은 파일:**
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/repository/PartnerRepositoryImpl.java`


### 2025년 11월 18일 - PersonalInfoForm 모듈 오류 수정

**목표:** `src/app/request/components/PersonalInfoForm.tsx` 파일에서 `getPartnerList` 함수를 찾을 수 없다는 모듈 오류 해결

**1. 문제점:**
*   `src/app/api/requestService.ts` 파일에서 `getPartnerList` 함수가 제거되었음에도 불구하고, `PersonalInfoForm.tsx` 파일에서 해당 함수를 계속 import하고 사용하고 있었습니다.
*   또한, `getAllPartners` 함수의 반환 타입에 대한 처리 로직이 잘못되어 있었습니다. `getAllPartners`는 `PartnerResponse[]` 배열을 직접 반환하지만, 기존 코드에서는 페이지네이션 객체에서 `partners` 속성을 추출하려고 했습니다.

**2. 해결:**
*   **Import 문 수정:**
    *   `src/app/request/components/PersonalInfoForm.tsx` 파일의 4번째 줄에 있던 `import { getPartnerList, submitEstimateRequest } from "../../api/requestService";` 구문을 다음과 같이 변경했습니다.
    *   `import { submitEstimateRequest } from "../../api/requestService";`
    *   `import { getAllPartners } from "../../api/partnerService";`
*   **`useEffect` 훅 로직 수정:**
    *   파트너 목록을 가져오는 `useEffect` 훅 내부에서 `getPartnerList()` 대신 `getAllPartners()`를 사용하도록 수정했습니다.
    *   `getAllPartners` 함수가 `PartnerResponse[]` 배열을 직접 반환하므로, `setPartners(partnerList.partners || [])` 로직을 `setPartners(partnerList || [])`로 변경하여 올바르게 데이터를 설정하도록 수정했습니다.

**3. 기대 효과:**
*   `PersonalInfoForm.tsx` 파일에서 발생하던 모듈 오류가 해결되어 애플리케이션이 정상적으로 동작합니다.
*   파트너 목록 데이터가 올바른 API를 통해 정확한 형태로 로드됩니다.

**4. 영향 받은 파일 목록:**
---
### 2025년 11월 18일 - 파트너 목록 페이지 정렬 버튼 디자인 통일

**목표:** '파트너 업체 보기' 페이지와 '이용 후기' 페이지의 정렬 버튼 디자인을 일관성 있게 통일

**1. 문제점:**
*   '파트너 업체 보기' 페이지(`src/app/partners/page.tsx`)의 정렬 버튼("추천순", "평점순" 등)은 `SSoKButton` 커스텀 컴포넌트를 사용하여 구현되어 있었습니다.
*   반면, '이용 후기' 페이지(`src/app/review/components/ReviewFilterBar.tsx`)의 정렬 버튼은 일반 `<button>` 태그에 직접 Tailwind CSS 클래스를 적용하여 구현되어 있어, 두 페이지 간의 버튼 크기, 패딩, 상태 변화(선택/비선택) 등에서 미세한 디자인 차이가 발생했습니다.

**2. 해결:**
*   '파트너 업체 보기' 페이지(`src/app/partners/page.tsx`)의 정렬 버튼 부분을 수정했습니다.
*   기존의 `SSoKButton` 컴포넌트를 사용하는 대신, 일반 `<button>` 태그를 사용하도록 변경했습니다.
*   '이용 후기' 페이지의 `ReviewFilterBar.tsx` 컴포넌트에서 사용된 Tailwind CSS 클래스(`px-3 py-2 rounded-xl border ...` 등)를 그대로 가져와 적용했습니다.
*   이를 통해 선택되었을 때(`bg-primary text-white ...`)와 선택되지 않았을 때(`bg-card text-foreground ...`)의 스타일을 '이용 후기' 페이지와 완전히 동일하게 맞추었습니다.

**3. 기대 효과:**
*   '파트너 업체 보기' 페이지와 '이용 후기' 페이지의 정렬 버튼 디자인이 통일되어, 전체 애플리케이션의 시각적 일관성과 사용자 경험(UX)이 향상됩니다.

**4. 영향 받은 파일 목록:**
*   **수정:**
    *   `src/app/partners/page.tsx`
---
*   **수정:**
    *   `src/app/partners/page.tsx`
---
### 2025년 11월 18일 - 파트너 목록 페이지 '전체' 필터 버튼 추가

**목표:** '파트너 업체 보기' 페이지에 '이용 후기' 페이지와 동일한 디자인의 '전체' 필터 버튼 추가

**1. 문제점:**
*   '파트너 업체 보기' 페이지(`src/app/partners/page.tsx`)에는 모든 필터를 한 번에 초기화하는 '전체' 버튼이 없어, 사용자가 필터를 해제하려면 각 필터를 개별적으로 조작해야 하는 불편함이 있었습니다.
*   '이용 후기' 페이지에는 해당 기능이 있어 페이지 간 사용자 경험의 일관성이 부족했습니다.

**2. 해결:**
*   '파트너 업체 보기' 페이지(`src/app/partners/page.tsx`)의 필터 버튼 그룹 가장 앞쪽에 '전체' 버튼을 새로 추가했습니다.
*   '이용 후기' 페이지의 `ReviewFilterBar.tsx` 컴포넌트에 있는 '전체' 버튼의 반응형 디자인과 로직을 그대로 적용했습니다.
    *   `isMobile` 상태를 사용하여 모바일과 데스크톱에서 각각 다른 스타일의 '전체' 버튼이 보이도록 구현했습니다.
    *   버튼의 활성화(선택된) 상태는 `selectedRegion`, `selectedService`, `searchQuery`가 모두 초기값일 때를 기준으로 동적으로 변경됩니다.
    *   버튼 클릭 시 모든 필터를 초기화하는 `handleFilterReset` 함수를 연결했습니다.

**3. 기대 효과:**
*   사용자가 '파트너 업체 보기' 페이지에서도 한 번의 클릭으로 모든 필터를 초기화할 수 있게 되어 편의성이 향상됩니다.
*   '이용 후기' 페이지와의 디자인 및 기능적 일관성이 확보되어 전체적인 사용자 경험이 개선됩니다.

**4. 영향 받은 파일 목록:**
*   **수정:**
    *   `src/app/partners/page.tsx`
---
### 2025년 11월 18일 - 파트너 목록 페이지 활성 필터 표시 기능 추가

**목표:** '파트너 업체 보기' 페이지에 현재 활성화된 필터를 시각적으로 표시하는 기능 추가

**1. 문제점:**
*   '파트너 업체 보기' 페이지(`src/app/partners/page.tsx`)에서는 검색어나 필터(지역, 이사 종류)를 적용해도, 어떤 필터가 활성화되어 있는지 한눈에 파악하기 어려웠습니다.
*   '이용 후기' 페이지에는 선택된 필터를 태그 형태로 보여주는 기능이 있어, 페이지 간 사용자 경험에 차이가 있었습니다.

**2. 해결:**
*   '파트너 업체 보기' 페이지(`src/app/partners/page.tsx`)의 필터 바 아래에 활성 필터를 표시하는 UI 영역을 새로 추가했습니다.
*   '이용 후기' 페이지의 구현을 참고하여, `searchQuery`, `selectedRegion`, `selectedService` 상태 값이 초기값이 아닐 경우에만 이 UI 영역이 보이도록 설정했습니다.
*   각 활성 필터는 `bg-primary/10 text-primary` 스타일이 적용된 태그 형태로 표시됩니다.
*   각 태그 안에는 'X' 아이콘 버튼을 추가하여, 사용자가 개별적으로 필터를 클릭하여 해제할 수 있도록 구현했습니다. (예: 지역 태그의 'X' 클릭 시 `selectedRegion`과 `selectedSubRegion`이 '전체'로 초기화됨)

**3. 기대 효과:**
*   사용자가 '파트너 업체 보기' 페이지에서 현재 어떤 필터 조건으로 목록을 보고 있는지 명확하게 인지할 수 있습니다.
*   개별 필터를 쉽게 제거할 수 있어 필터 조작의 편의성이 향상됩니다.
*   '이용 후기' 페이지와의 기능적 일관성이 확보되어 전체적인 사용자 경험이 개선됩니다.

**4. 영향 받은 파일 목록:**
*   **수정:**
    *   `src/app/partners/page.tsx`
---
### 2025년 11월 18일 - 필터 UI 컴포넌트화 및 디자인/기능 통일

**목표:** '파트너 업체 보기'와 '이용 후기' 페이지에 중복으로 사용되던 필터 관련 UI들을 재사용 가능한 `SSoK` 디자인 시스템 컴포넌트로 분리하여 코드 중복을 제거하고, 두 페이지의 디자인과 동작을 완전히 통일합니다.

**1. 작업 내용 및 결과**

*   **활성 필터 태그 컴포넌트화 (`SSoKActiveFilters.tsx`)**
    *   **문제점:** 두 페이지에서 활성화된 필터를 보여주는 UI 코드가 중복되고, 스타일이 미세하게 달랐습니다.
    *   **해결:** `SSoKActiveFilters` 컴포넌트를 생성하여, 필터 객체와 초기화 함수만 전달하면 자동으로 필터 태그들을 렌더링하도록 만들었습니다.
    *   **결과:** `partners/page.tsx`와 `review/page.tsx`에 모두 적용하여 코드를 간소화하고 UI를 통일했습니다.

*   **정렬 버튼 컴포넌트화 (`SSoKSortButton.tsx`)**
    *   **문제점:** "추천순", "평점순" 등 정렬 버튼의 HTML/CSS 코드가 각 페이지에 중복 작성되어 있었습니다.
    *   **해결:** `SSoKSortButton` 컴포넌트를 생성했습니다. `size` prop을 추가하여 모바일/데스크톱 크기 조절이 가능하도록 만들고, `icon`, `label`, `isActive` 등의 속성을 받아 버튼을 렌더링하도록 했습니다.
    *   **결과:** `partners/page.tsx`와 `review/components/ReviewFilterBar.tsx`의 정렬 버튼들을 모두 이 컴포넌트로 교체하여 통일성을 확보했습니다.

*   **필터 버튼 컴포넌트화 (`SSoKFilterButton.tsx`)**
    *   **문제점:** "지역", "이사 종류" 등 모달을 여는 필터 버튼은 모바일/데스크톱에 따라 구조가 다르고 상태에 따라 디자인이 변하는 등 가장 복잡하고 중복이 심한 부분이었습니다.
    *   **해결:** `SSoKFilterButton` 컴포넌트를 생성하여, 복잡한 조건부 렌더링 로직을 모두 캡슐화했습니다.
    *   **결과:** `partners/page.tsx`와 `review/components/ReviewFilterBar.tsx`의 필터 버튼들을 모두 이 컴포넌트로 교체하여 코드 가독성과 유지보수성을 크게 향상시켰습니다.

*   **필터 모달(메뉴) 디자인 및 구조 통일**
    *   **문제점:** '파트너' 페이지의 필터 모달은 페이지 내에 코드가 있었고, '리뷰' 페이지는 별도 컴포넌트로 분리되어 있어 디자인과 동작에 차이가 있었습니다.
    *   **해결:** '파트너' 페이지의 필터 메뉴 디자인을 기준으로 삼아, `review/components/RegionFilterModal.tsx`와 `review/components/ServiceTypeFilterModal.tsx`의 내부 UI를 '파트너' 페이지의 것과 동일하게 수정했습니다.

*   **모바일 반응형 레이아웃 문제 해결**
    *   **문제점:** '파트너' 페이지의 필터/정렬 바가 모바일에서 화면을 벗어날 경우 잘려서 보였습니다.
    *   **해결:** '리뷰' 페이지에서 사용하던 `overflow-x-auto` (수평 스크롤)가 적용된 반응형 레이아웃 구조를 `partners/page.tsx`에도 동일하게 적용하여, 모바일에서도 모든 버튼을 스크롤하여 볼 수 있도록 수정했습니다.

*   **타입 오류 수정**
    *   **문제점:** 리팩토링 과정에서 `review/page.tsx`의 `onClear` 함수에 타입 불일치 오류가 발생했습니다.
    *   **해결:** `SSoKActiveFilters` 컴포넌트의 prop 타입에서 `filterKey`의 타입을 직접 가져오도록 수정하여 오류를 해결했습니다.

**2. 기대 효과**
*   **유지보수성 향상:** 이제 필터 관련 UI를 수정해야 할 때, 각 `SSoK` 컴포넌트 파일 하나만 수정하면 모든 관련 페이지에 일괄적으로 반영됩니다.
*   **코드 중복 제거:** 여러 페이지에 흩어져 있던 동일한 UI 코드를 제거하여 전체 코드베이스를 더 깔끔하고 효율적으로 만들었습니다.
*   **디자인 일관성 확보:** '파트너'와 '리뷰' 페이지의 필터 관련 UI/UX가 완전히 동일해져 사용자에게 일관된 경험을 제공합니다.

**3. 영향 받은 파일 목록**
*   **생성:**
    *   `src/components/design-system/SSoKActiveFilters.tsx`
    *   `src/components/design-system/SSoKSortButton.tsx`
    *   `src/components/design-system/SSoKFilterButton.tsx`
    *   `src/components/design-system/DESIGN_SYSTEM.md`
*   **수정:**
    *   `src/app/partners/page.tsx`
    *   `src/app/review/page.tsx`
    *   `src/app/review/components/ReviewFilterBar.tsx`
    *   `src/app/review/components/RegionFilterModal.tsx`
    *   `src/app/review/components/ServiceTypeFilterModal.tsx`
*   **이동:**
    *   `RegionFilterModal.tsx`와 `ServiceTypeFilterModal.tsx`를 `src/app/review/components/`에서 `src/components/modals/`로 이동하여 공용화.
---
### 2025년 11월 18일 - 마이페이지 리팩토링 및 견적 기능 구현

**목표:**
1.  기존 `userMyPage`를 `usermypage_test`의 UI/UX에 맞춰 전면 리팩토링.
2.  '회원정보' 탭 기능 구현 및 '닉네임' 필드 추가.
3.  '내 3D 도면' 탭 기능 구현.
4.  '견적 현황' 탭 기능 구현 및 백엔드 연동.

**1. 마이페이지 기본 구조 리팩토링**

*   **`userMyPage/page.tsx` 수정:**
    *   `usermypage_test`를 기반으로 반응형 탭 구조(개요, 내 3D 도면, 견적 현황, 내 리뷰, 회원정보)를 새로 구현했습니다.
    *   모바일에서는 수평 스크롤 탭, 데스크톱에서는 수직 사이드바 메뉴로 표시되도록 `isMobile` 상태를 기반으로 렌더링을 분기했습니다.
    *   각 탭에 해당하는 컴포넌트(`OverviewTab`, `DesignsTab` 등)를 렌더링하는 `renderContent` 함수를 구현했습니다.
*   **컴포넌트 생성:**
    *   `src/app/userMyPage/components/` 경로에 `OverviewTab.tsx`, `DesignsTab.tsx`, `QuotesTab.tsx`, `ReviewsTab.tsx`, `SettingsTab.tsx`를 placeholder 형태로 생성했습니다.

**2. '회원정보' 탭 구현 및 '닉네임' 기능 추가**

*   **`SettingsTab.tsx` 구현:**
    *   '회원정보 수정' UI를 구현하고, `useAuth` 컨텍스트의 `user` 정보와 연동했습니다.
    *   프로필 이미지 업로드 및 미리보기 기능을 구현했습니다.
*   **'닉네임' 필드 추가 (Full-Stack):**
    *   **백엔드:**
        *   `User.java` 도메인에 `nickname` 필드를 추가했습니다.
        *   `UserSignUpRequest.java`, `UserUpdateRequest.java` DTO에 `nickname` 필드를 추가했습니다.
        *   `UserService.java`의 `signUp`, `updateUser` 메소드에 `nickname` 처리 로직을 추가했습니다.
    *   **프론트엔드:**
        *   `src/types/index.ts`의 `UserResponse` 타입에 `nickname`을 추가했습니다.
        *   `SettingsTab.tsx`에 닉네임 입력 필드와 저장 로직을 추가하여 사용자가 닉네임을 수정할 수 있도록 했습니다.

**3. '내 3D 도면' 탭 구현 및 UI/UX 개선**

*   **`DesignsTab.tsx` 구현:**
    *   `usermypage_test`의 `renderDesigns` 함수를 기반으로 UI를 구현했습니다.
    *   `layoutService.ts`의 `getLayouts` API를 호출하여 실제 사용자 도면 목록을 가져오도록 연동했습니다.
    *   `deleteLayout` API를 연동하여 '삭제' 기능을 구현했습니다.
*   **UI/UX 개선 및 오류 수정:**
    *   **문제 1:** '새 도면 만들기' 버튼의 아이콘과 텍스트가 수직으로 표시되는 문제.
    *   **해결 1:** `SSoKButton`에 `flex items-center` 클래스를 추가하여 수평으로 정렬했습니다.
    *   **문제 2:** '더보기' 메뉴가 클릭 시 나타나지 않는 문제.
    *   **해결 2:** `useRef`를 사용한 외부 클릭 감지 로직을 개선하여 메뉴가 정상적으로 열리고 닫히도록 수정했습니다.
    *   **문제 3:** `useRef` 미사용으로 인한 `ReferenceError` 발생.
    *   **해결 3:** `DesignsTab.tsx`에 `useRef`를 import하여 해결했습니다.
    *   **문제 4:** 드롭다운 메뉴의 호버 스타일이 부자연스러운 문제.
    *   **해결 4:** 메뉴 컨테이너에 `overflow-hidden`을 적용하여 호버 배경이 둥근 모서리를 벗어나지 않도록 수정했습니다.

**4. '견적 현황' 탭 구현 및 백엔드 연동 시도/오류 수정**

*   **목표:** '역경매'와 '직접 선택' 견적 목록을 표시하는 `QuotesTab.tsx` 구현.
*   **1차 문제 (404 Not Found):**
    *   **원인:** 프론트엔드에서 `/api/v1/quotes/reverse-auctions`와 `/api/v1/quotes/direct-quotes` API를 호출했으나, 백엔드에 해당 엔드포인트가 존재하지 않았습니다.
*   **백엔드 구현 및 2차 문제 (컴파일 오류):**
    *   **시도:** 사용자의 요청에 따라 기존 코드를 먼저 확인, `EstimateRequest`와 `Quote` 관련 다수의 도메인, DTO, 서비스가 이미 존재함을 파악했습니다.
    *   **작업 내용:**
        1.  프론트엔드가 요구하는 데이터 구조에 맞춰 `ReverseAuctionResponse.java`, `DirectQuoteResponse.java` DTO를 새로 생성했습니다.
        2.  `EstimateRequestService.java`에 기존 `EstimateRequest`와 `Quote`를 조합하여 새로운 DTO를 만들어 반환하는 `getReverseAuctionsForUser`, `getDirectQuotesForUser` 메소드를 추가했습니다.
        3.  `EstimateRequestController.java`에 `/my/reverse-auctions`, `/my/direct-quotes` 엔드포인트를 추가하여 위 서비스 메소드와 연결했습니다.
        4.  프론트엔드 `quoteService.ts`의 API 경로를 새 엔드포인트로 수정했습니다.
    *   **컴파일 오류 및 수정 내역:**
        *   **오류:** `findAllByUserIdAndRequestMethod` 메소드를 찾을 수 없음.
        *   **수정:** `EstimateRequestRepository.java`에 해당 메소드 시그니처를 추가했습니다.
        *   **오류:** `Partner` 객체에서 `getCompanyName` 메소드를 찾을 수 없음.
        *   **수정:** `Partner`의 업체명 필드는 `name`이므로, `getName()`으로 수정했습니다.
        *   **오류:** `reviewCount` 필드의 타입 불일치 (`long` -> `int` 변환 오류).
        *   **수정:** `ReverseAuctionResponse`, `DirectQuoteResponse` DTO의 `reviewCount` 타입을 `long`으로 변경했습니다.
        *   **오류:** `EstimateRequestService`에서 신규 DTO들을 import하지 않음.
        *   **수정:** `import` 구문을 추가하여 해결했습니다.

### 2025년 11월 26일 - 3D 에디터 저장 기능 오류 (405, 500) 해결

**목표:** 3D 에디터에서 '마이페이지에 저장' 시 순차적으로 발생한 `405 Method Not Allowed`와 `500 Internal Server Error`를 해결하여 저장 기능을 정상화.

**1. 문제 분석 과정:**

1.  **초기 오류 (405 Method Not Allowed):**
    *   **현상:** 프론트엔드(`useEditorState.ts`)가 새 레이아웃 생성 시, JSON 데이터를 `POST /api/v1/layouts`로 전송.
    *   **원인:** 백엔드(`LayoutController.java`)에 해당 엔드포인트가 주석 처리되어 있고, AI 분석용 `POST /api/v1/layouts/upload` 엔드포인트만 활성화되어 있었음. API 경로가 존재하지 않아 405 오류 발생.

2.  **1차 수정 및 2차 오류 (500 Internal Server Error):**
    *   **시도:** 405 오류를 해결하기 위해 프론트엔드 요청을 `.../upload` API에 맞추고자, `FormData`를 사용해 `multipart/form-data` 형식으로 요청을 보내도록 수정함.
    *   **현상:** 1차 수정 후, `500 Internal Server Error`가 발생. 사용자로부터 "multipart 파일이 아니라서 안된다"는 피드백을 받음.
    *   **진짜 원인:** `.../upload` API는 단순 데이터 저장이 아닌, **AI(Flask) 서버로 이미지 파일을 보내 분석하는 특별한 목적의 API**였음. 프론트엔드에서 보낸 데이터(썸네일 없는 단순 3D 객체 정보)는 이 API의 요구사항(실제 이미지 파일)과 맞지 않았고, 백엔드가 이를 처리하려다 내부적으로 예외가 발생하여 500 오류를 반환한 것. **즉, 잘못된 API를 사용한 것이 근본 원인.**

**2. 최종 해결책 (Full-Stack 수정):**

문제의 근본 원인을 해결하기 위해, 각 기능에 맞는 API를 분리하고 올바르게 사용하도록 백엔드와 프론트엔드를 모두 수정.

*   **백엔드 수정:**
    1.  **`LayoutController.java`:** 주석 처리되어 있던 일반 JSON 저장용 `POST /api/v1/layouts` 엔드포인트를 다시 **활성화**. 이로써 AI 분석용(`.../upload`)과 일반 저장용(`.../layouts`) API가 공존하게 됨.
    2.  **`LayoutService.java`:** `POST /api/v1/layouts` 요청을 처리할 `saveLayout` 서비스 메소드를 **활성화**. 이 메소드는 Flask 연동 없이 받은 데이터를 DB에 바로 저장함.

*   **프론트엔드 수정:**
    1.  **`src/app/editor/hooks/useEditorState.ts`:** 잘못된 1차 수정(FormData 사용)을 **모두 되돌리고**, 원래의 단순한 형태로 복원.
    2.  새 레이아웃 생성 시, 복원된 백엔드 API인 `POST /api/v1/layouts`로 `application/json` 데이터를 전송하도록 함.

**3. 기대 효과:**
*   3D 에디터의 '저장' 기능이 의도에 맞는 올바른 API(`POST /layouts`)를 호출하게 되어 405, 500 오류가 모두 해결되었습니다.
*   AI 분석 기능과 일반 저장 기능이 명확히 분리되어 향후 유지보수성이 향상되었습니다.
*   사용자는 이제 3D 에디터에서 작업한 내용을 정상적으로 마이페이지에 저장할 수 있습니다.

**4. 영향 받은 파일 목록:**
*   **수정:**
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/controller/LayoutController.java`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/service/LayoutService.java`
    *   `src/app/editor/hooks/useEditorState.ts`
---
### 2025년 11월 26일 - 파트너 마이페이지 오류 수정

**목표:** 파트너 마이페이지의 견적 요청 목록이 보이지 않는 문제와 React 키 중복 경고 해결

**1. 원인 분석:**

1.  **데이터 미표시 문제:**
    *   프론트엔드는 `GET /api/v1/vendors/estimates` API를 호출하여 견적 목록을 가져오려고 시도했습니다.
    *   해당 API와 연결된 백엔드 레포지토리(`EstimateRequestRepository.java`)의 `findAvailableRequestsForVendor` 메소드에 잘못된 JPQL 쿼리가 `@Query` 어노테이션에 사용되고 있었습니다. Spring Data MongoDB는 JSON 형식의 쿼리를 기대하므로, 이 JPQL 쿼리는 런타임에 오류를 발생시켜 데이터를 전혀 반환하지 못했습니다.

2.  **React 키 중복 경고 (`key=""`):**
    *   **백엔드-프론트엔드 DTO 불일치:** 백엔드의 `VendorEstimateListResponse` DTO는 `requestId`라는 필드명으로 ID를 반환했지만, 프론트엔드의 타입(`src/types/index.ts`)과 컴포넌트(`partnerMyPage/page.tsx`)는 `id`라는 필드명을 기대했습니다. 이로 인해 `req.id`가 `undefined`가 되어, `req.id || ''` 로직에 의해 여러 항목의 키가 빈 문자열(`''`)로 할당되었습니다.
    *   또한 `customerName`, `layoutName` 등의 필드도 백엔드 DTO에 없어 프론트엔드에서 `undefined`로 처리되고 있었습니다.

**2. 해결 방안 (Full-Stack 수정):**

*   **백엔드 수정:**
    *   **`EstimateRequestRepository.java`:** `findAvailableRequestsForVendor` 메소드의 잘못된 JPQL 쿼리를 올바른 **MongoDB JSON 쿼리**로 수정하여, 파트너가 응답 가능한 견적 요청을 DB에서 올바르게 조회하도록 했습니다.
    *   **`VendorEstimateListResponse.java`:** 프론트엔드와 데이터 구조를 맞추기 위해, `requestId` 필드명을 `id`로 변경하고, 누락되었던 `customerName`, `layoutName` 등 UI에 필요한 여러 필드를 추가했습니다.
    *   **`VendorService.java`:** `getOpenEstimates` 메소드 내부의 DTO 변환 로직을 수정했습니다. 관련 `User`, `Layout`, `Quote` 레포지토리를 참조하여 `customerName`, `layoutName`, `quotesReceived` 등 새로 추가된 필드를 채우도록 구현했습니다.

*   **프론트엔드 수정:**
    *   **ID 타입 및 매핑 수정:**
        *   `src/app/partnerMyPage/components/PartnerOverview.tsx`와 `src/app/partnerMyPage/components/PartnerRequests.tsx`: 컴포넌트 내부 인터페이스의 `id` 타입을 `number`에서 `string`으로 변경하여 타입 일관성을 맞췄습니다.
        *   `src/app/partnerMyPage/page.tsx`: 백엔드 DTO가 `id` 필드를 직접 반환하게 되었으므로, `id: req.id` 와 같이 간단하고 명확하게 ID를 매핑하도록 수정했습니다.

**3. 기대 효과:**
*   파트너 마이페이지에 자신과 관련된 견적 요청 목록이 정상적으로 표시됩니다.
*   React의 키 중복 경고가 사라지고, 컴포넌트가 안정적으로 렌더링됩니다.
*   프론트엔드와 백엔드 간의 데이터 타입과 로직이 명확하게 일치하여 향후 유지보수성이 향상됩니다.

**4. 영향 받은 파일 목록:**
*   **수정:**
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/repository/EstimateRequestRepository.java`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/dto/VendorEstimateListResponse.java`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/service/VendorService.java`
    *   `src/app/partnerMyPage/page.tsx`
    *   `src/app/partnerMyPage/components/PartnerOverview.tsx`
    *   `src/app/partnerMyPage/components/PartnerRequests.tsx`
