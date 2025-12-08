'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo';
import { 
  Facebook, 
  Instagram,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';

// KakaoTalk Icon Component
const KakaoTalkIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 4C7 4 3 7.134 3 11c0 2.489 1.64 4.693 4.12 5.95-.22.805-.673 2.405-.767 2.792-.105.434.165.427.355.31.138-.086 2.18-1.42 2.532-1.645a9.448 9.448 0 0 0 2.76.393c5 0 9-3.134 9-7s-4-7-9-7z"/>
  </svg>
);

// Naver Icon Component  
const NaverIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 4h4l6 10V4h4v16h-4l-6-10v10H5V4z"/>
  </svg>
);

export default function Footer() {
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
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 md:py-12">
        {/* Asymmetric Premium Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 mb-8">
          {/* Left Large Area - Brand & Social */}
          <div className="lg:col-span-5">
            <Logo variant="white" size="lg" showText={true} className="mb-6" />
            <p className="text-[#94A3B8] leading-relaxed mb-8 max-w-md hidden md:block">
              AI 기술로 쉽고 빠르게 3D 도면을 생성하고, 전문 이사 업체의 견적을 한 번에 비교하세요.
            </p>
            
            {/* Social Links */}
            <div>
              <h3 
                className="text-white mb-4 text-sm"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                Follow Us
              </h3>
              <div className="flex items-center gap-3">
                {socials.map((social, index) => {
                  const Icon = social.icon;
                  return (
                    <motion.a
                      key={index}
                      href={social.href}
                      whileHover={{ scale: 1.1, y: -2 }}
                      whileTap={{ scale: 0.9 }}
                      className="w-11 h-11 bg-white/10 hover:bg-[#6366F1] rounded-xl flex items-center justify-center transition-colors"
                      aria-label={social.label}
                    >
                      <Icon size={18} />
                    </motion.a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 2 Columns */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            {/* Column 1 - Contact Info (Hidden on Mobile) */}
            <div className="hidden md:block">
              <h3 
                className="text-white mb-5"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                Contact
              </h3>
              <div className="space-y-4">
                {contacts.map((contact, index) => {
                  const Icon = contact.icon;
                  return (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon size={18} className="text-[#6366F1]" />
                      </div>
                      <span className="text-[#94A3B8] text-sm pt-2">{contact.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Column 2 - App Download (Hidden on Mobile) */}
            <div className="hidden md:block">
              <h3 
                className="text-white mb-5"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                Download App
              </h3>
              <div className="flex flex-col gap-3">
                <motion.a
                  href="#"
                  whileHover={{ scale: 1.02, x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-3 bg-black hover:bg-gray-900 text-white px-4 py-3 rounded-xl transition-colors border border-white/20"
                >
                  {/* Apple Logo */}
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                    <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                  </svg>
                  <div className="text-left">
                    <div className="text-[10px] leading-tight text-gray-300">Download on the</div>
                    <div className="leading-tight tracking-tight">App Store</div>
                  </div>
                </motion.a>
                
                <motion.a
                  href="#"
                  whileHover={{ scale: 1.02, x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-3 bg-black hover:bg-gray-900 text-white px-4 py-3 rounded-xl transition-colors border border-white/20"
                >
                  {/* Google Play Logo */}
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path d="M3.609 1.814L13.792 12 3.61 22.186a1.874 1.874 0 01-.103-1.844V3.658c.006-.638.262-1.249.103-1.844z" fill="url(#paint0_linear)"/>
                    <path d="M13.792 12l3.616 3.616-10.295 5.936c-.29.167-.609.267-.938.294L13.792 12z" fill="url(#paint1_linear)"/>
                    <path d="M13.792 12L6.175 4.384l10.295-5.936c.329.027.648.127.938.294L13.792 12z" fill="url(#paint2_linear)"/>
                    <path d="M13.792 12l3.616-3.616 3.254 1.876c.579.334.925.949.925 1.642s-.346 1.308-.925 1.642l-3.254 1.876L13.792 12z" fill="url(#paint3_linear)"/>
                    <defs>
                      <linearGradient id="paint0_linear" x1="8.569" y1="3.49" x2="-1.766" y2="13.825" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#00C3FF"/>
                        <stop offset="1" stopColor="#1E90FF"/>
                      </linearGradient>
                      <linearGradient id="paint1_linear" x1="11.018" y1="14.449" x2="2.283" y2="23.184" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FFE000"/>
                        <stop offset="1" stopColor="#FFBD00"/>
                      </linearGradient>
                      <linearGradient id="paint2_linear" x1="5.009" y1="1.817" x2="10.73" y2="7.538" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#00E676"/>
                        <stop offset="1" stopColor="#00C853"/>
                      </linearGradient>
                      <linearGradient id="paint3_linear" x1="22.216" y1="12" x2="12.792" y2="12" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FF1744"/>
                        <stop offset="1" stopColor="#F50057"/>
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="text-left">
                    <div className="text-[10px] leading-tight text-gray-300">GET IT ON</div>
                    <div className="leading-tight tracking-tight">Google Play</div>
                  </div>
                </motion.a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[#94A3B8] text-sm">
              © 2024 SSoK. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="text-[#94A3B8] hover:text-white transition-colors">
                이용약관
              </a>
              <a href="#" className="text-[#94A3B8] hover:text-white transition-colors">
                개인정보처리방침
              </a>
              <a href="#" className="text-[#94A3B8] hover:text-white transition-colors">
                고객센터
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}