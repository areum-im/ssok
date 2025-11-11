package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.Notification;
import com.ssok.movequote.ssok.domain.Partner;
import com.ssok.movequote.ssok.domain.Review;
import com.ssok.movequote.ssok.dto.ReviewSaveRequest;
import com.ssok.movequote.ssok.repository.PartnerRepository;
import com.ssok.movequote.ssok.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final PartnerRepository partnerRepository;
    private final NotificationService notificationService; // 💡 알림 서비스 주입

    @Transactional
    public Review createReview(ReviewSaveRequest request, String userId) {
        // 1. 리뷰를 작성할 파트너가 존재하는지 확인
        Partner partner = partnerRepository.findById(request.getPartnerId())
            .orElseThrow(() -> new NoSuchElementException("리뷰를 작성할 파트너를 찾을 수 없습니다: " + request.getPartnerId()));

        // TODO: 사용자가 이 파트너와 실제로 계약을 완료했는지 확인하는 로직 추가 (예: EstimateRequest의 상태가 'COMPLETED'이고, finalVendorId가 일치하는지 검증)

        // 2. 리뷰(Review) 엔티티 생성 및 저장
        Review review = Review.builder()
            .vendorId(request.getPartnerId())
            .userId(userId)
            .estimateRequestId(request.getEstimateRequestId())
            .rating(request.getRating())
            .content(request.getComment()) // DTO의 comment를 content 필드에 매핑
            .imageUrls(request.getImageUrls()) // 💡 이미지 URL 목록 추가
            .createdAt(LocalDateTime.now())
            .build();
        Review savedReview = reviewRepository.save(review);

        // 3. 파트너의 평균 평점 및 리뷰 개수 업데이트
        updatePartnerRating(request.getPartnerId());

        // 4. 💡 [알림 생성] 파트너에게 새로운 리뷰가 등록되었음을 알림
        String message = "새로운 리뷰가 등록되었습니다: \"" + savedReview.getContent().substring(0, Math.min(savedReview.getContent().length(), 20)) + "...\"";
        notificationService.createNotification(
            partner.getId(),
            Notification.RecipientRole.VENDOR,
            Notification.NotificationType.NEW_REVIEW,
            message,
            savedReview.getId() // 관련 객체 ID로 리뷰 ID를 전달
        );

        return savedReview;
    }

    /**
     * 특정 파트너의 모든 리뷰를 기반으로 평균 평점과 리뷰 개수를 다시 계산하고 업데이트합니다.
     * @param partnerId 업데이트할 파트너의 ID
     */
    private void updatePartnerRating(String partnerId) {
        // 파트너의 모든 리뷰를 가져옴
        List<Review> reviews = reviewRepository.findAllByVendorIdOrderByCreatedAtDesc(partnerId);

        if (reviews.isEmpty()) {
            return; // 리뷰가 없으면 업데이트하지 않음
        }

        // 평균 평점 계산
        double averageRating = reviews.stream()
            .mapToInt(Review::getRating)
            .average()
            .orElse(0.0);

        // 리뷰 개수
        long reviewCount = reviews.size();

        // 파트너 정보 업데이트
        Partner partner = partnerRepository.findById(partnerId).get(); // 위에서 존재 확인했으므로 .get() 사용
        partner.setRating(averageRating);
        partner.setReviewCount(reviewCount);

        partnerRepository.save(partner);
    }

    /**
     * ✅ 추가: 특정 업체(vendor)의 모든 리뷰 조회
     * @param vendorId 조회할 업체 ID
     * @return 해당 업체의 리뷰 목록 (최신순)
     */
    public List<Review> getReviewsByVendor(String vendorId) {
        return reviewRepository.findAllByVendorIdOrderByCreatedAtDesc(vendorId);
    }
}