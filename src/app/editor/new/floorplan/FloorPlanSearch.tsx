"use client";

import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  ArrowLeft,
  Home,
  X,
  Building2,
  Menu,
} from "lucide-react";
import { useRouter } from "next/navigation";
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

  // 👈 📌 추가: 지도 객체와 Geocoder 객체를 저장할 상태 (Ref 사용 권장)
  const mapRef = useRef<any>(null);
  const geocoderRef = useRef<any>(null);
  //

  /**
   * @description 주소 문자열을 좌표로 변환하고, 지도 중심을 이동시키며 마커를 표시하는 함수
   * @param address 검색된 전체 주소 (도로명 또는 지번)
   */
  const searchAddrToCoord = (address: string) => {
    const geocoder = geocoderRef.current;
    const map = mapRef.current;

    if (!geocoder || !map) {
      console.error("Geocoder 또는 Map 객체가 초기화되지 않았습니다.");
      return;
    }

    // 주소로 좌표를 검색합니다.
    geocoder.addressSearch(address, (result: any, status: any) => {
      // 검색 성공
      if (status === window.kakao.maps.services.Status.OK) {
        // 검색 결과에서 첫 번째 위치의 좌표를 가져옵니다.
        const coords = new window.kakao.maps.LatLng(result[0].y, result[0].x);

        // 1. 지도 중심을 이동시킵니다.
        map.setCenter(coords);

        // 2. 마커를 표시합니다. (선택 사항)
        // 기존에 마커가 있다면 제거하는 로직이 필요하지만, 여기서는 간단히 새로 만듭니다.
        const marker = new window.kakao.maps.Marker({
          map: map,
          position: coords,
        });

        console.log(
          `✅ 주소 검색 성공! 좌표: (${result[0].x}, ${result[0].y})`
        );

        // 3. 지도의 확대 레벨을 적절히 조정합니다. (선택 사항)
        map.setLevel(3);
      } else {
        // 검색 실패
        alert(
          `주소(${address})를 좌표로 변환하는 데 실패했습니다. 오류: ${status}`
        );
      }
    });
  };

  const initKakaoMap = () => {
    // 1. window.kakao와 kakao.maps 객체가 존재하는지 확인합니다.
    // SDK가 완전히 로드되었는지 확인하는 안전장치입니다.
    if (window.kakao && window.kakao.maps) {
      // 2. window.kakao.maps.load() 함수를 통해 SDK 로딩 완료 시점을 보장합니다.
      // autoload=false 옵션을 사용했기 때문에 이 함수를 호출해야 합니다.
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

        // 📌 [수정] services 객체가 존재하는지 한 번 더 확인하는 안전장치
        // window.kakao.maps.services가 로드되었는지 확인 후 Geocoder를 생성합니다.
        if (window.kakao.maps.services) {
          // 이 영역 안에서는 services 라이브러리가 사용 가능함을 보장합니다.
          const geocoder = new window.kakao.maps.services.Geocoder();
          geocoderRef.current = geocoder; // 👈 Geocoder 객체 저장
          console.log("✅ 카카오 Geocoder 객체가 성공적으로 생성되었습니다!");
        } else {
          console.error(
            "⚠️ Kakao Map Services 라이브러리 로딩에 문제가 발생했습니다. 스크립트 URL의 libraries 파라미터를 확인해주세요."
          );
        }

        // TODO: 📌 추후 검색 결과에 따라 마커 표시 로직 등을 여기에 추가하세요.
        // 이 페이지에서는 Kakao Postcode API를 쓰시니, 주소 검색 후 좌표를 얻어
        // 지도 중심을 옮기거나 마커를 표시하는 기능이 추가되어야 합니다.
      });
    }
  };

  const handleAddressSelect = (address: any) => {
    setSelectedAddress(address);
  };

  const handleConfirm = () => {
    if (selectedAddress) {
      onSelectFloorPlan(selectedAddress);
    }
  };

  // Kakao Postcode API Handler
  const handleAddressSearch = () => {
    // Geocoder 객체가 없으면 경고 후 중단 (initKakaoMap이 아직 완료 안 된 경우)
    if (!geocoderRef.current) {
      alert("지도 시스템 초기화 중입니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    if (typeof window !== "undefined" && window.daum && window.daum.Postcode) {
      new window.daum.Postcode({
        oncomplete: function (data: any) {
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

        onclose: function (state: any) {
          // 팝업 닫을 때 실행될 코드
          if (state === "SKIP") {
            // 사용자가 "X" 버튼을 눌렀을 때
          } else if (state === "COMPLETE_CLOSE") {
            // 검색 결과 선택 후 팝업이 닫혔을 때
          }
        },
      }).open();
    } else {
      alert(
        "카카오 주소 검색 API 스크립트가 로드되지 않았거나 오류가 발생했습니다."
      );
    }
  };

  return (
    <div className="min-h-screen pt-0 bg-[#F8FAFC] flex">
      {/* Desktop Left Sidebar */}
      <div className="hidden md:flex w-[400px] bg-white border-r border-[#E2E8F0] flex-col h-[calc(100vh-80px)] overflow-hidden">
        {/* Back Button & Title */}
        <div className="p-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3 mb-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onBack}
              className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#64748B]" />
            </motion.button>
            <h2
              className="text-[#1E293B]"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              SSoK
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
            <input
              type="text"
              placeholder="아파트, 주소 또는 건물명을 입력하세요."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-24 py-3 border-2 border-[#E2E8F0] rounded-xl focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddressSearch} // 카카오 주소 검색 API 호출
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-[#6366F1] text-white rounded-lg hover:bg-[#5558E3] transition-colors text-sm"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              검색
            </motion.button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          {foundAddress ? ( // foundAddress가 있으면 상세 정보 표시
            <div className="flex flex-col h-full">
              <div className="flex-1 p-6 overflow-y-auto">
                {/* Close Button */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-[#6366F1]/10 rounded-xl flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-[#6366F1]" />
                    </div>
                    <h3
                      className="text-[#1E293B]"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      선택된 주소 정보
                    </h3>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setFoundAddress(null)}
                    className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
                  >
                    <X className="w-5 h-5 text-[#64748B]" />
                  </motion.button>
                </div>

                {/* Building Name Card */}
                <div className="bg-gradient-to-br from-[#6366F1]/10 to-[#8B5CF6]/10 rounded-xl p-5 mb-5 border border-[#6366F1]/20">
                  <h4
                    className="text-[#1E293B] text-xl mb-3"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    {foundAddress.buildingName || foundAddress.address}
                  </h4>

                  {/* Address Information */}
                  <div className="space-y-3">
                    {/* Road Address */}
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-white/80 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Home className="w-3.5 h-3.5 text-[#6366F1]" />
                      </div>
                      <div className="flex-1">
                        <p
                          className="text-[#64748B] text-xs mb-1"
                          style={{ fontFamily: "GmarketSans, sans-serif" }}
                        >
                          도로명
                        </p>
                        <p
                          className="text-[#1E293B] text-sm"
                          style={{ fontFamily: "GmarketSans, sans-serif" }}
                        >
                          {foundAddress.roadAddress || "N/A"}
                        </p>
                      </div>
                    </div>

                    {/* Lot Address */}
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-white/80 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-[#6366F1]" />
                      </div>
                      <div className="flex-1">
                        <p
                          className="text-[#64748B] text-xs mb-1"
                          style={{ fontFamily: "GmarketSans, sans-serif" }}
                        >
                          지번 주소
                        </p>
                        <p
                          className="text-[#1E293B] text-sm"
                          style={{ fontFamily: "GmarketSans, sans-serif" }}
                        >
                          {foundAddress.jibunAddress || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floor Plan Preview */}
                <div>
                  <h4
                    className="text-[#1E293B] text-sm mb-3"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    도면 정보 (Placeholder)
                  </h4>
                  <div className="relative group">
                    <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#F8FAFC] border-2 border-[#E2E8F0] mb-3 flex items-center justify-center text-[#64748B]">
                      {/* TODO: 여기에 실제 도면 미리보기 로직 추가 */}
                      도면 미리보기가 여기에 표시됩니다.
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-2.5 bg-white border-2 border-[#E2E8F0] text-[#6366F1] rounded-xl hover:border-[#6366F1] hover:bg-[#6366F1]/5 transition-all"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      더보기
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Confirm Button - Fixed at bottom */}
              <div className="p-4 border-t border-[#E2E8F0] bg-white">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelectFloorPlan(foundAddress)} // foundAddress 전달
                  className="w-full py-4 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all flex items-center justify-center gap-2"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  <span>이삿짐 배치하기</span>
                </motion.button>
              </div>
            </div>
          ) : (
            // Initial State or No Results
            <div className="flex items-center justify-center h-full p-8">
              <div className="text-center">
                <Building2 className="w-12 h-12 text-[#64748B] mx-auto mb-3 opacity-50" />
                <p
                  className="text-[#64748B]"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  주소를 검색하거나 지도에서
                </p>
                <p
                  className="text-[#64748B]"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  건물을 선택하세요
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Header - Only visible on mobile */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-[#E2E8F0] z-30">
        {" "}
        {/* pt-20 제거 */}
        <div className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onBack}
              className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#64748B]" />
            </motion.button>
            <h2
              className="text-[#1E293B]"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              SSoK
            </h2>
          </div>

          {/* Mobile Search Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
            <input
              type="text"
              placeholder="아파트, 주소 또는 건물명을 입력하세요."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border-2 border-[#E2E8F0] rounded-xl focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
          </div>
        </div>
      </div>

      {/* Right Map Area */}
      <div className="flex-1 relative h-[calc(100vh-80px)] md:h-[calc(100vh-80px)]">
        {/* Add top padding on mobile to account for fixed header */}
        <div className="md:hidden h-[140px]"></div>

        {/* Kakao Map Container */}
        <div id="kakao-map" className="absolute inset-0"></div>

        {/* Kakao Map API Notice - Bottom right (Optional, can be removed after full integration) */}
        <div className="absolute bottom-8 right-8 z-10">
          <p
            className="text-[#64748B] text-sm text-right bg-white/70 p-1 rounded"
            style={{ fontFamily: "GmarketSans, sans-serif" }}
          >
            지도 영역 (Kakao Map API)
          </p>
        </div>

        {/* Map API Script */}
        <Script
          src={`//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_APP_JS_KEY}&libraries=services&autoload=false`}
          strategy="afterInteractive"
          onLoad={initKakaoMap} // 👈 스크립트 로드 완료 시 초기화 함수 호출
        />
      </div>
    </div>
  );
}
