'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import PartnerProfileAndSettings from './PartnerProfileAndSettings';
export default function ProfileAndSettingsPage() {
    // URL에서 section 파라미터 읽기 (?section=profile 또는 ?section=settings)
    const searchParams = useSearchParams();
    const section = searchParams?.get('section') as 'profile' | 'settings' | null;

    return (
        <PartnerProfileAndSettings
            onNavigate={(page) => {
                // 다른 페이지로 이동할 때 사용 (예: 포트폴리오 페이지로)
                window.location.href = `/partnerDashboard/${page}`;
            }}
            initialSection={section || 'profile'} // URL 파라미터가 없으면 기본값 'profile'
        />
    );
}