// app/partner_detail/[id]/components/NavigationTabs.tsx
"use client";

import React from "react";
// Lucide Icons import: Gallery 대신 Images로 수정
import { FileText, Images, BarChart2, LucideIcon } from "lucide-react";

interface NavigationTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function NavigationTabs({
  activeTab,
  setActiveTab,
}: NavigationTabsProps) {
  // Lucide 아이콘 컴포넌트를 사용하도록 수정
  const tabs: { id: string; label: string; icon: LucideIcon }[] = [
    { id: "overview", label: "상세 보고서", icon: FileText },
    { id: "portfolio", label: "실적 기록", icon: Images }, // 👈 Images 아이콘 적용
    { id: "reviews", label: "고객 데이터 분석", icon: BarChart2 },
  ];

  return (
    <div className="sticky top-0 z-30 bg-black/95 backdrop-blur-xl border-b border-gray-700">
      <div className="flex">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-6 py-4 flex items-center justify-center gap-2 text-sm uppercase tracking-wider transition-all border-b-2 ${
                activeTab === tab.id
                  ? "border-primary text-primary font-bold bg-primary/5"
                  : "border-transparent text-gray-400 hover:text-primary hover:bg-primary/5"
              }`}
            >
              <Icon size={20} className="hidden sm:block" />
              <span className="sm:hidden">{tab.label}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
