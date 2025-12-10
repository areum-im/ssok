"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Target,
  Check,
  Building2,
  Star,
  X,
  Info,
} from "lucide-react";
import { useRequestForm } from "../../context/RequestFormContext";

interface Step4MethodProps {
  onOpenCompanyModal: () => void;
}

export default function Step4Method({ onOpenCompanyModal }: Step4MethodProps) {
  const { formData, partners, setFormData } = useRequestForm();
  const [hoveredCompanyId, setHoveredCompanyId] = useState<string | null>(null);

  const handleMethodChange = (value: "AUCTION" | "DIRECT") => {
    setFormData((prev) => ({ ...prev, requestMethod: value }));
  };

  const handleRemoveCompany = (companyId: string) => {
    const newVendorIds =
      formData.designatedVendorIds?.filter((id: string) => id !== companyId) ||
      [];
    setFormData((prev) => ({ ...prev, designatedVendorIds: newVendorIds }));
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="mb-8 text-center">
        <h1
          className="text-[#1E293B] mb-2"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          견적 방식을 선택해주세요
        </h1>
        <p
          className="text-[#64748B]"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          역경매와 직접선택, 두 가지 방법 중 원하는 방식으로 이용하세요
        </p>
      </div>

      {/* Twin Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 역경매 카드 */}
        <motion.button
          onClick={() => handleMethodChange("AUCTION")}
          whileHover={{ y: -8 }}
          className={`group relative bg-white rounded-xl shadow-lg overflow-hidden transition-all ${
            formData.requestMethod === "AUCTION" ? "ring-2 ring-[#6366F1]" : ""
          }`}
        >
          {/* Gradient Border Effect */}
          {formData.requestMethod === "AUCTION" && (
            <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1] to-[#818CF8] opacity-100 p-[2px] rounded-xl">
              <div className="absolute inset-[2px] bg-white rounded-xl" />
            </div>
          )}

          <div className="relative p-8">
            {/* Icon */}
            <div className="w-16 h-16 bg-gradient-to-br from-[#6366F1] to-[#818CF8] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Sparkles className="w-8 h-8 text-white" strokeWidth={2} />
            </div>

            {/* Badge */}
            <div className="inline-block px-4 py-1 bg-[#6366F1]/10 rounded-xl mb-4">
              <span
                className="text-sm text-[#6366F1]"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                추천
              </span>
            </div>

            {/* Title */}
            <h3
              className="text-2xl text-[#1E293B] mb-4 text-left"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              역경매 방식
            </h3>

            {/* Description */}
            <p className="text-[#64748B] mb-6 leading-relaxed text-left">
              여러 업체로부터 견적을 받아 비교하고 선택하세요. 경쟁을 통해 더
              좋은 조건을 찾을 수 있습니다.
            </p>

            {/* Features */}
            <ul className="space-y-3 text-left">
              {[
                "다수 업체 견적 비교",
                "최저가 찾기 가능",
                "투명한 가격 경쟁",
              ].map((feature, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#6366F1]/10 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-[#6366F1]" strokeWidth={3} />
                  </div>
                  <span className="text-[#64748B] text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.button>

        {/* 직접선택 카드 */}
        <motion.button
          onClick={() => handleMethodChange("DIRECT")}
          whileHover={{ y: -8 }}
          className={`group relative bg-white rounded-xl shadow-lg overflow-hidden transition-all ${
            formData.requestMethod === "DIRECT" ? "ring-2 ring-[#6366F1]" : ""
          }`}
        >
          {/* Gradient Border Effect */}
          {formData.requestMethod === "DIRECT" && (
            <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1] to-[#818CF8] opacity-100 p-[2px] rounded-xl">
              <div className="absolute inset-[2px] bg-white rounded-xl" />
            </div>
          )}

          <div className="relative p-8">
            {/* Icon */}
            <div className="w-16 h-16 bg-gradient-to-br from-[#10B981] to-[#14B8A6] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Target className="w-8 h-8 text-white" strokeWidth={2} />
            </div>

            {/* Spacer for alignment */}
            <div className="h-8 mb-4" />

            {/* Title */}
            <h3
              className="text-2xl text-[#1E293B] mb-4 text-left"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              직접 선택 방식
            </h3>

            {/* Description */}
            <p className="text-[#64748B] mb-6 leading-relaxed text-left">
              원하는 특정 업체를 선택해 견적을 요청하세요. 신뢰하는 업체와
              빠르게 거래할 수 있습니다.
            </p>

            {/* Features */}
            <ul className="space-y-3 text-left">
              {[
                "원하는 업체 직접 선택",
                "빠른 진행 가능",
                "신뢰 기반 거래",
              ].map((feature, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#10B981]/10 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-[#10B981]" strokeWidth={3} />
                  </div>
                  <span className="text-[#64748B] text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.button>
      </div>

      {/* 직접 선택 방식일 때 업체 선택 UI */}
      {formData.requestMethod === "DIRECT" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]"
        >
          {/* 헤더 */}
          <div className="flex items-center justify-between mb-4">
            <h3
              className="text-[#1E293B]"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              원하는 업체 선택 (최소 1개)
            </h3>
            <button
              onClick={onOpenCompanyModal}
              className="px-4 py-2 bg-white text-[#6366F1] rounded-xl border-2 border-[#6366F1] hover:bg-[#6366F1] hover:text-white transition-all flex items-center gap-2"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              <Building2 className="w-4 h-4" />
              업체 선택하기
            </button>
          </div>

          {/* 선택된 업체 표시 또는 빈 상태 */}
          {formData.designatedVendorIds &&
          formData.designatedVendorIds.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 mb-4">
              {partners
                .filter((c) => formData.designatedVendorIds?.includes(c.id))
                .map((company) => (
                  <div
                    key={company.id}
                    className={`relative p-4 bg-[#F8FAFC] rounded-xl border-2 group transition-colors ${
                      hoveredCompanyId === company.id
                        ? "border-red-500"
                        : "border-[#6366F1]"
                    }`}
                    onMouseEnter={() => setHoveredCompanyId(company.id)}
                    onMouseLeave={() => setHoveredCompanyId(null)}
                  >
                    {/* 선택 체크 표시 - 호버 시 숨김 */}
                    {hoveredCompanyId !== company.id && (
                      <div className="absolute top-3 right-3 w-6 h-6 bg-[#6366F1] rounded-full flex items-center justify-center">
                        <Check
                          className="w-3.5 h-3.5 text-white"
                          strokeWidth={3}
                        />
                      </div>
                    )}

                    {/* X 버튼 - 호버 시 표시 */}
                    {hoveredCompanyId === company.id && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        onClick={() => handleRemoveCompany(company.id)}
                        className="absolute top-3 right-3 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors shadow-lg z-10"
                      >
                        <X className="w-3.5 h-3.5" />
                      </motion.button>
                    )}

                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-lg bg-[#6366F1]/10 flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-[#6366F1]" />
                      </div>
                      <div className="flex-1 pr-6">
                        <p
                          className="text-[#1E293B] mb-1"
                          style={{ fontFamily: "GmarketSans, sans-serif" }}
                        >
                          {company.name}
                        </p>
                        3
                        <div className="flex items-center gap-1.5 mb-1">
                          <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                          <span
                            className="text-sm text-[#64748B]"
                            style={{ fontFamily: "GmarketSans, sans-serif" }}
                          >
                            {company.rating?.toFixed(1) || "N/A"} (
                            {company.reviewCount || 0})
                          </span>
                        </div>
                        <p
                          className="text-xs text-[#64748B]"
                          style={{ fontFamily: "GmarketSans, sans-serif" }}
                        >
                          {company.location || "위치 정보 없음"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-[#F8FAFC] rounded-xl border-2 border-dashed border-[#E2E8F0]">
              <div className="w-16 h-16 rounded-xl bg-white border-2 border-[#E2E8F0] flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-8 h-8 text-[#64748B]" />
              </div>
              <p
                className="text-[#64748B] mb-2"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                아직 선택된 업체가 없습니다
              </p>
              <p
                className="text-[#94A3B8] text-sm"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                업체 선택하기 버튼을 눌러 원하는 업체를 선택하세요
              </p>
            </div>
          )}

          {/* 경고 메시지 */}
          {formData.designatedVendorIds &&
            formData.designatedVendorIds.length > 0 && (
              <div className="bg-[#F59E0B]/5 border border-[#F59E0B]/20 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
                  <p
                    className="text-[#92400E] text-sm"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    업체를 선택하면 선택된 업체에게만 견적 요청이 전송됩니다.
                  </p>
                </div>
              </div>
            )}
        </motion.div>
      )}
    </div>
  );
}
