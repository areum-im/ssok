import '../models/estimate_request.dart';
import '../../core/network/dio_client.dart';
import '../../core/network/api_constants.dart';
import 'package:dio/dio.dart';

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

  // =======================================================
  // 💡 [NEW] 2단계 결제 시스템 API
  // =======================================================

  /// 선입금 처리 (Mock)
  /// [PATCH /estimates/{id}/deposit]
  /// @param estimateId - 견적 요청 ID
  Future<Map<String, dynamic>> processDeposit(String estimateId) async {
    try {
      print('[EstimateService] 선입금 처리 - estimateId: $estimateId');

      final response = await _dioClient.dio.patch(
        '${ApiConstants.estimateRequests}/$estimateId/deposit',
      );

      print('[EstimateService] 선입금 처리 완료: ${response.data}');
      return response.data as Map<String, dynamic>;
    } catch (e) {
      print('[EstimateService] 선입금 처리 실패: $e');
      throw Exception('선입금 처리 실패: $e');
    }
  }

  /// 이사 완료 처리 (사진 업로드 포함)
  /// [POST /estimates/{id}/complete]
  /// @param estimateId - 견적 요청 ID
  /// @param photoUrls - 이사 완료 사진 URL 리스트
  /// @param message - 파트너 완료 메시지 (선택)
  Future<Map<String, dynamic>> completeMove({
    required String estimateId,
    required List<String> photoUrls,
    String? message,
  }) async {
    try {
      print('[EstimateService] 이사 완료 처리 - estimateId: $estimateId');

      final response = await _dioClient.dio.post(
        '${ApiConstants.estimateRequests}/$estimateId/complete',
        data: {
          'completionPhotos': photoUrls,
          if (message != null) 'completionMessage': message,
        },
      );

      print('[EstimateService] 이사 완료 처리 완료: ${response.data}');
      return response.data as Map<String, dynamic>;
    } catch (e) {
      print('[EstimateService] 이사 완료 처리 실패: $e');
      throw Exception('이사 완료 처리 실패: $e');
    }
  }

  /// 잔금 처리 (Mock)
  /// [PATCH /estimates/{id}/balance]
  /// @param estimateId - 견적 요청 ID
  Future<Map<String, dynamic>> processBalance(String estimateId) async {
    try {
      print('[EstimateService] 잔금 처리 - estimateId: $estimateId');

      final response = await _dioClient.dio.patch(
        '${ApiConstants.estimateRequests}/$estimateId/balance',
      );

      print('[EstimateService] 잔금 처리 완료: ${response.data}');
      return response.data as Map<String, dynamic>;
    } catch (e) {
      print('[EstimateService] 잔금 처리 실패: $e');
      throw Exception('잔금 처리 실패: $e');
    }
  }

  /// 이사 완료 사진 조회
  /// [GET /estimates/{id}/completion-photos]
  /// @param estimateId - 견적 요청 ID
  Future<List<String>> getCompletionPhotos(String estimateId) async {
    try {
      print('[EstimateService] 완료 사진 조회 - estimateId: $estimateId');

      final response = await _dioClient.dio.get(
        '${ApiConstants.estimateRequests}/$estimateId/completion-photos',
      );

      print('[EstimateService] 완료 사진 조회 완료: ${response.data}');
      return List<String>.from(response.data);
    } catch (e) {
      print('[EstimateService] 완료 사진 조회 실패: $e');
      throw Exception('완료 사진 조회 실패: $e');
    }
  }

  /// 이사 완료 사진 업로드
  /// [백엔드 연동] POST /api/v1/estimates/upload-completion-photo
  /// @param filePath - 업로드할 이미지 파일 경로
  /// @return 업로드된 이미지 URL
  Future<String> uploadCompletionPhoto(String filePath) async {
    try {
      print('[EstimateService] 사진 업로드 시작 - filePath: $filePath');

      // FormData 생성
      final formData = FormData.fromMap({
        'image': await MultipartFile.fromFile(
          filePath,
          filename: filePath.split('/').last,
        ),
      });

      // 업로드 요청
      final response = await _dioClient.dio.post(
        '${ApiConstants.estimateRequests}/upload-completion-photo',
        data: formData,
      );

      print('[EstimateService] 사진 업로드 완료: ${response.data}');

      // 응답에서 imageUrl 추출
      final imageUrl = response.data['imageUrl'] as String;
      return imageUrl;
    } catch (e) {
      print('[EstimateService] 사진 업로드 실패: $e');
      throw Exception('사진 업로드 실패: $e');
    }
  }
}
