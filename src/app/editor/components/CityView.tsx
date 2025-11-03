'use client';

import { useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { useCityScene } from '../hooks/useCityScene';
import type { BuildingData } from '../data/cityMapData';

interface CityViewProps {
  onBuildingSelect: (buildingId: string, floor: number) => void;
  isBackgroundMode?: boolean;
  cameraPosition?: {
    position: { x: number; y: number; z: number };
    target: { x: number; y: number; z: number };
  };
}

export const CityView = forwardRef<
  {
    zoomToBuilding: (buildingId: string, onComplete: () => void) => void;
    getCameraPosition: () => { position: { x: number; y: number; z: number }; target: { x: number; y: number; z: number } } | null;
  },
  CityViewProps
>(({ onBuildingSelect, isBackgroundMode = false, cameraPosition }, ref) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingData | null>(null);

  const handleBuildingClick = (building: BuildingData) => {
    setSelectedBuilding(building);
  };

  const { isLoading, loadingProgress, hoveredBuilding, error, zoomToBuilding, getCameraPosition } = useCityScene({
    containerRef,
    onBuildingClick: handleBuildingClick,
    initialCameraPosition: cameraPosition,
  });

  useImperativeHandle(ref, () => ({
    zoomToBuilding: (buildingId: string, onComplete: () => void) => {
      if (zoomToBuilding) {
        zoomToBuilding(buildingId, onComplete);
      }
    },
    getCameraPosition: () => {
      return getCameraPosition ? getCameraPosition() : null;
    }
  }));

  const handleFloorSelect = (floor: number) => {
    if (selectedBuilding) {
      const buildingId = selectedBuilding.id;
      setSelectedBuilding(null);  // 모달 먼저 닫기 (줌인이 보이도록)
      onBuildingSelect(buildingId, floor);  // 그 다음 줌인 시작
    }
  };

  const handleModalClose = () => {
    setSelectedBuilding(null);
  };

  return (
    <div className="relative w-full h-screen">
      {/* Three.js Canvas Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Loading Screen */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-90 z-10">
          <div className="text-center">
            <div className="mb-4">
              <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${loadingProgress.percentage}%` }}
                />
              </div>
            </div>
            <p className="text-lg font-medium text-gray-700">
              도시 로딩 중... {loadingProgress.percentage}%
            </p>
            <p className="text-sm text-gray-500 mt-2">
              {loadingProgress.loaded} / {loadingProgress.total} 모델
            </p>
          </div>
        </div>
      )}

      {/* Error Screen */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-90 z-10">
          <div className="text-center max-w-md p-6">
            <p className="text-lg font-medium text-red-600 mb-2">오류 발생</p>
            <p className="text-sm text-gray-700">{error}</p>
          </div>
        </div>
      )}

      {/* Building Info Tooltip */}
      {!isLoading && hoveredBuilding && !selectedBuilding && !isBackgroundMode && (
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 bg-white bg-opacity-95 px-6 py-3 rounded-lg shadow-lg z-20 pointer-events-none">
          <p className="font-bold text-gray-800">{hoveredBuilding.name}</p>
          <p className="text-sm text-gray-600">
            {hoveredBuilding.floors}층 건물 - 클릭하여 층 선택
          </p>
        </div>
      )}

      {/* Instructions */}
      {!isLoading && !selectedBuilding && !isBackgroundMode && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-white bg-opacity-90 px-6 py-3 rounded-lg shadow-lg z-20 pointer-events-none">
          <p className="text-sm text-gray-700 text-center">
            건물을 클릭하여 층을 선택하고 가구 배치를 시작하세요
          </p>
        </div>
      )}

      {/* Building Select Modal */}
      {selectedBuilding && !isBackgroundMode && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-30">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{selectedBuilding.name}</h2>
            <p className="text-gray-600 mb-6">층을 선택해주세요</p>

            <div className="grid grid-cols-5 gap-2 mb-6">
              {Array.from({ length: selectedBuilding.floors }, (_, i) => i + 1).map((floor) => (
                <button
                  key={floor}
                  onClick={() => handleFloorSelect(floor)}
                  className="py-3 px-4 bg-blue-50 hover:bg-blue-500 hover:text-white text-blue-700 font-semibold rounded-lg transition-colors duration-200"
                >
                  {floor}층
                </button>
              ))}
            </div>

            <button
              onClick={handleModalClose}
              className="w-full py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-colors duration-200"
            >
              취소
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
