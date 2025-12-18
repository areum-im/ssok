"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Logo from "./Logo";
import { Menu, X, Receipt, FileText, CheckCircle, Image, User, Settings, LogOut } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import NotificationBell from "@/app/partnerMyPage/components/notifications/NotificationBell";

export default function PartnerHeader() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

    // 1. useAuth Hook을 통해 전역 상태 가져오기
    const { isAuthenticated, user, logout } = useAuth();

    // 기본 이미지 (user?.profileImageUrl이 없을 때 대비)
    const defaultProfileImage = "/images/journey/go.png";

    // user role에 따른 마이페이지 경로 설정 함수
    const getMyPageLink = () => {
        // user가 존재하고 role이 'VENDOR'면 기업 마이페이지 (/partnerMyPage), 아니면 일반 사용자 마이페이지 (/userMyPage)
        return user?.role === "VENDOR" ? "/partnerMyPage" : "/userMyPage";
    };

    const handleLogout = () => {
        logout(); // ✅ 실제 로그아웃 함수 호출
        setIsMobileMenuOpen(false);
    };

    // Outside click handler
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (isProfileDropdownOpen && !target.closest('.profile-dropdown-container')) {
                setIsProfileDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isProfileDropdownOpen]);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // 파트너용 navItems로 교체
    const navItems = [
        {
            label: "받은 견적",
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
                    {/* Logo - 로고 클릭 시 / (홈) 경로로 이동하도록 수정 */}
                    <motion.a
                        href="/partnerDashboard/main"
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

                    {/* Desktop Navigation (생략) */}
                    <nav className="hidden md:flex items-center gap-8">
                        {navItems.map((item, index) => (
                            <motion.a
                                key={index}
                                href={item.href}
                                whileHover={{ y: -2 }}
                                className="text-[#1E293B] hover:text-[#6366F1] transition-colors"
                                style={{ fontFamily: "GmarketSans, sans-serif" }}
                            >
                                {item.label}
                            </motion.a>
                        ))}
                    </nav>

                    {/* CTA Buttons (Desktop) */}
                    <div className="hidden md:flex items-center gap-4">
                        {/* 로그인 상태 확인 */}
                        {isAuthenticated && user ? (
                            // [로그인 후]
                            <div className="flex items-center gap-4 profile-dropdown-container relative">
                                {/* VENDOR인 경우에만 알림 벨 표시 */}
                                {user.role === "VENDOR" && <NotificationBell />}

                                {/* // 수정 후 (그대로 유지) */}
                                <span className="text-sm font-medium text-[#1E293B]">
                                    {user.companyName || user.name || "파트너"}
                                </span>

                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                                    className="w-10 h-10 rounded-full border-2 border-[#6366F1] overflow-hidden cursor-pointer relative"
                                >
                                    <img
                                        src={user.profileImageUrl || defaultProfileImage}
                                        alt={user.companyName || user.name || "업체"}
                                        className="w-full h-full object-cover"
                                    />
                                </motion.div>

                                {/* Profile Dropdown */}
                                {isProfileDropdownOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="absolute right-0 top-16 w-56 bg-white rounded-xl shadow-2xl border border-[#E2E8F0] overflow-hidden z-50"
                                    >
                                        {/* 업체 정보 */}
                                        <div className="p-4 border-b border-[#E2E8F0]">
                                            <p
                                                className="text-[#1E293B] mb-1"
                                                style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                            >
                                                {user.companyName || user.name || "파트너"}
                                            </p>
                                            <p className="text-[#64748B] text-sm">
                                                파트너 업체
                                            </p>
                                        </div>

                                        {/* 메뉴 */}
                                        <div className="p-2">
                                            <Link href="/partnerDashboard/PartnerProfileAndSettings?section=profile">
                                                <button
                                                    onClick={() => setIsProfileDropdownOpen(false)}
                                                    className="w-full px-4 py-3 text-left text-[#1E293B] hover:bg-[#F8FAFC] rounded-xl transition-colors flex items-center gap-3"
                                                >
                                                    <User className="w-4 h-4 text-[#64748B]" />
                                                    <span>내 정보</span>
                                                </button>
                                            </Link>
                                            <Link href="/partnerDashboard/PartnerProfileAndSettings?section=settings">
                                                <button
                                                    onClick={() => setIsProfileDropdownOpen(false)}
                                                    className="w-full px-4 py-3 text-left text-[#1E293B] hover:bg-[#F8FAFC] rounded-xl transition-colors flex items-center gap-3"
                                                >
                                                    <Settings className="w-4 h-4 text-[#64748B]" />
                                                    <span>설정</span>
                                                </button>
                                            </Link>
                                            <div className="h-px bg-[#E2E8F0] my-2" />
                                            <button
                                                onClick={() => {
                                                    handleLogout();
                                                    setIsProfileDropdownOpen(false);
                                                }}
                                                className="w-full px-4 py-3 text-left text-red-500 hover:bg-red-50 rounded-xl transition-colors flex items-center gap-3"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                <span>로그아웃</span>
                                            </button>
                                        </div>
                                    </motion.div>
                                )}

                                {/* 로그아웃 버튼 (생략) */}
                                <button
                                    onClick={handleLogout}
                                    className="text-sm font-medium text-[#64748B] hover:text-[#1E293B] transition-colors"
                                >
                                    로그아웃
                                </button>
                            </div>
                        ) : (
                            // [로그인 전] (생략)
                            <>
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

                                <Link href="/join">
                                    <motion.div
                                        whileHover={{
                                            scale: 1.05,
                                            boxShadow: "0 10px 30px rgba(99, 102, 241, 0.3)",
                                        }}
                                        whileTap={{ scale: 0.95 }}
                                        className="px-6 py-2.5 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all cursor-pointer"
                                        style={{ fontFamily: "GmarketSans, sans-serif" }}
                                    >
                                        시작하기
                                    </motion.div>
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button (생략) */}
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
                            {/* Navigation Items (생략) */}
                            {navItems.map((item, index) => (
                                <a
                                    key={index}
                                    href={item.href}
                                    className="text-[#1E293B] hover:text-[#6366F1] transition-colors py-2"
                                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    {item.label}
                                </a>
                            ))}

                            {/* 하단 버튼 영역 */}
                            <div className="flex flex-col gap-3 pt-4 border-t border-[#E2E8F0]">
                                {/* isLoggedIn 대신 isAuthenticated, userProfile 대신 user 사용 */}
                                {isAuthenticated && user ? (
                                    // [로그인 후]
                                    <>
                                        {/* user role에 따라 mypage 링크 설정 적용 완료 */}
                                        <Link
                                            href="/partnerDashboard"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            <div className="flex items-center gap-3 px-2 py-2">
                                                {/* VENDOR인 경우에만 알림 벨 표시 */}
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
                                    // [로그인 전]
                                    <>
                                        {/* 모바일 로그인 버튼 클래스 수정 */}
                                        <Link
                                            href="/login"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            <div className="px-6 py-2.5 text-[#1E293B] hover:text-[#6366F1] transition-colors cursor-pointer"
                                                style={{ fontFamily: "GmarketSans, sans-serif" }}
                                            >
                                                로그인
                                            </div>
                                        </Link>
                                        <Link
                                            href="/join"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            {/* 모바일 시작하기 버튼 클래스 수정 */}
                                            <div className="px-6 py-2.5 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all cursor-pointer"
                                                style={{ fontFamily: "GmarketSans, sans-serif" }}
                                            >
                                                시작하기
                                            </div>
                                        </Link>
                                    </>
                                )}
                            </div>
                        </nav>
                    </motion.div>
                )}
            </div>
        </motion.header >
    );
}