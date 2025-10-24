// src/app/editor/hooks/useEditorState.ts
"use client";

import { useState, useCallback, useEffect } from "react";
import { RoomData } from "../components/RoomCard";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import { CustomFurnitureData } from "../components/CustomFurnitureModal";
import { SceneObject } from "@/types"; // [수정]

import { api } from "../../api/authConfig"; // [추가]

// [추가] 배치 정보를 위한 타입 정의
export type PlacementInfo =
  | { type: "default"; modelId: string }
  | { type: "custom"; data: CustomFurnitureData }
  | null;

export const useEditorState = () => {
  // --- 상태 관리 ---
  const [objects, setObjects] = useState<SceneObject[]>([]);
  const [selectedObjectId, setSelectedObjectId] = useState<number | null>(null);
  const [placementInfo, setPlacementInfo] = useState<PlacementInfo>(null);
  const [interactionMode, setInteractionMode] = useState<
    "simple" | "precision"
  >("simple");
  const [gizmoMode, setGizmoMode] = useState<"translate" | "rotate" | "scale">(
    "translate"
  ); // [추가]
  const [isRoomSelectionModalOpen, setIsRoomSelectionModalOpen] =
    useState(true);
  const [currentRoomDimensions, setCurrentRoomDimensions] = useState<
    RoomData["dimensions"] | null
  >(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [myFurniture, setMyFurniture] = useState<CustomFurnitureData[]>([]);

  // --- 핸들러 함수들 ---
  const handleSelectRoom = (dimensions: RoomData["dimensions"]) => {
    setCurrentRoomDimensions(dimensions);
    setIsRoomSelectionModalOpen(false);
  };

  const openCustomModal = () => setIsCustomModalOpen(true);
  const closeCustomModal = () => setIsCustomModalOpen(false);
  const addCustomFurniture = (data: CustomFurnitureData) => {
    // [백엔드 연동] TODO: 사용자 정의 가구를 DB에 저장하는 API 호출 필요
    setMyFurniture((prev) => [...prev, data]);
    closeCustomModal();
  };

  // [수정] placeObject가 새로운 placementInfo 구조를 받도록 수정
  const placeObject = (
    info: PlacementInfo,
    position: { x: number; y: number; z: number }
  ) => {
    if (!info) return;

    const newObject: SceneObject = {
      id: Date.now(),
      modelId: info.type === "default" ? info.modelId : info.data.name,
      position,
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      dimensions: info.type === "custom" ? info.data : undefined,
    };
    setObjects((prevObjects) => [...prevObjects, newObject]);
    setSelectedObjectId(newObject.id);
    setPlacementInfo(null); // 배치 모드 종료
    console.log(
      "useEditorState: placementInfo set to null after placing object."
    ); // [추가] 배치 모드 종료 후 placementInfo 값 확인
  };

  // [수정] enterPlacementMode가 새로운 item 구조를 받도록 수정
  const enterPlacementMode = (
    item:
      | { type: "default"; modelId: string }
      | { type: "custom"; data: CustomFurnitureData }
  ) => {
    console.log("enterPlacementMode called with item:", item); // [추가] placementInfo 설정 전 item 확인
    setPlacementInfo(item);
    console.log("useEditorState: placementInfo set to:", item); // [추가] placementInfo 변경 후 값 확인
    setSelectedObjectId(null);
  };

  const updateObjectProperties = useCallback(
    (id: number, newProps: Partial<SceneObject>) => {
      setObjects((currentObjects) =>
        currentObjects.map((obj) =>
          obj.id === id ? { ...obj, ...newProps } : obj
        )
      );
    },
    []
  );

  const deleteObject = useCallback((id: number) => {
    setObjects((currentObjects) =>
      currentObjects.filter((obj) => obj.id !== id)
    );
    setSelectedObjectId(null);
  }, []);

  const handleSaveLayout = async () => {
    // 1. 사용자에게 레이아웃 이름을 입력받습니다.
    const name = window.prompt("저장할 레이아웃의 이름을 입력해주세요.");
    if (!name) {
      alert("이름이 입력되지 않아 저장이 취소되었습니다.");
      return;
    }

    // 2. 백엔드로 보낼 데이터를 준비합니다.
    const layoutData = {
      roomDimensions: currentRoomDimensions,
      items: objects,
    };

    // 3. 백엔드 DTO 형식에 맞게 payload를 구성합니다.
    const payload = {
      name: name,
      // layoutData 객체를 JSON 문자열로 변환하여 전달합니다.
      layoutData: JSON.stringify(layoutData),
      description: "", // 설명은 일단 빈 문자열로 전달
    };

    // [디버깅] 백엔드로 전송할 데이터 구조를 콘솔에서 확인합니다.
    console.log(
      "--- [Debug] Saving Layout: Data to be sent ---",
      JSON.stringify(payload, null, 2)
    );

    try {
      // 4. 수정된 API 경로로 데이터를 전송합니다.
      await api.post("/layouts", payload);
      alert("레이아웃이 성공적으로 저장되었습니다.");
    } catch (error: any) {
      const message =
        error.response?.data?.message || "저장 중 오류가 발생했습니다.";
      alert(`저장 실패: ${message}`);
      console.error("Failed to save layout:", error);
    }
  };

  const handleGenerateFloorPlan = () => {
    console.log("Attempting to generate floor plan...");
    // 1. 캡처할 DOM 요소 가져오기
    const captureElement = document.getElementById("floorplan-capture-area");

    if (!captureElement) {
      console.error("Capture element not found!");
      alert("평면도 생성에 필요한 요소를 찾지 못했습니다.");
      return;
    }

    // 2. html2canvas를 사용하여 요소 캡처
    html2canvas(captureElement, {
      useCORS: true, // 외부 이미지가 있다면 CORS 이슈 방지
      scale: 2, // 캡처 해상도를 2배로 높여 품질 개선
      backgroundColor: "#1a1a1a", // Tailwind CSS 파싱 오류를 우회하기 위해 명시적 배경색 설정
      onclone: (document) => {
        // 캔버스 캡처 시 일시적으로 디버그 오버레이를 숨깁니다.
        const debugOverlay = document.querySelector(".absolute.top-2.left-2");
        if (debugOverlay) {
          (debugOverlay as HTMLElement).style.display = "none";
        }
      },
    })
      .then((canvas) => {
        console.log("Canvas captured successfully.");
        // 3. 캡처된 캔버스를 이미지 데이터로 변환
        const imgData = canvas.toDataURL("image/png");

        // 4. jsPDF를 사용하여 PDF 생성
        // PDF 페이지 크기를 캡처된 이미지의 가로/세로 비율에 맞춥니다.
        const pdf = new jsPDF({
          orientation: canvas.width > canvas.height ? "landscape" : "portrait",
          unit: "px",
          format: [canvas.width, canvas.height],
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

        // 5. PDF 다운로드
        pdf.save("ssok-floor-plan.pdf");
        console.log("PDF generated and download initiated.");
        alert("평면도가 성공적으로 생성되어 다운로드를 시작합니다.");
      })
      .catch((error) => {
        console.error("Error generating floor plan:", error);
        alert("평면도 생성 중 오류가 발생했습니다.");
      });
  };

  // --- 부가 효과 (Side Effects) ---
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (selectedObjectId === null) return; // 객체가 선택되지 않았으면 무시

      switch (event.key.toLowerCase()) {
        case "w":
          setGizmoMode("translate");
          break;
        case "e":
          setGizmoMode("rotate");
          break;
        case "r":
          setGizmoMode("scale");
          break;
        case "delete":
          deleteObject(selectedObjectId);
          break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedObjectId, deleteObject]);

  // --- 반환 값 ---
  return {
    objects,
    selectedObjectId,
    placementInfo,
    interactionMode,
    gizmoMode, // [추가]
    isRoomSelectionModalOpen,
    currentRoomDimensions,
    isCustomModalOpen,
    myFurniture,
    selectedObject: objects.find((obj) => obj.id === selectedObjectId),

    setInteractionMode,
    setGizmoMode, // [추가]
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
    handleGenerateFloorPlan,
  };
};
