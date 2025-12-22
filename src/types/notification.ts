// types/notification.ts

/**
 * 알림 타입 Enum (백엔드 NotificationType과 매칭)
 */
export enum NotificationType {
  // 고객(USER) 대상
  NEW_QUOTE_ARRIVED = 'NEW_QUOTE_ARRIVED',
  QUOTE_REQUEST_CLOSED = 'QUOTE_REQUEST_CLOSED',
  QUOTE_SELECTED = 'QUOTE_SELECTED',
  REVIEW_REQUEST = 'REVIEW_REQUEST',
  REVIEW_REPLY = 'REVIEW_REPLY',
  MOVE_COMPLETED = 'MOVE_COMPLETED',

  // 파트너(VENDOR) 대상
  NEW_ESTIMATE_REQUEST = 'NEW_ESTIMATE_REQUEST',
  DESIGNATED_REQUEST = 'DESIGNATED_REQUEST',
  QUOTE_SUCCESS = 'QUOTE_SUCCESS',
  PORTFOLIO_VIEW_COUNT = 'PORTFOLIO_VIEW_COUNT',
  NEW_REVIEW = 'NEW_REVIEW',
}

/**
 * 수신자 역할
 */
export enum RecipientRole {
  USER = 'USER',
  VENDOR = 'VENDOR',
}

/**
 * 알림 응답 DTO (백엔드 NotificationResponse와 매칭)
 */
export interface Notification {
  id: string;
  recipientId: string;
  type: string; // NotificationType의 문자열
  message: string;
  referenceId: string | null;
  isRead: boolean;
  createdAt: string; // ISO 8601 날짜 문자열
}

/**
 * 읽지 않은 알림 개수 응답 (백엔드 NotificationCountResponse와 매칭)
 */
export interface NotificationCountResponse {
  unreadCount: number;
}

/**
 * 알림 목록 응답
 */
export interface NotificationListResponse {
  notifications: Notification[];
}
