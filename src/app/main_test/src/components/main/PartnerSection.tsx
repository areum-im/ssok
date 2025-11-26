'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Shield, Award, ThumbsUp, Users } from 'lucide-react';

// 이사업체 파트너 로고 - 상단 줄 (왼쪽→오른쪽)
const topRowPartners = [
  { name: '삼성이사', color: 'from-blue-600 to-blue-400' },
  { name: '현대이사', color: 'from-slate-700 to-slate-500' },
  { name: '한진이사', color: 'from-red-600 to-orange-500' },
  { name: '경동이사', color: 'from-green-600 to-emerald-400' },
  { name: 'CJ대한통운', color: 'from-red-500 to-pink-400' },
  { name: '로젠이사', color: 'from-purple-600 to-violet-400' },
];

// 이사업체 파트너 로고 - 하단 줄 (오른쪽→왼쪽)
const bottomRowPartners = [
  { name: '용마이사', color: 'from-orange-600 to-amber-400' },
  { name: '포장이사', color: 'from-teal-600 to-cyan-400' },
  { name: '다이렉트이사', color: 'from-indigo-600 to-blue-400' },
  { name: '24시이사', color: 'from-emerald-600 to-green-400' },
  { name: '원룸이사', color: 'from-pink-600 to-rose-400' },
  { name: '탑이사', color: 'from-yellow-600 to-orange-400' },
];

const stats = [
  { icon: Shield, value: '1,000+', label: '검증된 파트너' },
  { icon: Award, value: '98%', label: '고객 만족도' },
  { icon: ThumbsUp, value: '50,000+', label: '누적 이사 건수' },
  { icon: Users, value: '24/7', label: '고객 지원' },
];

export default function PartnerSection() {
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
          <div className="inline-block px-6 py-2 bg-[#6366F1]/10 rounded-xl mb-6">
            <span
              className="text-[#6366F1] font-bold"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              신뢰
            </span>
          </div>
          <h2
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#1E293B] mb-6"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            검증된 전문가와 함께
          </h2>
          <p className="text-xl text-[#64748B] max-w-2xl mx-auto">
            엄격한 심사를 통과한 믿을 수 있는 파트너들이 여러분의 이사를 책임집니다
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20"
        >
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                whileHover={{ y: -5, scale: 1.02 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-xl p-6 text-center shadow-lg"
              >
                <div className="w-12 h-12 bg-[#6366F1]/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-[#6366F1]" strokeWidth={2} />
                </div>
                <div
                  className="text-3xl font-bold text-[#1E293B] mb-2"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {stat.value}
                </div>
                <div className="text-sm text-[#64748B]">{stat.label}</div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Partner Logos - Infinite Scroll (Two Rows) */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative space-y-8"
        >
          {/* Top Row - Left to Right */}
          <div className="py-8 overflow-hidden relative">
            {/* Gradient Overlays */}
            <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#F8FAFC] to-transparent z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#F8FAFC] to-transparent z-10" />

            {/* Scrolling Container - Left to Right */}
            <div className="flex animate-scroll-right">
              {/* First Set */}
              {topRowPartners.map((partner, index) => (
                <div
                  key={`top-first-${index}`}
                  className="flex-shrink-0 w-48 mx-6"
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                    className={`h-24 bg-gradient-to-br ${partner.color} rounded-xl flex items-center justify-center shadow-md`}
                  >
                    <span
                      className="text-white font-bold text-xl"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {partner.name}
                    </span>
                  </motion.div>
                </div>
              ))}
              
              {/* Second Set (Duplicate for seamless loop) */}
              {topRowPartners.map((partner, index) => (
                <div
                  key={`top-second-${index}`}
                  className="flex-shrink-0 w-48 mx-6"
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                    className={`h-24 bg-gradient-to-br ${partner.color} rounded-xl flex items-center justify-center shadow-md`}
                  >
                    <span
                      className="text-white font-bold text-xl"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {partner.name}
                    </span>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Row - Right to Left */}
          <div className="py-8 overflow-hidden relative">
            {/* Gradient Overlays */}
            <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#F8FAFC] to-transparent z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#F8FAFC] to-transparent z-10" />

            {/* Scrolling Container - Right to Left */}
            <div className="flex animate-scroll-left">
              {/* First Set */}
              {bottomRowPartners.map((partner, index) => (
                <div
                  key={`bottom-first-${index}`}
                  className="flex-shrink-0 w-48 mx-6"
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                    className={`h-24 bg-gradient-to-br ${partner.color} rounded-xl flex items-center justify-center shadow-md`}
                  >
                    <span
                      className="text-white font-bold text-xl"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {partner.name}
                    </span>
                  </motion.div>
                </div>
              ))}
              
              {/* Second Set (Duplicate for seamless loop) */}
              {bottomRowPartners.map((partner, index) => (
                <div
                  key={`bottom-second-${index}`}
                  className="flex-shrink-0 w-48 mx-6"
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                    className={`h-24 bg-gradient-to-br ${partner.color} rounded-xl flex items-center justify-center shadow-md`}
                  >
                    <span
                      className="text-white font-bold text-xl"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {partner.name}
                    </span>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-center mt-16"
        >
          <p className="text-[#64748B] mb-6">
            더 많은 검증된 파트너들이 여러분을 기다립니다
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 bg-[#6366F1] text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:bg-[#5558E3] transition-all"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            파트너 전체보기
          </motion.button>
        </motion.div>
      </div>

      {/* Add animation keyframes */}
      <style jsx>{`
        @keyframes scroll-left {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-scroll-left {
          animation: scroll-left 30s linear infinite;
        }
        .animate-scroll-left:hover {
          animation-play-state: paused;
        }

        @keyframes scroll-right {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0);
          }
        }
        .animate-scroll-right {
          animation: scroll-right 30s linear infinite;
        }
        .animate-scroll-right:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}