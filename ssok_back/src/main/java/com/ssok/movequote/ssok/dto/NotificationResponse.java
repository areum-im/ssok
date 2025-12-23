package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Notification;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 알림 목록 조회 시 사용되는 응답 DTO.
 */
@Data
@Builder
public class NotificationResponse {

  private String id;
  private String recipientId; // 수신자 ID
  private String recipientRole; // 수신자 역할 (USER, VENDOR)
  private String type;        // 알림 타입 (Enum.name()의 문자열)
  private String message;     // 알림 내용
  private String referenceId; // 관련 객체 ID (예: EstimateRequest ID)
  private boolean isRead;     // 읽음 여부
  private LocalDateTime createdAt; // 알림 생성 시간

  /**
   * Notification 도메인 객체를 Response DTO로 변환하는 팩토리 메서드.
   */
  public static NotificationResponse of(Notification notification) {
    return NotificationResponse.builder()
        .id(notification.getId())
        .recipientId(notification.getRecipientId())
        .recipientRole(notification.getRecipientRole().name()) // Enum -> String
        // Enum 타입을 문자열로 변환하여 클라이언트에 전달합니다.
        .type(notification.getType().name())
        .message(notification.getMessage())
        .referenceId(notification.getReferenceId())
        .isRead(notification.isRead())
        .createdAt(notification.getCreatedAt())
        .build();
  }
}