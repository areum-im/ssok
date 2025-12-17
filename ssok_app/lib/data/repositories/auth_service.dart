import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/network/dio_client.dart';
import '../../core/network/api_constants.dart';
import '../models/user.dart';

/// 인증 관련 API 서비스
///
/// 웹 프로젝트의 authService.ts와 동일한 기능을 제공합니다.
/// - 로그인 (login)
/// - 회원가입 (signUp)
/// - 로그아웃 (logout)
/// - 프로필 조회 (fetchMyProfile)
class AuthService {
  final DioClient _dioClient;

  AuthService(this._dioClient);

  /// [POST /users/signup] 회원가입 요청
  ///
  /// 웹: authService.ts의 signUp() 함수와 동일
  Future<UserResponse> signUp(UserSignUpRequest userData) async {
    try {
      final response = await _dioClient.dio.post(
        ApiConstants.signup,
        data: userData.toJson(),
      );

      return UserResponse.fromJson(response.data);
    } on DioException catch (e) {
      // 백엔드에서 던진 오류 메시지를 프론트엔드로 전달
      final message = e.response?.data?['message'] ?? '회원가입 중 오류가 발생했습니다.';
      throw Exception(message);
    }
  }

  /// [POST /users/login] 로그인, JWT 토큰 획득, 그리고 전체 프로필 정보 조회
  ///
  /// 웹: authService.ts의 login() 함수와 동일
  ///
  /// 1. 로그인 요청으로 토큰 획득
  /// 2. 토큰을 SharedPreferences에 저장
  /// 3. 토큰을 사용하여 전체 사용자 프로필 정보 조회
  /// 4. 전체 프로필 반환
  Future<UserResponse> login(UserLoginRequest loginData) async {
    try {
      // 1. 로그인 요청으로 토큰 획득
      final loginResponse = await _dioClient.dio.post(
        ApiConstants.login,
        data: loginData.toJson(),
      );

      final loginResult = UserLoginResponse.fromJson(loginResponse.data);
      final token = loginResult.token;

      // 2. 토큰을 SharedPreferences에 저장 (다음 요청부터 자동으로 사용됨)
      await _setAuthToken(token);

      // 3. 토큰을 사용하여 전체 사용자 프로필 정보 조회
      final userProfile = await fetchMyProfile();

      return userProfile; // 전체 프로필 반환
    } on DioException catch (e) {
      final message = e.response?.data?['message'] ?? '이메일 또는 비밀번호가 올바르지 않습니다.';
      throw Exception(message);
    }
  }

  /// [GET /users/my] 내 프로필 정보 조회
  ///
  /// 웹: userService.ts의 fetchMyProfile() 함수와 동일
  /// JWT 토큰이 필요하며, DioClient의 인터셉터가 자동으로 토큰을 추가합니다.
  Future<UserResponse> fetchMyProfile() async {
    try {
      final response = await _dioClient.dio.get(ApiConstants.userProfile);
      return UserResponse.fromJson(response.data);
    } on DioException catch (e) {
      final message = e.response?.data?['message'] ?? '사용자 정보를 가져오는데 실패했습니다.';
      throw Exception(message);
    }
  }

  /// [PUT /users/my] 내 프로필 정보 수정
  ///
  /// JWT 토큰이 필요하며, DioClient의 인터셉터가 자동으로 토큰을 추가합니다.
  Future<UserResponse> updateProfile(UserUpdateRequest updateData) async {
    try {
      final response = await _dioClient.dio.put(
        ApiConstants.userProfile,
        data: updateData.toJson(),
      );
      return UserResponse.fromJson(response.data);
    } on DioException catch (e) {
      final message = e.response?.data?['message'] ?? '사용자 정보를 수정하는데 실패했습니다.';
      throw Exception(message);
    }
  }

  /// 로그아웃 처리
  ///
  /// 웹: authService.ts의 logout() 함수와 동일
  /// SharedPreferences에서 토큰을 제거합니다.
  Future<void> logout() async {
    await _removeAuthToken();
  }

  /// JWT 토큰을 SharedPreferences에 저장
  ///
  /// 웹: authConfig.ts의 setAuthToken() 함수와 동일
  Future<void> _setAuthToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('jwtToken', token);
  }

  /// JWT 토큰을 SharedPreferences에서 제거
  ///
  /// 웹: authConfig.ts의 removeAuthToken() 함수와 동일
  Future<void> _removeAuthToken() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('jwtToken');
  }

  /// JWT 토큰을 SharedPreferences에서 가져오기
  ///
  /// 웹: authConfig.ts의 getAuthToken() 함수와 동일
  Future<String?> getAuthToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('jwtToken');
  }
}
