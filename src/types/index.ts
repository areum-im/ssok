// /src/types/index.ts
import * as THREE from "three";

// ===========================================
// 1. 인증/사용자 관련 DTO (백엔드와 통신)
// ===========================================

/** [요청] POST /users/login */
export interface UserLoginRequest {
  email: string;
  password: string;
}

/** [요청] POST /users/signup */
export interface UserSignUpRequest {
  email: string;
  password: string;
  name: string;
  nickname?: string;
  contact?: string;
  role: "USER" | "VENDOR";
  profileImageUrl?: string | null;

  // VENDOR 전용 필드 (선택적)
  companyName?: string | null;
  businessRegistrationNumber?: string | null;
  businessLicenseUrl?: string | null;
  serviceAreas?: string | null;
}

/** [응답] POST /users/login */
export interface UserLoginResponse {
  token: string;
  email: string;
  role: "USER" | "VENDOR";
}

/** [응답] POST /users/signup 또는 사용자 정보 */
export interface UserResponse {
  id: string;
  email: string;
  name: string;
  nickname?: string;
  contact?: string; // 연락처 필드 추가
  role: "USER" | "VENDOR";
  profileImageUrl?: string | null;
  createdAt?: string; // 가입일 (ISO Date String)
  companyName?: string; // 업체명 (VENDOR인 경우)
  businessRegistrationNumber?: string; // 사업자 등록번호 (VENDOR인 경우)
  serviceAreas?: string[]; // 서비스 지역 (VENDOR인 경우)
  address?: string; // 주소
  longDescription?: string; // 업체 소개 (VENDOR인 경우)
  workingHours?: string; // 영업 시간 (VENDOR인 경우)
  serviceArea?: string; // 서비스 지역 (VENDOR인 경우)
  experience?: string; // 경력 (VENDOR인 경우)
  teamSize?: string; // 팀 규모 (VENDOR인 경우)
  insurance?: string; // 보험 (VENDOR인 경우)
  // ... 기타 사용자 정보 필드
}

/** [요청] PUT /users/my - 회원정보 수정 */
export interface UserUpdateRequest {
  name?: string;
  nickname?: string;
  contact?: string;
  profileImageUrl?: string;
  newPassword?: string;

  // VENDOR 전용 필드
  companyName?: string;
  businessRegistrationNumber?: string;
  businessLicenseUrl?: string;
  serviceAreas?: string; // 문자열로 받아서 백엔드에서 List로 변환
  longDescription?: string; // 업체 소개
  workingHours?: string; // 영업 시간
  serviceArea?: string; // 서비스 지역
  experience?: string; // 경력
  teamSize?: string; // 팀 규모
  insurance?: string; // 보험
}

/** [응답] GET /favorites/my - 찜 목록 */
export interface FavoriteResponse {
  partnerId: string;
  name: string;
  profileImageUrl: string;
  rating: number;
  reviewCount: number;
  description: string;
  services: string[];
}

// ===========================================
// 1.5 AI 분석 요청 DTO (Gemini 연동)
// ===========================================

/** [요청] PATCH /api/v1/vendors/slogan/optimize - 슬로건 최적화 요청 */
export interface SloganOptimizationRequest {
  originalSlogan: string;
  description: string;
}

// ===========================================
// 2. 프론트엔드 Context/상태 타입
// ===========================================

/** AuthContext에서 관리할 사용자 상태 */
export interface AuthState {
  user: UserResponse | null;
  isAuthenticated: boolean;
}

// ===========================================
// 3. 레이아웃 및 3D 씬 관련 타입 (SceneObject의 위치 이동 및 ObjectMeshes 추가)
// ===========================================

export type ObjectMeshes = Map<number, THREE.Object3D>;
/**
 * 3D 씬에 배치된 개체의 속성 (Three.js Mesh 정보)
 */
export interface SceneObject {
  id: number;
  modelId: string;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
  stackable?: boolean;
  surface?: boolean;
  nestable?: boolean;
  dimensions?: {
    width: number;
    depth: number;
    height: number;
  };
  memo?: string; // [추가] 가구별 메모
}

/** [요청] POST /api/v1/layouts - 레이아웃 저장 요청 */
export interface LayoutSaveRequest {
  /** 레이아웃 이름 (필수) */
  name: string;
  /** 3D 씬의 전체 JSON 데이터 (필수) */
  layoutData: string;
  /** 사용자의 메모/설명 (선택 사항) */
  description?: string | null;
  /** 썸네일 이미지 (Base64 PNG, 선택 사항) - HW가 추가 */
  thumbnailImage?: string | null;
  /** 작업공간(room) ID (선택 사항) - HW가 추가 */
  roomLayoutId?: string | null;
}

/** [응답] GET /api/v1/layouts - 레이아웃 조회/저장 응답 */
export interface LayoutResponse {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  layoutData: string;
  /** 썸네일 이미지 (Base64 PNG) - HW가 추가 */
  thumbnailImage?: string | null;
  /** 작업공간(room) ID - HW가 추가 */
  roomLayoutId?: string | null;
  /** 도면 PDF URL */
  pdfUrl?: string | null;
  /** 도면 이미지 URL */
  imageUrl?: string | null;
  /** 백엔드의 LocalDateTime -> ISO Date String */
  createdAt: string;
  /** 백엔드의 LocalDateTime -> ISO Date String */
  updatedAt: string;
}

// ===========================================
// 4. 견적 관련 타입
// ===========================================

// 역경매 견적 응답 타입 (ReverseAuctionResponse)
export interface ReverseAuctionResponse {
  id: string; // 역경매 ID
  designName: string; // 요청한 도면 이름
  createdAt: string; // 견적 요청 생성일 (ISO Date String)
  quotesReceived: number; // 받은 견적 수
  fromAddress?: string; // 출발지 주소 추가 (optional)
  toAddress?: string; // 도착지 주소 추가 (optional)
  hasReview: boolean; // 💡 리뷰 작성 여부

  status: "COMPLETED" | "IN_PROGRESS" | "WAITING" | "ACTIVE" | "DEPOSIT_PAID" | "MOVE_COMPLETED" | "BALANCE_PAID" | "SELECTED"; // 역경매 상태 (ENUM과 일치)

  // 상세 견적 목록
  quotes: {
    id: string; // 견적 ID
    vendorId: string; // 업체 ID (파트너 ID)
    companyName: string; // 업체명
    amount: number; // 견적 금액
    createdAt: string; // 견적 생성일 (ISO Date String)
    moveDate?: string; // 이사 날짜 (ISO Date String) - 추가
    status: "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED" | "SELECTED" | "DEPOSIT_PAID" | "MOVE_COMPLETED" | "BALANCE_PAID"; // 견적 상태
    rating: number; // 업체 평점
    reviewCount: number; // 업체 리뷰 수
    estimatedDuration: string; // 예상 소요 시간
    availableTime: string; // 가능 시간
    includedServices: string[]; // 포함된 서비스
    additionalServices: string[]; // 추가 서비스
    comment: string; // 업체 메시지
    certifications: string[]; // 인증 목록
    companyInfo: {
      // 업체 정보
      phone: string;
      address: string;
      businessNumber: string;
    };
  }[];
}

// 직접 선택 견적 응답 타입 (DirectQuoteResponse)
export interface DirectQuoteResponse {
  id: string; // 견적 ID
  vendorId: string; // 업체 ID (파트너 ID)
  estimateRequestId: string; // 연결된 견적 요청 ID
  designName: string; // 도면 이름
  companyName: string; // 업체명
  createdAt: string; // 요청일 (ISO Date String)
  quotedAt?: string; // 견적 제출일 (ISO Date String) - 추가
  amount: number | null; // 견적 금액 (아직 받지 않았으면 null)
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED" | "SELECTED" | "DEPOSIT_PAID" | "MOVE_COMPLETED" | "BALANCE_PAID"; // 견적 상태
  rating?: number; // 업체 평점 - 추가
  reviewCount?: number; // 업체 리뷰 수 - 추가
  estimatedDuration?: string | null; // 예상 소요 시간
  availableTime?: string | null; // 가능 시간
  moveDate: string | null; // 이사 날짜 (ISO Date String)
  includedServices?: string[] | null; // 포함된 서비스
  additionalServices?: string[] | null; // 추가 서비스
  comment: string | null; // 업체 메시지
  certifications?: string[] | null; // 인증 목록 - 추가
  companyInfo: {
    // 업체 정보
    phone: string;
    address: string;
    businessNumber: string;
  } | null;
  quotePrice?: number;
}

import { LucideIcon } from "lucide-react";

// ==============================================================================
// 1. 공통 데이터 타입 정의 (Partner & Review)
// ==============================================================================

/** 파트너 기본 데이터 타입 정의 (엔티티와 유사) */
export interface Partner {
  id: string;
  category: string;
  region: string;
  name: string;
  rating: number;
  averageRating?: number; // 💡 백엔드 PartnerDetailResponse의 averageRating 필드 대응
  reviewCount: number;
  completedProjects?: number; // 💡 완료된 프로젝트 수 (HeroSection에서 사용)
  services: string[];
  description: string;
  profileImageUrl?: string; // 추가
  location?: string; // 위치 정보 (UI에서 사용)
  serviceArea?: string; // 서비스 지역 추가 (백엔드 PartnerResponse에 대응)
  longDescription?: string; // 상세 설명 추가
}

/** [응답] 파트너 목록 조회 응답 (PartnerResponse 포함) */
export interface PartnerResponse extends Partner {
  region: string; // Ensure region is string as per Backend DTO (Wait, backend converts Partner -> PartnerResponse. Partner.region is string. DTO.region is string. Frontend Partner.region is string. Wait, UI Partner uses region[]?)
  // Let's match Backend DTO structure exactly if possible or extend Partner
  createdAt?: string;
}

/** [응답] 파트너 목록 조회 응답 */
export interface PartnerListResponse {
  partners: PartnerResponse[]; // Use PartnerResponse here
  totalElements: number;
  totalPages: number;
}

/** 리뷰 데이터 타입 (기존 ReviewResponse와 유사) */
export interface Review {
  id: string | number; // ID는 숫자 또는 문자열일 수 있습니다.
  reviewer: string;
  rating: number;
  date: string;
  comment: string;
}

/** 파트너 상세 데이터 타입 (Partner 타입 확장) */
export interface PartnerDetail extends Partner {
  longDescription?: string; // 상세 설명
  contact?: string; // 연락처
  workingHours: string; // 영업 시간
  serviceArea: string; // 서비스 지역
  experience: string; // 경력
  teamSize: string; // 팀 규모
  insurance: string; // 보험
  businessNumber?: string; // 사업자 번호
  portfolios: PortfolioSummaryResponse[]; // 백엔드 PortfolioSummaryResponse[]와 일치
  ratingDistribution: { [key: number]: number }; // 백엔드 Map<Integer, Long>과 일치
  // reviews 필드는 별도 API로 가져오므로 PartnerDetail에서는 제거
}

/** 포트폴리오 요약 정보 타입 (백엔드 PortfolioSummaryResponse와 일치) */
export interface PortfolioSummaryResponse {
  id: string;
  title: string;
  description: string;
  imageUrls: string[];
}

/** 리뷰 요약 정보 타입 (백엔드 ReviewSummaryResponse와 일치) */
export interface ReviewSummaryResponse {
  reviewId: string;
  reviewerName: string; // 💡 [4단계] 리뷰 작성자 닉네임 (닉네임이 없으면 이름)
  createdAt: string;
  content: string;
  rating: number;
  imageUrls?: string[];
  keywords?: string[];
  helpfulCount?: number;
}

/** 카테고리 필터 옵션 타입 */
export interface CategoryOption {
  name: string;
  // NOTE: LucideIcon은 컴포넌트이므로, 실제 사용 시 해당 아이콘 컴포넌트를 import 해야 합니다.
  icon: LucideIcon;
}

/** 정렬 옵션 타입 */
export interface SortOption {
  key: string;
  name: string;
}

// ==============================================================================
// 2. 상수 데이터 (필터 및 정렬 옵션)
// ==============================================================================

// NOTE: LucideIcon을 타입으로만 사용하고, 값은 임시 캐스팅으로 처리하여 타입스크립트 에러 방지
// (실제 프로젝트에서는 <List />와 같이 컴포넌트로 import 후 사용해야 합니다.)
export const CATEGORIES: CategoryOption[] = [
  { name: "전체", icon: "List" as unknown as LucideIcon },
  { name: "포장이사", icon: "Package" as unknown as LucideIcon },
  { name: "일반이사", icon: "Home" as unknown as LucideIcon },
  { name: "보관이사", icon: "Truck" as unknown as LucideIcon },
  { name: "사무실이사", icon: "Building2" as unknown as LucideIcon },
  { name: "미정", icon: "List" as unknown as LucideIcon },
];

export const REGIONS = ["전체", "서울", "경기", "인천", "기타"];

export const SORT_OPTIONS: SortOption[] = [
  { key: "rating", name: "별점순 (높은 순)" },
  { key: "reviewCount", name: "리뷰순 (많은 순)" },
];

// ==============================================================================
// 3. 목업 데이터
// ==============================================================================

/** 파트너 목록 목업 데이터 (총 9개) */
export const PARTNERS_DATA: Partner[] = [
  {
    id: "p01",
    category: "포장이사",
    region: "서울",
    name: "든든 포장이사",
    rating: 4.9,
    reviewCount: 1540,
    services: ["프리미엄", "포장이사", "청소"],
    description:
      "10년 경력의 베테랑 팀이 안전하고 꼼꼼한 포장이사를 책임집니다.",
    profileImageUrl: "https://placehold.co/100x100/f97316/ffffff?text=D+M",
  },
  {
    id: "p02",
    category: "일반이사",
    region: "경기",
    name: "스마트 무빙",
    rating: 4.7,
    reviewCount: 890,
    services: ["일반이사", "보관이사"],
    description:
      "합리적인 가격과 신속한 이사를 원하신다면 스마트 무빙을 선택하세요.",

    profileImageUrl: "https://placehold.co/100x100/10b981/ffffff?text=S+M",
  },
  {
    id: "p03",
    category: "사무실이사",
    region: "서울",
    name: "오피스 익스프레스",
    rating: 5.0,
    reviewCount: 520,
    services: ["사무실이사", "기업이전"],
    description: "기업의 중요한 자산을 안전하게, 빠르게 이전하는 전문가 그룹.",
    profileImageUrl: "https://placehold.co/100x100/3b82f6/ffffff?text=O+E",
  },
  {
    id: "p04",
    category: "포장이사",
    region: "인천",
    name: "행복한 사람들",
    rating: 4.8,
    reviewCount: 1200,
    services: ["프리미엄", "포장이사", "입주청소"],
    description: "웃는 얼굴로 시작하고 마무리하는 기분 좋은 이사 서비스.",
    profileImageUrl: "https://placehold.co/100x100/ef4444/ffffff?text=H+S",
  },
  {
    id: "p05",
    category: "보관이사",
    region: "경기",
    name: "안심 보관이사",
    rating: 4.6,
    reviewCount: 350,
    services: ["보관이사", "단기보관"],
    description:
      "장/단기 보관이 필요한 모든 짐을 안전하고 깨끗하게 관리합니다.",
    profileImageUrl: "https://placehold.co/100x100/a855f7/ffffff?text=A+B",
  },
  {
    id: "p06",
    category: "포장이사",
    region: "서울",
    name: "베테랑 이사팀",
    rating: 4.5,
    reviewCount: 950,
    services: ["포장이사", "가구 재배치"],
    description: "3인 1조 베테랑 팀으로 구성된 믿을 수 있는 이사 서비스.",
    profileImageUrl: "https://placehold.co/100x100/6b7280/ffffff?text=B+T",
  },
  {
    id: "p07",
    category: "일반이사",
    region: "인천",
    name: "인천 스피드 이사",
    rating: 4.3,
    reviewCount: 610,
    services: ["일반이사", "용달"],
    description: "인천 전 지역 최저가 보장, 빠르고 깔끔한 일반 이사 전문.",
    profileImageUrl: "https://placehold.co/100x100/9ca3af/ffffff?text=I+S",
  },
  {
    id: "p08",
    category: "사무실이사",
    region: "경기",
    name: "경기 비즈니스 무빙",
    rating: 4.9,
    reviewCount: 400,
    services: ["사무실이사", "창고 정리"],
    description: "경기 지역 전문, 주말/야간에도 문제 없는 기업 이전 서비스.",
    profileImageUrl: "https://placehold.co/100x100/1f2937/ffffff?text=G+B",
  },
  {
    id: "p09",
    category: "포장이사",
    region: "서울",
    name: "프리미엄 정성 이사",
    rating: 5.0,
    reviewCount: 1800,
    services: ["프리미엄", "이사청소", "정리 수납"],
    description: "업계 최고 수준의 정리 수납 전문가가 포함된 토탈 이사 서비스.",
    profileImageUrl: "https://placehold.co/100x100/f59e0b/ffffff?text=P+J",
  },
];

/** 파트너 상세 정보 목업 데이터 */
export const PARTNER_DETAILS_MOCK: PartnerDetail[] = [
  // ID: p01 상세 데이터
  {
    ...PARTNERS_DATA[0],
    workingHours: "평일 09:00 ~ 18:00 (주말/공휴일 예약제)",
    serviceArea: "서울 전역, 경기 일부",
    experience: "12년",
    teamSize: "30명 이상 베테랑 직원",
    insurance: "최대 5억원 이사 책임 보험 가입",
    portfolios: [],
    ratingDistribution: {},
  },
  // ID: p02 상세 데이터
  {
    ...PARTNERS_DATA[1],
    workingHours: "평일 10:00 ~ 17:00",
    serviceArea: "경기 전역",
    experience: "8년",
    teamSize: "15명 전문 직원",
    insurance: "최대 1억원 이사 책임 보험 가입",
    portfolios: [],
    ratingDistribution: {},
  },
  // ID: p03 상세 데이터
  {
    ...PARTNERS_DATA[2],
    workingHours: "24시간 운영 (사무실 이사에 한함)",
    serviceArea: "서울/경기 핵심 지역",
    experience: "15년",
    teamSize: "전문 이전팀 5개 운영",
    insurance: "최대 10억원 기업 이전 보험 가입",
    portfolios: [],
    ratingDistribution: {},
  },
  // 나머지 파트너에 대한 상세 데이터는 필요에 따라 추가될 수 있습니다.
];

export interface ReviewSaveRequest {
  partnerId: string;
  rating: number; // 1~5
  comment: string;
  imageUrls?: string[]; // 최대 5개
  estimateRequestId?: string; // 선택

  // ✅ UI에서 필요한 추가 필드들
  region?: string; // 지역 (예: "서울 강남구")
  serviceType?: string; // 이사 종류 (예: "포장이사")
  keywords?: string[]; // 키워드 리스트 (최대 3개)
}

/** [응답] 리뷰 정보 */
export interface ReviewResponse {
  reviewId: string;
  reviewerName: string; // 💡 [4단계] 리뷰 작성자 닉네임 (닉네임이 없으면 이름)
  createdAt: string; // ISO Date String
  projectName: string | null; // 프로젝트명 (nullable)
  content: string;
  rating: number;
  imageUrls?: string[] | null; // 리뷰 이미지 URL 목록
  estimateRequestId?: string; // ✅ 견적 요청 ID (연결용)

  // ✅ UI에서 필요한 추가 필드들
  partnerName?: string | null; // 파트너(업체) 이름
  vendorId?: string | null; // 파트너 ID
  region?: string | null; // 지역 (예: "서울 강남구")
  serviceType?: string | null; // 이사 종류 (예: "포장이사", "일반이사", "원룸이사" 등)
  keywords?: string[] | null; // 키워드 리스트 (예: ["친절함", "꼼꼼함", "빠른처리"])
  helpfulCount?: number; // "도움돼요" 카운트

  // ✅ 파트너 답글 필드
  vendorReply?: string | null; // 파트너가 작성한 답글 내용
  repliedAt?: string | null; // 답글 작성 시간 (ISO Date String)
}

/** [응답] 리뷰 '도움돼요' 토글 결과 */
export interface HelpfulToggleResponse {
  helpfulCount: number;
  isHelpfulClicked: boolean;
}

// ===========================================
// 5. 벤더(파트너) 대시보드 관련 타입
// ===========================================

/** [응답] GET /api/v1/vendors/dashboard - 벤더 대시보드 통계 */
export interface VendorDashboardResponse {
  vendorId: string;
  companyName: string;
  averageRating: number;
  reviewCount: number; // totalReviews -> reviewCount
  openEstimateCount: number; // pendingRequests -> openEstimateCount
  submittedQuoteCount: number; // sentQuotes -> submittedQuoteCount
  portfolioCount: number;
  totalRequests: number;
  acceptedQuotes: number;
  monthlyRevenue: number;
  recentPortfolios: PortfolioSummaryResponse[];
}

/** [응답] GET /api/v1/vendors/estimates - 벤더용 견적 요청 목록 */
export interface VendorEstimateListResponse {
  id: string; // EstimateRequest ID
  layoutId?: string; // 연결된 3D 배치도 ID
  customerName: string; // 고객 이름
  customerPhone?: string; // 고객 전화번호
  layoutName: string; // 도면 이름
  pdfUrl?: string; // 도면 PDF URL
  imageUrl?: string; // 도면 이미지 URL
  moveType: string; // 이사 타입 (원룸, 투룸 등)
  fromAddress: string; // 출발지
  toAddress: string; // 도착지
  moveDate: string; // 이사 날짜 (ISO Date String)
  requestedAt: string; // 요청 날짜 (ISO Date String)
  requestMethod: "DIRECT" | "AUCTION"; // 요청 방식
  status: "REQUESTED" | "IN_PROGRESS" | "COMPLETED" | "SELECTED" | "CANCELED";
  quotesReceived?: number; // 받은 견적 수 (역경매인 경우)
  fromBuildingInfo: BuildingInfo; // 출발지 건물 정보
  toBuildingInfo: BuildingInfo; // 도착지 건물 정보
  volumeInfo?: string; // 부피 정보 (deprecated, totalVolume 사용 권장)
  totalVolume?: number; // 총 물량 (톤)
  estimatedTrucks?: string; // 예상 트럭 수 (톤) -> 문자열로 변경 ("1톤 트럭 2대")
  additionalRequests?: string; // 추가 요청사항

  // MongoDB 스키마 기반 추가 필드
  distanceKm?: number; // 이동 거리 (km)
  estimatedTravelTime?: string; // 예상 이동 시간
  classifiedTags?: string[]; // 분석 태그
  summarizedRequests?: string; // 요약된 요청사항
}

/** 건물 정보 */
export interface BuildingInfo {
  floor: number; // 층수
  isElevatorAvailable: boolean; // 엘리베이터 유무
  isParkingAvailable: boolean; // 주차 가능 여부
  requiredStairsWork: boolean; // 계단 작업 필요 여부
}

/** [요청] POST /api/v1/vendors/quotes - 견적 제출 요청 */
export interface VendorQuoteSubmitRequest {
  requestId: string; // 견적 요청 ID (백엔드 필드명과 일치)
  quotePrice: number; // 견적 금액
  vendorMessage?: string; // 업체 메시지 (선택)
  estimatedDuration?: string; // 예상 소요 시간
  availableTime?: string; // 가능 시간대
  includedServices?: string[]; // 포함된 서비스
  additionalServices?: string[]; // 추가 가능 서비스
}

/** [요청] POST /api/v1/vendors/portfolios - 포트폴리오 생성 요청 */
export interface PortfolioSaveRequest {
  title: string; // 포트폴리오 제목
  description: string; // 설명
  imageUrls: string[]; // 이미지 URL 목록
}

/** [응답] 포트폴리오 상세 정보 */
export interface PortfolioResponse {
  id: string;
  vendorId: string;
  title: string;
  description: string;
  imageUrls: string[];
  views: number; // 조회수
  likes: number; // 좋아요 수
  createdAt: string; // ISO Date String
}

/** 벤더 프로필 정보 (User 엔티티에서 파생) */
export interface VendorProfile {
  id: string;
  email: string;
  companyName: string;
  businessRegistrationNumber: string;
  businessLicenseUrl?: string;
  vendorImageUrl?: string;
  serviceAreas: string[];
  contact?: string;
  rating: number;
  reviewCount: number;
  createdAt: string; // ISO Date String
}

// ============================================================================
// 보낸 견적 목록 관련 타입
// ============================================================================

export interface SentQuoteResponse {
  quoteId: string;
  quotePrice: number;
  vendorMessage: string;
  quotedAt: string;
  quotedAtFormatted: string;
  estimatedDuration?: string; // 추가
  workersCount?: number; // 작업 인원 수
  estimateRequestId: string;
  customerName: string;
  layoutName: string;
  moveType: string;
  fromAddress: string;
  toAddress: string;
  moveDate: string;
  requestDate: string;
  status: string;
  requestMethod: string;
  // 추가된 상세 정보 필드
  layoutId?: string;
  pdfUrl?: string;
  imageUrl?: string;
  volumeInfo?: string;
  additionalRequests?: string;

  // AI 및 상세 분석 데이터
  totalVolume?: number;
  estimatedTrucks?: string;
  distanceKm?: number;
  estimatedTravelTime?: string;
  classifiedTags?: string[];
  summarizedRequests?: string;

  fromBuildingInfo?: BuildingInfo;
  toBuildingInfo?: BuildingInfo;
}

// ============================================================================
// 리뷰 답글 관련 타입
// ============================================================================

export interface ReviewReplyRequest {
  vendorReply: string;
}

/**
 * 파트너 페이지에서 견적 요청을 표시하기 위한 가공된 데이터 타입
 * VendorEstimateListResponse를 기반으로 UI 전용 필드(details 등)가 추가됨
 */
export interface PartnerEstimateDisplayData {
  id: string;
  layoutId?: string;
  customerName: string;
  design: string;
  pdfUrl?: string;
  imageUrl?: string;
  moveType: string;
  fromAddress: string;
  toAddress: string;
  moveDate: string;
  requestDate: string;
  requestedAt?: string;
  quotesReceived?: number;
  status: string;
  customerPhone: string;

  // UI 편의를 위한 상세 불리언/수치 객체
  details?: {
    fromElevator: boolean;
    toElevator: boolean;
    hasLargeFurniture: boolean;
    needsPacking: boolean;
    boxCount: number;
    customerPhone: string;
  };

  // 원본 데이터 필드들
  fromBuildingInfo?: BuildingInfo;
  toBuildingInfo?: BuildingInfo;
  volumeInfo?: string;
  totalVolume?: number;
  estimatedTrucks?: string;
  additionalRequests?: string;
  distanceKm?: number;
  estimatedTravelTime?: string;
  classifiedTags?: string[];
  summarizedRequests?: string;
  requestMethod?: 'AUCTION' | 'DIRECT'; // 요청 방식: 역경매 또는 직접선택
  layoutData?: any; // 3D 레이아웃 데이터 (furniture, walls, rooms 포함)
}
