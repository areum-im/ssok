'use client';
import Script from 'next/script';
import { useEffect, useRef } from 'react';
export default function KakaoMap() {
  // 1. 지도를 담을 영역의 DOM 레퍼런스
  const mapRef = useRef<HTMLDivElement>(null);
  const KAKAO_SDK_URL = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_APP_JS_KEY}&autoload=false`;

  console.log("KAKAO_SDK_URL:", KAKAO_SDK_URL); // 디버깅용 로그 추가

  // 2. 지도를 초기화하는 함수
  const initMap = () => {
    console.log("initMap called, checking window.kakao:", window.kakao); // 디버깅용 로그 추가
    // window.kakao가 로드된 후 실행됨
    if (window.kakao && window.kakao.maps) {
      window.kakao.maps.load(() => {
        if (mapRef.current) {
          const options = {
            center: new window.kakao.maps.LatLng(37.566826, 126.9786567), // 서울시청 좌표
            level: 3,
          };
          new window.kakao.maps.Map(mapRef.current, options);
          console.log("Kakao Map initialized successfully!"); // 디버깅용 로그 추가
        }
      });
    } else {
      console.error("window.kakao or window.kakao.maps is not available."); // 디버깅용 로그 추가
    }
  };
  return (
    <>
      {/* 3. Next.js Script 컴포넌트 사용
        - strategy="afterInteractive": 페이지 로드 후 스크립트 로드 (성능 최적화)
        - onReady: 스크립트 로드가 완료되면 initMap 실행
      */}
      <Script
        src={KAKAO_SDK_URL}
        strategy="afterInteractive"
        onReady={initMap}
      />
      <div
        ref={mapRef}
        style={{ width: '100%', height: '400px' }}
      ></div>
    </>
  );
}