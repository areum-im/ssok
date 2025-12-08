'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Truck,
  Package,
  FileText,
  Info,
  MapPin,
  ChevronDown,
  ChevronUp,
  Building2
} from 'lucide-react';
import { useRequestForm } from '../../context/RequestFormContext';
import { useAuth } from '@/context/AuthContext';

// Item 타입 정의
interface LayoutItem {
  id: string;
  name: string;
  category: string;
  size: string;
  status: string;
}

// Mock data for items (will be replaced with actual data from 3D layout)
const MOCK_ITEMS: LayoutItem[] = [
  { id: '1', name: '퀸 침대', category: '침실', size: '1.2', status: 'take' },
  { id: '2', name: '3인 소파', category: '거실', size: '0.8', status: 'take' },
  { id: '3', name: 'TV 55인치', category: '거실', size: '0.3', status: 'take' },
  { id: '4', name: '식탁 (4인용)', category: '주방', size: '0.6', status: 'take' },
  { id: '5', name: '낡은 장롱', category: '침실', size: '1.5', status: 'disposed' },
];

// Model dimensions in mm (width, height, depth)
const MODEL_DIMENSIONS: { [key: string]: { width: number; height: number; depth: number; name: string; category: string } } = {
  'bed': { width: 2000, height: 500, depth: 1500, name: '침대', category: '침실' },
  'chair': { width: 500, height: 900, depth: 500, name: '의자', category: '거실' },
  'sofa': { width: 2000, height: 850, depth: 900, name: '소파', category: '거실' },
  'table': { width: 1500, height: 750, depth: 900, name: '테이블', category: '거실' },
  'desk': { width: 1200, height: 750, depth: 600, name: '책상', category: '서재' },
  'wardrobe': { width: 1200, height: 2000, depth: 600, name: '옷장', category: '침실' },
  'tv': { width: 1200, height: 700, depth: 100, name: 'TV', category: '거실' },
  'refrigerator': { width: 700, height: 1800, depth: 700, name: '냉장고', category: '주방' },
  'washing_machine': { width: 600, height: 850, depth: 650, name: '세탁기', category: '주방' },
  'bookshelf': { width: 900, height: 1800, depth: 300, name: '책장', category: '서재' },
};

// Calculate weight and items from layoutData
const parseLayoutItems = (layoutData: string): LayoutItem[] => {
  try {
    const data = JSON.parse(layoutData);
    // layoutData can be: array, object with items/objects, or object with furniture
    const items = Array.isArray(data)
      ? data
      : (data.furniture || data.items || data.objects || []);

    return items.map((item: any, index: number) => {
      let volume = 0;
      let name = '가구';
      let category = '기타';

      // New format: direct width, depth, height (cm units)
      if (item.width && item.depth && item.height) {
        const width = item.width * 10; // cm to mm
        const height = item.height * 10;
        const depth = item.depth * 10;
        volume = (width * height * depth) / 1000000000; // mm³ to m³
        name = item.name || item.type || '가구';

        // Get category from type if available
        if (item.type && MODEL_DIMENSIONS[item.type]) {
          category = MODEL_DIMENSIONS[item.type].category;
        } else {
          category = item.category || '기타';
        }
      }
      // Old format with dimensions object
      else if (item.dimensions) {
        volume = (item.dimensions.width * item.dimensions.height * item.dimensions.depth) / 1000000;
        name = item.name || item.type || '가구';
        category = item.category || item.room || '기타';
      }
      // Fallback to MODEL_DIMENSIONS with scale
      else if ((item.modelId || item.type) && MODEL_DIMENSIONS[item.modelId || item.type]) {
        const baseDimensions = MODEL_DIMENSIONS[item.modelId || item.type];
        const scale = item.scale?.x || 1;
        const width = baseDimensions.width * scale;
        const height = baseDimensions.height * scale;
        const depth = baseDimensions.depth * scale;
        volume = (width * height * depth) / 1000000;
        name = baseDimensions.name;
        category = baseDimensions.category;
      }

      return {
        id: item.id || `item-${index}`,
        name,
        category,
        size: volume.toFixed(2),
        status: item.status || 'take'
      };
    });
  } catch (error) {
    console.error('Failed to parse layoutData:', error);
    return [];
  }
};

export default function Step5Contact() {
  const {
    formData,
    partners,
    userLayouts,
    // AI 관련 데이터 및 로딩 상태
    isLoadingTrucks,
    isLoadingComplexity,
    isLoadingDistance,
  } = useRequestForm();
  const { isAuthenticated } = useAuth();
  const [showTakingItems, setShowTakingItems] = useState(false);
  const [showDisposedItems, setShowDisposedItems] = useState(false);

  // Get items from selected layout
  const items = useMemo(() => {
    if (!formData.layoutId || !isAuthenticated) {
      return MOCK_ITEMS;
    }

    const selectedLayout = userLayouts.find(l => l.id === formData.layoutId);
    if (selectedLayout && selectedLayout.layoutData) {
      return parseLayoutItems(selectedLayout.layoutData);
    }

    return MOCK_ITEMS;
  }, [formData.layoutId, userLayouts, isAuthenticated]);

  const takingItems = items.filter(item => item.status === 'take');
  const disposedItems = items.filter(item => item.status === 'disposed');

  // Calculate total volume (Items + Boxes)
  const itemVolume = takingItems.reduce((sum, item) => sum + parseFloat(item.size), 0);
  const boxVolume = formData.boxCount ? (parseInt(formData.boxCount) * 0.1) : 0; // Assume 0.1 CBM/box
  const totalWeight = itemVolume + boxVolume;

  // 층수 포맷 함수
  const formatFloor = (floor: number) => {
    if (!floor || floor === 0) return '';
    return `${floor}층`;
  };

  // Get selected layout name
  const selectedLayout = userLayouts.find(l => l.id === formData.layoutId);
  const layoutName = selectedLayout?.name || '선택된 배치 없음';

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 rounded-xl bg-[#6366F1]/10 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10 text-[#6366F1]" />
        </div>
        <h1 className="text-[#1E293B] mb-3" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          견적 요청 내용을 확인해주세요
        </h1>
        <p className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          모든 정보가 정확한지 최종 확인 후 요청을 전송하세요
        </p>
      </div>

      {/* 이사 정보 & 짐 정보 (상단) */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 이사 정보 */}
        <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
          <h2 className="text-[#1E293B] mb-4 flex items-center gap-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            <Truck className="w-6 h-6 text-[#6366F1]" />
            이사 정보
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>이름</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>연락처</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.phone}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>이사 유형</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.moveType}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>이사 날짜</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.moveDate}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>희망 시간</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.preferredTime || '협의'}</span>
            </div>

            {/* 출발지/도착지 */}
            <div className="pt-3 space-y-4">
              {/* 출발지 */}
              <div className="bg-[#F8FAFC] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-[#6366F1]" />
                  <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>출발지</span>
                </div>
                <p className="text-[#1E293B] ml-7" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {formData.fromAddress}
                </p>
                {formData.fromAddressDetail && (
                  <p className="text-[#64748B] text-sm ml-7 mt-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {formData.fromAddressDetail}
                  </p>
                )}
                {formData.fromBuildingInfo.floor > 0 && (
                  <p className="text-[#64748B] text-sm ml-7 mt-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {formatFloor(formData.fromBuildingInfo.floor)}
                  </p>
                )}
              </div>

              {/* 도착지 */}
              <div className="bg-[#F8FAFC] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-[#6366F1]" />
                  <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>도착지</span>
                </div>
                <p className="text-[#1E293B] ml-7" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {formData.toAddress}
                </p>
                {formData.toAddressDetail && (
                  <p className="text-[#64748B] text-sm ml-7 mt-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {formData.toAddressDetail}
                  </p>
                )}
                {formData.toBuildingInfo.floor > 0 && (
                  <p className="text-[#64748B] text-sm ml-7 mt-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {formatFloor(formData.toBuildingInfo.floor)}
                  </p>
                )}
              </div>

              {/* 이동 거리 (AI 분석 정보) */}
              <div className="bg-[#F8FAFC] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-[#6366F1]" />
                  <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>총 이동 거리</span>
                </div>
                {isLoadingDistance ? (
                  <p className="text-[#64748B] ml-7 animate-pulse" style={{ fontFamily: 'GmarketSans, sans-serif' }}>계산 중...</p>
                ) : formData.distanceKm ? (
                  <p className="text-[#1E293B] ml-7" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    약 {formData.distanceKm.toFixed(1)} km
                  </p>
                ) : (
                  <p className="text-[#64748B] ml-7" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    정보 없음
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 짐 정보 */}
        <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
          <h2 className="text-[#1E293B] mb-4 flex items-center gap-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            <Package className="w-6 h-6 text-[#6366F1]" />
            짐 정보
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>총 무게</span>
              <span className="text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {totalWeight.toFixed(1)} CBM
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>예상 트럭</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {(() => {
                  // 1. 계산된 총 부피 (가구 + 박스)
                  // totalWeight는 이미 위에서 계산됨 (itemVolume + boxVolume)

                  // 2. 표시할 트럭 정보 결정
                  // 백엔드 데이터가 있고 유효하면("짐 없음"이 아니거나, 실제 짐이 없을 때) 우선 사용
                  // 단, "짐 없음"인데 실제 부피(totalWeight)가 있으면 프론트 계산 사용
                  const backendValue = formData.estimatedTrucks;
                  const hasBackendValue = backendValue && backendValue.trim() !== "";
                  const isBackendNone = backendValue === "짐 없음";

                  if (hasBackendValue && (!isBackendNone || totalWeight <= 0)) {
                    return backendValue;
                  }

                  // 3. 프론트엔드 추정 (백엔드 값이 없거나 "짐 없음"인데 짐이 있는 경우)
                  if (totalWeight <= 0) return "짐 없음";
                  if (totalWeight <= 1.0) return "소형 용달 1대";
                  if (totalWeight <= 6.0) return "1톤 트럭 1대";
                  if (totalWeight <= 10.0) return "1톤 트럭 2대";
                  if (totalWeight <= 15.0) return "2.5톤 트럭 1대";
                  if (totalWeight <= 20.0) return "2.5톤 1대 + 1톤 1대";
                  if (totalWeight <= 30.0) return "5톤 트럭 1대";
                  return "5톤 트럭 1대 + @";
                })()}
              </span>
            </div>

            {/* 예상 트럭 (AI 분석 정보) */}
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>예상 트럭</span>
              {isLoadingTrucks ? (
                <span className="text-[#64748B] animate-pulse" style={{ fontFamily: 'GmarketSans, sans-serif' }}>분석 중...</span>
              ) : formData.estimatedTrucks ? (
                <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.estimatedTrucks}</span>
              ) : (
                <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>정보 없음</span>
              )}
            </div>

            {/* 가져갈 짐 드롭다운 */}
            <div className="border-b border-[#E2E8F0]">
              <button
                onClick={() => setShowTakingItems(!showTakingItems)}
                className="w-full flex justify-between items-center py-2 hover:bg-[#F8FAFC] transition-colors rounded-lg px-2"
              >
                <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>가져갈 짐</span>
                <div className="flex items-center gap-2">
                  <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {takingItems.length}개
                  </span>
                  {showTakingItems ? (
                    <ChevronUp className="w-4 h-4 text-[#64748B]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#64748B]" />
                  )}
                </div>
              </button>

              {showTakingItems && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="pl-4 pr-2 pb-3"
                >
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {takingItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-[#6366F1]/10 border-2 border-[#6366F1]">
                            <Package className="w-4 h-4 text-[#6366F1]" />
                          </div>
                          <div>
                            <p className="text-sm text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                              {item.name}
                            </p>
                            <p className="text-xs text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                              {item.category}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                          {item.size} CBM
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {/* 폐기할 짐 드롭다운 */}
            {disposedItems.length > 0 && (
              <div className="border-b border-[#E2E8F0]">
                <button
                  onClick={() => setShowDisposedItems(!showDisposedItems)}
                  className="w-full flex justify-between items-center py-2 hover:bg-[#F8FAFC] transition-colors rounded-lg px-2"
                >
                  <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>폐기할 짐</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      {disposedItems.length}개
                    </span>
                    {showDisposedItems ? (
                      <ChevronUp className="w-4 h-4 text-[#64748B]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#64748B]" />
                    )}
                  </div>
                </button>

                {showDisposedItems && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="pl-4 pr-2 pb-3"
                  >
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {disposedItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] opacity-60"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#64748B]/20 border-2 border-[#64748B] flex items-center justify-center flex-shrink-0">
                              <Package className="w-4 h-4 text-[#64748B]" />
                            </div>
                            <div>
                              <p className="text-sm text-[#64748B] line-through" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {item.name}
                              </p>
                              <p className="text-xs text-[#94A3B8]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {item.category}
                              </p>
                            </div>
                          </div>
                          <span className="px-2 py-1 bg-[#64748B]/10 rounded text-xs text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            폐기
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {formData.layoutId && (
              <div className="flex justify-between py-2">
                <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>도면 이름</span>
                <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{layoutName}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 견적 방식 & AI 분석 정보 & 추가 요청사항 (하단) */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* AI 분석 정보 */}
        <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
          <h2 className="text-[#1E293B] mb-4 flex items-center gap-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            <FileText className="w-6 h-6 text-[#6366F1]" />
            AI 분석 정보
          </h2>
          <div className="space-y-3">
            {/* 난이도 태그 */}
            <div className="py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>난이도 태그</span>
              {isLoadingComplexity ? (
                <span className="text-[#64748B] ml-2 animate-pulse" style={{ fontFamily: 'GmarketSans, sans-serif' }}>분석 중...</span>
              ) : formData.classifiedTags && formData.classifiedTags.length > 0 ? (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.classifiedTags.map((tag, index) => (
                    <span key={index} className="px-2 py-1 bg-[#6366F1]/10 text-[#6366F1] rounded-lg text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-[#64748B] ml-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>정보 없음</span>
              )}
            </div>

            {/* 요청 요약 */}
            <div className="py-2">
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>요청 요약</span>
              {isLoadingComplexity ? (
                <span className="text-[#64748B] ml-2 animate-pulse" style={{ fontFamily: 'GmarketSans, sans-serif' }}>분석 중...</span>
              ) : formData.summarizedRequests ? (
                <p className="text-[#1E293B] mt-2 whitespace-pre-wrap" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {formData.summarizedRequests}
                </p>
              ) : (
                <span className="text-[#64748B] ml-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>정보 없음</span>
              )}
            </div>
          </div>
        </div>

        {/* 견적 방식 */}
        <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
          <h2 className="text-[#1E293B] mb-4 flex items-center gap-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            <FileText className="w-6 h-6 text-[#6366F1]" />
            견적 방식
          </h2>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-[#6366F1]/10 rounded-lg border border-[#6366F1]/20">
              <span className="text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {formData.requestMethod === 'AUCTION' ? '🎯 역경매 방식' : '👥 직접 선택 방식'}
              </span>
            </div>
            {formData.requestMethod === 'DIRECT' && formData.designatedVendorIds && formData.designatedVendorIds.length > 0 && (
              <span className="text-[#64748B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {formData.designatedVendorIds.length}개 업체 선택됨
              </span>
            )}
          </div>

          {/* 직접 선택 시 선택한 업체 목록 */}
          {formData.requestMethod === 'DIRECT' && formData.designatedVendorIds && formData.designatedVendorIds.length > 0 && (
            <div className="mt-4 grid grid-cols-1 gap-3">
              {partners.filter(p => formData.designatedVendorIds?.includes(p.id)).map((company) => (
                <div
                  key={company.id}
                  className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] flex items-center gap-2"
                >
                  <Building2 className="w-4 h-4 text-[#6366F1] flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-[#1E293B] truncate" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      {company.name}
                    </p>
                    <p className="text-xs text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      ⭐ {company.rating?.toFixed(1) || 'N/A'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 추가 요청사항 (원래 있던 곳) */}
        <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
          <h2 className="text-[#1E293B] mb-4 flex items-center gap-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            <FileText className="w-5 h-5 text-[#6366F1]" />
            추가 요청사항
          </h2>
          {formData.additionalRequests ? (
            <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-[#1E293B] whitespace-pre-wrap" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {formData.additionalRequests}
              </p>
            </div>
          ) : (
            <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-[#94A3B8]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                추가 요청사항이 없습니다
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 안내 */}
      <div className="bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[#6366F1] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              💡 견적 요청 후 안내
            </p>
            <ul className="text-[#64748B] text-sm space-y-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              <li>• 여러 업체에서 24시간 내에 견적을 보내드립니다</li>
              <li>• 견적이 도착하면 알림을 받으실 수 있습니다</li>
              <li>• 마이페이지에서 진행 상황을 확인하세요</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
