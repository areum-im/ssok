'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useNotificationStore } from '@/store/notificationStore';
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
  const handleNotificationAction = (notification: any) => {
    onClose(); // 드롭다운 닫기

    // referenceId에 따라 적절한 페이지로 이동
    if (notification.referenceId) {
      // 견적 요청 관련 알림인 경우
      if (
        notification.type === 'NEW_ESTIMATE_REQUEST' ||
        notification.type === 'DESIGNATED_REQUEST'
      ) {
        // TODO: 견적 요청 상세 페이지로 이동
        // router.push(`/partnerMyPage/requests/${notification.referenceId}`);
        console.log('견적 요청 상세 페이지로 이동:', notification.referenceId);
      }
      // 견적 낙찰 관련 알림인 경우
      else if (notification.type === 'QUOTE_SUCCESS') {
        // TODO: 낙찰된 견적 페이지로 이동
        // router.push(`/partnerMyPage/quotes/${notification.referenceId}`);
        console.log('낙찰 견적 페이지로 이동:', notification.referenceId);
      }
      // 리뷰 관련 알림인 경우
      else if (notification.type === 'NEW_REVIEW') {
        // TODO: 리뷰 페이지로 이동
        // router.push(`/partnerMyPage/reviews/${notification.referenceId}`);
        console.log('리뷰 페이지로 이동:', notification.referenceId);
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
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#6366F1]" />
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
                onClick={() => {
                  onClose();
                  // TODO: 전체 알림 페이지로 이동
                  // router.push('/partnerMyPage/notifications');
                  console.log('전체 알림 페이지로 이동');
                }}
                className="w-full text-xs text-[#6366F1] hover:text-[#5558E3] transition-colors font-medium text-center py-1"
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
