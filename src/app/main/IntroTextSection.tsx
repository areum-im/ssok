'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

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
      style={{ height: '600vh' }}
    >
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          {introLines.map((line, index) => {
            let lineStart, lineEnd;
            
            if (index < 4) {
              lineStart = (index / 4) * 0.5;
              lineEnd = ((index + 0.5) / 4) * 0.5;
            } else {
              const lastLineIndex = index - 4;
              lineStart = 0.5 + (lastLineIndex / 2) * 0.25;
              lineEnd = 0.5 + ((lastLineIndex + 0.8) / 2) * 0.25;
            }
            
            const opacity = useTransform(
              scrollYProgress,
              [lineStart, lineEnd],
              [0, 1]
            );
            
            const y = useTransform(
              scrollYProgress,
              [lineStart, lineEnd],
              [100, 0]
            );
            
            const scale = useTransform(
              scrollYProgress,
              [lineStart, lineEnd],
              [0.8, 1]
            );
            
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
                  className="text-4xl md:text-6xl lg:text-7xl font-bold text-[#1E293B] leading-tight text-center"
                  style={{ 
                    fontFamily: 'GmarketSans, sans-serif',
                    // filter: blur.get() !== undefined ? `blur(${blur.get()}px)` : 'blur(0px)',
                }}
                >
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
                        {isHighlighted && (
                          <motion.span
                            style={{
                              width: highlightWidth,
                            }}
                            className="absolute bottom-2 left-0 h-4 md:h-6 lg:h-8 bg-[#6366F1]/20 -z-10 rounded-sm"
                          />
                        )}
                        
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
