"use client";

import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Search,
  ArrowLeft,
  Home,
  X,
  Building2,
} from "lucide-react";
import Script from "next/script";

declare global {
  interface Window {
    kakao: any;
    daum: any;

  }
}

interface FloorPlanSearchProps {
  onSelectFloorPlan: (floorPlan: any) => void;
  onBack: () => void;
}

export default function FloorPlanSearch({
  onSelectFloorPlan,
  onBack,
}: FloorPlanSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAddress, setSelectedAddress] = useState<any>(null);
  const [foundAddress, setFoundAddress] = useState<any>(null); // New state for found address
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // [추가] 지도, 변환기, 마커 객체를 담아둘 저장소 생성
  const mapRef = useRef<any>(null);
  const geocoderRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  //

  // [추가] 주소(문자열)를 받아서 -> 좌표(숫자)로 변환하고 -> 지도를 이동시키는 핵심 함수
  const searchAddrToCoord = (address: string) => {
    const geocoder = geocoderRef.current;
    const map = mapRef.current;

    // 1. 방어 코드
    if (!geocoder || !map) {
      console.error("❌ 지도가 아직 준비되지 않았습니다. (Geocoder or Map is null)");
      alert("지도가 로딩 중입니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    // 2. 주소 검색 실행
    console.log(`🔍 주소 검색 시작: ${address}`); // 확인용 로그

    geocoder.addressSearch(address, (result: any, status: any) => {
      console.log(`📡 검색 결과 상태: ${status}`, result); // 확인용 로그

      // 검색 성공
      if (status === window.kakao.maps.services.Status.OK) {
        // 검색 결과에서 첫 번째 위치의 좌표를 가져옵니다.
        const coords = new window.kakao.maps.LatLng(result[0].y, result[0].x);

        // 3. 지도 중심 이동
        map.setCenter(coords);

        // 4. 기존 마커 삭제 후 새 마커 추가 (마커가 계속 쌓이는 것 방지)
        if (markerRef.current) markerRef.current.setMap(null);

        const marker = new window.kakao.maps.Marker({ map, position: coords });
        markerRef.current = marker;
        map.setLevel(3);

       console.log(`✅ 지도 이동 완료!`);
      } else {
        console.error("❌ 주소 변환 실패:", status);
        alert(`주소를 찾을 수 없습니다. (에러 코드: ${status})`);
      }
    });
  };

  // 카카오 지도 API 초기화 함수
  const initKakaoMap = () => {
    // 1. window.kakao와 kakao.maps 객체가 존재하는지 확인, SDK가 완전히 로드되었는지 확인하는 안전장치
    if (window.kakao && window.kakao.maps) {
      // 2. window.kakao.maps.load() 함수를 통해 SDK 로딩 완료 시점 보장, autoload=false 옵션을 사용했기 때문에 이 함수를 호출해야 함
      window.kakao.maps.load(() => {
        const mapContainer = document.getElementById("kakao-map");
        // 컨테이너가 없으면 초기화를 진행하지 않습니다.
        if (!mapContainer) return;

        // 지도가 표시될 기본 위치(예: 서울 시청)와 확대 레벨을 설정합니다.
        const mapOption = {
          center: new window.kakao.maps.LatLng(37.566826, 126.9786567), // 서울 시청
          level: 3, // 지도의 확대 레벨
        };

        // 3. 지도를 생성합니다.
        const map = new window.kakao.maps.Map(mapContainer, mapOption);
        console.log("✅ 카카오 지도 객체가 성공적으로 생성되었습니다!", map);

        // 생성된 지도를 'mapRef'에 저장
        // 이유: 나중에 주소 검색 함수(searchAddrToCoord)에서 지도를 움직이려면 이 변수가 필요
        mapRef.current = map;

        // 📌 services 객체가 존재하는지 한 번 더 확인하는 안전장치
        // window.kakao.maps.services가 로드되었는지 확인 후 Geocoder 생성
        if (window.kakao.maps.services) {
          // 이 영역 안에서는 services 라이브러리가 사용 가능함을 보장합니다.
          const geocoder = new window.kakao.maps.services.Geocoder();
          geocoderRef.current = geocoder; // 👈 Geocoder 객체 저장
          console.log("✅ 카카오 Geocoder 객체가 성공적으로 생성되었습니다!");
        } else {
          console.error("⚠️ services 라이브러리가 로드되지 않았습니다.");
        }
      });
    }
  };


  // Kakao Postcode API Handler
  const handleAddressSearch = () => {
    // Geocoder 객체가 없으면 경고 후 중단 (initKakaoMap이 아직 완료 안 된 경우)
    if (!geocoderRef.current) {
      alert("지도를 불러오는 중입니다. 잠시만 기다려주세요.");
      return;
    }

    if (typeof window !== "undefined" && window.daum && window.daum.Postcode) {
      new window.daum.Postcode({
        oncomplete: function (data: any) {
          console.log("📦 선택된 주소 데이터:", data); // 데이터가 잘 오는지 확인

          // 팝업에서 검색 결과 항목을 클릭했을때 실행할 코드를 작성하는 부분입니다.
          // 예제를 참고하여 원하는 로직을 구현합니다.
          const fullAddress = data.roadAddress || data.jibunAddress; // 도로명 주소 또는 지번 주소
          const extraAddress =
            data.bname + (data.apartment ? " " + data.apartment : ""); // 법정동명 + 아파트/건물명

          setFoundAddress({
            zonecode: data.zonecode,
            address: fullAddress,
            extraAddress: extraAddress,
            buildingName: data.buildingName,
            roadAddress: data.roadAddress,
            jibunAddress: data.jibunAddress,
            sido: data.sido,
            sigungu: data.sigungu,
            bname: data.bname,
            apartment: data.apartment,
            // 기타 필요한 정보도 저장 가능
          });
          setSearchQuery(fullAddress); // 검색창에 주소 반영

          // 📌 핵심 로직: Geocoding (주소를 좌표로 변환) 시작!
          // 주소 정보를 기반으로 좌표를 검색하는 함수를 호출합니다.
          searchAddrToCoord(fullAddress);
        },

      }).open();
    } else {
      alert(
        "주소 검색 스크립트를 불러오지 못했습니다."
      );
    }
  };

  return (
    <div className="min-h-screen pt-0 bg-[#F8FAFC] flex">
      {/* PC 사이드바 */}
      <div className="hidden md:flex w-[400px] bg-white border-r border-[#E2E8F0] flex-col h-[calc(100vh-80px)] overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3 mb-4">
            <motion.button onClick={onBack} className="p-2 hover:bg-[#F8FAFC] rounded-xl">
              <ArrowLeft className="w-5 h-5 text-[#64748B]" />
            </motion.button>
            <h2 className="text-[#1E293B]" style={{ fontFamily: "GmarketSans, sans-serif" }}>SSoK</h2>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
            <input
              type="text"
              placeholder="아파트, 주소 또는 건물명"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddressSearch()}
              className="w-full pl-12 pr-24 py-3 border-2 border-[#E2E8F0] rounded-xl focus:border-[#6366F1] focus:outline-none"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
            <button
              onClick={handleAddressSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-[#6366F1] text-white rounded-lg hover:bg-[#5558E3] text-sm"
            >
              검색
            </button>
          </div>
        </div>

        {/* 결과 표시 영역 */}
        <div className="flex-1 overflow-y-auto">
          {foundAddress ? (
            <div className="flex flex-col h-full">
              <div className="flex-1 p-6">
                <div className="flex justify-between mb-6">
                  <h3 className="text-[#1E293B]">선택된 주소 정보</h3>
                  <button onClick={() => setFoundAddress(null)}>
                    <X className="w-5 h-5 text-[#64748B]" />
                  </button>
                </div>
                <div className="bg-indigo-50 rounded-xl p-5 mb-5 border border-indigo-100">
                  <h4 className="text-xl mb-3">{foundAddress.buildingName || foundAddress.address}</h4>
                  <div className="text-sm text-gray-600 space-y-2">
                    <p>도로명: {foundAddress.roadAddress}</p>
                    <p>지번: {foundAddress.jibunAddress}</p>
                  </div>
                </div>
              </div>
              <div className="p-4 border-t bg-white">
                <button
                  onClick={() => onSelectFloorPlan(foundAddress)}
                  className="w-full py-4 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3]"
                >
                  이삿짐 배치하기
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <Building2 className="w-12 h-12 mb-3 opacity-50" />
              <p>주소를 검색하여 건물을 선택하세요</p>
            </div>
          )}
        </div>
      </div>

      {/* 모바일 헤더 */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-[#E2E8F0] z-30 p-4">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={onBack}><ArrowLeft className="w-5 h-5" /></button>
          <h2>SSoK</h2>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            readOnly
            onClick={handleAddressSearch}
            placeholder="터치하여 주소 검색"
            value={searchQuery}
            className="w-full pl-12 py-3 border-2 rounded-xl focus:border-[#6366F1] outline-none"
          />
        </div>
      </div>

      {/* 지도 영역 */}
      <div className="flex-1 relative h-[calc(100vh-80px)] md:h-[calc(100vh-80px)]">
        <div className="md:hidden h-[140px]"></div>
        <div id="kakao-map" className="absolute inset-0"></div>

        {/* 👇 [추가] 이것이 없어서 "스크립트 오류" 알림창이 떴던 겁니다! */}
        <Script
          src="https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js"
          strategy="afterInteractive"
        />

        <Script
          src={`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_APP_JS_KEY}&libraries=services&autoload=false`}
          strategy="afterInteractive"
          onLoad={initKakaoMap}
        />
      </div>
    </div>
  );
}
