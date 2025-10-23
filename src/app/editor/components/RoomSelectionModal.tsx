
// src/app/editor/components/RoomSelectionModal.tsx
'use client';

import React from 'react';
import RoomCard, { RoomData } from './RoomCard';

// [백엔드 연동] TODO: 실제 추천 매물 데이터를 API로 받아와야 합니다.
const MOCK_ROOMS: RoomData[] = [
  {
    id: 'room-1',
    name: '역삼동 원룸',
    imageUrl: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=300&h=200&fit=crop',
    deposit: 10000000,
    rent: 800000,
    distance: 1.2,
    dimensions: { width: 4, depth: 5, height: 2.8 },
  },
  {
    id: 'room-2',
    name: '서초동 오피스텔',
    imageUrl: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=300&h=200&fit=crop',
    deposit: 20000000,
    rent: 1200000,
    distance: 2.5,
    dimensions: { width: 5, depth: 6, height: 3.0 },
  },
            {
              id: 'room-3',
              name: '논현동 빌라',
              imageUrl: '/images/journey/go.png', // [수정] 404 오류 해결을 위해 로컬 이미지로 대체
              deposit: 5000000,
              rent: 650000,
              distance: 0.8,
              dimensions: { width: 3.5, depth: 4.5, height: 2.5 },
            },];

interface RoomSelectionModalProps {
  onSelectRoom: (dimensions: RoomData['dimensions']) => void;
}

export default function RoomSelectionModal({ onSelectRoom }: RoomSelectionModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-4xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">방 선택하기</h1>
          <p className="text-lg text-gray-300">배치를 시작할 방을 선택해주세요.</p>
        </div>

        {/* 방 카드 목록 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_ROOMS.map((room) => (
            <RoomCard key={room.id} room={room} onSelect={onSelectRoom} />
          ))}
        </div>

        {/* 추가 기능 버튼 */}
        <div className="text-center mt-10 flex justify-center gap-4">
          <button className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors">
            다른 방 더보기
          </button>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors">
            상세 필터
          </button>
        </div>
      </div>
    </div>
  );
}
