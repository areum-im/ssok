// src/app/editor/components/objectLibrary/ObjectLibrary.tsx
"use client";

import React, { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Search, Armchair, Bed, UtensilsCrossed, Monitor, Package, Plus } from "lucide-react";

interface Furniture {
  id: string;
  name: string;
  category: "living" | "bedroom" | "kitchen" | "office";
  defaultScale?: number;
  stackable?: boolean;
  surface?: boolean;
  nestable?: boolean;
}

interface CustomFurnitureData {
  name: string;
  width: number;
  depth: number;
  height: number;
}

interface ObjectLibraryProps {
  myFurniture: CustomFurnitureData[];
  onAddItem: (item: {
    type: "default";
    modelId: string;
    defaultScale: number;
    stackable?: boolean;
    surface?: boolean;
    nestable?: boolean;
  }) => void;
  onOpenCustomModal: () => void;
}

const defaultFurniture: Furniture[] = [
  { id: "bed", name: "침대", category: "bedroom", defaultScale: 2.2, surface: true },
  { id: "chair", name: "의자", category: "living", defaultScale: 1.2, nestable: true },
  { id: "table", name: "테이블", category: "living", defaultScale: 1.7, surface: true },
  { id: "laptop", name: "노트북", category: "office", defaultScale: 0.8, stackable: true },
  { id: "refrigerator", name: "냉장고", category: "kitchen", defaultScale: 2.0, surface: true },
];

export default function ObjectLibrary({
  myFurniture,
  onAddItem,
  onOpenCustomModal,
}: ObjectLibraryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "living" | "bedroom" | "kitchen" | "office">("all");

  const handleDefaultItemClick = (item: Furniture) => {
    onAddItem({
      type: "default",
      modelId: item.id,
      defaultScale: item.defaultScale || 1.0,
      stackable: item.stackable,
      surface: item.surface,
      nestable: item.nestable,
    });
  };

  // 검색 및 카테고리 필터링
  const filteredFurniture = useMemo(() => {
    return defaultFurniture.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <aside className="w-full h-full bg-white flex flex-col lg:border-r border-beige-300 lg:rounded-xl overflow-hidden">
      <div className="hidden lg:flex items-center justify-between p-4 border-b border-beige-300">
        <h2 className="text-base sm:text-lg font-bold text-gray-800">가구 라이브러리</h2>
      </div>

      <div className="p-4 border-b border-beige-300">
        {/* 검색바 */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="가구 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white border-beige-300 text-gray-800"
          />
        </div>

        {/* 카테고리 탭 */}
        <Tabs value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as any)} className="w-full">
          <TabsList className="w-full grid grid-cols-5 bg-beige-200">
            <TabsTrigger value="all" className="text-xs">전체</TabsTrigger>
            <TabsTrigger value="living" className="text-xs" title="거실">
              <Armchair className="w-4 h-4" />
            </TabsTrigger>
            <TabsTrigger value="bedroom" className="text-xs" title="침실">
              <Bed className="w-4 h-4" />
            </TabsTrigger>
            <TabsTrigger value="kitchen" className="text-xs" title="주방">
              <UtensilsCrossed className="w-4 h-4" />
            </TabsTrigger>
            <TabsTrigger value="office" className="text-xs" title="사무실">
              <Monitor className="w-4 h-4" />
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* 가구 그리드 */}
      <ScrollArea className="flex-1 p-4">
        <div className="grid grid-cols-2 gap-3">
          {filteredFurniture.map((item) => (
            <Card
              key={item.id}
              className="cursor-pointer hover:border-purple-500 hover:shadow-lg transition-all group bg-white border-beige-300"
              onClick={() => handleDefaultItemClick(item)}
            >
              <CardContent className="p-3">
                <div className="aspect-square bg-beige-100 rounded-md mb-2 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Package className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-xs text-center truncate text-gray-800">{item.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 내 가구 섹션 */}
        {myFurniture.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold mb-3 text-gray-700">내 가구</h3>
            <div className="grid grid-cols-2 gap-3">
              {myFurniture.map((item, index) => (
                <Card
                  key={index}
                  className="cursor-pointer hover:border-purple-500 hover:shadow-lg transition-all group bg-white border-beige-300"
                >
                  <CardContent className="p-3">
                    <div className="aspect-square bg-beige-100 rounded-md mb-2 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Package className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-xs text-center truncate text-gray-800">{item.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </ScrollArea>

      {/* 내 가구 추가 버튼 */}
      <div className="p-4 border-t border-beige-300">
        <Button
          onClick={onOpenCustomModal}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          내 가구 추가하기
        </Button>
      </div>
    </aside>
  );
}
