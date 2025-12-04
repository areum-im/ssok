'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Box,
  Sofa,
  Bed,
  Refrigerator,
  WashingMachine,
  Armchair,
  Tv,
  Check,
  Loader2,
  Package,
  X,
} from 'lucide-react';

interface FurnitureOption {
  id: string;
  name: string;
  category: string;
  icon: any;
  color: string;
  size: string;
}

interface FurnitureSelectionProps {
  onBack: () => void;
}

// 큰 짐 위주 간단한 옵션
const mainFurniture: FurnitureOption[] = [
  { id: '1', name: '침대', category: '침실', icon: Bed, color: '#EC4899', size: '1.2' },
  { id: '2', name: '소파', category: '거실', icon: Sofa, color: '#3B82F6', size: '0.8' },
  { id: '3', name: '냉장고', category: '주방', icon: Box, color: '#10B981', size: '0.8' },
  { id: '4', name: '세탁기', category: '기타', icon: Box, color: '#8B5CF6', size: '0.5' },
  { id: '5', name: '책상', category: '서재', icon: Box, color: '#6366F1', size: '0.4' },
  { id: '6', name: '장롱', category: '침실', icon: Box, color: '#64748B', size: '1.5' },
  { id: '7', name: 'TV', category: '거실', icon: Tv, color: '#8B5CF6', size: '0.3' },
  { id: '8', name: '식탁', category: '주방', icon: Box, color: '#14B8A6', size: '0.6' },
  { id: '9', name: '의자', category: '기타', icon: Armchair, color: '#F59E0B', size: '0.2' },
];

export default function FurnitureSelection({ onBack }: FurnitureSelectionProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleItem = (id: string) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleComplete = () => {
    const selected = mainFurniture.filter(item => selectedIds.has(item.id));
    console.log('Selected furniture:', selected);
    alert(`${selected.length}개의 가구를 선택했습니다.`);
    // Here you would typically navigate to the next step, e.g., the editor
  };

  return (
    <div
      className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-8 mx-auto my-12"
    >
        {/* Close Button */}
        <button
          onClick={onBack}
          className="absolute top-4 right-4 w-10 h-10 bg-[#F8FAFC] rounded-xl flex items-center justify-center hover:bg-[#E2E8F0] transition-colors"
        >
          <X className="w-5 h-5 text-[#64748B]" />
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center"
          >
            <Loader2 className="w-8 h-8 text-white" />
          </motion.div>
          <h2 
            className="text-2xl text-[#1E293B] mb-2"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            도면 생성 중...
          </h2>
          <p 
            className="text-[#64748B] mb-6"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            가져가시는 큰 짐을 선택해주세요! (다중선택)
          </p>
        </div>

        {/* Furniture Grid */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {mainFurniture.map((item) => {
            const isSelected = selectedIds.has(item.id);
            const Icon = item.icon;

            return (
              <motion.button
                key={item.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleItem(item.id)}
                className={`relative p-5 rounded-xl border-2 transition-all ${
                  isSelected
                    ? 'bg-[#6366F1] border-[#6366F1] shadow-lg'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#6366F1]'
                }`}
              >
                {/* Checkmark */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center"
                  >
                    <Check className="w-4 h-4 text-[#6366F1]" />
                  </motion.div>
                )}

                {/* Icon */}
                <div 
                  className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-2 ${
                    isSelected ? 'bg-white/20' : ''
                  }`}
                  style={{ backgroundColor: isSelected ? 'transparent' : `${item.color}20` }}
                >
                  <Icon 
                    className="w-6 h-6" 
                    style={{ color: isSelected ? 'white' : item.color }} 
                  />
                </div>

                {/* Name */}
                <p 
                  className={`text-sm ${isSelected ? 'text-white' : 'text-[#1E293B]'}`}
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {item.name}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Count */}
        <div className="flex items-center justify-center gap-2 mb-6 p-3 bg-[#F8FAFC] rounded-xl">
          <Package className="w-5 h-5 text-[#6366F1]" />
          <span 
            className="text-[#64748B]"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            선택한 항목: <strong className="text-[#6366F1]">{selectedIds.size}개</strong>
          </span>
        </div>

        {/* Complete Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleComplete}
          className="w-full py-4 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all shadow-lg"
          style={{ fontFamily: 'GmarketSans, sans-serif' }}
        >
          {selectedIds.size === 0 ? '건너뛰기' : '선택 완료'}
        </motion.button>
      </div>
  );
}