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
  contact?: string; // 연락처 필드 추가
  role: "USER" | "VENDOR";
  profileImageUrl?: string | null;
  // ... 기타 사용자 정보 필드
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
  stackable?: boolean; // [추가]
  surface?: boolean; // [추가]
  nestable?: boolean; // [추가]
  dimensions?: {
    width: number;
    depth: number;
    height: number;
  };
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

/** [응답] GET/POST /api/v1/layouts - 레이아웃 조회/저장 응답 */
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
  /** 백엔드의 LocalDateTime -> ISO Date String */
  createdAt: string;
  /** 백엔드의 LocalDateTime -> ISO Date String */
  updatedAt: string;
}

import { LucideIcon } from "lucide-react";

// ==============================================================================
// 1. 공통 데이터 타입 정의 (Partner & Review)
// ==============================================================================

/** 파트너 데이터 타입 정의 (목록 페이지에서 사용) */
export interface Partner {
  id: string;
  category: string; // 필터링 기준: 이사 종류 (예: 포장이사, 일반이사)
  region: string; // 필터링 기준: 지역 (예: 서울, 경기)
  name: string;
  rating: number; // 정렬 기준
  reviewCount: number; // 정렬 기준
  services: string[];
  description: string; // 짧은 설명
  longDescription: string; // 상세 설명
  profileImageUrl?: string;
}

/** 리뷰 데이터 타입 */
export interface Review {
  id: string | number; // ID는 숫자 또는 문자열일 수 있습니다.
  reviewer: string;
  rating: number;
  date: string;
  comment: string;
}

/** 파트너 상세 데이터 타입 (Partner 타입 확장) */
export interface PartnerDetail extends Partner {
  workingHours: string;
  serviceArea: string;
  experience: string;
  teamSize: string;
  insurance: string;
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
  reviewerName: string;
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
    longDescription:
      "든든 무빙은 서울/경기 지역에서 1만 건 이상의 이사 경험을 보유한 프리미엄 포장이사 전문 업체입니다. '내 집처럼' 이라는 슬로건 아래, 모든 이사 과정을 체계적인 매뉴얼로 진행하며, 파손 보험 및 사후 A/S를 철저히 보장합니다. 특히 3D 배치도를 활용한 짐 정리 서비스를 제공하여 고객 만족도가 높습니다.",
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
    longDescription:
      "스마트 무빙은 비용 효율적인 일반이사에 특화된 업체입니다. 고객이 원하는 범위에 맞춰 맞춤형 서비스를 제공하며, 특히 소형 이사 및 원룸 이사에 강점을 가지고 있습니다. 모든 팀원은 이사 전문 교육을 이수하였으며, 고객의 피드백을 실시간으로 반영하여 서비스 품질을 지속적으로 개선하고 있습니다.",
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
    longDescription:
      "오피스 익스프레스는 대규모 사무실 및 공장 이전 전문입니다. 최첨단 장비를 사용하여 서버, 중요 문서 등을 안전하게 포장하고 운송합니다. 업무 연속성을 최우선으로 고려하여 주말 및 야간 이사도 지원하며, 이사 후 즉시 업무가 가능하도록 원스톱 정리 서비스를 제공합니다.",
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
    longDescription:
      "행복한 사람들은 '가족 이사'라는 마음가짐으로 모든 고객을 대합니다. 특히 주부 사원들이 주축이 되어 섬세한 주방 용품 포장 및 정리 서비스를 제공하는 것이 특징입니다. 이사 당일 고객 감동을 위한 작은 선물 이벤트를 진행하여 높은 고객 만족도를 유지하고 있습니다.",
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
    longDescription:
      "안심 보관이사는 최신 보안 및 온도/습도 조절 시스템을 갖춘 전용 보관 창고를 운영합니다. 특히 해외 이주 및 인테리어 기간 동안 안심하고 짐을 맡길 수 있도록 전문적인 컨설팅을 제공합니다. 모든 보관품은 개별 포장 후 입고되며, 정기적인 관리 보고서를 제공합니다.",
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
    longDescription:
      "15년 이상의 경력을 가진 베테랑 팀장들이 직접 이사를 진행합니다. 신속함과 안전성을 겸비한 서비스로, 특히 고층 이사 및 복잡한 짐 처리에 뛰어난 노하우를 가지고 있습니다.",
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
    longDescription:
      "합리적인 비용으로 신속한 일반이사를 제공합니다. 불필요한 옵션을 제외하고 고객에게 필요한 서비스만을 제공하여 비용 부담을 최소화합니다.",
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
    longDescription:
      "첨단 보안 시스템을 갖춘 이사 전용 차량으로 중요 기밀 문서와 장비를 안전하게 운송합니다. 견적부터 마무리까지 담당 매니저가 책임지고 관리합니다.",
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
    longDescription:
      "최고급 포장재와 차별화된 정리 수납 서비스를 제공하는 럭셔리 이사 브랜드입니다. 이사 후 별도의 정리 없이 바로 생활이 가능한 수준의 서비스를 약속합니다.",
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
    portfolioImages: [
      "https://placehold.co/800x600/f97316/ffffff?text=Portfolio+1",
      "https://placehold.co/800x600/f97316/ffffff?text=Portfolio+2",
    ],
    reviews: [
      {
        id: "r1",
        reviewer: "김*영",
        rating: 5.0,
        date: "2024.09.01",
        comment:
          "팀장님 손이 정말 빠르시고 꼼꼼했어요. 가구 흠집 하나 없이 마무리해주셨습니다.",
      },
      {
        id: "r2",
        reviewer: "이*민",
        rating: 4.5,
        date: "2024.08.20",
        comment:
          "약속 시간 정확하고, 뒷정리까지 완벽했습니다. 다만 견적이 조금 비싼 편이라 별 반 개 뺍니다.",
      },
    ],
  },
  // ID: p02 상세 데이터
  {
    ...PARTNERS_DATA[1],
    workingHours: "평일 10:00 ~ 17:00",
    serviceArea: "경기 전역",
    experience: "8년",
    teamSize: "15명 전문 직원",
    insurance: "최대 1억원 이사 책임 보험 가입",
    portfolioImages: [
      "https://placehold.co/800x600/10b981/ffffff?text=Portfolio+3",
    ],
    reviews: [
      {
        id: "r3",
        reviewer: "박*수",
        rating: 5.0,
        date: "2024.09.15",
        comment: "일반이사였는데도 포장재를 아낌없이 써주셔서 안심했습니다.",
      },
    ],
  },
  // ID: p03 상세 데이터
  {
    ...PARTNERS_DATA[2],
    workingHours: "24시간 운영 (사무실 이사에 한함)",
    serviceArea: "서울/경기 핵심 지역",
    experience: "15년",
    teamSize: "전문 이전팀 5개 운영",
    insurance: "최대 10억원 기업 이전 보험 가입",
    portfolioImages: [
      "https://placehold.co/800x600/3b82f6/ffffff?text=Office+Case+A",
      "https://placehold.co/800x600/3b82f6/ffffff?text=Office+Case+B",
      "https://placehold.co/800x600/3b82f6/ffffff?text=Office+Case+C",
    ],
    reviews: [],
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
  reviewerName: string;
  createdAt: string; // ISO Date String
  projectName: string;
  content: string;
  rating: number;
  imageUrls?: string[]; // 리뷰 이미지 URL 목록

  // ✅ UI에서 필요한 추가 필드들
  partnerName?: string;       // 파트너(업체) 이름
  vendorId?: string;          // 파트너 ID
  region?: string;            // 지역 (예: "서울 강남구")
  serviceType?: string;       // 이사 종류 (예: "포장이사", "일반이사", "원룸이사" 등)
  keywords?: string[];        // 키워드 리스트 (예: ["친절함", "꼼꼼함", "빠른처리"])
  helpfulCount?: number;      // "도움돼요" 카운트
}

/** [응답] 리뷰 '도움돼요' 토글 결과 */
export interface HelpfulToggleResponse {
  helpfulCount: number;
  isHelpfulClicked: boolean;
}


