import '../../core/network/dio_client.dart';
import '../models/review.dart';

/// 리뷰 관련 API 서비스
/// 웹: src/app/api/reviewService.ts
class ReviewService {
  final DioClient _dioClient;

  ReviewService(this._dioClient);

  /// 내가 쓴 리뷰 목록 조회
  /// GET /api/v1/reviews/my
  /// @requires 인증 필요 (JWT)
  Future<List<ReviewResponse>> getMyReviews() async {
    try {
      final response = await _dioClient.dio.get('/reviews/my');
      final List<dynamic> data = response.data;
      return data.map((json) => ReviewResponse.fromJson(json)).toList();
    } catch (e) {
      throw Exception('내 리뷰를 불러오는데 실패했습니다: $e');
    }
  }

  /// 모든 리뷰 목록 조회 (전체 이용후기)
  /// GET /api/v1/reviews/all
  Future<List<ReviewResponse>> getAllReviews() async {
    try {
      final response = await _dioClient.dio.get('/reviews/all');
      final List<dynamic> data = response.data;
      return data.map((json) => ReviewResponse.fromJson(json)).toList();
    } catch (e) {
      throw Exception('리뷰를 불러오는데 실패했습니다: $e');
    }
  }

  /// 특정 파트너의 리뷰 목록 조회
  /// GET /api/v1/reviews/vendor/{vendorId}
  Future<List<ReviewResponse>> getReviewsByVendor(String vendorId) async {
    try {
      final response = await _dioClient.dio.get('/reviews/vendor/$vendorId');
      final List<dynamic> data = response.data;
      return data.map((json) => ReviewResponse.fromJson(json)).toList();
    } catch (e) {
      throw Exception('파트너 리뷰를 불러오는데 실패했습니다: $e');
    }
  }

  /// 리뷰 삭제
  /// DELETE /api/v1/reviews/{reviewId}
  /// @requires 인증 필요 (JWT)
  Future<void> deleteReview(String reviewId) async {
    try {
      await _dioClient.dio.delete('/reviews/$reviewId');
    } catch (e) {
      throw Exception('리뷰 삭제에 실패했습니다: $e');
    }
  }

  /// 리뷰 수정
  /// PUT /api/v1/reviews/{reviewId}
  /// @requires 인증 필요 (JWT)
  Future<ReviewResponse> updateReview(
    String reviewId,
    Map<String, dynamic> reviewData,
  ) async {
    try {
      final response = await _dioClient.dio.put(
        '/reviews/$reviewId',
        data: reviewData,
      );
      return ReviewResponse.fromJson(response.data);
    } catch (e) {
      throw Exception('리뷰 수정에 실패했습니다: $e');
    }
  }

  /// 리뷰 작성
  /// POST /api/v1/reviews
  /// @requires 인증 필요 (JWT)
  /// @param estimateRequestId - 견적 요청 ID
  /// @param partnerId - 파트너 ID
  /// @param rating - 별점 (1-5)
  /// @param comment - 리뷰 내용
  /// @param imageUrls - 사진 URL 리스트 (선택)
  Future<ReviewResponse> submitReview({
    required String estimateRequestId,
    required String partnerId,
    required int rating,
    required String comment,
    List<String>? imageUrls,
  }) async {
    try {
      final response = await _dioClient.dio.post(
        '/reviews',
        data: {
          'estimateRequestId': estimateRequestId,
          'partnerId': partnerId,
          'rating': rating,
          'comment': comment,
          if (imageUrls != null && imageUrls.isNotEmpty) 'imageUrls': imageUrls,
        },
      );
      return ReviewResponse.fromJson(response.data);
    } catch (e) {
      throw Exception('리뷰 작성에 실패했습니다: $e');
    }
  }
}
