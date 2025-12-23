// src/app/api/notificationService.ts
import { api } from "./authConfig";
import { Notification, NotificationCountResponse } from "@/types/notification";

/**
 * [GET /api/v1/notifications/unread/count] 읽지 않은 알림 개수 조회
 */
export async function getUnreadNotificationCount(): Promise<number> {
  try {
    console.log(`[백엔드 연동] 읽지 않은 알림 개수 요청`);
    const response = await api.get<NotificationCountResponse>(
      "/notifications/unread/count"
    );
    console.log(`✅ 읽지 않은 알림 개수:`, response.data.unreadCount);
    return response.data.unreadCount;
  } catch (error: any) {
    console.error("❌ 알림 개수 조회 중 오류 발생:", error);
    console.error("❌ 에러 응답:", error.response?.data);
    console.error("❌ 에러 상태:", error.response?.status);
    const message =
      error.response?.data?.message ||
      error.message ||
      "알림 개수를 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [GET /api/v1/notifications] 전체 알림 목록 조회 및 읽음 처리
 *
 * 주의: 이 API를 호출하면 서버에서 모든 알림을 읽음 처리합니다.
 */
export async function getNotifications(): Promise<Notification[]> {
  try {
    console.log(`[백엔드 연동] 알림 목록 조회 요청`);
    const response = await api.get<Notification[]>("/notifications");
    console.log(`✅ 알림 목록 수신:`, response.data.length, "개");
    console.log(`✅ 알림 데이터:`, response.data);
    return response.data;
  } catch (error: any) {
    console.error("❌ 알림 목록 조회 중 오류 발생:", error);
    console.error("❌ 에러 응답:", error.response?.data);
    console.error("❌ 에러 상태:", error.response?.status);
    console.error("❌ 전체 에러:", error);
    const message =
      error.response?.data?.message ||
      error.message ||
      "알림 목록을 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}
