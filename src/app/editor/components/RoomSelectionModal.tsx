
// src/app/editor/components/RoomSelectionModal.tsx
"use client";

import React from "react";
import RoomCard, { RoomData } from "./RoomCard";

interface RoomSelectionModalProps {
  onSelectRoom: (layoutId: string) => void;
  layouts: any; // [추가]
}

export default function RoomSelectionModal({ onSelectRoom, layouts }: RoomSelectionModalProps) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black bg-opacity-70">
      <div className="bg-gray-800 rounded-lg shadow-xl p-8 max-w-4xl w-full">
        <h2 className="text-2xl font-bold text-white mb-6">
          작업할 공간을 선택해주세요
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(layouts).map(([layoutId, room]: [string, any]) => (
            <RoomCard
              key={layoutId}
              room={{ name: room.name, area: room.area }}
              onClick={() => onSelectRoom(layoutId)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
