
// src/app/editor/components/RoomCard.tsx
'use client';

import React from 'react';

// [백엔드 연동] TODO: 실제 방 데이터 타입 정의 필요
export interface RoomData {
  id: string;
  name: string;
  imageUrl: string;
  deposit: number;
  rent: number;
  distance: number; // km 단위
  dimensions: {
    width: number;
    depth: number;
    height: number;
  };
}

interface RoomCardProps {
  room: RoomData;
  onSelect: (dimensions: RoomData['dimensions']) => void;
}

export default function RoomCard({ room, onSelect }: RoomCardProps) {
  // 평수 계산 (1평 = 3.305785 m^2)
  const pyeong = (room.dimensions.width * room.dimensions.depth) / 3.305785;

  return (
    <div
      onClick={() => onSelect(room.dimensions)}
      className="bg-gray-800 rounded-lg overflow-hidden cursor-pointer transform hover:scale-105 transition-transform duration-300 ease-in-out shadow-lg"
    >
      <div className="w-full h-40 bg-gray-600 bg-cover bg-center" style={{ backgroundImage: `url(${room.imageUrl})` }}>
        {/* 이미지가 여기에 표시됩니다 */}
      </div>
      <div className="p-4 text-white">
        <h3 className="text-lg font-bold">{room.name} <span className="text-base font-medium text-gray-300">(약 {pyeong.toFixed(1)}평)</span></h3>
        <p className="text-sm text-gray-400 mt-1">
          보증금 {room.deposit.toLocaleString()} / 월세 {room.rent.toLocaleString()}
        </p>
        <p className="text-sm text-gray-400">
          현재 위치에서 {room.distance}km
        </p>
        <p className="text-xs text-gray-500 mt-2">
          (W: {room.dimensions.width}m, D: {room.dimensions.depth}m, H: {room.dimensions.height}m)
        </p>
      </div>
    </div>
  );
}
