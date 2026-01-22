import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/network/dio_client.dart';
import '../../../data/models/review.dart';
import '../../../data/repositories/review_service.dart';
import '../../widgets/ssok_drawer.dart';
import 'widgets/review_card.dart';

class ReviewsPage extends StatefulWidget {
  const ReviewsPage({super.key});

  @override
  State<ReviewsPage> createState() => _ReviewsPageState();
}

class _ReviewsPageState extends State<ReviewsPage> {
  late ReviewService _reviewService;
  List<ReviewResponse> _reviews = [];
  List<ReviewResponse> _filteredReviews = [];
  bool _isLoading = true;
  String? _error;

  // 필터 및 정렬
  String? _selectedKeyword;
  String? _selectedRegion;
  String? _selectedServiceType;
  String _sortBy = 'recent'; // recent, rating, recommend

  @override
  void initState() {
    super.initState();
    final dioClient = Provider.of<DioClient>(context, listen: false);
    _reviewService = ReviewService(dioClient);
    _loadReviews();
  }

  Future<void> _loadReviews() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final reviews = await _reviewService.getAllReviews();
      setState(() {
        _reviews = reviews;
        _applyFiltersAndSort();
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _isLoading = false;
      });
    }
  }

  void _applyFiltersAndSort() {
    List<ReviewResponse> filtered = List.from(_reviews);

    // 키워드 필터
    if (_selectedKeyword != null) {
      filtered = filtered.where((review) {
        return review.keywords != null &&
            review.keywords!.contains(_selectedKeyword);
      }).toList();
    }

    // 지역 필터 (부분 일치로 검색)
    if (_selectedRegion != null) {
      filtered = filtered.where((review) {
        if (review.region == null) return false;
        // "부산"으로 검색하면 "부산 부산진구..."도 매칭
        return review.region!.startsWith(_selectedRegion!);
      }).toList();
    }

    // 서비스 타입 필터
    if (_selectedServiceType != null) {
      filtered = filtered.where((review) {
        return review.serviceType == _selectedServiceType;
      }).toList();
    }

    // 정렬
    if (_sortBy == 'rating') {
      filtered.sort((a, b) => b.rating.compareTo(a.rating));
    } else if (_sortBy == 'recommend') {
      filtered.sort((a, b) {
        final aCount = a.helpfulCount ?? 0;
        final bCount = b.helpfulCount ?? 0;
        return bCount.compareTo(aCount);
      });
    } else {
      // recent
      filtered.sort((a, b) => b.createdAt.compareTo(a.createdAt));
    }

    setState(() {
      _filteredReviews = filtered;
    });
  }

  void _clearFilters() {
    setState(() {
      _selectedKeyword = null;
      _selectedRegion = null;
      _selectedServiceType = null;
      _applyFiltersAndSort();
    });
  }

  Future<void> _toggleHelpful(ReviewResponse review) async {
    // TODO: API 연결 필요
    // await _reviewService.toggleHelpfulStatus(review.reviewId);
    // 임시로 로컬 상태만 업데이트
    setState(() {
      final index = _reviews.indexWhere((r) => r.reviewId == review.reviewId);
      if (index != -1) {
        _reviews[index] = review.copyWith(
          helpfulCount: review.isHelpful
              ? (review.helpfulCount ?? 1) - 1
              : (review.helpfulCount ?? 0) + 1,
          isHelpful: !review.isHelpful,
        );
        _applyFiltersAndSort();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(
          '이용후기',
          style: TextStyle(
            fontWeight: FontWeight.bold,
            fontSize: 20,
          ),
        ),
        centerTitle: true,
        elevation: 0,
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
      ),
      endDrawer: const SSoKDrawer(),
      body: Column(
        children: [
          // 필터 및 정렬 바
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              border: Border(
                bottom: BorderSide(color: Colors.grey[200]!),
              ),
            ),
            child: Column(
              children: [
                // 정렬 버튼
                Row(
                  children: [
                    Expanded(
                      child: SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        child: Row(
                          children: [
                            _buildSortButton('최신순', 'recent'),
                            const SizedBox(width: 8),
                            _buildSortButton('평점순', 'rating'),
                            const SizedBox(width: 8),
                            _buildSortButton('추천순', 'recommend'),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),

                // 필터 버튼
                Row(
                  children: [
                    Expanded(
                      child: SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        child: Row(
                          children: [
                            _buildFilterButton(
                              '지역',
                              _selectedRegion,
                              () => _showRegionFilter(),
                            ),
                            const SizedBox(width: 8),
                            _buildFilterButton(
                              '서비스',
                              _selectedServiceType,
                              () => _showServiceTypeFilter(),
                            ),
                            if (_selectedKeyword != null ||
                                _selectedRegion != null ||
                                _selectedServiceType != null) ...[
                              const SizedBox(width: 8),
                              TextButton.icon(
                                onPressed: _clearFilters,
                                icon: const Icon(Icons.clear, size: 16),
                                label: const Text('초기화'),
                                style: TextButton.styleFrom(
                                  foregroundColor: Colors.red,
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 12,
                                    vertical: 8,
                                  ),
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                  ],
                ),

                // 활성 필터 태그
                if (_selectedKeyword != null ||
                    _selectedRegion != null ||
                    _selectedServiceType != null) ...[
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      if (_selectedKeyword != null)
                        _buildActiveFilterChip(
                          '# $_selectedKeyword',
                          () {
                            setState(() {
                              _selectedKeyword = null;
                              _applyFiltersAndSort();
                            });
                          },
                        ),
                      if (_selectedRegion != null)
                        _buildActiveFilterChip(
                          _selectedRegion!,
                          () {
                            setState(() {
                              _selectedRegion = null;
                              _applyFiltersAndSort();
                            });
                          },
                        ),
                      if (_selectedServiceType != null)
                        _buildActiveFilterChip(
                          _selectedServiceType!,
                          () {
                            setState(() {
                              _selectedServiceType = null;
                              _applyFiltersAndSort();
                            });
                          },
                        ),
                    ],
                  ),
                ],
              ],
            ),
          ),

          // 리뷰 개수
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            alignment: Alignment.centerLeft,
            child: Text(
              '총 ${_filteredReviews.length}개의 후기',
              style: TextStyle(
                color: Colors.grey[600],
                fontSize: 14,
              ),
            ),
          ),

          // 리뷰 목록
          Expanded(
            child: _buildBody(),
          ),
        ],
      ),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 64, color: Colors.red),
            const SizedBox(height: 16),
            Text(
              '리뷰를 불러오는데 실패했습니다',
              style: TextStyle(color: Colors.grey[600]),
            ),
            const SizedBox(height: 8),
            Text(
              _error!,
              style: TextStyle(color: Colors.grey[500], fontSize: 12),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _loadReviews,
              child: const Text('다시 시도'),
            ),
          ],
        ),
      );
    }

    if (_filteredReviews.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.rate_review_outlined, size: 64, color: Colors.grey[400]),
            const SizedBox(height: 16),
            Text(
              '아직 리뷰가 없습니다',
              style: TextStyle(color: Colors.grey[600]),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _loadReviews,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _filteredReviews.length,
        itemBuilder: (context, index) {
          final review = _filteredReviews[index];
          return ReviewCard(
            review: review,
            onTap: () {
              // TODO: 리뷰 상세 페이지로 이동
              // Navigator.pushNamed(context, '/review-detail', arguments: review.id);
            },
            onHelpfulToggle: () => _toggleHelpful(review),
          );
        },
      ),
    );
  }

  Widget _buildSortButton(String label, String value) {
    final isSelected = _sortBy == value;
    return OutlinedButton(
      onPressed: () {
        setState(() {
          _sortBy = value;
          _applyFiltersAndSort();
        });
      },
      style: OutlinedButton.styleFrom(
        backgroundColor: isSelected ? const Color(0xFF6366F1) : Colors.white,
        foregroundColor: isSelected ? Colors.white : Colors.black,
        side: BorderSide(
          color: isSelected ? const Color(0xFF6366F1) : Colors.grey[300]!,
        ),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
      ),
      child: Text(label),
    );
  }

  Widget _buildFilterButton(
    String label,
    String? selectedValue,
    VoidCallback onPressed,
  ) {
    final hasValue = selectedValue != null;
    return OutlinedButton(
      onPressed: onPressed,
      style: OutlinedButton.styleFrom(
        backgroundColor: hasValue ? const Color(0xFF6366F1) : Colors.white,
        foregroundColor: hasValue ? Colors.white : Colors.black,
        side: BorderSide(
          color: hasValue ? const Color(0xFF6366F1) : Colors.grey[300]!,
        ),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(hasValue ? selectedValue : label),
          const SizedBox(width: 4),
          Icon(Icons.arrow_drop_down, size: 20),
        ],
      ),
    );
  }

  Widget _buildActiveFilterChip(String label, VoidCallback onDelete) {
    return Chip(
      label: Text(label),
      onDeleted: onDelete,
      deleteIcon: const Icon(Icons.close, size: 16),
      backgroundColor: const Color(0xFF6366F1).withOpacity(0.1),
      labelStyle: const TextStyle(
        color: Color(0xFF6366F1),
        fontSize: 13,
      ),
    );
  }

  void _showRegionFilter() {
    // 지역명만 추출 (예: "부산 부산진구 서면로 3(부전동)" → "부산")
    final regions = _reviews
        .map((r) => r.region)
        .where((r) => r != null && r.isNotEmpty)
        .map((r) {
          // 공백으로 분리해서 첫 번째 단어만 (시/도명)
          final parts = r!.split(' ');
          return parts.isNotEmpty ? parts[0] : r;
        })
        .toSet()
        .toList()
        ..sort();

    showModalBottomSheet(
      context: context,
      isScrollControlled: true, // 스크롤 가능하게
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) {
        return DraggableScrollableSheet(
          initialChildSize: 0.6, // 초기 높이 60%
          minChildSize: 0.4, // 최소 40%
          maxChildSize: 0.9, // 최대 90%
          expand: false,
          builder: (context, scrollController) {
            return Container(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // 드래그 핸들
                  Center(
                    child: Container(
                      width: 40,
                      height: 4,
                      margin: const EdgeInsets.only(bottom: 16),
                      decoration: BoxDecoration(
                        color: Colors.grey[300],
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                  ),
                  const Text(
                    '지역 선택',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Expanded(
                    child: ListView.builder(
                      controller: scrollController,
                      itemCount: regions.length,
                      itemBuilder: (context, index) {
                        final region = regions[index];
                        return ListTile(
                          title: Text(region),
                          trailing: _selectedRegion == region
                              ? const Icon(Icons.check, color: Color(0xFF6366F1))
                              : null,
                          onTap: () {
                            setState(() {
                              _selectedRegion = region;
                              _applyFiltersAndSort();
                            });
                            Navigator.pop(context);
                          },
                        );
                      },
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  void _showServiceTypeFilter() {
    final serviceTypes = _reviews
        .map((r) => r.serviceType)
        .where((s) => s != null && s.isNotEmpty)
        .toSet()
        .toList()
        ..sort();

    showModalBottomSheet(
      context: context,
      isScrollControlled: true, // 스크롤 가능하게
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) {
        return DraggableScrollableSheet(
          initialChildSize: 0.6, // 초기 높이 60%
          minChildSize: 0.4, // 최소 40%
          maxChildSize: 0.9, // 최대 90%
          expand: false,
          builder: (context, scrollController) {
            return Container(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // 드래그 핸들
                  Center(
                    child: Container(
                      width: 40,
                      height: 4,
                      margin: const EdgeInsets.only(bottom: 16),
                      decoration: BoxDecoration(
                        color: Colors.grey[300],
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                  ),
                  const Text(
                    '서비스 타입 선택',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Expanded(
                    child: ListView.builder(
                      controller: scrollController,
                      itemCount: serviceTypes.length,
                      itemBuilder: (context, index) {
                        final serviceType = serviceTypes[index];
                        return ListTile(
                          title: Text(serviceType!),
                          trailing: _selectedServiceType == serviceType
                              ? const Icon(Icons.check, color: Color(0xFF6366F1))
                              : null,
                          onTap: () {
                            setState(() {
                              _selectedServiceType = serviceType;
                              _applyFiltersAndSort();
                            });
                            Navigator.pop(context);
                          },
                        );
                      },
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }
}
