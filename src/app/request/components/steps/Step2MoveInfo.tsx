"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Home,
  MapPin,
  Building2,
  Calendar,
  Search,
  FileText,
  Check,
} from "lucide-react";
import { useRequestForm } from "../../context/RequestFormContext";
import AddressSearchModal from "../modals/AddressSearchModal";

export default function Step2MoveInfo() {
  const {
    formData,
    handleInputChange,
    setFormData,
    handleBuildingInfoChange,
    handleBuildingCheckboxChange,
  } = useRequestForm();

  // 전화번호 포맷 함수 - 자동 하이픈 추가
  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/[^\d]/g, "");
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 7)
      return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    if (numbers.length <= 11)
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(
        7
      )}`;
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(
      7,
      11
    )}`;
  };

  // 전화번호 변경 핸들러
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData((prev) => ({ ...prev, phone: formatted }));
  };

  const [isAddressModalOpen, setIsAddressModalOpen] = React.useState(false);
  const [searchTarget, setSearchTarget] = React.useState<"from" | "to">("from");

  const openSearch = (target: "from" | "to") => {
    setSearchTarget(target);
    setIsAddressModalOpen(true);
  };

  const handleAddressComplete = (address: string) => {
    if (searchTarget === "from") {
      setFormData((prev) => ({ ...prev, fromAddress: address }));
    } else {
      setFormData((prev) => ({ ...prev, toAddress: address }));
    }
  };

  const [showTimePicker, setShowTimePicker] = React.useState(false);

  // Helper to parse time string "HH:mm" to state
  const parseTime = (timeStr?: string) => {
    if (!timeStr) return { ampm: "오전", hour: 9, min: 0 };
    const [h, m] = timeStr.split(":").map(Number);
    const ampm = h < 12 ? "오전" : "오후";
    const hour = h % 12 || 12;
    const min = m;
    return { ampm, hour, min };
  };

  const [tempTime, setTempTime] = React.useState(parseTime(formData.preferredTime));

  const handleTimeClick = () => {
    setTempTime(parseTime(formData.preferredTime));
    setShowTimePicker(true);
  };

  const handleTimeConfirm = () => {
    let { ampm, hour, min } = tempTime;
    let h = hour;
    if (ampm === "오후" && h < 12) h += 12;
    if (ampm === "오전" && h === 12) h = 0;

    const formattedTime = `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
    setFormData((prev) => ({ ...prev, preferredTime: formattedTime }));
    setShowTimePicker(false);
  };

  // Generate options
  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = [0, 10, 20, 30, 40, 50];
  const ampms = ["오전", "오후"];

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="mb-8 text-center">
        <h1
          className="text-[#1E293B] mb-2"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          이사 정보를 입력해주세요
        </h1>
        <p
          className="text-[#64748B]"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          정확한 정보를 입력하면 더 정확한 견적을 받을 수 있습니다
        </p>
      </div>

      {/* 연락처 정보 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label
          className="block text-[#1E293B] mb-4 font-bold"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          <User className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          연락처 정보
        </label>
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="이름"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
            style={{ fontFamily: "GmarketSans, sans-serif" }}
          />
          <input
            type="tel"
            placeholder="연락처 (예: 01012345678)"
            value={formData.phone}
            onChange={handlePhoneChange}
            maxLength={13}
            className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
            style={{ fontFamily: "GmarketSans, sans-serif" }}
          />
        </div>
      </div>

      {/* 이사 유형 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label
          className="block text-[#1E293B] mb-4 font-bold"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          <Home className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          이사 유형
        </label>
        <div className="grid grid-cols-4 gap-3">
          {["원룸", "오피스텔", "아파트", "주택"].map((type) => (
            <button
              key={type}
              onClick={() =>
                setFormData((prev) => ({ ...prev, moveType: type }))
              }
              className={`py-4 px-6 rounded-xl border-2 transition-all ${formData.moveType === type
                ? "bg-[#6366F1] border-[#6366F1] text-white"
                : "bg-white border-[#E2E8F0] text-[#1E293B] hover:border-[#6366F1]"
                }`}
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* 출발지 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label
          className="block text-[#1E293B] mb-4 font-bold"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          <MapPin className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          출발지
        </label>
        <div className="space-y-4">
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="주소를 입력하세요"
              name="fromAddress"
              value={formData.fromAddress}
              onChange={handleInputChange}
              className="flex-1 px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
            <button
              type="button"
              onClick={() => openSearch("from")}
              className="px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all flex items-center gap-2 whitespace-nowrap"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              <Search className="w-4 h-4" />
              주소 검색
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="상세 주소를 입력하세요"
              name="fromAddressDetail"
              value={formData.fromAddressDetail}
              onChange={handleInputChange}
              className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
            <input
              type="text"
              placeholder="층수"
              name="floor"
              value={
                formData.fromBuildingInfo.floor === 0
                  ? ""
                  : formData.fromBuildingInfo.floor
              }
              onChange={(e) => handleBuildingInfoChange("fromBuildingInfo", e)}
              className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
          </div>

          {/* 엘리베이터, 주차, 사다리차 (출발지) */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() =>
                handleBuildingCheckboxChange(
                  "fromBuildingInfo",
                  "isElevatorAvailable",
                  !formData.fromBuildingInfo.isElevatorAvailable
                )
              }
              className={`flex-1 py-3 px-2 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all h-[84px] ${formData.fromBuildingInfo.isElevatorAvailable
                ? "bg-[#F0F9FF] border-[#6366F1] text-[#6366F1]"
                : "bg-white border-[#E2E8F0] text-[#64748B]"
                }`}
            >
              <div
                className={`w-6 h-6 rounded-full border flex items-center justify-center ${formData.fromBuildingInfo.isElevatorAvailable
                  ? "bg-[#6366F1] border-[#6366F1]"
                  : "border-[#CBD5E1]"
                  }`}
              >
                {formData.fromBuildingInfo.isElevatorAvailable && (
                  <Check className="w-3.5 h-3.5 text-white" />
                )}
              </div>
              <span
                className="text-xs font-medium"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                엘리베이터
              </span>
            </button>

            <button
              onClick={() =>
                handleBuildingCheckboxChange(
                  "fromBuildingInfo",
                  "isParkingAvailable",
                  !formData.fromBuildingInfo.isParkingAvailable
                )
              }
              className={`flex-1 py-3 px-2 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all h-[84px] ${formData.fromBuildingInfo.isParkingAvailable
                ? "bg-[#F0F9FF] border-[#6366F1] text-[#6366F1]"
                : "bg-white border-[#E2E8F0] text-[#64748B]"
                }`}
            >
              <div
                className={`w-6 h-6 rounded-full border flex items-center justify-center ${formData.fromBuildingInfo.isParkingAvailable
                  ? "bg-[#6366F1] border-[#6366F1]"
                  : "border-[#CBD5E1]"
                  }`}
              >
                {formData.fromBuildingInfo.isParkingAvailable && (
                  <Check className="w-3.5 h-3.5 text-white" />
                )}
              </div>
              <span
                className="text-xs font-medium"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                주차 가능
              </span>
            </button>

            <button
              onClick={() =>
                handleBuildingCheckboxChange(
                  "fromBuildingInfo",
                  "requiredStairsWork",
                  !formData.fromBuildingInfo.requiredStairsWork
                )
              }
              className={`flex-1 py-3 px-2 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all h-[84px] ${formData.fromBuildingInfo.requiredStairsWork
                ? "bg-[#F0F9FF] border-[#6366F1] text-[#6366F1]"
                : "bg-white border-[#E2E8F0] text-[#64748B]"
                }`}
            >
              <div
                className={`w-6 h-6 rounded-full border flex items-center justify-center ${formData.fromBuildingInfo.requiredStairsWork
                  ? "bg-[#6366F1] border-[#6366F1]"
                  : "border-[#CBD5E1]"
                  }`}
              >
                {formData.fromBuildingInfo.requiredStairsWork && (
                  <Check className="w-3.5 h-3.5 text-white" />
                )}
              </div>
              <span
                className="text-xs font-medium"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                사다리차 필요
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 도착지 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label
          className="block text-[#1E293B] mb-4 font-bold"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          <Building2 className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          도착지
        </label>
        <div className="space-y-4">
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="주소를 입력하세요"
              name="toAddress"
              value={formData.toAddress}
              onChange={handleInputChange}
              className="flex-1 px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
            <button
              type="button"
              onClick={() => openSearch("to")}
              className="px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all flex items-center gap-2 whitespace-nowrap"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              <Search className="w-4 h-4" />
              주소 검색
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="상세 주소를 입력하세요"
              name="toAddressDetail"
              value={formData.toAddressDetail}
              onChange={handleInputChange}
              className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
            <input
              type="text"
              placeholder="층수"
              name="floor"
              value={
                formData.toBuildingInfo.floor === 0
                  ? ""
                  : formData.toBuildingInfo.floor
              }
              onChange={(e) => handleBuildingInfoChange("toBuildingInfo", e)}
              className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
          </div>

          {/* 엘리베이터, 주차, 사다리차 (도착지) */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() =>
                handleBuildingCheckboxChange(
                  "toBuildingInfo",
                  "isElevatorAvailable",
                  !formData.toBuildingInfo.isElevatorAvailable
                )
              }
              className={`flex-1 py-3 px-2 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all h-[84px] ${formData.toBuildingInfo.isElevatorAvailable
                ? "bg-[#F0F9FF] border-[#6366F1] text-[#6366F1]"
                : "bg-white border-[#E2E8F0] text-[#64748B]"
                }`}
            >
              <div
                className={`w-6 h-6 rounded-full border flex items-center justify-center ${formData.toBuildingInfo.isElevatorAvailable
                  ? "bg-[#6366F1] border-[#6366F1]"
                  : "border-[#CBD5E1]"
                  }`}
              >
                {formData.toBuildingInfo.isElevatorAvailable && (
                  <Check className="w-3.5 h-3.5 text-white" />
                )}
              </div>
              <span
                className="text-xs font-medium"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                엘리베이터
              </span>
            </button>

            <button
              onClick={() =>
                handleBuildingCheckboxChange(
                  "toBuildingInfo",
                  "isParkingAvailable",
                  !formData.toBuildingInfo.isParkingAvailable
                )
              }
              className={`flex-1 py-3 px-2 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all h-[84px] ${formData.toBuildingInfo.isParkingAvailable
                ? "bg-[#F0F9FF] border-[#6366F1] text-[#6366F1]"
                : "bg-white border-[#E2E8F0] text-[#64748B]"
                }`}
            >
              <div
                className={`w-6 h-6 rounded-full border flex items-center justify-center ${formData.toBuildingInfo.isParkingAvailable
                  ? "bg-[#6366F1] border-[#6366F1]"
                  : "border-[#CBD5E1]"
                  }`}
              >
                {formData.toBuildingInfo.isParkingAvailable && (
                  <Check className="w-3.5 h-3.5 text-white" />
                )}
              </div>
              <span
                className="text-xs font-medium"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                주차 가능
              </span>
            </button>

            <button
              onClick={() =>
                handleBuildingCheckboxChange(
                  "toBuildingInfo",
                  "requiredStairsWork",
                  !formData.toBuildingInfo.requiredStairsWork
                )
              }
              className={`flex-1 py-3 px-2 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all h-[84px] ${formData.toBuildingInfo.requiredStairsWork
                ? "bg-[#F0F9FF] border-[#6366F1] text-[#6366F1]"
                : "bg-white border-[#E2E8F0] text-[#64748B]"
                }`}
            >
              <div
                className={`w-6 h-6 rounded-full border flex items-center justify-center ${formData.toBuildingInfo.requiredStairsWork
                  ? "bg-[#6366F1] border-[#6366F1]"
                  : "border-[#CBD5E1]"
                  }`}
              >
                {formData.toBuildingInfo.requiredStairsWork && (
                  <Check className="w-3.5 h-3.5 text-white" />
                )}
              </div>
              <span
                className="text-xs font-medium"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                사다리차 필요
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 이사 날짜 및 시간 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label
          className="block text-[#1E293B] mb-4 font-bold"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          <Calendar className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          이사 날짜 및 희망 시간
        </label>
        <div className="grid grid-cols-2 gap-4">
          <input
            type="date"
            name="moveDate"
            value={formData.moveDate}
            onChange={handleInputChange}
            min={new Date().toISOString().split("T")[0]}
            className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
            style={{ fontFamily: "GmarketSans, sans-serif" }}
          />

          <div className="relative">
            <input
              type="text"
              readOnly
              placeholder="시간 선택"
              value={formData.preferredTime ? (() => {
                const { ampm, hour, min } = parseTime(formData.preferredTime);
                return `${ampm} ${hour}시 ${min > 0 ? min + '분' : ''}`;
              })() : ""}
              onClick={handleTimeClick}
              className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors caret-transparent cursor-pointer bg-white"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
          </div>
        </div>
      </div>

      {/* 짐 수량 (박스) */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label
          className="block text-[#1E293B] mb-4 font-bold"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          <Check className="w-5 h-5 inline mr-2 text-[#6366F1]" />짐 수량
          (선택사항)
        </label>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <input
              type="number"
              name="boxCount"
              placeholder="예상되는 짐 박스 수량 (직접계산)"
              value={formData.boxCount || ""}
              onChange={handleInputChange}
              className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
            <p
              className="text-[#94A3B8] text-xs mt-2"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              * 입력하지 않으시면 기본 견적으로 진행됩니다. (우체국 5호 박스
              기준)
            </p>
          </div>
        </div>
      </div>

      {/* 추가 요청사항 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label
          className="block text-[#1E293B] mb-4 font-bold"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          <FileText className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          추가 요청사항
        </label>
        <textarea
          name="additionalRequests"
          value={formData.additionalRequests}
          onChange={handleInputChange}
          placeholder="예시:&#10;- 에어컨 분리/설치 필요&#10;- 입주 청소 필요&#10;- 사다리차 사용 시간: 오전 9시~12시&#10;- 주차 공간 협소&#10;- 반려동물 동반 이사&#10;- 정리 서비스 필요&#10;- 냉장고/세탁기 설치 필요&#10;- 기타 특이사항"
          rows={6}
          className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors resize-none text-[#1E293B]"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        />
        <p
          className="text-[#94A3B8] text-xs mt-2"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          이사 업체에게 전달할 특별한 요청사항을 자유롭게 작성해주세요
        </p>
      </div>

      <AddressSearchModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onComplete={handleAddressComplete}
      />

      {/* Time Picker Modal - 기본 select 방식 */}
      <AnimatePresence>
        {showTimePicker && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTimePicker(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
              animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
              exit={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
              transition={{ type: "spring", duration: 0.3, bounce: 0.15 }}
              className="fixed top-1/2 left-1/2 bg-white rounded-3xl z-[70] p-6 w-[90%] max-w-sm shadow-2xl"
            >
              <div className="mb-6">
                <h3 className="text-xl font-bold text-[#1E293B] mb-4" style={{ fontFamily: "GmarketSans, sans-serif" }}>
                  희망 시간 선택
                </h3>

                <div className="space-y-4">
                  {/* AM/PM 선택 */}
                  <div>
                    <label className="block text-sm font-medium text-[#64748B] mb-2" style={{ fontFamily: "GmarketSans, sans-serif" }}>
                      오전/오후
                    </label>
                    <select
                      value={tempTime.ampm}
                      onChange={(e) => setTempTime(prev => ({ ...prev, ampm: e.target.value as "오전" | "오후" }))}
                      className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors text-lg"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      {ampms.map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </div>

                  {/* 시간 선택 */}
                  <div>
                    <label className="block text-sm font-medium text-[#64748B] mb-2" style={{ fontFamily: "GmarketSans, sans-serif" }}>
                      시
                    </label>
                    <select
                      value={tempTime.hour}
                      onChange={(e) => setTempTime(prev => ({ ...prev, hour: Number(e.target.value) }))}
                      className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors text-lg"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      {hours.map((item) => (
                        <option key={item} value={item}>{item}시</option>
                      ))}
                    </select>
                  </div>

                  {/* 분 선택 */}
                  <div>
                    <label className="block text-sm font-medium text-[#64748B] mb-2" style={{ fontFamily: "GmarketSans, sans-serif" }}>
                      분
                    </label>
                    <select
                      value={tempTime.min}
                      onChange={(e) => setTempTime(prev => ({ ...prev, min: Number(e.target.value) }))}
                      className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors text-lg"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      {minutes.map((item) => (
                        <option key={item} value={item}>{String(item).padStart(2, '0')}분</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 버튼 */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowTimePicker(false)}
                  className="flex-1 px-6 py-3 bg-[#F1F5F9] text-[#64748B] rounded-xl font-medium hover:bg-[#E2E8F0] transition-colors"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  취소
                </button>
                <button
                  onClick={handleTimeConfirm}
                  className="flex-1 px-6 py-3 bg-[#6366F1] text-white rounded-xl font-medium hover:bg-[#5558E3] transition-colors"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  확인
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
