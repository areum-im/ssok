// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'building_info.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

BuildingInfo _$BuildingInfoFromJson(Map<String, dynamic> json) => BuildingInfo(
  floor: (json['floor'] as num).toInt(),
  isElevatorAvailable: json['isElevatorAvailable'] as bool,
  isParkingAvailable: json['isParkingAvailable'] as bool,
  requiredStairsWork: json['requiredStairsWork'] as bool,
);

Map<String, dynamic> _$BuildingInfoToJson(BuildingInfo instance) =>
    <String, dynamic>{
      'floor': instance.floor,
      'isElevatorAvailable': instance.isElevatorAvailable,
      'isParkingAvailable': instance.isParkingAvailable,
      'requiredStairsWork': instance.requiredStairsWork,
    };
