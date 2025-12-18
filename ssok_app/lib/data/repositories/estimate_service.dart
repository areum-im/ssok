import '../models/estimate_request.dart';
import '../../core/network/dio_client.dart';
import '../../core/network/api_constants.dart';

/// 견적 요청 관련 API 서비스
class EstimateService {
  final DioClient _dioClient;

  EstimateService(this._dioClient);

  /// 견적 요청 제출
  Future<Map<String, dynamic>> submitEstimateRequest(
    EstimateRequest request,
  ) async {
    try {
      final response = await _dioClient.dio.post(
        ApiConstants.estimateRequests,
        data: request.toJson(),
      );

      return response.data as Map<String, dynamic>;
    } catch (e) {
      throw Exception('견적 요청 제출 실패: $e');
    }
  }

  /// 내 견적 요청 목록 조회
  Future<List<Map<String, dynamic>>> getMyEstimateRequests() async {
    try {
      final response = await _dioClient.dio.get(
        ApiConstants.myEstimateRequests,
      );

      return List<Map<String, dynamic>>.from(response.data);
    } catch (e) {
      throw Exception('견적 요청 목록 조회 실패: $e');
    }
  }

  /// 견적 요청 상세 조회
  Future<Map<String, dynamic>> getEstimateRequestById(String id) async {
    try {
      final response = await _dioClient.dio.get(
        '${ApiConstants.estimateRequests}/$id',
      );

      return response.data as Map<String, dynamic>;
    } catch (e) {
      throw Exception('견적 요청 상세 조회 실패: $e');
    }
  }

  /// 특정 견적 요청에 대한 견적 목록 조회
  /// [GET /estimates/{id}/quotes]
  /// @param estimateId - 견적 요청 ID
  Future<List<Map<String, dynamic>>> getQuotesForRequest(
    String estimateId,
  ) async {
    try {
      print('[EstimateService] 견적 목록 조회 - estimateId: $estimateId');

      final response = await _dioClient.dio.get(
        '${ApiConstants.estimateRequests}/$estimateId/quotes',
      );

      print('[EstimateService] 견적 목록 조회 완료: ${response.data}');
      return List<Map<String, dynamic>>.from(response.data);
    } catch (e) {
      print('[EstimateService] 견적 목록 조회 실패: $e');
      throw Exception('견적 목록 조회 실패: $e');
    }
  }

  /// 특정 견적 선택 (업체 선택)
  /// [PATCH /estimates/{estimateId}/select/{quoteId}]
  /// @param estimateId - 견적 요청 ID
  /// @param quoteId - 선택할 견적 ID
  Future<void> selectQuote(String estimateId, String quoteId) async {
    try {
      print(
        '[EstimateService] 견적 선택 - estimateId: $estimateId, quoteId: $quoteId',
      );

      final response = await _dioClient.dio.patch(
        '${ApiConstants.estimateRequests}/$estimateId/select/$quoteId',
      );

      print('[EstimateService] 견적 선택 완료: ${response.data}');
    } catch (e) {
      print('[EstimateService] 견적 선택 실패: $e');
      throw Exception('견적 선택 실패: $e');
    }
  }
}
