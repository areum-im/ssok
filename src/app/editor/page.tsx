"use client";

import React, { useRef, useEffect, useState } from "react"; // HW가 수정 - useState 추가
import { useSearchParams } from "next/navigation"; // HW가 추가
import EditorToolbar from "./components/editorToolbar/EditorToolbar";
import ObjectLibrary from "./components/objectLibrary/ObjectLibrary";
import ThreeDCanvas from "./components/threeDCanvas/ThreeDCanvas";
import PropertiesPanel from "./components/propertiesPanel/PropertiesPanel";
import RoomSelectionModal from "./components/RoomSelectionModal";
import CustomFurnitureModal from "./components/CustomFurnitureModal";
import PlacementGuide from "./components/PlacementGuide"; // HW 추가
import { CityView } from "./components/CityView"; // HW 추가 - 3D 도시 뷰
import { useEditorState } from "./hooks/useEditorState";
import { saveAsPNG, saveAsPDF, compressThumbnail } from "./utils/exportUtils"; // HW가 수정
import { saveCaptures } from "../api/captureService";

export default function EditorPage() {
  const captureApiRef = useRef<{
    getTopDownCapture: () => string | null;
    getCurrentViewCapture: () => string | null;
  }>({ getTopDownCapture: () => null, getCurrentViewCapture: () => null });

  // HW가 추가 - URL 파라미터 읽기
  const searchParams = useSearchParams();
  const layoutIdFromUrl = searchParams.get('layoutId');

  // HW가 추가 - 레이아웃 로딩 중복 방지용 ref
  const hasLoadedLayoutRef = useRef(false);

  // HW가 추가 - 도시 뷰 / 룸 뷰 전환 state
  const [showCityView, setShowCityView] = useState(!layoutIdFromUrl);

  // 모바일 사이드바 토글 state
  const [isObjectLibraryOpen, setIsObjectLibraryOpen] = React.useState(false);
  const [isPropertiesPanelOpen, setIsPropertiesPanelOpen] = React.useState(false);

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

  // HW가 추가 - URL에 layoutId가 있으면 해당 레이아웃 불러오기 (중복 방지)
  useEffect(() => {
    if (layoutIdFromUrl && !hasLoadedLayoutRef.current) {
      hasLoadedLayoutRef.current = true;
      loadLayoutById(layoutIdFromUrl);
    }
  }, [layoutIdFromUrl, loadLayoutById]);

  // 모바일 사이드바 닫기 이벤트 리스너
  useEffect(() => {
    const handleCloseObjectLibrary = () => setIsObjectLibraryOpen(false);
    const handleClosePropertiesPanel = () => setIsPropertiesPanelOpen(false);

    window.addEventListener('closeObjectLibrary', handleCloseObjectLibrary as EventListener);
    window.addEventListener('closePropertiesPanel', handleClosePropertiesPanel as EventListener);

    return () => {
      window.removeEventListener('closeObjectLibrary', handleCloseObjectLibrary as EventListener);
      window.removeEventListener('closePropertiesPanel', handleClosePropertiesPanel as EventListener);
    };
  }, []);

  const handleSaveCaptures = async () => {
    const imageData2d = captureApiRef.current.getTopDownCapture();
    const imageData3d = captureApiRef.current.getCurrentViewCapture();

    if (imageData2d && imageData3d) {
      try {
        const layoutId = "temp-layout-id"; 
        await saveCaptures(layoutId, imageData2d, imageData3d);
        alert('평면도와 3D 뷰가 마이페이지에 성공적으로 저장되었습니다.');
      } catch (error) {
        alert('마이페이지 저장에 실패했습니다.');
      }
    } else {
      alert('이미지 캡처에 실패했습니다. 다시 시도해주세요.');
    }
  };

  const handleDownloadTopDownView = () => {
    const imgData = captureApiRef.current.getTopDownCapture();
    if (imgData) {
      saveAsPNG(imgData);
    }
  };

  const handleDownload3DView = () => {
    const imgData = captureApiRef.current.getCurrentViewCapture();
    if (imgData) {
      saveAsPNG(imgData, 'ssok-3d-view.png');
    }
  };

  // HW가 추가 - PDF 다운로드 핸들러
  const handleDownloadTopDownViewPDF = () => {
    const imgData = captureApiRef.current.getTopDownCapture();
    if (imgData) {
      saveAsPDF(imgData);
    }
  };

  const handleDownload3DViewPDF = () => {
    const imgData = captureApiRef.current.getCurrentViewCapture();
    if (imgData) {
      saveAsPDF(imgData);
    }
  };

  // HW가 수정 - 마이페이지에 저장 핸들러 (썸네일 압축 추가)
  const handleSaveToMyPageWithCapture = async () => {
    // 씬 렌더링 대기
    await new Promise(resolve => setTimeout(resolve, 100));

    let thumbnailImage = captureApiRef.current.getCurrentViewCapture();

    if (!thumbnailImage) {
      alert('썸네일 캡처에 실패했습니다. 잠시 후 다시 시도해주세요.');
      console.warn('getCurrentViewCapture returned null');
      return;
    }

    // HW가 추가 - 썸네일 압축 (MongoDB 크기 제한 대응)
    try {
      console.log('압축 전 크기:', thumbnailImage.length);
      thumbnailImage = await compressThumbnail(thumbnailImage, 400, 0.7);
      console.log('압축 후 크기:', thumbnailImage.length);
    } catch (error) {
      console.error('썸네일 압축 실패:', error);
      // 압축 실패 시에도 원본 이미지로 저장 시도
    }

    await handleSaveToMyPage(thumbnailImage);
  };

  // HW가 추가 - 도시 뷰에서 건물/층 선택 시 처리
  const handleBuildingSelect = (buildingId: string, floor: number) => {
    console.log(`Building selected: ${buildingId}, Floor: ${floor}`);
    // TODO: 건물과 층 정보를 사용하여 방 설정
    setShowCityView(false);
  };

  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      {/* HW 추가: 도시 뷰 (새 프로젝트) vs 룸 뷰 (기존 레이아웃 편집) */}
      {showCityView ? (
        <CityView onBuildingSelect={handleBuildingSelect} />
      ) : (
        <>
          {isRoomSelectionModalOpen && (
            <RoomSelectionModal onSelectRoom={handleSelectRoom} layouts={layouts} />
          )}
          <CustomFurnitureModal
            isOpen={isCustomModalOpen}
            onClose={closeCustomModal}
            onAdd={addCustomFurniture}
          />

          {/* HW 추가: 배치 안내 메시지 */}
          <PlacementGuide isVisible={!!placementInfo} />

          <EditorToolbar
        onSaveLayout={handleSaveLayout}
        onSaveCaptures={handleSaveCaptures}
        onDownloadTopDownView={handleDownloadTopDownView}
        onDownload3DView={handleDownload3DView}
        onDownloadTopDownViewPDF={handleDownloadTopDownViewPDF} // HW가 추가
        onDownload3DViewPDF={handleDownload3DViewPDF} // HW가 추가
        onClearAll={clearAllObjects}
        onLoadDxf={handleDxfLoad}
        onSaveToMyPage={handleSaveToMyPageWithCapture}
      />

      <div className="flex flex-1 overflow-hidden relative">
        {/* 모바일: 가구 라이브러리 햄버거 버튼 */}
        <button
          onClick={() => setIsObjectLibraryOpen(!isObjectLibraryOpen)}
          className="lg:hidden fixed bottom-4 left-4 z-50 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700"
          title="가구 목록"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* 모바일: 속성 패널 버튼 */}
        <button
          onClick={() => setIsPropertiesPanelOpen(!isPropertiesPanelOpen)}
          className="lg:hidden fixed bottom-4 right-4 z-50 bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700"
          title="속성 패널"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>

        {/* ObjectLibrary: 모바일에서는 토글, 데스크톱에서는 항상 표시 */}
        <div className={`
          ${isObjectLibraryOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
          transition-transform duration-300
          fixed lg:relative
          z-40 lg:z-auto
          w-64 sm:w-72 lg:w-64
          h-full
        `}>
          <ObjectLibrary
            myFurniture={myFurniture}
            onAddItem={enterPlacementMode}
            onOpenCustomModal={openCustomModal}
          />
        </div>

        {/* 모바일에서 ObjectLibrary 열려있을 때 오버레이 */}
        {isObjectLibraryOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-30"
            onClick={() => setIsObjectLibraryOpen(false)}
          />
        )}

        <ThreeDCanvas
          captureApiRef={captureApiRef}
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

        {/* PropertiesPanel: 모바일에서는 토글, 데스크톱에서는 항상 표시 */}
        <div className={`
          ${isPropertiesPanelOpen ? 'translate-x-0' : 'translate-x-full'}
          lg:translate-x-0
          transition-transform duration-300
          fixed lg:relative
          z-40 lg:z-auto
          right-0
          w-80 sm:w-96 lg:w-80
          h-full
        `}>
          <PropertiesPanel
            selectedObject={selectedObject}
            onUpdateObject={updateObjectProperties}
            onDeleteObject={deleteObject}
          />
        </div>

        {/* 모바일에서 PropertiesPanel 열려있을 때 오버레이 */}
        {isPropertiesPanelOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-30"
            onClick={() => setIsPropertiesPanelOpen(false)}
          />
        )}
      </div>
        </>
      )}
    </div>
  );
}
