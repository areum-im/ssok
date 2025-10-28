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
import { saveCaptures } from "../api/captureService";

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
  } = useEditorState();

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

      <EditorToolbar
        onSaveLayout={handleSaveLayout}
        onSaveCaptures={handleSaveCaptures}
        onDownloadTopDownView={handleDownloadTopDownView}
        onDownload3DView={handleDownload3DView}
        onClearAll={clearAllObjects}
        onLoadDxf={handleDxfLoad}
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
