// app/partner_detail/[id]/components/MetricsPanel.tsx
"use client";

import React from "react";
import { CheckCircle, Clock, Smile, RefreshCw } from "lucide-react"; // Lucide Icons
// 타입 import
import { Metric } from "@/types/partner";

interface MetricsPanelProps {
  metrics: Metric[];
}

export default function MetricsPanel({ metrics }: MetricsPanelProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric, idx) => {
        const Icon = metric.icon; // Lucide 컴포넌트 할당
        return (
          <div
            key={idx}
            className="bg-gray-900 border border-gray-700/50 p-6 relative overflow-hidden group hover:border-primary/50 transition-colors"
          >
            {/* 배경 효과 */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 transform rotate-45 translate-x-10 -translate-y-10 group-hover:bg-primary/10 transition-colors"></div>

            <div className="relative">
              <div className="flex items-start justify-between mb-3">
                <Icon className="text-primary w-6 h-6" />{" "}
                {/* Lucide 아이콘 사용 */}
                <span className="text-xs font-semibold text-green-400 bg-green-400/10 px-2 py-0.5 border border-green-400/30">
                  {metric.trend}
                </span>
              </div>

              <div className="mb-1">
                <span className="text-3xl font-black text-white">
                  {metric.value}
                </span>
                <span className="text-primary text-sm font-semibold ml-1">
                  {metric.unit}
                </span>
              </div>

              <p className="text-gray-400 text-xs uppercase tracking-wider font-semibold">
                {metric.label}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
