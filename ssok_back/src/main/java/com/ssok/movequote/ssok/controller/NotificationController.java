package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.Notification;
import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.NotificationResponse;
import com.ssok.movequote.ssok.dto.NotificationCountResponse;
import com.ssok.movequote.ssok.service.NotificationService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

  private final NotificationService notificationService;

  /**
   * GET /api/v1/notifications/unread/count : 안 읽은 알림 개수 조회
   * @return NotificationCountResponse
   */
  @GetMapping("/unread/count")
  public ResponseEntity<NotificationCountResponse> getUnreadCount(@AuthenticationPrincipal User user) {
    long count = notificationService.countUnreadNotifications(user.getId());

    NotificationCountResponse response = NotificationCountResponse.builder()
        .unreadCount(count)
        .build();

    return ResponseEntity.ok(response);
  }

  /**
   * GET /api/v1/notifications : 전체 알림 목록 조회 및 읽음 처리
   * @return List<NotificationResponse>
   */
  @GetMapping
  public ResponseEntity<List<NotificationResponse>> getNotifications(@AuthenticationPrincipal User user) {
    // 서비스에서 알림 목록 조회와 동시에 모두 읽음 처리
    List<Notification> notifications = notificationService.getAndMarkAllAsRead(user.getId());

    List<NotificationResponse> responses = notifications.stream()
        .map(NotificationResponse::of)
        .collect(Collectors.toList());

    return ResponseEntity.ok(responses);
  }
}