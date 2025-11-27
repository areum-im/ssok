// src/types/partner.types.ts
// ========================================
// 파트너 마이페이지 타입 정의
// ========================================

/**
 * 이사 물품 정보
 */
export interface Item {
  id: string;
  name: string; // 물품명 (예: "퀸 침대")
  category: string; // 카테고리 (예: "가구", "가전", "박스")
  quantity: number; // 수량
  weight: number; // 단위 무게(kg)
  volume: number; // 단위 부피(m³)
  dimensions?: {
    width: number; // 너비(cm)
    height: number; // 높이(cm)
    depth: number; // 깊이(cm)
  };
  imageUrl?: string; // 물품 이미지 (선택)
}

/**
 * 2D 평면도 - 물품의 평면 위치 정보
 */
export interface Layout2DItem {
  itemId: string; // Item의 id와 매칭
  x: number; // X 좌표 (픽셀 또는 미터)
  y: number; // Y 좌표
  rotation: number; // 회전 각도 (도)
  width: number; // 너비
  height: number; // 높이 (2D에서는 깊이)
}

export interface Layout2DData {
  roomWidth: number; // 방 너비(m)
  roomHeight: number; // 방 높이(m)
  roomType: string; // 방 종류 (예: "거실", "안방", "주방")
  items: Layout2DItem[]; // 배치된 물품들
  walls?: Array<{
    // 벽 정보 (선택)
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  }>;
  doors?: Array<{
    // 문 정보 (선택)
    x: number;
    y: number;
    width: number;
  }>;
}

/**
 * 3D 레이아웃 - 물품의 3D 위치 정보
 */
export interface Layout3DItem {
  itemId: string; // Item의 id와 매칭
  position: {
    x: number; // X 좌표 (미터)
    y: number; // Y 좌표 (높이)
    z: number; // Z 좌표
  };
  rotation: {
    x: number; // X축 회전 (라디안)
    y: number; // Y축 회전
    z: number; // Z축 회전
  };
  scale: {
    x: number; // X축 스케일
    y: number; // Y축 스케일
    z: number; // Z축 스케일
  };
}

export interface Layout3DData {
  roomDimensions: {
    width: number; // 방 너비(m)
    height: number; // 방 높이(m)
    depth: number; // 방 깊이(m)
  };
  roomType: string; // 방 종류
  items: Layout3DItem[]; // 배치된 물품들
  cameraPosition?: {
    // 기본 카메라 위치 (선택)
    x: number;
    y: number;
    z: number;
  };
  lighting?: {
    // 조명 설정 (선택)
    ambientIntensity: number;
    directionalIntensity: number;
  };
}

/**
 * 견적 요청 타입 (기존 + 확장)
 */
export type RequestType = "auction" | "direct"; // 역경매 or 직접선택

export type QuoteStatus = "pending" | "sent" | "accepted" | "rejected";

export interface ExtendedQuote {
  // 기존 필드
  id: string;
  userName: string;
  userEmail: string;
  address: string;
  moveDate: string;
  status: QuoteStatus;
  requestDate: string;
  imageUrl: string;

  // 새로 추가된 필드 ⭐
  requestType: RequestType; // 역경매 vs 직접선택
  items: Item[]; // 물품 리스트
  layout2D: Layout2DData; // 2D 배치도
  layout3D: Layout3DData; // 3D 배치도

  // 자동 계산 필드
  totalWeight: number; // 총 무게 (kg)
  totalVolume: number; // 총 부피 (m³)
  recommendedTruckSize: string; // 추천 트럭 크기 (예: "1톤", "2.5톤")

  // 추가 정보
  moveType: "home" | "small" | "office" | "packing"; // 이사 타입
  floors?: {
    from: number; // 출발지 층수
    to: number; // 도착지 층수
  };
  hasElevator?: {
    from: boolean; // 출발지 엘리베이터 유무
    to: boolean; // 도착지 엘리베이터 유무
  };
  specialRequests?: string; // 특이사항
}

/**
 * 파트너가 제출하는 견적서
 */
export interface QuoteSubmission {
  quoteRequestId: string; // 견적 요청 ID
  partnerId: string; // 파트너 ID

  // 견적 금액
  pricing: {
    basePrice: number; // 기본 금액
    floorCharge?: number; // 층수 추가 요금
    distanceCharge?: number; // 거리 추가 요금
    weekendCharge?: number; // 주말 추가 요금
    packingCharge?: number; // 포장 추가 요금
    totalPrice: number; // 총 금액
  };

  // 작업 일정
  schedule: {
    preferredDate: string; // 희망 작업일 (ISO 날짜)
    estimatedDuration: number; // 예상 소요 시간 (시간)
    workersCount: number; // 작업 인원
  };

  // 추가 옵션
  options: {
    includePacking: boolean; // 포장 서비스 포함
    includeUnpacking: boolean; // 포장 해체 포함
    includeCleaning: boolean; // 청소 서비스 포함
    includeDisposal: boolean; // 폐기물 처리 포함
    insurance: boolean; // 보험 가입
  };

  // 기타 정보
  truckSize: string; // 사용할 트럭 크기
  notes?: string; // 메모/특이사항
  validUntil: string; // 견적 유효기한 (ISO 날짜)

  // 메타데이터
  createdAt: string; // 생성일시
  updatedAt?: string; // 수정일시
}

/**
 * 견적 상세 정보 (견적 요청 + 제출된 견적서)
 */
export interface QuoteDetail {
  request: ExtendedQuote; // 견적 요청 정보
  submission?: QuoteSubmission; // 제출한 견적서 (있는 경우)
}

/**
 * 물품 카테고리 상수
 */
export const ITEM_CATEGORIES = {
  FURNITURE: "가구",
  APPLIANCE: "가전",
  BOX: "박스",
  ELECTRONICS: "전자기기",
  CLOTHING: "의류",
  KITCHENWARE: "주방용품",
  FRAGILE: "깨지기 쉬운 물품",
  HEAVY: "중량물",
  OTHER: "기타",
} as const;

/**
 * 트럭 크기 상수
 */
export const TRUCK_SIZES = {
  SMALL: "다마스 (0.5톤)",
  MEDIUM_1: "라보 (1톤)",
  MEDIUM_2: "1.4톤",
  LARGE_1: "2.5톤",
  LARGE_2: "5톤",
  XLARGE: "11톤 이상",
} as const;

/**
 * 이사 타입 상수
 */
export const MOVE_TYPES = {
  HOME: "가정 이사",
  SMALL: "소형 이사",
  OFFICE: "사무실 이사",
  PACKING: "포장 이사",
} as const;

/**
 * 견적 상태별 표시 정보
 */
export const QUOTE_STATUS_INFO = {
  pending: {
    label: "대기중",
    color: "yellow",
    bgClass: "bg-yellow-500/20",
    textClass: "text-yellow-400",
    borderClass: "border-yellow-500/30",
  },
  sent: {
    label: "발송완료",
    color: "blue",
    bgClass: "bg-blue-500/20",
    textClass: "text-blue-400",
    borderClass: "border-blue-500/30",
  },
  accepted: {
    label: "수락됨",
    color: "green",
    bgClass: "bg-green-500/20",
    textClass: "text-green-400",
    borderClass: "border-green-500/30",
  },
  rejected: {
    label: "거절됨",
    color: "red",
    bgClass: "bg-red-500/20",
    textClass: "text-red-400",
    borderClass: "border-red-500/30",
  },
} as const;

/**
 * 요청 타입별 표시 정보
 */
export const REQUEST_TYPE_INFO = {
  auction: {
    label: "역경매",
    description: "여러 업체가 입찰하는 방식",
    icon: "🔨",
    bgClass: "bg-purple-500/20",
    textClass: "text-purple-400",
    borderClass: "border-purple-500/30",
  },
  direct: {
    label: "직접선택",
    description: "특정 업체를 지정한 요청",
    icon: "🎯",
    bgClass: "bg-blue-500/20",
    textClass: "text-blue-400",
    borderClass: "border-blue-500/30",
  },
} as const;

/**
 * 유틸리티 타입 - API 응답
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  timestamp: string;
}

/**
 * 페이지네이션 정보
 */
export interface Pagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

/**
 * 견적 목록 응답
 */
export interface QuoteListResponse {
  quotes: ExtendedQuote[];
  pagination: Pagination;
}
