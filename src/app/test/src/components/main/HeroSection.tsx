'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ImageWithFallback } from '../figma/ImageWithFallback';

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // 스크롤 시 텍스트는 blur + opacity 0
  const textOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const textBlur = useTransform(scrollYProgress, [0, 0.5], [0, 10]);
  const textY = useTransform(scrollYProgress, [0, 0.5], [0, -100]);

  // 배경 이미지는 scale down
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 0.8]);
  const imageOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.3]);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden flex items-center justify-center"
    >
      {/* Background 3D Space Image */}
      <motion.div
        style={{ scale: imageScale, opacity: imageOpacity }}
        className="absolute inset-0 w-full h-full"
      >
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1663063036902-df7d871b39a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpc29tZXRyaWMlMjByb29tJTIwZGVzaWdufGVufDF8fHx8MTc2MzUzNTM1OHww&ixlib=rb-4.1.0&q=80&w=1080"
          alt="3D Room Space"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
      </motion.div>

      {/* Hero Text */}
      <motion.div
        style={{
          opacity: textOpacity,
          filter: textBlur.get() !== undefined ? `blur(${textBlur.get()}px)` : 'blur(0px)',
          y: textY,
        }}
        className="relative z-10 text-center px-4"
      >
        <motion.h1
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="text-6xl md:text-8xl lg:text-9xl font-bold text-white mb-6 leading-tight"
          style={{ fontFamily: 'GmarketSans, sans-serif' }}
        >
          사진 한 장으로
          <br />
          끝내는 이사
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="text-xl md:text-2xl text-white/90 mb-12"
        >
          AI가 3초 만에 3D 도면을 그려드립니다
        </motion.p>

        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-10 py-5 bg-[#6366F1] text-white rounded-2xl text-xl font-bold shadow-2xl hover:shadow-[#6366F1]/50 transition-all"
        >
          지금 시작하기
        </motion.button>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20"
      >
        <motion.div
          animate={{ y: [0, 12, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-6 h-10 rounded-full border-2 border-white/50 flex items-start justify-center p-2"
        >
          <motion.div className="w-1.5 h-1.5 bg-white rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
}
