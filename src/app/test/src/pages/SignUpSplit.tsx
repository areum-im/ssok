import React, { useState, useEffect } from 'react';
import { ChevronRight, User, Building, Home, TrendingUp, Check, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

interface SignUpSplitProps {
  onSelectPersonal?: () => void;
  onSelectCompany?: () => void;
}

const cards = [
  {
    id: 'personal',
    type: 'personal' as const,
    title: '개인회원',
    subtitle: '이사를 준비하시는 분',
    description: '3D로 배치를 미리 계획하고 여러 업체로부터 정확한 견적을 받아보세요',
    image: 'https://images.unsplash.com/photo-1600210492493-0946911123ea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob21lJTIwaW50ZXJpb3J8ZW58MXx8fHwxNzYzNDE2ODM2fDA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: Home,
    badgeIcon: User,
    features: [
      '3D 가구 배치 저장',
      '여러 업체 견적 비교',
      '2D 도면 자동 생성'
    ],
    cta: '개인회원으로 가입하기'
  },
  {
    id: 'company',
    type: 'company' as const,
    title: '업체회원',
    subtitle: '이사 서비스 제공 업체',
    description: '고객의 정확한 요청을 받고 견적을 제출하여 새로운 고객을 만나보세요',
    image: 'https://images.unsplash.com/photo-1633155565182-16c06ed45ec5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpbmclMjB0cnVjayUyMHNlcnZpY2V8ZW58MXx8fHwxNzYzNDIxNTgzfDA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: TrendingUp,
    badgeIcon: Building,
    features: [
      '2D 도면 PDF 확인',
      '견적 요청 실시간 알림',
      '고객 매칭 시스템'
    ],
    cta: '업체회원으로 가입하기'
  }
];

export default function SignUpSplit({ onSelectPersonal, onSelectCompany }: SignUpSplitProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // 모바일 감지
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleCardClick = (cardType: 'personal' | 'company') => {
    if (cardType === 'personal') {
      onSelectPersonal?.();
    } else {
      onSelectCompany?.();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8FAFC] via-[#EEF2FF] to-[#F1F5F9] flex items-center justify-center p-4 overflow-hidden relative">
      {/* 배경 장식 요소 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl" />
      </div>

      {/* 호버 시 배경 오버레이 (데스크탑만) */}
      <AnimatePresence>
        {!isMobile && hoveredCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[5]"
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-5xl relative z-10"
      >
        {/* 헤더 */}
        <motion.div 
          className="text-center mb-12"
          animate={{
            opacity: !isMobile && hoveredCard ? 0.4 : 1,
            y: !isMobile && hoveredCard ? -15 : 0,
            scale: !isMobile && hoveredCard ? 0.95 : 1,
          }}
          transition={{ duration: 0.4, type: 'spring', stiffness: 300, damping: 25 }}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-primary/10 mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl mb-3">회원가입</h1>
          <p className="text-muted">가입 유형을 선택해주세요</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 md:gap-10 relative">
          {cards.map((card) => {
            const isHovered = hoveredCard === card.id;
            const isOtherHovered = hoveredCard && hoveredCard !== card.id;
            const showEffect = isHovered;

            return (
              <motion.div
                key={card.id}
                onHoverStart={() => setHoveredCard(card.id)}
                onHoverEnd={() => setHoveredCard(null)}
                onClick={() => handleCardClick(card.type)}
                className="relative cursor-pointer"
                animate={{
                  scale: !isMobile && isHovered ? 1.1 : !isMobile && isOtherHovered ? 0.88 : 1,
                  y: !isMobile && isHovered ? -25 : !isMobile && isOtherHovered ? 15 : 0,
                  x: !isMobile && isHovered && card.type === 'personal' ? 15 : !isMobile && isHovered && card.type === 'company' ? -15 : 0,
                  opacity: !isMobile && isOtherHovered ? 0.3 : 1,
                  filter: !isMobile && isOtherHovered ? 'blur(8px)' : 'blur(0px)',
                  zIndex: isHovered ? 50 : 10,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 280,
                  damping: 24,
                }}
                whileTap={{ scale: isMobile ? 0.98 : isHovered ? 1.08 : 0.96 }}
              >
                <div 
                  className={`bg-card rounded-xl overflow-hidden border-2 transition-all duration-300 ${
                    showEffect ? 'border-primary shadow-[0_40px_80px_-20px_rgba(0,0,0,0.4),0_0_60px_rgba(99,102,241,0.3)]' : 'border-transparent shadow-[0_10px_30px_-5px_rgba(0,0,0,0.15)]'
                  } group relative`}
                >
                  {/* 이미지 영역 */}
                  <div className="relative h-32 md:h-48 overflow-hidden">
                    <motion.div
                      animate={{
                        scale: !isMobile && isHovered ? 1.2 : 1,
                      }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    >
                      <ImageWithFallback
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                    
                    {/* 오버레이 */}
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"
                      animate={{
                        opacity: !isMobile && isHovered ? 0.5 : 1,
                      }}
                      transition={{ duration: 0.4 }}
                    />
                    
                    {/* 배지 */}
                    <div 
                      className={`absolute top-3 md:top-5 ${card.type === 'personal' ? 'left-3 md:left-5' : 'right-3 md:right-5'}`}
                    >
                      <div className="bg-white/95 backdrop-blur-sm px-3 py-2 md:px-4 md:py-2.5 rounded-xl flex items-center gap-2 shadow-lg">
                        <card.badgeIcon className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                        <span className="text-sm">{card.badge}</span>
                      </div>
                    </div>

                    {/* 스포트라이트 효과 (데스크탑만) */}
                    <AnimatePresence>
                      {!isMobile && isHovered && (
                        <motion.div
                          className="absolute inset-0"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.5 }}
                          style={{
                            background: 'radial-gradient(circle at center, transparent 0%, rgba(99, 102, 241, 0.15) 100%)',
                          }}
                        />
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 텍스트 영역 */}
                  <div className="p-4 md:p-6 relative">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                        <card.icon className="w-6 h-6 md:w-7 md:h-7 text-primary" />
                      </div>
                      <div>
                        <h2 className="text-xl md:text-2xl mb-1">{card.title}</h2>
                        <p className="text-xs text-muted">{card.subtitle}</p>
                      </div>
                    </div>

                    {/* 주요 기능 */}
                    <div className="space-y-2 mb-4">
                      {card.features.map((feature, idx) => (
                        <div 
                          key={idx} 
                          className="flex items-center gap-3"
                        >
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Check className="w-3.5 h-3.5 text-primary" />
                          </div>
                          <span className="text-sm text-foreground">{feature}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-primary">
                      <span>{card.cta}</span>
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

      </motion.div>
    </div>
  );
}