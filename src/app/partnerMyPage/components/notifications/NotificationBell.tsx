'use client';

import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { useNotificationStore } from '@/store/notificationStore';
import NotificationDropdown from './NotificationDropdown';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const { unreadCount, fetchUnreadCount } = useNotificationStore();

  // 컴포넌트 마운트 시 읽지 않은 알림 개수 조회
  useEffect(() => {
    fetchUnreadCount();

    // 30초마다 알림 개수 갱신 (폴링)
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  // 드롭다운 토글
  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative mr-2">
      {/* 알림 벨 아이콘 */}
      <button
        onClick={handleToggle}
        className="relative p-1.5 hover:bg-muted/10 rounded-lg transition-colors"
        aria-label="알림"
      >
        <Bell className="w-5 h-5 text-foreground" />

        {/* 읽지 않은 알림 배지 */}
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[16px] h-4 px-1 text-[10px] font-semibold text-white bg-red-500 rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* 알림 드롭다운 */}
      <NotificationDropdown isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
}
