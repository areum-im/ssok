/// API 상수 정의
///
/// 백엔드 서버 URL 및 엔드포인트 경로를 관리합니다.
class ApiConstants {
  // ===== 베이스 URL =====
  // [TODO] 실제 배포 시 서버 URL로 변경 필요
  // static const String baseUrl = 'http://10.0.2.2:8080'; // Android 에뮬레이터용
  static const String baseUrl = 'http://10.100.203.41:8080'; // 실제 폰 테스트용 (PC IP)
  // static const String baseUrl = 'http://localhost:8080'; // iOS 시뮬레이터용
  // static const String baseUrl = 'https://api.ssok.com'; // 실제 배포 서버

  // ===== API 버전 =====
  static const String apiVersion = '/api/v1';

  // ===== 타임아웃 설정 =====
  static const Duration connectTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 30);

  // ===== 엔드포인트 경로 =====

  // 인증 관련
  static const String login = '/users/login';
  static const String signup = '/users/signup';
  static const String logout = '/users/logout';

  // 사용자 관련
  static const String userProfile = '/users/my';
  static const String updateProfile = '/users/my';

  // 레이아웃 관련
  static const String layouts = '/layouts';
  static String layoutById(String id) => '/layouts/$id';

  // 견적 관련
  static const String estimates = '/estimates';
  static String estimateById(String id) => '/estimates/$id';

  // 견적 요청 관련
  static const String estimateRequests = '/estimates';
  static const String myEstimateRequests = '/estimates/my';
  static String estimateRequestById(String id) => '/estimates/$id';

  // 파트너 관련
  static const String partners = '/partners';
  static String partnerById(String id) => '/partners/$id';

  // 리뷰 관련
  static const String reviews = '/reviews';
  static String reviewById(String id) => '/reviews/$id';

  // ===== 헤더 키 =====
  static const String authorizationHeader = 'Authorization';
  static const String contentTypeHeader = 'Content-Type';
  static const String acceptHeader = 'Accept';

  // ===== 컨텐츠 타입 =====
  static const String jsonContentType = 'application/json';
}
