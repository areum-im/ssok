"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Box,
  Sofa,
  Bed,
  Refrigerator,
  WashingMachine,
  Armchair,
  Tv,
  Check,
  Loader2,
  Package,
  X,
  UtensilsCrossed,
  Monitor,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { myFurnitureInventory } from "./data/furnitureData";
import type { FurnitureItem } from "./data/types";
import {
  uploadPanorama,
  type HorizonNetResult,
} from "@/app/api/panoramaService";

export interface FurnitureOption {
  id: string;
  name: string;
  icon: any;
  color: string;
  size: string | number;
  width?: number;
  depth?: number;
  height?: number;
  category?: string;
  type?: string;
  status?: 'take' | 'disposed' | 'new';
  placed?: boolean;
  memo?: string;
}

// FloorPlanEditor에서 사용하기 위해 export가 필요한 타입

interface FurnitureSelectionProps {
  onComplete: (selectedItems: FurnitureItem[], aiLayoutData?: any) => void;
  onClose: () => void;
  show: boolean;
  context?: "draw" | "search" | "ai-scan"; // 어떤 상황에서 보여주는지
  panoramaFile?: File | null; // AI 파노라마 업로드 파일
  onAiError?: () => void; // AI 처리 실패 시 콜백
}
export default function FurnitureSelection({
  onComplete,
  onClose,
  show,
  context,
  panoramaFile,
  onAiError,
}: FurnitureSelectionProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [aiStatus, setAiStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [aiErrorMessage, setAiErrorMessage] = useState<string>("");
  const [generatedLayoutData, setGeneratedLayoutData] = useState<any>(null);

  // 모달이 열릴 때마다 선택 상태 리셋
  useEffect(() => {
    if (show) {
      setSelectedIds(new Set());
      setAiStatus("idle");
      setAiErrorMessage("");
      setGeneratedLayoutData(null);
    }
  }, [show]);

  // AI 파노라마 처리
  useEffect(() => {
    if (panoramaFile && context === "ai-scan" && aiStatus === "idle") {
      handleAiInference();
    }
  }, [panoramaFile, context, aiStatus]);

  const handleAiInference = async () => {
    if (!panoramaFile) return;

    setAiStatus("loading");

    try {
      // uploadPanorama 서비스 사용 (panoramaService.ts)
      const data: HorizonNetResult = await uploadPanorama(panoramaFile);

      setGeneratedLayoutData(data);
      setAiStatus("success");
    } catch (error) {
      console.error("AI 처리 실패:", error);
      setAiStatus("error");
      setAiErrorMessage(
        error instanceof Error
          ? error.message
          : "알 수 없는 오류가 발생했습니다"
      );
      // 에러 발생 시 3초 후 파노라마 업로드 모달로 돌아가기
      setTimeout(() => {
        if (onAiError) {
          onAiError();
        }
      }, 3000);
    }
  };
  const toggleItem = (id: string) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };
  const handleComplete = () => {
    const selected = myFurnitureInventory.filter((item) =>
      selectedIds.has(item.id)
    );
    // AI 모드일 경우 생성된 레이아웃 데이터도 함께 전달
    onComplete(selected, generatedLayoutData);
  };
  if (!show) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-8 relative"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 bg-[#F8FAFC] rounded-xl flex items-center justify-center hover:bg-[#E2E8F0] transition-colors"
        >
          <X className="w-5 h-5 text-[#64748B]" />
        </button>
        {/* Header */}
        <div className="text-center mb-8">
          {/* AI 상태 표시 (ai-scan 모드일 때만) */}
          {context === "ai-scan" && (
            <div className="mb-6">
              {aiStatus === "loading" && (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center"
                >
                  <Loader2 className="w-8 h-8 text-white" />
                </motion.div>
              )}
              {aiStatus === "success" && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-[#10B981] to-[#059669] rounded-xl flex items-center justify-center"
                >
                  <CheckCircle2 className="w-8 h-8 text-white" />
                </motion.div>
              )}
              {aiStatus === "error" && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-[#EF4444] to-[#DC2626] rounded-xl flex items-center justify-center"
                >
                  <AlertCircle className="w-8 h-8 text-white" />
                </motion.div>
              )}

              <h2
                className="text-2xl text-[#1E293B] mb-2"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                {aiStatus === "loading" && "도면 생성 중..."}
                {aiStatus === "success" && "도면 생성 완료!"}
                {aiStatus === "error" && "도면 생성 실패"}
              </h2>
              <p
                className="text-[#64748B]"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                {aiStatus === "loading" &&
                  "잠시만 기다려주세요. 기다리는 동안 가구를 미리 선택할 수 있어요!"}
                {aiStatus === "success" && "생성된 도면을 확인하세요!"}
                {aiStatus === "error" && aiErrorMessage}
              </p>
            </div>
          )}

          {/* 일반 모드 헤더 */}
          {context !== "ai-scan" && (
            <>
              <h2
                className="text-2xl text-[#1E293B] mb-2"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                가구 선택
              </h2>
              <p
                className="text-[#64748B]"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                가져가시는 큰 짐을 선택해주세요! (다중선택)
              </p>
            </>
          )}
        </div>
        {/* Furniture Grid */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {myFurnitureInventory.map((item) => {
            const isSelected = selectedIds.has(item.id);
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleItem(item.id)}
                className={`relative p-5 rounded-xl border-2 transition-all ${
                  isSelected
                    ? "bg-[#6366F1] border-[#6366F1] shadow-lg"
                    : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#6366F1]"
                }`}
              >
                {/* Checkmark */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center"
                  >
                    <Check className="w-4 h-4 text-[#6366F1]" />
                  </motion.div>
                )}
                {/* Icon */}
                <div
                  className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-2 ${
                    isSelected ? "bg-white/20" : ""
                  }`}
                  style={{
                    backgroundColor: isSelected
                      ? "transparent"
                      : `${item.color}20`,
                  }}
                >
                  <Icon
                    className="w-6 h-6"
                    style={{ color: isSelected ? "white" : item.color }}
                  />
                </div>
                {/* Name */}
                <p
                  className={`text-sm font-semibold ${
                    isSelected ? "text-white" : "text-[#1E293B]"
                  }`}
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  {item.name}
                </p>
                <p
                  className={`text-xs ${
                    isSelected ? "text-white/70" : "text-slate-500"
                  }`}
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  {item.size} CBM
                </p>
              </motion.button>
            );
          })}
        </div>
        {/* Selected Count */}
        <div className="flex items-center justify-center gap-2 mb-6 p-3 bg-[#F8FAFC] rounded-xl">
          <Package className="w-5 h-5 text-[#6366F1]" />
          <span
            className="text-[#64748B]"
            style={{ fontFamily: "GmarketSans, sans-serif" }}
          >
            선택한 항목:{" "}
            <strong className="text-[#6366F1]">{selectedIds.size}개</strong>
          </span>
        </div>
        {/* Complete Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleComplete}
          className="w-full py-4 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all shadow-lg"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          {selectedIds.size === 0 ? "건너뛰기" : "선택 완료"}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
