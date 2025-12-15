import PartnerHeader from "@/components/PartnerHeader";

/**
 * 파트너 대시보드 레이아웃
 * 모든 파트너 대시보드 페이지에 공통으로 적용되는 레이아웃입니다.
 */
export default function PartnerDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-background">
            {/* 파트너 전용 헤더 */}
            <PartnerHeader />

            {/* 헤더 높이만큼 여백 추가 (fixed header 대응) */}
            <div className="pt-20">
                {children}
            </div>
        </div>
    );
}
