import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../../data/models/review.dart';

class ReviewCard extends StatefulWidget {
  final ReviewResponse review;
  final VoidCallback? onTap;
  final VoidCallback? onHelpfulToggle;

  const ReviewCard({
    super.key,
    required this.review,
    this.onTap,
    this.onHelpfulToggle,
  });

  @override
  State<ReviewCard> createState() => _ReviewCardState();
}

class _ReviewCardState extends State<ReviewCard> {
  bool _showVendorReply = false;

  String _formatDate(DateTime date) {
    return DateFormat('yyyy.MM.dd').format(date);
  }

  Widget _buildStarRating(int rating) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: List.generate(5, (index) {
        return Icon(
          index < rating ? Icons.star : Icons.star_border,
          color: const Color(0xFFFFB800),
          size: 16,
        );
      }),
    );
  }

  Widget _buildImageGallery() {
    if (widget.review.imageUrls == null || widget.review.imageUrls!.isEmpty) {
      return const SizedBox.shrink();
    }

    final imageCount = widget.review.imageUrls!.length;

    if (imageCount == 1) {
      return ClipRRect(
        borderRadius: BorderRadius.circular(8),
        child: Image.network(
          widget.review.imageUrls![0],
          height: 200,
          width: double.infinity,
          fit: BoxFit.cover,
          errorBuilder: (context, error, stackTrace) => Container(
            height: 200,
            color: Colors.grey[200],
            child: const Icon(Icons.broken_image, color: Colors.grey),
          ),
        ),
      );
    } else if (imageCount == 2) {
      return Row(
        children: [
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: Image.network(
                widget.review.imageUrls![0],
                height: 150,
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) => Container(
                  height: 150,
                  color: Colors.grey[200],
                  child: const Icon(Icons.broken_image, color: Colors.grey),
                ),
              ),
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: Image.network(
                widget.review.imageUrls![1],
                height: 150,
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) => Container(
                  height: 150,
                  color: Colors.grey[200],
                  child: const Icon(Icons.broken_image, color: Colors.grey),
                ),
              ),
            ),
          ),
        ],
      );
    } else {
      return Column(
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: Image.network(
              widget.review.imageUrls![0],
              height: 200,
              width: double.infinity,
              fit: BoxFit.cover,
              errorBuilder: (context, error, stackTrace) => Container(
                height: 200,
                color: Colors.grey[200],
                child: const Icon(Icons.broken_image, color: Colors.grey),
              ),
            ),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: Image.network(
                    widget.review.imageUrls![1],
                    height: 100,
                    fit: BoxFit.cover,
                    errorBuilder: (context, error, stackTrace) => Container(
                      height: 100,
                      color: Colors.grey[200],
                      child: const Icon(Icons.broken_image, color: Colors.grey),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      Image.network(
                        widget.review.imageUrls![2],
                        height: 100,
                        width: double.infinity,
                        fit: BoxFit.cover,
                        errorBuilder: (context, error, stackTrace) => Container(
                          height: 100,
                          color: Colors.grey[200],
                          child: const Icon(Icons.broken_image, color: Colors.grey),
                        ),
                      ),
                      if (imageCount > 3)
                        Container(
                          color: Colors.black54,
                          child: Center(
                            child: Text(
                              '+${imageCount - 3}',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 24,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ],
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
      ),
      child: InkWell(
        onTap: widget.onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 사용자 정보 및 평점
              Row(
                children: [
                  CircleAvatar(
                    backgroundColor: const Color(0xFF6366F1),
                    radius: 20,
                    child: Text(
                      widget.review.reviewerName.isNotEmpty
                          ? widget.review.reviewerName[0].toUpperCase()
                          : '?',
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          widget.review.reviewerName,
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 15,
                          ),
                        ),
                        Text(
                          _formatDate(widget.review.createdAt),
                          style: TextStyle(
                            color: Colors.grey[600],
                            fontSize: 13,
                          ),
                        ),
                      ],
                    ),
                  ),
                  _buildStarRating(widget.review.rating),
                ],
              ),
              const SizedBox(height: 12),

              // 리뷰 내용
              Text(
                widget.review.content,
                style: const TextStyle(
                  fontSize: 14,
                  height: 1.5,
                ),
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 12),

              // 키워드
              if (widget.review.keywords != null &&
                  widget.review.keywords!.isNotEmpty)
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: widget.review.keywords!.map((keyword) {
                    return Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        color: const Color(0xFF6366F1).withOpacity(0.1),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Text(
                        '#$keyword',
                        style: const TextStyle(
                          color: Color(0xFF6366F1),
                          fontSize: 13,
                        ),
                      ),
                    );
                  }).toList(),
                ),
              const SizedBox(height: 12),

              // 파트너, 지역, 서비스 타입
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  if (widget.review.partnerName != null)
                    _buildInfoChip(
                      widget.review.partnerName!,
                      Icons.store,
                    ),
                  if (widget.review.region != null)
                    _buildInfoChip(
                      widget.review.region!,
                      Icons.location_on,
                    ),
                  if (widget.review.serviceType != null)
                    _buildInfoChip(
                      widget.review.serviceType!,
                      Icons.category,
                    ),
                ],
              ),
              const SizedBox(height: 12),

              // 이미지 갤러리
              _buildImageGallery(),
              if (widget.review.imageUrls != null &&
                  widget.review.imageUrls!.isNotEmpty)
                const SizedBox(height: 12),

              // 도움됨 버튼
              Row(
                children: [
                  InkWell(
                    onTap: widget.onHelpfulToggle,
                    borderRadius: BorderRadius.circular(20),
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        border: Border.all(
                          color: widget.review.isHelpful
                              ? const Color(0xFF6366F1)
                              : Colors.grey[300]!,
                        ),
                        borderRadius: BorderRadius.circular(20),
                        color: widget.review.isHelpful
                            ? const Color(0xFF6366F1).withOpacity(0.1)
                            : null,
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            widget.review.isHelpful
                                ? Icons.thumb_up
                                : Icons.thumb_up_outlined,
                            size: 16,
                            color: widget.review.isHelpful
                                ? const Color(0xFF6366F1)
                                : Colors.grey[600],
                          ),
                          const SizedBox(width: 4),
                          Text(
                            '도움됨 ${widget.review.helpfulCount ?? 0}',
                            style: TextStyle(
                              fontSize: 13,
                              color: widget.review.isHelpful
                                  ? const Color(0xFF6366F1)
                                  : Colors.grey[600],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),

              // 업체 답글
              if (widget.review.vendorReply != null &&
                  widget.review.vendorReply!.isNotEmpty) ...[
                const SizedBox(height: 12),
                InkWell(
                  onTap: () {
                    setState(() {
                      _showVendorReply = !_showVendorReply;
                    });
                  },
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.grey[50],
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: Colors.grey[200]!),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            const Icon(
                              Icons.store,
                              size: 16,
                              color: Color(0xFF6366F1),
                            ),
                            const SizedBox(width: 6),
                            const Text(
                              '업체 답글',
                              style: TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 13,
                                color: Color(0xFF6366F1),
                              ),
                            ),
                            const Spacer(),
                            Icon(
                              _showVendorReply
                                  ? Icons.keyboard_arrow_up
                                  : Icons.keyboard_arrow_down,
                              size: 20,
                              color: Colors.grey[600],
                            ),
                          ],
                        ),
                        if (_showVendorReply) ...[
                          const SizedBox(height: 8),
                          Text(
                            widget.review.vendorReply!,
                            style: TextStyle(
                              fontSize: 13,
                              color: Colors.grey[800],
                              height: 1.4,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInfoChip(String label, IconData icon) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: Colors.grey[100],
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 14, color: Colors.grey[700]),
          const SizedBox(width: 4),
          Text(
            label,
            style: TextStyle(
              fontSize: 12,
              color: Colors.grey[700],
            ),
          ),
        ],
      ),
    );
  }
}
