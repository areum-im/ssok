import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/repositories/estimate_service.dart';

/// 사진 업로드 섹션 (재사용 가능)
///
/// 이미지 선택 및 미리보기 기능 제공
/// 파트너의 이사 완료 사진 업로드에 사용
class PhotoUploadSection extends StatefulWidget {
  /// 사진 변경 콜백
  final Function(List<String>) onPhotosChanged;

  /// 최소 필요 사진 개수
  final int minPhotos;

  /// 최대 사진 개수
  final int maxPhotos;

  const PhotoUploadSection({
    super.key,
    required this.onPhotosChanged,
    this.minPhotos = 1,
    this.maxPhotos = 10,
  });

  @override
  State<PhotoUploadSection> createState() => _PhotoUploadSectionState();
}

class _PhotoUploadSectionState extends State<PhotoUploadSection> {
  final List<String> _photoUrls = [];
  final ImagePicker _picker = ImagePicker();
  final EstimateService _estimateService = EstimateService(DioClient());
  bool _isUploading = false;

  Future<void> _pickPhotos() async {
    if (_isUploading) return; // 업로드 중이면 무시

    try {
      setState(() => _isUploading = true);

      // 이미지 선택
      final XFile? image = await _picker.pickImage(
        source: ImageSource.gallery,
        maxWidth: 1920,
        maxHeight: 1920,
        imageQuality: 85,
      );

      if (image != null) {
        // [백엔드 연동] 실제 이미지 업로드
        final imageUrl = await _estimateService.uploadCompletionPhoto(
          image.path,
        );

        setState(() {
          if (_photoUrls.length < widget.maxPhotos) {
            _photoUrls.add(imageUrl);
            widget.onPhotosChanged(_photoUrls);
          }
        });

        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('사진이 업로드되었습니다'),
              backgroundColor: Colors.green,
              duration: Duration(seconds: 2),
            ),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('사진 업로드 실패: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isUploading = false);
      }
    }
  }

  void _removePhoto(int index) {
    setState(() {
      _photoUrls.removeAt(index);
      widget.onPhotosChanged(_photoUrls);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            const Text(
              '📸 이사 완료 사진',
              style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
            ),
            const SizedBox(width: 8),
            Text(
              '(최소 ${widget.minPhotos}장)',
              style: TextStyle(fontSize: 12, color: Colors.grey[600]),
            ),
          ],
        ),
        const SizedBox(height: 12),

        // 사진 선택 버튼
        OutlinedButton.icon(
          onPressed: _photoUrls.length < widget.maxPhotos && !_isUploading
              ? _pickPhotos
              : null,
          icon: const Icon(Icons.add_photo_alternate),
          label: Text(
            _photoUrls.isEmpty
                ? '사진 선택'
                : '사진 추가 (${_photoUrls.length}/${widget.maxPhotos})',
          ),
          style: OutlinedButton.styleFrom(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
          ),
        ),

        // 선택된 사진 미리보기
        if (_photoUrls.isNotEmpty) ...[
          const SizedBox(height: 16),
          Wrap(
            spacing: 12,
            runSpacing: 12,
            children: _photoUrls.asMap().entries.map((entry) {
              final index = entry.key;

              return Container(
                width: 100,
                height: 100,
                decoration: BoxDecoration(
                  color: Colors.grey[200],
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.grey[300]!),
                ),
                child: Stack(
                  children: [
                    // 실제 이미지 표시
                    ClipRRect(
                      borderRadius: BorderRadius.circular(12),
                      child: Image.network(
                        entry.value,
                        width: 100,
                        height: 100,
                        fit: BoxFit.cover,
                        loadingBuilder: (context, child, loadingProgress) {
                          if (loadingProgress == null) return child;
                          return Center(
                            child: CircularProgressIndicator(
                              value: loadingProgress.expectedTotalBytes != null
                                  ? loadingProgress.cumulativeBytesLoaded /
                                        loadingProgress.expectedTotalBytes!
                                  : null,
                            ),
                          );
                        },
                        errorBuilder: (context, error, stackTrace) {
                          return Center(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(
                                  Icons.error,
                                  size: 40,
                                  color: Colors.red[400],
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  '로드 실패',
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: Colors.red[600],
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
                    ),

                    // 삭제 버튼
                    Positioned(
                      top: 4,
                      right: 4,
                      child: GestureDetector(
                        onTap: () => _removePhoto(index),
                        child: Container(
                          padding: const EdgeInsets.all(4),
                          decoration: const BoxDecoration(
                            color: Colors.red,
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(
                            Icons.close,
                            size: 16,
                            color: Colors.white,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ),
        ],
      ],
    );
  }
}
