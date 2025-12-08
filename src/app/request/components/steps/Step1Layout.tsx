"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Layout, Info, Clock, Weight, Package, Check } from "lucide-react";
import { useRequestForm } from "../../context/RequestFormContext";
import { useAuth } from "@/context/AuthContext";
import { LayoutResponse } from "@/types";

interface Step1LayoutProps {
  onOpenLayoutModal: () => void;
}

// Enhanced Layout type with calculated fields
interface EnhancedLayout extends LayoutResponse {
  totalWeight: number;
  itemCount: number;
}

const MOCK_3D_LAYOUTS = [
  {
    id: "1",
    name: "신림동 원룸",
    type: "원룸",
    area: "20평",
    createdAt: "2025.01.15",
    thumbnail:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=400&h=300&fit=crop",
  },
  {
    id: "2",
    name: "강남 투룸 이사 계획",
    type: "투룸",
    area: "30평",
    createdAt: "2025.01.10",
    thumbnail:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=300&fit=crop",
  },
];

// Model dimensions in mm (width, height, depth)
const MODEL_DIMENSIONS: {
  [key: string]: {
    width: number;
    height: number;
    depth: number;
    name: string;
    category: string;
  };
} = {
  bed: {
    width: 2000,
    height: 500,
    depth: 1500,
    name: "침대",
    category: "침실",
  },
  chair: {
    width: 500,
    height: 900,
    depth: 500,
    name: "의자",
    category: "거실",
  },
  sofa: {
    width: 2000,
    height: 850,
    depth: 900,
    name: "소파",
    category: "거실",
  },
  table: {
    width: 1500,
    height: 750,
    depth: 900,
    name: "테이블",
    category: "거실",
  },
  desk: {
    width: 1200,
    height: 750,
    depth: 600,
    name: "책상",
    category: "서재",
  },
  wardrobe: {
    width: 1200,
    height: 2000,
    depth: 600,
    name: "옷장",
    category: "침실",
  },
  tv: { width: 1200, height: 700, depth: 100, name: "TV", category: "거실" },
  refrigerator: {
    width: 700,
    height: 1800,
    depth: 700,
    name: "냉장고",
    category: "주방",
  },
  washing_machine: {
    width: 600,
    height: 850,
    depth: 650,
    name: "세탁기",
    category: "주방",
  },
  bookshelf: {
    width: 900,
    height: 1800,
    depth: 300,
    name: "책장",
    category: "서재",
  },
};

// Calculate weight and item count from layoutData
const calculateLayoutStats = (
  layoutData: string
): { totalWeight: number; itemCount: number } => {
  try {
    const data = JSON.parse(layoutData);
    // layoutData can be: array, object with items/objects, or object with furniture
    const items = Array.isArray(data)
      ? data
      : data.furniture || data.items || data.objects || [];

    // console.log("📊 Processing", items.length, "items");

    let totalWeight = 0;
    items.forEach((item: any, index: number) => {
      // console.log(
      //   `  [${index + 1}] type/modelId: "${
      //     item.type || item.modelId
      //   }", name: "${item.name}"`
      // );

      // New format: direct width, depth, height (cm units)
      if (item.width && item.depth && item.height) {
        // Convert cm to mm, then to CBM
        const width = item.width * 10; // cm to mm
        const height = item.height * 10;
        const depth = item.depth * 10;
        const volume = (width * height * depth) / 1000000000; // mm³ to m³
        // console.log(
        //   `      → Using direct dimensions: ${width}x${height}x${depth}mm = ${volume.toFixed(
        //     4
        //   )} CBM`
        // );
        totalWeight += volume;
      }
      // Old format with dimensions object
      else if (item.dimensions) {
        const { width = 0, height = 0, depth = 0 } = item.dimensions;
        const volume = (width * height * depth) / 1000000;
        // console.log(
        //   `      → Using dimensions object: ${volume.toFixed(4)} CBM`
        // );
        totalWeight += volume;
      }
      // Fallback to MODEL_DIMENSIONS with scale
      else if (
        (item.modelId || item.type) &&
        MODEL_DIMENSIONS[item.modelId || item.type]
      ) {
        const baseDimensions = MODEL_DIMENSIONS[item.modelId || item.type];
        const scale = item.scale?.x || 1;
        const width = baseDimensions.width * scale;
        const height = baseDimensions.height * scale;
        const depth = baseDimensions.depth * scale;
        const volume = (width * height * depth) / 1000000;
        console.log(
          `      → Model found! ${
            baseDimensions.name
          }, scale ${scale}, volume: ${volume.toFixed(4)} CBM`
        );
        totalWeight += volume;
      } else {
        console.log(`      ⚠️ SKIPPED: No dimensions available`);
      }
    });

    // console.log(
    //   `📦 Final: ${totalWeight.toFixed(2)} CBM, ${items.length} items`
    // );

    return {
      totalWeight: parseFloat(totalWeight.toFixed(2)),
      itemCount: items.length,
    };
  } catch (error) {
    console.error("Failed to parse layoutData:", error);
    return { totalWeight: 0, itemCount: 0 };
  }
};

export default function Step1Layout({ onOpenLayoutModal }: Step1LayoutProps) {
  const { formData, userLayouts } = useRequestForm();
  const { isAuthenticated } = useAuth();

  // Transform LayoutResponse to EnhancedLayout
  const enhancedLayouts: EnhancedLayout[] = useMemo(() => {
    return userLayouts.map((layout) => {
      // console.log("=== Layout Data Debug ===");
      // console.log("Layout ID:", layout.id);
      // console.log("Layout Name:", layout.name);
      // console.log("Layout Data (raw):", layout.layoutData);

      const stats = calculateLayoutStats(layout.layoutData);
      // console.log("✅ Calculated Stats:");
      // console.log("  - Total Weight:", stats.totalWeight, "CBM");
      // console.log("  - Item Count:", stats.itemCount);
      // console.log("======================");

      return {
        ...layout,
        totalWeight: stats.totalWeight,
        itemCount: stats.itemCount,
      };
    });
  }, [userLayouts]);

  const layouts = isAuthenticated ? enhancedLayouts : MOCK_3D_LAYOUTS;
  const selectedLayout = layouts.find(
    (layout) => String(layout.id) === formData.layoutId
  );

  // Log selected layout for debugging
  if (formData.layoutId) {
    // console.log("🎯 Current Selected Layout ID:", formData.layoutId);
    // console.log("🎯 Selected Layout Found:", selectedLayout);
    if (selectedLayout) {
      // console.log(
      //   "   - Name:",
      //   (selectedLayout as any).layoutName || (selectedLayout as any).name
      // );
      // console.log(
      //   "   - Total Weight:",
      //   (selectedLayout as any).totalWeight,
      //   "CBM"
      // );
      // console.log("   - Item Count:", (selectedLayout as any).itemCount);
      // console.log("   - Raw layoutData:");
      try {
        const parsedData = JSON.parse((selectedLayout as any).layoutData);
        // console.log("   - Parsed layoutData:", parsedData);
        // console.log("   - Has walls?", !!parsedData.walls);
        // console.log("   - Has objects?", !!parsedData.objects);
        // console.log("   - Has items?", !!parsedData.items);
        // console.log("   - Has furniture?", !!parsedData.furniture);
      } catch (e) {
        console.log("   - Failed to parse layoutData");
      }
    }
  }

  return (
    <div className="space-y-8">
      {/* 헤더 */}
      <div className="mb-8 text-center">
        <h1
          className="text-[#1E293B] mb-2"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          3D 배치 선택
        </h1>
        <p
          className="text-[#64748B]"
          style={{ fontFamily: "GmarketSans, sans-serif" }}
        >
          저장된 3D 배치를 선택하면 정확한 짐의 양을 파악하여 더 정확한 견적을
          받을 수 있습니다
        </p>
      </div>

      {/* 선택 안 됨: 선택하기 버튼 */}
      {!formData.layoutId && (
        <div className="bg-white rounded-xl px-6 py-8 border-2 border-[#E2E8F0]">
          {/* 라벨 + 버튼 */}
          <div className="flex items-center justify-between mb-3">
            <p
              className="text-[#1E293B]"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              내가 만든 배치도 선택{" "}
              <span className="text-[#64748B]">(선택사항)</span>
            </p>
            {isAuthenticated && (
              <button
                onClick={onOpenLayoutModal}
                className="px-6 py-2.5 bg-white text-[#6366F1] rounded-xl border-2 border-[#6366F1] hover:bg-[#6366F1] hover:text-white transition-all flex items-center gap-2"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                <Layout className="w-4 h-4" />
                도면 선택하기
              </button>
            )}
          </div>

          {/* 경고 박스 */}
          {isAuthenticated ? (
            <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-xl px-3.5 py-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
                <p
                  className="text-[#92400E] text-sm"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  저장된 배치도를 선택하면 정확한 짐의 양을 파악하여 더 정확한
                  견적을 받을 수 있습니다.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-[#F59E0B]/5 border border-[#F59E0B]/20 rounded-xl px-3.5 py-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
                <div>
                  <p
                    className="text-[#92400E] text-sm mb-1"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    ⚠️ 로그인하면 3D 배치를 선택할 수 있습니다
                  </p>
                  <p
                    className="text-[#92400E] text-xs"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    이 단계는 선택사항이며, 건너뛰고 다음 단계로 진행할 수
                    있습니다.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 선택됨: 선택된 배치도 카드 */}
      {formData.layoutId && selectedLayout && (
        <div className="max-w-2xl mx-auto space-y-4">
          {/* 선택된 배치도 카드 */}
          <motion.div
            className="bg-white rounded-xl border-2 border-[#6366F1] shadow-lg overflow-hidden cursor-pointer"
            whileHover={{
              scale: 1.02,
              boxShadow: "0 20px 40px rgba(99, 102, 241, 0.3)",
              borderColor: "#8B5CF6",
            }}
            transition={{ duration: 0.2 }}
          >
            <div className="relative">
              {/* 선택 뱃지 */}
              <div className="absolute top-3 right-3 z-10 px-3 py-1.5 bg-[#6366F1] rounded-xl flex items-center gap-1.5 shadow-lg">
                <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                <span
                  className="text-sm text-white"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  선택됨
                </span>
              </div>

              {/* 썸네일 */}
              <div className="h-48 overflow-hidden bg-[#F8FAFC] relative">
                <div className="w-full h-full bg-gradient-to-br from-[#6366F1]/20 to-[#818CF8]/10 flex items-center justify-center">
                  <Layout className="w-20 h-20 text-[#6366F1]/40" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
            </div>

            {/* 정보 */}
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3
                    className="text-xl text-[#1E293B] mb-1.5"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    {selectedLayout.name}
                  </h3>
                  <div className="flex items-center gap-2 text-[#64748B] text-sm">
                    <Clock className="w-3.5 h-3.5" />
                    <span style={{ fontFamily: "GmarketSans, sans-serif" }}>
                      {new Date(selectedLayout.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* 변경하기 버튼 */}
                <button
                  onClick={onOpenLayoutModal}
                  className="px-4 py-2 bg-[#F8FAFC] text-[#6366F1] rounded-xl hover:bg-[#6366F1] hover:text-white transition-all border-2 border-[#6366F1] text-sm"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  변경하기
                </button>
              </div>

              {/* 통계 */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F8FAFC] rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Weight className="w-4 h-4 text-[#6366F1]" />
                    <span
                      className="text-sm text-[#64748B]"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      총 부피
                    </span>
                  </div>
                  <p
                    className="text-xl text-[#1E293B]"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    {"totalWeight" in selectedLayout
                      ? selectedLayout.totalWeight
                      : 0}{" "}
                    CBM
                  </p>
                </div>
                <div className="bg-[#F8FAFC] rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Package className="w-4 h-4 text-[#6366F1]" />
                    <span
                      className="text-sm text-[#64748B]"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      가구 수
                    </span>
                  </div>
                  <p
                    className="text-xl text-[#1E293B]"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    {"itemCount" in selectedLayout
                      ? selectedLayout.itemCount
                      : 0}
                    개
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
