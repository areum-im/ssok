import 'package:flutter/material.dart';
import 'dart:async';
import 'dart:convert'; // base64 디코딩용
import 'dart:typed_data'; // Uint8List
import 'package:cached_network_image/cached_network_image.dart';
import '../../widgets/ssok_app_bar.dart';
import '../../widgets/ssok_drawer.dart';
import 'constants/partner_constants.dart';
import '../../../data/models/partner.dart';
import '../../../core/network/dio_client.dart';
import '../../../data/repositories/partner_service.dart';

/// 파트너(업체) 목록 페이지
/// 웹: src/app/partners/page.tsx
class PartnersPage extends StatefulWidget {
  const PartnersPage({super.key});

  @override
  State<PartnersPage> createState() => _PartnersPageState();
}

class _PartnersPageState extends State<PartnersPage> {
  final PartnerService _partnerService = PartnerService(DioClient());

  // 검색 및 필터 상태
  String _searchQuery = '';
  String _selectedRegion = '전체';
  String _selectedService = '전체';
  String _sortBy = 'recommended'; // recommended, rating, reviews, latest

  // 로딩 상태
  bool _isLoading = false;

  // 검색 디바운스용 타이머
  Timer? _debounceTimer;

  // 파트너 목록
  List<Partner> _partners = [];

  // 페이지네이션
  int _currentPage = 0; // 백엔드는 0부터 시작
  final int _itemsPerPage = 10;
  int _totalElements = 0;
  bool _hasMore = true;

  @override
  void initState() {
    super.initState();
    _fetchPartners();
  }

  @override
  void dispose() {
    _debounceTimer?.cancel();
    super.dispose();
  }

  Future<void> _fetchPartners() async {
    setState(() {
      _isLoading = true;
      _currentPage = 0; // 필터 변경 시 페이지 초기화
    });

    try {
      // 정렬 키 변환 (UI -> API)
      String sortKey;
      String sortDirection;

      switch (_sortBy) {
        case 'rating':
          sortKey = 'rating';
          sortDirection = 'desc';
          break;
        case 'reviews':
          sortKey = 'reviewCount';
          sortDirection = 'desc';
          break;
        case 'latest':
          sortKey = 'createdAt';
          sortDirection = 'desc';
          break;
        case 'recommended':
        default:
          sortKey = 'rating'; // 추천순은 평점 기준
          sortDirection = 'desc';
          break;
      }

      // API 호출
      final response = await _partnerService.getFilteredPartners(
        // category 필터 제거: DB의 모든 파트너 표시
        region: _selectedRegion == '전체' ? null : _selectedRegion,
        search: _searchQuery.isEmpty ? null : _searchQuery,
        sortKey: sortKey,
        sortDirection: sortDirection,
        page: _currentPage,
        size: _itemsPerPage,
      );

      if (mounted) {
        setState(() {
          _partners = response.partners;
          _totalElements = response.totalElements;
          _hasMore = (_currentPage + 1) * _itemsPerPage < _totalElements;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('업체 목록을 불러오는데 실패했습니다: $e')));
      }
    }
  }

  /// 더보기 (다음 페이지 로드)
  Future<void> _loadMore() async {
    if (!_hasMore || _isLoading) return;

    setState(() => _isLoading = true);

    try {
      _currentPage++;

      // 정렬 키 변환 (UI -> API)
      String sortKey;
      String sortDirection;

      switch (_sortBy) {
        case 'rating':
          sortKey = 'rating';
          sortDirection = 'desc';
          break;
        case 'reviews':
          sortKey = 'reviewCount';
          sortDirection = 'desc';
          break;
        case 'latest':
          sortKey = 'createdAt';
          sortDirection = 'desc';
          break;
        case 'recommended':
        default:
          sortKey = 'rating';
          sortDirection = 'desc';
          break;
      }

      // API 호출
      final response = await _partnerService.getFilteredPartners(
        // category 필터 제거: DB의 모든 파트너 표시
        region: _selectedRegion == '전체' ? null : _selectedRegion,
        search: _searchQuery.isEmpty ? null : _searchQuery,
        sortKey: sortKey,
        sortDirection: sortDirection,
        page: _currentPage,
        size: _itemsPerPage,
      );

      if (mounted) {
        setState(() {
          _partners.addAll(response.partners);
          _hasMore = (_currentPage + 1) * _itemsPerPage < _totalElements;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _currentPage--; // 실패 시 페이지 롤백
          _isLoading = false;
        });
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('추가 업체를 불러오는데 실패했습니다: $e')));
      }
    }
  }

  /// 검색어 변경 시 디바운스 적용하여 API 호출
  void _onSearchChanged(String query) {
    setState(() {
      _searchQuery = query;
    });

    // 기존 타이머 취소
    _debounceTimer?.cancel();

    // 500ms 후에 검색 실행
    _debounceTimer = Timer(const Duration(milliseconds: 500), () {
      _fetchPartners();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const SSoKAppBar(title: '업체 찾기'),
      endDrawer: const SSoKDrawer(),
      body: Column(
        children: [
          // 검색 및 필터 영역 (다음 단계에서 구현)
          _buildSearchAndFilter(),

          // 업체 목록
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : _buildPartnerList(),
          ),
        ],
      ),
    );
  }

  /// 검색 및 필터 영역
  Widget _buildSearchAndFilter() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor,
        border: Border(
          bottom: BorderSide(color: Theme.of(context).dividerColor, width: 1),
        ),
      ),
      child: Column(
        children: [
          // 검색바
          _buildSearchBar(),
          const SizedBox(height: 12),

          // 필터 버튼들
          _buildFilterButtons(),
        ],
      ),
    );
  }

  /// 필터 버튼들
  Widget _buildFilterButtons() {
    return Row(
      children: [
        // 지역 필터
        Expanded(
          child: _buildFilterButton(
            icon: Icons.location_on,
            label: _selectedRegion,
            onTap: _showRegionFilter,
          ),
        ),
        const SizedBox(width: 8),
        // 이사종류 필터
        Expanded(
          child: _buildFilterButton(
            icon: Icons.home_work,
            label: _selectedService,
            onTap: _showServiceTypeFilter,
          ),
        ),
      ],
    );
  }

  /// 필터 버튼 위젯
  Widget _buildFilterButton({
    required IconData icon,
    required String label,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        decoration: BoxDecoration(
          color: Theme.of(context).cardColor,
          border: Border.all(
            color: Theme.of(context).dividerColor.withOpacity(0.3),
            width: 1,
          ),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 16, color: Colors.grey[600]),
            const SizedBox(width: 6),
            Flexible(
              child: Text(
                label,
                style: TextStyle(fontSize: 14, color: Colors.grey[800]),
                overflow: TextOverflow.ellipsis,
              ),
            ),
            const SizedBox(width: 4),
            Icon(Icons.keyboard_arrow_down, size: 16, color: Colors.grey[600]),
          ],
        ),
      ),
    );
  }

  /// 지역 필터 바텀시트 표시
  void _showRegionFilter() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => _RegionFilterBottomSheet(
        selectedRegion: _selectedRegion,
        onApply: (region) {
          setState(() {
            _selectedRegion = region;
          });
          _fetchPartners();
        },
      ),
    );
  }

  /// 이사종류 필터 바텀시트 표시
  void _showServiceTypeFilter() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => _ServiceTypeFilterBottomSheet(
        selectedServiceType: _selectedService,
        onApply: (serviceType) {
          setState(() {
            _selectedService = serviceType;
          });
          _fetchPartners();
        },
      ),
    );
  }

  /// 검색바 위젯
  /// 웹: src/app/partners/components/SearchBar.tsx
  Widget _buildSearchBar() {
    return TextField(
      onChanged: _onSearchChanged,
      decoration: InputDecoration(
        hintText: '업체명 또는 서비스로 검색하세요',
        hintStyle: TextStyle(color: Colors.grey[500], fontSize: 14),
        prefixIcon: Icon(Icons.search, color: Colors.grey[600], size: 20),
        filled: true,
        fillColor: Theme.of(context).cardColor,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 16,
          vertical: 12,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(
            color: Theme.of(context).dividerColor.withOpacity(0.3),
            width: 1,
          ),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(
            color: Theme.of(context).dividerColor.withOpacity(0.3),
            width: 1,
          ),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(
            color: Color(0xFF6366F1), // primary color
            width: 2,
          ),
        ),
      ),
    );
  }

  /// 업체 목록
  Widget _buildPartnerList() {
    if (_partners.isEmpty) {
      return _buildEmptyState();
    }

    return Column(
      children: [
        // 결과 수 + 정렬 버튼 (고정)
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                '총 $_totalElements개의 업체',
                style: TextStyle(color: Colors.grey[600], fontSize: 14),
              ),
              // 정렬 버튼
              _buildSortButton(),
            ],
          ),
        ),

        // 업체 카드 리스트 (ListView.builder로 최적화)
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
            itemCount: _partners.length + (_hasMore || !_partners.isEmpty ? 1 : 0),
            itemBuilder: (context, index) {
              // 마지막 아이템 = 더보기 버튼 또는 완료 메시지
              if (index == _partners.length) {
                if (_hasMore) {
                  return Padding(
                    padding: const EdgeInsets.only(top: 8),
                    child: Center(
                      child: TextButton.icon(
                        onPressed: _isLoading ? null : _loadMore,
                        icon: _isLoading
                            ? const SizedBox(
                                width: 16,
                                height: 16,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : const Icon(Icons.expand_more),
                        label: Text(
                          _isLoading
                              ? '로딩 중...'
                              : '더보기 (${_partners.length} / $_totalElements)',
                        ),
                        style: TextButton.styleFrom(
                          foregroundColor: const Color(0xFF6366F1),
                        ),
                      ),
                    ),
                  );
                } else {
                  return Padding(
                    padding: const EdgeInsets.only(top: 16),
                    child: Center(
                      child: Text(
                        '모든 업체를 확인했습니다',
                        style: TextStyle(color: Colors.grey[500], fontSize: 13),
                      ),
                    ),
                  );
                }
              }

              // 파트너 카드
              return Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: _PartnerCard(partner: _partners[index]),
              );
            },
          ),
        ),
      ],
    );
  }

  /// 정렬 버튼
  Widget _buildSortButton() {
    return PopupMenuButton<String>(
      onSelected: (value) {
        setState(() {
          _sortBy = value;
        });
        _fetchPartners();
      },
      itemBuilder: (context) => [
        _buildSortMenuItem('recommended', '추천순', Icons.trending_up),
        _buildSortMenuItem('rating', '평점순', Icons.star),
        _buildSortMenuItem('reviews', '리뷰순', Icons.rate_review),
        _buildSortMenuItem('latest', '최신순', Icons.access_time),
      ],
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          border: Border.all(
            color: Theme.of(context).dividerColor.withOpacity(0.3),
          ),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              _getSortLabel(_sortBy),
              style: TextStyle(fontSize: 13, color: Colors.grey[700]),
            ),
            const SizedBox(width: 4),
            Icon(Icons.arrow_drop_down, size: 18, color: Colors.grey[600]),
          ],
        ),
      ),
    );
  }

  PopupMenuItem<String> _buildSortMenuItem(
    String value,
    String label,
    IconData icon,
  ) {
    final isSelected = _sortBy == value;
    return PopupMenuItem<String>(
      value: value,
      child: Row(
        children: [
          Icon(
            icon,
            size: 18,
            color: isSelected ? const Color(0xFF6366F1) : Colors.grey[600],
          ),
          const SizedBox(width: 8),
          Text(
            label,
            style: TextStyle(
              color: isSelected ? const Color(0xFF6366F1) : Colors.grey[800],
              fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
            ),
          ),
        ],
      ),
    );
  }

  String _getSortLabel(String sortBy) {
    switch (sortBy) {
      case 'recommended':
        return '추천순';
      case 'rating':
        return '평점순';
      case 'reviews':
        return '리뷰순';
      case 'latest':
        return '최신순';
      default:
        return '추천순';
    }
  }

  /// 빈 상태 (데이터 없을 때)
  Widget _buildEmptyState() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(40),
        child: Center(
          child: Column(
            children: [
              Icon(Icons.business, size: 64, color: Colors.grey[400]),
              const SizedBox(height: 16),
              Text(
                '업체 목록이 없습니다',
                style: TextStyle(fontSize: 16, color: Colors.grey[600]),
              ),
              const SizedBox(height: 8),
              Text(
                '검색 조건을 변경해보세요',
                style: TextStyle(fontSize: 14, color: Colors.grey[500]),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 지역 필터 바텀시트
/// 웹: src/components/modals/RegionFilterModal.tsx
class _RegionFilterBottomSheet extends StatefulWidget {
  final String selectedRegion;
  final Function(String) onApply;

  const _RegionFilterBottomSheet({
    required this.selectedRegion,
    required this.onApply,
  });

  @override
  State<_RegionFilterBottomSheet> createState() =>
      _RegionFilterBottomSheetState();
}

class _RegionFilterBottomSheetState extends State<_RegionFilterBottomSheet> {
  String _tempSelectedProvince = '전체';
  String _tempSelectedSubRegion = '전체';
  String _regionSearchQuery = '';

  @override
  void initState() {
    super.initState();
    // 현재 선택된 지역 파싱
    if (widget.selectedRegion != '전체' && widget.selectedRegion.contains(' ')) {
      final parts = widget.selectedRegion.split(' ');
      _tempSelectedProvince = parts[0];
      _tempSelectedSubRegion = parts.length > 1 ? parts[1] : '전체';
    } else if (widget.selectedRegion != '전체') {
      _tempSelectedProvince = widget.selectedRegion;
    }
  }

  void _handleApply() {
    String result;
    if (_tempSelectedProvince == '전체') {
      result = '전체';
    } else if (_tempSelectedSubRegion == '전체') {
      result = _tempSelectedProvince;
    } else {
      result = '$_tempSelectedProvince $_tempSelectedSubRegion';
    }
    widget.onApply(result);
    Navigator.pop(context);
  }

  void _handleReset() {
    setState(() {
      _tempSelectedProvince = '전체';
      _tempSelectedSubRegion = '전체';
      _regionSearchQuery = '';
    });
  }

  List<MapEntry<String, RegionData>> _getFilteredRegions() {
    if (_regionSearchQuery.isEmpty) {
      return regionData.entries.toList();
    }

    final searchLower = _regionSearchQuery.toLowerCase();
    return regionData.entries.where((entry) {
      final provinceMatch = entry.key.toLowerCase().contains(searchLower);
      final subRegionMatch = entry.value.subRegions.any(
        (sub) => sub.toLowerCase().contains(searchLower),
      );
      return provinceMatch || subRegionMatch;
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    final filteredRegions = _getFilteredRegions();

    return Container(
      height: MediaQuery.of(context).size.height * 0.7,
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor,
        borderRadius: const BorderRadius.only(
          topLeft: Radius.circular(20),
          topRight: Radius.circular(20),
        ),
      ),
      child: SafeArea(
        child: Column(
          children: [
            // 드래그 핸들
            Container(
              margin: const EdgeInsets.only(top: 8, bottom: 4),
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.grey[300],
                borderRadius: BorderRadius.circular(2),
              ),
            ),

            // 헤더 + 검색바
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        '지역',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () => Navigator.pop(context),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  // 검색바
                  TextField(
                    onChanged: (value) {
                      setState(() {
                        _regionSearchQuery = value;
                      });
                    },
                    decoration: InputDecoration(
                      hintText: '지역 검색',
                      hintStyle: TextStyle(
                        color: Colors.grey[500],
                        fontSize: 14,
                      ),
                      prefixIcon: Icon(Icons.search, color: Colors.grey[600]),
                      filled: true,
                      fillColor: Theme.of(context).scaffoldBackgroundColor,
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 10,
                      ),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(
                          color: Theme.of(
                            context,
                          ).dividerColor.withOpacity(0.3),
                        ),
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(
                          color: Theme.of(
                            context,
                          ).dividerColor.withOpacity(0.3),
                        ),
                      ),
                      focusedBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: const BorderSide(
                          color: Color(0xFF6366F1),
                          width: 2,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),

            // 2단 레이아웃: 시/도 | 구/군
            Expanded(
              child: Row(
                children: [
                  // 왼쪽: 시/도 목록
                  Expanded(
                    flex: 2,
                    child: Container(
                      decoration: BoxDecoration(
                        border: Border(
                          right: BorderSide(
                            color: Theme.of(
                              context,
                            ).dividerColor.withOpacity(0.3),
                          ),
                        ),
                      ),
                      child: ListView(
                        children: [
                          // 전체 버튼
                          _buildProvinceItem(
                            emoji: '🌏',
                            label: '전체',
                            isSelected: _tempSelectedProvince == '전체',
                            onTap: () {
                              setState(() {
                                _tempSelectedProvince = '전체';
                                _tempSelectedSubRegion = '전체';
                              });
                            },
                          ),
                          // 각 지역
                          ...filteredRegions.map((entry) {
                            return _buildProvinceItem(
                              emoji: entry.value.emoji,
                              label: entry.key,
                              isSelected: _tempSelectedProvince == entry.key,
                              onTap: () {
                                setState(() {
                                  _tempSelectedProvince = entry.key;
                                  _tempSelectedSubRegion = '전체';
                                });
                              },
                            );
                          }),
                        ],
                      ),
                    ),
                  ),

                  // 오른쪽: 구/군 목록
                  Expanded(
                    flex: 3,
                    child: _tempSelectedProvince == '전체'
                        ? Center(
                            child: Text(
                              '시/도를 선택해주세요',
                              style: TextStyle(
                                color: Colors.grey[600],
                                fontSize: 14,
                              ),
                            ),
                          )
                        : ListView(
                            padding: const EdgeInsets.all(12),
                            children: [
                              // 전체 버튼
                              _buildSubRegionItem(
                                label: '전체',
                                isSelected: _tempSelectedSubRegion == '전체',
                                onTap: () {
                                  setState(() {
                                    _tempSelectedSubRegion = '전체';
                                  });
                                },
                              ),
                              const SizedBox(height: 6),
                              // 각 구/군
                              ...regionData[_tempSelectedProvince]!.subRegions
                                  .where(
                                    (sub) =>
                                        _regionSearchQuery.isEmpty ||
                                        sub.toLowerCase().contains(
                                          _regionSearchQuery.toLowerCase(),
                                        ),
                                  )
                                  .map((subRegion) {
                                    return Padding(
                                      padding: const EdgeInsets.only(bottom: 6),
                                      child: _buildSubRegionItem(
                                        label: subRegion,
                                        isSelected:
                                            _tempSelectedSubRegion == subRegion,
                                        onTap: () {
                                          setState(() {
                                            _tempSelectedSubRegion = subRegion;
                                          });
                                        },
                                      ),
                                    );
                                  }),
                            ],
                          ),
                  ),
                ],
              ),
            ),

            // 하단 버튼
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                border: Border(
                  top: BorderSide(
                    color: Theme.of(context).dividerColor.withOpacity(0.3),
                  ),
                ),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: _handleReset,
                      style: OutlinedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: Text(
                        '초기화',
                        style: TextStyle(color: Colors.grey[700]),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: ElevatedButton(
                      onPressed: _handleApply,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF6366F1),
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: const Text(
                        '적용',
                        style: TextStyle(color: Colors.white),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildProvinceItem({
    required String emoji,
    required String label,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return Material(
      color: isSelected
          ? Theme.of(context).highlightColor.withOpacity(0.1)
          : Colors.transparent,
      child: InkWell(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
          child: Row(
            children: [
              Text(emoji, style: const TextStyle(fontSize: 20)),
              const SizedBox(width: 8),
              Text(
                label,
                style: TextStyle(fontSize: 14, color: Colors.grey[800]),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSubRegionItem({
    required String label,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return Material(
      color: isSelected ? const Color(0xFF6366F1) : Theme.of(context).cardColor,
      borderRadius: BorderRadius.circular(8),
      child: InkWell(
        borderRadius: BorderRadius.circular(8),
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          decoration: BoxDecoration(
            border: Border.all(
              color: isSelected
                  ? const Color(0xFF6366F1)
                  : Theme.of(context).dividerColor.withOpacity(0.2),
            ),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Text(
            label,
            style: TextStyle(
              fontSize: 13,
              color: isSelected ? Colors.white : Colors.grey[800],
            ),
          ),
        ),
      ),
    );
  }
}

/// 파트너 카드 위젯
/// 웹: src/app/partners/page.tsx (SSoKCard 부분)
class _PartnerCard extends StatelessWidget {
  final Partner partner;

  const _PartnerCard({required this.partner});

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 1,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: () {
          Navigator.pushNamed(
            context,
            '/partner_detail',
            arguments: partner.id,
          );
        },
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 왼쪽: 로고/이미지
              Container(
                width: 80,
                height: 80,
                decoration: BoxDecoration(
                  color: Theme.of(context).highlightColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                child:
                    partner.profileImageUrl != null &&
                        partner.profileImageUrl!.isNotEmpty
                    ? ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: _buildImage(
                          partner.profileImageUrl!,
                          partner.logo,
                        ),
                      )
                    : Center(
                        child: Text(
                          partner.logo,
                          style: const TextStyle(fontSize: 32),
                        ),
                      ),
              ),

              const SizedBox(width: 12),

              // 오른쪽: 정보
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // 업체명 + 인증 배지
                    Row(
                      children: [
                        Flexible(
                          child: Text(
                            partner.name,
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        if (partner.isCertified) ...[
                          const SizedBox(width: 4),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 6,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: const Color(0xFF6366F1),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: const Icon(
                              Icons.verified,
                              size: 12,
                              color: Colors.white,
                            ),
                          ),
                        ],
                      ],
                    ),

                    const SizedBox(height: 6),

                    // 평점 + 리뷰 수
                    Row(
                      children: [
                        const Icon(
                          Icons.star,
                          size: 14,
                          color: Color(0xFFFB8C00),
                        ),
                        const SizedBox(width: 4),
                        Text(
                          (partner.rating ?? 0).toStringAsFixed(1),
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        const SizedBox(width: 4),
                        Text(
                          '(${partner.reviewCount ?? 0})',
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.grey[600],
                          ),
                        ),
                      ],
                    ),

                    const SizedBox(height: 6),

                    // 배지들 (HOT, TOP)
                    Wrap(
                      spacing: 4,
                      runSpacing: 4,
                      children: [
                        if (partner.isHot)
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 6,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: const Color(0xFFFB8C00).withOpacity(0.1),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: const Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  Icons.local_fire_department,
                                  size: 10,
                                  color: Color(0xFFFB8C00),
                                ),
                                SizedBox(width: 2),
                                Text(
                                  'HOT',
                                  style: TextStyle(
                                    fontSize: 10,
                                    color: Color(0xFFFB8C00),
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        if (partner.isTopRated)
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 6,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: const Color(0xFF0EA5E9).withOpacity(0.1),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: const Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  Icons.emoji_events,
                                  size: 10,
                                  color: Color(0xFF0EA5E9),
                                ),
                                SizedBox(width: 2),
                                Text(
                                  'TOP',
                                  style: TextStyle(
                                    fontSize: 10,
                                    color: Color(0xFF0EA5E9),
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                          ),
                      ],
                    ),

                    const SizedBox(height: 6),

                    // 한줄 소개
                    Text(
                      partner.description,
                      style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),

                    const SizedBox(height: 6),

                    // 활동 지역
                    Row(
                      children: [
                        Icon(
                          Icons.location_on,
                          size: 12,
                          color: Colors.grey[600],
                        ),
                        const SizedBox(width: 2),
                        Flexible(
                          child: Text(
                            partner.serviceArea ?? partner.region,
                            style: TextStyle(
                              fontSize: 12,
                              color: Colors.grey[700],
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  /// 이미지 빌더: base64 데이터 URI와 일반 URL 모두 지원
  Widget _buildImage(String imageUrl, String fallbackEmoji) {
    try {
      // data:image/gif;base64,... 형식 체크
      if (imageUrl.startsWith('data:image/gif')) {
        // 임시: GIF는 너무 커서 이모지만 표시
        return Center(
          child: Text(
            fallbackEmoji,
            style: const TextStyle(fontSize: 32),
          ),
        );
      } else if (imageUrl.startsWith('data:image')) {
        // 다른 base64 이미지 (PNG, JPG 등) - 비동기로 처리
        final base64Data = imageUrl.split(',').last;

        return FutureBuilder<Uint8List>(
          future: Future(() => base64Decode(base64Data)),
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.done) {
              if (snapshot.hasData) {
                return Image.memory(
                  snapshot.data!,
                  fit: BoxFit.cover,
                  gaplessPlayback: true, // 깜빡임 방지
                  errorBuilder: (context, error, stackTrace) {
                    return Center(
                      child: Text(
                        fallbackEmoji,
                        style: const TextStyle(fontSize: 32),
                      ),
                    );
                  },
                );
              } else {
                return Center(
                  child: Text(
                    fallbackEmoji,
                    style: const TextStyle(fontSize: 32),
                  ),
                );
              }
            }
            // 디코딩 중 로딩 표시
            return const Center(
              child: SizedBox(
                width: 24,
                height: 24,
                child: CircularProgressIndicator(strokeWidth: 2),
              ),
            );
          },
        );
      } else {
        // 일반 URL - 캐싱 사용
        return CachedNetworkImage(
          imageUrl: imageUrl,
          fit: BoxFit.cover,
          placeholder: (context, url) => const Center(
            child: SizedBox(
              width: 24,
              height: 24,
              child: CircularProgressIndicator(strokeWidth: 2),
            ),
          ),
          errorWidget: (context, url, error) => Center(
            child: Text(fallbackEmoji, style: const TextStyle(fontSize: 32)),
          ),
        );
      }
    } catch (e) {
      // 에러 발생 시 이모지 표시
      return Center(
        child: Text(fallbackEmoji, style: const TextStyle(fontSize: 32)),
      );
    }
  }
}

/// 이사종류 필터 바텀시트
/// 웹: src/components/modals/ServiceTypeFilterModal.tsx
class _ServiceTypeFilterBottomSheet extends StatelessWidget {
  final String selectedServiceType;
  final Function(String) onApply;

  const _ServiceTypeFilterBottomSheet({
    required this.selectedServiceType,
    required this.onApply,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor,
        borderRadius: const BorderRadius.only(
          topLeft: Radius.circular(20),
          topRight: Radius.circular(20),
        ),
      ),
      child: SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // 드래그 핸들
            Container(
              margin: const EdgeInsets.only(top: 8, bottom: 4),
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.grey[300],
                borderRadius: BorderRadius.circular(2),
              ),
            ),

            // 헤더
            Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    '이사 종류',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close),
                    onPressed: () => Navigator.pop(context),
                  ),
                ],
              ),
            ),

            // 서비스 타입 목록
            Flexible(
              child: ListView.builder(
                shrinkWrap: true,
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 8,
                ),
                itemCount: serviceTypes.length,
                itemBuilder: (context, index) {
                  final service = serviceTypes[index];
                  final data = serviceData[service]!;
                  final isSelected = selectedServiceType == service;

                  return Padding(
                    padding: const EdgeInsets.symmetric(vertical: 4),
                    child: Material(
                      color: isSelected
                          ? const Color(0xFF6366F1)
                          : Theme.of(context).cardColor,
                      borderRadius: BorderRadius.circular(12),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(12),
                        onTap: () {
                          onApply(service);
                          Navigator.pop(context);
                        },
                        child: Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            border: Border.all(
                              color: isSelected
                                  ? const Color(0xFF6366F1)
                                  : Theme.of(
                                      context,
                                    ).dividerColor.withOpacity(0.2),
                              width: 1,
                            ),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Row(
                            children: [
                              Text(
                                data.emoji,
                                style: const TextStyle(fontSize: 24),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      service,
                                      style: TextStyle(
                                        fontSize: 14,
                                        fontWeight: FontWeight.w500,
                                        color: isSelected
                                            ? Colors.white
                                            : Colors.grey[800],
                                      ),
                                    ),
                                    const SizedBox(height: 2),
                                    Text(
                                      data.description,
                                      style: TextStyle(
                                        fontSize: 12,
                                        color: isSelected
                                            ? Colors.white.withOpacity(0.8)
                                            : Colors.grey[600],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),

            const SizedBox(height: 8),
          ],
        ),
      ),
    );
  }
}
