'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import room3D from 'figma:asset/82a978e7f259e2f204171d195c7176dc61f02e44.png';

// 레이아웃 2: 중앙정렬 + 영상 배경
export default function HeroLayout2() {
  const sectionRef = useRef<HTMLElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Parallax effects
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#F8FAFC]"
    >
      {/* Video Background */}
      <div className="absolute inset-0 w-full h-full">
        {/* Video Element */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="https://cdn.coverr.co/videos/coverr-abstract-geometric-shapes-floating-in-space-8194/1080p.mp4" type="video/mp4" />
        </video>
        
        {/* Gradient Overlay - 영상 위에 그라디언트 */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#F8FAFC]/95 via-[#F8FAFC]/85 to-[#F8FAFC]/95" />
        
        {/* Color Overlay - 보라빛 톤 추가 */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1]/5 via-transparent to-[#8B5CF6]/5" />

        {/* 은은한 메쉬 그라디언트 추가 */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
            x: [-50, 50, -50],
            y: [-30, 30, -30],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-1/4 -left-1/4 w-[800px] h-[800px] bg-gradient-to-br from-[#6366F1]/8 to-transparent rounded-full blur-3xl"
        />
        
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
            x: [50, -50, 50],
            y: [30, -30, 30],
          }}
          transition={{
            duration: 35,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -bottom-1/4 -right-1/4 w-[800px] h-[800px] bg-gradient-to-tl from-[#8B5CF6]/8 to-transparent rounded-full blur-3xl"
        />
      </div>

      <div className="relative h-full max-w-[1400px] mx-auto px-6 md:px-12 pt-32 md:pt-40 pb-24 md:pb-32">
        
        {/* 중앙정렬 레이아웃 */}
        <div className="flex flex-col items-center text-center min-h-[75vh] md:min-h-[85vh] justify-center space-y-8 md:space-y-12">
          
          {/* Content - 중앙정렬 */}
          <motion.div
            style={{ y: contentY, opacity }}
            className="z-10 max-w-5xl space-y-6 md:space-y-8"
          >
           
            {/* 메인 카피 - GmarketSans Bold, 아주 크게 */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 
                className="text-3xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-[#1E293B] leading-[1.2] md:leading-[1.1] tracking-tight mb-4 px-4 md:px-0"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <motion.span
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                  className="block"
                >
                  내 마음에 쏙 드는 공간,
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.8 }}
                  className="block"
                >
                  견적까지 한 번에 {' '}
                  <span className="text-[#6366F1]">쏙(SSoK)</span>
                </motion.span>
              </h1>
            </motion.div>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1 }}
              className="text-lg md:text-xl lg:text-2xl text-[#64748B] max-w-2xl mx-auto leading-relaxed"
            >
              사진 한 장이면 AI가 3초 만에 3D 도면을 생성합니다.
              <br />
              전문 이사 업체에서 정확한 견적을 받아보세요.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.2 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4 px-4 md:px-0"
            >
              <motion.button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'floor-plan' } }));
                }}
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: '0 20px 40px rgba(99, 102, 241, 0.3)'
                }}
                whileTap={{ scale: 0.98 }}
                className="group w-full sm:w-auto px-8 md:px-10 py-4 md:py-5 bg-[#6366F1] text-white rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <span>3D 도면 만들기</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>

              <motion.button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'quote-request' } }));
                }}
                whileHover={{ 
                  scale: 1.05,
                  borderColor: '#6366F1'
                }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto px-8 md:px-10 py-4 md:py-5 bg-white text-[#1E293B] rounded-xl border-2 border-[#E2E8F0] hover:border-[#6366F1] transition-all"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                견적 요청하기
              </motion.button>
            </motion.div>
          </motion.div>

          {/* 메인 비주얼 - 3D 방 도면 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-3xl"
          >
            {/* Floating Animation */}
            <motion.div
              animate={{ 
                y: [0, -20, 0],
              }}
              transition={{ 
                duration: 4, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="relative"
            >
              {/* 3D Room Image - 누끼 */}
              <img
                src={room3D}
                alt="3D Isometric Room"
                className="w-full h-auto drop-shadow-2xl relative z-10"
              />

              {/* Realistic Shadow - 3D effect */}
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  opacity: [0.3, 0.2, 0.3]
                }}
                transition={{ 
                  duration: 4, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[70%] h-[80px] bg-[#6366F1]/20 rounded-full blur-3xl"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
        style={{ opacity }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20"
      >
        <motion.div
          animate={{ y: [0, 12, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-6 h-10 rounded-xl border-2 border-[#6366F1]/30 flex items-start justify-center p-2"
        >
          <motion.div className="w-1.5 h-1.5 bg-[#6366F1] rounded-xl" />
        </motion.div>
        <p className="text-xs text-[#64748B] text-center mt-2">스크롤</p>
      </motion.div>
    </section>
  );
}