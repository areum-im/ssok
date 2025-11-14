### 2025년 11월 14일 작업 요약

**목표:** 3D 에디터의 벽-바닥 정렬 문제 완전 해결, 코드 리팩토링, 파노라마 업로드 기능 구현

---

#### 1. 벽-바닥 정렬 문제 완전 해결 (Miter Length 기반 정밀 축소)

**문제 진단:**
*   이전 세션에서 벽 중심선 기준으로 벽을 생성하도록 수정했으나, 바닥이 벽 중심선 위에 그려져 벽 밖으로 0.1m 삐져나오는 문제 지속.
*   사용자가 27시간 이상 이 문제로 고생 중. "바닥이랑 벽이랑 따로놀아"

**근본 원인 분석:**
*   `ShapeGeometry` (바닥) = 2D 평면 (두께 없음)
*   `BoxGeometry` (벽) = 3D 박스 (thickness = 0.2m)
*   벽 중심 = `floorPoints`
*   벽이 중심에서 양쪽으로 0.1m씩 확장
*   **바닥이 `floorPoints` 위에 그려지면 벽 밖으로 0.1m 삐져나옴!**

**시도한 해결책들 (실패):**
1. 중심점 기반 축소 → 불규칙한 다각형에서 모양 왜곡
2. 법선 벡터 평균 기반 축소 → Miter length 보정 없이 코너에서 0.029m 오차 발생

**최종 해결책: Miter Length 기반 정밀 축소**

*   **`src/app/editor/utils/geometryUtils.ts` 생성:**
    *   `calculateSignedArea()`: Shoelace formula로 다각형 winding order 계산
    *   `calculateInnerPolygon()`: **Miter length 기반 정밀 다각형 축소**
        *   각 코너에서 양쪽 변의 법선 벡터 평균 계산
        *   코너 각도에 따라 이동 거리 자동 보정: `miterLength = shrinkAmount / cos(angle)`
        *   45도 코너에서도 정확히 0.1m 수직 거리 유지
    *   `calculateWallNormal()`: 벽 법선 벡터 계산
    *   `calculateWallTransform()`: 벽 변환 정보 계산

*   **테스트 결과:**
    *   변 1: 차이 0.000m ✅
    *   변 2: 차이 0.000m ✅
    *   변 3: 차이 0.000m ✅
    *   변 4: 차이 0.000m ✅
    *   **완벽한 정렬 달성!**

**영향 받은 파일:**
*   **생성:** `src/app/editor/utils/geometryUtils.ts`
*   **수정:** `src/app/editor/hooks/useThreeSetup.ts`

---

#### 2. 3D 에디터 코드 리팩토링 (모듈화)

**문제점:**
*   `useThreeSetup.ts` 파일이 585줄로 비대하고 여러 책임을 가짐
*   조명, 카메라, 바닥, 벽 생성 로직이 한 파일에 혼재

**해결: 관심사 분리 및 모듈화**

*   **생성된 파일들:**
    1. **`src/app/editor/utils/geometryUtils.ts`** (공통 유틸리티)
        *   다각형 계산 관련 순수 함수들
        *   재사용 가능한 geometry 계산 로직

    2. **`src/app/editor/hooks/geometry/createFloorGeometry.ts`** (바닥 생성)
        *   `createFloorGeometry()`: Miter length 기반 정확한 축소
        *   UV 좌표 자동 생성
        *   방 경계 계산

    3. **`src/app/editor/hooks/geometry/createWallGeometry.ts`** (벽 생성)
        *   `createWallMesh()`: 단일 벽 메시 생성
        *   `createWalls()`: 외벽 + 내벽 일괄 생성
        *   법선 벡터 자동 저장 (동적 투명도용)

    4. **`src/app/editor/hooks/scene/setupLighting.ts`** (조명 설정)
        *   `setupLighting()`: 4-light 시스템
        *   Ambient, Main, Fill, Rim 조명
        *   HDR 환경맵 로딩

*   **`useThreeSetup.ts` 리팩토링:**
    *   585줄 → 379줄 (206줄 감소, 35% 축소)
    *   분리된 모듈 import 및 사용
    *   순수 orchestration 역할만 수행

**개선 효과:**
*   ✅ 코드 길이 35% 감소
*   ✅ 각 모듈이 명확한 책임 보유
*   ✅ 재사용성 증가
*   ✅ 테스트 용이성 향상
*   ✅ 유지보수성 대폭 개선

**영향 받은 파일:**
*   **생성:**
    *   `src/app/editor/utils/geometryUtils.ts`
    *   `src/app/editor/hooks/geometry/createFloorGeometry.ts`
    *   `src/app/editor/hooks/geometry/createWallGeometry.ts`
    *   `src/app/editor/hooks/scene/setupLighting.ts`
*   **수정:**
    *   `src/app/editor/hooks/useThreeSetup.ts`

---

#### 3. 파노라마 업로드 시스템 구현

**목표:** 사용자가 360도 파노라마 사진을 업로드하면 자동으로 3D 방 생성

**구현된 기능:**

**1) 파노라마 업로더 UI 컴포넌트**
*   **`src/app/editor/components/PanoramaUploader.tsx` 생성:**
    *   두 가지 업로드 모드:
        1. **파노라마 사진 업로드**: 실제 사용자용 (백엔드 HorizonNet AI 처리)
        2. **JSON 테스트 업로드**: 개발자용 (백엔드 건너뛰기)
    *   업로드 진행 상태 표시
    *   에러 메시지 표시
    *   검증 로직 포함

**2) 백엔드 API 서비스**
*   **`src/app/api/panoramaService.ts` 생성:**
    *   `uploadPanorama()`: 백엔드에 파노라마 전송 및 HorizonNet 처리
    *   `validateHorizonNetData()`: 응답 데이터 유효성 검증 (z0, z1, uv 필드)
    *   타입 안전성 보장

**3) 에디터 통합**
*   **`src/app/editor/page.tsx` 수정:**
    *   앱 시작 시 파노라마 업로드 모달 자동 표시
    *   "파노라마 사진 업로드" 버튼 추가 (화면 상단 중앙)
    *   업로드 완료 시 자동으로 3D 방 생성
    *   모달 닫기 시 도시 뷰로 자동 복귀

**4) 기존 테스트 기능 유지**
*   화면 상단의 `test_1` ~ `test_6` 버튼 유지 (개발자 빠른 테스트용)

**사용자 플로우:**
```
앱 시작
  ↓
파노라마 업로드 모달 자동 표시
  ↓
┌─────────────────────┬──────────────────────┐
│  파노라마 사진 업로드 │  JSON 테스트 업로드    │
│  (실제 사용)         │  (개발/테스트용)       │
└─────────────────────┴──────────────────────┘
  ↓
3D 방 생성!
```

**영향 받은 파일:**
*   **생성:**
    *   `src/app/editor/components/PanoramaUploader.tsx`
    *   `src/app/api/panoramaService.ts`
*   **수정:**
    *   `src/app/editor/page.tsx`

---

#### 4. 더미 테스트 룸 제거 및 UI 정리

**목표:** 5평, 10평 등 더미 방 제거, 파노라마 업로드를 메인 방식으로 전환

**변경 사항:**

*   **`src/data/roomLayouts.json` 수정:**
    *   5평 기본 원룸 제거
    *   10평 투룸 제거
    *   학원 방 제거
    *   파일 내용: `{}` (빈 객체)

*   **`src/app/editor/page.tsx` 수정:**
    *   기존 `RoomSelectionModal` (방 선택) 제거
    *   `PanoramaUploader`가 자동으로 표시되도록 변경
    *   모달 닫기 시 도시 뷰로 복귀 로직 추가

**결과:**
*   사용자는 이제 파노라마 사진이나 JSON만 업로드하여 방 생성
*   더미 데이터 의존성 제거
*   더 간결한 사용자 경험

**영향 받은 파일:**
*   **수정:**
    *   `src/data/roomLayouts.json`
    *   `src/app/editor/page.tsx`

---

#### 5. Scale 조정 기능 확인

**발견:**
*   `src/app/editor/utils/horizonNetConverter.ts`에서 `scale` 값이 `0.03`으로 하드코딩됨
*   이 값은 실제 크기의 **1/33** (33배 축소)
*   방 크기 조절은 `page.tsx`의 3곳에서 가능:
    1. Line 150: 테스트 파일 로더
    2. Line 176: 파노라마 업로드 핸들러
    3. Line 198: JSON 업로드 핸들러

**권장 scale 값:**
*   `1.0` = 실제 크기
*   `0.5` = 절반 크기
*   `0.1` = 10분의 1 크기 (현재의 3.3배)
*   `0.03` = 33분의 1 크기 (현재)

---

**전체 작업 요약:**
*   ✅ 벽-바닥 정렬 문제 완전 해결 (Miter Length 기반, 0.000m 오차)
*   ✅ 3D 에디터 코드 35% 감소 (585줄 → 379줄)
*   ✅ 관심사 분리 및 모듈화 완료
*   ✅ 파노라마 업로드 시스템 구현 (사진 + JSON 테스트)
*   ✅ 더미 테스트 룸 제거 및 UI 정리
*   ✅ Scale 조정 위치 문서화
*   ✅ 사용자 27시간 고생 문제 해결!

---

### 2025년 11월 14일 작업 요약 (세션 2) - 리뷰 페이지 피그마 디자인 적용 및 API 연동

**목표:** 리뷰 페이지에 피그마 디자인 UI 적용, Mock 데이터 제거 및 백엔드 API 완전 연동

---

#### 1. 피그마 디자인 UI를 메인 프로젝트로 통합

**배경:**
*   `src/app/review_test` 폴더에 피그마에서 받은 리뷰 페이지 디자인이 있었음
*   1756줄의 거대한 단일 파일로 구성
*   Mock 데이터로만 동작 (REVIEWS 배열 30개)

**작업 내용:**
1. **SSoKCard 컴포넌트 생성**
   *   `src/components/SSoKCard.tsx` 생성
   *   기존 shadcn/ui Card 컴포넌트를 래핑한 alias

2. **ReviewPage 복사 및 import 경로 수정**
   *   `review_test/src/pages/ReviewPage.tsx` → `src/app/review/page.tsx`
   *   `'use client'` 추가
   *   상대 경로 → 절대 경로 (`@/components/SSoKCard`)
   *   SSoKButton, SSoKBadge import 제거 (미사용)

3. **빌드 성공**
   *   번들 크기: 21kB
   *   에러 없이 컴파일 완료

**영향 받은 파일:**
*   **생성:** `src/components/SSoKCard.tsx`
*   **수정:** `src/app/review/page.tsx` (피그마 디자인으로 교체)
*   **백업:** `src/app/review/page.tsx.old`, `page.tsx.backup`

---

#### 2. 백엔드 Review 엔티티 필드 확장

**문제:**
*   피그마 UI에서 필요한 필드들이 백엔드 DB에 없음:
    *   `helpfulCount` - 도움돼요 카운트
    *   `keywords` - 키워드 리스트
    *   `region` - 지역
    *   `serviceType` - 이사 종류
    *   `partnerName` - 업체명
    *   `reviewerName` - 리뷰 작성자 이름
    *   `helpfulUserIds` - 도움돼요 누른 사용자 목록

**해결:**
*   **`Review.java` 엔티티 업데이트:**
    ```java
    // ✅ UI에서 필요한 추가 필드들
    private String reviewerName;      // 리뷰 작성자 이름
    private String partnerName;       // 파트너(업체) 이름
    private String region;            // 지역
    private String serviceType;       // 이사 종류
    private List<String> keywords;    // 키워드 리스트
    private int helpfulCount;         // "도움돼요" 카운트
    private Set<String> helpfulUserIds; // "도움돼요" 누른 사용자 ID Set
    ```

*   **프론트엔드 `ReviewResponse` 타입 업데이트:**
    ```typescript
    export interface ReviewResponse {
      reviewId: string;
      reviewerName: string;
      createdAt: string;
      projectName: string;
      content: string;
      rating: number;
      imageUrls?: string[];

      // ✅ 추가 필드들
      partnerName?: string;
      vendorId?: string;
      region?: string;
      serviceType?: string;
      keywords?: string[];
      helpfulCount?: number;
    }
    ```

**영향 받은 파일:**
*   **수정:** `ssok_back/src/main/java/com/ssok/movequote/ssok/domain/Review.java`
*   **수정:** `src/types/index.ts`

---

#### 3. 리뷰 페이지 코드 리팩토링 (1756줄 → 컴포넌트 분리)

**문제:**
*   단일 파일 1756줄로 유지보수 어려움
*   모든 로직이 한 파일에 혼재

**해결: 컴포넌트 모듈화**

1. **`ReviewCardNew.tsx` (224줄)**
   *   개별 리뷰 카드 UI
   *   날짜 포맷팅 (ISO → YYYY.MM.DD)
   *   사용자 아바타 이니셜 생성
   *   이미지 레이아웃 (1개/2개/3개 이상)
   *   업체명, 서비스타입, 지역 표시
   *   도움돼요 버튼

2. **`ReviewFilterBar.tsx` (317줄)**
   *   필터 & 정렬 UI
   *   모바일/데스크톱 반응형 레이아웃
   *   지역, 이사종류 필터 버튼
   *   추천순/평점순/최신순 정렬

3. **`page.tsx` (346줄)** - 메인 페이지
   *   API 연동 로직
   *   상태 관리
   *   필터링 & 정렬 로직
   *   페이지네이션

**결과:**
*   번들 크기: 21kB → 6.15kB (70% 감소!) 🚀
*   코드 가독성 대폭 향상
*   재사용 가능한 컴포넌트

**영향 받은 파일:**
*   **생성:**
    *   `src/app/review/components/ReviewCardNew.tsx`
    *   `src/app/review/components/ReviewFilterBar.tsx`
*   **수정:** `src/app/review/page.tsx`

---

#### 4. Mock 데이터 제거 및 실제 API 연동

**변경 사항:**

**Before (Mock):**
```typescript
const REVIEWS = [
  { id: 'R001', userName: '김민수', ... },
  { id: 'R002', userName: '이지은', ... },
  // ... 30개
];
```

**After (API):**
```typescript
const [reviews, setReviews] = useState<ReviewResponse[]>([]);

const loadReviews = async () => {
  const data = await getAllReviews();
  setReviews(data);
};
```

**구현된 기능:**
*   ✅ 전체 리뷰 목록 조회 (`GET /api/v1/reviews/all`)
*   ✅ 키워드 필터링 (review.keywords 기반)
*   ✅ 지역 필터링 (review.region 기반)
*   ✅ 서비스 타입 필터링 (review.serviceType 기반)
*   ✅ 정렬 (추천순: helpfulCount, 평점순: rating, 최신순: createdAt)

**영향 받은 파일:**
*   **수정:** `src/app/review/page.tsx`

---

#### 5. ReviewFormModal 컴포넌트 업데이트

**목표:** 리뷰 작성 시 새로 추가된 필드들을 입력받을 수 있도록 UI 확장

**추가된 입력 필드:**

1. **지역 입력** (선택)
   ```typescript
   <input placeholder="예: 서울 강남구" />
   ```

2. **이사 종류 선택** (선택)
   ```typescript
   <select>
     <option>포장이사</option>
     <option>일반이사</option>
     <option>원룸이사</option>
     <option>사무실이사</option>
     <option>보관이사</option>
   </select>
   ```

3. **키워드 선택** (선택, 최대 3개)
   ```typescript
   const availableKeywords = [
     '친절함', '꼼꼼함', '전문성', '가성비',
     '빠른처리', '안전성', '시간엄수', '효율성',
     '책임감', '체계적'
   ];
   ```
   *   클릭 토글 방식
   *   3개 초과 선택 불가 (UI 비활성화)

**폼 제출 로직:**
```typescript
onSubmit({
  partnerId,
  rating,
  comment,
  region: region.trim() || undefined,
  serviceType: serviceType || undefined,
  keywords: selectedKeywords.length > 0 ? selectedKeywords : undefined,
});
```

**영향 받은 파일:**
*   **수정:** `src/app/review/components/ReviewFormModal.tsx`
*   **수정:** `src/types/index.ts` (ReviewSaveRequest에 필드 추가)

---

#### 6. 도움돼요 기능 구현 (이미 완성되어 있었음!)

**확인된 내용:**
*   백엔드에 이미 완벽하게 구현되어 있었음
*   Controller, Service, DTO 모두 준비됨

**API 엔드포인트:**
```java
@PostMapping("/{reviewId}/toggle-helpful")
public ResponseEntity<HelpfulToggleResponse> toggleHelpful(
    @PathVariable String reviewId,
    @AuthenticationPrincipal User user) {

    HelpfulToggleResponse response = reviewService.toggleHelpful(reviewId, user.getId());
    return ResponseEntity.ok(response);
}
```

**Service 로직:**
```java
@Transactional
public HelpfulToggleResponse toggleHelpful(String reviewId, String userId) {
    Review review = reviewRepository.findById(reviewId).orElseThrow(...);

    if (review.getHelpfulUserIds() == null) {
        review.setHelpfulUserIds(new HashSet<>());
    }

    boolean isHelpfulClicked;
    if (review.getHelpfulUserIds().contains(userId)) {
        // 취소
        review.getHelpfulUserIds().remove(userId);
        review.setHelpfulCount(review.getHelpfulCount() - 1);
        isHelpfulClicked = false;
    } else {
        // 추가
        review.getHelpfulUserIds().add(userId);
        review.setHelpfulCount(review.getHelpfulCount() + 1);
        isHelpfulClicked = true;
    }

    reviewRepository.save(review);
    return new HelpfulToggleResponse(review.getHelpfulCount(), isHelpfulClicked);
}
```

**프론트엔드 연동:**
```typescript
const handleHelpfulClick = async (reviewId: string) => {
  const response = await toggleHelpfulStatus(reviewId);
  // UI 업데이트
};
```

**영향 받은 파일:**
*   **확인:** `ReviewController.java`, `ReviewService.java`, `HelpfulToggleResponse.java`
*   **추가:** `src/app/api/reviewService.ts` (`toggleHelpfulStatus` 함수)

---

#### 7. 키워드 통계 API 구현

**목표:** Mock 키워드 데이터를 실제 DB 기반 통계로 교체

**Before (Mock):**
```typescript
const STATS = {
  topKeywords: [
    { keyword: '친절함', count: 542 },  // ← 가짜!
    { keyword: '꼼꼼함', count: 487 },
    ...
  ]
};
```

**After (API):**

1. **DTO 생성:**
```java
// KeywordStatResponse.java
public class KeywordStatResponse {
    private String keyword;
    private int count;
}
```

2. **Service 메서드:**
```java
public List<KeywordStatResponse> getTopKeywords(int limit) {
    List<Review> reviews = reviewRepository.findAll();

    Map<String, Integer> keywordCount = new HashMap<>();
    for (Review review : reviews) {
        if (review.getKeywords() != null) {
            for (String keyword : review.getKeywords()) {
                keywordCount.put(keyword, keywordCount.getOrDefault(keyword, 0) + 1);
            }
        }
    }

    return keywordCount.entrySet().stream()
        .sorted((a, b) -> b.getValue().compareTo(a.getValue()))
        .limit(limit)
        .map(entry -> new KeywordStatResponse(entry.getKey(), entry.getValue()))
        .collect(Collectors.toList());
}
```

3. **Controller 엔드포인트:**
```java
@GetMapping("/keywords/top")
public ResponseEntity<List<KeywordStatResponse>> getTopKeywords(
    @RequestParam(defaultValue = "6") int limit) {

    List<KeywordStatResponse> keywords = reviewService.getTopKeywords(limit);
    return ResponseEntity.ok(keywords);
}
```

4. **프론트엔드 API 호출:**
```typescript
export async function getTopKeywords(limit: number = 6): Promise<KeywordStat[]> {
  const response = await api.get<KeywordStat[]>(`/reviews/keywords/top?limit=${limit}`);
  return response.data;
}

// 사용
const [topKeywords, setTopKeywords] = useState<KeywordStat[]>([]);
const data = await getTopKeywords(6);
setTopKeywords(data);
```

**결과:**
*   진짜 리뷰 데이터 기반 통계
*   리뷰가 쌓일수록 자동으로 업데이트
*   Mock 데이터 완전 제거

**영향 받은 파일:**
*   **생성:** `ssok_back/.../dto/KeywordStatResponse.java`
*   **수정:** `ReviewService.java`, `ReviewController.java`
*   **수정:** `src/app/api/reviewService.ts`
*   **수정:** `src/app/review/page.tsx`

---

**전체 작업 요약 (세션 2):**
*   ✅ 피그마 디자인 UI 메인 프로젝트 통합
*   ✅ 백엔드 Review 엔티티 필드 확장 (6개 필드 추가)
*   ✅ 리뷰 페이지 코드 70% 감소 (21kB → 6.15kB)
*   ✅ Mock 데이터 완전 제거 및 실제 API 연동
*   ✅ ReviewFormModal 확장 (지역, 이사종류, 키워드 입력)
*   ✅ 도움돼요 기능 확인 및 프론트엔드 연동
*   ✅ 키워드 통계 API 구현 (실제 데이터 기반)
*   ✅ 리뷰 페이지 100% 실제 데이터로 동작!

---

### 2025년 11월 4일 작업 요약

**목표:** 견적 요청 기능의 프론트엔드-백엔드 연동을 완료하고, 파트너 목록이 실제 데이터로 동작하도록 구현

**1. 견적 요청 폼 (프론트엔드 `src/app/request`) 연동 및 기능 개선**

*   **문제점:** 백엔드 `EstimateRequestSaveRequest` DTO가 `requestMethod` 및 `designatedVendorIds` 필드를 필수로 요구했으나, 프론트엔드 `EstimateRequest` 타입에 해당 필드가 없었음.
*   **해결:**
    *   `src/types/request.ts`의 `EstimateRequest` 인터페이스에 `requestMethod`와 `designatedVendorIds` 필드 추가.
    *   `src/app/request/components/PersonalInfoForm.tsx` 수정:
        *   폼 내부에 '견적 방식 선택' (역경매/업체 지정) UI 및 로직 추가.
        *   '업체 지정' 선택 시 파트너 목록을 검색하여 선택할 수 있는 검색 기능 추가.
        *   폼 제출 후 리다이렉트 경로를 `/resultList`로 변경.
        *   더미 데이터와 실제 API 사용을 쉽게 전환할 수 있는 `USE_MOCK_DATA` 플래그 추가.
    *   **버그 수정:** 2단계에서 3단계로 넘어갈 때 폼이 조기 제출되는 버그 수정 (`handleNext` 함수에 `e.preventDefault()` 추가 및 `onClick` 핸들러 수정).
    *   불필요해진 `src/app/request/selectmethod/page.tsx` 및 `src/app/request/selectvendors/page.tsx` 파일 삭제.

**2. 파트너 생성 로직 (백엔드 `UserService`) 구현**

*   **문제점:** 업체 회원가입 시 `User` 객체만 생성되고, `Partner` 객체는 생성되지 않아 파트너 목록에 노출되지 않았음.
*   **해결:**
    *   `C:\workspace\ssok\ssok_back\src\main\java\com\ssok\movequote\ssok\service\UserService.java` 파일 수정:
        *   `Partner` 도메인 및 `PartnerRepository` import 추가.
        *   `UserService`에 `PartnerRepository` 주입.
        *   `signUp` 메서드 내에 `User` 저장 후, 역할이 `VENDOR`일 경우 `Partner` 객체를 생성하고 `partnerRepository`를 통해 저장하는 로직 추가.
        *   `Partner` 객체 생성 시 `services` 필드를 `new ArrayList<>()`로, `isVerified` 필드를 `false`로 명시적으로 초기화하여 데이터 저장 오류 방지.

**3. 파트너 목록 페이지 (프론트엔드 `src/app/partners`) 실제 데이터 연동**

*   **문제점:** `src/app/partners/page.tsx`가 더미 데이터(`PARTNERS_DATA`)를 사용하고 있었음.
*   **해결:**
    *   `src/app/partners/page.tsx` 파일 수정:
        *   `PARTNERS_DATA` 더미 데이터 import 제거.
        *   `getPartnerList` API를 호출하여 실제 파트너 데이터를 가져오도록 `useEffect` 로직 추가.
        *   데이터 로딩 중 및 에러 발생 시 사용자에게 적절한 UI를 표시하도록 `isLoading`, `error` 상태 관리 로직 추가.

### 2025년 11월 12일 작업 요약

**목표:** `request` 페이지의 복잡성 감소 및 유지보수성 향상을 위한 구조 리팩토링

**1. 문제 진단**
*   `src/app/request/page.tsx` 파일이 500줄을 초과하며, 다단계 폼의 모든 상태(State), 데이터 로직, 유효성 검사, UI 렌더링 책임을 모두 가지고 있어 복잡성이 매우 높았음.
*   상태와 함수들이 하위 컴포넌트로 여러 단계에 걸쳐 전달되는 'Prop Drilling' 문제가 발생하여 코드 추적 및 수정이 어려웠음.

**2. 해결: React Context를 이용한 상태 관리 중앙화**
*   **`RequestFormContext.tsx` 생성:**
    *   `src/app/request/context/RequestFormContext.tsx` 파일을 새로 생성하여 다단계 폼 관련 로직을 중앙에서 관리하도록 함.
    *   기존 `page.tsx`에 있던 `formData`, `currentStep` 상태와 `handleInputChange`, `handleNext`, `handleSubmit` 등 모든 관련 함수 및 데이터 로딩 로직을 `RequestFormProvider` 컴포넌트로 이전함.
    *   컴포넌트들이 Context에 쉽게 접근할 수 있도록 `useRequestForm` 커스텀 훅을 제공함.

*   **`page.tsx` 리팩토링:**
    *   `RequestFormProvider`로 전체 `QuoteRequestForm` 컴포넌트를 감싸도록 구조 변경.
    *   Context로 이전된 모든 상태와 로직을 제거하여 `page.tsx`를 순수 UI 구조 및 모달 상태 관리 역할로 단순화함.
    *   `useRequestForm` 훅을 사용하여 Context로부터 `currentStep` 등의 필요한 데이터만 가져와 UI를 렌더링하도록 수정.

*   **하위 컴포넌트 (Steps, Modals) 리팩토링:**
    *   `Step1Layout`, `Step2MoveInfo`, `Step3Details`, `Step4Method`, `Step5Contact` 컴포넌트들이 더 이상 props를 통해 데이터나 함수를 받지 않도록 수정.
    *   대신 `useRequestForm` 훅을 호출하여 필요한 `formData` 상태와 핸들러 함수를 Context에서 직접 가져와 사용하도록 변경.
    *   `ConfirmModal` 컴포넌트 또한 `useRequestForm` 훅을 사용해 폼 데이터를 표시하도록 수정하여 props 의존성을 제거.

**3. 기대 효과**
*   **관심사 분리:** UI 렌더링(Page)과 비즈니스 로직(Context)이 명확하게 분리됨.
*   **유지보수성 향상:** 특정 단계의 로직을 수정할 때 해당 컴포넌트와 Context만 확인하면 되므로 수정이 용이하고 실수를 줄일 수 있음.
*   **코드 가독성 및 재사용성 증가:** `page.tsx` 코드가 대폭 간소화되고, 각 Step 컴포넌트의 독립성이 높아짐.

**4. 영향 받은 파일 목록**
*   **생성:** `src/app/request/context/RequestFormContext.tsx`
*   **수정:**
    *   `src/app/request/page.tsx`
    *   `src/app/request/components/steps/Step1Layout.tsx`
    *   `src/app/request/components/steps/Step2MoveInfo.tsx`
    *   `src/app/request/components/steps/Step3Details.tsx`
    *   `src/app/request/components/steps/Step4Method.tsx`
    *   `src/app/request/components/steps/Step5Contact.tsx`
    *   `src/app/request/components/modals/ConfirmModal.tsx`

---

### 2025년 11월 12일 버그 수정 요약

**목표:** `debug.txt`에 보고된 TypeScript 오류 해결 및 데이터 일관성 확보

**1. 문제 진단**
*   `ConfirmModal.tsx` 및 `Step4Method.tsx`에서 `LayoutResponse` 및 `Partner` 타입의 속성 이름이 실제 타입 정의와 일치하지 않아 TypeScript 오류 발생.
    *   `LayoutResponse` 타입은 `id`와 `name` 속성을 사용하지만, 코드에서는 `layoutId`와 `layoutName`으로 접근 시도.
    *   `Partner` 타입은 `id`와 `name`, `rating`, `reviewCount` 속성을 사용하지만, 코드에서는 `partnerId`, `partnerName`, `avgRating`, `reviewCnt` 등으로 접근 시도.

**2. 해결**
*   **`src/app/request/components/modals/ConfirmModal.tsx` 수정:**
    *   `MOCK_3D_LAYOUTS` 배열의 객체 속성 이름을 `id`와 `name`으로 변경하여 `LayoutResponse` 타입과 일치시킴.
    *   `selectedLayout.layoutName` 접근을 `selectedLayout.name`으로 변경.
    *   파트너 정보 접근 시 `partnerId` 대신 `id`, `partnerName` 대신 `name` 속성을 사용하도록 수정.
*   **`src/app/request/components/steps/Step4Method.tsx` 수정:**
    *   파트너 정보 접근 시 `partnerId` 대신 `id`, `partnerName` 대신 `name` 속성을 사용하도록 수정.
    *   파트너 평점(`avgRating` -> `rating`) 및 리뷰 수(`reviewCnt` -> `reviewCount`) 속성 이름을 `Partner` 타입 정의에 맞게 수정.

**3. 기대 효과**
*   TypeScript 컴파일 오류 해결 및 코드 안정성 향상.
*   데이터 모델과 UI 컴포넌트 간의 일관성 유지.

**4. 영향 받은 파일 목록**
*   `src/app/request/components/modals/ConfirmModal.tsx`
*   `src/app/request/components/steps/Step4Method.tsx`

---

### 2025년 11월 13일 작업 요약

**목표:** 견적 결과 페이지 및 파트너 목록 페이지에 Figma 디자인 UI 적용 및 백엔드 연동 완료

#### 1. 견적 결과 페이지 (`/result/[id]`) 구현

**문제점:**
*   기존 `/result/[id]` 페이지는 요청 정보만 표시하고 업체들의 견적(Quote) 정보를 보여주지 못함.
*   새로운 Figma 디자인 (`resultList_test` 폴더)이 제공되었으나 적용되지 않음.

**해결:**

*   **백엔드 API 구현:**
    *   `QuoteResponse.java` DTO 생성: Quote, Partner, User(Vendor) 정보를 결합한 응답 모델.
    *   `EstimateRequestService.java`에 `getQuotesForRequest()` 메서드 추가: 특정 견적 요청에 대한 모든 견적 정보를 조회하고 DTO로 변환.
    *   `EstimateRequestController.java`에 `GET /api/v1/estimates/{id}/quotes` 엔드포인트 추가.

*   **프론트엔드 구현:**
    *   `src/types/request.ts`에 `QuoteResponse` 인터페이스 추가.
    *   `src/app/api/requestService.ts`에 `getQuotesForRequest()` API 함수 추가.
    *   **컴포넌트 기반 아키텍처로 견적 결과 페이지 구현:**
        *   `src/app/result/components/quotes/` 폴더 생성 및 다음 컴포넌트들 개발:
            *   `PageHeader.tsx`: 페이지 헤더 및 상태 배지
            *   `RequestInfoSection.tsx`: 견적 요청 정보 카드
            *   `QuoteStatsCards.tsx`: 견적 통계 카드 (견적 수, 최저가, 최고평점)
            *   `QuoteSortBar.tsx`: 정렬 버튼
            *   `QuoteCard.tsx`: 개별 견적 카드
            *   `QuoteList.tsx`: 견적 카드 리스트 컨테이너
            *   `QuoteDetailPanel.tsx`: 견적 상세 슬라이딩 패널
        *   `src/app/result/[id]/page.tsx` 전면 재작성: 위 컴포넌트들을 조합하여 견적 결과 UI 구성.

*   **디자인 시스템 적용:**
    *   사용자 제공 디자인 컨셉 적용:
        *   배경색: `#F8FAFC`
        *   핵심 텍스트: `#1E293B`
        *   보조 텍스트: `#64748B`
        *   Primary 버튼: `#6366F1`
        *   테두리: `#A3B3C1`
        *   모서리: `rounded-xl`
    *   모든 견적 결과 컴포넌트에 위 색상 및 스타일 적용.
    *   반응형 디자인 구현 (모바일/데스크톱).
    *   AUCTION/DIRECT 선택 버튼을 결과 상세 페이지에서 제거.

*   **Favicon 오류 수정:**
    *   손상된 `src/app/favicon.ico` 파일 삭제.
    *   `src/app/icon.tsx` 생성: Next.js의 동적 아이콘 생성 기능 사용하여 "S" 로고 아이콘 생성.
    *   `src/app/layout.tsx`의 metadata에 `icons` 설정 추가.

**결과:**
*   견적 결과 페이지가 Figma 디자인대로 구현되어 업체 견적 정보를 시각적으로 표시.
*   백엔드 API와 완전히 연동되어 실제 데이터 사용.
*   디자인 시스템이 일관되게 적용됨.

**영향 받은 파일:**
*   **생성 (백엔드):**
    *   `ssok_back/src/main/java/.../dto/QuoteResponse.java`
*   **수정 (백엔드):**
    *   `ssok_back/src/main/java/.../service/EstimateRequestService.java`
    *   `ssok_back/src/main/java/.../controller/EstimateRequestController.java`
*   **생성 (프론트엔드):**
    *   `src/app/result/components/quotes/PageHeader.tsx`
    *   `src/app/result/components/quotes/RequestInfoSection.tsx`
    *   `src/app/result/components/quotes/QuoteStatsCards.tsx`
    *   `src/app/result/components/quotes/QuoteSortBar.tsx`
    *   `src/app/result/components/quotes/QuoteCard.tsx`
    *   `src/app/result/components/quotes/QuoteList.tsx`
    *   `src/app/result/components/quotes/QuoteDetailPanel.tsx`
    *   `src/app/icon.tsx`
*   **수정 (프론트엔드):**
    *   `src/types/request.ts`
    *   `src/app/api/requestService.ts`
    *   `src/app/result/[id]/page.tsx`
    *   `src/app/layout.tsx`

---

#### 2. 파트너 목록 페이지 (`/partners`) Figma UI 적용 및 리팩토링

**문제점:**
*   기존 `/partners` 페이지가 간단한 UI를 사용.
*   새로운 Figma 디자인 (`partners_test` 폴더)이 제공되었으나 적용되지 않음.
*   `page.tsx` 파일이 1,300줄 이상으로 비대하고 유지보수가 어려움.

**해결:**

*   **SSoK 디자인 시스템 컴포넌트 업데이트:**
    *   `src/components/design-system/SSoKButton.tsx`: 패딩을 `px-6 py-3`에서 `px-4 py-2.5`로 변경하여 Figma 디자인과 일치.
    *   `src/components/design-system/SSoKCard.tsx`: 이미 Figma 버전과 동일 확인.
    *   `src/components/design-system/SSoKBadge.tsx`: 신규 생성 (배지 컴포넌트).

*   **Figma UI 100% 적용:**
    *   `partners_test/src/pages/PartnerList.tsx`의 전체 UI 코드를 `/partners/page.tsx`로 복사.
    *   Import 경로를 `@/components/design-system/SSoK*`로 수정.
    *   `'use client'` 디렉티브 추가.

*   **백엔드 API 연동:**
    *   Mock 데이터(30개 파트너) 제거.
    *   `getPartnerList()` API 호출 추가.
    *   **데이터 매핑 함수 `convertToUIPartner()` 생성:**
        *   백엔드 `Partner` 타입을 Figma UI에 필요한 `UIPartner` 타입으로 변환.
        *   서비스 종류에 따라 로고 이모지 자동 매핑.
        *   평점 및 리뷰 수 기반으로 배지(인증, HOT, TOP) 자동 추론.
    *   **API 응답 구조 처리:**
        *   `src/app/api/requestService.ts`의 `getPartnerList()` 함수 수정:
            *   백엔드가 배열 또는 `{ partners: [...] }` 객체 형태로 응답할 수 있도록 처리.
            *   항상 배열을 반환하도록 보장.

*   **리팩토링 (코드 구조 개선):**
    *   **상수 분리:**
        *   `src/app/partners/constants/partnerConstants.ts` 생성.
        *   `REGIONS`, `SERVICE_TYPES`, `SERVICE_DATA`, `REGION_DATA` 상수를 별도 파일로 분리 (85줄).
    *   **컴포넌트 분리:**
        *   `src/app/partners/components/PartnerListHeader.tsx` 생성: 페이지 헤더.
        *   `src/app/partners/components/SearchBar.tsx` 생성: 검색바.
    *   **Mock 데이터 완전 삭제:**
        *   `page.tsx`에 남아있던 30개 파트너 Mock 데이터 (482줄) 삭제.
    *   **최종 결과:**
        *   `page.tsx`: 1,300줄+ → 767줄 (533줄 감소, 41% 감소)

**결과:**
*   파트너 목록 페이지가 Figma 디자인대로 구현됨.
*   백엔드 API와 완전히 연동되어 실제 데이터 사용.
*   반응형 디자인 (모바일 바텀시트, 데스크톱 드롭다운).
*   지역/서비스 필터링, 정렬 (추천순/평점순/리뷰순/최신순), 페이지네이션 기능 구현.
*   코드 구조가 개선되어 유지보수성 향상.

**영향 받은 파일:**
*   **생성:**
    *   `src/components/design-system/SSoKBadge.tsx`
    *   `src/app/partners/constants/partnerConstants.ts`
    *   `src/app/partners/components/PartnerListHeader.tsx`
    *   `src/app/partners/components/SearchBar.tsx`
*   **수정:**
    *   `src/components/design-system/SSoKButton.tsx`
    *   `src/app/partners/page.tsx` (전면 재작성)
    *   `src/app/api/requestService.ts` (getPartnerList 함수 개선)

---

**전체 작업 요약:**
*   ✅ 견적 결과 페이지 Figma UI 적용 및 백엔드 연동 완료
*   ✅ 파트너 목록 페이지 Figma UI 적용 및 백엔드 연동 완료
*   ✅ 디자인 시스템 컴포넌트 업데이트 및 통합
*   ✅ 코드 리팩토링으로 유지보수성 향상 (partners 페이지 533줄 감소)
*   ✅ Favicon 오류 수정
*   ✅ API 응답 구조 처리 개선
*   ✅ 모든 변경사항 빌드 성공 확인

### 2025년 11월 14일 작업 요약 (리뷰 '도움돼요' 기능 구현)

**목표:** 중단되었던 리뷰 '도움돼요' 기능 구현을 백엔드부터 프론트엔드까지 완전히 마무리

**1. 백엔드 `Review` 엔티티 업데이트**

*   **문제점:** `Review` 엔티티에 `helpfulCount` 필드는 있었으나, 어떤 사용자가 '도움돼요'를 눌렀는지 추적하는 메커니즘이 없어 중복 클릭 및 정확한 카운트 관리가 어려웠습니다.
*   **해결:**
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/domain/Review.java` 파일에 `private Set<String> helpfulUserIds;` 필드를 추가하여 '도움돼요'를 누른 사용자 ID를 추적할 수 있도록 했습니다.
    *   `java.util.Set` 임포트를 추가했습니다.

**2. 백엔드 `ReviewService`에 '도움돼요' 로직 구현**

*   **문제점:** '도움돼요' 상태를 토글하고 `helpfulCount`를 업데이트하는 비즈니스 로직이 없었습니다.
*   **해결:**
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/dto/HelpfulToggleResponse.java` DTO를 새로 생성하여 '도움돼요' 토글 후 반환될 `helpfulCount`와 `isHelpfulClicked` 상태를 정의했습니다.
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/service/ReviewService.java` 파일에 `toggleHelpful` 메서드를 추가했습니다. 이 메서드는 `reviewId`와 `userId`를 받아 `helpfulUserIds`를 기반으로 `helpfulCount`를 증감시키고, `HelpfulToggleResponse`를 반환합니다.
    *   `HelpfulToggleResponse` DTO와 `java.util.HashSet` 임포트를 추가했습니다.

**3. 백엔드 `ReviewController`에 '도움돼요' API 엔드포인트 추가**

*   **문제점:** 프론트엔드에서 '도움돼요' 요청을 보낼 수 있는 API 엔드포인트가 없었습니다.
*   **해결:**
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/controller/ReviewController.java` 파일에 `POST /api/v1/reviews/{reviewId}/toggle-helpful` 엔드포인트를 추가했습니다.
    *   이 엔드포인트는 `ReviewService`의 `toggleHelpful` 메서드를 호출하고 그 결과를 `HelpfulToggleResponse` 형태로 반환합니다.
    *   `HelpfulToggleResponse` 임포트를 추가했습니다.

**4. 프론트엔드 `src/types/index.ts` 업데이트**

*   **문제점:** 백엔드 `HelpfulToggleResponse` DTO에 대응하는 프론트엔드 타입 정의가 없었습니다.
*   **해결:**
    *   `src/types/index.ts` 파일에 `HelpfulToggleResponse` 인터페이스를 추가했습니다.

**5. 프론트엔드 `src/app/api/reviewService.ts`에 '도움돼요' API 함수 추가**

*   **문제점:** 프론트엔드에서 백엔드의 '도움돼요' API를 호출할 수 있는 서비스 함수가 없었습니다.
*   **해결:**
    *   `src/app/api/reviewService.ts` 파일에 `toggleHelpfulStatus` 함수를 추가했습니다. 이 함수는 `POST /api/v1/reviews/{reviewId}/toggle-helpful` 엔드포인트를 호출하고 `HelpfulToggleResponse`를 반환합니다.
    *   `HelpfulToggleResponse` 임포트를 추가했습니다.

**6. 프론트엔드 `src/app/review/page.tsx`와 백엔드 API 연동**

*   **문제점:** `ReviewCardNew` 컴포넌트의 '도움돼요' 버튼 클릭 시 백엔드 API와 연동되지 않았고, `helpful` prop이 `ReviewResponse`의 `helpfulCount`와 불일치했습니다.
*   **해결:**
    *   `src/app/review/page.tsx` 파일에 `toggleHelpfulStatus` 함수를 임포트했습니다.
    *   `handleHelpfulClick` 함수를 비동기 함수로 수정하고, `toggleHelpfulStatus` API를 호출하여 백엔드와 연동하도록 했습니다.
    *   API 응답(`HelpfulToggleResponse`)을 기반으로 `helpfulClickedSet` 상태와 `reviews` 상태 내의 `helpfulCount`를 업데이트하도록 로직을 수정하여 프론트엔드와 백엔드 간의 데이터 일관성을 확보했습니다.
    *   `ReviewCardNew` 컴포넌트에서 `helpful` prop을 제거하고 `review.helpfulCount || 0`을 직접 사용하도록 변경했습니다.
    *   `ReviewCardNew` 컴포넌트의 '도움돼요' 버튼 `onClick` 핸들러를 수정하여 `e.stopPropagation()`과 함께 `onHelpfulClick()`을 호출하도록 했습니다.

**7. 영향 받은 파일 목록**

*   **생성:**
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/dto/HelpfulToggleResponse.java`
*   **수정:**
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/domain/Review.java`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/service/ReviewService.java`
    *   `ssok_back/src/main/java/com/ssok/movequote/ssok/controller/ReviewController.java`
    *   `src/types/index.ts`
    *   `src/app/api/reviewService.ts`
    *   `src/app/review/page.tsx`
    *   `src/app/review/components/ReviewCardNew.tsx`

**8. 기대 효과**

*   리뷰 '도움돼요' 기능이 백엔드와 프론트엔드 모두에서 완벽하게 구현되어 정상 작동합니다.
*   사용자는 리뷰에 '도움돼요'를 누르거나 취소할 수 있으며, 그 결과가 실시간으로 반영됩니다.
*   데이터 일관성이 유지되며, 중복 클릭 등의 문제가 방지됩니다.

### 2025년 11월 14일 작업 요약 (리뷰 필터링 및 정렬 UI 통합)

**목표:** `review_test` 폴더의 완성된 필터링 및 정렬 로직과 UI를 메인 `review` 페이지에 통합

**1. 리뷰 필터링 및 정렬 로직 이전**

*   **문제점:** `src/app/review/page.tsx`의 필터링 로직은 '키워드', '지역', '이사 종류' 필터가 미구현 상태였고, 정렬 로직은 '추천순'이 누락되어 있었습니다.
*   **해결:**
    *   `review_test/src/pages/ReviewPage.tsx`에 구현되어 있던 완성된 필터링 로직을 `src/app/review/page.tsx`의 `filteredReviews` 함수에 적용했습니다. 이제 `selectedKeyword`, `selectedRegion`, `selectedServiceType` 상태에 따라 리뷰 목록이 정확히 필터링됩니다.
    *   `review_test`의 정렬 로직을 `src/app/review/page.tsx`의 `sortedReviews` 함수에 적용했습니다. '추천순' 정렬은 `ReviewResponse`의 `helpfulCount` 필드를 기준으로 동작하도록 구현했습니다.

**2. 필터 모달 UI 및 관련 로직 통합**

*   **문제점:** `src/app/review/page.tsx`는 필터 버튼만 가지고 있었고, 지역 및 이사 종류를 선택할 수 있는 모달 UI와 이를 제어하는 상태 및 데이터가 없었습니다.
*   **해결:**
    *   `lucide-react`에서 `MapPin`, `Package`, `Globe`, `Building2`, `Mountain`, `Waves`, `Search`, `X` 등 모달 UI에 필요한 아이콘들을 추가로 임포트했습니다.
    *   `review_test/src/pages/ReviewPage.tsx`에 정의되어 있던 `tempSelectedCity`, `tempSelectedDistrict`, `regionSearchQuery`와 같은 모달 제어 상태 변수들을 `src/app/review/page.tsx`에 추가했습니다.
    *   지역 데이터(`regionData`)와 이사 종류 상세 데이터(`serviceTypeDetails`) 객체를 `src/app/review/page.tsx`에 통합하여 모달의 내용을 동적으로 구성할 수 있도록 했습니다.
    *   `review_test`에서 가져온 지역 필터 모달과 이사 종류 필터 모달의 JSX를 `src/app/review/page.tsx`의 `return` 문 내에 추가했습니다. 이 모달들은 `isRegionModalOpen` 및 `isServiceModalOpen` 상태에 따라 표시됩니다.

**3. 영향 받은 파일 목록**

*   **수정:**
    *   `src/app/review/page.tsx`

**4. 기대 효과**

*   리뷰 페이지의 필터링 및 정렬 기능이 백엔드 데이터와 연동되어 완벽하게 작동합니다.
*   사용자는 지역, 이사 종류, 키워드, 평점, 추천수, 최신순 등 다양한 기준으로 리뷰를 탐색할 수 있습니다.
*   `review_test`에서 검증된 UI/UX를 메인 프로젝트에 성공적으로 통합했습니다.

---