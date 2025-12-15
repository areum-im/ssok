"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Logo from "./Logo";
import { Menu, X, Receipt, FileText, CheckCircle, Image } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import NotificationBell from "@/app/partnerMyPage/components/notifications/NotificationBell";

/**
 * 파트너 업체 전용 헤더 컴포넌트
 * 
 * 구조:
 * - 좌측: SSoK 로고
 * - 중앙: 파트너 전용 메뉴 (견적 요청, 내 견적서, 완료 내역, 포트폴리오)
 * - 우측: 알림, 프로필, 로그아웃
 */
export default function PartnerHeader() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // AuthContext에서 사용자 정보 가져오기
    const { isAuthenticated, user, logout } = useAuth();

    // 기본 프로필 이미지
    const defaultProfileImage = "/images/journey/go.png";

    // 로그아웃 핸들러
    const handleLogout = () => {
        logout();
        setIsMobileMenuOpen(false);
    };

    // 스크롤 이벤트 핸들러
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // 파트너 전용 네비게이션 메뉴
    const navItems = [
        {
            label: "견적 요청",
            href: "/partnerDashboard/requests",
            icon: Receipt
        },
        {
            label: "내 견적서",
            href: "/partnerDashboard/quotes",
            icon: FileText
        },
        {
            label: "완료 내역",
            href: "/partnerDashboard/completed",
            icon: CheckCircle
        },
        {
            label: "포트폴리오",
            href: "/partnerDashboard/portfolio",
            icon: Image
        },
    ];

    return (
        <motion.header
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "bg-white/80 backdrop-blur-xl shadow-lg" : "bg-transparent"
                }`}
        >
            <div className="max-w-7xl mx-auto px-6 md:px-12">
                <div className="flex items-center justify-between h-20">
                    {/* 좌측: 로고 */}
                    <motion.a
                        href="/"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="cursor-pointer"
                    >
                        <Logo
                            variant={isScrolled ? "default" : "default"}
                            size="md"
                            showText={true}
                        />
                    </motion.a>

                    {/* 중앙: 파트너 전용 메뉴 (Desktop) */}
                    <nav className="hidden md:flex items-center gap-8">
                        {navItems.map((item, index) => {
                            const IconComponent = item.icon;
                            return (
                                <motion.a
                                    key={index}
                                    href={item.href}
                                    whileHover={{ y: -2 }}
                                    className="flex items-center gap-2 text-[#1E293B] hover:text-[#6366F1] transition-colors"
                                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                                >
                                    <IconComponent className="w-5 h-5" />
                                    <span>{item.label}</span>
                                </motion.a>
                            );
                        })}
                    </nav>

                    {/* 우측: 알림, 프로필, 로그아웃 (Desktop) */}
                    <div className="hidden md:flex items-center gap-4">
                        {isAuthenticated && user ? (
                            <div className="flex items-center gap-4">
                                {/* 알림 벨 (VENDOR만 표시) */}
                                {user.role === "VENDOR" && <NotificationBell />}

                                {/* 프로필 이미지 (실제 데이터 바인딩) */}
                                <Link href="/partnerDashboard">
                                    <motion.div
                                        whileHover={{ scale: 1.1 }}
                                        className="w-10 h-10 rounded-full border-2 border-[#6366F1] overflow-hidden cursor-pointer"
                                    >
                                        <img
                                            src={user.profileImageUrl || defaultProfileImage}
                                            alt={user.companyName || user.name || "업체"}
                                            className="w-full h-full object-cover"
                                        />
                                    </motion.div>
                                </Link>

                                {/* 업체명 표시 (선택적) */}
                                <span className="text-sm font-medium text-[#1E293B]">
                                    {user.companyName || user.name || "파트너"}
                                </span>

                                {/* 로그아웃 버튼 */}
                                <button
                                    onClick={handleLogout}
                                    className="text-sm font-medium text-[#64748B] hover:text-[#1E293B] transition-colors"
                                >
                                    로그아웃
                                </button>
                            </div>
                        ) : (
                            // 로그인 안 된 경우 (일반적으로 발생하지 않음)
                            <Link href="/login">
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-6 py-2.5 text-[#1E293B] hover:text-[#6366F1] transition-colors cursor-pointer"
                                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                                >
                                    로그인
                                </motion.div>
                            </Link>
                        )}
                    </div>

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
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden border-t border-[#E2E8F0] py-4"
                    >
                        <nav className="flex flex-col gap-4">
                            {/* Navigation Items */}
                            {navItems.map((item, index) => {
                                const IconComponent = item.icon;
                                return (
                                    <a
                                        key={index}
                                        href={item.href}
                                        className="flex items-center gap-3 text-[#1E293B] hover:text-[#6366F1] transition-colors py-2"
                                        style={{ fontFamily: "GmarketSans, sans-serif" }}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        <IconComponent className="w-5 h-5" />
                                        {item.label}
                                    </a>
                                );
                            })}

                            {/* 하단 버튼 영역 */}
                            <div className="flex flex-col gap-3 pt-4 border-t border-[#E2E8F0]">
                                {isAuthenticated && user ? (
                                    <>
                                        <Link
                                            href="/partnerDashboard"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            <div className="flex items-center gap-3 px-2 py-2">
                                                {/* 알림 벨 (VENDOR만 표시) */}
                                                {user.role === "VENDOR" && (
                                                    <div className="mr-2">
                                                        <NotificationBell />
                                                    </div>
                                                )}
                                                <img
                                                    src={user.profileImageUrl || defaultProfileImage}
                                                    alt={user.companyName || user.name || "업체"}
                                                    className="w-8 h-8 rounded-full border border-[#6366F1]"
                                                />
                                                <span className="font-medium text-[#1E293B]">
                                                    {user.companyName || user.name || "파트너"}님
                                                </span>
                                            </div>
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            className="text-left px-2 py-2 text-[#64748B] hover:text-[#1E293B]"
                                        >
                                            로그아웃
                                        </button>
                                    </>
                                ) : (
                                    <Link
                                        href="/login"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        <div
                                            className="px-6 py-2.5 text-[#1E293B] hover:text-[#6366F1] transition-colors cursor-pointer"
                                            style={{ fontFamily: "GmarketSans, sans-serif" }}
                                        >
                                            로그인
                                        </div>
                                    </Link>
                                )}
                            </div>
                        </nav>
                    </motion.div>
                )}
            </div>
        </motion.header>
    );
}
