// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'estimate_request.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

EstimateRequest _$EstimateRequestFromJson(Map<String, dynamic> json) =>
    EstimateRequest(
      requestMethod: json['requestMethod'] as String,
      designatedVendorIds: (json['designatedVendorIds'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
      layoutId: json['layoutId'] as String?,
      moveDate: json['moveDate'] as String,
      moveType: json['moveType'] as String,
      fromAddress: json['fromAddress'] as String,
      toAddress: json['toAddress'] as String,
      additionalRequests: json['additionalRequests'] as String?,
      volumeInfo: json['volumeInfo'] as String?,
      fromBuildingInfo: BuildingInfo.fromJson(
        json['fromBuildingInfo'] as Map<String, dynamic>,
      ),
      toBuildingInfo: BuildingInfo.fromJson(
        json['toBuildingInfo'] as Map<String, dynamic>,
      ),
      estimatedTrucks: json['estimatedTrucks'] as String?,
      totalVolume: (json['totalVolume'] as num?)?.toDouble(),
    );

Map<String, dynamic> _$EstimateRequestToJson(EstimateRequest instance) =>
    <String, dynamic>{
      'requestMethod': instance.requestMethod,
      'designatedVendorIds': instance.designatedVendorIds,
      'layoutId': instance.layoutId,
      'moveDate': instance.moveDate,
      'moveType': instance.moveType,
      'fromAddress': instance.fromAddress,
      'toAddress': instance.toAddress,
      'additionalRequests': instance.additionalRequests,
      'volumeInfo': instance.volumeInfo,
      'fromBuildingInfo': instance.fromBuildingInfo,
      'toBuildingInfo': instance.toBuildingInfo,
      'estimatedTrucks': instance.estimatedTrucks,
      'totalVolume': instance.totalVolume,
    };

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
