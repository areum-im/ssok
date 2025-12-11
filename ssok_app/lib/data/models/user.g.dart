// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'user.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Map<String, dynamic> _$UserLoginRequestToJson(UserLoginRequest instance) =>
    <String, dynamic>{'email': instance.email, 'password': instance.password};

UserLoginResponse _$UserLoginResponseFromJson(Map<String, dynamic> json) =>
    UserLoginResponse(
      token: json['token'] as String,
      email: json['email'] as String,
      role: json['role'] as String,
    );

Map<String, dynamic> _$UserLoginResponseToJson(UserLoginResponse instance) =>
    <String, dynamic>{
      'token': instance.token,
      'email': instance.email,
      'role': instance.role,
    };

Map<String, dynamic> _$UserSignUpRequestToJson(UserSignUpRequest instance) =>
    <String, dynamic>{
      'email': instance.email,
      'password': instance.password,
      'name': instance.name,
      'nickname': instance.nickname,
      'contact': instance.contact,
      'role': instance.role,
      'profileImageUrl': instance.profileImageUrl,
      'companyName': instance.companyName,
      'businessRegistrationNumber': instance.businessRegistrationNumber,
      'businessLicenseUrl': instance.businessLicenseUrl,
      'serviceAreas': instance.serviceAreas,
    };

UserResponse _$UserResponseFromJson(Map<String, dynamic> json) => UserResponse(
  id: json['id'] as String,
  email: json['email'] as String,
  name: json['name'] as String,
  nickname: json['nickname'] as String?,
  contact: json['contact'] as String?,
  role: json['role'] as String,
  profileImageUrl: json['profileImageUrl'] as String?,
  createdAt: json['createdAt'] as String?,
  companyName: json['companyName'] as String?,
  businessRegistrationNumber: json['businessRegistrationNumber'] as String?,
  serviceAreas: (json['serviceAreas'] as List<dynamic>?)
      ?.map((e) => e as String)
      .toList(),
  address: json['address'] as String?,
  longDescription: json['longDescription'] as String?,
  workingHours: json['workingHours'] as String?,
  serviceArea: json['serviceArea'] as String?,
  experience: json['experience'] as String?,
  teamSize: json['teamSize'] as String?,
  insurance: json['insurance'] as String?,
);

Map<String, dynamic> _$UserResponseToJson(UserResponse instance) =>
    <String, dynamic>{
      'id': instance.id,
      'email': instance.email,
      'name': instance.name,
      'nickname': instance.nickname,
      'contact': instance.contact,
      'role': instance.role,
      'profileImageUrl': instance.profileImageUrl,
      'createdAt': instance.createdAt,
      'companyName': instance.companyName,
      'businessRegistrationNumber': instance.businessRegistrationNumber,
      'serviceAreas': instance.serviceAreas,
      'address': instance.address,
      'longDescription': instance.longDescription,
      'workingHours': instance.workingHours,
      'serviceArea': instance.serviceArea,
      'experience': instance.experience,
      'teamSize': instance.teamSize,
      'insurance': instance.insurance,
    };

Map<String, dynamic> _$UserUpdateRequestToJson(UserUpdateRequest instance) =>
    <String, dynamic>{
      'name': instance.name,
      'nickname': instance.nickname,
      'contact': instance.contact,
      'profileImageUrl': instance.profileImageUrl,
      'newPassword': instance.newPassword,
      'companyName': instance.companyName,
      'businessRegistrationNumber': instance.businessRegistrationNumber,
      'businessLicenseUrl': instance.businessLicenseUrl,
      'serviceAreas': instance.serviceAreas,
      'longDescription': instance.longDescription,
      'workingHours': instance.workingHours,
      'serviceArea': instance.serviceArea,
      'experience': instance.experience,
      'teamSize': instance.teamSize,
      'insurance': instance.insurance,
    };
