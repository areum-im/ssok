/**
 * @file /editor 경로의 메인 페이지 컴포넌트
 * 3D 에디터의 모든 UI 컴포넌트(툴바, 캔버스, 라이브러리, 속성 패널 등)를 조합하고,
 * 에디터의 전반적인 상태와 사용자 상호작용을 총괄하는 '컨테이너' 또는  '지휘자' 역할
 * @summary 3D 에디터의 최상위 레이아웃 및 상태 관리 컴포넌트
 */

// "use client"는 이 파일의 서버가 아닌 사용자 브라우저에서 실행되어야 함을 Next.js에 알림
// 상호작용이 많은 페이지(클릭, 드래그 등)은 반드시 'use client'로 선언
"use client";

// React와 Next.js의 핵심 기능을 가져옴
import React, { useRef, useEffect, useState, Suspense } from "react";
// import { useSearchParams } from "next/navigation"; // SearchParamsLoader로 이동
import * as THREE from "three"; // Three.js 타입

// 에디터를 구성하는 주요 UI 컴포넌트들을 가져온다
import EditorToolbar from "./components/editorToolbar/EditorToolbar"; // 상단 툴바
import ObjectLibrary from "./components/objectLibrary/ObjectLibrary"; // 좌측 가구
import ThreeDCanvas from "./components/threeDCanvas/ThreeDCanvas"; // 중앙 3D 뷰
import PropertiesPanel from "./components/propertiesPanel/PropertiesPanel"; // 우측 속성 패널
import RoomSelectionModal from "./components/RoomSelectionModal"; // 방 선택 모달
import CustomFurnitureModal from "./components/CustomFurnitureModal"; // 커스텀 가구 모달
import PlacementGuide from "./components/PlacementGuide"; // 가구 배치 안내 메시지
import { CityView } from "./components/CityView"; // 3D 도시 뷰
import { BottomSheet } from "@/components/ui/bottom-sheet"; // 모바일 Bottom Sheet
import { MoreVertical, Download, FileImage, FileText, Trash2, FolderOpen, Sparkles, FileInput } from "lucide-react"; // 아이콘

// 에디터의 복잡한 '상태'와 '로직'을 모아둔 커스텀 훅(Hook)를 가져옴
import { useEditorState } from "./hooks/useEditorState";
// 이미지/PDF 저장 등 유용한 함수들을 모아둔 '유틸리티'를 가져옴
import { saveAsPNG, saveAsPDF, compressThumbnail } from "./utils/exportUtils";
// 백엔드 API와 통신하는 함수 가져오기
import { saveCaptures } from "../api/captureService";
// Three.js 모델 타입
import { NormalizedModel } from "./hooks/useModelLoader";
// 타입 정의
import { SceneObject } from "@/types";
import { SearchParamsLoader } from "./components/SearchParamsLoader";

/**
 * 3D 에디터의 메인 페이지 컴포넌트
 */
export default function EditorPage() {
  // --- 화면에 그려질 UI 구조 ---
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
  /**
   * @description 자식 컴포넌트의 함수를 부모 컴포넌트에서 직접 호출하기 위해 사용되는
   * '참조(Reference)'
   * 여기서는 ThreeDCanvas 컴포넌트의 캡쳐 함수들을 호출하기 위해 사용
   */
  const captureApiRef = useRef<{
    getTopDownCapture: () => string | null;
    getCurrentViewCapture: () => string | null;
  }>({ getTopDownCapture: () => null, getCurrentViewCapture: () => null });

  /**
   * @description URL에 layoutId가 있을 경우, 레이아웃 데이터 로딩이 중복 실행되는 것을
   * 방지하기 위한 플래그(flag)입니다.
   * 한 번 로딩이 실행되면 true로 바뀌어 더 이상 실행되지 않음
   */
  const hasLoadedLayoutRef = useRef(false);

  /**
   * @description '도시 뷰'를 보여줄지, '실내 편집 뷰'를 보여줄지 결정하는 상태
   * URL에 layoutId가 없으면(새 프로젝트) true로 되어 도시 뷰를 먼저 보여줌
   */
  const [showCityView, setShowCityView] = useState(!layoutIdFromUrl);

  /**
   * @description CityView 컴포넌트의 함수(zoomToBuilding, getCameraPosition)를 호출하기 위한 참조
   */
  const cityViewRef = useRef<{
    zoomToBuilding: (buildingId: string, onComplete: () => void) => void;
    getCameraPosition: () => {
      position: { x: number; y: number; z: number };
      target: { x: number; y: number; z: number };
    } | null;
  }>(null);

  /**
   * @description CityView에서 건물에 줌인했을 때의 카메라의 위치를 저장하는 상태입니다.
   * 초기값은 'null'
   */
  const [zoomedCameraPosition, setZoomedCameraPosition] = useState<{
    position: { x: number; y: number; z: number };
    target: { x: number; y: number; z: number };
  } | null>(null);

  // --- 모바일 UI 상태 관리 ---

  /**
   * @description 모바일 화면에서 가구 라이브러리 Bottom Sheet가 열려있는지 관리하는 상태
   */
  const [librarySheetOpen, setLibrarySheetOpen] = React.useState(false);
  /**
   * @description 모바일 화면에서 속성 패널 Bottom Sheet가 열려있는지 관리하는 상태
   */
  const [propertiesSheetOpen, setPropertiesSheetOpen] =
    React.useState(false);
  /**
   * @description 모바일 화면에서 툴바 메뉴 Bottom Sheet가 열려있는지 관리하는 상태
   */
  const [toolbarMenuOpen, setToolbarMenuOpen] = React.useState(false);
  /**
   * @description 모바일에서 가구 배치 후 힌트 메시지 표시 여부
   */
  const [showPlacementHint, setShowPlacementHint] = React.useState(false);
  /**
   * @description 모바일에서 DXF 파일 선택을 위한 ref
   */
  const dxfFileInputRef = React.useRef<HTMLInputElement>(null);
  /**
   * @description 이동 버튼을 통한 드래그 모드 활성화 여부
   */
  const [isMoveMode, setIsMoveMode] = React.useState(false);

  /**
   * @description 에디터의 거의 모든 상태와 로직을 담고 있는 커스텀 훅
   * 이 훅 덕분에 EditorPage 컴포넌트는 복잡한 로직 대신, 화면을 그리고 데이터를 전달하는 역할만 함
   * (객체 목록, 선택/호버 상태, 드래그 상태, 저장/불러오기 함수 등)
   */
  const {
    objects,
    setObjects,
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
    handleSaveToMyPage, // HW가 추가
    loadLayoutById, // HW가 추가
  } = useEditorState(layoutIdFromUrl);

  // --- 특정 조건에서만 실행되는 코드들 ---

  /**
   * @description URL에 layoutId가 있을 때, 단 한 번만 해당 레이아웃을 불러오는 효과(Effect)
   * 'useEffect'의 두 번째 인자 '[]'
   */
  useEffect(() => {
    if (layoutIdFromUrl && !hasLoadedLayoutRef.current) {
      hasLoadedLayoutRef.current = true; // 중복 실행 방지 플래그를 true로 설정
      loadLayoutById(layoutIdFromUrl);
    }
  }, [layoutIdFromUrl, loadLayoutById]); // layoutIdFromUrl이나 loadLayoutById가 함수가 변경 될 때 실행

  /**
   * @description 모바일 사이드바를 닫기 위한 전역 이벤트 리스너를 설정합니다.
   * 컴포넌트가 처음 렌더링 될 때 이벤트 리스너를 추가하고, 사라질 때(ummount) 제거
   * return 부분은 '정리(cleanup)' 함수로, 메모리 누수를 방지하는 중요한 역할
   */
  useEffect(() => {
    const handleCloseObjectLibrary = () => setLibrarySheetOpen(false);
    const handleClosePropertiesPanel = () => setPropertiesSheetOpen(false);
    const handleOpenPropertiesPanel = () => setPropertiesSheetOpen(true);
    const handleDeleteSelectedObject = (e: Event) => {
      const customEvent = e as CustomEvent;
      const objectId = customEvent.detail;
      if (objectId) {
        deleteObject(objectId);
      }
    };

    window.addEventListener(
      "closeObjectLibrary",
      handleCloseObjectLibrary as EventListener
    );
    window.addEventListener(
      "closePropertiesPanel",
      handleClosePropertiesPanel as EventListener
    );
    window.addEventListener(
      "openPropertiesPanel",
      handleOpenPropertiesPanel as EventListener
    );
    window.addEventListener(
      "deleteSelectedObject",
      handleDeleteSelectedObject as EventListener
    );

    return () => {
      window.removeEventListener(
        "closeObjectLibrary",
        handleCloseObjectLibrary as EventListener
      );
      window.removeEventListener(
        "closePropertiesPanel",
        handleClosePropertiesPanel as EventListener
      );
      window.removeEventListener(
        "openPropertiesPanel",
        handleOpenPropertiesPanel as EventListener
      );
      window.removeEventListener(
        "deleteSelectedObject",
        handleDeleteSelectedObject as EventListener
      );
    };
  }, [deleteObject]);

  // --- 이벤트 핸들러: 사용자의 행동에 반응하는 함수들 ---

  /**
   * @summary '마이페이지에 저장' 버튼 클릭 시, 2D/3D 캡처 이미지를 백엔드에 전송
   */
  const handleSaveCaptures = async () => {
    const imageData2d = captureApiRef.current.getTopDownCapture();
    const imageData3d = captureApiRef.current.getCurrentViewCapture();

    if (imageData2d && imageData3d) {
      try {
        const layoutId = "temp-layout-id";
        await saveCaptures(layoutId, imageData2d, imageData3d);
        alert("평면도와 3D 뷰가 마이페이지에 성공적으로 저장되었습니다.");
      } catch (error) {
        alert("마이페이지 저장에 실패했습니다.");
      }
    } else {
      alert("이미지 캡처에 실패했습니다. 다시 시도해주세요.");
    }
  };

  /**
   * @summary '평면도 다운로드' 버튼 클릭 시, 2D 캡쳐 이미지를 png 파일로 저장
   */
  const handleDownloadTopDownView = () => {
    const imgData = captureApiRef.current.getTopDownCapture();
    if (imgData) {
      saveAsPNG(imgData);
    }
  };

  /**
   * @summary '3D 뷰 다운로드' 버튼 클릭 시, 3D 캡쳐 이미지를 png 파일로 저장
   */
  const handleDownload3DView = () => {
    const imgData = captureApiRef.current.getCurrentViewCapture();
    if (imgData) {
      saveAsPNG(imgData, "ssok-3d-view.png");
    }
  };

  /**
   * @summary '평면도 PDF 다운로드' 버튼 클릭 시, 2D 캡쳐 이미지를 PDF 파일로 저장
   */
  const handleDownloadTopDownViewPDF = () => {
    const imgData = captureApiRef.current.getTopDownCapture();
    if (imgData) {
      saveAsPDF(imgData);
    }
  };

  /**
   * @summary '3D 뷰 PDF 다운로드' 버튼 클릭 시, 3D 캡쳐 이미지를 PDF 파일로 저장
   */
  const handleDownload3DViewPDF = () => {
    const imgData = captureApiRef.current.getCurrentViewCapture();
    if (imgData) {
      saveAsPDF(imgData);
    }
  };

  /**
   * @summary '마이페이지에 저장' 최종 실행 함수. 썸네일 이미지를 캡쳐하고 압축한 뒤,
   * 'useEditorState'의 저장 함수를 호출
   */
  const handleSaveToMyPageWithCapture = async () => {
    // 3D 씬이 완전히 렌더링될 시간까지 잠시 기다립니다.
    await new Promise((resolve) => setTimeout(resolve, 100));

    let thumbnailImage = captureApiRef.current.getCurrentViewCapture();

    if (!thumbnailImage) {
      alert("썸네일 캡처에 실패했습니다. 잠시 후 다시 시도해주세요.");
      console.warn("getCurrentViewCapture returned null");
      return;
    }

    // 썸네일 이미지를 압축하여 파일 크기를 줄임(백엔드 저장 용량 제한 대응)
    try {
      console.log("압축 전 크기:", thumbnailImage.length);
      thumbnailImage = await compressThumbnail(thumbnailImage, 400, 0.7);
      console.log("압축 후 크기:", thumbnailImage.length);
    } catch (error) {
      console.error("썸네일 압축 실패:", error);
      // 압축 실패 시에도 원본 이미지로 저장 시도
    }

    // 'useEditorState'에서 가져온 저장 함수를 최종적으로 호출
    await handleSaveToMyPage(thumbnailImage);
  };

  /**
   * @summary placeObject를 래핑하여 모바일에서 자동으로 속성 패널을 여는 함수
   */
  const handlePlaceObject = (position: THREE.Vector3, rotation: THREE.Euler, model: NormalizedModel) => {
    placeObject(position, rotation, model);
    // 모바일에서만 속성 패널 자동 열기
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setPropertiesSheetOpen(true);
    }
  };

  /**
   * @summary 가구를 방 중앙에 자동 배치하는 함수 (데스크톱/모바일 공통)
   */
  const handleAutoPlaceObject = (item: {
    type: "default";
    modelId: string;
    defaultScale: number;
    stackable?: boolean;
    surface?: boolean;
    nestable?: boolean;
  }) => {
    // 방 중앙에 직접 객체 생성
    const newObject: SceneObject = {
      id: Date.now(),
      modelId: item.modelId,
      position: { x: 0, y: 0.0001, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: {
        x: item.defaultScale || 1,
        y: item.defaultScale || 1,
        z: item.defaultScale || 1
      },
      stackable: item.stackable,
      surface: item.surface,
      nestable: item.nestable,
      dimensions: undefined,
    };

    // 직접 objects 배열에 추가
    setObjects((prevObjects) => [...prevObjects, newObject]);
    setSelectedObjectId(newObject.id);

    // 속성 패널은 자동으로 열지 않음 - 사용자가 "⚙️ 속성" 버튼으로 열도록 함

    // 힌트 메시지 표시 (모바일만)
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setShowPlacementHint(true);
      setTimeout(() => setShowPlacementHint(false), 3000);
    }
  };

  /**
   * @summary CityView에서 사용자가 건물을 선택했을 때 실행되는 함수.
   * @param buildingId 선택된 건물의 고유 ID
   * @param floor 선택된 층
   */
  const handleBuildingSelect = async (buildingId: string, floor: number) => {
    console.log(`Building selected: ${buildingId}, Floor: ${floor}`);

    // 1. CityView의 줌인 애니메이션을 실행하고 끝날 때까지 대기
    await new Promise<void>((resolve) => {
      if (cityViewRef.current) {
        cityViewRef.current.zoomToBuilding(buildingId, () => {
          resolve(); // 애니가 끝나면 resolve를 호출하여 Promise를 완료
        });
      } else {
        resolve(); // cityViewRef가 없으면 바로 완료
      }
    });

    // 2. 줌인된 카메라 위치를 'zoomedCameraPosition' 상태에 저장
    if (cityViewRef.current) {
      const camPos = cityViewRef.current.getCameraPosition();
      if (camPos) {
        setZoomedCameraPosition(camPos);
      }
    }

    // 3. 애니메이션이 끝나면 '도시 뷰'를 '실내 편집 뷰'로 전환
    setShowCityView(false);
  };

  // --- 화면에 그려질 UI 구조 ---
  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      {/* 'showCityView' 상태에 따라 '도시 뷰' 또는 '실내 편집 뷰'를 조건부로 렌더링 */}
      {showCityView ? (
        <CityView ref={cityViewRef} onBuildingSelect={handleBuildingSelect} />
      ) : (
        <>
          {/* 🎨 전경 레이어: 실제 상호작용이 일어나는 에디터 UI */}
          <div className="flex flex-col flex-1 relative z-10">
            {/* ⬅️ 뒤로가기 버튼 */}
            <button
              onClick={() => setShowCityView(true)}
              className="absolute top-4 left-4 z-50 flex items-center gap-2 bg-gray-800/90 hover:bg-gray-700/90 text-white px-4 py-2 rounded-lg shadow-lg transition-all duration-200 backdrop-blur-sm"
              title="도시 뷰로 돌아가기"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              <span className="font-medium">도시로 돌아가기</span>
            </button>

            {/* 각종 모달들: is...ModalOpen 상태가 true일 때만 화면에 렌더링 */}
            {isRoomSelectionModalOpen && (
              <RoomSelectionModal
                onSelectRoom={handleSelectRoom}
                layouts={layouts}
              />
            )}
            <CustomFurnitureModal
              isOpen={isCustomModalOpen}
              onClose={closeCustomModal}
              onAdd={addCustomFurniture}
            />

            {/* 가구 배치 시 나타나는 안내 메시지 */}
            <PlacementGuide isVisible={!!placementInfo} />

            {/* 상단 툴바: 데스크톱에서만 표시 */}
            <div className="hidden lg:block">
              <EditorToolbar
                onSaveLayout={handleSaveLayout}
                onSaveCaptures={handleSaveCaptures}
                onDownloadTopDownView={handleDownloadTopDownView}
                onDownload3DView={handleDownload3DView}
                onDownloadTopDownViewPDF={handleDownloadTopDownViewPDF}
                onDownload3DViewPDF={handleDownload3DViewPDF}
                onClearAll={clearAllObjects}
                onLoadDxf={handleDxfLoad}
                onSaveToMyPage={handleSaveToMyPageWithCapture}
              />
            </div>

            {/* 모바일: 우측 상단 메뉴 버튼 */}
            <button
              onClick={() => setToolbarMenuOpen(true)}
              className="lg:hidden fixed top-24 right-4 z-[200] bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 active:bg-purple-800 transition-colors"
            >
              <MoreVertical className="w-6 h-6" />
            </button>

            {/* 모바일: 툴바 메뉴 Bottom Sheet */}
            <BottomSheet
              open={toolbarMenuOpen}
              onOpenChange={setToolbarMenuOpen}
              title="메뉴"
            >
              <div className="p-4 space-y-2">
                <button
                  onClick={() => {
                    handleDownloadTopDownView();
                    setToolbarMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
                >
                  <FileImage className="w-5 h-5 text-gray-700" />
                  <span className="text-gray-800 font-medium">평면도 PNG</span>
                </button>
                <button
                  onClick={() => {
                    handleDownload3DView();
                    setToolbarMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
                >
                  <Download className="w-5 h-5 text-gray-700" />
                  <span className="text-gray-800 font-medium">3D 뷰 PNG</span>
                </button>
                <button
                  onClick={() => {
                    handleDownloadTopDownViewPDF();
                    setToolbarMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
                >
                  <FileText className="w-5 h-5 text-gray-700" />
                  <span className="text-gray-800 font-medium">평면도 PDF</span>
                </button>
                <button
                  onClick={() => {
                    handleDownload3DViewPDF();
                    setToolbarMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
                >
                  <FileText className="w-5 h-5 text-gray-700" />
                  <span className="text-gray-800 font-medium">3D 뷰 PDF</span>
                </button>

                {/* Hidden file input for DXF */}
                <input
                  ref={dxfFileInputRef}
                  type="file"
                  accept=".dxf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const content = event.target?.result as string;
                        handleDxfLoad(content);
                      };
                      reader.readAsText(file);
                    }
                    e.target.value = '';
                    setToolbarMenuOpen(false);
                  }}
                />
                <button
                  onClick={() => {
                    dxfFileInputRef.current?.click();
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
                >
                  <FileInput className="w-5 h-5 text-gray-700" />
                  <span className="text-gray-800 font-medium">DXF 불러오기</span>
                </button>

                <div className="border-t border-gray-200 my-2"></div>
                <button
                  onClick={() => {
                    clearAllObjects();
                    setToolbarMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-50 active:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-5 h-5 text-red-600" />
                  <span className="text-red-600 font-medium">모두 비우기</span>
                </button>
                <button
                  onClick={() => {
                    handleSaveToMyPageWithCapture();
                    setToolbarMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-purple-600 hover:bg-purple-700 active:bg-purple-800 transition-colors"
                >
                  <Sparkles className="w-5 h-5 text-white" />
                  <span className="text-white font-medium">마이페이지에 저장</span>
                </button>
              </div>
            </BottomSheet>

            {/* 메인 컨텐츠 영역 */}
            <div className="flex flex-1 overflow-hidden relative">
              {/* 모바일 전용 하단 토글 버튼 */}
              <div className="lg:hidden fixed bottom-6 left-4 right-4 z-50 flex gap-3">
                <button
                  onClick={() => setLibrarySheetOpen(true)}
                  className="flex-1 bg-white border-2 border-purple-500 text-purple-600 py-3 px-4 rounded-xl shadow-lg font-semibold text-sm flex items-center justify-center gap-2"
                >
                  📦 가구
                </button>
                {selectedObject && (
                  <button
                    onClick={() => setPropertiesSheetOpen(true)}
                    className="flex-1 bg-purple-600 text-white py-3 px-4 rounded-xl shadow-lg font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    ⚙️ 속성
                  </button>
                )}
              </div>

              {/* --- 에디터 3단 레이아웃 (라이브러리, 캔버스, 속성 패널) --- */}
              {/* 1. 가구 라이브러리 (좌측) */}
              {/* 데스크톱: 자동 중앙 배치 */}
              <div className="hidden lg:block lg:p-6 w-96 h-full">
                <div className="h-full rounded-xl shadow-lg">
                  <ObjectLibrary
                    myFurniture={myFurniture}
                    onAddItem={(item) => {
                      handleAutoPlaceObject(item);
                    }}
                    onOpenCustomModal={openCustomModal}
                  />
                </div>
              </div>

              {/* 모바일: Bottom Sheet */}
              <BottomSheet
                open={librarySheetOpen}
                onOpenChange={setLibrarySheetOpen}
                title="가구 라이브러리"
                snapPoints={[0.6, 0.85]}
                defaultSnap={0.6}
              >
                <ObjectLibrary
                  myFurniture={myFurniture}
                  onAddItem={(item) => {
                    handleAutoPlaceObject(item);
                    setLibrarySheetOpen(false);
                  }}
                  onOpenCustomModal={openCustomModal}
                />
              </BottomSheet>

              {/* 2. 3D 캔버스 (중앙) */}
              <ThreeDCanvas
                captureApiRef={captureApiRef} //자식 함수를 부모에서 호출하기 위해 ref전달
                layoutId={currentLayoutId}
                layouts={layouts}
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

              {/* 모바일 배치 힌트 */}
              {showPlacementHint && (
                <div className="lg:hidden fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 bg-black/80 text-white px-6 py-3 rounded-full text-sm font-medium shadow-lg animate-pulse">
                  👆 드래그해서 이동하세요
                </div>
              )}

              {/* 3. 속성 패널 (우측) */}
              {/* 데스크톱: 기존 방식 유지 */}
              <div className="hidden lg:block lg:p-6 w-112 h-full">
                <div className="h-full rounded-xl shadow-lg">
                  <PropertiesPanel
                    objects={objects}
                    selectedObject={selectedObject}
                    onUpdateObject={updateObjectProperties}
                    onDeleteObject={deleteObject}
                    onSelectObject={setSelectedObjectId}
                  />
                </div>
              </div>

              {/* 모바일: Bottom Sheet */}
              <BottomSheet
                open={propertiesSheetOpen}
                onOpenChange={setPropertiesSheetOpen}
                title="속성"
                snapPoints={[0.45, 0.75]}
                defaultSnap={0.45}
              >
                <PropertiesPanel
                  objects={objects}
                  selectedObject={selectedObject}
                  onUpdateObject={updateObjectProperties}
                  onDeleteObject={deleteObject}
                  onSelectObject={setSelectedObjectId}
                />
              </BottomSheet>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
