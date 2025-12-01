'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Upload, PenTool, Camera, Sparkles, X } from 'lucide-react';

interface FloorPlanStartProps {
  onSelectOption: (option: 'search' | 'upload' | 'draw' | 'ai-scan') => void;
}

export default function FloorPlanStart({ onSelectOption }: FloorPlanStartProps) {
  const [showModal, setShowModal] = useState(true);

  const options = [
    {
      id: 'search',
      title: '도면 검색',
      description: '주소나 건물명을 검색하여 완성된 도면을 불러오세요',
      icon: Search,
      gradient: 'from-blue-500 to-indigo-600',
      badge: 'Demo',
      example: '예: 반포자이',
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
      id: 'upload',
      title: '이미지 업로드',
      description: '보유하신 도면 이미지를 업로드하여 시작하세요',
      icon: Upload,
      gradient: 'from-green-500 to-teal-600',
      badge: null,
      example: 'PDF, JPG, PNG',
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
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#6366F1" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
          
          {/* Blur Overlay */}
          <div className="absolute inset-0 backdrop-blur-[2px] bg-white/30" />
        </div>
      </div>

      {/* 3-Way Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
            >
              {/* Modal Header */}
              <div className="relative bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] p-8 text-white">
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowModal(false)}
                  className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-xl transition-colors"
                >
                  <X className="w-6 h-6" />
                </motion.button>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-center"
                >
                  <Sparkles className="w-12 h-12 mx-auto mb-4" />
                  <h2 
                    className="text-3xl mb-3"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    이사 갈 집의 도면을 찾아볼까요?
                  </h2>
                  <p 
                    className="text-white/90"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    원하시는 방법으로 시작하세요
                  </p>
                </motion.div>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                <div className="grid md:grid-cols-2 gap-4">
                  {options.map((option, index) => (
                    <motion.div
                      key={option.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      onClick={() => {
                        setShowModal(false);
                        onSelectOption(option.id as any);
                      }}
                      className="relative bg-gradient-to-br from-[#F8FAFC] to-white border-2 border-[#E2E8F0] rounded-xl p-6 cursor-pointer hover:border-[#6366F1] hover:shadow-lg transition-all group"
                    >
                      {/* Badge */}
                      {option.badge && (
                        <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs text-white ${
                          option.badge === 'AI 추천' 
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                            : 'bg-gradient-to-r from-blue-500 to-indigo-500'
                        }`}
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {option.badge}
                        </div>
                      )}

                      {/* Icon */}
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${option.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <option.icon className="w-7 h-7 text-white" />
                      </div>

                      {/* Title */}
                      <h3 
                        className="text-[#1E293B] mb-2 group-hover:text-[#6366F1] transition-colors"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {option.title}
                      </h3>

                      {/* Description */}
                      <p 
                        className="text-[#64748B] text-sm mb-3"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {option.description}
                      </p>

                      {/* Example */}
                      <div className="flex items-center gap-2 text-xs text-[#6366F1] bg-[#6366F1]/10 px-3 py-1.5 rounded-lg w-fit">
                        <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                          {option.example}
                        </span>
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
                  <p 
                    className="text-[#64748B] text-sm text-center"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    💡 <strong>AI 파노라마 스캔</strong>을 추천합니다! 사진만 찍으면 자동으로 도면이 생성됩니다.
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Content (visible when modal is closed) */}
      {!showModal && (
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all shadow-lg"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              다시 선택하기
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
