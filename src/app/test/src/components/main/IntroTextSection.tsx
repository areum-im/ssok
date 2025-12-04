'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

// 중요한 단어를 표시한 구조
const introLines = [
  { text: '복잡한 이사 준비,', highlights: ['복잡한'] },
  { text: '언제까지 머리 아파야 할까요?', highlights: ['머리 아파야'] },
  { text: '이제 걱정 마세요', highlights: ['이제'] },
  { text: 'SSoK의 AI기술이', highlights: ['SSoK', 'AI기술이'] },
  { text: '스마트한 이사를 만듭니다.', highlights: ['스마트한'] },
];

export default function IntroTextSection() {
  const sectionRef = useRef<HTMLElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#FFFFFF]"
      style={{ height: '600vh' }} // 스크롤 높이를 더 길게 (400vh → 600vh)
    >
      {/* Sticky Container - 화면에 고정 */}
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          {introLines.map((line, index) => {
            // 타이밍 조정: 마지막 두 라인은 더 천천히, 더 오��� 보이도록
            let lineStart, lineEnd;
            
            if (index < 4) {
              // 처음 4개 라인: 0 ~ 0.5 구간에서 등장
              lineStart = (index / 4) * 0.5;
              lineEnd = ((index + 0.5) / 4) * 0.5;
            } else {
              // 마지막 2개 라인: 0.5 ~ 0.75 구간에서 천천히 등장
              // 그 이후 0.75 ~ 1.0은 화면에 고정
              const lastLineIndex = index - 4;
              lineStart = 0.5 + (lastLineIndex / 2) * 0.25;
              lineEnd = 0.5 + ((lastLineIndex + 0.8) / 2) * 0.25;
            }
            
            // Opacity: 0 → 1
            const opacity = useTransform(
              scrollYProgress,
              [lineStart, lineEnd],
              [0, 1]
            );
            
            // Y 위치: 아래에서 위로
            const y = useTransform(
              scrollYProgress,
              [lineStart, lineEnd],
              [100, 0]
            );
            
            // Scale: 작게 → 정상 크기
            const scale = useTransform(
              scrollYProgress,
              [lineStart, lineEnd],
              [0.8, 1]
            );
            
            // Blur: 흐릿 → 선명
            const blur = useTransform(
              scrollYProgress,
              [lineStart, lineEnd],
              [10, 0]
            );
            
            return (
              <motion.div
                key={index}
                style={{
                  opacity,
                  y,
                  scale,
                }}
                className="mb-2 md:mb-3"
              >
                <motion.h2
                  style={{
                    filter: blur.get() !== undefined ? `blur(${blur.get()}px)` : 'blur(0px)',
                  }}
                  className="text-4xl md:text-6xl lg:text-7xl font-bold text-[#1E293B] leading-tight text-center"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {/* 각 단어 처리 */}
                  {line.text.split(' ').map((word, wordIndex) => {
                    const isHighlighted = line.highlights.includes(word);
                    
                    const wordStart = lineStart + (wordIndex / line.text.split(' ').length) * 0.3;
                    const wordEnd = wordStart + 0.15;
                    
                    const wordOpacity = useTransform(
                      scrollYProgress,
                      [wordStart, wordEnd],
                      [0.3, 1]
                    );
                    
                    const highlightWidth = useTransform(
                      scrollYProgress,
                      [wordStart, wordEnd],
                      ['0%', '100%']
                    );
                    
                    return (
                      <span key={wordIndex} className="inline-block relative mx-2">
                        {/* 배경 하이라이트 - 중요한 단어만 */}
                        {isHighlighted && (
                          <motion.span
                            style={{
                              width: highlightWidth,
                            }}
                            className="absolute bottom-2 left-0 h-4 md:h-6 lg:h-8 bg-[#6366F1]/20 -z-10 rounded-sm"
                          />
                        )}
                        
                        {/* 텍스트 */}
                        <motion.span
                          style={{
                            opacity: wordOpacity,
                          }}
                          className="relative"
                        >
                          {word}
                        </motion.span>
                      </span>
                    );
                  })}
                </motion.h2>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}