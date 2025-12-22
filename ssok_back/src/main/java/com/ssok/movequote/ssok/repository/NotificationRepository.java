package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.Notification;
import com.ssok.movequote.ssok.domain.Notification.RecipientRole;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface NotificationRepository extends MongoRepository<Notification, String> {

    /**
     * 특정 수신자의 모든 알림을 최신순으로 조회합니다.
     * @param recipientId 수신자 ID
     * @return 알림 목록
     */
    List<Notification> findAllByRecipientIdOrderByCreatedAtDesc(String recipientId);

    /**
     * 특정 수신자의 읽지 않은 알림 개수를 조회합니다.
     * @param recipientId 수신자 ID
     * @param isRead 읽음 여부 (false)
     * @return 읽지 않은 알림 개수
     */
    long countByRecipientIdAndIsRead(String recipientId, boolean isRead);

    /**
     * 특정 수신자의 읽음/읽지 않음 상태에 따른 알림 목록을 조회합니다.
     * @param recipientId 수신자 ID
     * @param isRead 읽음 여부
     * @return 알림 목록
     */
    List<Notification> findAllByRecipientIdAndIsRead(String recipientId, boolean isRead);

    /**
     * 특정 수신자 + 역할의 모든 알림을 최신순으로 조회합니다.
     * @param recipientId 수신자 ID
     * @param recipientRole 수신자 역할 (USER/VENDOR)
     * @return 알림 목록
     */
    List<Notification> findAllByRecipientIdAndRecipientRoleOrderByCreatedAtDesc(String recipientId, RecipientRole recipientRole);

    /**
     * 특정 수신자 + 역할의 읽지 않은 알림 개수를 조회합니다.
     * @param recipientId 수신자 ID
     * @param recipientRole 수신자 역할 (USER/VENDOR)
     * @param isRead 읽음 여부 (false)
     * @return 읽지 않은 알림 개수
     */
    long countByRecipientIdAndRecipientRoleAndIsRead(String recipientId, RecipientRole recipientRole, boolean isRead);

    /**
     * 특정 수신자 + 역할의 읽음/읽지 않음 상태에 따른 알림 목록을 조회합니다.
     * @param recipientId 수신자 ID
     * @param recipientRole 수신자 역할 (USER/VENDOR)
     * @param isRead 읽음 여부
     * @return 알림 목록
     */
    List<Notification> findAllByRecipientIdAndRecipientRoleAndIsRead(String recipientId, RecipientRole recipientRole, boolean isRead);
}
