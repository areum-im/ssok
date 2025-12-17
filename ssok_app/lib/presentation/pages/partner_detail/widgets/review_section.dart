import 'package:flutter/material.dart';
import '../../../../data/models/partner.dart';
import '../../../../data/models/review.dart';

/// 리뷰 섹션
class ReviewSection extends StatefulWidget {
  final Partner partner;
  final List<ReviewResponse> reviews;

  const ReviewSection({
    super.key,
    required this.partner,
    required this.reviews,
  });

  @override
  State<ReviewSection> createState() => _ReviewSectionState();
}

class _ReviewSectionState extends State<ReviewSection> {
  String _sortBy = 'latest'; // latest, rating_desc, rating_asc
  int _ratingFilter = 0; // 0 = 전체, 1-5 = 해당 평점

  @override
  Widget build(BuildContext context) {
    final filteredReviews = _getFilteredAndSortedReviews();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // 헤더
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text(
              '리뷰',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            Text(
              '${widget.reviews.length}개',
              style: TextStyle(
                fontSize: 16,
                color: Colors.grey[600],
              ),
            ),
          ],
        ),

        const SizedBox(height: 16),

        // 평점 분포 (간단 버전)
        _buildRatingOverview(),

        const SizedBox(height: 16),

        // 필터 & 정렬
        _buildFilterAndSort(),

        const SizedBox(height: 16),

        // 리뷰 목록
        if (filteredReviews.isEmpty)
          _buildEmptyState()
        else
          ...filteredReviews.map((review) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: _buildReviewCard(review),
              )),
      ],
    );
  }

  Widget _buildRatingOverview() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            // 평균 평점
            Column(
              children: [
                Text(
                  (widget.partner.rating ?? 0).toStringAsFixed(1),
                  style: const TextStyle(
                    fontSize: 32,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 4),
                Row(
                  children: List.generate(
                    5,
                    (index) => Icon(
                      Icons.star,
                      size: 16,
                      color: index < (widget.partner.rating ?? 0).floor()
                          ? const Color(0xFFFB8C00)
                          : Colors.grey[300],
                    ),
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  '${widget.partner.reviewCount ?? 0}개 리뷰',
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.grey[600],
                  ),
                ),
              ],
            ),

            const SizedBox(width: 24),

            // 평점별 필터 버튼
            Expanded(
              child: Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  _buildRatingFilterChip('전체', 0),
                  ...List.generate(
                    5,
                    (index) => _buildRatingFilterChip('${5 - index}점', 5 - index),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRatingFilterChip(String label, int rating) {
    final isSelected = _ratingFilter == rating;
    return FilterChip(
      label: Text(label),
      selected: isSelected,
      onSelected: (selected) {
        setState(() {
          _ratingFilter = rating;
        });
      },
      selectedColor: const Color(0xFF6366F1).withValues(alpha: 0.2),
      checkmarkColor: const Color(0xFF6366F1),
    );
  }

  Widget _buildFilterAndSort() {
    return Row(
      children: [
        Text(
          '정렬',
          style: TextStyle(
            fontSize: 14,
            color: Colors.grey[600],
          ),
        ),
        const SizedBox(width: 8),
        DropdownButton<String>(
          value: _sortBy,
          underline: const SizedBox(),
          items: const [
            DropdownMenuItem(value: 'latest', child: Text('최신순')),
            DropdownMenuItem(value: 'rating_desc', child: Text('평점 높은순')),
            DropdownMenuItem(value: 'rating_asc', child: Text('평점 낮은순')),
          ],
          onChanged: (value) {
            if (value != null) {
              setState(() {
                _sortBy = value;
              });
            }
          },
        ),
      ],
    );
  }

  Widget _buildEmptyState() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(40),
        child: Center(
          child: Column(
            children: [
              Icon(Icons.rate_review, size: 48, color: Colors.grey[400]),
              const SizedBox(height: 16),
              Text(
                _ratingFilter == 0 ? '아직 리뷰가 없습니다' : '해당 평점의 리뷰가 없습니다',
                style: TextStyle(color: Colors.grey[600]),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildReviewCard(ReviewResponse review) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 리뷰어 + 평점
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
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
                    const Icon(
                      Icons.star,
                      size: 16,
                      color: Color(0xFFFB8C00),
                    ),
                    const SizedBox(width: 4),
                    Text(
                      review.rating.toString(),
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ],
            ),

            const SizedBox(height: 8),

            // 리뷰 내용
            Text(
              review.content,
              style: const TextStyle(fontSize: 14),
            ),

            const SizedBox(height: 8),

            // 날짜
            Text(
              _formatDate(review.createdAt),
              style: TextStyle(
                fontSize: 12,
                color: Colors.grey[500],
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<ReviewResponse> _getFilteredAndSortedReviews() {
    var result = widget.reviews.toList();

    // 1. 필터링
    if (_ratingFilter > 0) {
      result = result.where((r) => r.rating == _ratingFilter).toList();
    }

    // 2. 정렬
    result.sort((a, b) {
      switch (_sortBy) {
        case 'rating_desc':
          return b.rating.compareTo(a.rating);
        case 'rating_asc':
          return a.rating.compareTo(b.rating);
        case 'latest':
        default:
          return DateTime.parse(b.createdAt)
              .compareTo(DateTime.parse(a.createdAt));
      }
    });

    return result;
  }

  String _formatDate(String isoDate) {
    try {
      final date = DateTime.parse(isoDate);
      final now = DateTime.now();
      final diff = now.difference(date);

      if (diff.inDays == 0) {
        return '오늘';
      } else if (diff.inDays < 7) {
        return '${diff.inDays}일 전';
      } else {
        return '${date.year}.${date.month}.${date.day}';
      }
    } catch (e) {
      return isoDate;
    }
  }
}
