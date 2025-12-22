package com.ssok.movequote.ssok.domain;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

// MongoDB의 'notifications' 컬렉션에 매핑
@Document(collection = "notifications")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

  @Id
  private String id; // MongoDB ObjectId

  private String recipientId; // 수신자 ID (User/Vendor ID)
  private RecipientRole recipientRole; // 수신자 역할 (USER or VENDOR)
  private NotificationType type; // 알림 타입 (Enum으로 관리)
  private String message; // 알림 내용
  private String referenceId; // 관련 객체 ID (EstimateRequest ID, Quote ID 등)

  @Builder.Default
  private boolean isRead = false; // 읽음 여부 (기본값 false)

  @CreatedDate
  private LocalDateTime createdAt; // 알림 생성 시간

  // 알림을 읽음 처리하는 메서드
  public void markAsRead() {
    this.isRead = true;
  }

  // 수신자 역할 정의 Enum
  public enum RecipientRole {
    USER, // 일반 고객
    VENDOR // 파트너
  }

  // 알림 타입 정의 Enum (앞서 정의한 시나리오 기반)
  public enum NotificationType {
    // 고객(USER) 대상
    NEW_QUOTE_ARRIVED, // 새로운 견적 도착
    QUOTE_REQUEST_CLOSED, // 견적 요청 마감/취소
    QUOTE_SELECTED, // 견적 낙찰 확정
    REVIEW_REQUEST, // 리뷰 작성 요청
    REVIEW_REPLY, // 리뷰 답글 도착
    MOVE_COMPLETED, // 이사 완료 (기존 데이터 호환용)

    // 파트너(VENDOR) 대상
    NEW_ESTIMATE_REQUEST, // 신규 견적 요청 등록
    DESIGNATED_REQUEST, // 파트너 지정 요청
    QUOTE_SUCCESS, // 내가 제출한 견적 낙찰 성공
    PORTFOLIO_VIEW_COUNT, // 포트폴리오 조회수 달성
    NEW_REVIEW // 새로운 후기/리뷰 도착
  }
}