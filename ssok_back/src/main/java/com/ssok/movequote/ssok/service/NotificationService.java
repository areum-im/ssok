package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.Notification;
import com.ssok.movequote.ssok.domain.Notification.NotificationType;
import com.ssok.movequote.ssok.domain.Notification.RecipientRole;
import com.ssok.movequote.ssok.dto.NotificationResponse;
import com.ssok.movequote.ssok.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

  private final NotificationRepository notificationRepository;
  private final SimpMessagingTemplate messagingTemplate; // 💡 WebSocket 사용 시 필요

  /**
   * 알림을 생성하고 저장하며, WebSocket으로 실시간 전송합니다.
   */
  public Notification createNotification(String recipientId, RecipientRole role, NotificationType type, String message, String referenceId) {
    Notification notification = Notification.builder()
        .recipientId(recipientId)
        .recipientRole(role)
        .type(type)
        .message(message)
        .referenceId(referenceId)
        .build();

    Notification savedNotification = notificationRepository.save(notification);

    // 💡 [실시간 알림 로직] WebSocket을 통해 클라이언트에게 알림 전송
    String destination = "/topic/notifications/" + recipientId;
    messagingTemplate.convertAndSend(destination, NotificationResponse.of(savedNotification));

    return savedNotification;
  }

  /**
   * 특정 사용자 + 역할의 안 읽은 알림 개수를 조회합니다.
   */
  @Transactional(readOnly = true)
  public long countUnreadNotifications(String recipientId, RecipientRole role) {
    return notificationRepository.countByRecipientIdAndRecipientRoleAndIsRead(recipientId, role, false);
  }

  /**
   * 특정 사용자 + 역할의 알림 목록을 조회하고, 읽지 않은 알림을 모두 읽음 처리합니다.
   */
  @Transactional
  public List<Notification> getAndMarkAllAsRead(String recipientId, RecipientRole role) {
    try {
      System.out.println("📋 알림 목록 조회 시작 - recipientId: " + recipientId + ", role: " + role);

      // 1. 특정 역할의 모든 알림을 최신순으로 조회
      List<Notification> allNotifications = notificationRepository.findAllByRecipientIdAndRecipientRoleOrderByCreatedAtDesc(recipientId, role);
      System.out.println("✅ 전체 알림 개수: " + allNotifications.size());

      // 2. 특정 역할의 안 읽은 알림을 찾아서 isRead = true로 변경 후 업데이트
      List<Notification> unreadNotifications = notificationRepository.findAllByRecipientIdAndRecipientRoleAndIsRead(recipientId, role, false);
      System.out.println("✅ 읽지 않은 알림 개수: " + unreadNotifications.size());

      for (Notification noti : unreadNotifications) {
        noti.markAsRead(); // markAsRead() 메서드를 통해 isRead 필드 변경
      }

      if (!unreadNotifications.isEmpty()) {
        notificationRepository.saveAll(unreadNotifications);
        System.out.println("✅ 읽음 처리 완료");
      }

      return allNotifications;
    } catch (Exception e) {
      System.err.println("❌ 알림 목록 조회 중 오류 발생: " + e.getMessage());
      e.printStackTrace();
      throw e;
    }
  }
}