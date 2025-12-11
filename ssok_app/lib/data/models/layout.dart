import 'package:json_annotation/json_annotation.dart';

part 'layout.g.dart';

/// [요청] POST /api/v1/layouts - 레이아웃 저장 요청
/// 웹: LayoutSaveRequest (src/types/index.ts)
@JsonSerializable(createFactory: false)
class LayoutSaveRequest {
  /// 레이아웃 이름 (필수)
  final String name;

  /// 3D 씬의 전체 JSON 데이터 (필수)
  final String layoutData;

  /// 사용자의 메모/설명 (선택 사항)
  final String? description;

  /// 썸네일 이미지 (Base64 PNG, 선택 사항)
  final String? thumbnailImage;

  /// 작업공간(room) ID (선택 사항)
  final String? roomLayoutId;

  LayoutSaveRequest({
    required this.name,
    required this.layoutData,
    this.description,
    this.thumbnailImage,
    this.roomLayoutId,
  });

  Map<String, dynamic> toJson() => _$LayoutSaveRequestToJson(this);
}

/// [응답] GET /api/v1/layouts - 레이아웃 조회/저장 응답
/// 웹: LayoutResponse (src/types/index.ts)
@JsonSerializable()
class LayoutResponse {
  final String id;
  final String userId;
  final String name;
  final String? description;
  final String layoutData;

  /// 썸네일 이미지 (Base64 PNG)
  final String? thumbnailImage;

  /// 작업공간(room) ID
  final String? roomLayoutId;

  /// 도면 PDF URL
  final String? pdfUrl;

  /// 도면 이미지 URL
  final String? imageUrl;

  /// 생성일 (ISO Date String)
  final String createdAt;

  /// 수정일 (ISO Date String)
  final String updatedAt;

  LayoutResponse({
    required this.id,
    required this.userId,
    required this.name,
    this.description,
    required this.layoutData,
    this.thumbnailImage,
    this.roomLayoutId,
    this.pdfUrl,
    this.imageUrl,
    required this.createdAt,
    required this.updatedAt,
  });

  factory LayoutResponse.fromJson(Map<String, dynamic> json) =>
      _$LayoutResponseFromJson(json);

  Map<String, dynamic> toJson() => _$LayoutResponseToJson(this);
}
