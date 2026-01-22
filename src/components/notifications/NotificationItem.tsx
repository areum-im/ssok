'use client';

import React from 'react';
import { Notification, NotificationType } from '@/types/notification';
import {
  Receipt,
  CheckCircle,
  Star,
  DollarSign,
  UserCheck,
  Eye,
  Bell,
  Truck
} from 'lucide-react';
import { Clock } from 'lucide-react';

interface NotificationItemProps {
  notification: Notification;
  onAction?: () => void;
}

/**
 * 알림 타입에 맞는 아이콘 반환
 */
function getNotificationIcon(type: string) {
  switch (type) {
    case NotificationType.NEW_ESTIMATE_REQUEST:
      return <Bell className="w-5 h-5 text-primary" />;
    case NotificationType.DESIGNATED_REQUEST:
      return <UserCheck className="w-5 h-5 text-primary" />;
    case NotificationType.QUOTE_SUCCESS:
      return <CheckCircle className="w-5 h-5 text-success" />;
    case NotificationType.NEW_REVIEW:
      return <Star className="w-5 h-5 text-warning" />;
    case NotificationType.PORTFOLIO_VIEW_COUNT:
      return <Eye className="w-5 h-5 text-purple-500" />;
    case NotificationType.MOVE_COMPLETED:
      return <Truck className="w-5 h-5 text-success" />;
    default:
      return <Bell className="w-5 h-5 text-primary" />;
  }
}

/**
 * 알림 타입에 맞는 배경색 반환
 */
function getNotificationBgColor(type: string) {
  switch (type) {
    case NotificationType.NEW_ESTIMATE_REQUEST:
    case NotificationType.DESIGNATED_REQUEST:
      return 'bg-primary/10';
    case NotificationType.QUOTE_SUCCESS:
    case NotificationType.MOVE_COMPLETED:
      return 'bg-success/10';
    case NotificationType.NEW_REVIEW:
      return 'bg-warning/10';
    case NotificationType.PORTFOLIO_VIEW_COUNT:
      return 'bg-purple-500/10';
    default:
      return 'bg-gray-100';
  }
}

/**
 * 알림 타입에 맞는 제목 반환
 */
function getNotificationTitle(type: string): string {
  switch (type) {
    case NotificationType.NEW_ESTIMATE_REQUEST:
      return '견적서 등록됨';
    case NotificationType.DESIGNATED_REQUEST:
      return '새로운 견적 요청';
    case NotificationType.QUOTE_SUCCESS:
      return '정산 완료';
    case NotificationType.NEW_REVIEW:
      return '새로운 리뷰 등록';
    case NotificationType.PORTFOLIO_VIEW_COUNT:
      return '견적 마감 임박';
    case NotificationType.MOVE_COMPLETED:
      return '이사 완료';
    default:
      return '알림';
  }
}

/**
 * 알림 타입에 맞는 액션 버튼 텍스트
 */
function getActionButtonText(type: string): string {
  switch (type) {
    case NotificationType.NEW_ESTIMATE_REQUEST:
      return '견적서 보기';
    case NotificationType.DESIGNATED_REQUEST:
      return '견적 작성';
    case NotificationType.QUOTE_SUCCESS:
      return '확인';
    case NotificationType.NEW_REVIEW:
      return '답변하기';
    case NotificationType.MOVE_COMPLETED:
      return '확인';
    default:
      return '보기';
  }
}

/**
 * 날짜를 상대 시간으로 변환 (예: "5분 전", "2시간 전")
 */
function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return '방금 전';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}분 전`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours}시간 전`;
  } else if (diffInSeconds < 2592000) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days}일 전`;
  } else {
    return date.toLocaleDateString('ko-KR', {
      month: 'long',
      day: 'numeric'
    });
  }
}

export default function NotificationItem({ notification, onAction }: NotificationItemProps) {
  return (
    <div className="p-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0">
      <div className="flex items-start gap-2.5">
        {/* 왼쪽 아이콘 */}
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${getNotificationBgColor(notification.type)}`}>
          {getNotificationIcon(notification.type)}
        </div>

        {/* 중앙 내용 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-0.5">
            <h4 className="text-xs font-semibold text-gray-900">
              {getNotificationTitle(notification.type)}
            </h4>
            {!notification.isRead && (
              <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 mt-1" />
            )}
          </div>
          <p className="text-xs text-gray-600 leading-relaxed mb-1.5">
            {notification.message}
          </p>
          <div className="flex items-center gap-1 text-[10px] text-gray-400">
            <Clock className="w-2.5 h-2.5" />
            <span>{getRelativeTime(notification.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* 우측 하단 액션 버튼 */}
      {onAction && (
        <div className="flex justify-end mt-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAction();
            }}
            className="px-2.5 py-1 bg-primary text-white text-[11px] font-medium rounded-md hover:bg-primary/90 transition-colors"
          >
            {getActionButtonText(notification.type)}
          </button>
        </div>
      )}
    </div>
  );
}
