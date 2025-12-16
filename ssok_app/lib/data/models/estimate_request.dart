import 'package:json_annotation/json_annotation.dart';

part 'estimate_request.g.dart';

/// 견적 요청 데이터 모델
@JsonSerializable()
class EstimateRequest {
  /// 요청 방식: "AUCTION" (경매) 또는 "DIRECT" (직접 선택)
  final String requestMethod;

  /// 직접 선택한 업체 ID 목록 (DIRECT 방식일 때만 사용)
  final List<String>? designatedVendorIds;

  /// 3D 배치 ID (선택사항)
  final String? layoutId;

  /// 이사 날짜 (YYYY-MM-DD)
  final String moveDate;

  /// 이사 유형 (예: "가정이사", "사무실이사", "원룸이사")
  final String moveType;

  /// 출발지 주소
  final String fromAddress;

  /// 도착지 주소
  final String toAddress;

  /// 추가 요청사항
  final String? additionalRequests;

  /// 물량 정보 (텍스트)
  final String? volumeInfo;

  /// 출발지 건물 정보
  final BuildingInfo fromBuildingInfo;

  /// 도착지 건물 정보
  final BuildingInfo toBuildingInfo;

  /// 예상 트럭 정보
  final String? estimatedTrucks;

  /// 총 부피 (CBM)
  final double? totalVolume;

  EstimateRequest({
    required this.requestMethod,
    this.designatedVendorIds,
    this.layoutId,
    required this.moveDate,
    required this.moveType,
    required this.fromAddress,
    required this.toAddress,
    this.additionalRequests,
    this.volumeInfo,
    required this.fromBuildingInfo,
    required this.toBuildingInfo,
    this.estimatedTrucks,
    this.totalVolume,
  });

  factory EstimateRequest.fromJson(Map<String, dynamic> json) =>
      _$EstimateRequestFromJson(json);

  Map<String, dynamic> toJson() => _$EstimateRequestToJson(this);

  /// 빈 EstimateRequest 생성
  factory EstimateRequest.empty() {
    return EstimateRequest(
      requestMethod: 'AUCTION',
      moveDate: '',
      moveType: '가정이사',
      fromAddress: '',
      toAddress: '',
      fromBuildingInfo: BuildingInfo.empty(),
      toBuildingInfo: BuildingInfo.empty(),
    );
  }

  /// copyWith 메서드
  EstimateRequest copyWith({
    String? requestMethod,
    List<String>? designatedVendorIds,
    String? layoutId,
    String? moveDate,
    String? moveType,
    String? fromAddress,
    String? toAddress,
    String? additionalRequests,
    String? volumeInfo,
    BuildingInfo? fromBuildingInfo,
    BuildingInfo? toBuildingInfo,
    String? estimatedTrucks,
    double? totalVolume,
  }) {
    return EstimateRequest(
      requestMethod: requestMethod ?? this.requestMethod,
      designatedVendorIds: designatedVendorIds ?? this.designatedVendorIds,
      layoutId: layoutId ?? this.layoutId,
      moveDate: moveDate ?? this.moveDate,
      moveType: moveType ?? this.moveType,
      fromAddress: fromAddress ?? this.fromAddress,
      toAddress: toAddress ?? this.toAddress,
      additionalRequests: additionalRequests ?? this.additionalRequests,
      volumeInfo: volumeInfo ?? this.volumeInfo,
      fromBuildingInfo: fromBuildingInfo ?? this.fromBuildingInfo,
      toBuildingInfo: toBuildingInfo ?? this.toBuildingInfo,
      estimatedTrucks: estimatedTrucks ?? this.estimatedTrucks,
      totalVolume: totalVolume ?? this.totalVolume,
    );
  }
}

/// 건물 정보
@JsonSerializable()
class BuildingInfo {
  /// 층수
  final int floor;

  /// 엘리베이터 사용 가능 여부
  final bool isElevatorAvailable;

  /// 주차 가능 여부
  final bool isParkingAvailable;

  /// 계단 작업 필요 여부
  final bool requiredStairsWork;

  BuildingInfo({
    required this.floor,
    required this.isElevatorAvailable,
    required this.isParkingAvailable,
    required this.requiredStairsWork,
  });

  factory BuildingInfo.fromJson(Map<String, dynamic> json) =>
      _$BuildingInfoFromJson(json);

  Map<String, dynamic> toJson() => _$BuildingInfoToJson(this);

  factory BuildingInfo.empty() {
    return BuildingInfo(
      floor: 1,
      isElevatorAvailable: true,
      isParkingAvailable: true,
      requiredStairsWork: false,
    );
  }

  BuildingInfo copyWith({
    int? floor,
    bool? isElevatorAvailable,
    bool? isParkingAvailable,
    bool? requiredStairsWork,
  }) {
    return BuildingInfo(
      floor: floor ?? this.floor,
      isElevatorAvailable: isElevatorAvailable ?? this.isElevatorAvailable,
      isParkingAvailable: isParkingAvailable ?? this.isParkingAvailable,
      requiredStairsWork: requiredStairsWork ?? this.requiredStairsWork,
    );
  }
}
