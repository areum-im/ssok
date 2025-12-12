import { create } from "zustand";
import { Notification } from "@/types/notification";
import {
  getUnreadNotificationCount,
  getNotifications,
} from "@/app/api/notificationService";

/**
 * 알림 스토어 상태
 */
interface NotificationState {
  // 상태
  unreadCount: number;
  notifications: Notification[];
  isLoading: boolean;
  error: string | null;

  // 액션
  fetchUnreadCount: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  resetNotifications: () => void;
}

/**
 * 알림 전역 상태 관리 스토어 (Zustand)
 */
export const useNotificationStore = create<NotificationState>((set) => ({
  // 초기 상태
  unreadCount: 0,
  notifications: [],
  isLoading: false,
  error: null,

  /**
   * 읽지 않은 알림 개수 조회
   */
  fetchUnreadCount: async () => {
    try {
      set({ isLoading: true, error: null });
      const count = await getUnreadNotificationCount();
      set({ unreadCount: count, isLoading: false });
    } catch (error: any) {
      console.error("알림 개수 조회 실패:", error);
      set({ error: error.message, isLoading: false });
    }
  },

  /**
   * 전체 알림 목록 조회 및 읽음 처리
   * 주의: 이 함수를 호출하면 서버에서 모든 알림을 읽음 처리합니다.
   */
  fetchNotifications: async () => {
    try {
      set({ isLoading: true, error: null });
      const notifications = await getNotifications();
      set({
        notifications,
        unreadCount: 0, // 모든 알림을 읽었으므로 0으로 설정
        isLoading: false,
      });
    } catch (error: any) {
      console.error("알림 목록 조회 실패:", error);
      set({ error: error.message, isLoading: false });
    }
  },

  /**
   * 알림 상태 초기화 (로그아웃 시 사용)
   */
  resetNotifications: () => {
    set({
      unreadCount: 0,
      notifications: [],
      isLoading: false,
      error: null,
    });
  },
}));
