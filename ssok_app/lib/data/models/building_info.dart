import 'package:json_annotation/json_annotation.dart';

part 'building_info.g.dart';

/// 건물 정보
/// 웹: BuildingInfo (src/types/index.ts)
///
/// 견적 요청 시 출발지/도착지 건물 정보를 담는 모델
@JsonSerializable()
class BuildingInfo {
  /// 층수
  final int floor;

  /// 엘리베이터 유무
  final bool isElevatorAvailable;

  /// 주차 가능 여부
  final bool isParkingAvailable;

  /// 계단 작업 필요 여부 (사다리차 필요)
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

  /// 기본값으로 초기화된 BuildingInfo 생성
  factory BuildingInfo.empty() {
    return BuildingInfo(
      floor: 0,
      isElevatorAvailable: false,
      isParkingAvailable: false,
      requiredStairsWork: false,
    );
  }
}
