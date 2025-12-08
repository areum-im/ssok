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

        const response = await getLayoutById(layoutId);

        // layoutData는 JSON 문자열일 수 있으므로 파싱
        let parsedData;
        if (typeof response.layoutData === 'string') {
          parsedData = JSON.parse(response.layoutData);
        } else {
          parsedData = response.layoutData;
        }

        setLayoutData(parsedData);
      } catch (err) {
        console.error('레이아웃 로드 실패:', err);
        setError('레이아웃을 불러올 수 없습니다.');
      } finally {
        setLoading(false);
      }
    }

    if (layoutId) {
      fetchLayout();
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

  // layoutData를 Canvas3D의 initialData 형식으로 변환
  const initialData = {
    walls: layoutData.walls || [],
    rooms: layoutData.rooms || [],
    furniture: layoutData.furniture || []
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
