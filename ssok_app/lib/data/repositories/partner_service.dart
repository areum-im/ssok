import '../../core/network/dio_client.dart';
import '../models/partner.dart';

/// 파트너(업체) 관련 API 서비스
/// 웹: src/app/api/partnerService.ts
class PartnerService {
  final DioClient _dioClient;

  PartnerService(this._dioClient);

  /// 필터링 및 정렬된 파트너 목록 조회
  /// GET /api/v1/partners
  /// @param category 카테고리 (예: 'MOVING')
  /// @param region 지역 (예: '서울', '서울 강남구')
  /// @param search 검색어 (업체명 또는 서비스)
  /// @param sortKey 정렬 기준 (recommended, rating, reviewCount, createdAt)
  /// @param sortDirection 정렬 방향 (asc, desc)
  /// @param page 페이지 번호 (0부터 시작)
  /// @param size 페이지 크기
  Future<PartnerListResponse> getFilteredPartners({
    String? category,
    String? region,
    String? search,
    String? sortKey,
    String? sortDirection,
    int? page,
    int? size,
  }) async {
    try {
      final queryParams = <String, dynamic>{};

      if (category != null) queryParams['category'] = category;
      if (region != null && region != '전체') queryParams['region'] = region;
      if (search != null && search.isNotEmpty) queryParams['search'] = search;
      if (sortKey != null) queryParams['sortKey'] = sortKey;
      if (sortDirection != null) queryParams['sortDirection'] = sortDirection;
      if (page != null) queryParams['page'] = page;
      if (size != null) queryParams['size'] = size;

      final response = await _dioClient.dio.get(
        '/partners',
        queryParameters: queryParams,
      );

      return PartnerListResponse.fromJson(response.data);
    } catch (e) {
      throw Exception('파트너 목록을 불러오는데 실패했습니다: $e');
    }
  }

  /// 특정 파트너의 상세 정보 조회
  /// GET /api/v1/partners/{id}
  Future<Partner> getPartnerDetails(String id) async {
    try {
      final response = await _dioClient.dio.get('/partners/$id');
      return Partner.fromJson(response.data);
    } catch (e) {
      throw Exception('파트너 정보를 불러오는데 실패했습니다: $e');
    }
  }

  /// 모든 활성 파트너 목록 조회 (리뷰 작성용 등)
  /// GET /api/v1/partners/all
  Future<List<Partner>> getAllPartners() async {
    try {
      final response = await _dioClient.dio.get('/partners/all');
      final List<dynamic> data = response.data;
      return data.map((json) => Partner.fromJson(json)).toList();
    } catch (e) {
      throw Exception('파트너 목록을 불러오는데 실패했습니다: $e');
    }
  }
}
