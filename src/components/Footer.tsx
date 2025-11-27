'use client';
import React from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo';
import { 
  Facebook, 
  Instagram,
  Mail,
  Phone,
  MapPin,
  Clock
} from 'lucide-react';
import Link from 'next/link';

const KakaoTalkIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 4C7 4 3 7.134 3 11c0 2.489 1.64 4.693 4.12 5.95-.22.805-.673 2.405-.767 2.792-.105.434.165.427.355.31.138-.086 2.18-1.42 2.532-1.645a9.448 9.448 0 0 0 2.76.393c5 0 9-3.134 9-7s-4-7-9-7z"/>
  </svg>
);

const NaverIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 4h4l6 10V4h4v16h-4l-6-10v10H5V4z"/>
  </svg>
);

export default function Footer() {
  const links = {
    product: [
      { label: '3D 도면 생성', href: '/editor' },
      { label: '견적 요청', href: '/request' },
      { label: '파트너 찾기', href: '/partners' },
      { label: '이용후기', href: '/review' },
    ],
    company: [
      { label: '회사 소개', href: '#' },
      { label: '채용', href: '#' },
      { label: '블로그', href: '#' },
      { label: '문의하기', href: '#' },
    ],
    support: [
      { label: '고객센터', href: '#' },
      { label: '자주 묻는 질문', href: '#' },
      { label: '이용약관', href: '#' },
      { label: '개인정보처리방침', href: '#' },
    ],
  };

  const socials = [
    { icon: Facebook, href: '#', label: 'Facebook' },
    { icon: Instagram, href: '#', label: 'Instagram' },
    { icon: KakaoTalkIcon, href: '#', label: 'KakaoTalk' },
    { icon: NaverIcon, href: '#', label: 'Naver' },
  ];

  const contacts = [
    { icon: Phone, text: '1588-0000' },
    { icon: Mail, text: 'support@ssok.com' },
    { icon: MapPin, text: '서울특별시 강남구 테헤란로 123' },
  ];

  return (
    <footer className="bg-[#1E293B] text-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
          <div className="lg:col-span-2">
            <Logo variant="white" size="lg" showText={true} className="mb-6" />
            <p className="text-[#94A3B8] mb-6 leading-relaxed max-w-sm">
              AI 기술로 쉽고 빠르게 3D 도면을 생성하고, 
              전문 이사 업체의 견적을 한 번에 비교하세요.
            </p>
            
            <div className="flex items-center gap-3">
              {socials.map((social, index) => {
                const Icon = social.icon;
                return (
                  <motion.a
                    key={index}
                    href={social.href}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-10 h-10 bg-white/10 hover:bg-[#6366F1] rounded-xl flex items-center justify-center transition-colors"
                    aria-label={social.label}
                  >
                    <Icon size={18} />
                  </motion.a>
                );
              })}
            </div>
          </div>

          <div>
            <h3 
              className="mb-4"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              서비스
            </h3>
            <ul className="space-y-3">
              {links.product.map((link, index) => (
                <li key={index}>
                  <Link href={link.href} className="inline-block">
                    <motion.span
                      whileHover={{ x: 4 }}
                      className="text-[#94A3B8] hover:text-white transition-colors block cursor-pointer"
                    >
                      {link.label}
                    </motion.span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 
              className="mb-4"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              회사
            </h3>
            <ul className="space-y-3">
              {links.company.map((link, index) => (
                <li key={index}>
                  <Link href={link.href}>
                    <motion.span
                      whileHover={{ x: 4 }}
                      className="text-[#94A3B8] hover:text-white transition-colors inline-block cursor-pointer"
                    >
                      {link.label}
                    </motion.span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 
              className="mb-4"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              고객지원
            </h3>
            <ul className="space-y-3">
              {links.support.map((link, index) => (
                <li key={index}>
                    <Link href={link.href}>
                        <motion.span
                        whileHover={{ x: 4 }}
                        className="text-[#94A3B8] hover:text-white transition-colors inline-block cursor-pointer"
                        >
                        {link.label}
                        </motion.span>
                    </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contacts.map((contact, index) => {
              const Icon = contact.icon;
              return (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Icon size={18} className="text-[#6366F1]" />
                  </div>
                  <span className="text-[#94A3B8]">{contact.text}</span>
                </div>
              );
            })}
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Clock size={18} className="text-[#6366F1]" />
              </div>
              <div className="text-[#94A3B8]">
                <div>평일 09:00 - 18:00</div>
                <div className="text-xs text-[#64748B]">주말 및 공휴일 휴무</div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[#94A3B8] text-sm">
              © 2024 SSoK. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm">
              <Link href="#" className="text-[#94A3B8] hover:text-white transition-colors">개인정보처리방침 </Link>
              <Link href="#" className="text-[#94A3B8] hover:text-white transition-colors">이용약관 </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
