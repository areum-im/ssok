"use client";

import React, { useState, useMemo } from "react";
import {
  Truck,
  Package,
  Info,
  Weight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { motion } from "framer-motion";
import { useRequestForm } from "../../context/RequestFormContext";
import { useAuth } from "@/context/AuthContext";

// Item 타입 정의
import {
  parseLayoutItems,
  MODEL_DIMENSIONS,
  LayoutItem,
} from "@/utils/layoutUtils";

// Mock data for items (will be replaced with actual data from 3D layout)
const MOCK_ITEMS: LayoutItem[] = [
  { id: "1", name: "퀸 침대", category: "침실", size: "1.2", status: "take" },
  { id: "2", name: "3인 소파", category: "거실", size: "0.8", status: "take" },
  { id: "3", name: "TV 55인치", category: "거실", size: "0.3", status: "take" },
  {
    id: "4",
    name: "식탁 (4인용)",
    category: "주방",
    size: "0.6",
    status: "take",
  },
  {
    id: "5",
    name: "낡은 장롱",
    category: "침실",
    size: "1.5",
    status: "disposed",
  },
  { id: "6", name: "책상", category: "서재", size: "0.4", status: "take" },
  { id: "7", name: "의자 2개", category: "서재", size: "0.2", status: "take" },
  { id: "8", name: "스탠드", category: "침실", size: "0.1", status: "take" },
];

export default function Step3Details() {
  const { formData, userLayouts, isLoadingTrucks } = useRequestForm();
  const { isAuthenticated } = useAuth();
  const [showTakingItems, setShowTakingItems] = useState(true);
  const [showDisposedItems, setShowDisposedItems] = useState(false);
  const [showNewItems, setShowNewItems] = useState(false);

  // Get items from selected layout
  const items = useMemo(() => {
    if (!formData.layoutId || !isAuthenticated) {
      return MOCK_ITEMS;
    }

    const selectedLayout = userLayouts.find((l) => l.id === formData.layoutId);

    if (selectedLayout && selectedLayout.layoutData) {
      const parsedItems = parseLayoutItems(selectedLayout.layoutData);
      return parsedItems;
    }

    return MOCK_ITEMS;
  }, [formData.layoutId, userLayouts, isAuthenticated]);

  const takingItems = items.filter((item) => item.status === "take");
  const disposedItems = items.filter((item) => item.status === "disposed");
  const newItems = items.filter((item) => item.status === "new");

  const boxCountNum = formData.boxCount
    ? Math.abs(parseInt(formData.boxCount))
    : 0;
  const boxVolume = isNaN(boxCountNum) ? 0 : boxCountNum * 0.1;

  // totalVolume 변수를 유지하고, formData.totalVolume 값을 할당합니다.
  const totalVolume =
    formData.totalVolume !== undefined ? formData.totalVolume : 0;

  console.log("Step3Details Debug:");
  console.log("  formData.totalVolume:", formData.totalVolume);
  console.log("  totalVolume (assigned):", totalVolume);
  console.log("  boxCountNum:", boxCountNum);
  console.log("  boxVolume:", boxVolume);

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="mb-8 text-center">
        <h1
          className="text-[#1E293B] mb-2"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          짐 목록을 확인해주세요
        </h1>
        <p
          className="text-[#64748B]"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          {formData.layoutId
            ? "선택한 3D 배치도의 짐 목록입니다"
            : "예시 짐 목록입니다 (3D 배치를 선택하면 실제 목록이 표시됩니다)"}
        </p>
      </div>

      {/* 총 무게 요약 */}
      <div className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p
              className="text-white/80 mb-2"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              총 이삿짐 부피
            </p>
            <div className="flex items-baseline gap-2">
              <span
                className="text-4xl"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                {totalVolume.toFixed(1)}
              </span>
              <span
                className="text-xl"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                CBM
              </span>
            </div>
            {isLoadingTrucks ? (
              <p className="text-white/70 text-sm mt-2 flex items-center">
                <Truck className="w-4 h-4 mr-1 animate-pulse" /> 예상 트럭 분석
                중...
              </p>
            ) : formData.estimatedTrucks ? (
              <p className="text-white text-sm mt-2 flex items-center">
                <Truck className="w-4 h-4 mr-1" /> 예상 트럭:{" "}
                {formData.estimatedTrucks}
              </p>
            ) : (
              formData.layoutId && ( // layoutId가 있을 때만 '분석 대기 중' 표시
                <p className="text-white/70 text-sm mt-2">
                  <Truck className="w-4 h-4 mr-1" /> 예상 트럭: 분석 대기 중
                </p>
              )
            )}
          </div>
          <div className="w-20 h-20 rounded-xl bg-white/20 flex items-center justify-center">
            <Weight className="w-10 h-10" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/20">
          <div>
            <p
              className="text-white/80 text-sm mb-1"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              가져갈 짐
            </p>
            <p
              className="text-2xl"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              {takingItems.length}개
            </p>
          </div>
          <div>
            <p
              className="text-white/80 text-sm mb-1"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              폐기할 짐
            </p>
            <p
              className="text-2xl"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              {disposedItems.length}개
            </p>
          </div>
          <div>
            <p
              className="text-white/80 text-sm mb-1"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              새 가구
            </p>
            <p
              className="text-2xl"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              {newItems.length}개
            </p>
          </div>
          {boxCountNum > 0 && (
            <div>
              <p
                className="text-white/80 text-sm mb-1"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                박스 수량 / 부피
              </p>
              <p
                className="text-2xl"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                {boxCountNum}개 / {boxVolume.toFixed(1)} CBM
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 가져갈 짐 목록 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <button
          onClick={() => setShowTakingItems(!showTakingItems)}
          className="w-full flex items-center justify-between mb-4"
        >
          <h2
            className="text-[#1E293B] flex items-center gap-2"
            style={{ fontFamily: "GmarketSans, sans-serif" }}
          >
            <Truck className="w-6 h-6 text-[#6366F1]" />
            가져갈 짐 ({takingItems.length}개)
          </h2>
          {showTakingItems ? (
            <ChevronUp className="w-5 h-5 text-[#64748B]" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[#64748B]" />
          )}
        </button>

        {showTakingItems && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            {takingItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#6366F1]/10 border-2 border-[#6366F1] flex items-center justify-center">
                    <Package className="w-6 h-6 text-[#6366F1]" />
                  </div>
                  <div>
                    <p
                      className="text-[#1E293B]"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      {item.name}
                    </p>
                    <p
                      className="text-[#64748B] text-sm"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      {item.category}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className="text-[#6366F1]"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    {item.size} CBM
                  </p>
                  {item.memo && (
                    <div className="flex items-center justify-end gap-1 mt-1 text-[#F59E0B]">
                      <div className="w-4 h-4">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z" /><path d="M15 3v5h5" /></svg>
                      </div>
                      <span className="text-xs">{item.memo}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* 폐기할 짐 목록 */}
      {disposedItems.length > 0 && (
        <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
          <button
            onClick={() => setShowDisposedItems(!showDisposedItems)}
            className="w-full flex items-center justify-between mb-4"
          >
            <h2
              className="text-[#1E293B] flex items-center gap-2"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              <Package className="w-6 h-6 text-[#64748B]" />
              폐기할 짐 ({disposedItems.length}개)
            </h2>
            {showDisposedItems ? (
              <ChevronUp className="w-5 h-5 text-[#64748B]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#64748B]" />
            )}
          </button>

          {showDisposedItems && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3"
            >
              {disposedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] opacity-60"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#64748B]/20 border-2 border-[#64748B] flex items-center justify-center">
                      <Package className="w-6 h-6 text-[#64748B]" />
                    </div>
                    <div>
                      <p
                        className="text-[#64748B] line-through"
                        style={{ fontFamily: "GmarketSans, sans-serif" }}
                      >
                        {item.name}
                      </p>
                      <p
                        className="text-[#94A3B8] text-sm"
                        style={{ fontFamily: "GmarketSans, sans-serif" }}
                      >
                        {item.category}
                      </p>
                    </div>
                  </div>
                  <div className="px-3 py-1 bg-[#64748B]/10 rounded-lg">
                    <p
                      className="text-[#64748B] text-sm"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      폐기
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      )}

      {/* 새 가구 (운반 제외) 목록 */}
      {newItems.length > 0 && (
        <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
          <button
            onClick={() => setShowNewItems(!showNewItems)}
            className="w-full flex items-center justify-between mb-4"
          >
            <h2
              className="text-[#1E293B] flex items-center gap-2"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              <Package className="w-6 h-6 text-[#10B981]" />
              새 가구 ({newItems.length}개){" "}
              <span className="text-sm text-[#64748B] font-normal">
                (운반 제외)
              </span>
            </h2>
            {showNewItems ? (
              <ChevronUp className="w-5 h-5 text-[#64748B]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#64748B]" />
            )}
          </button>

          {showNewItems && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3"
            >
              {newItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-[#ECFDF5] border border-[#10B981]/20"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#10B981]/10 border-2 border-[#10B981] flex items-center justify-center">
                      <Package className="w-6 h-6 text-[#10B981]" />
                    </div>
                    <div>
                      <p
                        className="text-[#1E293B]"
                        style={{ fontFamily: "GmarketSans, sans-serif" }}
                      >
                        {item.name}
                      </p>
                      <p
                        className="text-[#059669] text-sm"
                        style={{ fontFamily: "GmarketSans, sans-serif" }}
                      >
                        {item.category}
                      </p>
                    </div>
                  </div>
                  <div className="px-3 py-1 bg-[#10B981]/10 rounded-lg">
                    <p
                      className="text-[#059669] text-sm"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      구매 예정
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      )}

      {/* 안내 */}
      <div className="bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[#6366F1] flex-shrink-0 mt-0.5" />
          <div>
            <p
              className="text-[#1E293B] mb-2"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              💡 확인해주세요
            </p>
            <ul
              className="text-[#64748B] text-sm space-y-1"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              <li>• 무게는 CBM(입방미터) 단위로 계산됩니다</li>
              <li>• 폐기할 짐은 견적에 포함되지 않습니다</li>
              <li>• 정확한 무게는 업체 방문 시 최종 확정됩니다</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
