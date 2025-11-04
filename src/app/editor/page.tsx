/**
 * @file /editor 경로의 메인 페이지 컴포넌트
 * 3D 에디터의 모든 UI 컴포넌트(툴바, 캔버스, 라이브러리, 속성 패널 등)를 조합하고,
 * 에디터의 전반적인 상태와 사용자 상호작용을 총괄하는 '컨테이너' 또는  '지휘자' 역할
 * @summary 3D 에디터의 최상위 레이아웃 및 상태 관리 컴포넌트
 */

// "use client"는 이 파일의 서버가 아닌 사용자 브라우저에서 실행되어야 함을 Next.js에 알림
// 상호작용이 많은 페이지(클릭, 드래그 등)은 반드시 'use client'로 선언
"use client";

// React와 Next.js의 핵심 기능을 가져옴
import React, { useRef, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation"; // URL의 파라미터(?id=123)를 읽을 때 사용

// 에디터를 구성하는 주요 UI 컴포넌트들을 가져온다
import EditorToolbar from "./components/editorToolbar/EditorToolbar"; // 상단 툴바
import ObjectLibrary from "./components/objectLibrary/ObjectLibrary"; // 좌측 가구
import ThreeDCanvas from "./components/threeDCanvas/ThreeDCanvas"; // 중앙 3D 뷰
import PropertiesPanel from "./components/propertiesPanel/PropertiesPanel"; // 우측 속성 패널
import RoomSelectionModal from "./components/RoomSelectionModal"; // 방 선택 모달
import CustomFurnitureModal from "./components/CustomFurnitureModal"; // 커스텀 가구 모달
import PlacementGuide from "./components/PlacementGuide"; // 가구 배치 안내 메시지
import { CityView } from "./components/CityView"; // 3D 도시 뷰

// 에디터의 복잡한 '상태'와 '로직'을 모아둔 커스텀 훅(Hook)를 가져옴
import { useEditorState } from "./hooks/useEditorState";
// 이미지/PDF 저장 등 유용한 함수들을 모아둔 '유틸리티'를 가져옴
import { saveAsPNG, saveAsPDF, compressThumbnail } from "./utils/exportUtils";
// 백엔드 API와 통신하는 함수 가져오기
import { saveCaptures } from "../api/captureService";

/**
 * 3D 에디터의 메인 페이지 컴포넌트
 */
export default function EditorPage() {
  /**
   * @description 자식 컴포넌트의 함수를 부모 컴포넌트에서 직접 호출하기 위해 사용되는
   * '참조(Reference)'
   * 여기서는 ThreeDCanvas 컴포넌트의 캡쳐 함수들을 호출하기 위해 사용
   */
  const captureApiRef = useRef<{
    getTopDownCapture: () => string | null;
    getCurrentViewCapture: () => string | null;
  }>({ getTopDownCapture: () => null, getCurrentViewCapture: () => null });

  // --- URL 및 뷰 상태 관리 ---
  const searchParams = useSearchParams(); // URL 파라미터를 읽기 위한 훅
  const layoutIdFromUrl = searchParams.get("layoutId"); // URL에서 'layoutId' 값 가져옴

  /**
   * @description URL에 layoutId가 있을 경우, 레이아웃 데이터 로딩이 중복 실행되는 것을
   * 방지하기 위한 플래그(flag)입니다.
   * 한 번 로딩이 실행되면 true로 바뀌어 더 이상 실행되지 않음
   */
  const hasLoadedLayoutRef = useRef(false);

  /**
   * @description '도시 뷰'를 보여줄지, '실내 편집 뷰'를 보여줄지 결정하는 상태
   * URL에 layoutId가 없으면(새 프로젝트) true로 되어 도시 뷰를 먼저 보여줌
   */
  const [showCityView, setShowCityView] = useState(!layoutIdFromUrl);

  /**
   * @description CityView 컴포넌트의 함수(zoomToBuilding, getCameraPosition)를 호출하기 위한 참조
   */
  const cityViewRef = useRef<{
    zoomToBuilding: (buildingId: string, onComplete: () => void) => void;
    getCameraPosition: () => {
      position: { x: number; y: number; z: number };
      target: { x: number; y: number; z: number };
    } | null;
  }>(null);

  /**
   * @description CityView에서 건물에 줌인했을 때의 카메라의 위치를 저장하는 상태입니다.
   * 초기값은 'null'
   */
  const [zoomedCameraPosition, setZoomedCameraPosition] = useState<{
    position: { x: number; y: number; z: number };
    target: { x: number; y: number; z: number };
  } | null>(null);

  // --- 모바일 UI 상태 관리 ---

  /**
   * @description 모바일 화면에서 가구 라이브러리(사이드바)가 열려있는지 관리하는 상태
   */
  const [isObjectLibraryOpen, setIsObjectLibraryOpen] = React.useState(false);
  /**
   * @description 모바일 화면에서 속성 패널(사이드바)이 열려있는지 관리하는 상태
   */
  const [isPropertiesPanelOpen, setIsPropertiesPanelOpen] =
    React.useState(false);

  /**
   * @description 에디터의 거의 모든 상태와 로직을 담고 있는 커스텀 훅
   * 이 훅 덕분에 EditorPage 컴포넌트는 복잡한 로직 대신, 화면을 그리고 데이터를 전달하는 역할만 함
   * (객체 목록, 선택/호버 상태, 드래그 상태, 저장/불러오기 함수 등)
   */
  const {
    objects,
    selectedObjectId,
    hoveredObjectId,
    placementInfo,
    isRoomSelectionModalOpen,
    currentLayoutId,
    isCustomModalOpen,
    myFurniture,
    isDragging,
    selectedObject,
    layouts, // [추가]
    setSelectedObjectId,
    setHoveredObjectId,
    setPlacementInfo,
    onDragStart,
    onDragEnd,
    handleSelectRoom,
    openCustomModal,
    closeCustomModal,
    addCustomFurniture,
    placeObject,
    enterPlacementMode,
    updateObjectProperties,
    deleteObject,
    clearAllObjects,
    handleSaveLayout,
    handleDxfLoad,
    handleSaveToMyPage, // HW가 추가
    loadLayoutById, // HW가 추가
  } = useEditorState(layoutIdFromUrl);

  // --- 특정 조건에서만 실행되는 코드들 ---

  /**
   * @description URL에 layoutId가 있을 때, 단 한 번만 해당 레이아웃을 불러오는 효과(Effect)
   * 'useEffect'의 두 번째 인자 '[]'
   */
  useEffect(() => {
    if (layoutIdFromUrl && !hasLoadedLayoutRef.current) {
      hasLoadedLayoutRef.current = true; // 중복 실행 방지 플래그를 true로 설정
      loadLayoutById(layoutIdFromUrl);
    }
  }, [layoutIdFromUrl, loadLayoutById]); // layoutIdFromUrl이나 loadLayoutById가 함수가 변경 될 때 실행

  /**
   * @description 모바일 사이드바를 닫기 위한 전역 이벤트 리스너를 설정합니다.
   * 컴포넌트가 처음 렌더링 될 때 이벤트 리스너를 추가하고, 사라질 때(ummount) 제거
   * return 부분은 '정리(cleanup)' 함수로, 메모리 누수를 방지하는 중요한 역할
   */
  useEffect(() => {
    const handleCloseObjectLibrary = () => setIsObjectLibraryOpen(false);
    const handleClosePropertiesPanel = () => setIsPropertiesPanelOpen(false);

    window.addEventListener(
      "closeObjectLibrary",
      handleCloseObjectLibrary as EventListener
    );
    window.addEventListener(
      "closePropertiesPanel",
      handleClosePropertiesPanel as EventListener
    );

    return () => {
      window.removeEventListener(
        "closeObjectLibrary",
        handleCloseObjectLibrary as EventListener
      );
      window.removeEventListener(
        "closePropertiesPanel",
        handleClosePropertiesPanel as EventListener
      );
    };
  }, []);

  // --- 이벤트 핸들러: 사용자의 행동에 반응하는 함수들 ---

  /**
   * @summary '마이페이지에 저장' 버튼 클릭 시, 2D/3D 캡처 이미지를 백엔드에 전송
   */
  const handleSaveCaptures = async () => {
    const imageData2d = captureApiRef.current.getTopDownCapture();
    const imageData3d = captureApiRef.current.getCurrentViewCapture();

    if (imageData2d && imageData3d) {
      try {
        const layoutId = "temp-layout-id";
        await saveCaptures(layoutId, imageData2d, imageData3d);
        alert("평면도와 3D 뷰가 마이페이지에 성공적으로 저장되었습니다.");
      } catch (error) {
        alert("마이페이지 저장에 실패했습니다.");
      }
    } else {
      alert("이미지 캡처에 실패했습니다. 다시 시도해주세요.");
    }
  };

  /**
   * @summary '평면도 다운로드' 버튼 클릭 시, 2D 캡쳐 이미지를 png 파일로 저장
   */
  const handleDownloadTopDownView = () => {
    const imgData = captureApiRef.current.getTopDownCapture();
    if (imgData) {
      saveAsPNG(imgData);
    }
  };

  /**
   * @summary '3D 뷰 다운로드' 버튼 클릭 시, 3D 캡쳐 이미지를 png 파일로 저장
   */
  const handleDownload3DView = () => {
    const imgData = captureApiRef.current.getCurrentViewCapture();
    if (imgData) {
      saveAsPNG(imgData, "ssok-3d-view.png");
    }
  };

  /**
   * @summary '평면도 PDF 다운로드' 버튼 클릭 시, 2D 캡쳐 이미지를 PDF 파일로 저장
   */
  const handleDownloadTopDownViewPDF = () => {
    const imgData = captureApiRef.current.getTopDownCapture();
    if (imgData) {
      saveAsPDF(imgData);
    }
  };

  /**
   * @summary '3D 뷰 PDF 다운로드' 버튼 클릭 시, 3D 캡쳐 이미지를 PDF 파일로 저장
   */
  const handleDownload3DViewPDF = () => {
    const imgData = captureApiRef.current.getCurrentViewCapture();
    if (imgData) {
      saveAsPDF(imgData);
    }
  };

  /**
   * @summary '마이페이지에 저장' 최종 실행 함수. 썸네일 이미지를 캡쳐하고 압축한 뒤,
   * 'useEditorState'의 저장 함수를 호출
   */
  const handleSaveToMyPageWithCapture = async () => {
    // 3D 씬이 완전히 렌더링될 시간까지 잠시 기다립니다.
    await new Promise((resolve) => setTimeout(resolve, 100));

    let thumbnailImage = captureApiRef.current.getCurrentViewCapture();

    if (!thumbnailImage) {
      alert("썸네일 캡처에 실패했습니다. 잠시 후 다시 시도해주세요.");
      console.warn("getCurrentViewCapture returned null");
      return;
    }

    // 썸네일 이미지를 압축하여 파일 크기를 줄임(백엔드 저장 용량 제한 대응)
    try {
      console.log("압축 전 크기:", thumbnailImage.length);
      thumbnailImage = await compressThumbnail(thumbnailImage, 400, 0.7);
      console.log("압축 후 크기:", thumbnailImage.length);
    } catch (error) {
      console.error("썸네일 압축 실패:", error);
      // 압축 실패 시에도 원본 이미지로 저장 시도
    }

    // 'useEditorState'에서 가져온 저장 함수를 최종적으로 호출
    await handleSaveToMyPage(thumbnailImage);
  };

  /**
   * @summary CityView에서 사용자가 건물을 선택했을 때 실행되는 함수.
   * @param buildingId 선택된 건물의 고유 ID
   * @param floor 선택된 층
   */
  const handleBuildingSelect = async (buildingId: string, floor: number) => {
    console.log(`Building selected: ${buildingId}, Floor: ${floor}`);

    // 1. CityView의 줌인 애니메이션을 실행하고 끝날 때까지 대기
    await new Promise<void>((resolve) => {
      if (cityViewRef.current) {
        cityViewRef.current.zoomToBuilding(buildingId, () => {
          resolve(); // 애니가 끝나면 resolve를 호출하여 Promise를 완료
        });
      } else {
        resolve(); // cityViewRef가 없으면 바로 완료
      }
    });

    // 2. 줌인된 카메라 위치를 'zoomedCameraPosition' 상태에 저장
    if (cityViewRef.current) {
      const camPos = cityViewRef.current.getCameraPosition();
      if (camPos) {
        setZoomedCameraPosition(camPos);
      }
    }

    // 3. 애니메이션이 끝나면 '도시 뷰'를 '실내 편집 뷰'로 전환
    setShowCityView(false);
  };

  // --- 화면에 그려질 UI 구조 ---
  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      {/* 'showCityView' 상태에 따라 '도시 뷰' 또는 '실내 편집 뷰'를 조건부로 렌더링 */}
      {showCityView ? (
        <CityView ref={cityViewRef} onBuildingSelect={handleBuildingSelect} />
      ) : (
        <>
          {/* 배경 레이어: 실내 편집 뷰 뒤에 보일 줌인된 3D 도시 */}
          <div
            className="absolute inset-0 z-0 blur-sm brightness-50 scale-105"
            style={{
              pointerEvents: "none",
            }} // 마우스 클릭 등 이벤트가 통과되도록 설정
          >
            <CityView
              onBuildingSelect={() => {}}
              isBackgroundMode={true}
              // // [오류 수정] `zoomedCameraPosition`이 `null`일 수 있는데, CityView는 `null`을
              // 허용하지 않으므로
              // `|| undefined`를 추가하여 `null`일 경우 `undefined`로 변환해서 전달합니다.
              cameraPosition={zoomedCameraPosition || undefined}
            />
          </div>

          {/* 🎨 전경 레이어: 실제 상호작용이 일어나는 에디터 UI */}
          <div className="flex flex-col flex-1 relative z-10">
            {/* ⬅️ 뒤로가기 버튼 */}
            <button
              onClick={() => setShowCityView(true)}
              className="absolute top-4 left-4 z-50 flex items-center gap-2 bg-gray-800/90 hover:bg-gray-700/90 text-white px-4 py-2 rounded-lg shadow-lg transition-all duration-200 backdrop-blur-sm"
              title="도시 뷰로 돌아가기"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              <span className="font-medium">도시로 돌아가기</span>
            </button>

            {/* 각종 모달들: is...ModalOpen 상태가 true일 때만 화면에 렌더링 */}
            {isRoomSelectionModalOpen && (
              <RoomSelectionModal
                onSelectRoom={handleSelectRoom}
                layouts={layouts}
              />
            )}
            <CustomFurnitureModal
              isOpen={isCustomModalOpen}
              onClose={closeCustomModal}
              onAdd={addCustomFurniture}
            />

            {/* 가구 배치 시 나타나는 안내 메시지 */}
            <PlacementGuide isVisible={!!placementInfo} />

            {/* 상단 툴바: 각종 저장/다운로드/초기화 함수들을 props로 전달 */}
            <EditorToolbar
              onSaveLayout={handleSaveLayout}
              onSaveCaptures={handleSaveCaptures}
              onDownloadTopDownView={handleDownloadTopDownView}
              onDownload3DView={handleDownload3DView}
              onDownloadTopDownViewPDF={handleDownloadTopDownViewPDF}
              onDownload3DViewPDF={handleDownload3DViewPDF}
              onClearAll={clearAllObjects}
              onLoadDxf={handleDxfLoad}
              onSaveToMyPage={handleSaveToMyPageWithCapture}
            />

            {/* 메인 컨텐츠 영역 */}
            <div className="flex flex-1 overflow-hidden relative">
              {/* --- 모바일 화면 전용 UI --- */}
              {/* 가구 라이브러리 토글 버튼 (lg 사이즈 이상에서는 숨김) */}
              <button
                onClick={() => setIsObjectLibraryOpen(!isObjectLibraryOpen)}
                className="lg:hidden fixed bottom-4 left-4 z-50 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700"
                title="가구 목록"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>

              {/* 속성 패널 토글 버튼 (lg 사이즈 이상에서는 숨김) */}
              <button
                onClick={() => setIsPropertiesPanelOpen(!isPropertiesPanelOpen)}
                className="lg:hidden fixed bottom-4 right-4 z-50 bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700"
                title="속성 패널"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </button>

              {/* --- 에디터 3단 레이아웃 (라이브러리, 캔버스, 속성 패널) --- */}
              {/* 1. 가구 라이브러리 (좌측) */}
              <div
                className={`
                //모바일 : 열림/닫힘 상태에 따라 슬라이드
                ${isObjectLibraryOpen ? "translate-x-0" : "-translate-x-full"}
                lg:translate-x-0 // 데스크탑: 항상 열려있음
                transition-transform duration-300
                fixed lg:relative
                z-40 lg:z-auto
                w-64 sm:w-72 lg:w-64
                h-full
              `}
              >
                <ObjectLibrary
                  myFurniture={myFurniture}
                  onAddItem={enterPlacementMode}
                  onOpenCustomModal={openCustomModal}
                />
              </div>

              {/* 모바일에서 사이드바가 열렸을 때 뒷배경을 어둡게 처리하는 오버레이 */}
              {isObjectLibraryOpen && (
                <div
                  className="lg:hidden fixed inset-0 bg-black/50 z-30"
                  onClick={() => setIsObjectLibraryOpen(false)}
                />
              )}

              {/* 2. 3D 캔버스 (중앙) */}
              <ThreeDCanvas
                captureApiRef={captureApiRef} //자식 함수를 부모에서 호출하기 위해 ref전달
                layoutId={currentLayoutId}
                layouts={layouts}
                objects={objects}
                selectedObjectId={selectedObjectId}
                hoveredObjectId={hoveredObjectId}
                isDragging={isDragging}
                onSelectObject={setSelectedObjectId}
                setHoveredObjectId={setHoveredObjectId}
                onObjectUpdate={updateObjectProperties}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                placementInfo={placementInfo}
                onPlaceObject={placeObject}
                onCancelPlacement={() => setPlacementInfo(null)}
              />

              {/* 3. 속성 패널 (우측) */}
              <div
                className={`
                ${
                  isPropertiesPanelOpen ? "translate-x-0" : "translate-x-full"
                } // 모바일 : 열림/닫힘 상태에 따라 슬라이드
                lg:translate-x-0 // 데스크탑: 항상 열려있음
                transition-transform duration-300
                fixed lg:relative
                z-40 lg:z-auto
                right-0
                w-80 sm:w-96 lg:w-80
                h-full
              `}
              >
                <PropertiesPanel
                  selectedObject={selectedObject}
                  onUpdateObject={updateObjectProperties}
                  onDeleteObject={deleteObject}
                />
              </div>
              {/* 모바일용 속성 패널 오버레이 */}
              {isPropertiesPanelOpen && (
                <div
                  className="lg:hidden fixed inset-0 bg-black/50 z-30"
                  onClick={() => setIsPropertiesPanelOpen(false)}
                />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
