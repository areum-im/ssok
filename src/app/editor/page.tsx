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
  const captureApiRef = useRef<{ getTopDownCapture: () => string | null; }>({ getTopDownCapture: () => null });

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
    handleSaveLayout,
  } = useEditorState();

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
      {isRoomSelectionModalOpen && !currentRoomDimensions && (
        <RoomSelectionModal onSelectRoom={handleSelectRoom} />
      )}
      <CustomFurnitureModal
        isOpen={isCustomModalOpen}
        onClose={closeCustomModal}
        onAdd={addCustomFurniture}
      />

      <EditorToolbar
        onSave={handleSaveLayout}
        onSaveAsPNG={handleSaveAsPNG}
        onSaveAsPDF={handleSaveAsPDF}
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
