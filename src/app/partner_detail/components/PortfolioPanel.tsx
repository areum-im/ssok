// app/partner_detail/[id]/components/PortfolioPanel.tsx
"use client";

import React, { useState } from "react";
import { X } from "lucide-react"; // Lucide Icons
// 타입 import
import { PortfolioItem } from "@/types/partner";

interface PortfolioPanelProps {
  portfolio: PortfolioItem[];
}

export default function PortfolioPanel({ portfolio }: PortfolioPanelProps) {
  const [selectedImage, setSelectedImage] = useState<PortfolioItem | null>(
    null
  );

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {portfolio.map((item, idx) => (
          <div
            key={idx}
            className="overflow-hidden transition-all border cursor-pointer group bg-gray-900 border-gray-700/50 hover:border-primary/50"
            onClick={() => setSelectedImage(item)}
          >
            <div className="relative overflow-hidden aspect-video">
              <img
                src={item.url}
                alt={item.title}
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 transition-opacity opacity-0 bg-gradient-to-t from-black/80 to-transparent group-hover:opacity-100">
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="mb-1 text-sm font-bold text-white">
                    {item.title}
                  </p>
                  {/* font-mono 제거됨 */}
                  <p className="text-xs text-primary">{item.category}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 이미지 확대 모달 */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute right-0 transition-colors -top-12 text-white hover:text-primary"
            >
              <X size={32} /> {/* Lucide 아이콘 사용 */}
            </button>
            <img
              src={selectedImage.url}
              alt={selectedImage.title}
              className="w-full border-2 border-primary/30"
            />
            <div className="p-4 mt-4 bg-gray-900 border border-gray-700/50">
              <p className="mb-1 font-bold text-white">{selectedImage.title}</p>
              {/* font-mono 제거됨 */}
              <p className="text-sm text-primary">{selectedImage.category}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
