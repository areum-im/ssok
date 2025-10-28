// app/partner_detail/[id]/components/OverviewPanel.tsx
"use client";

import React from "react";
// Lucide Icons import
import {
  Clock,
  MapPin,
  Award,
  Users,
  Shield,
  BadgeCheck,
  CheckCircle,
  LucideIcon,
} from "lucide-react";
// 타입 import
import { Details } from "@/types/partner";

interface OverviewPanelProps {
  details: Details;
}

export default function OverviewPanel({ details }: OverviewPanelProps) {
  // Lucide 아이콘 컴포넌트를 사용하도록 수정
  const infoItems: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: Clock, label: "영업 시간", value: details.workingHours },
    { icon: MapPin, label: "서비스 지역", value: details.serviceArea },
    { icon: Award, label: "경력", value: details.experience },
    { icon: Users, label: "팀 규모", value: details.teamSize },
    { icon: Shield, label: "보험", value: details.insurance },
  ];

  return (
    <div className="space-y-6">
      {/* 기본 정보 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {infoItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="bg-gray-900 border border-gray-700/50 p-5 flex items-start gap-4 hover:border-primary/40 transition-colors"
            >
              <div className="bg-primary/10 p-3 border border-primary/30">
                <Icon className="text-primary w-5 h-5" />{" "}
                {/* Lucide 아이콘 사용 */}
              </div>
              <div>
                {/* font-mono 제거됨 */}
                <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold mb-1">
                  {item.label}
                </p>
                <p className="text-white font-semibold">{item.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 인증 정보 */}
      <div className="bg-gray-900 border border-gray-700/50 p-6">
        {/* font-mono 제거됨 */}
        <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider font-semibold">
          <BadgeCheck className="text-primary w-5 h-5" />{" "}
          {/* Lucide 아이콘 사용 */}
          인증 및 자격
        </h3>
        <div className="flex flex-wrap gap-3">
          {details.certifications.map((cert, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 bg-primary/10 px-4 py-2 border border-primary/30"
            >
              <CheckCircle className="text-primary w-4 h-4" />{" "}
              {/* Lucide 아이콘 사용 */}
              <span className="text-primary text-sm font-semibold">{cert}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
