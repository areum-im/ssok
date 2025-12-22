'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useNotificationStore } from '@/store/notificationStore';
import { Notification } from '@/types/notification';
import NotificationItem from './NotificationItem';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { Inbox } from 'lucide-react';

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationDropdown({
  isOpen,
  onClose,
}: NotificationDropdownProps) {
  const router = useRouter();
  const { notifications, isLoading, fetchNotifications } = useNotificationStore();

  // 드롭다운이 열릴 때 알림 목록 조회 (자동으로 읽음 처리됨)
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  if (!isOpen) return null;

  /**
   * 알림 액션 버튼 클릭 핸들러
   * referenceId가 있으면 해당 페이지로 이동
   */
  const handleNotificationAction = (notification: Notification) => {
  onClose();
  if (!notification.referenceId) return;
  switch (notification.type) {
    // VENDOR (파트너) 알림
    case 'NEW_ESTIMATE_REQUEST':
    case 'DESIGNATED_REQUEST':
      router.push('/partnerMyPage?tab=requests');
      break;
    case 'QUOTE_SUCCESS':
      router.push('/partnerMyPage?tab=sentQuotes');
      break;
    case 'NEW_REVIEW':
      router.push('/partnerMyPage?tab=reviews');
      break;
    case 'PORTFOLIO_VIEW_COUNT':
      router.push('/partnerMyPage?tab=portfolio');
      break;
    // USER (일반 고객) 알림
    case 'NEW_QUOTE_ARRIVED':
    case 'QUOTE_SELECTED':
    case 'MOVE_COMPLETED':
    case 'QUOTE_REQUEST_CLOSED':
      router.push('/userMyPage?tab=quotes');
      break;
    case 'REVIEW_REQUEST':
      router.push('/userMyPage?tab=quotes');
      break;
    case 'REVIEW_REPLY':
      router.push('/userMyPage?tab=reviews');
      break;
    default:
      if (process.env.NODE_ENV === 'development') {
        console.log('알 수 없는 알림 타입:', notification.type);
      }
  }
};

  return (
    <>
      {/* 배경 오버레이 (클릭 시 닫기) */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />

      {/* 드롭다운 컨텐츠 */}
      <div className="absolute right-0 top-full mt-2 w-[360px] z-50">
        <div className="bg-white rounded-lg shadow-xl overflow-hidden border border-gray-200">
          {/* 헤더 */}
          <div className="px-4 py-3 border-b border-gray-100 bg-white">
            <h3 className="text-sm font-bold text-gray-900">알림</h3>
          </div>

          {/* 알림 목록 */}
          <div className="overflow-y-auto max-h-[400px] bg-white">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <Inbox className="w-10 h-10 text-gray-300 mb-2" />
                <p className="text-xs text-gray-500">새로운 알림이 없습니다</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onAction={() => handleNotificationAction(notification)}
                />
              ))
            )}
          </div>

          {/* 푸터 */}
          {notifications.length > 0 && (
            <div className="px-4 py-2 border-t border-gray-100 bg-gray-50">
              <button
                onClick={onClose}
                className="w-full text-xs text-primary hover:text-primary/80 transition-colors font-medium text-center py-1"
              >
                닫기
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
