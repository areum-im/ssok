"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import FloorPlanStart from "./new/floorplan/FloorPlanStart";
import FloorPlanSearch from "./new/floorplan/FloorPlanSearch";
import FloorPlanEditor from "./new/floorplan/FloorPlanEditor";
import FurnitureSelection from "./new/floorplan/FurnitureSelection"; // Import FurnitureSelection
import { FurnitureItem } from "./new/floorplan/data/types"; // Import FurnitureItem
import PanoramaUploadModal from "./new/floorplan/PanoramaUploadModal";
import { useEditorStore } from "@/store/editorStore"; // Import useEditorStore

export default function EditorPage() {
  const router = useRouter();
  const [currentFlowStep, setCurrentFlowStep] = useState<
    | "start"
    | "panoramaUpload"
    | "furnitureSelection"
    | "floorplanEditor"
    | "floorplanSearch"
  >("start");
  const [initialEditorMode, setInitialEditorMode] = useState<
    "search" | "draw" | "ai-scan" | null
  >(null);
  const [selectedFloorPlan, setSelectedFloorPlan] = useState<any>(null);
  const [selectedFurnitureFromModal, setSelectedFurnitureFromModal] = useState<
    FurnitureItem[]
  >([]);
  const [uploadedPanoramaFile, setUploadedPanoramaFile] = useState<File | null>(
    null
  );
  const [aiGeneratedLayout, setAiGeneratedLayout] = useState<any>(null);

  // Add a useEffect to control the body's overflow property
  useEffect(() => {
    // When the editor page mounts, hide the body's scrollbar
    document.body.style.overflow = "hidden";

    // When the component unmounts, restore the scrollbar
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []); // The empty dependency array ensures this runs only on mount and unmount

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
    } else if (mode === "ai-scan") {
      // ai-scan mode: panorama upload first
      setCurrentFlowStep("panoramaUpload");
    } else {
      // 'draw' mode goes to furniture selection directly
      setCurrentFlowStep("furnitureSelection");
    }
  };

  const handleFurnitureSelectionComplete = (
    selectedItems: FurnitureItem[],
    aiLayoutData?: any
  ) => {
    setSelectedFurnitureFromModal(selectedItems);
    if (aiLayoutData) {
      setAiGeneratedLayout(aiLayoutData);
    }
    setCurrentFlowStep("floorplanEditor");
  };

  // Common back handler
  const handleBack = () => {
    resetEditorData();
    setSelectedFloorPlan(null);
    setSelectedFurnitureFromModal([]);
    setUploadedPanoramaFile(null);
    setAiGeneratedLayout(null);
    setInitialEditorMode(null);
    setCurrentFlowStep("start"); // Go back to the initial selection modal
  };

  // Handle panorama upload completion
  const handlePanoramaUploadNext = (file: File) => {
    setUploadedPanoramaFile(file);
    setCurrentFlowStep("furnitureSelection"); // Move to furniture selection with loading
  };

  // Handle AI error - go back to panorama upload
  const handleAiError = () => {
    setUploadedPanoramaFile(null);
    setAiGeneratedLayout(null);
    setCurrentFlowStep("panoramaUpload");
  };

  // When a floor plan is selected from FloorPlanSearch
  const handleFloorPlanSelect = (floorPlan: any) => {
    setSelectedFloorPlan(floorPlan);
    setCurrentFlowStep("furnitureSelection"); // floorplanEditor로 바로 이동하는 대신 furnitureSelection으로 이동
    setInitialEditorMode("search"); // Set mode explicitly for editor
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
        >
          {currentFlowStep === "floorplanEditor" && initialEditorMode && (
            <FloorPlanEditor
              floorPlan={
                initialEditorMode === "ai-scan"
                  ? aiGeneratedLayout // AI 생성 레이아웃
                  : selectedFloorPlan // 검색으로 선택한 레이아웃
              }
              mode={initialEditorMode}
              onBack={handleBack}
              initialInventory={selectedFurnitureFromModal} // Pass selected furniture
            />
          )}
        </div>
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

      {currentFlowStep === "panoramaUpload" && (
        <PanoramaUploadModal
          show={true}
          onClose={handleBack}
          onNext={handlePanoramaUploadNext}
        />
      )}

      {currentFlowStep === "furnitureSelection" && (
        <FurnitureSelection
          onComplete={handleFurnitureSelectionComplete}
          onClose={handleBack}
          show={true} // Always show when this step is active
          context={
            initialEditorMode === "draw"
              ? "draw"
              : initialEditorMode === "ai-scan"
                ? "ai-scan"
                : "search"
          }
          panoramaFile={uploadedPanoramaFile} // Pass panorama file for ai-scan mode
          onAiError={handleAiError} // Handle AI processing error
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
