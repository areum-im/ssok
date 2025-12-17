'use client';

import React, { useState, useEffect } from 'react';
import { getLayoutById, getPublicLayoutById, getLayoutByIdWithToken } from '@/app/api/layoutService';
import dynamic from 'next/dynamic';

const Canvas3D = dynamic(() => import('@/app/editor/components/Canvas3D'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-slate-100">3D 뷰어 로딩중...</div>
});

interface PartnerLayout3DViewerProps {
  layoutId: string;
  isPublic?: boolean;
  token?: string; // JWT 토큰 (선택적)
  standalone?: boolean; // Flutter 웹뷰에서 데이터 주입 모드
}

export default function PartnerLayout3DViewer({ layoutId, isPublic = false, token, standalone = false }: PartnerLayout3DViewerProps) {
  const [layoutData, setLayoutData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Standalone 모드: Flutter에서 데이터 주입을 기다림
    if (standalone) {
      console.log('[PartnerLayout3DViewer] Standalone mode - waiting for Flutter data injection');

      const handleFlutterData = (event: any) => {
        console.log('[PartnerLayout3DViewer] Received data from Flutter:', event.detail);
        try {
          const injectedData = event.detail.layoutData;
          console.log('[PartnerLayout3DViewer] injectedData type:', typeof injectedData);
          console.log('[PartnerLayout3DViewer] injectedData:', injectedData);

          let parsedData;

          // Flutter에서 jsonEncode로 이중 인코딩된 문자열이 전달됨
          if (typeof injectedData === 'string') {
            console.log('[PartnerLayout3DViewer] Parsing string data...');
            // 첫 번째 파싱: JSON 문자열 -> layoutData 문자열
            const firstParse = JSON.parse(injectedData);
            console.log('[PartnerLayout3DViewer] First parse result type:', typeof firstParse);

            // 두 번째 파싱: layoutData 문자열 -> 실제 객체
            if (typeof firstParse === 'string') {
              parsedData = JSON.parse(firstParse);
              console.log('[PartnerLayout3DViewer] Second parse completed');
            } else {
              parsedData = firstParse;
            }
          } else {
            parsedData = injectedData;
          }

          console.log('[PartnerLayout3DViewer] Final parsed data:', parsedData);
          console.log('[PartnerLayout3DViewer] Data structure:', {
            hasStore: !!parsedData?.store,
            hasWalls: !!parsedData?.walls,
            hasRooms: !!parsedData?.rooms,
            hasFurniture: !!parsedData?.furniture
          });

          setLayoutData(parsedData);
          setLoading(false);
        } catch (err) {
          console.error('[PartnerLayout3DViewer] Error parsing Flutter data:', err);
          setError('Flutter 데이터 파싱 실패: ' + (err as Error).message);
          setLoading(false);
        }
      };

      // 이벤트 리스너 등록
      window.addEventListener('flutterLayoutDataReady', handleFlutterData);

      // 이미 주입된 데이터가 있는지 확인
      if ((window as any).flutterLayoutData) {
        console.log('[PartnerLayout3DViewer] Flutter data already available');
        handleFlutterData({ detail: { layoutData: (window as any).flutterLayoutData } });
      }

      return () => {
        window.removeEventListener('flutterLayoutDataReady', handleFlutterData);
      };
    }

    // 일반 모드: API 호출
    async function fetchLayout() {
      try {
        setLoading(true);
        setError(null);

        console.log('[PartnerLayout3DViewer] layoutId:', layoutId, 'isPublic:', isPublic, 'hasToken:', !!token);

        let response;
        if (token) {
          // 토큰이 있는 경우 (모바일 웹뷰 등)
          response = await getLayoutByIdWithToken(layoutId, token);
        } else if (isPublic) {
          // 공개 뷰어일 경우 public API 사용
          response = await getPublicLayoutById(layoutId);
        } else {
          // 기본값: 파트너 마이페이지 등 (쿠키/로컬가드 사용)
          response = await getLayoutById(layoutId);
        }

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
  }, [layoutId, standalone]);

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
