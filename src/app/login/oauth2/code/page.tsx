'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { setAuthToken } from '@/app/api/authConfig';
import { fetchMyProfile } from '@/app/api/userService';

function OAuth2LoginHandler() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { login } = useAuth();

    useEffect(() => {
        const token = searchParams.get('token');
        const error = searchParams.get('error');

        if (error) {
            alert('로그인에 실패했습니다: ' + error);
            router.push('/login');
            return;
        }

        if (token) {
            // 1. 토큰 저장
            setAuthToken(token);

            // 2. 사용자 프로필 조회 및 로그인 처리
            fetchMyProfile()
                .then((user) => {
                    login(user);
                    router.push('/main');
                })
                .catch((err) => {
                    console.error("Profile fetch failed:", err);
                    alert('사용자 정보를 불러오는데 실패했습니다.');
                    router.push('/login');
                });
        } else {
            // 토큰이 없으면 로그인 페이지로 이동 (잘못된 접근)
            // router.push('/login'); 
            // Note: strict mode에서 두 번 실행될 수 있으므로, 토큰이 없을 때 바로 리다이렉트하면 
            // 마운트 시점에 잠시 보였다가 바로 이동할 수 있습니다.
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
