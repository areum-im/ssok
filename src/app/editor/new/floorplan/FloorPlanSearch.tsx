"use client";

import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Search,
  ArrowLeft,
  X,
  Building2,
  MapPin,
  Camera, // AI 파노라마 아이콘
  PenTool, // 직접 그리기 아이콘
  ImageIcon, // 도면 아이콘
  Upload,
  Check, // 체크 아이콘 추가
  FileImage // 파일 아이콘 추가
} from "lucide-react";
import Script from "next/script";
import { getNearbyFloorPlans, FloorPlanResponse } from "@/app/api/floorPlanService";

declare global {
  interface Window {
    kakao: any;
  }
}

// 부모에게 전달할 데이터 타입 확장 (어떤 방식으로 시작할지도 전달)
interface FloorPlanSearchProps {
  onSelectFloorPlan: (data: {
    place: any;
    type: "floorplan" | "ai" | "draw";
  }) => void;
  onBack: () => void;
}

export default function FloorPlanSearch({
  onSelectFloorPlan,
  onBack,
}: FloorPlanSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // [변경] 검색 결과 리스트를 담을 배열 상태
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<any>(null); // 선택된 장소

  // 선택된 건물의 도면 데이터 상태
  const [floorPlanData, setFloorPlanData] = useState<FloorPlanResponse | null>(null);
  const [isLoadingFloorPlan, setIsLoadingFloorPlan] = useState(false);

  // 지도, 변환기, 마커 객체를 담아둘 저장소 생성
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const psRef = useRef<any>(null); // [추가] 장소 검색 객체(Places) 저장소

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
        mapRef.current = map;

        // 📌 services 객체가 존재하는지 한 번 더 확인하는 안전장치
        // window.kakao.maps.services가 로드되었는지 확인 후 Geocoder 생성
        if (window.kakao.maps.services) {
          psRef.current = new window.kakao.maps.services.Places(); // psRef에 저장해두고 나중에 검색할 때 씁니다.
        }
      });
    }
  };

  // 2. 실제 검색을 수행하는 함수 (Enter 치거나 검색 버튼 누를 때)
  const handleSearch = () => {
    if (!searchQuery.trim()) {
      alert("검색어를 입력해주세요.");
      return;
    }
    // psRef가 준비 안 됐으면 중단 (지도가 아직 로딩 중일 때)
    if (!psRef.current) return;

    // 카카오 장소 검색 API 호출
    psRef.current.keywordSearch(searchQuery, (data: any, status: any) => {
      if (status === window.kakao.maps.services.Status.OK) {
        // 검색 성공! 결과를 상태에 저장
        setSearchResults(data);
        setSelectedPlace(null); // 새 검색 하면 기존 선택은 초기화
      } else if (status === window.kakao.maps.services.Status.ZERO_RESULT) {
        setSearchResults([]); // 결과 없음
        alert("검색 결과가 없습니다.");
      }
    });
  };

  // 3. 목록에서 항목 클릭 시 지도 이동 및 도면 검색 함수
  const handleItemClick = async (place: any) => {
    const map = mapRef.current;
    if (!map) {
      alert("지도가 아직 로딩 중입니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    // 좌표 생성 (place.y: 위도, place.x: 경도)
    const coords = new window.kakao.maps.LatLng(place.y, place.x);

    // 지도 이동
    map.setCenter(coords);
    map.setLevel(3);

    // 마커 표시
    if (markerRef.current) markerRef.current.setMap(null); // 기존 마커 삭제
    const marker = new window.kakao.maps.Marker({ map, position: coords });
    markerRef.current = marker; // 새 마커 저장

    // 선택된 장소 상태 업데이트 (상세 정보 보여주기 위해)
    setSelectedPlace(place);

    // 🔥 실제 API 호출: 근처 도면 검색
    setIsLoadingFloorPlan(true);
    setFloorPlanData(null);

    try {
      const latitude = parseFloat(place.y);
      const longitude = parseFloat(place.x);
      const radiusMeters = 1000; // 반경 1km로 확대

      console.log("🔍 도면 검색 시작:", {
        placeName: place.place_name,
        address: place.address_name,
        latitude,
        longitude,
        radiusMeters,
      });

      const nearbyFloorPlans = await getNearbyFloorPlans(
        latitude,
        longitude,
        radiusMeters
      );

      console.log(`📊 검색 결과: ${nearbyFloorPlans.length}개 도면 발견`, nearbyFloorPlans);

      if (nearbyFloorPlans.length > 0) {
        // 가장 많이 사용된 도면 선택
        const mostUsed = nearbyFloorPlans.sort((a, b) => b.usageCount - a.usageCount)[0];
        setFloorPlanData(mostUsed);
        console.log("✅ 도면 선택:", {
          buildingName: mostUsed.buildingName,
          address: mostUsed.roadAddress,
          usageCount: mostUsed.usageCount,
          distance: calculateDistance(latitude, longitude, mostUsed.latitude, mostUsed.longitude),
        });
      } else {
        setFloorPlanData(null);
        console.log("ℹ️ 해당 위치에 도면 없음 (반경 1km 내)");
      }
    } catch (error) {
      console.error("❌ 도면 검색 실패:", error);
      setFloorPlanData(null);
    } finally {
      setIsLoadingFloorPlan(false);
    }
  };

  // 두 좌표 간 거리 계산 (미터)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // 지구 반경 (미터)
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c); // 미터 단위
  };

  // 3. 버튼 클릭 시 부모에게 타입과 데이터 전달
  const handleFinalSelect = async (type: "floorplan" | "ai" | "draw") => {
    console.log("🎯 도면 선택:", { type, floorPlanData });

    if (type === "floorplan" && floorPlanData) {
      try {
        let layoutData = null;

        // layoutId가 있으면 실제 Layout 데이터 불러오기
        if (floorPlanData.layoutId) {
          console.log("📥 Layout 데이터 불러오는 중...", floorPlanData.layoutId);

          const { getLayoutById } = await import("@/app/api/layoutService");
          const layout = await getLayoutById(floorPlanData.layoutId);

          if (layout && layout.layoutData) {
            // layoutData는 JSON 문자열이므로 파싱
            layoutData = typeof layout.layoutData === 'string'
              ? JSON.parse(layout.layoutData)
              : layout.layoutData;

            console.log("✅ Layout 데이터 로드 성공:", {
              layoutId: layout.id,
              name: layout.name,
              hasData: !!layoutData,
            });
          }
        }

        // 도면 데이터 구성
        const placeData = {
          ...selectedPlace,
          floorPlanData: {
            id: floorPlanData.id,
            buildingName: floorPlanData.buildingName,
            roadAddress: floorPlanData.roadAddress,
            floorPlanImageUrl: floorPlanData.floorPlanImageUrl,
            layoutId: floorPlanData.layoutId,
            layoutData: layoutData, // 실제 도면 구조 데이터
            structure: floorPlanData.structure,
            area: floorPlanData.area,
            floor: floorPlanData.floor,
          },
        };

        console.log("✅ 도면 데이터 전달:", {
          ...placeData.floorPlanData,
          layoutData: layoutData ? "로드됨" : "없음",
        });

        onSelectFloorPlan({ place: placeData, type });
      } catch (error) {
        console.error("❌ Layout 데이터 로드 실패:", error);

        // 에러가 나도 이미지만으로라도 진행
        const placeData = {
          ...selectedPlace,
          floorPlanData: {
            id: floorPlanData.id,
            buildingName: floorPlanData.buildingName,
            roadAddress: floorPlanData.roadAddress,
            floorPlanImageUrl: floorPlanData.floorPlanImageUrl,
            layoutId: floorPlanData.layoutId,
            layoutData: null,
            structure: floorPlanData.structure,
            area: floorPlanData.area,
            floor: floorPlanData.floor,
          },
        };

        onSelectFloorPlan({ place: placeData, type });
      }
    } else {
      // 도면이 없거나 다른 타입인 경우
      const placeData = {
        ...selectedPlace,
        floorPlanData: null,
      };
      onSelectFloorPlan({ place: placeData, type });
    }
  };

  return (
    <div className="min-h-screen pt-0 bg-[#F8FAFC] flex">
      {/* PC 사이드바 */}
      <div className="hidden md:flex w-[400px] bg-white border-r border-[#E2E8F0] flex-col h-[calc(100vh-80px)] overflow-hidden relative z-20">
        {/* 상단 검색바 영역 */}
        <div className="p-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3 mb-4">
            <motion.button
              onClick={onBack}
              className="p-2 hover:bg-[#F8FAFC] rounded-xl"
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

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
            <input
              type="text"
              placeholder="아파트, 건물명 검색 (예: 그린빌, 자이)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              // [변경] 엔터키 이벤트 연결
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="w-full pl-12 pr-24 py-3 border-2 border-[#E2E8F0] rounded-xl focus:border-[#6366F1] focus:outline-none"
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            />
            <button
              // [변경] 클릭 시 handleSearch 실행
              onClick={handleSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-[#6366F1] text-white rounded-lg hover:bg-[#5558E3] text-sm"
            >
              검색
            </button>
          </div>
        </div>

        {/* 결과 표시 영역 */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
          {/* Case 1: 장소를 선택했을 때 -> "이곳으로 결정" 화면 */}
          {selectedPlace ? (
            <div className="flex flex-col h-full">
              <div className="flex-1 p-6">
                <div className="flex justify-between mb-6">
                  <h3 className="text-[#1E293B] font-bold">선택된 장소</h3>
                  <button onClick={() => setSelectedPlace(null)}>
                    <X className="w-5 h-5 text-[#64748B]" />
                  </button>
                </div>

                {/* 건물 정보 카드 */}
                <div className="bg-white rounded-xl p-5 mb-6 border border-indigo-100 shadow-sm">
                  <h4 className="text-xl mb-3 font-bold text-[#1E293B]">
                    {selectedPlace.place_name}
                  </h4>
                  <div className="text-sm text-gray-600 space-y-2">
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />{" "}
                      {selectedPlace.road_address_name || "-"}
                    </p>
                    <p className="pl-6 text-gray-400">
                      {selectedPlace.address_name || "-"}
                    </p>
                  </div>
                </div>

                {/* 👇 [핵심] 도면 유무에 따른 조건부 렌더링 UI */}
                <div>
                  <h3 className="text-[#1E293B] font-bold mb-3">도면 정보</h3>

                  {isLoadingFloorPlan ? (
                    // 로딩 중
                    <div className="bg-gray-100 rounded-xl h-32 flex flex-col items-center justify-center">
                      <p className="text-sm text-gray-500">도면 검색 중...</p>
                    </div>
                  ) : floorPlanData ? (
                    // CASE A: 도면이 있는 경우
                    <div className="space-y-4">
                      <div className="border-2 border-indigo-100 rounded-xl overflow-hidden bg-white h-48 flex items-center justify-center relative">
                        {floorPlanData.floorPlanImageUrl ? (
                          <img
                            src={floorPlanData.floorPlanImageUrl}
                            alt="도면 미리보기"
                            className="object-contain w-full h-full"
                          />
                        ) : (
                          <div className="text-center text-gray-500">
                            <p className="text-sm">도면 이미지 없음</p>
                            <p className="text-xs mt-1">JSON 데이터만 존재</p>
                          </div>
                        )}
                        <span className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                          사용 {floorPlanData.usageCount}회
                        </span>
                      </div>
                      <button
                        onClick={() => handleFinalSelect("floorplan")}
                        className="w-full py-4 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] font-bold flex items-center justify-center gap-2"
                      >
                        <ImageIcon className="w-5 h-5" />이 도면으로 시작하기
                      </button>
                    </div>
                  ) : (
                    // CASE B: 도면이 없는 경우
                    <div className="space-y-4">
                      <div className="bg-gray-100 rounded-xl h-32 flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-300">
                        <Building2 className="w-8 h-8 mb-2 opacity-50" />

                        <p className="text-sm font-medium">
                          해당 건물의 도면 데이터가 없습니다.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        {/* 옵션 1: AI 파노라마 */}
                        <button
                          onClick={() => handleFinalSelect("ai")}
                          className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 group-hover:bg-purple-200">
                              <Camera className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                              <p className="font-bold text-gray-800">
                                AI 파노라마 스캔
                              </p>
                              <p className="text-xs text-gray-500">
                                방 사진을 찍어 3D로 변환합니다
                              </p>
                            </div>
                          </div>
                          <span className="text-gray-400 group-hover:text-indigo-500">
                            →
                          </span>
                        </button>

                        {/* 옵션 2: 빈 화면 그리기 */}
                        <button
                          onClick={() => handleFinalSelect("draw")}
                          className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-blue-200">
                              <PenTool className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                              <p className="font-bold text-gray-800">
                                빈 화면에 그리기
                              </p>
                              <p className="text-xs text-gray-500">
                                직접 방 구조를 그립니다
                              </p>
                            </div>
                          </div>
                          <span className="text-gray-400 group-hover:text-indigo-500">
                            →
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            // 검색 리스트 (이전과 동일)
            <div className="divide-y divide-gray-100">
              {searchResults.length > 0 ? (
                searchResults.map((place, index) => (
                  <button
                    key={index}
                    onClick={() => handleItemClick(place)}
                    className="w-full text-left p-4 hover:bg-indigo-50 transition-colors bg-white flex items-start gap-3"
                  >
                    <div className="mt-1 min-w-[20px]">
                      <MapPin className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1E293B] mb-1">
                        {place.place_name}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {place.road_address_name}
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                  <Building2 className="w-12 h-12 mb-3 opacity-30" />
                  <p className="text-sm">검색 결과가 여기에 표시됩니다</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 모바일 헤더 (간략히 수정) */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-[#E2E8F0] z-30 p-4">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={onBack}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2>SSoK</h2>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            // [변경] 모바일에서도 입력 가능하게 readOnly 제거
            placeholder="주소 검색"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-full pl-12 py-3 border-2 rounded-xl focus:border-[#6366F1] outline-none"
          />
        </div>
      </div>

      {/* 지도 영역 */}
      <div className="flex-1 relative h-[calc(100vh-80px)] md:h-[calc(100vh-80px)] z-0">
        <div className="md:hidden h-[140px]"></div>
        <div id="kakao-map" className="absolute inset-0"></div>

        {/* [중요] Postcode 스크립트는 삭제했습니다. 
           지도 SDK만 있으면 됩니다. 
        */}
        <Script
          src={`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_APP_JS_KEY}&libraries=services&autoload=false`}
          strategy="afterInteractive"
          onLoad={initKakaoMap}
        />
      </div>
    </div>
  );
}
