
// src/app/editor/components/RoomCard.tsx
"use client";

import React from "react";

export interface RoomData {
  name: string;
  area: number;
}

interface RoomCardProps {
  room: RoomData;
  onClick: () => void;
}

export default function RoomCard({ room, onClick }: RoomCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-gray-700 rounded-lg p-6 cursor-pointer hover:bg-gray-600 transition-colors text-center"
    >
      <h3 className="text-lg font-bold text-white">{room.name}</h3>
      <p className="text-gray-400">{room.area} m²</p>
    </div>
  );
}
