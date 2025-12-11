import 'package:json_annotation/json_annotation.dart';

part 'user.g.dart';

/// [요청] POST /users/login
/// 웹: UserLoginRequest (src/types/index.ts)
@JsonSerializable(createFactory: false)
class UserLoginRequest {
  final String email;
  final String password;

  UserLoginRequest({required this.email, required this.password});

  /// JSON으로 변환 (서버로 전송)
  Map<String, dynamic> toJson() => _$UserLoginRequestToJson(this);
}

/// [응답] POST /users/login
/// 웹: UserLoginResponse (src/types/index.ts)
@JsonSerializable()
class UserLoginResponse {
  final String token;
  final String email;
  final String role; // "USER" 또는 "VENDOR"

  UserLoginResponse({
    required this.token,
    required this.email,
    required this.role,
  });

  /// JSON에서 객체 생성 (서버 응답 파싱)
  factory UserLoginResponse.fromJson(Map<String, dynamic> json) =>
      _$UserLoginResponseFromJson(json);

  Map<String, dynamic> toJson() => _$UserLoginResponseToJson(this);
}

/// [요청] POST /users/signup
/// 웹: UserSignUpRequest (src/types/index.ts)
@JsonSerializable(createFactory: false)
class UserSignUpRequest {
  final String email;
  final String password;
  final String name;
  final String? nickname;
  final String? contact;
  final String role; // "USER" 또는 "VENDOR"
  final String? profileImageUrl;

  // VENDOR 전용 필드 (선택적)
  final String? companyName;
  final String? businessRegistrationNumber;
  final String? businessLicenseUrl;
  final String? serviceAreas;

  UserSignUpRequest({
    required this.email,
    required this.password,
    required this.name,
    this.nickname,
    this.contact,
    required this.role,
    this.profileImageUrl,
    this.companyName,
    this.businessRegistrationNumber,
    this.businessLicenseUrl,
    this.serviceAreas,
  });

  Map<String, dynamic> toJson() => _$UserSignUpRequestToJson(this);
}

/// [응답] 사용자 정보
/// 웹: UserResponse (src/types/index.ts)
@JsonSerializable()
class UserResponse {
  final String id;
  final String email;
  final String name;
  final String? nickname;
  final String? contact;
  final String role; // "USER" 또는 "VENDOR"
  final String? profileImageUrl;
  final String? createdAt; // ISO Date String

  // VENDOR 전용 필드
  final String? companyName;
  final String? businessRegistrationNumber;
  final List<String>? serviceAreas;
  final String? address;
  final String? longDescription;
  final String? workingHours;
  final String? serviceArea;
  final String? experience;
  final String? teamSize;
  final String? insurance;

  UserResponse({
    required this.id,
    required this.email,
    required this.name,
    this.nickname,
    this.contact,
    required this.role,
    this.profileImageUrl,
    this.createdAt,
    this.companyName,
    this.businessRegistrationNumber,
    this.serviceAreas,
    this.address,
    this.longDescription,
    this.workingHours,
    this.serviceArea,
    this.experience,
    this.teamSize,
    this.insurance,
  });

  factory UserResponse.fromJson(Map<String, dynamic> json) =>
      _$UserResponseFromJson(json);

  Map<String, dynamic> toJson() => _$UserResponseToJson(this);
}

/// [요청] PUT /users/my - 회원정보 수정
/// 웹: UserUpdateRequest (src/types/index.ts)
@JsonSerializable(createFactory: false)
class UserUpdateRequest {
  final String? name;
  final String? nickname;
  final String? contact;
  final String? profileImageUrl;
  final String? newPassword;

  // VENDOR 전용 필드
  final String? companyName;
  final String? businessRegistrationNumber;
  final String? businessLicenseUrl;
  final String? serviceAreas;
  final String? longDescription;
  final String? workingHours;
  final String? serviceArea;
  final String? experience;
  final String? teamSize;
  final String? insurance;

  UserUpdateRequest({
    this.name,
    this.nickname,
    this.contact,
    this.profileImageUrl,
    this.newPassword,
    this.companyName,
    this.businessRegistrationNumber,
    this.businessLicenseUrl,
    this.serviceAreas,
    this.longDescription,
    this.workingHours,
    this.serviceArea,
    this.experience,
    this.teamSize,
    this.insurance,
  });

  Map<String, dynamic> toJson() => _$UserUpdateRequestToJson(this);
}
