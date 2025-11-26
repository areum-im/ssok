'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import emptyRoomImage from 'figma:asset/4a4d261ab7941c11b261c32320122c6d0bae8362.png';
import furnishedRoomImage from 'figma:asset/cabf6d0ffed6a2931325e14252e58ff05755d835.png';
import sliderHandleImage from 'figma:asset/d626aa4eba16db7254e0ccc846f1bab66f5f3a22.png';

export default function FeatureShowcaseSection() {
  const [sliderValue, setSliderValue] = useState(50);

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
            2D에서 3D로,
            <br />
            새로운 차원의 이사 경험
          </h2>
          <p className="text-xl text-[#64748B] max-w-2xl mx-auto">
            평면 도면을 입체 공간으로 변환하는 SSoK의 AI 기술을 직접 확인해보세요
          </p>
        </motion.div>

        {/* Before/After Slider */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative max-w-5xl mx-auto"
        >
          <div className="relative bg-white rounded-xl shadow-2xl overflow-hidden aspect-[16/10]">
            {/* Before (Empty Room) - 배경 */}
            <div className="absolute inset-0">
              <ImageWithFallback
                src={emptyRoomImage}
                alt="빈 방"
                className="w-full h-full object-cover"
              />
            </div>

            {/* After (Furnished Room) - 슬라이더로 보이는 부분 */}
            <motion.div
              className="absolute inset-0"
              style={{
                clipPath: `inset(0 ${100 - sliderValue}% 0 0)`,
              }}
            >
              <ImageWithFallback
                src={furnishedRoomImage}
                alt="가구가 채워진 방"
                className="w-full h-full object-cover"
              />
            </motion.div>

            {/* Slider Handle */}
            <div
              className="absolute top-0 bottom-0 flex items-center justify-center cursor-ew-resize z-10"
              style={{ left: `${sliderValue}%`, transform: 'translateX(-50%)' }}
            >
              <ImageWithFallback
                src={sliderHandleImage}
                alt="슬라이더"
                className="h-full w-auto object-contain"
                style={{ minHeight: '100%' }}
              />
            </div>

            {/* Invisible Slider Input */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderValue}
              onChange={(e) => setSliderValue(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />

            {/* Labels */}
            <div className="absolute bottom-8 left-8 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl">
              <span
                className="text-sm font-bold text-[#64748B]"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                Before: 빈 방
              </span>
            </div>
            <div className="absolute bottom-8 right-8 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl">
              <span
                className="text-sm font-bold text-[#6366F1]"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                After: 가구 배치 완료
              </span>
            </div>
          </div>

          {/* Instruction */}
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-center text-[#64748B] mt-6"
          >
            슬라이더를 좌우로 드래그하여 변화를 확인해보세요
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}