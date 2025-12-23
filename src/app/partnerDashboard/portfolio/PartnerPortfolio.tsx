import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Image as ImageIcon,
  X,
  Calendar,
  MapPin,
  Package,
  Star,
  Heart,
  MessageCircle,
  Trash2,
  Edit,
  Eye,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function PartnerPortfolio() {
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // 포트폴리오 샘플 데이터
  const portfolios = [
    {
      id: 1,
      title: '강남 아파트 이사 프로젝트',
      description: '34평 아파트 이사. 대형 가구 및 피아노 운반 포함. 고객 만족도 높았던 프로젝트입니다.',
      location: '서울시 강남구 역삼동 → 송파구 잠실동',
      date: '2025.01.10',
      images: [
        'https://images.unsplash.com/photo-1560184897-ae75f418493e?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800&h=600&fit=crop',
      ],
      likes: 24,
      views: 156,
      moveType: '아파트 이사',
      rating: 5
    },
    {
      id: 2,
      title: '원룸 이사 완벽 포장 서비스',
      description: '학생 원룸 이사로 짐이 많지 않았지만 깔끔하게 포장하여 안전하게 운반했습니다.',
      location: '서울시 관악구 신림동 → 마포구 상암동',
      date: '2025.01.08',
      images: [
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1600585152220-90363fe7e115?w=800&h=600&fit=crop',
      ],
      likes: 18,
      views: 89,
      moveType: '원룸 이사',
      rating: 5
    },
    {
      id: 3,
      title: '오피스텔 가구 분해 조립 서비스',
      description: '침대, 책상 등 대형 가구 분해 및 재조립까지 완벽하게 마무리했습니다.',
      location: '서울시 영등포구 여의도동 → 강서구 화곡동',
      date: '2025.01.05',
      images: [
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&h=600&fit=crop',
      ],
      likes: 31,
      views: 203,
      moveType: '오피스텔 이사',
      rating: 5
    },
    {
      id: 4,
      title: '��라 이사 전문 서비스',
      description: '3층 빌라에서 2층 빌라로의 이사. 계단 작업이 많았지만 안전하게 완료했습니다.',
      location: '서울시 성북구 정릉동 → 노원구 상계동',
      date: '2025.01.03',
      images: [
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&h=600&fit=crop',
      ],
      likes: 15,
      views: 120,
      moveType: '빌라 이사',
      rating: 4
    },
    {
      id: 5,
      title: '주택 이사 장거리 운반',
      description: '서울에서 수원까지 장거리 이사. 모든 짐을 안전하게 운반했습니다.',
      location: '서울시 서초구 반포동 → 경기도 수원시 영통구',
      date: '2024.12.28',
      images: [
        'https://images.unsplash.com/photo-1560448205-4d9b3e6bb6db?w=800&h=600&fit=crop',
      ],
      likes: 22,
      views: 178,
      moveType: '주택 이사',
      rating: 5
    },
    {
      id: 6,
      title: '가족 이사 종합 서비스',
      description: '침대, 소파, 냉장고 등 대형 가구와 가전 포함한 가족 이사 서비스입니다.',
      location: '경기도 성남시 분당구 → 서울시 강남구 대치동',
      date: '2024.12.20',
      images: [
        'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&h=600&fit=crop',
      ],
      likes: 28,
      views: 192,
      moveType: '주택 이사',
      rating: 5
    },
  ];

  // 최신순 정렬 (date 기준 내림차순)
  const sortedPortfolios = portfolios.sort((a, b) => {
    const dateA = new Date(a.date.replace(/\./g, '-')).getTime();
    const dateB = new Date(b.date.replace(/\./g, '-')).getTime();
    return dateB - dateA; // 최신이 먼저
  });

  const currentPortfolios = sortedPortfolios.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1
              className="text-[#1E293B] text-2xl md:text-3xl mb-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              포트폴리오
            </h1>
            <p className="text-[#64748B] text-sm md:text-base">
              완료한 이사 프로젝트를 사진과 함께 공유하고 고객에게 신뢰를 주세요.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all shadow-lg"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">추가하기</span>
          </motion.button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-5 shadow-lg border border-[#E2E8F0]">
            <div className="flex items-center gap-2 mb-1">
              <ImageIcon className="w-5 h-5 text-[#6366F1]" />
              <p className="text-[#64748B] text-xs">전체 프로젝트</p>
            </div>
            <p
              className="text-[#6366F1] text-2xl"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              {portfolios.length}
            </p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-lg border border-[#E2E8F0]">
            <div className="flex items-center gap-2 mb-1">
              <Eye className="w-5 h-5 text-[#10B981]" />
              <p className="text-[#64748B] text-xs">총 조회수</p>
            </div>
            <p
              className="text-[#10B981] text-2xl"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              {portfolios.reduce((sum, p) => sum + p.views, 0)}
            </p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-lg border border-[#E2E8F0]">
            <div className="flex items-center gap-2 mb-1">
              <Heart className="w-5 h-5 text-[#EF4444]" />
              <p className="text-[#64748B] text-xs">총 좋아요</p>
            </div>
            <p
              className="text-[#EF4444] text-2xl"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              {portfolios.reduce((sum, p) => sum + p.likes, 0)}
            </p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-lg border border-[#E2E8F0]">
            <div className="flex items-center gap-2 mb-1">
              <Star className="w-5 h-5 text-[#F59E0B]" />
              <p className="text-[#64748B] text-xs">평균 평점</p>
            </div>
            <p
              className="text-[#F59E0B] text-2xl"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              {(portfolios.reduce((sum, p) => sum + p.rating, 0) / portfolios.length).toFixed(1)}
            </p>
          </div>
        </div>

        {/* Portfolio Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentPortfolios.map((portfolio, index) => (
            <motion.div
              key={portfolio.id}
              whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
              className="bg-white rounded-xl overflow-hidden shadow-lg border border-[#E2E8F0] cursor-pointer group"
              onClick={() => setSelectedImage(portfolio)}
            >
              {/* Image Thumbnail */}
              <div className="relative h-56 overflow-hidden">
                <img
                  src={portfolio.images[0]}
                  alt={portfolio.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                {/* Image Count Badge */}
                {portfolio.images.length > 1 && (
                  <div className="absolute top-3 right-3 px-2.5 py-1.5 bg-black/70 backdrop-blur-sm text-white rounded-lg text-xs flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      {portfolio.images.length}
                    </span>
                  </div>
                )}

                {/* Move Type Badge */}
                <div className="absolute top-3 left-3 px-2.5 py-1.5 bg-[#6366F1] text-white rounded-lg text-xs"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {portfolio.moveType}
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <h3
                  className="text-[#1E293B] text-lg mb-2 line-clamp-1"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {portfolio.title}
                </h3>
                <p className="text-[#64748B] text-sm mb-3 line-clamp-2">
                  {portfolio.description}
                </p>

                {/* Location */}
                <div className="flex items-start gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-[#6366F1] mt-0.5 flex-shrink-0" />
                  <p className="text-[#64748B] text-xs line-clamp-2">
                    {portfolio.location}
                  </p>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4 text-[#64748B]" />
                      <span className="text-[#64748B] text-xs">{portfolio.views}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="w-4 h-4 text-[#EF4444]" />
                      <span className="text-[#64748B] text-xs">{portfolio.likes}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < portfolio.rating ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#E2E8F0]'
                          }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons (Hover) */}
              <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      // Edit logic
                    }}
                    className="p-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-white transition-all shadow-lg"
                  >
                    <Edit className="w-4 h-4 text-[#6366F1]" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      // Delete logic
                    }}
                    className="p-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-white transition-all shadow-lg"
                  >
                    <Trash2 className="w-4 h-4 text-[#EF4444]" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pagination */}
        {portfolios.length > itemsPerPage && (
          <div className="flex justify-center items-center mt-8">
            <div className="flex items-center gap-2">
              {/* 이전 버튼 */}
              <motion.button
                whileHover={{ scale: currentPage === 1 ? 1 : 1.05 }}
                whileTap={{ scale: currentPage === 1 ? 1 : 0.95 }}
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-2 rounded-xl transition-all flex items-center justify-center ${currentPage === 1
                  ? 'bg-[#F8FAFC] text-[#64748B] cursor-not-allowed'
                  : 'bg-[#6366F1] text-white shadow-md hover:bg-[#5558E3]'
                  }`}
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <ChevronLeft className="w-5 h-5" />
              </motion.button>

              {/* 페이지 번호들 */}
              <div className="flex items-center gap-2 px-2">
                {Array.from({ length: Math.ceil(portfolios.length / itemsPerPage) }, (_, i) => i + 1).map((page) => (
                  <motion.button
                    key={page}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center ${page === currentPage
                      ? 'bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30'
                      : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]'
                      }`}
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {page}
                  </motion.button>
                ))}
              </div>

              {/* 다음 버튼 */}
              <motion.button
                whileHover={{ scale: currentPage === Math.ceil(portfolios.length / itemsPerPage) ? 1 : 1.05 }}
                whileTap={{ scale: currentPage === Math.ceil(portfolios.length / itemsPerPage) ? 1 : 0.95 }}
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === Math.ceil(portfolios.length / itemsPerPage)}
                className={`p-2 rounded-xl transition-all flex items-center justify-center ${currentPage === Math.ceil(portfolios.length / itemsPerPage)
                  ? 'bg-[#F8FAFC] text-[#64748B] cursor-not-allowed'
                  : 'bg-[#6366F1] text-white shadow-md hover:bg-[#5558E3]'
                  }`}
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {portfolios.length === 0 && (
          <div className="bg-white rounded-xl p-16 shadow-lg border border-[#E2E8F0] text-center">
            <ImageIcon className="w-16 h-16 text-[#64748B] mx-auto mb-4" />
            <h3
              className="text-[#1E293B] text-xl mb-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              포트폴리오가 없습니다
            </h3>
            <p className="text-[#64748B] mb-6">
              완료한 이사 프로젝트를 추가하여 고객에게 신뢰를 주세요.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsAddModalOpen(true)}
              className="px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all flex items-center gap-2 mx-auto"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Plus className="w-5 h-5" />
              첫 포트폴리오 추가하기
            </motion.button>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedImage && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}>
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-[#E2E8F0] p-6 flex items-center justify-between z-10">
                <h2
                  className="text-[#1E293B] text-2xl"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {selectedImage.title}
                </h2>
                <button
                  onClick={() => setSelectedImage(null)}
                  className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-all"
                >
                  <X className="w-6 h-6 text-[#64748B]" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Image Gallery */}
                <div className="grid grid-cols-2 gap-4">
                  {selectedImage.images.map((img: string, idx: number) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`${selectedImage.title} ${idx + 1}`}
                      className="w-full aspect-video object-cover rounded-xl"
                    />
                  ))}
                </div>

                {/* Details */}
                <div className="space-y-4">
                  <div>
                    <p className="text-[#64748B] text-sm mb-1">설명</p>
                    <p className="text-[#1E293B]">{selectedImage.description}</p>
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin className="w-5 h-5 text-[#6366F1] mt-0.5" />
                    <div>
                      <p className="text-[#64748B] text-sm mb-1">이동 경로</p>
                      <p className="text-[#1E293B]">{selectedImage.location}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#6366F1]" />
                    <div>
                      <p className="text-[#64748B] text-sm mb-1">완료 날짜</p>
                      <p className="text-[#1E293B]">{selectedImage.date}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 pt-4 border-t border-[#E2E8F0]">
                    <div className="flex items-center gap-2">
                      <Eye className="w-5 h-5 text-[#64748B]" />
                      <span className="text-[#1E293B]">{selectedImage.views} 조회</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-[#EF4444]" />
                      <span className="text-[#1E293B]">{selectedImage.likes} 좋아요</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < selectedImage.rating ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#E2E8F0]'
                            }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}