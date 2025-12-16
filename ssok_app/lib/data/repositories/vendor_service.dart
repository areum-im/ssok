import '../../core/network/dio_client.dart';
import '../models/vendor.dart';
import '../models/review.dart';

/// 벤더(파트너) 관련 API 서비스
/// 웹: src/app/api/vendorService.ts
class VendorService {
  final DioClient _dioClient;

  VendorService(this._dioClient);

  /// 벤더 대시보드 통계 조회
  /// GET /api/v1/vendors/dashboard
  /// @requires ROLE_VENDOR
  Future<VendorDashboardResponse> getVendorDashboard() async {
    try {
      final response = await _dioClient.dio.get('/vendors/dashboard');
      return VendorDashboardResponse.fromJson(response.data);
    } catch (e) {
      throw Exception('대시보드를 불러오는데 실패했습니다: $e');
    }
  }

  /// 벤더가 볼 수 있는 견적 요청 목록 조회
  /// GET /api/v1/vendors/estimates
  /// @requires ROLE_VENDOR
  /// @returns 역경매(AUCTION) 또는 지정된 직접 요청(DIRECT) 목록
  Future<List<VendorEstimateListResponse>> getVendorEstimates() async {
    try {
      final response = await _dioClient.dio.get('/vendors/estimates');
      final List<dynamic> data = response.data;
      return data
          .map((json) => VendorEstimateListResponse.fromJson(json))
          .toList();
    } catch (e) {
      throw Exception('견적 요청 목록을 불러오는데 실패했습니다: $e');
    }
  }

  /// 견적 제출
  /// POST /api/v1/vendors/quotes
  /// @requires ROLE_VENDOR
  Future<void> submitQuote(VendorQuoteSubmitRequest request) async {
    try {
      await _dioClient.dio.post('/vendors/quotes', data: request.toJson());
    } catch (e) {
      throw Exception('견적 제출에 실패했습니다: $e');
    }
  }

  /// 벤더가 보낸 견적 목록 조회
  /// GET /api/v1/vendors/quotes/sent
  /// @requires ROLE_VENDOR
  Future<List<SentQuoteResponse>> getMySentQuotes() async {
    try {
      final response = await _dioClient.dio.get('/vendors/quotes/sent');
      final List<dynamic> data = response.data;
      return data.map((json) => SentQuoteResponse.fromJson(json)).toList();
    } catch (e) {
      throw Exception('보낸 견적 목록을 불러오는데 실패했습니다: $e');
    }
  }

  /// 벤더의 리뷰 목록 조회
  /// GET /api/v1/vendors/reviews
  /// @requires ROLE_VENDOR
  Future<List<ReviewResponse>> getVendorReviews(String vendorId) async {
    try {
      final response = await _dioClient.dio.get('/reviews/vendor/$vendorId');
      final List<dynamic> data = response.data;
      return data.map((json) => ReviewResponse.fromJson(json)).toList();
    } catch (e) {
      throw Exception('리뷰 목록을 불러오는데 실패했습니다: $e');
    }
  }

  /// 리뷰에 답글 작성
  /// POST /api/v1/reviews/{reviewId}/reply
  /// @requires ROLE_VENDOR
  Future<ReviewResponse> replyToReview(
      String reviewId, String vendorReply) async {
    try {
      final response = await _dioClient.dio.post(
        '/reviews/$reviewId/reply',
        data: {'vendorReply': vendorReply},
      );
      return ReviewResponse.fromJson(response.data);
    } catch (e) {
      throw Exception('답글 작성에 실패했습니다: $e');
    }
  }

  /// 리뷰 답글 삭제
  /// DELETE /api/v1/reviews/{reviewId}/reply
  /// @requires ROLE_VENDOR
  Future<ReviewResponse> deleteReply(String reviewId) async {
    try {
      final response =
          await _dioClient.dio.delete('/reviews/$reviewId/reply');
      return ReviewResponse.fromJson(response.data);
    } catch (e) {
      throw Exception('답글 삭제에 실패했습니다: $e');
    }
  }

  /// 포트폴리오 목록 조회
  /// GET /api/v1/vendors/portfolios
  /// @requires ROLE_VENDOR
  Future<List<PortfolioResponse>> getMyPortfolios() async {
    try {
      final response = await _dioClient.dio.get('/vendors/portfolios');
      final List<dynamic> data = response.data;
      return data.map((json) => PortfolioResponse.fromJson(json)).toList();
    } catch (e) {
      throw Exception('포트폴리오 목록을 불러오는데 실패했습니다: $e');
    }
  }

  /// 포트폴리오 생성
  /// POST /api/v1/vendors/portfolios
  /// @requires ROLE_VENDOR
  Future<PortfolioResponse> createPortfolio(
      PortfolioSaveRequest request) async {
    try {
      final response =
          await _dioClient.dio.post('/vendors/portfolios', data: request.toJson());
      return PortfolioResponse.fromJson(response.data);
    } catch (e) {
      throw Exception('포트폴리오 생성에 실패했습니다: $e');
    }
  }

  /// 포트폴리오 수정
  /// PUT /api/v1/vendors/portfolios/{portfolioId}
  /// @requires ROLE_VENDOR
  Future<PortfolioResponse> updatePortfolio(
      String portfolioId, PortfolioSaveRequest request) async {
    try {
      final response = await _dioClient.dio.put(
        '/vendors/portfolios/$portfolioId',
        data: request.toJson(),
      );
      return PortfolioResponse.fromJson(response.data);
    } catch (e) {
      throw Exception('포트폴리오 수정에 실패했습니다: $e');
    }
  }

  /// 포트폴리오 삭제
  /// DELETE /api/v1/vendors/portfolios/{portfolioId}
  /// @requires ROLE_VENDOR
  Future<void> deletePortfolio(String portfolioId) async {
    try {
      await _dioClient.dio.delete('/vendors/portfolios/$portfolioId');
    } catch (e) {
      throw Exception('포트폴리오 삭제에 실패했습니다: $e');
    }
  }
}
