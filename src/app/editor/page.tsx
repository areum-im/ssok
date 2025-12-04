"use client";

import React, { useState } from "react";
import FloorPlanStart from "./new/floorplan/FloorPlanStart";
import FloorPlanSearch from "./new/floorplan/FloorPlanSearch";
import FloorPlanEditor from "./new/floorplan/FloorPlanEditor";


export default function EditorPage() {
  const [showSelectionModal, setShowSelectionModal] = useState(true);
  const [editorMode, setEditorMode] = useState<"search" | "draw" | "ai-scan" | "editor" | null>(null);
  const [initialMode, setInitialMode] = useState<"search" | "draw" | "ai-scan" | null>(null);
  const [selectedFloorPlan, setSelectedFloorPlan] = useState<any>(null);

  const handleModeSelect = (mode: "search" | "draw" | "ai-scan") => {
    if (mode === 'search') {
      setEditorMode('search');
    } else {
      setEditorMode('editor');
      setInitialMode(mode);
    }
    setShowSelectionModal(false);
  };

  // 뒤로가기 버튼 핸들러 (공통 사용)
  const handleBack = () => {
    setShowSelectionModal(true); // 다시 모달 열기
    setEditorMode(null); // 모드 초기화
    setSelectedFloorPlan(null);
  };

  const handleFloorPlanSelect = (floorPlan: any) => {
    setSelectedFloorPlan(floorPlan);
    setEditorMode('editor');
    setInitialMode('search');
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      {/* 배경 그리드 (블러 처리) */}
      <div
        className={`absolute inset-0 ${
          showSelectionModal ? "blur-sm" : ""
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
          {!showSelectionModal && editorMode && (
            <>
            
              {editorMode === "search" ? (
                <FloorPlanSearch 
                  onBack={handleBack} 
                  onSelectFloorPlan={handleFloorPlanSelect}
                />
              ) : editorMode === 'editor' && initialMode && (
                <FloorPlanEditor
                  floorPlan={selectedFloorPlan}
                  mode={initialMode}
                  onBack={handleBack}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* 첫 화면 선택 모달 */}
      {showSelectionModal && (
        <FloorPlanStart onSelectOption={handleModeSelect} />
      )}
    </div>
  );
}