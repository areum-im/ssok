"use client";

import React, { useRef } from "react";
import EditorToolbar from "./components/editorToolbar/EditorToolbar";
import ObjectLibrary from "./components/objectLibrary/ObjectLibrary";
import ThreeDCanvas from "./components/threeDCanvas/ThreeDCanvas";
import PropertiesPanel from "./components/propertiesPanel/PropertiesPanel";
import RoomSelectionModal from "./components/RoomSelectionModal";
import CustomFurnitureModal from "./components/CustomFurnitureModal";
import { useEditorState } from "./hooks/useEditorState";
import { saveAsPNG } from "./utils/exportUtils";
import { saveCaptures } from "../api/captureService"; // [수정]

export default function EditorPage() {
  const captureApiRef = useRef<{ 
    getTopDownCapture: () => string | null; 
    getCurrentViewCapture: () => string | null; 
  }>({ getTopDownCapture: () => null, getCurrentViewCapture: () => null });

  const {
    objects,
    selectedObjectId,
    hoveredObjectId,
    placementInfo,
    isRoomSelectionModalOpen,
    currentRoomDimensions,
    isCustomModalOpen,
    myFurniture,
    isDragging,
    selectedObject,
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
    handleSaveLayout, // TODO: 이 함수와 layoutId 연동 필요
  } = useEditorState();

  // [수정] 캡처 저장 핸들러 (이름 변경)
  const handleSaveCaptures = async () => {
    const imageData2d = captureApiRef.current.getTopDownCapture();
    const imageData3d = captureApiRef.current.getCurrentViewCapture();

    if (imageData2d && imageData3d) {
      try {
        // TODO: 현재 layoutId가 없으므로 임시 ID를 사용합니다.
        // '레이아웃 저장' 기능과 연동하여, 저장 후 반환받은 실제 layoutId를 사용해야 합니다.
        const layoutId = "temp-layout-id"; 
        await saveCaptures(layoutId, imageData2d, imageData3d);
        alert('평면도와 3D 뷰가 마이페이지에 성공적으로 저장되었습니다.');
        // TODO: 저장 후 마이페이지로 이동하거나, UI에 저장 완료 피드백을 주는 로직 추가
      } catch (error) {
        alert('마이페이지 저장에 실패했습니다.');
      }
    } else {
      alert('이미지 캡처에 실패했습니다. 다시 시도해주세요.');
    }
  };

  // 로컬 PNG 다운로드 핸들러 (이름 변경)
  const handleDownloadTopDownView = () => {
    const imgData = captureApiRef.current.getTopDownCapture();
    if (imgData) {
      saveAsPNG(imgData); // 기본 파일 이름 사용
    }
  };

  // [추가] 3D 뷰 로컬 다운로드 핸들러
  const handleDownload3DView = () => {
    const imgData = captureApiRef.current.getCurrentViewCapture();
    if (imgData) {
      saveAsPNG(imgData, 'ssok-3d-view.png');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      {isRoomSelectionModalOpen && !currentRoomDimensions && (
        <RoomSelectionModal onSelectRoom={handleSelectRoom} />
      )}
      <CustomFurnitureModal
        isOpen={isCustomModalOpen}
        onClose={closeCustomModal}
        onAdd={addCustomFurniture}
      />

      <EditorToolbar
        onSaveLayout={handleSaveLayout}
        onSaveCaptures={handleSaveCaptures}
        onDownloadTopDownView={handleDownloadTopDownView} // [수정]
        onDownload3DView={handleDownload3DView}       // [추가]
        onClearAll={clearAllObjects}
      />

      <div className="flex flex-1 overflow-hidden">
        <ObjectLibrary
          myFurniture={myFurniture}
          onAddItem={enterPlacementMode}
          onOpenCustomModal={openCustomModal}
        />
        <ThreeDCanvas
          captureApiRef={captureApiRef}
          roomDimensions={currentRoomDimensions}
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