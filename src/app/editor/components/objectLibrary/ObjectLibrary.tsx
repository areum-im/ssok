// src/app/editor/components/objectLibrary/ObjectLibrary.tsx
"use client";

import React from "react";
import { CustomFurnitureData } from "../CustomFurnitureModal";


// [추가] defaultScale 속성을 포함하도록 타입 정의 확장
interface Furniture {
  id: string;
  name: string;
  defaultScale?: number; // 현실 세계에서의 크기(미터 단위, 가장 긴 축 기준)

}

interface ObjectLibraryProps {
  myFurniture: CustomFurnitureData[];
  onAddItem: (item: {
    type: "default";
    modelId: string;
    defaultScale: number; // [추가]
  }) => void;
  onOpenCustomModal: () => void;
}

// [백엔드 연동] TODO: 이 목록은 DB에서 불러와야 합니다.
// [수정] defaultScale 속성 추가
const defaultFurniture: Furniture[] = [
  { id: "bed", name: "침대", defaultScale: 2.5 },
  { id: "chair", name: "의자", defaultScale: 1.0 },
  { id: "table", name: "테이블", defaultScale: 2.0 },
  { id: "laptop", name: "노트북", defaultScale: 1.0 },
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
      // defaultScale이 정의되지 않은 경우를 대비해 기본값 1.0을 사용
      defaultScale: item.defaultScale || 1.0,
    });
  };

  return (
    <aside className="w-64 bg-gray-800 p-4 overflow-y-auto">
      <h2 className="text-lg font-bold mb-4">기본 가구</h2>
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

      <h2 className="text-lg font-bold mb-4">내 가구</h2>
      {/* '내 가구' 기능은 다음 단계에서 구현 예정 */}
      <ul>
        {myFurniture.map((item, index) => (
          <li
            key={index}
            // onClick={() => onAddItem({ type: 'custom', data: item })}
            className="cursor-pointer p-2 hover:bg-gray-700 rounded"
          >
            {item.name}
          </li>
        ))}
      </ul>
      <button
        onClick={onOpenCustomModal}
        className="w-full mt-4 px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
      >
        내 가구 추가하기
      </button>
    </aside>
  );
}
