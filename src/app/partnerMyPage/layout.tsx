import PartnerHeader from "@/components/PartnerHeader";

export default function PartnerLayout({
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
