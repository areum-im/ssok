'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll } from 'motion/react';
import { Upload, Sparkles, MessageSquare } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';

const steps = [
  {
    icon: Upload,
    number: '01',
    title: '사진 업로드',
    description: '방 사진을 업로드하면 AI가 자동으로 분석합니다',
    details: [
      '이미지 또는 PDF 파일 지원',
      'AI 자동 공간 인식',
      '실시간 변환 프로세스',
    ],
    image: 'https://images.unsplash.com/photo-1721244653580-79577d2822a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmbG9vciUyMHBsYW4lMjBibHVlcHJpbnR8ZW58MXx8fHwxNzY0MDA5NTY5fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    icon: Sparkles,
    number: '02',
    title: '3D 공간 배치',
    description: '입체 공간에서 가구를 자유롭게 배치하고 최적화하세요',
    details: [
      '직관적인 드래그 앤 드롭',
      'AI 배치 추천',
      '실시간 3D 미리보기',
    ],
    image: 'https://images.unsplash.com/photo-1634382653568-8271aa4956fb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHwzRCUyMGludGVyaW9yJTIwZGVzaWdufGVufDF8fHx8MTc2NDA2OTEzOHww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    icon: MessageSquare,
    number: '03',
    title: '견적 요청 & 선택',
    description: '여러 업체의 견적을 받고 최적의 파트너를 선택하세요',
    details: [
      '다수 업체 동시 견적',
      '실시간 비교 분석',
      '안전한 결제 시스템',
    ],
    image: 'https://images.unsplash.com/photo-1698047681820-f26b00b6c639?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMG1lZXRpbmclMjBoYW5kc2hha2V8ZW58MXx8fHwxNzYzOTg3ODM2fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
];

export default function StickyGuideSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeStep, setActiveStep] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const lockTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Calculate which step is active based on scroll
  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (latest) => {
      if (!isLocked) {
        const stepIndex = Math.min(
          Math.floor(latest * steps.length),
          steps.length - 1
        );
        setActiveStep(stepIndex);
      }
    });

    return () => unsubscribe();
  }, [scrollYProgress, isLocked]);

  // Scroll lock effect when image reaches center
  useEffect(() => {
    let lockTimeout: NodeJS.Timeout | null = null;

    const handleWheel = (e: WheelEvent) => {
      if (isLocked) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isLocked) {
        e.preventDefault();
      }
    };

    const observers = imageRefs.current.map((imageRef, index) => {
      if (!imageRef) return null;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            // When image is centered in viewport
            if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
              // Clear any existing timeout
              if (lockTimeout) {
                clearTimeout(lockTimeout);
              }

              setActiveStep(index);
              setIsLocked(true);
              
              // Add scroll prevention
              document.addEventListener('wheel', handleWheel, { passive: false });
              document.addEventListener('touchmove', handleTouchMove, { passive: false });
              
              // Unlock after 1.2 seconds
              lockTimeout = setTimeout(() => {
                setIsLocked(false);
                document.removeEventListener('wheel', handleWheel);
                document.removeEventListener('touchmove', handleTouchMove);
              }, 1200);
            }
          });
        },
        {
          threshold: [0.5, 0.6, 0.7],
          rootMargin: '-25% 0px -25% 0px',
        }
      );

      observer.observe(imageRef);
      return observer;
    });

    return () => {
      if (lockTimeout) {
        clearTimeout(lockTimeout);
      }
      observers.forEach((observer) => observer?.disconnect());
      document.removeEventListener('wheel', handleWheel);
      document.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isLocked]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-white py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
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
            간단한 3단계로 완성
          </h2>
          <p className="text-xl text-[#64748B] max-w-2xl mx-auto">
            복잡한 과정 없이, 누구나 쉽게 사용할 수 있습니다
          </p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          {/* Left Sticky Area - 40% width (Text Content) */}
          <div className="lg:w-[40%] relative">
            <div className="lg:sticky lg:top-24 lg:h-[80vh] flex items-center">
              <div className="relative w-full">
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0 }}
                      animate={{ 
                        opacity: activeStep === index ? 1 : 0,
                        y: activeStep === index ? 0 : 20,
                      }}
                      transition={{ 
                        duration: 0.6,
                        ease: 'easeInOut'
                      }}
                      className="absolute inset-0 flex flex-col justify-center"
                      style={{ 
                        pointerEvents: activeStep === index ? 'auto' : 'none'
                      }}
                    >
                      {/* Step Number */}
                      <div className="mb-6">
                        <span
                          className="text-[#6366F1] text-xl font-bold"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {step.number}
                        </span>
                      </div>

                      {/* Title */}
                      <h3
                        className="text-4xl md:text-5xl font-bold text-[#1E293B] mb-6"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {step.title}
                      </h3>

                      {/* Description */}
                      <p className="text-xl text-[#64748B] mb-10 leading-relaxed">
                        {step.description}
                      </p>

                      {/* Details */}
                      <ul className="space-y-4">
                        {step.details.map((detail, i) => (
                          <li
                            key={i}
                            className="flex items-center gap-4"
                          >
                            <div className="w-2 h-2 bg-[#6366F1] rounded-full flex-shrink-0" />
                            <span className="text-lg text-[#1E293B]">{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Scrolling Area - 60% width (Images) */}
          <div className="lg:w-[60%] space-y-32">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                ref={(el) => { imageRefs.current[index] = el; }}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: '-100px' }}
                transition={{ duration: 0.8 }}
                className="relative min-h-[60vh] flex items-center"
              >
                <div className="w-full h-full rounded-xl overflow-hidden shadow-2xl">
                  <ImageWithFallback
                    src={step.image}
                    alt={step.title}
                    className="w-full h-full object-cover"
                  />
                  {/* Subtle gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                </div>
              </motion.div>
            ))}

            {/* Extra space for last step */}
            <div className="h-[40vh]" />
          </div>
        </div>
      </div>
    </section>
  );
}