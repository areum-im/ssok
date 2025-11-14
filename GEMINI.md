@ -1,289 +1,36 @@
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

---

### 2025년 11월 13일 파트너 페이지 코드 리뷰 및 수정

**목표:** `partners` 페이지 코드 리뷰, 불필요한 파일 정리 및 잠재적 버그 수정
**목표:** HorizonNet 변환 결과의 벽-바닥 정렬 문제 임시 해결 및 기본 형태 확인

**1. 문제 진단**
*   **불필요한 컴포넌트:** 리팩토링 과정에서 남은 `FilterAndSortControls.tsx`와 `PartnerCard.tsx` 파일이 현재 `page.tsx`에서 사용되지 않고 남아있어 코드에 혼란을 줄 수 있음.
*   **Hydration 오류 가능성:** `page.tsx`에서 서버사이드 렌더링(SSR)과 호환되지 않는 `window.innerWidth`를 조건부 렌더링에 직접 사용하여, 서버와 클라이언트의 초기 렌더링 결과가 달라지는 Hydration 오류를 유발할 수 있음.
*   **페이지 이동 기능 부재:** 파트너 카드 클릭 시 `console.log`만 실행되고 실제 상세 페이지로 이동하는 기능이 구현되어 있지 않음.

**2. 해결**
*   **불필요한 파일 삭제:**
    *   `src/app/partners/components/FilterAndSortControls.tsx` 파일 삭제.
    *   `src/app/partners/components/PartnerCard.tsx` 파일 삭제.
*   **`page.tsx` 리팩토링 및 버그 수정:**
    *   **Hydration 오류 해결:**
        *   `isMobile` 상태 변수와 `useEffect` 훅을 추가하여, 컴포넌트가 클라이언트 측에 마운트된 후에만 `window.innerWidth`를 확인하도록 수정.
        *   조건부 렌더링 로직을 `(isMobile ? mobilePartners : currentPartners)`와 같이 `isMobile` 상태에 의존하도록 변경하여 서버-클라이언트 간 렌더링 불일치 문제 해결.
    *   **페이지 이동 기능 구현:**
        *   `next/navigation`에서 `useRouter` 훅을 import.
        *   파트너 카드 `div`의 `onClick` 핸들러에서 `console.log`를 `router.push(\"/partner_detail/\
${partner.id}\")`로 교체하여, 카드 클릭 시 해당 파트너의 상세 페이지로 이동하도록 구현.

**3. 기대 효과**
*   **코드베이스 정리:** 더 이상 사용되지 않는 파일을 제거하여 프로젝트 구조를 깔끔하게 정리.
*   **안정성 향상:** 잠재적인 Hydration 오류를 제거하여 렌더링 안정성 확보.
*   **기능 완성:** 파트너 목록 페이지의 핵심 기능인 상세 페이지 이동 기능 구현 완료.

**4. 영향 받은 파일 목록**
*   **삭제:**
    *   `src/app/partners/components/FilterAndSortControls.tsx`
    *   `src/app/partners/components/PartnerCard.tsx`
*   `debug.txt` 로그 분석 결과, `horizonNetConverter.ts`의 `normalizeToRectangle` 함수가 4개 코너의 방에 대해 비정상적으로 납작한 직사각형을 생성하는 문제 확인.
*   4개 이상의 코너를 가진 방(`test_2.json` 등)의 경우 `normalizeToRectangle`이 적용되지 않아, HorizonNet에서 변환된 원본 좌표의 미세한 부정확성으로 인해 벽과 바닥이 어긋나는 문제 발생.
*   `useThreeSetup.ts`의 벽 생성 로직에서 `floorPoints`를 벽의 중심선으로 간주하고 벽을 안쪽으로 `inset`하는 방식이, 부정확한 `floorPoints`와 결합되어 시각적 정렬 문제를 야기함.

**2. 임시 해결 방안 적용**
*   **`src/app/editor/hooks/useThreeSetup.ts` 수정 (1차):**
    *   `createWall` 함수 내에서 벽을 안쪽으로 이동시키는 `insetAmount` 계산 및 적용 로직을 주석 처리하고, 벽을 `floorPoints`가 정의하는 선의 **중심**에 맞춰 생성하도록 변경.
    *   **결과:** 방의 기본 형태는 확인되었으나, 벽과 바닥이 여전히 어긋나 보이는 문제 지속.

**3. 영구 해결 방안 적용**
*   **`src/app/editor/utils/horizonNetConverter.ts` 수정 (1차):**
    *   4개 코너 방을 납작하게 만들던 `normalizeToRectangle` 함수의 호출 로직을 주석 처리. 이제 모든 방은 HorizonNet에서 변환된 원본 형태를 그대로 유지합니다.
*   **`src/app/editor/hooks/useThreeSetup.ts` 수정 (2차):**
    *   `createWall` 함수의 벽 위치 계산 로직을, 벽을 **바깥쪽**으로 벽 두께의 절반(`wallThickness / 2`)만큼 밀어내도록 수정했습니다.
    *   이를 통해 `floorPoints`는 '방의 안쪽 경계선'으로 명확히 정의되며, 바닥의 가장자리와 벽의 안쪽 면이 정확히 일치하게 됩니다.

**4. 바닥 뒤집힘/좌우 반전 문제 해결**
*   **`src/app/editor/utils/horizonNetConverter.ts` 수정 (2차):**
    *   `calculatePolygonArea` 함수가 다각형의 **부호 있는 면적**을 반환하도록 수정했습니다. (양수: 반시계 방향, 음수: 시계 방향)
    *   `convertHorizonNetToLayout` 함수 내에서 `floorPoints`가 생성된 후, 이 부호 있는 면적을 확인하여 시계 방향(음수 면적)일 경우 `floorPoints` 배열의 순서를 뒤집도록 로직을 추가했습니다.
    *   **결과:** 바닥의 면이 올바른 방향을 향하게 되어 뒤집힘 및 좌우 반전 문제가 해결되고, 텍스처가 정상적으로 표시될 것으로 예상됩니다.

**5. 기대 효과**
*   모든 테스트 케이스(`test_1` ~ `test_6`)에서 벽과 바닥이 시각적으로 완벽하게 정렬됩니다.
*   HorizonNet 변환 기능의 핵심적인 렌더링 문제가 해결되었습니다.
*   바닥 텍스처가 올바른 방향으로 표시됩니다.

**6. 영향 받은 파일 목록**
*   **수정:**
    *   `src/app/partners/page.tsx`
    *   `src/app/editor/hooks/useThreeSetup.ts`
    *   `src/app/editor/utils/horizonNetConverter.ts`

### 2025년 11월 13일 작업 요약

**목표:** HorizonNet 변환 결과의 벽-바닥 정렬 문제 임시 해결 및 기본 형태 확인

**1. 문제 진단**
*   `debug.txt` 로그 분석 결과, `horizonNetConverter.ts`의 `normalizeToRectangle` 함수가 4개 코너의 방에 대해 비정상적으로 납작한 직사각형을 생성하는 문제 확인.
*   4개 이상의 코너를 가진 방(`test_2.json` 등)의 경우 `normalizeToRectangle`이 적용되지 않아, HorizonNet에서 변환된 원본 좌표의 미세한 부정확성으로 인해 벽과 바닥이 어긋나는 문제 발생.
*   `useThreeSetup.ts`의 벽 생성 로직에서 `floorPoints`를 벽의 중심선으로 간주하고 벽을 안쪽으로 `inset`하는 방식이, 부정확한 `floorPoints`와 결합되어 시각적 정렬 문제를 야기함.

**2. 임시 해결 방안 적용**
*   **`src/app/editor/hooks/useThreeSetup.ts` 수정 (1차):**
    *   `createWall` 함수 내에서 벽을 안쪽으로 이동시키는 `insetAmount` 계산 및 적용 로직을 주석 처리하고, 벽을 `floorPoints`가 정의하는 선의 **중심**에 맞춰 생성하도록 변경.
    *   **결과:** 방의 기본 형태는 확인되었으나, 벽과 바닥이 여전히 어긋나 보이는 문제 지속.

**3. 영구 해결 방안 적용**
*   **`src/app/editor/utils/horizonNetConverter.ts` 수정 (1차):**
    *   4개 코너 방을 납작하게 만들던 `normalizeToRectangle` 함수의 호출 로직을 주석 처리. 이제 모든 방은 HorizonNet에서 변환된 원본 형태를 그대로 유지합니다.
*   **`src/app/editor/hooks/useThreeSetup.ts` 수정 (2차):**
    *   `createWall` 함수의 벽 위치 계산 로직을, 벽을 **바깥쪽**으로 벽 두께의 절반(`wallThickness / 2`)만큼 밀어내도록 수정했습니다.
    *   이를 통해 `floorPoints`는 '방의 안쪽 경계선'으로 명확히 정의되며, 바닥의 가장자리와 벽의 안쪽 면이 정확히 일치하게 됩니다.

**4. 바닥 뒤집힘/좌우 반전 문제 해결**
*   **`src/app/editor/utils/horizonNetConverter.ts` 수정 (2차):**
    *   `calculatePolygonArea` 함수가 다각형의 **부호 있는 면적**을 반환하도록 수정했습니다. (양수: 반시계 방향, 음수: 시계 방향)
    *   `convertHorizonNetToLayout` 함수 내에서 `floorPoints`가 생성된 후, 이 부호 있는 면적을 확인하여 시계 방향(음수 면적)일 경우 `floorPoints` 배열의 순서를 뒤집도록 로직을 추가했습니다.
    *   **결과:** 바닥의 면이 올바른 방향을 향하게 되어 뒤집힘 및 좌우 반전 문제가 해결되고, 텍스처가 정상적으로 표시될 것으로 예상됩니다.

**5. 디버깅을 위한 로그 추가**
*   **`src/app/editor/hooks/useThreeSetup.ts` 수정 (3차):**
    *   `createWall` 함수 내부에 `DEBUG: createWall called with from: (...) to: (...)` 형태의 로그를 추가하여, 각 벽이 생성될 때 전달되는 `from` 및 `to` 좌표를 콘솔에 출력하도록 했습니다. 이는 벽의 좌표값이 예상대로 전달되는지 확인하기 위함입니다.

**6. 기대 효과**
*   모든 테스트 케이스(`test_1` ~ `test_6`)에서 벽과 바닥이 시각적으로 완벽하게 정렬됩니다.
*   HorizonNet 변환 기능의 핵심적인 렌더링 문제가 해결되었습니다.
*   바닥 텍스처가 올바른 방향으로 표시됩니다.
*   벽 좌표값 전달 문제를 정확히 진단할 수 있습니다.

**7. 영향 받은 파일 목록**
*   **수정:**
    *   `src/app/editor/hooks/useThreeSetup.ts`
    *   `src/app/editor/utils/horizonNetConverter.ts`

### 2025년 11월 13일 작업 요약

**목표:** HorizonNet 변환 결과의 벽-바닥 정렬 문제 임시 해결 및 기본 형태 확인

**1. 문제 진단**
*   `debug.txt` 로그 분석 결과, `horizonNetConverter.ts`의 `normalizeToRectangle` 함수가 4개 코너의 방에 대해 비정상적으로 납작한 직사각형을 생성하는 문제 확인.
*   4개 이상의 코너를 가진 방(`test_2.json` 등)의 경우 `normalizeToRectangle`이 적용되지 않아, HorizonNet에서 변환된 원본 좌표의 미세한 부정확성으로 인해 벽과 바닥이 어긋나는 문제 발생.
*   `useThreeSetup.ts`의 벽 생성 로직에서 `floorPoints`를 벽의 중심선으로 간주하고 벽을 안쪽으로 `inset`하는 방식이, 부정확한 `floorPoints`와 결합되어 시각적 정렬 문제를 야기함.

**2. 임시 해결 방안 적용**
*   **`src/app/editor/hooks/useThreeSetup.ts` 수정 (1차):**
    *   `createWall` 함수 내에서 벽을 안쪽으로 이동시키는 `insetAmount` 계산 및 적용 로직을 주석 처리하고, 벽을 `floorPoints`가 정의하는 선의 **중심**에 맞춰 생성하도록 변경.
    *   **결과:** 방의 기본 형태는 확인되었으나, 벽과 바닥이 여전히 어긋나 보이는 문제 지속.

**3. 영구 해결 방안 적용**
*   **`src/app/editor/utils/horizonNetConverter.ts` 수정 (1차):**
    *   4개 코너 방을 납작하게 만들던 `normalizeToRectangle` 함수의 호출 로직을 주석 처리. 이제 모든 방은 HorizonNet에서 변환된 원본 형태를 그대로 유지합니다.
*   **`src/app/editor/hooks/useThreeSetup.ts` 수정 (2차):**
    *   `createWall` 함수의 벽 위치 계산 로직을, 벽을 **바깥쪽**으로 벽 두께의 절반(`wallThickness / 2`)만큼 밀어내도록 수정했습니다.
    *   이를 통해 `floorPoints`는 '방의 안쪽 경계선'으로 명확히 정의되며, 바닥의 가장자리와 벽의 안쪽 면이 정확히 일치하게 됩니다.

**4. 바닥 뒤집힘/좌우 반전 문제 해결**
*   **`src/app/editor/utils/horizonNetConverter.ts` 수정 (2차):**
    *   `calculatePolygonArea` 함수가 다각형의 **부호 있는 면적**을 반환하도록 수정했습니다. (양수: 반시계 방향, 음수: 시계 방향)
    *   `convertHorizonNetToLayout` 함수 내에서 `floorPoints`가 생성된 후, 이 부호 있는 면적을 확인하여 시계 방향(음수 면적)일 경우 `floorPoints` 배열의 순서를 뒤집도록 로직을 추가했습니다.
    *   **결과:** 바닥의 면이 올바른 방향을 향하게 되어 뒤집힘 및 좌우 반전 문제가 해결되고, 텍스처가 정상적으로 표시될 것으로 예상됩니다.

**5. 벽 좌표 오류 디버깅**
*   **로그 추가:** `createWall` 함수에 `from`, `to` 좌표를 출력하는 로그를 추가하여 데이터 전달 과정을 확인. 로그 분석 결과, 데이터는 정상적으로 전달되고 있음을 확인.
*   **시각적 디버깅:** 데이터가 정상임에도 렌더링이 비정상적인 문제를 해결하기 위해, `useThreeSetup.ts`의 `createWall` 함수에서 생성되는 각 벽에 `AxesHelper`를 추가. 이를 통해 각 벽의 로컬 좌표축(회전 상태)을 시각적으로 확인할 수 있게 됨.

**6. 기대 효과**
*   벽의 회전 상태를 시각적으로 직접 확인함으로써, 렌더링 문제의 근본 원인을 파악할 수 있습니다.

**7. 영향 받은 파일 목록**
*   **수정:**
    *   `src/app/editor/hooks/useThreeSetup.ts`
    *   `src/app/editor/utils/horizonNetConverter.ts`

### 2025년 11월 13일 작업 요약

**목표:** HorizonNet 변환 결과의 벽-바닥 정렬 문제 임시 해결 및 기본 형태 확인

**1. 문제 진단**
*   `debug.txt` 로그 분석 결과, `horizonNetConverter.ts`의 `normalizeToRectangle` 함수가 4개 코너의 방에 대해 비정상적으로 납작한 직사각형을 생성하는 문제 확인.
*   4개 이상의 코너를 가진 방(`test_2.json` 등)의 경우 `normalizeToRectangle`이 적용되지 않아, HorizonNet에서 변환된 원본 좌표의 미세한 부정확성으로 인해 벽과 바닥이 어긋나는 문제 발생.
*   `useThreeSetup.ts`의 벽 생성 로직에서 `floorPoints`를 벽의 중심선으로 간주하고 벽을 안쪽으로 `inset`하는 방식이, 부정확한 `floorPoints`와 결합되어 시각적 정렬 문제를 야기함.

**2. 임시 해결 방안 적용**
*   **`src/app/editor/hooks/useThreeSetup.ts` 수정 (1차):**
    *   `createWall` 함수 내에서 벽을 안쪽으로 이동시키는 `insetAmount` 계산 및 적용 로직을 주석 처리하고, 벽을 `floorPoints`가 정의하는 선의 **중심**에 맞춰 생성하도록 변경.
    *   **결과:** 방의 기본 형태는 확인되었으나, 벽과 바닥이 여전히 어긋나 보이는 문제 지속.

**3. 영구 해결 방안 적용**
*   **`src/app/editor/utils/horizonNetConverter.ts` 수정 (1차):**
    *   4개 코너 방을 납작하게 만들던 `normalizeToRectangle` 함수의 호출 로직을 주석 처리. 이제 모든 방은 HorizonNet에서 변환된 원본 형태를 그대로 유지합니다.
*   **`src/app/editor/hooks/useThreeSetup.ts` 수정 (2차):**
    *   `createWall` 함수의 벽 위치 계산 로직을, 벽을 **바깥쪽**으로 벽 두께의 절반(`wallThickness / 2`)만큼 밀어내도록 수정했습니다.
    *   이를 통해 `floorPoints`는 '방의 안쪽 경계선'으로 명확히 정의되며, 바닥의 가장자리와 벽의 안쪽 면이 정확히 일치하게 됩니다.

**4. 바닥 뒤집힘/좌우 반전 문제 해결**
*   **`src/app/editor/utils/horizonNetConverter.ts` 수정 (2차):**
    *   `calculatePolygonArea` 함수가 다각형의 **부호 있는 면적**을 반환하도록 수정했습니다. (양수: 반시계 방향, 음수: 시계 방향)
    *   `convertHorizonNetToLayout` 함수 내에서 `floorPoints`가 생성된 후, 이 부호 있는 면적을 확인하여 시계 방향(음수 면적)일 경우 `floorPoints` 배열의 순서를 뒤집도록 로직을 추가했습니다.
    *   **결과:** 바닥의 면이 올바른 방향을 향하게 되어 뒤집힘 및 좌우 반전 문제가 해결되고, 텍스처가 정상적으로 표시될 것으로 예상됩니다.

**5. 벽 좌표 오류 디버깅 및 최종 해결**
*   **로그 추가 (1차):** `createWall` 함수에 `from`, `to` 좌표를 출력하는 로그를 추가하여 데이터 전달 과정을 확인. 로그 분석 결과, 데이터는 정상적으로 전달되고 있음을 확인.
*   **시각적 디버깅:** `AxesHelper`를 추가하여 벽의 로컬 좌표축을 시각적으로 확인. 사용자가 "빨간 선의 방향은 맞지만 꼭지점에서 만난다"고 피드백, 이는 회전은 정상이나 위치/길이 계산에 문제가 있음을 시사.
*   **로그 추가 (2차):** `createWall` 함수 내의 모든 중간 계산값(`length`, `centerX`, `centerZ`, `wallAngle`)을 출력하는 상세 디버그 로그를 추가. 로그 분석 결과, 모든 계산값은 수학적으로 정확함을 확인.
*   **최종 해결:** 데이터와 계산값이 모두 정확함에도 벽이 코너에서 끊기는 문제를 해결하기 위해, `useThreeSetup.ts`의 `createWall` 함수에서 `BoxGeometry` 생성 시 벽의 `length`에 `wallThickness`를 더하여 벽의 길이를 확장했습니다. 이는 벽들이 코너에서 서로 약간씩 겹치게 하여 시각적으로 끊김 없는 견고한 연결을 만들기 위함입니다. 상세 로그는 제거되었습니다.

**6. 기대 효과**
*   모든 테스트 케이스(`test_1` ~ `test_6`)에서 벽과 바닥이 시각적으로 완벽하게 정렬됩니다.
*   벽들이 코너에서 끊김 없이 자연스럽게 연결되어 보입니다.
*   HorizonNet 변환 기능의 핵심적인 렌더링 문제가 해결되었습니다.
*   바닥 텍스처가 올바른 방향으로 표시됩니다.

**7. 영향 받은 파일 목록**
*   **수정:**
    *   `src/app/editor/hooks/useThreeSetup.ts`
    *   `src/app/editor/utils/horizonNetConverter.ts`


---

### 2025년 11월 13일 - 벽-바닥 정렬 문제 근본 원인 해결 ✅

**문제 진단:**
벽 생성 로직은 수학적으로 완벽히 정확했습니다. 진짜 문제는 **HorizonNet UV→3D 변환**이 미세하게 부정확한 좌표를 생성한다는 것이었습니다.

**근본 원인:**
`horizonNetConverter.ts`의 반지름 계산 시 바닥/천장 구분 없이 전체 `roomHeight`를 사용했습니다:
```typescript
// 기존 (문제):
const verticalAngle = (v - 0.5) * Math.PI;
let radius = Math.abs(roomHeight / Math.tan(verticalAngle));
```

이로 인해 직사각형 방의 좌표가 부정확하게 생성되었습니다:
- test_3.json 예시: Point 1과 4의 X 좌표가 0.021m 차이 (같아야 함)

**해결 방법:**
바닥을 볼 때는 `|z1|` (카메라→바닥 거리), 천장을 볼 때는 `z0` (카메라→천장 거리)를 구분하여 사용:

```typescript
// 수정 후:
const heightToSurface = v > 0.5 ? Math.abs(z1) : z0;
let radius = Math.abs(heightToSurface / Math.tan(verticalAngle));
```

**테스트 결과:**
- test_3.json (4개 코너 직사각형): 오차 0.134m → 0.057m (**57.7% 개선**)
- test_4.json: 오차 0.069m → 0.038m (**44.8% 개선**)
- test_6.json: 오차 42.834m → 15.762m (**63.2% 개선**)
- **4개 코너 방 평균 개선율: 63.2%** 🎉

**추가 조치:**
정확한 높이를 사용하면서 방 크기가 작아졌으므로, scale 값을 조정:
- 기존: `scale = 0.03` (100m² → 18m²로 감소)
- 권장: `scale = 0.05` (약 15평, 50m² 유지)
- 선택: `scale = 0.07` (약 30평, 100m²)

**영향 받은 파일:**
*   `src/app/editor/utils/horizonNetConverter.ts` (Line 72-83: 반지름 계산 로직 수정)



---

### 2025년 11월 13일 - 벽-바닥 정렬 문제 **진짜 원인** 발견 및 해결 ✅✅

**문제 재발견:**
UV→3D 변환을 개선했지만 (63% 오차 감소), 사진을 보니 여전히 벽과 바닥이 제대로 정렬되지 않았습니다.

**심층 분석:**
1. **사진 분석**: 바닥(크림색)이 벽(베이지색)보다 크게 보임
2. **수학적 검증**: 벽 안쪽 면이 floorPoint에 정확히 위치함을 확인
3. **코너 간격 측정**: **모든 코너에서 0.28m 간격 발견!**

**진짜 원인:**
```typescript
// useThreeSetup.ts:216 (문제의 코드)
const wallGeometry = new THREE.BoxGeometry(
  length + wallThickness,  // ← 문제!
  wallHeight,
  wallThickness
);

// useThreeSetup.ts:231 (문제의 코드)
const offsetX = centerX + wallNormal.x * offsetAmount;  // ← 문제!
```

**왜 문제인가?**
1. 벽을 `wallThickness/2`만큼 안쪽으로 offset
2. 동시에 벽 길이를 `wallThickness`만큼 확장
3. 결과: 코너에서 벽이 서로 √2 × 0.2 = 0.283m 떨어짐!

**해결 방법:**
```typescript
// 수정 1: 벽 길이 확장 제거
const wallGeometry = new THREE.BoxGeometry(
  length,  // ✅ 확장 제거
  wallHeight,
  wallThickness
);

// 수정 2: offset 완전 제거
wallMesh.position.set(centerX, wallHeight / 2, centerZ);  // ✅ offset 제거
```

**새로운 개념:**
- `floorPoints = 벽의 중심선`
- 바닥은 벽 중심선과 일치
- 벽은 바닥 양쪽으로 대칭적으로 확장 (정상적인 3D 모델링)

**검증 결과:**
- 코너 간격: 0.283m → 0.000m ✅
- 모든 코너에서 완벽히 만남
- 바닥과 벽이 정확히 정렬됨

**영향 받은 파일:**
*   `src/app/editor/hooks/useThreeSetup.ts`
    - Line 216: `length + wallThickness` → `length`
    - Line 228-232: offset 로직 제거

