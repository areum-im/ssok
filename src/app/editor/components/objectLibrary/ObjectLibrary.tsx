// src/app/editor/components/objectLibrary/ObjectLibrary.tsx
"use client";

import React from "react";

// [수정] 물리적 특성을 포함하도록 타입 정의 확장
interface Furniture {
  id: string;
  name: string;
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

// [수정] 물리적 특성(stackable, surface, nestable) 추가
const defaultFurniture: Furniture[] = [
  { id: "bed", name: "침대", defaultScale: 2.2, surface: true },
  { id: "chair", name: "의자", defaultScale: 1.2, nestable: true },
  { id: "table", name: "테이블", defaultScale: 1.7, surface: true },
  { id: "laptop", name: "노트북", defaultScale: 0.8, stackable: true },
  { id: "refrigerator", name: "냉장고", defaultScale: 2.0, surface: true },
];

export default function ObjectLibrary({
  myFurniture,
  onAddItem,
  onOpenCustomModal,
}: ObjectLibraryProps) {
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

  return (
    <aside className="w-full h-full bg-gray-800 p-3 sm:p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base sm:text-lg font-bold">기본 가구</h2>
        {/* 모바일에서 닫기 버튼 */}
        <button
          className="lg:hidden text-white/70 hover:text-white text-2xl leading-none"
          onClick={() => window.dispatchEvent(new CustomEvent('closeObjectLibrary'))}
          title="닫기"
        >
          ✕
        </button>
      </div>
      <ul>
        {defaultFurniture.map((item) => (
          <li
            key={item.id}
            onClick={() => handleDefaultItemClick(item)}
            className="cursor-pointer p-2 hover:bg-gray-700 rounded"
          >
            {item.name}
          </li>
        ))}
      </ul>

      <hr className="my-4 border-gray-600" />

      <h2 className="text-base sm:text-lg font-bold mb-4">내 가구</h2>
      <ul>
        {myFurniture.map((item, index) => (
          <li
            key={index}
            className="cursor-pointer p-2 hover:bg-gray-700 rounded"
          >
            {item.name}
          </li>
        ))}
      </ul>
      <button
        onClick={onOpenCustomModal}
        className="w-full mt-4 px-3 sm:px-4 py-2 text-sm sm:text-base bg-blue-600 rounded hover:bg-blue-700"
      >
        내 가구 추가하기
      </button>
    </aside>
  );
}
