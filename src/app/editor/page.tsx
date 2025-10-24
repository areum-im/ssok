// src/app/editor/page.tsx
"use client";

import React, { useRef } from "react";
import EditorToolbar from "./components/editorToolbar/EditorToolbar";
import ObjectLibrary from "./components/objectLibrary/ObjectLibrary";
import ThreeDCanvas from "./components/threeDCanvas/ThreeDCanvas";
import PropertiesPanel from "./components/propertiesPanel/PropertiesPanel";
import RoomSelectionModal from "./components/RoomSelectionModal";
import CustomFurnitureModal from "./components/CustomFurnitureModal";
import { useEditorState } from "./hooks/useEditorState";
import { saveAsPNG, saveAsPDF } from "./utils/exportUtils";

export default function EditorPage() {
  // 캡처 함수를 자식 컴포넌트로부터 받아오기 위한 ref
  const captureApiRef = useRef<{ getTopDownCapture: () => string | null; }>({ getTopDownCapture: () => null });

  // 1. 에디터의 전반적인 상태를 관리하는 훅
  const {
    objects,
    selectedObjectId,
    placementInfo,
    interactionMode,
    isRoomSelectionModalOpen,
    currentRoomDimensions,
    isCustomModalOpen,
    myFurniture,
    gizmoMode,
    selectedObject,
    setInteractionMode,
    setGizmoMode,
    setSelectedObjectId,
    setPlacementInfo,
    handleSelectRoom,
    openCustomModal,
    closeCustomModal,
    addCustomFurniture,
    placeObject,
    enterPlacementMode,
    updateObjectProperties,
    deleteObject,
    handleSaveLayout,
  } = useEditorState();

  // 2. 평면도 저장 핸들러 (지휘자 역할)
  const handleSaveAsPNG = () => {
    const imgData = captureApiRef.current.getTopDownCapture();
    if (imgData) {
      saveAsPNG(imgData);
    }
  };

  const handleSaveAsPDF = () => {
    const imgData = captureApiRef.current.getTopDownCapture();
    if (imgData) {
      saveAsPDF(imgData);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      {/* 모달 컴포넌트 */}
      {isRoomSelectionModalOpen && !currentRoomDimensions && (
        <RoomSelectionModal onSelectRoom={handleSelectRoom} />
      )}
      <CustomFurnitureModal
        isOpen={isCustomModalOpen}
        onClose={closeCustomModal}
        onAdd={addCustomFurniture}
      />

      {/* 상단 툴바 */}
      <EditorToolbar
        onSave={handleSaveLayout}
        onSaveAsPNG={handleSaveAsPNG}
        onSaveAsPDF={handleSaveAsPDF}
        interactionMode={interactionMode}
        setInteractionMode={setInteractionMode}
        gizmoMode={gizmoMode}
        setGizmoMode={setGizmoMode}
      />

      {/* 메인 콘텐츠 영역 */}
      <div className="flex flex-1 overflow-hidden">
        <ObjectLibrary
          myFurniture={myFurniture}
          onAddItem={enterPlacementMode}
          onOpenCustomModal={openCustomModal}
        />
        <ThreeDCanvas
          captureApiRef={captureApiRef} // [수정]
          roomDimensions={currentRoomDimensions}
          objects={objects}
          selectedObjectId={selectedObjectId}
          onSelectObject={setSelectedObjectId}
          onObjectUpdate={updateObjectProperties}
          placementInfo={placementInfo}
          onPlaceObject={placeObject}
          onCancelPlacement={() => setPlacementInfo(null)}
          interactionMode={interactionMode}
          gizmoMode={gizmoMode}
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
