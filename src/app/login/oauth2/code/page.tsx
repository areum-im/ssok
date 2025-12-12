'use client';

import { useEffect, Suspense, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { setAuthToken } from '@/app/api/authConfig';
import { fetchMyProfile } from '@/app/api/userService';

function OAuth2LoginHandler() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { login } = useAuth();
    const processedRef = useRef(false); // ✅ 무한 루프 방지

    useEffect(() => {
        // ✅ 이미 처리했으면 스킵
        if (processedRef.current) {
            console.log("⏭️ 이미 처리됨, 스킵");
            return;
        }

        const token = searchParams.get('token');
        const error = searchParams.get('error');

        console.log("🔐 OAuth2 콜백 처리 시작:", { token: token ? "있음" : "없음", error });

        if (error) {
            console.error("❌ OAuth2 에러:", error);
            alert('로그인에 실패했습니다: ' + error);
            processedRef.current = true; // ✅ 처리 완료 표시
            router.push('/login');
            return;
        }

        if (token) {
            console.log("✅ 토큰 받음, 저장 중...");
            processedRef.current = true; // ✅ 처리 완료 표시

            // 1. 토큰 저장
            setAuthToken(token);

            console.log("📡 사용자 프로필 조회 시작...");
            // 2. 사용자 프로필 조회 및 로그인 처리
            fetchMyProfile()
                .then((user) => {
                    console.log("✅ 프로필 조회 성공:", user);
                    login(user);
                    // ✅ /main 대신 / (홈페이지)로 리다이렉트
                    router.push('/');
                })
                .catch((err) => {
                    console.error("❌ 프로필 조회 실패:", err);
                    alert('사용자 정보를 불러오는데 실패했습니다.');
                    router.push('/login');
                });
        } else {
            console.warn("⚠️ 토큰 없음");
        }
    }, [searchParams, router, login]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5EBE4]">
            <div className="w-16 h-16 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <div className="text-xl font-bold text-gray-700">로그인 처리 중입니다...</div>
        </div>
    );
}

export default function Page() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#F5EBE4]">로딩 중...</div>}>
            <OAuth2LoginHandler />
        </Suspense>
    );
}
