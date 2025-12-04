'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import Logo from './Logo';
import { Menu, X, LogOut, User } from 'lucide-react';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // 로그인 상태 관리 (추후 실제 인증 시스템으로 대체)
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState({
    nickname: '김철수',
    profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces',
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: '도면 생성하기', href: '/floor-plan' },
    { label: '이사 견적 받기', href: '/quote-request' },
    { label: '파트너 업체', href: '#partner' },
    { label: '이용후기', href: '#review' },
  ];

  const handleLogout = () => {
    setIsLoggedIn(false);
    // 실제 로그아웃 로직 추가
  };

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/80 backdrop-blur-xl shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <motion.div
            onClick={() => {
              window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'main' } }));
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="cursor-pointer"
          >
            <Logo 
              variant={isScrolled ? 'default' : 'default'} 
              size="md" 
              showText={true}
            />
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item, index) => (
              <motion.a
                key={index}
                href={item.href}
                onClick={(e) => {
                  if (item.href === '/floor-plan') {
                    e.preventDefault();
                    window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'floor-plan' } }));
                  } else if (item.href === '/quote-request') {
                    e.preventDefault();
                    window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'quote-request' } }));
                  }
                }}
                whileHover={{ y: -2 }}
                className="text-[#1E293B] hover:text-[#6366F1] transition-colors"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                {item.label}
              </motion.a>
            ))}
          </nav>

          {/* CTA Buttons or User Profile */}
          {!isLoggedIn ? (
            // 로그인 전 - 기존 버튼들
            <div className="hidden md:flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsLoggedIn(true)} // 테스트용
                className="px-6 py-2.5 text-[#1E293B] hover:text-[#6366F1] transition-colors"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                로그인
              </motion.button>
              <motion.button
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: '0 10px 30px rgba(99, 102, 241, 0.3)'
                }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2.5 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                시작하기
              </motion.button>
            </div>
          ) : (
            // 로그인 후 - 프로필 정보
            <div className="hidden md:flex items-center gap-2">
              {/* 닉네임 */}
              <span 
                className="text-[#1E293B]"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                {userProfile.nickname}님
              </span>

              {/* 필 사진 */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="relative"
              >
                <img
                  src={userProfile.profileImage}
                  alt="프로필"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-[#6366F1]/20 cursor-pointer"
                />
              </motion.div>

              {/* 로그아웃 버튼 */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLogout}
                className="px-4 py-2.5 text-[#64748B] hover:text-[#6366F1] transition-colors flex items-center gap-2"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <LogOut className="w-4 h-4" />
                <span>로그아웃</span>
              </motion.button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-[#1E293B]"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </motion.button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-[#E2E8F0] py-4"
          >
            <nav className="flex flex-col gap-4">
              {navItems.map((item, index) => (
                <a
                  key={index}
                  href={item.href}
                  className="text-[#1E293B] hover:text-[#6366F1] transition-colors py-2"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  onClick={(e) => {
                    if (item.href === '/floor-plan') {
                      e.preventDefault();
                      window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'floor-plan' } }));
                    } else if (item.href === '/quote-request') {
                      e.preventDefault();
                      window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'quote-request' } }));
                    }
                    setIsMobileMenuOpen(false);
                  }}
                >
                  {item.label}
                </a>
              ))}
              
              {!isLoggedIn ? (
                // 모바일 - 로그인 전
                <div className="flex flex-col gap-3 pt-4 border-t border-[#E2E8F0]">
                  <button
                    onClick={() => {
                      setIsLoggedIn(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="px-6 py-2.5 text-[#1E293B] hover:text-[#6366F1] transition-colors text-left"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    로그인
                  </button>
                  <button
                    className="px-6 py-2.5 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    시작하기
                  </button>
                </div>
              ) : (
                // 모바일 - 로그인 후
                <div className="flex flex-col gap-3 pt-4 border-t border-[#E2E8F0]">
                  {/* 프로필 정보 */}
                  <div className="flex items-center gap-3 px-6 py-2">
                    <img
                      src={userProfile.profileImage}
                      alt="프로필"
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-[#6366F1]/20"
                    />
                    <span 
                      className="text-[#1E293B]"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {userProfile.nickname}님
                    </span>
                  </div>
                  
                  {/* 로그아웃 */}
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="px-6 py-2.5 text-[#64748B] hover:text-[#6366F1] transition-colors text-left flex items-center gap-2"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>로그아웃</span>
                  </button>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </div>
    </motion.header>
  );
}