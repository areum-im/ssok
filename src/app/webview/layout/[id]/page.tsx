
import PartnerLayout3DViewer from "@/app/partnerMyPage/components/PartnerLayout3DViewer";

interface PageProps {
    params: Promise<{
        id: string;
    }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function MobileLayoutViewPage({ params, searchParams }: PageProps) {
    const resolvedParams = await params;
    const resolvedSearchParams = await searchParams;
    const token = typeof resolvedSearchParams.token === 'string' ? resolvedSearchParams.token : undefined;
    const standalone = resolvedSearchParams.standalone === 'true';

    // 웹뷰용 페이지: 헤더/푸터 없이 오직 3D 뷰어만 렌더링
    return (
        <div className="w-full h-screen bg-slate-100">
            <PartnerLayout3DViewer
                layoutId={resolvedParams.id}
                isPublic={true}
                token={token}
                standalone={standalone}
            />
        </div>
    );
}
