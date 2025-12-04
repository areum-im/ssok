'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Target, ArrowRight } from 'lucide-react';

export default function TwinCardsSection() {
  return (
    <section className="relative py-24 md:py-32 px-6 md:px-12 bg-[#F8FAFC] overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
      
          <h2
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#1E293B] mb-6"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            당신에게 맞는 방식을 선택하세요
          </h2>
          <p className="text-xl text-[#64748B] max-w-2xl mx-auto">
            역경매와 직접선택, 두 가지 방법 중 원하는 방식으로 이용하세요
          </p>
        </motion.div>

        {/* Twin Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Card 1: 역경매 */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            whileHover={{ y: -8 }}
            className="group relative bg-white rounded-xl shadow-lg overflow-hidden"
          >
            {/* Gradient Border Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1] to-[#818CF8] opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-[2px] rounded-xl">
              <div className="absolute inset-[2px] bg-white rounded-xl" />
            </div>

            <div className="relative p-8 md:p-10">
              {/* Icon */}
              <div className="w-16 h-16 bg-gradient-to-br from-[#6366F1] to-[#818CF8] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Sparkles className="w-8 h-8 text-white" strokeWidth={2} />
              </div>

              {/* Badge */}
              <div className="inline-block px-4 py-1 bg-[#6366F1]/10 rounded-xl mb-4">
                <span
                  className="text-sm text-[#6366F1] font-bold"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  추천
                </span>
              </div>

              {/* Title */}
              <h3
                className="text-3xl font-bold text-[#1E293B] mb-4"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                역경매 방식
              </h3>

              {/* Description */}
              <p className="text-lg text-[#64748B] mb-8 leading-relaxed">
                여러 업체로부터 견적을 받아 비교하고 선택하세요. 
                경쟁을 통해 더 좋은 조건을 찾을 수 있습니다.
              </p>

              {/* Features */}
              <ul className="space-y-4 mb-8">
                {[
                  '다수 업체 견적 비교',
                  '경쟁을 통한 최적 가격',
                  '다양한 선택지 제공',
                  'AI 추천 매칭',
                ].map((feature, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-6 h-6 bg-[#6366F1]/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <div className="w-2 h-2 bg-[#6366F1] rounded-full" />
                    </div>
                    <span className="text-[#1E293B]">{feature}</span>
                  </motion.li>
                ))}
              </ul>

              {/* CTA */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 bg-[#6366F1] text-white rounded-xl font-bold flex items-center justify-center gap-2 group/btn hover:bg-[#5558E3] transition-colors"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                역경매 시작하기
                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
              </motion.button>
            </div>
          </motion.div>

          {/* Card 2: 직접선택 */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            whileHover={{ y: -8 }}
            className="group relative bg-white rounded-xl shadow-lg overflow-hidden"
          >
            {/* Gradient Border Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#64748B] to-[#94A3B8] opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-[2px] rounded-xl">
              <div className="absolute inset-[2px] bg-white rounded-xl" />
            </div>

            <div className="relative p-8 md:p-10">
              {/* Icon */}
              <div className="w-16 h-16 bg-gradient-to-br from-[#64748B] to-[#94A3B8] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Target className="w-8 h-8 text-white" strokeWidth={2} />
              </div>

              {/* Title */}
              <h3
                className="text-3xl font-bold text-[#1E293B] mb-4 mt-9"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                직접선택 방식
              </h3>

              {/* Description */}
              <p className="text-lg text-[#64748B] mb-8 leading-relaxed">
                업체 목록을 직접 둘러보고 원하는 업체를 선택하세요.
                내가 원하는 업체에게 바로 요청할 수 있습니다.
              </p>

              {/* Features */}
              <ul className="space-y-4 mb-8">
                {[
                  '업체 직접 선택',
                  '상세 프로필 확인',
                  '리뷰 & 평점 조회',
                  '빠른 의사결정',
                ].map((feature, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-6 h-6 bg-[#64748B]/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <div className="w-2 h-2 bg-[#64748B] rounded-full" />
                    </div>
                    <span className="text-[#1E293B]">{feature}</span>
                  </motion.li>
                ))}
              </ul>

              {/* CTA */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 bg-[#64748B] text-white rounded-xl font-bold flex items-center justify-center gap-2 group/btn hover:bg-[#475569] transition-colors"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                업체 둘러보기
                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
