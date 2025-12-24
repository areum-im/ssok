import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Image as ImageIcon,
  X,
  Calendar,
  MapPin,
  Package,
  Heart,
  MessageCircle,
  Trash2,
  Edit,
  Eye,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import PortfolioFormModal from './PortfolioFormModal';
import { getMyPortfolios, createPortfolio, updatePortfolio, deletePortfolio } from '@/app/api/vendorService';
import { PortfolioResponse, PortfolioSaveRequest } from '@/types';

// UI 전용 확장 Portfolio 타입 (API 데이터 + 추가 필드)
interface ExtendedPortfolio extends PortfolioResponse {
  location?: string;
  date?: string;
  moveType?: string;
  images?: string[]; // imageUrls의 별칭
  // views와 likes는 PortfolioResponse에서 이미 정의됨 (number)
  // rating은 제거 (포트폴리오에는 별점이 없음)
}

export default function PartnerPortfolio() {
  const [selectedImage, setSelectedImage] = useState<ExtendedPortfolio | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPortfolio, setEditingPortfolio] = useState<ExtendedPortfolio | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // 포트폴리오 데이터 (API에서 로드 + 더미 데이터)
  const [portfolios, setPortfolios] = useState<ExtendedPortfolio[]>([
    {
      id: '1',
      vendorId: 'temp',
      title: '강남 아파트 이사 프로젝트',
      description: '34평 아파트 이사. 대형 가구 및 피아노 운반 포함. 고객 만족도 높았던 프로젝트입니다.',
      location: '서울시 강남구 역삼동 → 송파구 잠실동',
      date: '2025.01.10',
      imageUrls: [
        'https://images.unsplash.com/photo-1560184897-ae75f418493e?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800&h=600&fit=crop',
      ],
      images: [
        'https://images.unsplash.com/photo-1560184897-ae75f418493e?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800&h=600&fit=crop',
      ],
      likes: 24,
      views: 156,
      moveType: '아파트 이사',
      createdAt: '2025-01-10T00:00:00'
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  // Base64 이미지 변환 함수
  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // API 데이터를 ExtendedPortfolio로 변환
  const convertToExtendedPortfolio = (portfolio: PortfolioResponse): ExtendedPortfolio => {
    return {
      ...portfolio,
      images: portfolio.imageUrls, // imageUrls를 images로도 사용
      location: '서울시', // 기본값 (실제로는 별도 필드 필요)
      date: new Date(portfolio.createdAt).toLocaleDateString('ko-KR').replace(/\. /g, '.').replace('.', ''),
      moveType: '일반 이사', // 기본값
    };
  };

  // 포트폴리오 목록 로드
  const loadPortfolios = async () => {
    try {
      setIsLoading(true);
      const data = await getMyPortfolios();

      // API 데이터를 ExtendedPortfolio로 변환
      const extendedData = data.map(convertToExtendedPortfolio);

      // 더미 데이터와 합치기 (또는 API 데이터만 사용)
      if (extendedData.length > 0) {
        setPortfolios(extendedData);
      }
      // API 데이터가 없으면 더미 데이터 유지
    } catch (error) {
      console.error('포트폴리오 로드 실패:', error);
      // 에러 시 더미 데이터 유지
    } finally {
      setIsLoading(false);
    }
  };

  // 컴포넌트 마운트 시 포트폴리오 로드
  useEffect(() => {
    loadPortfolios();
  }, []);

  // 포트폴리오 추가 핸들러
  const handleAddPortfolio = async (data: any) => {
    try {
      // File 객체들을 Base64로 변환
      const base64Images: string[] = [];
      for (const file of data.images) {
        const base64 = await convertToBase64(file);
        base64Images.push(base64);
      }

      const portfolioRequest: PortfolioSaveRequest = {
        title: data.title,
        description: data.description,
        imageUrls: base64Images
      };

      const newPortfolio = await createPortfolio(portfolioRequest);
      alert('포트폴리오가 추가되었습니다!');
      setIsAddModalOpen(false);

      // 목록 새로고침
      await loadPortfolios();
    } catch (error) {
      console.error('포트폴리오 추가 실패:', error);
      alert('포트폴리오 추가에 실패했습니다.');
    }
  };

  // 포트폴리오 수정 핸들러
  const handleEditPortfolio = async (data: any) => {
    if (!editingPortfolio) return;

    try {
      // File 객체들을 Base64로 변환
      const base64Images: string[] = [];
      for (const img of data.images) {
        if (typeof img === 'string') {
          // 기존 URL은 그대로 유지
          base64Images.push(img);
        } else {
          // 새 파일은 Base64로 변환
          const base64 = await convertToBase64(img);
          base64Images.push(base64);
        }
      }

      const portfolioRequest: PortfolioSaveRequest = {
        title: data.title,
        description: data.description,
        imageUrls: base64Images
      };

      await updatePortfolio(editingPortfolio.id, portfolioRequest);
      alert('포트폴리오가 수정되었습니다!');
      setIsEditModalOpen(false);
      setEditingPortfolio(null);

      // 목록 새로고침
      await loadPortfolios();
    } catch (error) {
      console.error('포트폴리오 수정 실패:', error);
      alert('포트폴리오 수정에 실패했습니다.');
    }
  };

  // 포트폴리오 삭제 핸들러
  const handleDeletePortfolio = async (id: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      await deletePortfolio(id);
      alert('포트폴리오가 삭제되었습니다.');

      // 목록 새로고침
      await loadPortfolios();
    } catch (error) {
      console.error('포트폴리오 삭제 실패:', error);
      alert('포트폴리오 삭제에 실패했습니다.');
    }
  };

  // 수정 모달 열기
  const handleOpenEditModal = (portfolio: ExtendedPortfolio) => {
    setEditingPortfolio(portfolio);
    setIsEditModalOpen(true);
  };

  // 최신순 정렬 (createdAt 기준 내림차순)
  const sortedPortfolios = [...portfolios].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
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
              {portfolios.reduce((sum, p) => sum + (p.views || 0), 0)}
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
              {portfolios.reduce((sum, p) => sum + (p.likes || 0), 0)}
            </p>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#6366F1] border-t-transparent"></div>
          </div>
        )}

        {/* Portfolio Grid */}
        {!isLoading && (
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
                    src={(portfolio.images && portfolio.images[0]) || (portfolio.imageUrls && portfolio.imageUrls[0]) || ''}
                    alt={portfolio.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                  {/* Image Count Badge */}
                  {((portfolio.images && portfolio.images.length > 1) || (portfolio.imageUrls && portfolio.imageUrls.length > 1)) && (
                    <div className="absolute top-3 right-3 px-2.5 py-1.5 bg-black/70 backdrop-blur-sm text-white rounded-lg text-xs flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {portfolio.images?.length || portfolio.imageUrls?.length || 0}
                      </span>
                    </div>
                  )}

                  {/* Move Type Badge */}
                  {portfolio.moveType && (
                    <div className="absolute top-3 left-3 px-2.5 py-1.5 bg-[#6366F1] text-white rounded-lg text-xs"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {portfolio.moveType}
                    </div>
                  )}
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
                  {portfolio.location && (
                    <div className="flex items-start gap-2 mb-3">
                      <MapPin className="w-4 h-4 text-[#6366F1] mt-0.5 flex-shrink-0" />
                      <p className="text-[#64748B] text-xs line-clamp-2">
                        {portfolio.location}
                      </p>
                    </div>
                  )}

                  {/* Stats */}
                  <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4 text-[#64748B]" />
                        <span className="text-[#64748B] text-xs">{portfolio.views || 0}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Heart className="w-4 h-4 text-[#EF4444]" />
                        <span className="text-[#64748B] text-xs">{portfolio.likes || 0}</span>
                      </div>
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
                        handleOpenEditModal(portfolio);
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
                        handleDeletePortfolio(portfolio.id);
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
        )}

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
        {portfolios.length === 0 && !isLoading && (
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
                  {(selectedImage.images || selectedImage.imageUrls || []).map((img: string, idx: number) => (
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

                  {selectedImage.location && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-5 h-5 text-[#6366F1] mt-0.5" />
                      <div>
                        <p className="text-[#64748B] text-sm mb-1">이동 경로</p>
                        <p className="text-[#1E293B]">{selectedImage.location}</p>
                      </div>
                    </div>
                  )}

                  {selectedImage.date && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#6366F1]" />
                      <div>
                        <p className="text-[#64748B] text-sm mb-1">완료 날짜</p>
                        <p className="text-[#1E293B]">{selectedImage.date}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-6 pt-4 border-t border-[#E2E8F0]">
                    <div className="flex items-center gap-2">
                      <Eye className="w-5 h-5 text-[#64748B]" />
                      <span className="text-[#1E293B]">{selectedImage.views || 0} 조회</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-[#EF4444]" />
                      <span className="text-[#1E293B]">{selectedImage.likes || 0} 좋아요</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Portfolio Modal */}
      <PortfolioFormModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddPortfolio}
        mode="create"
      />

      {/* Edit Portfolio Modal */}
      <PortfolioFormModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingPortfolio(null);
        }}
        onSubmit={handleEditPortfolio}
        initialData={editingPortfolio ? {
          title: editingPortfolio.title,
          description: editingPortfolio.description,
          location: editingPortfolio.location || '',
          date: editingPortfolio.date || new Date().toISOString().split('T')[0],
          moveType: editingPortfolio.moveType || '일반 이사',
          images: [] // 수정 시 기존 이미지 URL을 File로 변환하는 로직 필요
        } : undefined}
        mode="edit"
      />
    </div>
  );
}