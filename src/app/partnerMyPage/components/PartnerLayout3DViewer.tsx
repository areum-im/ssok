'use client';

import React, { useState, useEffect } from 'react';
import { getLayoutById } from '@/app/api/layoutService';
import dynamic from 'next/dynamic';

const Canvas3D = dynamic(() => import('@/app/editor/components/Canvas3D'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-slate-100">3D 뷰어 로딩중...</div>
});

interface PartnerLayout3DViewerProps {
  layoutId: string;
}

export default function PartnerLayout3DViewer({ layoutId }: PartnerLayout3DViewerProps) {
  const [layoutData, setLayoutData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchLayout() {
      try {
        setLoading(true);
        setError(null);

        console.log('[PartnerLayout3DViewer] layoutId:', layoutId);
        const response = await getLayoutById(layoutId);
        console.log('[PartnerLayout3DViewer] API 응답:', response);

        // layoutData는 JSON 문자열일 수 있으므로 파싱
        let parsedData;
        if (typeof response.layoutData === 'string') {
          console.log('[PartnerLayout3DViewer] layoutData는 문자열, 파싱 중...');
          parsedData = JSON.parse(response.layoutData);
        } else {
          console.log('[PartnerLayout3DViewer] layoutData는 이미 객체');
          parsedData = response.layoutData;
        }

        console.log('[PartnerLayout3DViewer] 파싱된 데이터:', parsedData);
        setLayoutData(parsedData);
      } catch (err) {
        console.error('[PartnerLayout3DViewer] 레이아웃 로드 실패:', err);
        setError('레이아웃을 불러올 수 없습니다.');
      } finally {
        setLoading(false);
      }
    }

    if (layoutId) {
      console.log('[PartnerLayout3DViewer] fetchLayout 시작');
      fetchLayout();
    } else {
      console.log('[PartnerLayout3DViewer] layoutId가 없습니다');
    }
  }, [layoutId]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">3D 도면을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100">
        <div className="text-center text-destructive">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!layoutData) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100">
        <p className="text-muted-foreground">레이아웃 데이터가 없습니다.</p>
      </div>
    );
  }

  // layoutData 구조 확인 (V2 vs V1)
  const sourceData = layoutData.store || layoutData;

  // layoutData를 Canvas3D의 initialData 형식으로 변환
  const initialData = {
    walls: sourceData.walls || [],
    rooms: sourceData.rooms || [],
    furniture: sourceData.furniture || []
  };

  return (
    <div className="w-full h-full">
      <Canvas3D
        readOnly={true}
        initialData={initialData}
      />
    </div>
  );
}
