"use client";

import React, { useState, useMemo } from "react";
import { Item, ITEM_CATEGORIES, TRUCK_SIZES } from "@/types/partner.types";
// ⭐ SSoK 컴포넌트 import
import { SSoKCard } from "@/components/design-system/SSoKCard";
import { SSoKBadge } from "@/components/design-system/SSoKBadge";
import { SSoKAlert } from "@/components/design-system/SSoKAlert";

interface ItemsListProps {
  items: Item[];
  totalVolume: number;
  recommendedTruckSize: string;
}

export default function ItemsList({
  items,
  totalVolume,
  recommendedTruckSize,
}: ItemsListProps) {
  const [groupByCategory, setGroupByCategory] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );

  // 카테고리별로 물품 그룹화
  const groupedItems = useMemo(() => {
    if (!groupByCategory) return { 전체: items };

    const grouped: Record<string, Item[]> = {};
    items.forEach((item) => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item);
    });
    return grouped;
  }, [items, groupByCategory]);

  // 카테고리 토글
  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  // 전체 토글
  const toggleAllCategories = () => {
    if (expandedCategories.size === Object.keys(groupedItems).length) {
      setExpandedCategories(new Set());
    } else {
      setExpandedCategories(new Set(Object.keys(groupedItems)));
    }
  };

  // 금액 포맷팅
  const formatWeight = (weight: number) => {
    return `${weight.toFixed(1)}kg`;
  };

  const formatVolume = (volume: number) => {
    return `${volume.toFixed(2)}m³`;
  };

  return (
    <div className="space-y-4">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xl font-bold text-[#1E293B] mb-1">
            이사 물품 리스트
          </h4>
          <p className="text-sm text-[#64748B]">총 {items.length}개 항목</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={toggleAllCategories}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#F8FAFC] text-[#64748B] hover:bg-[#6366F1]/10 border border-[#A3B3C1]/30 transition-colors"
          >
            {expandedCategories.size === Object.keys(groupedItems).length
              ? "전체 접기"
              : "전체 펼치기"}
          </button>
          <button
            onClick={() => setGroupByCategory(!groupByCategory)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              groupByCategory
                ? "bg-[#6366F1] text-white shadow-md"
                : "bg-[#F8FAFC] text-[#64748B] hover:bg-[#6366F1]/10 border border-[#A3B3C1]/30"
            }`}
          >
            {groupByCategory ? "카테고리별 보기" : "전체 보기"}
          </button>
        </div>
      </div>

      {/* 요약 통계 - SSoKCard 사용 ⭐ */}
      <SSoKCard className="bg-gradient-to-r from-[#6366F1]/10 to-[#F8FAFC] border-[#6366F1]/20">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-[#64748B] mb-1">총 부피</p>
            <p className="text-2xl font-bold text-[#1E293B]">
              {formatVolume(totalVolume)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B] mb-1">추천 트럭</p>
            <p className="text-lg font-bold text-[#6366F1]">
              {recommendedTruckSize}
            </p>
          </div>
        </div>
      </SSoKCard>

      {/* 물품 목록 */}
      <div className="space-y-2">
        {Object.entries(groupedItems).map(([category, categoryItems]) => {
          const isExpanded =
            expandedCategories.has(category) || !groupByCategory;
          const categoryWeight = categoryItems.reduce(
            (sum, item) => sum + item.weight * item.quantity,
            0
          );
          const categoryVolume = categoryItems.reduce(
            (sum, item) => sum + item.volume * item.quantity,
            0
          );

          return (
            <SSoKCard key={category} className="overflow-hidden p-0">
              {/* 카테고리 헤더 */}
              {groupByCategory && (
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg
                      className={`w-5 h-5 text-[#64748B] transition-transform ${
                        isExpanded ? "rotate-90" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                    <div className="text-left">
                      <h5 className="text-[#1E293B] font-bold">{category}</h5>
                      <p className="text-xs text-[#64748B]">
                        {categoryItems.length}개 항목 ·{" "}
                        {formatWeight(categoryWeight)} ·{" "}
                        {formatVolume(categoryVolume)}
                      </p>
                    </div>
                  </div>
                  <SSoKBadge variant="primary">
                    {categoryItems.length}
                  </SSoKBadge>
                </button>
              )}

              {/* 물품 테이블 */}
              {isExpanded && (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-[#F8FAFC] border-t border-b border-[#A3B3C1]/30">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-[#64748B]">
                          물품명
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-[#64748B]">
                          수량
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-[#64748B]">
                          크기 (W×H×D)
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-[#64748B]">
                          무게
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-[#64748B]">
                          부피
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-[#64748B]">
                          합계
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#A3B3C1]/30">
                      {categoryItems.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-[#F8FAFC] transition-colors"
                        >
                          {/* 물품명 + 이미지 */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {item.imageUrl ? (
                                <div className="w-10 h-10 rounded-lg bg-[#F8FAFC] overflow-hidden flex-shrink-0 border border-[#A3B3C1]/30">
                                  <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="w-10 h-10 rounded-lg bg-[#F8FAFC] flex items-center justify-center flex-shrink-0 border border-[#A3B3C1]/30">
                                  <svg
                                    className="w-5 h-5 text-[#A3B3C1]"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                                    />
                                  </svg>
                                </div>
                              )}
                              <span className="text-sm text-[#1E293B] font-medium">
                                {item.name}
                              </span>
                            </div>
                          </td>

                          {/* 수량 - SSoKBadge 사용 ⭐ */}
                          <td className="px-4 py-3 text-center">
                            <SSoKBadge variant="primary">
                              {item.quantity}
                            </SSoKBadge>
                          </td>

                          {/* 크기 */}
                          <td className="px-4 py-3 text-center text-xs text-[#64748B]">
                            {item.dimensions ? (
                              <span className="font-mono">
                                {item.dimensions.width}×{item.dimensions.height}
                                ×{item.dimensions.depth}cm
                              </span>
                            ) : (
                              <span className="text-[#A3B3C1]">-</span>
                            )}
                          </td>

                          {/* 단위 무게 */}
                          <td className="px-4 py-3 text-right text-sm text-[#1E293B]">
                            {formatWeight(item.weight)}
                          </td>

                          {/* 단위 부피 */}
                          <td className="px-4 py-3 text-right text-sm text-[#1E293B]">
                            {formatVolume(item.volume)}
                          </td>

                          {/* 합계 (무게 × 수량) */}
                          <td className="px-4 py-3 text-right">
                            <div className="text-sm">
                              <div className="text-[#1E293B] font-bold">
                                {formatWeight(item.weight * item.quantity)}
                              </div>
                              <div className="text-xs text-[#64748B]">
                                {formatVolume(item.volume * item.quantity)}
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SSoKCard>
          );
        })}
      </div>

      {/* 하단 메모 - SSoKAlert 사용 ⭐ */}
      <SSoKAlert>
        <p className="font-medium mb-1">견적 작성 시 참고사항</p>
        <ul className="text-xs space-y-1 list-disc list-inside opacity-90">
          <li>물품의 실제 상태와 크기를 확인하여 정확한 견적을 산정해주세요</li>
          <li>
            포장이 필요한 물품이나 특수 물품은 추가 비용이 발생할 수 있습니다
          </li>
          <li>
            층수, 엘리베이터 유무 등 추가 정보를 확인하여 견적에 반영해주세요
          </li>
        </ul>
      </SSoKAlert>
    </div>
  );
}
