// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'layout.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Map<String, dynamic> _$LayoutSaveRequestToJson(LayoutSaveRequest instance) =>
    <String, dynamic>{
      'name': instance.name,
      'layoutData': instance.layoutData,
      'description': instance.description,
      'thumbnailImage': instance.thumbnailImage,
      'roomLayoutId': instance.roomLayoutId,
    };

LayoutResponse _$LayoutResponseFromJson(Map<String, dynamic> json) =>
    LayoutResponse(
      id: json['id'] as String,
      userId: json['userId'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      layoutData: json['layoutData'] as String,
      thumbnailImage: json['thumbnailImage'] as String?,
      roomLayoutId: json['roomLayoutId'] as String?,
      pdfUrl: json['pdfUrl'] as String?,
      imageUrl: json['imageUrl'] as String?,
      createdAt: json['createdAt'] as String,
      updatedAt: json['updatedAt'] as String,
    );

Map<String, dynamic> _$LayoutResponseToJson(LayoutResponse instance) =>
    <String, dynamic>{
      'id': instance.id,
      'userId': instance.userId,
      'name': instance.name,
      'description': instance.description,
      'layoutData': instance.layoutData,
      'thumbnailImage': instance.thumbnailImage,
      'roomLayoutId': instance.roomLayoutId,
      'pdfUrl': instance.pdfUrl,
      'imageUrl': instance.imageUrl,
      'createdAt': instance.createdAt,
      'updatedAt': instance.updatedAt,
    };
