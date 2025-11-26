'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { User, Briefcase, Zap } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import personalUserImage from 'figma:asset/e66040636947880cc5b632f158a59d8d071ebe13.png';

const features = [
  {
    icon: User,
    title: '개인 사용자',
    subtitle: '누구나 쉽게',
    description: '복잡한 이사 계획을 AI가 자동으로 최적화합니다.\n3D 공간에서 가구를 배치하고 실시간으로 확인하세요.',
    benefits: ['직관적인 3D 배치', 'AI 최적화 제안', '실시간 견적 비교'],
    align: 'left',
    image: personalUserImage,
  },
  {
    icon: Briefcase,
    title: '파트너 업체',
    subtitle: '효율적인 업무',
    description: '정확한 2D 도면과 상세 정보를 받아 신속하게\n견적을 제출하세요. 검증된 고객과 매칭됩니다.',
    benefits: ['정확한 도면 제공', '신속한 견적 제출', '검증된 고객 매칭'],
    align: 'right',
    image: 'https://images.unsplash.com/photo-1633155565182-16c06ed45ec5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpbmclMjB0cnVjayUyMHNlcnZpY2V8ZW58MXx8fHwxNzYzOTc5MzkwfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    icon: Zap,
    title: 'SSoK 플랫폼',
    subtitle: '스마트한 연결',
    description: 'AI 기술로 사용자와 업체를 최적으로 연결합니다.\n투명하고 공정한 거래 환경을 제공합니다.',
    benefits: ['AI 기반 매칭', '투명한 거래', '안전한 결제'],
    align: 'left',
    image: 'https://images.unsplash.com/photo-1758519288905-38b7b00c1023?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGhhbmRzaGFrZSUyMGFncmVlbWVudCUyMG1lZXRpbmd8ZW58MXx8fHwxNzY0MDcwMzMwfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
];

export default function ZigzagSection() {
  return (
    <section className="relative py-24 md:py-32 px-6 md:px-12 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <h2
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#1E293B] mb-6"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            모두를 위한 플랫폼
          </h2>
          <p className="text-xl text-[#64748B] max-w-2xl mx-auto">
            개인, 업체, 플랫폼 모두가 만족하는 새로운 이사 생태계
          </p>
        </motion.div>

        {/* Zigzag Features */}
        <div className="space-y-24 md:space-y-32">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const isLeft = feature.align === 'left';

            return (
              <ZigzagItem 
                key={index} 
                feature={feature} 
                Icon={Icon} 
                isLeft={isLeft} 
                index={index} 
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ZigzagItem({ feature, Icon, isLeft, index }: { 
  feature: typeof features[0]; 
  Icon: any; 
  isLeft: boolean; 
  index: number;
}) {
  const itemRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: itemRef,
    offset: ['start end', 'end start'],
  });

  // Masking Reveal effect - clip-path animation
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.3, 0.7, 1],
    [
      'inset(0% 100% 0% 0%)', // Start hidden from right
      'inset(0% 0% 0% 0%)',   // Fully revealed
      'inset(0% 0% 0% 0%)',   // Stay revealed
      'inset(0% 0% 0% 100%)', // Hide to left
    ]
  );

  // Scale effect for depth
  const scale = useTransform(
    scrollYProgress,
    [0, 0.3, 0.7, 1],
    [0.8, 1, 1, 0.9]
  );

  // Opacity effect
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.8, 1],
    [0, 1, 1, 0]
  );

  return (
    <motion.div
      ref={itemRef}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: false, margin: '-100px' }}
      transition={{ duration: 0.3 }}
      className={`flex flex-col ${
        isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
      } items-center gap-8 md:gap-16 lg:gap-20`}
    >
      {/* Image Card with Masking Reveal */}
      <div className="w-full md:w-[55%] lg:w-[58%]">
        <motion.div
          style={{ 
            clipPath,
            scale,
            opacity 
          }}
          whileHover={{ scale: 1.02, rotate: isLeft ? -1 : 1 }}
          transition={{ duration: 0.3 }}
          className="relative rounded-xl overflow-hidden shadow-2xl"
        >
          <div className="aspect-[4/3] relative">
            <ImageWithFallback
              src={feature.image}
              alt={feature.title}
              className="w-full h-full object-cover"
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1]/20 to-transparent" />
          </div>
        </motion.div>
      </div>

      {/* Content */}
      <motion.div 
        className="w-full md:w-[45%] lg:w-[42%]"
        initial={{ opacity: 0, x: isLeft ? -30 : 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        <div className="text-left">
          <p
            className="text-[#6366F1] font-bold mb-2"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            {feature.subtitle}
          </p>
          <h3
            className="text-3xl md:text-4xl font-bold text-[#1E293B] mb-4"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            {feature.title}
          </h3>
          <p className="text-lg text-[#64748B] mb-8 leading-relaxed whitespace-pre-line">
            {feature.description}
          </p>

          {/* Benefits */}
          <div className="space-y-3 flex flex-col items-start">
            {feature.benefits.map((benefit, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 * i }}
                className="flex items-center gap-3"
              >
                <div className="w-2 h-2 bg-[#6366F1] rounded-full" />
                <span className="text-[#1E293B]">{benefit}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}