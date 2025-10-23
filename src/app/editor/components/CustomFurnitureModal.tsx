
// src/app/editor/components/CustomFurnitureModal.tsx
'use client';

import React, { useState } from 'react';

export interface CustomFurnitureData {
  name: string;
  width: number;
  depth: number;
  height: number;
}

interface CustomFurnitureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: CustomFurnitureData) => void;
}

export default function CustomFurnitureModal({ isOpen, onClose, onAdd }: CustomFurnitureModalProps) {
  const [name, setName] = useState('');
  const [width, setWidth] = useState(150);
  const [depth, setDepth] = useState(200);
  const [height, setHeight] = useState(40);

  if (!isOpen) return null;

  const handleAdd = () => {
    if (!name.trim()) {
      alert('가구 이름을 입력해주세요.');
      return;
    }
    onAdd({ name, width, depth, height });
    // Reset form
    setName('');
    setWidth(150);
    setDepth(200);
    setHeight(40);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg p-8 bg-gray-800 rounded-lg shadow-lg text-white">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">내 가구 추가하기</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-8">
          {/* Left side: Inputs */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">가구 이름</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 안방 침대"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">크기 (cm 단위로 입력)</label>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 text-center text-gray-400 font-mono">W</span>
                  <input
                    type="number" min="0"
                    value={width}
                    onChange={(e) => setWidth(parseFloat(e.target.value) || 0)}
                    placeholder="가로"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-6 text-center text-gray-400 font-mono">D</span>
                  <input
                    type="number" min="0"
                    value={depth}
                    onChange={(e) => setDepth(parseFloat(e.target.value) || 0)}
                    placeholder="세로"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-6 text-center text-gray-400 font-mono">H</span>
                  <input
                    type="number" min="0"
                    value={height}
                    onChange={(e) => setHeight(parseFloat(e.target.value) || 0)}
                    placeholder="높이"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right side: Visual Aid */}
          <div className="flex flex-col items-center justify-center bg-gray-900/50 rounded-lg p-4">
            <svg width="120" height="120" viewBox="0 0 150 150" className="text-gray-400">
              <path d="M25 50 L 25 110 L 85 110 L 85 50 L 25 50 Z" fill="none" stroke="currentColor" strokeWidth="2"/>
              <path d="M25 50 L 65 20 L 125 20 L 85 50 Z" fill="none" stroke="currentColor" strokeWidth="2"/>
              <path d="M125 20 L 125 80 L 85 110 L 85 50 Z" fill="none" stroke="currentColor" strokeWidth="2"/>
              {/* Width Arrow */}
              <path d="M20 115 L 90 115" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#arrowhead)"/>
              <text x="55" y="130" textAnchor="middle" fill="currentColor" fontSize="12">W</text>
              {/* Depth Arrow */}
              <path d="M130 15 L 130 85" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#arrowhead)"/>
              <text x="140" y="50" textAnchor="middle" fill="currentColor" fontSize="12">D</text>
              {/* Height Arrow */}
              <path d="M20 45 L 20 115" stroke="currentColor" strokeWidth="1.5" markerStart="url(#arrowhead)" markerEnd="url(#arrowhead)"/>
               <text x="10" y="80" textAnchor="middle" fill="currentColor" fontSize="12">H</text>
              <defs>
                <marker id="arrowhead" markerWidth="5" markerHeight="3.5" refX="0" refY="1.75" orient="auto">
                  <polygon points="0 0, 5 1.75, 0 3.5" fill="currentColor"/>
                </marker>
              </defs>
            </svg>
            <p className="text-xs text-gray-500 mt-2">가구의 가장 긴 부분을 기준으로<br/>가로, 세로, 높이를 입력하세요.</p>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-4">
          <button 
            onClick={onClose} 
            className="px-4 py-2 bg-gray-600 rounded-lg hover:bg-gray-500 transition-colors"
          >
            취소
          </button>
          <button 
            onClick={handleAdd} 
            className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            추가하기
          </button>
        </div>
      </div>
    </div>
  );
}
