import React from "react";
import { Truck } from "lucide-react";

export const PartnerListHeader: React.FC = () => (
  <header className="mb-8 p-6 bg-gray-800/50 rounded-2xl border-b border-gray-700/50 shadow-xl">
    <h1 className="text-4xl font-extrabold text-white mb-2 flex items-center">
      <Truck className="w-8 h-8 mr-3 text-orange-500 fill-orange-500/10" />
      최적의 이사/물류 파트너 찾기
    </h1>
    <p className="text-gray-400 text-lg ml-11">
      검증된 파트너와 신뢰할 수 있는 서비스를 비교하고 선택하세요.
    </p>
  </header>
);
