import 'package:flutter/material.dart';
import '../../../../data/models/review.dart';
import '../../../../data/repositories/review_service.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../core/theme/app_colors.dart';
import '../review_edit_page.dart';

/// 내가 쓴 리뷰 탭
/// 웹: src/app/userMyPage/components/ReviewsTab.tsx
class ReviewsTab extends StatefulWidget {
  const ReviewsTab({super.key});

  @override
  State<ReviewsTab> createState() => _ReviewsTabState();
}

class _ReviewsTabState extends State<ReviewsTab> {
  List<ReviewResponse> _reviews = [];
  bool _isLoading = true;
  String _sortOrder = 'latest'; // 'latest' or 'oldest'
  final Set<String> _expandedReplies = {}; // 답글 펼침 상태 관리

  @override
  void initState() {
    super.initState();
    _fetchReviews();
  }

  Future<void> _fetchReviews() async {
    setState(() => _isLoading = true);
    try {
      final reviewService = ReviewService(DioClient());
      final reviews = await reviewService.getMyReviews();
      setState(() {
        _reviews = reviews;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('리뷰를 불러오는데 실패했습니다: $e')),
        );
      }
    }
  }

  List<ReviewResponse> get _sortedReviews {
    final sorted = List<ReviewResponse>.from(_reviews);
    sorted.sort((a, b) {
      final dateA = DateTime.parse(a.createdAt);
      final dateB = DateTime.parse(b.createdAt);
      return _sortOrder == 'latest'
          ? dateB.compareTo(dateA)
          : dateA.compareTo(dateB);
    });
    return sorted;
  }

  String _formatDate(String isoDate) {
    final date = DateTime.parse(isoDate);
    return '${date.year}.${date.month.toString().padLeft(2, '0')}.${date.day.toString().padLeft(2, '0')}';
  }

  void _toggleReply(String reviewId) {
    setState(() {
      if (_expandedReplies.contains(reviewId)) {
        _expandedReplies.remove(reviewId);
      } else {
        _expandedReplies.add(reviewId);
      }
    });
  }

  Future<void> _deleteReview(String reviewId) async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('리뷰 삭제'),
        content: const Text('정말로 이 리뷰를 삭제하시겠습니까?'),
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

    if (confirm == true) {
      try {
        final reviewService = ReviewService(DioClient());
        await reviewService.deleteReview(reviewId);
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('리뷰가 삭제되었습니다')),
          );
          _fetchReviews();
        }
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('리뷰 삭제에 실패했습니다: $e')),
          );
        }
      }
    }
  }

  Future<void> _editReview(ReviewResponse review) async {
    final result = await Navigator.push<bool>(
      context,
      MaterialPageRoute(
        builder: (context) => ReviewEditPage(review: review),
      ),
    );

    // 수정 완료 후 목록 새로고침
    if (result == true) {
      _fetchReviews();
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_reviews.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.rate_review_outlined, size: 64, color: Colors.grey[400]),
            const SizedBox(height: 16),
            const Text('아직 작성한 리뷰가 없습니다',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            Text('완료된 이사에 대한 리뷰를 작성해보세요',
                style: TextStyle(color: Colors.grey[600])),
          ],
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // 헤더 & 정렬
        Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('내가 쓴 리뷰',
                      style:
                          TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
                  Text('총 ${_reviews.length}개의 리뷰',
                      style: TextStyle(color: Colors.grey[600], fontSize: 14)),
                ],
              ),
              Row(
                children: [
                  _SortButton(
                    label: '최신순',
                    isSelected: _sortOrder == 'latest',
                    onPressed: () => setState(() => _sortOrder = 'latest'),
                  ),
                  const SizedBox(width: 8),
                  _SortButton(
                    label: '오래된순',
                    isSelected: _sortOrder == 'oldest',
                    onPressed: () => setState(() => _sortOrder = 'oldest'),
                  ),
                ],
              ),
            ],
          ),
        ),

        // 리뷰 목록
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            itemCount: _sortedReviews.length,
            itemBuilder: (context, index) {
              final review = _sortedReviews[index];
              final isReplyExpanded = _expandedReplies.contains(review.reviewId);

              return Card(
                margin: const EdgeInsets.only(bottom: 16),
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // 헤더: 업체명, 평점
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  review.partnerName ?? '업체명',
                                  style: const TextStyle(
                                      fontSize: 18,
                                      fontWeight: FontWeight.bold),
                                ),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    ...List.generate(5, (i) {
                                      return Icon(
                                        i < review.rating
                                            ? Icons.star
                                            : Icons.star_border,
                                        size: 16,
                                        color: i < review.rating
                                            ? Colors.amber
                                            : Colors.grey,
                                      );
                                    }),
                                    const SizedBox(width: 8),
                                    Text('${review.rating}.0',
                                        style: const TextStyle(fontSize: 14)),
                                    const SizedBox(width: 8),
                                    Text('•', style: TextStyle(color: Colors.grey[400])),
                                    const SizedBox(width: 8),
                                    Text(_formatDate(review.createdAt),
                                        style: TextStyle(
                                            color: Colors.grey[600],
                                            fontSize: 12)),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          // 삭제 버튼
                          PopupMenuButton(
                            icon: const Icon(Icons.more_vert),
                            itemBuilder: (context) => [
                              PopupMenuItem(
                                onTap: () => _editReview(review),
                                child: const Row(
                                  children: [
                                    Icon(Icons.edit, size: 20),
                                    SizedBox(width: 8),
                                    Text('수정'),
                                  ],
                                ),
                              ),
                              PopupMenuItem(
                                onTap: () => _deleteReview(review.reviewId),
                                child: const Row(
                                  children: [
                                    Icon(Icons.delete, color: Colors.red, size: 20),
                                    SizedBox(width: 8),
                                    Text('삭제',
                                        style: TextStyle(color: Colors.red)),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),

                      const SizedBox(height: 12),

                      // 프로젝트 정보
                      if (review.region != null || review.serviceType != null)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: Wrap(
                            spacing: 8,
                            children: [
                              if (review.region != null)
                                Chip(
                                  label: Text(review.region!,
                                      style: const TextStyle(fontSize: 12)),
                                  padding: EdgeInsets.zero,
                                  materialTapTargetSize:
                                      MaterialTapTargetSize.shrinkWrap,
                                ),
                              if (review.serviceType != null)
                                Chip(
                                  label: Text(review.serviceType!,
                                      style: const TextStyle(fontSize: 12)),
                                  padding: EdgeInsets.zero,
                                  materialTapTargetSize:
                                      MaterialTapTargetSize.shrinkWrap,
                                ),
                            ],
                          ),
                        ),

                      // 리뷰 내용
                      Text(review.content,
                          style: const TextStyle(fontSize: 14, height: 1.5)),

                      const SizedBox(height: 12),

                      // 키워드
                      if (review.keywords != null && review.keywords!.isNotEmpty)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            children: review.keywords!.map((keyword) {
                              return Container(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 12, vertical: 6),
                                decoration: BoxDecoration(
                                  color: AppColors.primary.withValues(alpha: 0.1),
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: Text(
                                  '#$keyword',
                                  style: const TextStyle(
                                      color: AppColors.primary, fontSize: 12),
                                ),
                              );
                            }).toList(),
                          ),
                        ),

                      // 이미지
                      if (review.imageUrls != null && review.imageUrls!.isNotEmpty)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: SizedBox(
                            height: 80,
                            child: ListView.builder(
                              scrollDirection: Axis.horizontal,
                              itemCount: review.imageUrls!.length,
                              itemBuilder: (context, i) {
                                return Padding(
                                  padding: const EdgeInsets.only(right: 8),
                                  child: ClipRRect(
                                    borderRadius: BorderRadius.circular(8),
                                    child: Image.network(
                                      review.imageUrls![i],
                                      width: 80,
                                      height: 80,
                                      fit: BoxFit.cover,
                                      errorBuilder: (context, error, stackTrace) {
                                        return Container(
                                          width: 80,
                                          height: 80,
                                          color: Colors.grey[300],
                                          child: const Icon(Icons.image, color: Colors.grey),
                                        );
                                      },
                                    ),
                                  ),
                                );
                              },
                            ),
                          ),
                        ),

                      // 파트너 답글 - 토글 버튼 (웹과 동일!)
                      if (review.vendorReply != null) ...[
                        const SizedBox(height: 8),
                        // 답글 보기 버튼
                        InkWell(
                          onTap: () => _toggleReply(review.reviewId),
                          borderRadius: BorderRadius.circular(12),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 16, vertical: 12),
                            decoration: BoxDecoration(
                              color: AppColors.primary.withValues(alpha: 0.05),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                  color: AppColors.primary.withValues(alpha: 0.2)),
                            ),
                            child: Row(
                              children: [
                                Icon(Icons.business,
                                    size: 16, color: AppColors.primary),
                                const SizedBox(width: 8),
                                Text(
                                  '업체 답글 ${isReplyExpanded ? '숨기기' : '보기'}',
                                  style: const TextStyle(
                                    color: AppColors.primary,
                                    fontSize: 14,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                                const Spacer(),
                                Icon(
                                  isReplyExpanded
                                      ? Icons.keyboard_arrow_up
                                      : Icons.keyboard_arrow_down,
                                  color: AppColors.primary,
                                  size: 20,
                                ),
                              ],
                            ),
                          ),
                        ),

                        // 답글 내용 - 펼쳐졌을 때만 표시
                        if (isReplyExpanded) ...[
                          const SizedBox(height: 12),
                          Container(
                            margin: const EdgeInsets.only(left: 16),
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                colors: [
                                  AppColors.primary.withValues(alpha: 0.05),
                                  AppColors.primary.withValues(alpha: 0.1),
                                ],
                                begin: Alignment.topLeft,
                                end: Alignment.bottomRight,
                              ),
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(
                                  color: AppColors.primary.withValues(alpha: 0.2)),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.all(6),
                                      decoration: BoxDecoration(
                                        color: AppColors.primary.withValues(alpha: 0.1),
                                        borderRadius: BorderRadius.circular(8),
                                      ),
                                      child: const Icon(Icons.business,
                                          size: 14, color: AppColors.primary),
                                    ),
                                    const SizedBox(width: 8),
                                    Text(
                                      review.partnerName ?? '업체',
                                      style: const TextStyle(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 14,
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    if (review.repliedAt != null)
                                      Text(
                                        _formatDate(review.repliedAt!),
                                        style: TextStyle(
                                          color: Colors.grey[600],
                                          fontSize: 12,
                                        ),
                                      ),
                                  ],
                                ),
                                const SizedBox(height: 12),
                                Text(
                                  review.vendorReply!,
                                  style: const TextStyle(
                                      fontSize: 14, height: 1.5),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ],

                      // 하단: 도움됨
                      const Divider(height: 24),
                      Text(
                        '이 리뷰가 ${review.helpfulCount ?? 0}명에게 도움이 되었습니다',
                        style:
                            TextStyle(color: Colors.grey[600], fontSize: 12),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}

class _SortButton extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onPressed;

  const _SortButton({
    required this.label,
    required this.isSelected,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      onPressed: onPressed,
      style: ElevatedButton.styleFrom(
        backgroundColor: isSelected ? AppColors.primary : Colors.grey[200],
        foregroundColor: isSelected ? Colors.white : Colors.black87,
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        elevation: isSelected ? 2 : 0,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      child: Text(label, style: const TextStyle(fontSize: 14)),
    );
  }
}
