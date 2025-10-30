"use client";

import React, { useRef, useEffect } from "react"; // HW가 수정 - useEffect 추가
import { useSearchParams } from "next/navigation"; // HW가 추가
import EditorToolbar from "./components/editorToolbar/EditorToolbar";
import ObjectLibrary from "./components/objectLibrary/ObjectLibrary";
import ThreeDCanvas from "./components/threeDCanvas/ThreeDCanvas";
import PropertiesPanel from "./components/propertiesPanel/PropertiesPanel";
import RoomSelectionModal from "./components/RoomSelectionModal";
import CustomFurnitureModal from "./components/CustomFurnitureModal";
import PlacementGuide from "./components/PlacementGuide"; // HW 추가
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

  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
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

      <div className="flex flex-1 overflow-hidden">
        <ObjectLibrary
          myFurniture={myFurniture}
          onAddItem={enterPlacementMode}
          onOpenCustomModal={openCustomModal}
        />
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
        <PropertiesPanel
          selectedObject={selectedObject}
          onUpdateObject={updateObjectProperties}
          onDeleteObject={deleteObject}
        />
      </div>
    </div>
  );
}
