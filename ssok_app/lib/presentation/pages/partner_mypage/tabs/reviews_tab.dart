import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../../providers/auth_provider.dart';
import '../../../../data/repositories/vendor_service.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/models/review.dart';
import '../../../../core/theme/app_colors.dart';

/// 파트너 리뷰 관리 탭
/// 웹: src/app/partnerMyPage/components/PartnerReviews.tsx
class PartnerReviewsTab extends StatefulWidget {
  const PartnerReviewsTab({super.key});

  @override
  State<PartnerReviewsTab> createState() => _PartnerReviewsTabState();
}

class _PartnerReviewsTabState extends State<PartnerReviewsTab> {
  late VendorService _vendorService;
  List<ReviewResponse> _reviews = [];
  bool _isLoading = true;
  String? _editingReplyId;
  final Map<String, TextEditingController> _replyControllers = {};
  String _ratingFilter = 'all'; // 'all', '5', '4', '3', '2', '1'
  String _replyFilter = 'all'; // 'all', 'replied', 'unreplied'

  @override
  void initState() {
    super.initState();
    _vendorService = VendorService(DioClient());
    _fetchReviews();
  }

  @override
  void dispose() {
    for (var controller in _replyControllers.values) {
      controller.dispose();
    }
    super.dispose();
  }

  Future<void> _fetchReviews() async {
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    final user = authProvider.user;

    if (user == null) return;

    setState(() => _isLoading = true);

    try {
      final reviews = await _vendorService.getVendorReviews(user.id);
      setState(() {
        _reviews = reviews;
        _isLoading = false;
      });
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('리뷰를 불러오는데 실패했습니다: $e')),
        );
      }
    }
  }

  List<ReviewResponse> get _filteredReviews {
    return _reviews.where((review) {
      // 평점 필터
      if (_ratingFilter != 'all' && review.rating != int.parse(_ratingFilter)) {
        return false;
      }

      // 답글 여부 필터
      if (_replyFilter == 'replied' && review.vendorReply == null) {
        return false;
      }
      if (_replyFilter == 'unreplied' && review.vendorReply != null) {
        return false;
      }

      return true;
    }).toList();
  }

  Future<void> _saveReply(String reviewId) async {
    final controller = _replyControllers[reviewId];
    if (controller == null || controller.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('답글 내용을 입력해주세요')),
      );
      return;
    }

    try {
      await _vendorService.replyToReview(reviewId, controller.text.trim());

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('답글이 저장되었습니다')),
        );
        setState(() => _editingReplyId = null);
        _fetchReviews();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('답글 저장 실패: $e')),
        );
      }
    }
  }

  Future<void> _deleteReply(String reviewId) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('답글 삭제'),
        content: const Text('답글을 삭제하시겠습니까?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('취소'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('삭제', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );

    if (confirmed != true) return;

    try {
      await _vendorService.deleteReply(reviewId);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('답글이 삭제되었습니다')),
        );
        _fetchReviews();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('답글 삭제 실패: $e')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    return Column(
      children: [
        // 필터 바
        Container(
          padding: const EdgeInsets.all(16),
          color: Theme.of(context).colorScheme.surface,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 평점 필터
              Row(
                children: [
                  const Text('평점: ', style: TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Wrap(
                      spacing: 8,
                      children: ['all', '5', '4', '3', '2', '1'].map((rating) {
                        final isSelected = _ratingFilter == rating;
                        return FilterChip(
                          label: Text(rating == 'all' ? '전체' : '$rating점'),
                          selected: isSelected,
                          onSelected: (_) {
                            setState(() => _ratingFilter = rating);
                          },
                          selectedColor: AppColors.primary.withOpacity(0.2),
                        );
                      }).toList(),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              // 답글 여부 필터
              Row(
                children: [
                  const Text('답글: ', style: TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Wrap(
                      spacing: 8,
                      children: [
                        FilterChip(
                          label: const Text('전체'),
                          selected: _replyFilter == 'all',
                          onSelected: (_) {
                            setState(() => _replyFilter = 'all');
                          },
                          selectedColor: AppColors.primary.withOpacity(0.2),
                        ),
                        FilterChip(
                          label: const Text('답글 있음'),
                          selected: _replyFilter == 'replied',
                          onSelected: (_) {
                            setState(() => _replyFilter = 'replied');
                          },
                          selectedColor: AppColors.primary.withOpacity(0.2),
                        ),
                        FilterChip(
                          label: const Text('답글 없음'),
                          selected: _replyFilter == 'unreplied',
                          onSelected: (_) {
                            setState(() => _replyFilter = 'unreplied');
                          },
                          selectedColor: AppColors.primary.withOpacity(0.2),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),

        // 리뷰 목록
        Expanded(
          child: _filteredReviews.isEmpty
              ? const Center(
                  child: Text('조건에 맞는 리뷰가 없습니다'),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: _filteredReviews.length,
                  itemBuilder: (context, index) {
                    final review = _filteredReviews[index];
                    return _buildReviewCard(review);
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildReviewCard(ReviewResponse review) {
    final isEditing = _editingReplyId == review.reviewId;
    final hasReply = review.vendorReply != null;

    // 컨트롤러가 없으면 생성
    if (!_replyControllers.containsKey(review.reviewId)) {
      _replyControllers[review.reviewId] = TextEditingController(
        text: review.vendorReply ?? '',
      );
    }

    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 리뷰 헤더 (작성자, 평점, 날짜)
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                CircleAvatar(
                  child: Text(review.reviewerName[0].toUpperCase()),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        review.reviewerName,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Row(
                        children: [
                          ...List.generate(
                            5,
                            (index) => Icon(
                              index < review.rating
                                  ? Icons.star
                                  : Icons.star_border,
                              color: Colors.amber,
                              size: 16,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            review.createdAt.substring(0, 10),
                            style: const TextStyle(
                              fontSize: 12,
                              color: Colors.grey,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),

            // 리뷰 내용
            Text(review.content),

            // 키워드
            if (review.keywords != null && review.keywords!.isNotEmpty) ...[
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: review.keywords!
                    .map((keyword) => Chip(
                          label: Text(keyword),
                          backgroundColor: AppColors.primary.withOpacity(0.1),
                          labelStyle: const TextStyle(fontSize: 12),
                        ))
                    .toList(),
              ),
            ],

            const Divider(height: 32),

            // 답글 작성/수정 폼
            if (isEditing) ...[
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppColors.primary.withOpacity(0.05),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: AppColors.primary.withOpacity(0.2),
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Row(
                      children: [
                        Icon(Icons.business, size: 16, color: AppColors.primary),
                        SizedBox(width: 8),
                        Text(
                          '업체 답글',
                          style: TextStyle(
                            fontWeight: FontWeight.bold,
                            color: AppColors.primary,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _replyControllers[review.reviewId],
                      maxLines: 4,
                      decoration: const InputDecoration(
                        hintText: '고객에게 전달할 답글을 작성하세요',
                        border: OutlineInputBorder(),
                        filled: true,
                        fillColor: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        TextButton(
                          onPressed: () {
                            setState(() {
                              _editingReplyId = null;
                              _replyControllers[review.reviewId]?.text =
                                  review.vendorReply ?? '';
                            });
                          },
                          child: const Text('취소'),
                        ),
                        const SizedBox(width: 8),
                        ElevatedButton(
                          onPressed: () => _saveReply(review.reviewId),
                          child: const Text('저장'),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],

            // 답글 버튼 (수정되지 않을 때만)
            if (!isEditing && !hasReply)
              SizedBox(
                width: double.infinity,
                child: OutlinedButton.icon(
                  onPressed: () {
                    setState(() => _editingReplyId = review.reviewId);
                  },
                  icon: const Icon(Icons.message, size: 16),
                  label: const Text('답글 작성하기'),
                ),
              ),

            // 기존 답글 표시 (모던한 디자인 - 웹과 동일)
            if (!isEditing && hasReply) ...[
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    colors: [
                      AppColors.primary.withOpacity(0.05),
                      AppColors.primary.withOpacity(0.1),
                    ],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: AppColors.primary.withOpacity(0.2),
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(6),
                              decoration: BoxDecoration(
                                color: AppColors.primary.withOpacity(0.1),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: const Icon(
                                Icons.business,
                                size: 14,
                                color: AppColors.primary,
                              ),
                            ),
                            const SizedBox(width: 8),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  '업체 답글',
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                if (review.repliedAt != null)
                                  Text(
                                    review.repliedAt!.substring(0, 10),
                                    style: const TextStyle(
                                      fontSize: 10,
                                      color: Colors.grey,
                                    ),
                                  ),
                              ],
                            ),
                          ],
                        ),
                        Row(
                          children: [
                            // 수정 버튼
                            IconButton(
                              icon: const Icon(Icons.edit, size: 18),
                              color: AppColors.primary,
                              onPressed: () {
                                setState(() => _editingReplyId = review.reviewId);
                              },
                              tooltip: '수정',
                            ),
                            // 삭제 버튼
                            IconButton(
                              icon: const Icon(Icons.delete, size: 18),
                              color: Colors.red,
                              onPressed: () => _deleteReply(review.reviewId),
                              tooltip: '삭제',
                            ),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Text(
                      review.vendorReply!,
                      style: const TextStyle(fontSize: 14),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
