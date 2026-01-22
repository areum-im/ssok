/**
 * 파트너 대시보드 레이아웃
 * RootLayout에서 이미 PartnerHeader를 렌더링하므로,
 * 여기서는 children만 렌더링합니다.
 */
export default function PartnerDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
