"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Layout,
  Info,
  ChevronRight,
  ArrowLeft,
  Clock,
  Weight,
  Package,
  Check,
} from "lucide-react";

interface FloorPlan {
  id: string;
  name: string;
  createdAt: string;
  totalWeight: number;
  itemCount: number;
  thumbnail: string;
}

interface Step1FloorPlanSelectionProps {
  selectedFloorPlan: string;
  floorPlans: FloorPlan[];
  onOpenModal: () => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step1FloorPlanSelection({
  selectedFloorPlan,
  floorPlans,
  onOpenModal,
  onNext,
  onBack,
}: Step1FloorPlanSelectionProps) {
  const selected = floorPlans.find((plan) => plan.id === selectedFloorPlan);

  return (
    <div className="space-y-8">
      {/* 헤더 */}
      <div className="mb-8">
        <h1
          className="text-[#1E293B] mb-2"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          3D 배치 선택
        </h1>
        <p
          className="text-[#64748B]"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          이사할 장소와 날짜를 입력해주세요
        </p>
      </div>

      {/* 선택 안 됨: 선택하기 버튼 */}
      {!selectedFloorPlan && (
        <div className="bg-white rounded-xl px-6 py-8 border-2 border-[#E2E8F0]">
          {/* 라벨 + 버튼 */}
          <div className="flex items-center justify-between mb-3">
            <p
              className="text-[#1E293B]"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              내가 만든 배치도 선택{" "}
              <span className="text-[#64748B]">(선택사항)</span>
            </p>
            <button
              onClick={onOpenModal}
              className="px-6 py-2.5 bg-white text-[#6366F1] rounded-xl border-2 border-[#6366F1] hover:bg-[#6366F1] hover:text-white transition-all flex items-center gap-2"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              <Layout className="w-4 h-4" />
              도면 선택하기
            </button>
          </div>

          {/* 경고 박스 */}
          <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-xl px-3.5 py-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
              <p
                className="text-[#92400E] text-sm"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                저장된 배치도를 선택하면 정확한 짐의 양을 파악하여 더 정확한
                견적을 받을 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 선택됨: 선택된 배치도 카드 */}
      {selectedFloorPlan && selected && (
        <div className="max-w-2xl mx-auto space-y-4">
          {/* 선택된 배치도 카드 */}
          <motion.div
            className="bg-white rounded-xl border-2 border-[#6366F1] shadow-lg overflow-hidden cursor-pointer"
            whileHover={{
              scale: 1.02,
              boxShadow: "0 20px 40px rgba(99, 102, 241, 0.3)",
              borderColor: "#8B5CF6",
            }}
            transition={{ duration: 0.2 }}
          >
            <div className="relative">
              {/* 선택 뱃지 */}
              <div className="absolute top-3 right-3 z-10 px-3 py-1.5 bg-[#6366F1] rounded-xl flex items-center gap-1.5 shadow-lg">
                <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                <span
                  className="text-sm text-white"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  선택됨
                </span>
              </div>

              {/* 썸네일 */}
              <div className="h-48 overflow-hidden bg-[#F8FAFC]">
                <img
                  src={selected.thumbnail}
                  alt={selected.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
            </div>

            {/* 정보 */}
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3
                    className="text-xl text-[#1E293B] mb-1.5"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    {selected.name}
                  </h3>
                  <div className="flex items-center gap-2 text-[#64748B] text-sm">
                    <Clock className="w-3.5 h-3.5" />
                    <span style={{ fontFamily: "GmarketSans, sans-serif" }}>
                      {selected.createdAt}
                    </span>
                  </div>
                </div>

                {/* 변경하기 버튼 */}
                <button
                  onClick={onOpenModal}
                  className="px-4 py-2 bg-[#F8FAFC] text-[#6366F1] rounded-xl hover:bg-[#6366F1] hover:text-white transition-all border-2 border-[#6366F1] text-sm"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  변경하기
                </button>
              </div>

              {/* 통계 */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F8FAFC] rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Weight className="w-4 h-4 text-[#6366F1]" />
                    <span
                      className="text-sm text-[#64748B]"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      총 무게
                    </span>
                  </div>
                  <p
                    className="text-xl text-[#1E293B]"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    {selected.totalWeight} CBM
                  </p>
                </div>
                <div className="bg-[#F8FAFC] rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Package className="w-4 h-4 text-[#6366F1]" />
                    <span
                      className="text-sm text-[#64748B]"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      가구 수
                    </span>
                  </div>
                  <p
                    className="text-xl text-[#1E293B]"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    {selected.itemCount}개
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* 버튼 */}
      <div className="flex justify-between pt-6">
        <button
          onClick={onBack}
          className="px-6 py-3 bg-white text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:border-[#6366F1] transition-all"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          <ArrowLeft className="w-5 h-5 inline mr-2" />
          뒤로
        </button>
        <button
          onClick={onNext}
          disabled={!selectedFloorPlan}
          className={`px-8 py-3 rounded-xl transition-all ${
            selectedFloorPlan
              ? "bg-[#6366F1] text-white hover:bg-[#5558E3] shadow-lg"
              : "bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed"
          }`}
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          다음
          <ChevronRight className="w-5 h-5 inline ml-2" />
        </button>
      </div>
    </div>
  );
}
