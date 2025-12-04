"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import FloorPlanStart from "./new/floorplan/FloorPlanStart";
import FloorPlanSearch from "./new/floorplan/FloorPlanSearch";
import FloorPlanEditor from "./new/floorplan/FloorPlanEditor";
import FurnitureSelection, {
  FurnitureOption,
} from "./new/floorplan/FurnitureSelection"; // Import FurnitureSelection
import { useEditorStore } from "@/store/editorStore"; // Import useEditorStore

export default function EditorPage() {
  const router = useRouter();
  const [currentFlowStep, setCurrentFlowStep] = useState<
    "start" | "furnitureSelection" | "floorplanEditor" | "floorplanSearch"
  >("start");
  const [initialEditorMode, setInitialEditorMode] = useState<
    "search" | "draw" | "ai-scan" | null
  >(null);
  const [selectedFloorPlan, setSelectedFloorPlan] = useState<any>(null);
  const [selectedFurnitureFromModal, setSelectedFurnitureFromModal] = useState<
    FurnitureOption[]
  >([]);

  // Function to reset the editor store
  const resetEditorData = useEditorStore((state) => state.reset);
  const initializeFurnitureInStore = useEditorStore(
    (state) => state.initializeFurniture
  );

  const handleModeSelect = (mode: "search" | "draw" | "ai-scan") => {
    resetEditorData(); // Reset editor store whenever a new flow starts
    setInitialEditorMode(mode);

    if (mode === "search") {
      setCurrentFlowStep("floorplanSearch");
    } else {
      // 'draw' or 'ai-scan' modes go to furniture selection first
      setCurrentFlowStep("furnitureSelection");
    }
  };

  const handleFurnitureSelectionComplete = (
    selectedItems: FurnitureOption[]
  ) => {
    setSelectedFurnitureFromModal(selectedItems);
    setCurrentFlowStep("floorplanEditor");
  };

  // Common back handler
  const handleBack = () => {
    resetEditorData();
    setSelectedFloorPlan(null);
    setSelectedFurnitureFromModal([]);
    setInitialEditorMode(null);
    setCurrentFlowStep("start"); // Go back to the initial selection modal
  };

  // When a floor plan is selected from FloorPlanSearch
  const handleFloorPlanSelect = (floorPlan: any) => {
    setSelectedFloorPlan(floorPlan);
    setCurrentFlowStep("furnitureSelection"); // floorplanEditor로 바로 이동하는 대신 furnitureSelection으로 이동
    setInitialEditorMode('search'); // Set mode explicitly for editor
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      {/* 배경 그리드 (블러 처리) */}
      <div
        className={`absolute inset-0 ${currentFlowStep !== "floorplanEditor" ? "blur-sm" : ""
          } transition-all duration-300`}
      >
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `
            linear-gradient(to right, rgb(229 231 235 / 0.3) 1px, transparent 1px),
            linear-gradient(to bottom, rgb(229 231 235 / 0.3) 1px, transparent 1px)
          `,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* FloorPlanEditor (Main Content) - 배경 밖으로 이동 */}
      {currentFlowStep === "floorplanEditor" && initialEditorMode && (
        <FloorPlanEditor
          floorPlan={selectedFloorPlan} // Will be null for draw/ai-scan, populated for search
          mode={initialEditorMode}
          onBack={handleBack}
          initialInventory={selectedFurnitureFromModal} // Pass selected furniture
        />
      )}

      {/* Modals */}
      {currentFlowStep === "start" && (
        <FloorPlanStart onSelectOption={handleModeSelect} />
      )}

      {currentFlowStep === "furnitureSelection" && (
        <FurnitureSelection
          onComplete={handleFurnitureSelectionComplete}
          onClose={handleBack}
          show={true} // Always show when this step is active
          context={initialEditorMode === "draw" ? "draw" : "ai-scan"}
        />
      )}

      {currentFlowStep === "floorplanSearch" && (
        <FloorPlanSearch
          onBack={handleBack}
          onSelectFloorPlan={handleFloorPlanSelect}
        />
      )}
    </div>
  );
}