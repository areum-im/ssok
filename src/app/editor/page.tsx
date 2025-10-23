// src/app/editor/page.tsx
"use client";

import React from "react";
import EditorToolbar from "./components/EditorToolbar";
import ObjectLibrary from "./components/ObjectLibrary";
import ThreeDCanvas from "./components/ThreeDCanvas";
import PropertiesPanel from "./components/PropertiesPanel";
import RoomSelectionModal from "./components/RoomSelectionModal";
import CustomFurnitureModal from "./components/CustomFurnitureModal";
import { useEditorState, SceneObject } from "./hooks/useEditorState"; // [수정]
import { CustomFurnitureData } from "./components/CustomFurnitureModal"; // [추가]

export default function EditorPage() {
  // [수정] 모든 상태와 핸들러를 useEditorState 훅에서 가져옵니다.
  const {
    objects,
    selectedObjectId,
    placementInfo, // [수정]
    interactionMode,
    isRoomSelectionModalOpen,
    currentRoomDimensions,
    isCustomModalOpen, 
    myFurniture, 
    gizmoMode, // [추가]
    selectedObject,
    setInteractionMode,
    setGizmoMode, // [추가]
    setSelectedObjectId,
    setPlacementInfo, // [추가]
    handleSelectRoom,
    openCustomModal, 
    closeCustomModal, 
    addCustomFurniture, 
    placeObject,
    enterPlacementMode,
    updateObjectProperties, // [수정]
    deleteObject,
    handleSaveLayout,
    handleGenerateFloorPlan,
  } = useEditorState();

  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      {isRoomSelectionModalOpen && <RoomSelectionModal onSelectRoom={handleSelectRoom} />}
      <CustomFurnitureModal 
        isOpen={isCustomModalOpen}
        onClose={closeCustomModal}
        onAdd={addCustomFurniture}
      />

      <EditorToolbar 
        onSave={handleSaveLayout} 
        onGenerateFloorPlan={handleGenerateFloorPlan}
        interactionMode={interactionMode} 
        setInteractionMode={setInteractionMode} 
        gizmoMode={gizmoMode} 
        setGizmoMode={setGizmoMode} 
      />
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
          onObjectUpdate={updateObjectProperties} // [수정]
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
