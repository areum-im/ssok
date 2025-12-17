import 'dart:convert';
import 'package:flutter/material.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/models/layout.dart';
import '../../../../data/repositories/layout_service.dart';
import '../../webview/layout_3d_view_page.dart';

class LayoutsTab extends StatefulWidget {
  const LayoutsTab({super.key});

  @override
  State<LayoutsTab> createState() => _LayoutsTabState();
}

class _LayoutsTabState extends State<LayoutsTab> {
  final LayoutService _layoutService = LayoutService(DioClient());
  List<LayoutResponse> _layouts = [];
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _fetchLayouts();
  }

  Future<void> _fetchLayouts() async {
    if (!mounted) return;

    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final layouts = await _layoutService.getLayouts();
      if (mounted) {
        setState(() {
          _layouts = layouts;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e.toString();
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 48, color: Colors.red),
            const SizedBox(height: 16),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24),
              child: Text('오류 발생: $_error', textAlign: TextAlign.center),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _fetchLayouts,
              child: const Text('다시 시도'),
            ),
          ],
        ),
      );
    }

    if (_layouts.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.view_in_ar, size: 60, color: Colors.grey[400]),
            const SizedBox(height: 16),
            Text(
              '저장된 배치도가 없습니다',
              style: TextStyle(color: Colors.grey[600], fontSize: 16),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _fetchLayouts,
      child: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: _layouts.length,
        separatorBuilder: (_, __) => const SizedBox(height: 16),
        itemBuilder: (context, index) {
          final layout = _layouts[index];
          return _buildLayoutCard(layout);
        },
      ),
    );
  }

  Widget _buildLayoutCard(LayoutResponse layout) {
    Widget? thumbnailWidget;

    // 썸네일 처리
    if (layout.thumbnailImage != null && layout.thumbnailImage!.isNotEmpty) {
      try {
        String base64String = layout.thumbnailImage!;
        if (base64String.contains(',')) {
          base64String = base64String.split(',')[1];
        }
        thumbnailWidget = Image.memory(
          base64Decode(base64String),
          fit: BoxFit.cover,
          width: double.infinity,
          height: 180,
          errorBuilder: (context, error, stackTrace) {
            return Container(
              height: 180,
              width: double.infinity,
              color: Colors.grey[200],
              child: const Icon(
                Icons.broken_image,
                size: 40,
                color: Colors.grey,
              ),
            );
          },
        );
      } catch (e) {
        debugPrint('썸네일 디코딩 에러: $e');
      }
    } else if (layout.imageUrl != null && layout.imageUrl!.isNotEmpty) {
      // 이미지 URL이 있는 경우
      thumbnailWidget = Image.network(
        layout.imageUrl!,
        fit: BoxFit.cover,
        width: double.infinity,
        height: 180,
        errorBuilder: (context, error, stackTrace) {
          return Container(
            height: 180,
            width: double.infinity,
            color: Colors.grey[200],
            child: const Icon(Icons.broken_image, size: 40, color: Colors.grey),
          );
        },
      );
    }

    return Card(
      clipBehavior: Clip.antiAlias,
      elevation: 2,
      child: InkWell(
        onTap: () {
          // 3D 뷰어 페이지로 이동
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => Layout3DViewPage(
                layoutId: layout.id,
                layoutName: layout.name,
              ),
            ),
          );
        },
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (thumbnailWidget != null)
              thumbnailWidget
            else
              Container(
                height: 180,
                width: double.infinity,
                color: Colors.grey[200],
                child: const Icon(
                  Icons.view_in_ar,
                  size: 40,
                  color: Colors.grey,
                ),
              ),
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    layout.name,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  if (layout.description != null &&
                      layout.description!.isNotEmpty) ...[
                    const SizedBox(height: 8),
                    Text(
                      layout.description!,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(color: Colors.grey[600]),
                    ),
                  ],
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        _formatDate(layout.createdAt),
                        style: TextStyle(color: Colors.grey[500], fontSize: 12),
                      ),
                      Icon(
                        Icons.arrow_forward_ios,
                        size: 14,
                        color: Colors.grey[400],
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  String _formatDate(String dateStr) {
    try {
      // ISO String 파싱
      final date = DateTime.parse(dateStr);
      return '${date.year}.${date.month.toString().padLeft(2, '0')}.${date.day.toString().padLeft(2, '0')}';
    } catch (e) {
      return dateStr;
    }
  }
}
