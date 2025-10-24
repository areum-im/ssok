// src/app/editor/page.tsx
"use client";

import React from "react";
import EditorToolbar from "./components/EditorToolbar";
import ObjectLibrary from "./components/ObjectLibrary";
import ThreeDCanvas from "./components/ThreeDCanvas";
import PropertiesPanel from "./components/PropertiesPanel";
import RoomSelectionModal from "./components/RoomSelectionModal";
import CustomFurnitureModal from "./components/CustomFurnitureModal";
import { useEditorState } from "./hooks/useEditorState"; // 필요한 상태/핸들러만 구조 분해하여 사용

export default function EditorPage() {
  // 모든 상태와 핸들러를 useEditorState 훅에서 구조 분해하여 가져옵니다.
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
    setPlacementInfo, // 배치 모드 해제를 위해 필요
    handleSelectRoom,
    openCustomModal,
    closeCustomModal,
    addCustomFurniture,
    placeObject,
    enterPlacementMode,
    updateObjectProperties,
    deleteObject,
    handleSaveLayout,
    handleGenerateFloorPlan,
  } = useEditorState();

  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      {/* 1. 모달 컴포넌트 */}
      {isRoomSelectionModalOpen && (
        <RoomSelectionModal onSelectRoom={handleSelectRoom} />
      )}
      <CustomFurnitureModal
        isOpen={isCustomModalOpen}
        onClose={closeCustomModal}
        onAdd={addCustomFurniture}
      />

      {/* 2. 상단 툴바 */}
      <EditorToolbar
        onSave={handleSaveLayout}
        onGenerateFloorPlan={handleGenerateFloorPlan}
        interactionMode={interactionMode}
        setInteractionMode={setInteractionMode}
        gizmoMode={gizmoMode}
        setGizmoMode={setGizmoMode}
      />

      {/* 3. 메인 콘텐츠 영역 (라이브러리 + 3D 캔버스 + 속성 패널) */}
      <div className="flex flex-1 overflow-hidden">
        <ObjectLibrary
          myFurniture={myFurniture}
          onAddItem={enterPlacementMode}
          onOpenCustomModal={openCustomModal}
        />
        <ThreeDCanvas
          roomDimensions={currentRoomDimensions}
          objects={objects}
          selectedObjectId={selectedObjectId}
          onSelectObject={setSelectedObjectId}
          onObjectUpdate={updateObjectProperties}
          placementInfo={placementInfo}
          onPlaceObject={placeObject}
          // 배치 취소 시 setPlacementInfo(null) 호출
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
