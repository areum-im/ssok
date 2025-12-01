/**
 * @file /editor 경로의 메인 페이지 컴포넌트
 * 3D 에디터의 모든 UI 컴포넌트(툴바, 캔버스, 라이브러리, 속성 패널 등)를 조합하고,
 * 에디터의 전반적인 상태와 사용자 상호작용을 총괄하는 '컨테이너' 또는  '지휘자' 역할
 * @summary 3D 에디터의 최상위 레이아웃 및 상태 관리 컴포넌트
 */

"use client";

import React, { useRef, useEffect, useState, Suspense } from "react";
import * as THREE from "three";

// UI Components
import EditorToolbar from "./components/editorToolbar/EditorToolbar";
import ObjectLibrary from "./components/objectLibrary/ObjectLibrary";
import ThreeDCanvas from "./components/threeDCanvas/ThreeDCanvas";
import PropertiesPanel from "./components/propertiesPanel/PropertiesPanel";
import RoomSelectionModal from "./components/RoomSelectionModal";
import CustomFurnitureModal from "./components/CustomFurnitureModal";
import PlacementGuide from "./components/PlacementGuide";
import { CityView } from "./components/CityView";
import BlueprintEditor from "./components/blueprintEditor/BlueprintEditor"; // New import
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { PanoramaUploader } from "./components/PanoramaUploader";
import { MoreVertical, Download, FileImage, FileText, Trash2, FolderOpen, Sparkles, FileInput, TestTube2, Upload, LayoutGrid, Box } from "lucide-react"; // Added LayoutGrid and Box icons

// Hooks & Utils
import { useEditorState } from "./hooks/useEditorState";
import { saveAsPNG, saveAsPDF, compressThumbnail } from "./utils/exportUtils";
import { saveCaptures } from "../api/captureService";
import { convertHorizonNetToLayout, validateLayout } from "./utils/horizonNetConverter";
import type { HorizonNetData, RoomLayout } from "./utils/horizonNetConverter";

// Types & Loaders
import { NormalizedModel } from "./hooks/useModelLoader";
import { SceneObject } from "@/types";
import { SearchParamsLoader } from "./components/SearchParamsLoader";

// --- Helper Components ---

/**
 * @summary HorizonNet 테스트 데이터 선택 및 로드를 위한 UI 컴포넌트
 */
const HorizonNetTestRunner = ({
  selectedFile,
  onSelectFile,
}: {
  selectedFile: string;
  onSelectFile: (file: string) => void;
}) => {
  const testFiles = ["test_1.json", "test_2.json", "test_3.json", "test_4.json", "test_5.json", "test_6.json"];
  return (
    <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-gray-800/80 backdrop-blur-sm p-3 rounded-xl shadow-lg border border-gray-700">
      <div className="flex items-center gap-3">
        <TestTube2 className="w-5 h-5 text-purple-400" />
        <p className="text-sm font-semibold text-white whitespace-nowrap">파노라마 테스트:</p>
        <div className="flex items-center gap-2">
          {testFiles.map((file) => (
            <button
              key={file}
              onClick={() => onSelectFile(file)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                selectedFile === file
                  ? "bg-purple-600 text-white shadow-md"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
              }`}
            >
              {file.replace('.json', '')}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};


/**
 * 3D 에디터의 메인 페이지 컴포넌트
 */
export default function EditorPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen bg-background-dark text-white">에디터를 불러오는 중입니다...</div>}>
      <SearchParamsLoader>
        {(layoutIdFromUrl) => <EditorPageContent layoutIdFromUrl={layoutIdFromUrl} />}
      </SearchParamsLoader>
    </Suspense>
  );
}

interface EditorPageContentProps {
  layoutIdFromUrl: string | null;
}

function EditorPageContent({ layoutIdFromUrl }: EditorPageContentProps) {
  const captureApiRef = useRef<{
    getTopDownCapture: () => string | null;
    getCurrentViewCapture: () => string | null;
  }>({ getTopDownCapture: () => null, getCurrentViewCapture: () => null });

  const hasLoadedLayoutRef = useRef(false);
  const [showCityView, setShowCityView] = useState(!layoutIdFromUrl);
  const cityViewRef = useRef<{
    zoomToBuilding: (buildingId: string, onComplete: () => void) => void;
    getCameraPosition: () => { position: { x: number; y: number; z: number }; target: { x: number; y: number; z: number } } | null;
  }>(null);
  const [zoomedCameraPosition, setZoomedCameraPosition] = useState<{ position: { x: number; y: number; z: number }; target: { x: number; y: number; z: number } } | null>(null);

  // Mobile UI States
  const [librarySheetOpen, setLibrarySheetOpen] = React.useState(false);
  const [propertiesSheetOpen, setPropertiesSheetOpen] = React.useState(false);
  const [toolbarMenuOpen, setToolbarMenuOpen] = React.useState(false);
  const [showPlacementHint, setShowPlacementHint] = React.useState(false);
  const dxfFileInputRef = React.useRef<HTMLInputElement>(null);
  const [isMoveMode, setIsMoveMode] = React.useState(false);
  const [is2DMode, setIs2DMode] = useState(false);

  const {
    objects, setObjects, selectedObjectId, hoveredObjectId, placementInfo,
        isRoomSelectionModalOpen, currentLayoutId, isCustomModalOpen, myFurniture,
        isDragging, selectedObject, layouts, setSelectedObjectId, setHoveredObjectId,
        setPlacementInfo, setIsRoomSelectionModalOpen, onDragStart, onDragEnd, handleSelectRoom, openCustomModal,
        closeCustomModal, addCustomFurniture, placeObject, enterPlacementMode,
        updateObjectProperties, deleteObject, clearAllObjects, handleSaveLayout,
        handleDxfLoad, handleSaveToMyPage, loadLayoutById,
      } = useEditorState(layoutIdFromUrl);
    
      // --- HorizonNet Test States ---
      const [generatedLayout, setGeneratedLayout] = useState<RoomLayout | null>(null);
      const [displayLayoutId, setDisplayLayoutId] = useState<string | null>(layoutIdFromUrl);
      const [selectedTestFile, setSelectedTestFile] = useState<string>("test_1.json");
      const [showPanoramaUploader, setShowPanoramaUploader] = useState(false);
      const [showTestRunner, setShowTestRunner] = useState(true);
    
      // --- Effects ---
    
      // HorizonNet Test Data Loader
      useEffect(() => {
        // URL에 layoutId가 있거나 테스트 파일이 선택되지 않았으면 실행하지 않음
        if (layoutIdFromUrl || !selectedTestFile) return;
    
        const loadAndConvertTestData = async () => {
          try {
            console.log(`[테스트] HorizonNet 테스트 데이터 로드: ${selectedTestFile}`);
            const response = await fetch(`/file_3d_data/${selectedTestFile}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            const testData: HorizonNetData = await response.json();
            console.log("[테스트] 데이터 로드 완료:", testData);
    
            const convertedLayout = convertHorizonNetToLayout(testData, {
              roomName: `horizon-${selectedTestFile.replace('.json', '')}`,
              scale: 0.1,
            });
            console.log("[테스트] 데이터 변환 완료:", convertedLayout);
    
            if (validateLayout(convertedLayout)) {
              setGeneratedLayout(convertedLayout);
              setDisplayLayoutId(convertedLayout.name);
              console.log(`✅ [${convertedLayout.name}] 레이아웃이 활성화되었습니다.`);
            } else {
              console.error("생성된 레이아웃이 유효하지 않습니다.");
            }
          } catch (error) {
            console.error("HorizonNet 테스트 데이터 처리 중 오류 발생:", error);
          }
        };
    
        loadAndConvertTestData();
      }, [layoutIdFromUrl, selectedTestFile]); // Re-run when selectedTestFile changes
    
      const handleTestFileSelect = (file: string) => {
        setSelectedTestFile(file);
        setShowTestRunner(false);
      };
    
      // --- Panorama Upload Handlers ---
      const handlePanoramaUploaded = (horizonNetData: HorizonNetData) => {
        console.log("[파노라마 업로드] HorizonNet 데이터 수신:", horizonNetData);
        try {
          const convertedLayout = convertHorizonNetToLayout(horizonNetData, {
            roomName: `panorama-${Date.now()}`,
            scale: 0.03,
          });
    
          if (validateLayout(convertedLayout)) {
            setGeneratedLayout(convertedLayout);
            setDisplayLayoutId(convertedLayout.name);
            console.log(`✅ [${convertedLayout.name}] 파노라마 레이아웃 생성 완료!`);
          } else {
            console.error("생성된 레이아웃이 유효하지 않습니다.");
          }
        } catch (error) {
          console.error("파노라마 데이터 변환 중 오류:", error);
        }
        setShowPanoramaUploader(false);
        setIsRoomSelectionModalOpen(false);
      };
    
      const handleJsonUploaded = (horizonNetData: HorizonNetData) => {
        console.log("[JSON 업로드] HorizonNet 데이터 수신:", horizonNetData);
        try {
          const convertedLayout = convertHorizonNetToLayout(horizonNetData, {
            roomName: `json-test-${Date.now()}`,
            scale: 0.03,
          });
    
          if (validateLayout(convertedLayout)) {
            setGeneratedLayout(convertedLayout);
            setDisplayLayoutId(convertedLayout.name);
            console.log(`✅ [${convertedLayout.name}] JSON 테스트 레이아웃 생성 완료!`);
          } else {
            console.error("생성된 레이아웃이 유효하지 않습니다.");
          }
        } catch (error) {
          console.error("JSON 데이터 변환 중 오류:", error);
        }
        setShowPanoramaUploader(false);
        setIsRoomSelectionModalOpen(false);
      };
    
      /**
       * @description [주석 처리됨] HorizonNet 테스트 데이터 자동 로드 및 변환 (기존 로직)
       */
      // useEffect(() => {
      //   // URL에 layoutId가 있으면 테스트 데이터를 로드하지 않음
      //   if (layoutIdFromUrl) return;
    
      //   const loadAndConvertTestData = async () => {
      //     try {
      //       console.log("HorizonNet 테스트 데이터 로드를 시작합니다...");
      //       const response = await fetch('/file_3d_data/test_1.json');
      //       if (!response.ok) {
      //         throw new Error(`HTTP error! status: ${response.status}`);
      //       }
      //       const testData: HorizonNetData = await response.json();
      //       console.log("테스트 데이터 로드 완료:", testData);
    
      //       console.log("HorizonNet 데이터 변환을 시작합니다...");
      //       const convertedLayout = convertHorizonNetToLayout(testData, {
      //         roomName: "horizon-test-layout",
      //         scale: 0.03,
      //       });
      //       console.log("데이터 변환 완료:", convertedLayout);
    
      //       if (validateLayout(convertedLayout)) {
      //         setGeneratedLayout(convertedLayout);
      //         // 변환된 레이아웃을 즉시 활성 레이아웃으로 설정
      //         setDisplayLayoutId(convertedLayout.name);
      //         console.log(`✅ [${convertedLayout.name}] 레이아웃이 활성화되었습니다.`);
      //       } else {
      //         console.error("생성된 레이아웃이 유효하지 않습니다.");
      //       }
      //     } catch (error) {
      //       console.error("HorizonNet 테스트 데이터 처리 중 오류 발생:", error);
      //     }
      //   };
    
      //   loadAndConvertTestData();
      // }, [layoutIdFromUrl]); // layoutIdFromUrl이 없을 때만 실행
    
    
      // Load layout from URL
      useEffect(() => {
        if (layoutIdFromUrl && !hasLoadedLayoutRef.current) {
          hasLoadedLayoutRef.current = true;
          loadLayoutById(layoutIdFromUrl);
          setDisplayLayoutId(layoutIdFromUrl);
        }
      }, [layoutIdFromUrl, loadLayoutById]);
    
      // Global event listeners
      useEffect(() => {
        const handleCloseObjectLibrary = () => setLibrarySheetOpen(false);
        const handleClosePropertiesPanel = () => setPropertiesSheetOpen(false);
        const handleOpenPropertiesPanel = () => setPropertiesSheetOpen(true);
        const handleDeleteSelectedObject = (e: Event) => {
          const customEvent = e as CustomEvent;
          if (customEvent.detail) deleteObject(customEvent.detail);
        };
    
        window.addEventListener("closeObjectLibrary", handleCloseObjectLibrary as EventListener);
        window.addEventListener("closePropertiesPanel", handleClosePropertiesPanel as EventListener);
        window.addEventListener("openPropertiesPanel", handleOpenPropertiesPanel as EventListener);
        window.addEventListener("deleteSelectedObject", handleDeleteSelectedObject as EventListener);
    
        return () => {
          window.removeEventListener("closeObjectLibrary", handleCloseObjectLibrary as EventListener);
          window.removeEventListener("closePropertiesPanel", handleClosePropertiesPanel as EventListener);
          window.removeEventListener("openPropertiesPanel", handleOpenPropertiesPanel as EventListener);
          window.removeEventListener("deleteSelectedObject", handleDeleteSelectedObject as EventListener);
        };
      }, [deleteObject]);
    
      // --- Event Handlers ---
    
      const handleSaveToMyPageWithCapture = async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        let thumbnailImage = captureApiRef.current.getCurrentViewCapture();
        if (!thumbnailImage) {
          alert("썸네일 캡처에 실패했습니다. 잠시 후 다시 시도해주세요.");
          return;
        }
        try {
          thumbnailImage = await compressThumbnail(thumbnailImage, 400, 0.7);
        } catch (error) {
          console.error("썸네일 압축 실패:", error);
        }
        await handleSaveToMyPage(thumbnailImage);
      };
    
      const handlePlaceObject = (position: THREE.Vector3, rotation: THREE.Euler, model: NormalizedModel) => {
        placeObject(position, rotation, model);
        if (typeof window !== "undefined" && window.innerWidth < 1024) {
          setPropertiesSheetOpen(true);
        }
      };
    
      const handleAutoPlaceObject = (item: { type: "default"; modelId: string; defaultScale: number; stackable?: boolean; surface?: boolean; nestable?: boolean; }) => {
        const newObject: SceneObject = {
          id: Date.now(), modelId: item.modelId,
          position: { x: 0, y: 0.0001, z: 0 }, rotation: { x: 0, y: 0, z: 0 },
          scale: { x: item.defaultScale || 1, y: item.defaultScale || 1, z: item.defaultScale || 1 },
          stackable: item.stackable, surface: item.surface, nestable: item.nestable,
          dimensions: undefined,
        };
        setObjects((prevObjects) => [...prevObjects, newObject]);
        setSelectedObjectId(newObject.id);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
          setShowPlacementHint(true);
          setTimeout(() => setShowPlacementHint(false), 3000);
        }
      };
    
      const handleBuildingSelect = async (buildingId: string, floor: number) => {
        await new Promise<void>((resolve) => {
          if (cityViewRef.current) cityViewRef.current.zoomToBuilding(buildingId, () => resolve());
          else resolve();
        });
        if (cityViewRef.current) {
          const camPos = cityViewRef.current.getCameraPosition();
          if (camPos) setZoomedCameraPosition(camPos);
        }
        setShowCityView(false);
      };
    
      // Combine original layouts with the one generated from test data
      const displayLayouts = { ...layouts };
      if (generatedLayout) {
        displayLayouts[generatedLayout.name] = generatedLayout;
      }
    
      // --- Render ---
      return (
        <div className="flex flex-col h-screen bg-background-dark text-white">
          {showCityView ? (
            <CityView ref={cityViewRef} onBuildingSelect={handleBuildingSelect} />
          ) : (
            <>
              <div className="flex flex-col flex-1 relative z-10">
                <button onClick={() => setShowCityView(true)} className="absolute top-4 left-4 z-50 flex items-center gap-2 bg-gray-800/90 hover:bg-gray-700/90 text-white px-4 py-2 rounded-lg shadow-lg transition-all duration-200 backdrop-blur-sm" title="도시 뷰로 돌아가기">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                  <span className="font-medium">도시로 돌아가기</span>
                </button>
    

                {/* Panorama Upload & Test Buttons */}
                {!layoutIdFromUrl && (
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3">
                    <button
                      onClick={() => setShowPanoramaUploader(true)}
                      className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-full shadow-lg transition-all font-medium"
                    >
                      <Upload className="w-5 h-5" />
                      파노라마 사진 업로드
                    </button>
                    <button
                      onClick={() => setShowTestRunner(true)}
                      className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-4 py-3 rounded-full shadow-lg transition-all font-medium"
                    >
                      <TestTube2 className="w-5 h-5" />
                      테스트 레이아웃
                    </button>
                  </div>
                )}
    
                {/* Conditionally render test runner */}
                {!layoutIdFromUrl && showTestRunner && (
                  <HorizonNetTestRunner
                    selectedFile={selectedTestFile}
                    onSelectFile={handleTestFileSelect}
                  />
                )}
    
                {/* 기존 방 선택 모달 제거 - 파노라마 업로드로 대체 */}
                {/* {isRoomSelectionModalOpen && <RoomSelectionModal onSelectRoom={handleSelectRoom} layouts={layouts} />} */}
    
                <CustomFurnitureModal isOpen={isCustomModalOpen} onClose={closeCustomModal} onAdd={addCustomFurniture} />
                <PlacementGuide isVisible={!!placementInfo} />
    
                {/* Panorama Uploader Modal - 앱 시작 시 자동으로 표시 */}
                {(showPanoramaUploader || isRoomSelectionModalOpen) && (
                  <PanoramaUploader
                    onPanoramaUploaded={handlePanoramaUploaded}
                    onJsonUploaded={handleJsonUploaded}
                    onClose={() => {
                      setShowPanoramaUploader(false);
                      setIsRoomSelectionModalOpen(false);
                      // 방을 선택하지 않고 닫으면 도시 뷰로 돌아가기
                      if (!currentLayoutId && !generatedLayout) {
                        setShowCityView(true);
                      }
                    }}
                  />
                )}
    
                <div className="hidden lg:block">
                  <EditorToolbar
                    onSaveLayout={handleSaveLayout}
                    onSaveCaptures={() => {}}
                    onDownloadTopDownView={() => { const img = captureApiRef.current.getTopDownCapture(); if(img) saveAsPNG(img); }}
                    onDownload3DView={() => { const img = captureApiRef.current.getCurrentViewCapture(); if(img) saveAsPNG(img, "ssok-3d-view.png"); }}
                    onDownloadTopDownViewPDF={() => { const img = captureApiRef.current.getTopDownCapture(); if(img) saveAsPDF(img); }}
                    onDownload3DViewPDF={() => { const img = captureApiRef.current.getCurrentViewCapture(); if(img) saveAsPDF(img); }}
                    onClearAll={clearAllObjects}
                    onLoadDxf={handleDxfLoad}
                    onSaveToMyPage={handleSaveToMyPageWithCapture}
                  />
                </div>
    
                <button onClick={() => setToolbarMenuOpen(true)} className="lg:hidden fixed top-24 right-4 z-[200] bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 active:bg-purple-800 transition-colors">
                  <MoreVertical className="w-6 h-6" />
                </button>
    
                <BottomSheet open={toolbarMenuOpen} onOpenChange={setToolbarMenuOpen} title="메뉴">
                  <div className="p-4 space-y-2">
                    {/* ... (Toolbar menu items) ... */}
                  </div>
                </BottomSheet>
    
                {is2DMode ? (
                  <BlueprintEditor onBlueprintChange={() => {}} />
                ) : (
                  <div className="flex flex-1 overflow-hidden relative">
                    <div className="lg:hidden fixed bottom-6 left-4 right-4 z-50 flex gap-3">
                      <button onClick={() => setLibrarySheetOpen(true)} className="flex-1 bg-white border-2 border-purple-500 text-purple-600 py-3 px-4 rounded-xl shadow-lg font-semibold text-sm flex items-center justify-center gap-2">📦 가구</button>
                      {selectedObject && <button onClick={() => setPropertiesSheetOpen(true)} className="flex-1 bg-purple-600 text-white py-3 px-4 rounded-xl shadow-lg font-semibold text-sm flex items-center justify-center gap-2">⚙️ 속성</button>}
                    </div>
        
                    <div className="hidden lg:block lg:p-6 w-96 h-full">
                      <div className="h-full rounded-xl shadow-lg">
                        <ObjectLibrary myFurniture={myFurniture} onAddItem={handleAutoPlaceObject} onOpenCustomModal={openCustomModal} />
                      </div>
                    </div>
        
                    <BottomSheet open={librarySheetOpen} onOpenChange={setLibrarySheetOpen} title="가구 라이브러리" snapPoints={[0.6, 0.85]} defaultSnap={0.6}>
                      <ObjectLibrary myFurniture={myFurniture} onAddItem={(item) => { handleAutoPlaceObject(item); setLibrarySheetOpen(false); }} onOpenCustomModal={openCustomModal} />
                    </BottomSheet>
        
                    <ThreeDCanvas
                      captureApiRef={captureApiRef}
                      layoutId={displayLayoutId}
                      layouts={displayLayouts}
                      objects={objects}
                      selectedObjectId={selectedObjectId}
                      hoveredObjectId={hoveredObjectId}
                      isDragging={isDragging}
                      isMoveMode={isMoveMode}
                      onSelectObject={setSelectedObjectId}
                      setHoveredObjectId={setHoveredObjectId}
                      onObjectUpdate={updateObjectProperties}
                      onDragStart={onDragStart}
                      onDragEnd={onDragEnd}
                      placementInfo={placementInfo}
                      onPlaceObject={handlePlaceObject}
                      onCancelPlacement={() => setPlacementInfo(null)}
                      onMoveModeChange={setIsMoveMode}
                    />
        
                    {showPlacementHint && <div className="lg:hidden fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 bg-black/80 text-white px-6 py-3 rounded-full text-sm font-medium shadow-lg animate-pulse">👆 드래그해서 이동하세요</div>}
        
                    <div className="hidden lg:block lg:p-6 w-112 h-full">
                      <div className="h-full rounded-xl shadow-lg">
                        <PropertiesPanel objects={objects} selectedObject={selectedObject} onUpdateObject={updateObjectProperties} onDeleteObject={deleteObject} onSelectObject={setSelectedObjectId} />
                      </div>
                    </div>
        
                    <BottomSheet open={propertiesSheetOpen} onOpenChange={setPropertiesSheetOpen} title="속성" snapPoints={[0.45, 0.75]} defaultSnap={0.45}>
                      <PropertiesPanel objects={objects} selectedObject={selectedObject} onUpdateObject={updateObjectProperties} onDeleteObject={deleteObject} onSelectObject={setSelectedObjectId} />
                    </BottomSheet>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      );
    }
    
