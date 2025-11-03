package com.ssok.movequote.ssok.dto;

import lombok.Builder;
import lombok.Data;

/**
 * 안 읽은 알림 개수를 위한 응답 DTO (헤더 뱃지용).
 */
@Data
@Builder
public class NotificationCountResponse {

  private long unreadCount; // 안 읽은 알림 총 개수

  // 이 DTO는 서비스 레이어에서 long 값을 받아 빌드하여 사용합니다.
}