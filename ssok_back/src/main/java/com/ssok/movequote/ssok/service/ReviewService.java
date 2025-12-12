package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.Notification;
import com.ssok.movequote.ssok.domain.Partner;
import com.ssok.movequote.ssok.domain.Review;
import com.ssok.movequote.ssok.dto.HelpfulToggleResponse;
import com.ssok.movequote.ssok.dto.KeywordStatResponse;
import com.ssok.movequote.ssok.dto.ReviewSaveRequest;
import com.ssok.movequote.ssok.repository.PartnerRepository;
import com.ssok.movequote.ssok.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final PartnerRepository partnerRepository;
    private final NotificationService notificationService;
    private final UserService userService; // UserService 주입

    @Transactional
    public Review createReview(ReviewSaveRequest request, String userId) {
        // 1. 리뷰를 작성할 파트너가 존재하는지 확인
        Partner partner = partnerRepository.findById(request.getPartnerId())
                .orElseThrow(() -> new NoSuchElementException("리뷰를 작성할 파트너를 찾을 수 없습니다: " + request.getPartnerId()));

        // 2. 리뷰어 이름 가져오기
        String reviewerName = userService.getUserNameById(userId); // 가정: UserService에 getUserNameById 메서드가 있음

        // 3. 리뷰(Review) 엔티티 생성 및 저장
        Review review = Review.builder()
                .vendorId(request.getPartnerId())
                .userId(userId)
                .estimateRequestId(request.getEstimateRequestId())
                .rating(request.getRating())
                .content(request.getComment())
                .imageUrls(request.getImageUrls())
                .reviewerName(reviewerName) // 리뷰어 이름 추가
                .partnerName(partner.getName()) // 파트너 이름 추가
                .region(request.getRegion()) // 지역 추가
                .serviceType(request.getServiceType()) // 서비스 타입 추가
                .keywords(request.getKeywords()) // 키워드 추가
                .createdAt(LocalDateTime.now())
                .build();
        Review savedReview = reviewRepository.save(review);

        // 3. 파트너의 평균 평점 및 리뷰 개수 업데이트
        updatePartnerRating(request.getPartnerId());

        // 4. 알림 생성
        String message = "새로운 리뷰가 등록되었습니다: \""
                + savedReview.getContent().substring(0, Math.min(savedReview.getContent().length(), 20)) + "...\"";
        notificationService.createNotification(
                partner.getId(),
                Notification.RecipientRole.VENDOR,
                Notification.NotificationType.NEW_REVIEW,
                message,
                savedReview.getId());

        return savedReview;
    }

    /**
     * 파트너의 평균 평점과 리뷰 개수를 다시 계산하고 업데이트
     */
    private void updatePartnerRating(String partnerId) {
        List<Review> reviews = reviewRepository.findAllByVendorIdOrderByCreatedAtDesc(partnerId);

        if (reviews.isEmpty()) {
            return;
        }

        double averageRating = reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);

        long reviewCount = reviews.size();

        Partner partner = partnerRepository.findById(partnerId).get();
        partner.setRating(averageRating);
        partner.setReviewCount(reviewCount);

        partnerRepository.save(partner);
    }

    /**
     * 특정 업체의 모든 리뷰 조회
     */
    public List<Review> getReviewsByVendor(String vendorId) {
        return reviewRepository.findAllByVendorIdOrderByCreatedAtDesc(vendorId);
    }

    // --------------------------------------------------------------------------
    // ✅ [추가] 모든 리뷰 조회 (최신순 정렬)
    // --------------------------------------------------------------------------

    /**
     * 모든 리뷰 조회 (최신순 정렬)
     */
    public List<Review> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc();
    }

    // --------------------------------------------------------------------------
    // ✅ [추가] 특정 사용자가 작성한 리뷰 조회 (최신순 정렬)
    // --------------------------------------------------------------------------

    /**
     * 특정 사용자가 작성한 모든 리뷰 조회 (최신순)
     */
    public List<Review> getReviewsByUser(String userId) {
        return reviewRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
    }

    /**
     * 리뷰 삭제 (본인만 가능)
     */
    @Transactional
    public void deleteReview(String reviewId, String userId) {
        // 1. 리뷰 존재 여부 확인
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new NoSuchElementException("리뷰를 찾을 수 없습니다: " + reviewId));

        // 2. 본인 확인
        if (!review.getUserId().equals(userId)) {
            throw new IllegalArgumentException("본인이 작성한 리뷰만 삭제할 수 있습니다.");
        }

        // 3. 리뷰 삭제
        String vendorId = review.getVendorId();
        reviewRepository.deleteById(reviewId);

        // 4. 파트너 평점 재계산
        updatePartnerRating(vendorId);
    }

    /**
     * 리뷰 수정 (본인만 가능)
     */
    @Transactional
    public Review updateReview(String reviewId, ReviewSaveRequest request, String userId) {
        // 1. 리뷰 존재 여부 확인
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new NoSuchElementException("리뷰를 찾을 수 없습니다: " + reviewId));

        System.out.println("======= 리뷰 수정 권한 확인 =======");
        System.out.println("요청한 사용자 ID: " + userId);
        System.out.println("리뷰 작성자 ID: " + review.getUserId());
        System.out.println("================================");

        // 2. 본인 확인
        if (!review.getUserId().equals(userId)) {
            throw new IllegalArgumentException("본인이 작성한 리뷰만 수정할 수 있습니다.");
        }

        // 3. 리뷰 내용 수정
        review.setRating(request.getRating());
        review.setContent(request.getComment());
        review.setImageUrls(request.getImageUrls());
        review.setUpdatedAt(LocalDateTime.now());

        Review updatedReview = reviewRepository.save(review);

        // 4. 파트너 평점 재계산
        updatePartnerRating(review.getVendorId());

        return updatedReview;
    }

    /**
     * 리뷰의 '도움돼요' 상태를 토글하고 helpfulCount를 업데이트합니다.
     *
     * @param reviewId 리뷰 ID
     * @param userId   '도움돼요'를 누른 사용자 ID
     * @return 업데이트된 helpfulCount와 현재 사용자의 '도움돼요' 상태 (true: 누름, false: 안 누름)
     */
    @Transactional
    public HelpfulToggleResponse toggleHelpful(String reviewId, String userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new NoSuchElementException("리뷰를 찾을 수 없습니다: " + reviewId));

        // helpfulUserIds가 null이면 빈 HashSet으로 초기화
        if (review.getHelpfulUserIds() == null) {
            review.setHelpfulUserIds(new HashSet<>());
        }

        boolean isHelpfulClicked;
        if (review.getHelpfulUserIds().contains(userId)) {
            // 이미 '도움돼요'를 눌렀으면 취소
            review.getHelpfulUserIds().remove(userId);
            review.setHelpfulCount(review.getHelpfulCount() - 1);
            isHelpfulClicked = false;
        } else {
            // '도움돼요'를 누르지 않았으면 추가
            review.getHelpfulUserIds().add(userId);
            review.setHelpfulCount(review.getHelpfulCount() + 1);
            isHelpfulClicked = true;
        }

        reviewRepository.save(review); // 변경사항 저장

        return new HelpfulToggleResponse(review.getHelpfulCount(), isHelpfulClicked);
    }

    /**
     * 인기 키워드 TOP N 조회
     *
     * @param limit 반환할 키워드 개수 (기본값: 6)
     * @return 키워드와 카운트 리스트 (많은 순서대로 정렬)
     */
    public List<KeywordStatResponse> getTopKeywords(int limit) {
        // 1. 모든 리뷰 가져오기
        List<Review> reviews = reviewRepository.findAll();

        // 2. 키워드 카운트 맵 만들기
        Map<String, Integer> keywordCount = new HashMap<>();
        for (Review review : reviews) {
            if (review.getKeywords() != null) {
                for (String keyword : review.getKeywords()) {
                    keywordCount.put(keyword, keywordCount.getOrDefault(keyword, 0) + 1);
                }
            }
        }

        // 3. 카운트 많은 순으로 정렬해서 상위 N개만 리턴
        return keywordCount.entrySet().stream()
                .sorted((a, b) -> b.getValue().compareTo(a.getValue())) // 내림차순 정렬
                .limit(limit)
                .map(entry -> new KeywordStatResponse(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());
    }

    // --------------------------------------------------------------------------
    // ✅ [추가] 파트너가 리뷰에 답글 작성
    // --------------------------------------------------------------------------

    /**
     * 파트너가 리뷰에 답글을 작성합니다.
     *
     * @param reviewId    리뷰 ID
     * @param vendorReply 답글 내용
     * @param vendorId    현재 로그인한 파트너 ID
     * @return 업데이트된 리뷰
     */
    @Transactional
    public Review replyToReview(String reviewId, String vendorReply, String vendorId) {
        // 1. 리뷰 존재 여부 확인
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new NoSuchElementException("리뷰를 찾을 수 없습니다: " + reviewId));

        // 2. 본인 리뷰인지 확인 (해당 파트너에 대한 리뷰인지)
        if (!review.getVendorId().equals(vendorId)) {
            throw new IllegalArgumentException("본인에게 작성된 리뷰에만 답글을 달 수 있습니다.");
        }

        // 3. 답글 작성
        review.setVendorReply(vendorReply);
        review.setRepliedAt(LocalDateTime.now());
        review.setUpdatedAt(LocalDateTime.now());

        Review updatedReview = reviewRepository.save(review);

        // 4. 💡 [알림 생성] 리뷰 작성자에게 답글 알림 전송
        String message = "파트너가 회원님의 리뷰에 답글을 남겼습니다.";
        notificationService.createNotification(
                review.getUserId(),
                Notification.RecipientRole.USER,
                Notification.NotificationType.REVIEW_REPLY,
                message,
                reviewId);

        return updatedReview;
    }

    /**
     * 파트너가 작성한 답글 삭제
     * @param reviewId 리뷰 ID
     * @param vendorId 파트너(벤더) ID
     * @return 업데이트된 리뷰
     */
    public Review deleteReply(String reviewId, String vendorId) {
        // 1. 리뷰 존재 여부 확인
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new NoSuchElementException("리뷰를 찾을 수 없습니다: " + reviewId));

        // 2. 본인 리뷰인지 확인 (해당 파트너에 대한 리뷰인지)
        if (!review.getVendorId().equals(vendorId)) {
            throw new IllegalArgumentException("본인에게 작성된 리뷰의 답글만 삭제할 수 있습니다.");
        }

        // 3. 답글이 존재하는지 확인
        if (review.getVendorReply() == null || review.getVendorReply().isEmpty()) {
            throw new IllegalArgumentException("삭제할 답글이 없습니다.");
        }

        // 4. 답글 삭제 (null로 설정)
        review.setVendorReply(null);
        review.setRepliedAt(null);
        review.setUpdatedAt(LocalDateTime.now());

        Review updatedReview = reviewRepository.save(review);

        System.out.println("✅ [deleteReply] 답글이 삭제되었습니다. reviewId: " + reviewId);

        return updatedReview;
    }
}