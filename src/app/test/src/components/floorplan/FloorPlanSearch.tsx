'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, ArrowLeft, Home, X, Building2, Menu } from 'lucide-react';

interface FloorPlanSearchProps {
  onSelectFloorPlan: (floorPlan: any) => void;
  onBack: () => void;
}

// 확장된 더미 데이터
const sampleAddresses = [
  {
    id: 1,
    buildingName: '래미안 강남 파크타워',
    address: '서울특별시 강남구 테헤란로 427',
    detailAddress: '삼성동 159-1',
    lat: 37.504,
    lng: 127.048,
    floorPlanImage: 'https://images.unsplash.com/photo-1503174971373-b1f69850bded?w=800',
  },
  {
    id: 2,
    buildingName: '한양대역 롯데캐슬',
    address: '서울특별시 성동구 왕십리로 125',
    detailAddress: '행당동 293-1',
    lat: 37.563,
    lng: 127.037,
    floorPlanImage: 'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=800',
  },
  {
    id: 3,
    buildingName: '홍대 센트럴파크',
    address: '서울특별시 마포구 양화로 45',
    detailAddress: '서교동 395-69',
    lat: 37.556,
    lng: 126.921,
    floorPlanImage: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800',
  },
  {
    id: 4,
    buildingName: '잠실 엘스',
    address: '서울특별시 송파구 올림픽로 269',
    detailAddress: '신천동 7-20',
    lat: 37.512,
    lng: 127.086,
    floorPlanImage: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
  },
  {
    id: 5,
    buildingName: '여의도 파크원',
    address: '서울특별시 영등포구 국제금융로 10',
    detailAddress: '여의도동 23',
    lat: 37.527,
    lng: 126.924,
    floorPlanImage: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
  },
  {
    id: 6,
    buildingName: '판교 알파돔시티',
    address: '경기도 성남시 분당구 판교역로 146',
    detailAddress: '백현동 541',
    lat: 37.395,
    lng: 127.111,
    floorPlanImage: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
  },
  {
    id: 7,
    buildingName: '강남 르엘',
    address: '서울특별시 강남구 강남대로 310',
    detailAddress: '역삼동 825-21',
    lat: 37.498,
    lng: 127.030,
    floorPlanImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
  },
  {
    id: 8,
    buildingName: '압구정 현대아파트',
    address: '서울특별시 강남구 압구정로 30길 45',
    detailAddress: '압구정동 391',
    lat: 37.527,
    lng: 127.028,
    floorPlanImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
  },
  {
    id: 9,
    buildingName: '서초 아크로리버파크',
    address: '울특별시 서초구 반포대로 30길 81',
    detailAddress: '잠원동 40-11',
    lat: 37.511,
    lng: 127.011,
    floorPlanImage: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
  },
  {
    id: 10,
    buildingName: '용산 더 프라임',
    address: '서울특별시 용산구 한강대로 95',
    detailAddress: '한강로3가 40-999',
    lat: 37.532,
    lng: 126.968,
    floorPlanImage: 'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800',
  },
];

export default function FloorPlanSearch({ onSelectFloorPlan, onBack }: FloorPlanSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAddress, setSelectedAddress] = useState<any>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const filteredAddresses = searchQuery
    ? sampleAddresses.filter(addr =>
        addr.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        addr.buildingName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleAddressSelect = (address: any) => {
    setSelectedAddress(address);
  };

  const handleConfirm = () => {
    if (selectedAddress) {
      onSelectFloorPlan(selectedAddress);
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-[#F8FAFC] flex">
      {/* Desktop Left Sidebar */}
      <div className="hidden md:flex w-[400px] bg-white border-r border-[#E2E8F0] flex-col h-[calc(100vh-80px)] overflow-hidden">
        {/* Back Button & Title */}
        <div className="p-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3 mb-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onBack}
              className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#64748B]" />
            </motion.button>
            <h2 
              className="text-[#1E293B]"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              SSoK
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
            <input
              type="text"
              placeholder="아파트, 주소 또는 건물명을 입력하세요."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchQuery && setSearchQuery(searchQuery)}
              className="w-full pl-12 pr-24 py-3 border-2 border-[#E2E8F0] rounded-xl focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => searchQuery && setSearchQuery(searchQuery)}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-[#6366F1] text-white rounded-lg hover:bg-[#5558E3] transition-colors text-sm"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              검색
            </motion.button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          {selectedAddress ? (
            // Selected Building Details
            <div className="flex flex-col h-full">
              <div className="flex-1 p-6 overflow-y-auto">
                {/* Close Button */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-[#6366F1]/10 rounded-xl flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-[#6366F1]" />
                    </div>
                    <h3 
                      className="text-[#1E293B]"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      건물 정보
                    </h3>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedAddress(null)}
                    className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
                  >
                    <X className="w-5 h-5 text-[#64748B]" />
                  </motion.button>
                </div>

                {/* Building Name Card */}
                <div className="bg-gradient-to-br from-[#6366F1]/10 to-[#8B5CF6]/10 rounded-xl p-5 mb-5 border border-[#6366F1]/20">
                  <h4 
                    className="text-[#1E293B] text-xl mb-3"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {selectedAddress.buildingName}
                  </h4>
                  
                  {/* Address Information */}
                  <div className="space-y-3">
                    {/* Road Address */}
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-white/80 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Home className="w-3.5 h-3.5 text-[#6366F1]" />
                      </div>
                      <div className="flex-1">
                        <p 
                          className="text-[#64748B] text-xs mb-1"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          도로명
                        </p>
                        <p 
                          className="text-[#1E293B] text-sm"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {selectedAddress.address}
                        </p>
                      </div>
                    </div>

                    {/* Lot Address */}
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-white/80 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-[#6366F1]" />
                      </div>
                      <div className="flex-1">
                        <p 
                          className="text-[#64748B] text-xs mb-1"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          지번 주소
                        </p>
                        <p 
                          className="text-[#1E293B] text-sm"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {selectedAddress.detailAddress}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floor Plan Preview */}
                <div>
                  <h4 
                    className="text-[#1E293B] text-sm mb-3"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    도면 정보
                  </h4>
                  <div className="relative group">
                    <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#F8FAFC] border-2 border-[#E2E8F0] mb-3">
                      <img
                        src={selectedAddress.floorPlanImage}
                        alt="도면 미리보기"
                        className="w-full h-full object-cover"
                      />
                      {/* Overlay on hover */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all" />
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-2.5 bg-white border-2 border-[#E2E8F0] text-[#6366F1] rounded-xl hover:border-[#6366F1] hover:bg-[#6366F1]/5 transition-all"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      더보기
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Confirm Button - Fixed at bottom */}
              <div className="p-4 border-t border-[#E2E8F0] bg-white">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleConfirm}
                  className="w-full py-4 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all flex items-center justify-center gap-2"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <span>이삿짐 배치하기</span>
                </motion.button>
              </div>
            </div>
          ) : searchQuery && filteredAddresses.length > 0 ? (
            // Search Results List
            <div className="p-4">
              <p 
                className="text-[#64748B] mb-4 text-sm"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                검색 결과 {filteredAddresses.length}개
              </p>
              <div className="space-y-2">
                {filteredAddresses.map((addr) => (
                  <motion.div
                    key={addr.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleAddressSelect(addr)}
                    className="p-4 border border-[#E2E8F0] rounded-xl hover:border-[#6366F1] hover:bg-[#6366F1]/5 cursor-pointer transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-[#6366F1]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5 text-[#6366F1]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 
                          className="text-[#1E293B] mb-1 truncate"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {addr.buildingName}
                        </h4>
                        <p 
                          className="text-[#64748B] text-sm truncate"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {addr.address}
                        </p>
                        <p 
                          className="text-[#64748B] text-xs mt-1"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {addr.detailAddress}
                        </p>
                      </div>
                      <MapPin className="w-5 h-5 text-[#64748B] flex-shrink-0" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : searchQuery && filteredAddresses.length === 0 ? (
            // No Results
            <div className="flex items-center justify-center h-full p-8">
              <div className="text-center">
                <Search className="w-12 h-12 text-[#64748B] mx-auto mb-3 opacity-50" />
                <p 
                  className="text-[#64748B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  검색 결과가 없습니다
                </p>
                <p 
                  className="text-[#64748B] text-sm mt-2"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  다른 검색어를 입력해보세요
                </p>
              </div>
            </div>
          ) : (
            // Initial State
            <div className="flex items-center justify-center h-full p-8">
              <div className="text-center">
                <Building2 className="w-12 h-12 text-[#64748B] mx-auto mb-3 opacity-50" />
                <p 
                  className="text-[#64748B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  검색하거나 지도에서
                </p>
                <p 
                  className="text-[#64748B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  건물을 선택하세요
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Header - Only visible on mobile */}
      <div className="md:hidden fixed top-20 left-0 right-0 bg-white border-b border-[#E2E8F0] z-30">
        <div className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onBack}
              className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#64748B]" />
            </motion.button>
            <h2 
              className="text-[#1E293B]"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              SSoK
            </h2>
          </div>

          {/* Mobile Search Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
            <input
              type="text"
              placeholder="아파트, 주소 또는 건물명을 입력하세요."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border-2 border-[#E2E8F0] rounded-xl focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
          </div>
        </div>
      </div>

      {/* Right Map Area */}
      <div className="flex-1 relative h-[calc(100vh-80px)] md:h-[calc(100vh-80px)]">
        {/* Add top padding on mobile to account for fixed header */}
        <div className="md:hidden h-[140px]"></div>
        
        {/* Placeholder Map */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
          <div className="text-center">
            <Building2 className="w-16 h-16 text-[#64748B] mx-auto mb-4 opacity-50" />
            <p 
              className="text-[#64748B]"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              검색하거나 지도에서
            </p>
            <p 
              className="text-[#64748B]"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              건물을 선택하세요
            </p>
          </div>
          
          {/* Map API Notice - Bottom right */}
          <div className="absolute bottom-8 right-8">
            <p 
              className="text-[#64748B] text-sm text-right"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              지도 영역 (추후
            </p>
            <p 
              className="text-[#64748B] text-sm text-right"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              Kakao, Naver
            </p>
            <p 
              className="text-[#64748B] text-sm text-right"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              Map API)
            </p>
          </div>
        </div>

        {/* Map Pins - Hidden on mobile */}
        <div className="hidden md:block">
          {sampleAddresses.map((addr, index) => (
            <motion.div
              key={addr.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.05 }}
              style={{
                position: 'absolute',
                left: `${20 + (index % 5) * 15}%`,
                top: `${30 + Math.floor(index / 5) * 25}%`,
              }}
              className="cursor-pointer"
              onClick={() => handleAddressSelect(addr)}
            >
              <motion.div
                whileHover={{ scale: 1.2 }}
                className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all ${
                  selectedAddress?.id === addr.id
                    ? 'bg-[#6366F1]'
                    : 'bg-white border-2 border-[#6366F1]'
                }`}
              >
                <Home className={`w-5 h-5 ${
                  selectedAddress?.id === addr.id ? 'text-white' : 'text-[#6366F1]'
                }`} />
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}