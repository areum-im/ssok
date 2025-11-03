"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { updateEstimateRequestMethod, getPartnerList } from "../../api/requestService";
import { Partner } from "../../../types/partner";
import { Star, Check } from "lucide-react";



// 업체 목록을 보여주는 카드 컴포넌트
const VendorCard = ({
  partner,
  isSelected,
  onSelect,
}: {
  partner: Partner;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) => (
  <div
    onClick={() => onSelect(partner.id)}
    className={`p-4 border-2 rounded-xl flex items-start gap-4 transition-all duration-200 cursor-pointer relative ${ 
      isSelected
        ? "bg-amber-900/30 border-amber-500 ring-2 ring-amber-500/50 shadow-lg"
        : "bg-gray-800 border-gray-700 hover:border-gray-600 hover:bg-gray-700/50"
    }`}
  >
    {isSelected && (
      <div className="absolute top-2 right-2 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center text-black">
        <Check size={16} strokeWidth={3} />
      </div>
    )}
    <Image
      src={partner.profileImageUrl}
      alt={`${partner.name} 로고`}
      width={64}
      height={64}
      className="rounded-lg border border-gray-600 w-16 h-16 object-cover"
    />
    <div className="flex-1">
      <h3 className="font-bold text-lg text-white">{partner.name}</h3>
      <p className="text-sm text-gray-400 mt-1 line-clamp-2">
        {partner.description}
      </p>
      <div className="flex items-center gap-2 text-sm mt-2 text-gray-300">
        <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
        <span className="font-bold">{partner.rating}</span>
        <span>({partner.reviewCount.toLocaleString()})</span>
      </div>
    </div>
  </div>
);

export default function SelectVendorsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestId = searchParams.get("requestId");

  const [partners, setPartners] = useState<Partner[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

        // [백엔드 연동] TODO: 현재는 mock 데이터를 사용하지만, 추후 실제 API를 통해 업체 목록을 가져와야 합니다.
        useEffect(() => {
          const fetchPartners = async () => {
            try {
              const data = await getPartnerList(); // requestService에서 정의한 함수 호출
              setPartners(data);
            } catch (error) {
              console.error("파트너 목록 조회 실패:", error);
              // TODO: 에러 처리 UI (예: 사용자에게 메시지 표시)
            }
          };
          fetchPartners();
        }, []);
  const handleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === partners.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(partners.map((p) => p.id));
    }
  };

  const handleSubmit = async () => {
    if (selectedIds.length === 0) {
      alert("견적을 요청할 업체를 1곳 이상 선택해주세요.");
      return;
    }
    if (!requestId) {
        alert("견적 요청 ID가 유효하지 않습니다.");
        return;
    }

    setIsSubmitting(true);
    try {
      const response = await updateEstimateRequestMethod(requestId, 'direct', selectedIds);
      if (response.success) {
        alert(
          `선택하신 ${selectedIds.length}개 업체에 견적 요청을 보냈습니다.`
        );
        router.push("/resultList"); // TODO: 최종 결과 페이지로 이동
      } else {
        alert("오류: 견적 요청에 실패했습니다.");
      }
    } catch (error) {
      console.error("업체 지정 견적 요청 실패:", error);
      alert("서버 통신 중 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!requestId) {
    return (
        <div className="min-h-screen bg-[#0b0b0d] flex items-center justify-center text-white">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-500">오류</h1>
            <p className="mt-2 text-gray-400">
              견적 요청 ID를 찾을 수 없습니다. 다시 시도해주세요.
            </p>
            <button
              onClick={() => router.push("/request")}
              className="mt-6 px-6 py-2 bg-amber-600 text-black font-bold rounded-lg hover:bg-amber-700 transition-colors"
            >
              견적 요청으로 돌아가기
            </button>
          </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold mb-4 text-gray-100">
            견적을 요청할 업체를 선택하세요
          </h1>
          <p className="text-lg text-gray-400">
            선택된 업체들에게만 나의 견적 요청서가 전달됩니다.
          </p>
        </div>

        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">파트너 업체 목록</h2>
            <button 
                onClick={handleSelectAll}
                className="px-4 py-2 border border-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-700 transition-colors"
            >
                {selectedIds.length === partners.length ? '전체 해제' : '전체 선택'}
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {partners.map((partner) => (
            <VendorCard
              key={partner.id}
              partner={partner}
              isSelected={selectedIds.includes(partner.id)}
              onSelect={handleSelect}
            />
          ))}
        </div>

        {/* Sticky Footer for submission */}
        <div className="sticky bottom-0 py-4 bg-[#0b0b0d]/80 backdrop-blur-sm">
            <div className="max-w-4xl mx-auto flex justify-between items-center p-4 bg-gray-800 rounded-xl border border-gray-700 shadow-2xl">
                <span className="font-bold text-lg text-amber-500">
                    {selectedIds.length}개 업체 선택됨
                </span>
                <button 
                    onClick={handleSubmit}
                    disabled={isSubmitting || selectedIds.length === 0}
                    className="px-8 py-3 bg-amber-600 text-black text-lg font-bold rounded-xl shadow-lg transition-all duration-300 hover:bg-amber-700 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-amber-300 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed disabled:scale-100"
                >
                    {isSubmitting ? '요청 중...' : '선택한 업체에 견적 요청하기'}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}
