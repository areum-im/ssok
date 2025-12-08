'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, PenTool, Camera, Sparkles } from 'lucide-react';
import { useRouter } from "next/navigation";
import EditorModal from '@/app/editor/components/common/EditorModal';
import EditorText from '@/app/editor/components/common/EditorText';
import EditorButton from '@/app/editor/components/common/EditorButton';
import { CARD_HOVER } from '@/app/editor/constants/editorAnimations';

interface FloorPlanStartProps {
  onSelectOption: (option: 'search' | 'draw' | 'ai-scan') => void;
}

export default function FloorPlanStart({ onSelectOption }: FloorPlanStartProps) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(true);

  const options = [
    {
      id: 'search',
      title: '주소 검색',
      description: '주소나 건물명을 검색하여 완성된 도면을 불러오세요',
      icon: Search,
      gradient: 'from-blue-500 to-indigo-600',
      badge: 'Demo',
      example: '예: 도로명 주소, 건물명',
    },
    {
      id: 'ai-scan',
      title: 'AI 파노라마 스캔',
      description: '사진을 업로드하면 AI가 자동으로 도면을 생성합니다',
      icon: Camera,
      gradient: 'from-purple-500 to-pink-600',
      badge: 'AI 추천',
      example: '사진 → AI 변환',
    },
    {
      id: 'draw',
      title: '빈 화면 그리기',
      description: '처음부터 직접 도면을 그려보세요',
      icon: PenTool,
      gradient: 'from-orange-500 to-red-600',
      badge: null,
      example: '수동 작업',
    },
  ];

  return (
    <div className="relative min-h-screen pt-20">
      {/* Background Grid with Blur */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[#F8FAFC]">
          {/* Grid Pattern */}
          <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#6366F1" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>

          {/* Blur Overlay */}
          <div className="absolute inset-0 backdrop-blur-[2px] bg-white/30" />
        </div>
      </div>

      {/* 3-Way Modal */}
      <EditorModal
        show={showModal}
        onClose={() => setShowModal(false)}
        size="xl"
        headerGradient={true}
        headerIcon={<Sparkles className="w-12 h-12" />}
        title="이사 갈 집의 도면을 찾아볼까요?"
        subtitle="원하시는 방법으로 시작하세요"
      >
        <div className="grid md:grid-cols-3 gap-5">
          {options.map((option, index) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              {...CARD_HOVER}
              onClick={() => {
                setShowModal(false);
                onSelectOption(option.id as any);
              }}
              className="relative bg-gradient-to-br from-[#F8FAFC] to-white border-2 border-[#E2E8F0] rounded-xl p-6 cursor-pointer hover:border-[#6366F1] hover:shadow-xl transition-all group"
            >
              {/* Badge */}
              {option.badge && (
                <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs text-white ${option.badge === 'AI 추천'
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                    : 'bg-gradient-to-r from-blue-500 to-indigo-500'
                  }`}
                >
                  <EditorText variant="caption" as="span" className="text-white">
                    {option.badge}
                  </EditorText>
                </div>
              )}

              {/* Icon */}
              <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${option.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <option.icon className="w-8 h-8 text-white" />
              </div>

              {/* Title */}
              <EditorText variant="h3" color="primary" className="mb-2 group-hover:text-[#6366F1] transition-colors">
                {option.title}
              </EditorText>

              {/* Description */}
              <EditorText variant="caption" color="secondary" className="mb-3">
                {option.description}
              </EditorText>

              {/* Example */}
              <div className="flex items-center gap-2 text-xs text-[#6366F1] bg-[#6366F1]/10 px-3 py-1.5 rounded-lg w-fit">
                <EditorText variant="caption" as="span" className="text-[#6366F1]">
                  {option.example}
                </EditorText>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Helper Text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 p-4 bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl"
        >
          <EditorText variant="caption" color="secondary" className="text-center">
            💡 <strong>AI 파노라마 스캔</strong>을 추천합니다! 사진만 찍으면 자동으로 도면이 생성됩니다.
          </EditorText>
        </motion.div>
      </EditorModal>

      {/* Background Content (visible when modal is closed) */}
      {!showModal && (
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <EditorButton
              variant="primary"
              size="large"
              onClick={() => setShowModal(true)}
            >
              다시 선택하기
            </EditorButton>
          </motion.div>
        </div>
      )}
    </div>
  );
}