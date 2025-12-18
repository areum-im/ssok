import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../data/models/user.dart';
import '../data/repositories/auth_service.dart';

/// 인증 상태 관리 Provider
///
/// 웹 프로젝트의 AuthContext.tsx와 동일한 기능을 제공합니다.
/// - 로그인 상태 관리 (isAuthenticated)
/// - 사용자 정보 관리 (user)
/// - 로딩 상태 관리 (isLoading)
/// - 로그인/로그아웃 함수
/// - 사용자 정보 업데이트 함수
class AuthProvider with ChangeNotifier {
  final AuthService _authService;

  // 웹: AuthContext의 상태 변수들
  bool _isAuthenticated = false;
  UserResponse? _user;
  bool _isLoading = true;

  // 웹: LocalStorage 키 정의
  static const String _userStorageKey = 'ssok_auth_user';

  AuthProvider(this._authService) {
    _initializeAuth();
  }

  // Getters (웹: AuthContext의 value)
  bool get isAuthenticated => _isAuthenticated;
  UserResponse? get user => _user;
  bool get isLoading => _isLoading;
  AuthService get authService => _authService;

  /// 앱 시작 시 인증 상태 초기화
  ///
  /// 웹: AuthContext의 useEffect(() => { initializeAuth(); }, [])와 동일
  ///
  /// 1. SharedPreferences에서 JWT 토큰 확인
  /// 2. 토큰이 있으면 사용자 프로필 조회
  /// 3. 성공 시 로그인 상태로 설정
  /// 4. 실패 시 토큰 및 사용자 정보 제거
  Future<void> _initializeAuth() async {
    try {
      final token = await _authService.getAuthToken();

      if (token != null && token.isNotEmpty) {
        try {
          // 토큰을 사용하여 사용자 프로필 조회
          final fetchedUser = await _authService.fetchMyProfile();
          _user = fetchedUser;
          _isAuthenticated = true;
        } catch (error) {
          debugPrint('Failed to fetch user profile on startup: $error');
          // 토큰이 유효하지 않거나 사용자 정보를 가져오는데 실패하면 로그아웃 처리
          await _authService.logout();
          await _removeUserFromStorage();
        }
      }
    } catch (error) {
      debugPrint('Auth initialization error: $error');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// 로그인 함수 (이메일/비밀번호로)
  ///
  /// 웹: authService.login() + AuthContext.login()를 합친 기능
  ///
  /// @param loginRequest 로그인 요청 (이메일, 비밀번호)
  /// @returns 로그인한 사용자 정보
  Future<UserResponse> loginWithCredentials(
    UserLoginRequest loginRequest,
  ) async {
    final user = await _authService.login(loginRequest);

    _saveUserToStorage(user);
    _user = user;
    _isAuthenticated = true;
    notifyListeners();

    return user;
  }

  /// 로그인 함수 (이미 가져온 사용자 객체로)
  ///
  /// 웹: AuthContext의 login() 함수와 동일
  ///
  /// API 서비스에서 가져온 완전한 사용자 객체를 상태와 SharedPreferences에 저장
  ///
  /// @param loggedInUser 로그인한 사용자 정보 (AuthService.login()의 반환값)
  void login(UserResponse loggedInUser) {
    _saveUserToStorage(loggedInUser);
    _user = loggedInUser;
    _isAuthenticated = true;
    notifyListeners();
  }

  /// 로그아웃 함수
  ///
  /// 웹: AuthContext의 logout() 함수와 동일
  ///
  /// 1. JWT 토큰 제거
  /// 2. SharedPreferences에서 사용자 정보 제거
  /// 3. 상태 초기화
  Future<void> logout() async {
    await _authService.logout();
    await _removeUserFromStorage();

    _user = null;
    _isAuthenticated = false;
    notifyListeners();
  }

  /// 사용자 정보 업데이트 함수
  ///
  /// 웹: AuthContext의 updateUser() 함수와 동일
  ///
  /// 백엔드에서 온 새로운 유저 정보에 프로필 이미지가 없다면,
  /// 기존 상태의 이미지 URL을 유지합니다.
  ///
  /// @param newUser 업데이트할 사용자 정보
  void updateUser(UserResponse newUser) {
    if (_user == null) return;

    // 기존 사용자 정보와 새로운 정보 병합
    final updatedUser = UserResponse(
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      nickname: newUser.nickname ?? _user!.nickname,
      contact: newUser.contact ?? _user!.contact,
      role: newUser.role,
      profileImageUrl: newUser.profileImageUrl ?? _user!.profileImageUrl,
      createdAt: newUser.createdAt ?? _user!.createdAt,
      companyName: newUser.companyName ?? _user!.companyName,
      businessRegistrationNumber:
          newUser.businessRegistrationNumber ??
          _user!.businessRegistrationNumber,
      serviceAreas: newUser.serviceAreas ?? _user!.serviceAreas,
      address: newUser.address ?? _user!.address,
      longDescription: newUser.longDescription ?? _user!.longDescription,
      workingHours: newUser.workingHours ?? _user!.workingHours,
      serviceArea: newUser.serviceArea ?? _user!.serviceArea,
      experience: newUser.experience ?? _user!.experience,
      teamSize: newUser.teamSize ?? _user!.teamSize,
      insurance: newUser.insurance ?? _user!.insurance,
    );

    _saveUserToStorage(updatedUser);
    _user = updatedUser;
    notifyListeners();
  }

  /// SharedPreferences에 사용자 정보 저장
  ///
  /// 웹: localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))와 동일
  Future<void> _saveUserToStorage(UserResponse user) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_userStorageKey, user.toJson().toString());
  }

  /// SharedPreferences에서 사용자 정보 제거
  ///
  /// 웹: localStorage.removeItem(USER_STORAGE_KEY)와 동일
  Future<void> _removeUserFromStorage() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_userStorageKey);
  }
}
