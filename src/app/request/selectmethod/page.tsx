"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Users, Megaphone } from "lucide-react";

import { updateEstimateRequestMethod } from "../../api/requestService";

const SelectionCard = ({
  icon,
  title,
  description,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) => (
  <div
    onClick={onClick}
    className="bg-gray-800 rounded-2xl p-8 border-2 border-gray-700 hover:border-amber-500 hover:bg-gray-700/50 transition-all duration-300 cursor-pointer group transform hover:scale-105 shadow-lg"
  >
    <div className="flex items-center justify-center w-16 h-16 bg-gray-700 group-hover:bg-amber-600 rounded-full mb-6 transition-colors duration-300">
      {icon}
    </div>
    <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
    <p className="text-gray-400 mb-6">{description}</p>
    <div className="flex items-center text-amber-500 font-semibold group-hover:translate-x-2 transition-transform duration-300">
      <span>선택하기</span>
      <ArrowRight className="w-5 h-5 ml-2" />
    </div>
  </div>
);

export default function SelectMethodPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestId = searchParams.get("requestId");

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

  // "업체 지정" 선택 시 호출될 함수
  const handleDirectSelect = () => {
    router.push(`/request/selectvendors?requestId=${requestId}`);
  };

  // "역경매" 선택 시 호출될 함수
  const handleAuctionSelect = async () => {
    try {
      // [백엔드 연동] TODO: 실제 API를 호출하여 요청 상태를 '역경매'로 업데이트합니다.
      const response = await updateEstimateRequestMethod(requestId, 'auction');

      if (response.success) {
        alert("견적 요청이 '역경매' 방식으로 모든 파트너에게 전달되었습니다.");
        // TODO: 최종 결과 페이지나 마이페이지의 견적 현황으로 이동
        router.push("/resultList");
      } else {
        alert("오류: 역경매 방식으로 설정하는 데 실패했습니다.");
      }
    } catch (error) {
      console.error("역경매 설정 실패:", error);
      alert("서버 통신 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] flex items-center justify-center text-white p-4">
      <div className="max-w-4xl w-full text-center">
        <h1 className="text-4xl font-extrabold mb-4 text-gray-100">
          어떤 방식으로 견적을 받아보시겠어요?
        </h1>
        <p className="text-lg text-gray-400 mb-12 max-w-2xl mx-auto">
          두 가지 방식 중 하나를 선택하여 이사 견적을 받아보세요.
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          <SelectionCard
            icon={<Users className="w-8 h-8 text-gray-300 group-hover:text-black" />}
            title="업체 지정하여 견적 받기"
            description="마음에 드는 특정 업체들을 선택하여, 해당 업체로부터만 견적을 받습니다."
            onClick={handleDirectSelect}
          />
          <SelectionCard
            icon={<Megaphone className="w-8 h-8 text-gray-300 group-hover:text-black" />}
            title="공개적으로 견적 받기 (역경매)"
            description="나의 견적 요청을 모든 파트너에게 공개하고, 가장 좋은 조건을 제시하는 업체를 선택합니다."
            onClick={handleAuctionSelect}
          />
        </div>
      </div>
    </div>
  );
}
