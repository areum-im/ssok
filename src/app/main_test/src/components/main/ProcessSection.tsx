'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Camera, Sparkles, FileText, Star, CheckCircle2, TrendingUp, Award } from 'lucide-react';

const steps = [
  {
    number: '01',
    title: '사진 촬영',
    description: '스마트폰으로 방 전체를 파노라마로 촬영합니다. 간단한 한 장의 사진이면 충분합니다.',
    icon: Camera,
    screen: 'camera', // 촬영 화면
  },
  {
    number: '02',
    title: 'AI 3D 변환',
    description: 'AI가 3초 만에 사진을 분석하여 정확한 3D 도면으로 변환합니다. 벽, 창문, 가구 배치까지 자동으로 인식합니다.',
    icon: Sparkles,
    screen: '3d', // 3D 도면 화면
  },
  {
    number: '03',
    title: '견적 받기',
    description: '완성된 3D 도면을 여러 이사 업체에 전송하고, 맞춤 견적을 비교하여 최적의 선택을 하세요.',
    icon: FileText,
    screen: 'quote', // 견적 리스트 화면
  },
];

export default function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // 스크롤 진행도에 따라 activeStep 변경
  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (latest) => {
      const stepIndex = Math.floor(latest * steps.length);
      setActiveStep(Math.min(stepIndex, steps.length - 1));
    });

    return () => unsubscribe();
  }, [scrollYProgress]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-white"
      style={{ height: `${steps.length * 100}vh` }}
    >
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <div className="w-full max-w-[1600px] mx-auto px-6 md:px-12">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            
            {/* Left: Sticky Smartphone Mockup - 5 */}
            <div className="relative flex justify-center items-center">
              {/* Phone Frame */}
              <div className="relative">
                <div className="w-[400px] h-[820px] bg-[#1E293B] rounded-[60px] p-4 shadow-2xl relative">
                  {/* Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150px] h-[35px] bg-[#1E293B] rounded-b-3xl z-20" />
                  
                  {/* Screen Content */}
                  <div className="w-full h-full bg-white rounded-[48px] overflow-hidden relative">
                    
                    {/* Screen 1: 촬영 화면 */}
                    <motion.div
                      initial={{ opacity: 0, x: 100 }}
                      animate={{
                        opacity: activeStep === 0 ? 1 : 0,
                        x: activeStep === 0 ? 0 : -100,
                      }}
                      transition={{ duration: 0.6, ease: 'easeInOut' }}
                      className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white"
                    >
                      {/* Header */}
                      <div className="absolute top-0 left-0 right-0 h-20 bg-white z-10 flex items-center justify-between px-6 pt-8 border-b border-slate-200">
                        <div>
                          <div className="text-xl text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>SSoK</div>
                          <div className="text-sm text-[#64748B]">사진 촬영</div>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-[#6366F1] flex items-center justify-center">
                          <Camera className="w-6 h-6 text-white" />
                        </div>
                      </div>

                      {/* Camera Viewfinder */}
                      <div className="absolute inset-0 pt-24 pb-24 px-6">
                        <div className="w-full h-full rounded-3xl bg-gradient-to-br from-slate-100 to-slate-200 border-4 border-dashed border-[#6366F1]/30 flex items-center justify-center">
                          <div className="text-center">
                            <Camera className="w-20 h-20 text-[#6366F1] mx-auto mb-4" />
                            <p className="text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>방 전체를 촬영하세요</p>
                            <p className="text-sm text-[#64748B]">파노라마로 찍으면 더 정확해요</p>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Button */}
                      <div className="absolute bottom-8 left-6 right-6">
                        <button className="w-full py-5 bg-[#6366F1] text-white rounded-xl shadow-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                          사진 촬영하기
                        </button>
                      </div>
                    </motion.div>

                    {/* Screen 2: 3D 도면 화면 */}
                    <motion.div
                      initial={{ opacity: 0, x: 100 }}
                      animate={{
                        opacity: activeStep === 1 ? 1 : 0,
                        x: activeStep === 1 ? 0 : activeStep > 1 ? -100 : 100,
                      }}
                      transition={{ duration: 0.6, ease: 'easeInOut' }}
                      className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white"
                    >
                      {/* Header */}
                      <div className="absolute top-0 left-0 right-0 h-20 bg-white z-10 flex items-center justify-between px-6 pt-8 border-b border-slate-200">
                        <div>
                          <div className="text-xl text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>SSoK</div>
                          <div className="text-sm text-[#64748B]">3D 도면 생성 완료</div>
                        </div>
                        <div className="px-3 py-1.5 rounded-lg bg-green-100 text-green-700 text-xs">
                          완료
                        </div>
                      </div>

                      {/* 3D Preview */}
                      <div className="absolute inset-0 pt-24 pb-48 px-6">
                        <div className="w-full h-full rounded-3xl bg-gradient-to-br from-indigo-50 to-violet-50 flex items-center justify-center overflow-hidden relative">
                          {/* 3D Room Illustration */}
                          <div className="text-center">
                            <div className="w-48 h-48 mx-auto mb-4 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-3xl flex items-center justify-center transform rotate-12">
                              <Sparkles className="w-24 h-24 text-white" />
                            </div>
                          </div>

                          {/* Floating Stats */}
                          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg">
                            <div className="text-xs text-[#64748B] mb-1">변환 시간</div>
                            <div className="text-lg text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>2.8초</div>
                          </div>

                          <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg">
                            <div className="text-xs text-[#64748B] mb-1">정확도</div>
                            <div className="text-lg text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>98%</div>
                          </div>
                        </div>
                      </div>

                      {/* Room Info Card */}
                      <div className="absolute bottom-8 left-6 right-6 bg-white rounded-2xl p-5 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between mb-3">
                          <div className="text-sm text-[#64748B]">방 정보</div>
                          <div className="px-2 py-1 rounded-lg bg-green-100 text-green-700 text-xs">
                            Ready
                          </div>
                        </div>
                        <div className="grid grid-cols-4 gap-3">
                          <div>
                            <div className="text-xs text-[#64748B] mb-1">너비</div>
                            <div className="text-sm text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>4.2m</div>
                          </div>
                          <div>
                            <div className="text-xs text-[#64748B] mb-1">길이</div>
                            <div className="text-sm text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>5.8m</div>
                          </div>
                          <div>
                            <div className="text-xs text-[#64748B] mb-1">높이</div>
                            <div className="text-sm text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>2.4m</div>
                          </div>
                          <div>
                            <div className="text-xs text-[#64748B] mb-1">면적</div>
                            <div className="text-sm text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>24㎡</div>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Screen 3: 견적 리스트 화면 */}
                    <motion.div
                      initial={{ opacity: 0, x: 100 }}
                      animate={{
                        opacity: activeStep === 2 ? 1 : 0,
                        x: activeStep === 2 ? 0 : 100,
                      }}
                      transition={{ duration: 0.6, ease: 'easeInOut' }}
                      className="absolute inset-0 bg-[#F8FAFC]"
                    >
                      {/* Header */}
                      <div className="absolute top-0 left-0 right-0 bg-white z-10 px-6 pt-8 pb-4 border-b border-slate-200">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <div className="text-xl text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>받은 견적</div>
                            <div className="text-sm text-[#64748B]">3개 업체</div>
                          </div>
                          <div className="px-3 py-1.5 rounded-lg bg-green-100 text-green-700 text-xs">
                            견적 도착
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-3 gap-2">
                          <div className="bg-slate-50 rounded-lg p-2.5">
                            <div className="flex items-center gap-1.5 mb-1">
                              <TrendingUp className="w-3 h-3 text-[#6366F1]" />
                              <div className="text-xs text-[#64748B]">받은 견적</div>
                            </div>
                            <div className="text-lg text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>3개</div>
                          </div>
                          <div className="bg-blue-50 rounded-lg p-2.5">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Award className="w-3 h-3 text-blue-600" />
                              <div className="text-xs text-[#64748B]">최저가</div>
                            </div>
                            <div className="text-sm text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>42만원</div>
                          </div>
                          <div className="bg-amber-50 rounded-lg p-2.5">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                              <div className="text-xs text-[#64748B]">평점</div>
                            </div>
                            <div className="text-lg text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>4.9</div>
                          </div>
                        </div>
                      </div>

                      {/* Quote List */}
                      <div className="absolute top-40 bottom-0 left-0 right-0 px-6 py-4 overflow-y-auto space-y-3">
                        {/* Quote Card 1 */}
                        <div className="bg-white rounded-xl p-4 shadow-sm border-2 border-[#6366F1]">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-lg">
                                🏢
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <div className="text-sm text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>안심이사</div>
                                  <div className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-xs">NEW</div>
                                </div>
                                <div className="flex items-center gap-1 mt-0.5">
                                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                  <span className="text-xs text-[#1E293B]">4.8</span>
                                  <span className="text-xs text-[#64748B]">(342)</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-baseline gap-1 mb-2">
                            <span className="text-2xl text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>450,000</span>
                            <span className="text-sm text-[#1E293B]">원</span>
                          </div>
                          <div className="flex gap-1.5">
                            <div className="px-2 py-1 rounded bg-green-100 text-green-700 text-xs flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              보험가입
                            </div>
                            <div className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs">
                              우수업체
                            </div>
                          </div>
                        </div>

                        {/* Quote Card 2 */}
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-lg">
                                🚚
                              </div>
                              <div>
                                <div className="text-sm text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>스피드무빙</div>
                                <div className="flex items-center gap-1 mt-0.5">
                                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                  <span className="text-xs text-[#1E293B]">4.6</span>
                                  <span className="text-xs text-[#64748B]">(218)</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-baseline gap-1 mb-2">
                            <span className="text-2xl text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>420,000</span>
                            <span className="text-sm text-[#1E293B]">원</span>
                          </div>
                          <div className="flex gap-1.5">
                            <div className="px-2 py-1 rounded bg-green-100 text-green-700 text-xs flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              보험가입
                            </div>
                            <div className="px-2 py-1 rounded bg-sky-100 text-sky-700 text-xs flex items-center gap-1">
                              <Award className="w-3 h-3" />
                              최저가
                            </div>
                          </div>
                        </div>

                        {/* Quote Card 3 */}
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-lg">
                                ⭐
                              </div>
                              <div>
                                <div className="text-sm text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>프리미엄센터</div>
                                <div className="flex items-center gap-1 mt-0.5">
                                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                  <span className="text-xs text-[#1E293B]">4.9</span>
                                  <span className="text-xs text-[#64748B]">(456)</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-baseline gap-1 mb-2">
                            <span className="text-2xl text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>520,000</span>
                            <span className="text-sm text-[#1E293B]">원</span>
                          </div>
                          <div className="flex gap-1.5">
                            <div className="px-2 py-1 rounded bg-green-100 text-green-700 text-xs flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              보험가입
                            </div>
                            <div className="px-2 py-1 rounded bg-amber-100 text-amber-700 text-xs flex items-center gap-1">
                              <Star className="w-3 h-3" />
                              최고평점
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                  </div>
                </div>

                {/* Phone Shadow */}
                <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-[90%] h-[100px] bg-[#6366F1]/10 rounded-full blur-3xl" />
              </div>
            </div>

            {/* Right: Steps Content - 5 */}
            <div className="space-y-24 py-12">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0.3 }}
                  animate={{
                    opacity: activeStep === index ? 1 : 0.3,
                    x: activeStep === index ? 0 : 20,
                  }}
                  transition={{ duration: 0.6 }}
                  className="relative"
                >
                  {/* Number */}
                  <div className="flex items-center gap-4 mb-6">
                    <span
                      className={`text-8xl transition-all duration-500 ${
                        activeStep === index
                          ? 'text-[#6366F1] opacity-100'
                          : 'text-[#E2E8F0] opacity-50'
                      }`}
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {step.number}
                    </span>
                  </div>

                  {/* Icon */}
                  <div
                    className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500 ${
                      activeStep === index
                        ? 'bg-[#6366F1]'
                        : 'bg-[#E2E8F0]'
                    }`}
                  >
                    <step.icon
                      className={`w-10 h-10 transition-colors ${
                        activeStep === index
                          ? 'text-white'
                          : 'text-[#64748B]'
                      }`}
                    />
                  </div>

                  {/* Title */}
                  <h3
                    className={`text-5xl mb-6 transition-all duration-500 ${
                      activeStep === index
                        ? 'text-[#1E293B]'
                        : 'text-[#64748B]'
                    }`}
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p
                    className={`text-xl leading-relaxed transition-all duration-500 ${
                      activeStep === index
                        ? 'text-[#64748B]'
                        : 'text-[#94A3B8]'
                    }`}
                  >
                    {step.description}
                  </p>

                  {/* Progress Bar */}
                  {activeStep === index && (
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.6 }}
                      className="h-1.5 bg-[#6366F1] rounded-full mt-8 origin-left w-32"
                    />
                  )}
                </motion.div>
              ))}
            </div>

          </div>
        </div>
      </div>

      {/* Progress Dots */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-50 space-y-4">
        {steps.map((_, index) => (
          <button
            key={index}
            className={`block w-3 h-3 rounded-full transition-all ${
              activeStep === index
                ? 'bg-[#6366F1] scale-125'
                : 'bg-[#CBD5E1] hover:bg-[#94A3B8]'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
