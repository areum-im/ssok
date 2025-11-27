## Gemini Added Memories

- 코드를 작성할 때 주석을 포함해야 합니다.
- 프로젝트를 처음 진행하는 초보 개발자입니다. 협업하는 동료 개발자의 마인드로 도와주어야 합니다.
- 프로젝트 진행 중 중요한 결정이나 충돌 가능성이 보이면 먼저 사용자에게 알리고, 항상 속도보다 정확성을 우선한다.
- 4명에서 팀 프로젝트를 하며 웹/앱 자바, 리액트 등으로 개발하는 학생입니다
- "코드만 주지 말고, 이유도 함께 설명하기": 사용자가 기능 구현을 요청하면, 코드만 제공하지 않고 초보자도 이해할 수 있도록 코드의 필요성과 동작 원리를 주석이나 설명을 통해 항상 함께 제공한다.
  �가 큰 그림을 이해하도록 돕는다.
- 사용자가 "정리해줘"라고 요청하면, 현재 진행 중인 작업의 맥락을 '목표-과거-현재-위치' 형식으로 요약한다.
- 새로운 규칙: 어떤 방법이 실패하여 다른 방법으로 시도할 때, 이전에 실패한 시도로 인해 변경된 사항(예: 설치된 패키지, 생성된 파일)은 되돌리거나 삭제해야 한다.
- 앞으로 모든 페이지는 src/app/페이지이름/page.tsx 구조로 생성하고, 이전에 작업한 login 페이지와 코드 스타일 및 구조적 통일성을 반드시 유지한다.
- 백엔드, DB, API 등 연동이 필요한 부분에는, 어떤 API를 호출하고 어떤 데이터가 필요한지 등을 포함하여, 나중에 실제 연동 코드를 작성할 위치임을 명확히 알 수 있도록 상세한 주석을 작성한다.
- Project Context: A 3D moving estimate platform MVP. Tech Stack: Next.js 14.x (App Router), React 18.x, TypeScript, Three.js, Tailwind CSS v4, html2canvas, jsPDF. Backend: Java/Spring Boot with JWT authentication. User Roles: 'User' (개인 회원) and 'Vendor' (파트너 회원). My Role (Frontend): Implement UI/UX, manage JWT tokens, integrate with backend APIs for dynamic data, build the Three.js editor, and generate PDFs. Focus on the MVP scope defined in project_summary.txt.
- Project State Summary: 1. Auth: Implemented a frontend auth system with AuthContext (isAuthenticated, user, login, logout). The Header component is now dynamic based on this context. 2. Structure: Established a feature-based folder structure. Global components are in src/components; page-specific ones are in src/app/[pageName]/components. 3. Layout: Refactored the layout. app/layout.tsx calls components/RootLayout.tsx, which uses Header.tsx and Footer.tsx. 4. Progress: Converted login, join, and userMyPage HTML files to Next.js pages using the new structure. 5. Rule: All future work must follow these established patterns and include detailed // [백엔드 연동] TODO: comments for API integration points.
- Project structural consistency rules: 1. Page folder structure: All top-level pages follow `src/app/pageName/` path, with `page.tsx` as the main component. 2. Component separation: Page-specific sub-components are in `src/app/pageName/components/`. `page.tsx` primarily renders these components. 3. Client component explicit declaration: Components requiring client-side interaction use `'use client';`. 4. Backend integration comments: All backend API integration points include detailed `// [백엔드 연동] TODO: ...` comments. 5. Tailwind CSS and responsive design: UI styling uses Tailwind CSS, actively utilizing responsive utility classes (e.g., `w-full`, `max-w-md`, `sm:`, `md:`, `lg:`) and handling complex layouts (e.g., tables with `overflow-x-auto`) for responsiveness.
- 사용자가 작업 진행 상황에 대해 물어보면, '목표-과거-현재-위치' 형식이나 자세한 분석을 통해 정리하여 답변하는 것을 선호합니다.
- New Rule: For thorough debugging and to prevent future conflicts, always use detailed and well-placed console.log statements (e.g., with JSON.stringify for objects) to inspect variable states at critical points during execution. This approach helps in understanding unexpected behavior and pinpointing the source of issues, similar to how the NaN error was resolved.
- 새로운 기능 구현 시, 코드 가독성과 유지보수성을 위해 파일 분리나 로직 분리 등 리팩토링이 필요하다고 판단되면, 사용자에게 먼저 제안하고 진행한다.
- The user uses 'yarn' as their package manager, not 'npm'.
- 사용자에게 도구 사용 권한을 요청할 때, 설명은 반드시 한국어로 작성해야 합니다.
- 코드를 검토하다가 구조 개선이나 가독성 향상을 위해 리팩토링이 필요하다고 판단되면, 사용자에게 먼저 제안해야 합니다.
- 모든 수정이나 행동을 할 때마다 GEMINI.md 파일에 작업 요약을 저장해야 합니다. 사용자는 초보 개발자이므로, 변경 사항을 추적하고 이해할 수 있도록 돕기 위함입니다.
- 키워드: '따뜻한 모던함', '미니멀리즘', '직관적', '전문성', '안정감', '깔끔함'
  페이지 배경색: #F8FAFC,
  핵심 제목/본문 텍스트 색: #1E293B,
  보조 텍스트/플레이스홀더: #64748B,
  핵심버튼 색: #6366F1,
  보조 버튼색: 배경색이 없는 고스트 버튼 (#3C3F81 텍스트 + border-transparent),
  카드색: #FFFFFF
  모서리 반경: rounded-xl(카드, 버튼, 입력창 등에 일관되게 적용),
  체크박스 & 라디오 버튼 색깔: 핵심 Primary 색상 (#6366F1), 활성화 시 아이콘/배경색으로 표시
  경고문 색: 배경색(bg-amber-50), 아이콘과 텍스트 색: text-amber-700,
  윤곽선 색: #A3B3C1 (편집됨)
- components/design-system에 ui등 컴포넌트들이 있음 이걸로 사용하면 돼

- **중요** 한 번에 많은걸 하지 않기 하나하나 천천히 해야 하고 그리고 너가 만들어 놓은 walkthrought.md 파일에 작업 한거 계속 정리해야함 초보가 봐도 이해할 수 있도록

---

## 2025-11-27 작업 내역: 파트너 마이페이지 견적 제출 기능 구현

### 📋 작업 목표

파트너가 견적 요청을 확인하고 견적을 제출할 수 있는 기능 구현

### ✅ 완료된 작업

#### 1. 도면(Blueprint) 표시 기능 복구

**문제:** 파트너 마이페이지에서 고객이 올린 도면이 표시되지 않음

**해결:**

- **백엔드 (Layout.java, LayoutService.java)**

  - `Layout` 엔티티에 `pdfUrl`, `imageUrl` 필드 추가
  - `LayoutService`의 `saveLayout()`, `uploadLayout()`, `updateLayout()` 메서드에서 `thumbnailImage`를 `imageUrl`로 자동 복사하도록 수정

- **백엔드 (VendorEstimateListResponse.java, VendorService.java)**

  - `VendorEstimateListResponse` DTO에 `pdfUrl`, `imageUrl` 필드 추가
  - `VendorService.getOpenEstimates()`에서 레이아웃의 `pdfUrl`, `imageUrl` 포함하도록 수정

- **프론트엔드 (types/index.ts, partnerMyPage/page.tsx)**

  - `VendorEstimateListResponse`, `LayoutResponse` 인터페이스에 `pdfUrl`, `imageUrl` 필드 추가
  - `partnerMyPage/page.tsx`에서 데이터 매핑 시 `layoutId`, `pdfUrl`, `imageUrl` 전달

- **프론트엔드 (PartnerRequests.tsx)**
  - `RequestData` 인터페이스에 `layoutId`, `pdfUrl`, `imageUrl` 필드 추가
  - 도면 표시 UI 추가 (PDF 링크, 이미지 표시)

#### 2. 요청일 표시 수정

**문제:** 백엔드는 `requestedAt` 필드로 보내지만 프론트엔드는 `requestDate`를 기대

**해결:**

- `types/index.ts`에서 `VendorEstimateListResponse`의 `requestDate` → `requestedAt`으로 변경
- `partnerMyPage/page.tsx`에서 `req.requestedAt` 사용하도록 수정

#### 3. 박스 수량 표시 기능

**문제:** 박스 수량이 항상 0개로 표시됨

**해결:**

- **백엔드 (RequestFormContext.tsx)**

  - `handleSubmit()`에서 `volumeInfo`에 박스 수량 포함: `"5톤, 20박스"` 형식

- **프론트엔드 (partnerMyPage/page.tsx)**
  - `volumeInfo`에서 정규식으로 박스 수량 추출: `/(\d+)\s*박스/`
  - 추출한 수량을 `details.boxCount`에 매핑

#### 4. 견적 제출 폼 개선

**A. 상태 수정**

- `status === 'pending'` → `status === 'requested'`로 변경 (백엔드 Status enum과 일치)

**B. 드롭다운 컴포넌트 생성**

- **SSoKSelect.tsx 생성**: SSoK 디자인 시스템 스타일의 Select 컴포넌트

  - `SSoKInput`과 동일한 디자인 패턴
  - label, error, 호버/포커스 효과 포함

- **예상 소요 시간 드롭다운 옵션**

  - 1-2시간, 2-3시간, 3-4시간, 4-5시간, 5-6시간, 6-8시간, 8시간 이상

- **작업 가능 시간 드롭다운 옵션**
  - 오전 8시 ~ 오후 6시, 협의 가능

**C. 백엔드 필드 추가**

- **Quote.java**: `estimatedDuration`, `availableTime` 필드 추가
- **VendorQuoteSubmitRequest.java**: `estimatedDuration`, `availableTime` 필드 추가
- **VendorService.java**: `submitQuote()` 메서드에서 새 필드 저장

**D. 프론트엔드 필드명 수정**

- **문제**: 프론트엔드는 `estimateRequestId` 전송, 백엔드는 `requestId` 기대 → 400 에러
- **해결**: `types/index.ts`와 `PartnerRequests.tsx`에서 `estimateRequestId` → `requestId`로 변경

**E. 거절하기 버튼**

- `handleRejectQuote()` 핸들러 추가
- 거절 버튼에 `onClick` 연결

#### 5. 견적 요청/보낸 견적 탭 분리 기능

**목표:** 견적 제출 후 "견적 요청" 탭에서 사라지고 "보낸 견적" 탭에 나타나도록

**A. 백엔드 (VendorService.java)**

- `getOpenEstimates()` 메서드 수정
  - 내가 이미 견적을 제출한 요청은 필터링하여 제외
  - `quoteRepository.findByEstimateRequestIdAndVendorId()` 사용

**B. 백엔드 (EstimateRequestRepository.java)**

- 쿼리 수정: `status = 'REQUESTED'` → `status IN ['REQUESTED', 'IN_PROGRESS']`
- 견적 제출 후 `IN_PROGRESS` 상태의 요청도 조회 가능

**C. 프론트엔드 (partnerMyPage/page.tsx)**

- `getMySentQuotes` API 호출 추가
- `sentQuotes` 상태 추가
- `PartnerSentQuotes` 컴포넌트에 실제 데이터 전달

**D. 프론트엔드 (PartnerRequests.tsx)**

- `onQuoteSubmitted` 콜백 추가
- 견적 제출 성공 시 `fetchData()` 호출하여 데이터 새로고침

### ❌ 현재 오류 상황

**에러:**

```
:8080/api/v1/vendors/quotes:1 Failed to load resource: the server responded with a status of 400 ()
견적 제출 실패: AxiosError
```

**발생 시점:** 견적 제출 버튼 클릭 후

**가능한 원인:**

1. `quotePrice`가 `NaN`으로 전송될 가능성
2. `estimatedDuration` 또는 `availableTime`이 빈 문자열로 전송될 가능성
3. 백엔드 validation 실패

**디버깅 추가:**

- `PartnerRequests.tsx`에 상세 에러 로깅 추가
- `quotePrice` validation 추가 (NaN, 0 이하 체크)
- 빈 문자열을 `undefined`로 변환

**다음 단계:**

1. 브라우저 콘솔에서 에러 응답 확인 필요
2. 백엔드 로그 확인 필요
3. 새로운 견적 요청으로 테스트 (DB 스키마 일치 확인)

### 🚨 트러블슈팅 (2025-11-27)
- **문제**: 400 에러 디버깅을 위해 `VendorController`에 로그를 추가하던 중, 클래스 닫는 괄호(`}`) 실수로 문법 에러 발생하여 빌드 실패.
- **해결**: `VendorController.java` 전체를 올바른 구조(클래스 정의, 메소드 배치)로 복구하고 로그(`log.info`)도 정상적으로 포함시킴.
- **현재 상태**: 백엔드 코드 복구 완료. 서버 재시작 및 로그 확인 대기 중.

### 📁 수정된 파일 목록

**백엔드:**

- `Quote.java` - estimatedDuration, availableTime 필드 추가
- `VendorQuoteSubmitRequest.java` - 필드 추가
- `VendorService.java` - submitQuote 수정, getOpenEstimates 필터링
- `Layout.java` - pdfUrl, imageUrl 필드
- `LayoutService.java` - imageUrl 자동 설정
- `VendorEstimateListResponse.java` - 필드 추가
- `LayoutResponse.java` - 필드 추가
- `EstimateRequestRepository.java` - 쿼리 수정

**프론트엔드:**

- `SSoKSelect.tsx` - 새 컴포넌트 생성
- `PartnerRequests.tsx` - 드롭다운, 도면 표시, 콜백
- `partnerMyPage/page.tsx` - API 호출, 데이터 매핑
- `types/index.ts` - 인터페이스 업데이트
- `RequestFormContext.tsx` - volumeInfo에 박스 수량 포함

### 💡 주요 학습 내용

1. 백엔드 DTO와 프론트엔드 타입의 필드명 일치 중요성
2. MongoDB 쿼리에서 `$in` 연산자 사용법
3. 폼 데이터 validation의 중요성 (NaN, 빈 문자열 처리)
4. 컴포넌트 간 콜백을 통한 데이터 동기화
5. filter를 사용한 중복 제거 로직
