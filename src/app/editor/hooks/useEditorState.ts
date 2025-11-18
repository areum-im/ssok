// src/app/editor/hooks/useEditorState.ts
"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation"; // HW가 추가
import * as THREE from "three";
import DxfParser from 'dxf-parser';
import { CustomFurnitureData } from "../components/CustomFurnitureModal";
import { SceneObject, LayoutResponse } from "@/types"; // HW 수정: LayoutResponse 추가
import { api } from "../../api/authConfig";
import { NormalizedModel } from "./useModelLoader";
import roomLayouts from "@/data/roomLayouts.json";
import { getLayoutById } from "@/app/api/layoutService"; // HW가 추가

export type PlacementInfo =
  | {
      type: "default";
      modelId: string;
      defaultScale: number;
      stackable?: boolean;
      surface?: boolean;
      nestable?: boolean;
    }
  | { type: "custom"; data: CustomFurnitureData }
  | null;


export const useEditorState = (initialLayoutId: string | null) => {
  const router = useRouter(); // HW가 추가
  const [objects, setObjects] = useState<SceneObject[]>([]);
  const [selectedObjectId, setSelectedObjectId] = useState<number | null>(null);
  const [hoveredObjectId, setHoveredObjectId] = useState<number | null>(null);
  const [placementInfo, setPlacementInfo] = useState<PlacementInfo>(null);
  const [isRoomSelectionModalOpen, setIsRoomSelectionModalOpen] = useState(!initialLayoutId); // HW가 수정
  const [currentLayoutId, setCurrentLayoutId] = useState<string | null>(initialLayoutId); // HW가 수정
  const [savedLayoutId, setSavedLayoutId] = useState<string | null>(null); // HW 추가 - 저장된 레이아웃 ID 추적 (UPDATE용)
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [myFurniture, setMyFurniture] = useState<CustomFurnitureData[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [layouts, setLayouts] = useState<any>(roomLayouts);

  const updateObjectProperties = (id: number, newProps: Partial<SceneObject>) => {
    console.log(`[DEBUG] updateObjectProperties - id: ${id}, newProps:`, newProps);
    setObjects((currentObjects) =>
      currentObjects.map((obj) =>
        obj.id === id ? { ...obj, ...newProps } : obj
      )
    );
  };

  const onDragStart = () => setIsDragging(true);
  const onDragEnd = () => setIsDragging(false);

  const handleSelectRoom = (layoutId: string) => {
    setCurrentLayoutId(layoutId); // HW가 수정 복원: 미리 정의된 방 ID를 currentLayoutId에 저장하여 렌더링
    setIsRoomSelectionModalOpen(false);
    setSavedLayoutId(null); // HW 추가: 새 방 선택 시 savedLayoutId 초기화 (새 작업 시작)
    console.log('새 작업 시작 - savedLayoutId 초기화');
  };

  const openCustomModal = () => setIsCustomModalOpen(true);
  const closeCustomModal = () => setIsCustomModalOpen(false);
  const addCustomFurniture = (data: CustomFurnitureData) => {
    setMyFurniture((prev) => [...prev, data]);
    closeCustomModal();
  };

  const placeObject = (position: THREE.Vector3, rotation: THREE.Euler, model: NormalizedModel) => {
    console.log(`[DEBUG] placeObject - position:`, position, `rotation:`, rotation, `scale:`, model.scene.scale);
    if (!placementInfo || placementInfo.type !== 'default') return;
    const correctedY = 0.0001;
    const newObject: SceneObject = {
      id: Date.now(),
      modelId: placementInfo.modelId,
      position: { x: position.x, y: correctedY, z: position.z },
      rotation: { x: rotation.x, y: rotation.y, z: rotation.z },
      scale: { x: model.scene.scale.x, y: model.scene.scale.y, z: model.scene.scale.z },
      stackable: placementInfo.stackable,
      surface: placementInfo.surface,
      nestable: placementInfo.nestable,
      dimensions: undefined,
    };
    setObjects((prevObjects) => [...prevObjects, newObject]);
    setSelectedObjectId(newObject.id);
    setPlacementInfo(null);
  };

  const enterPlacementMode = (
    item:
      | {
          type: "default";
          modelId: string;
          defaultScale: number;
          stackable?: boolean;
          surface?: boolean;
          nestable?: boolean;
        }
      | { type: "custom"; data: CustomFurnitureData }
  ) => {
    setPlacementInfo(item);
    setSelectedObjectId(null);
  };

  const deleteObject = useCallback((id: number) => {
    setObjects((currentObjects) =>
      currentObjects.filter((obj) => obj.id !== id)
    );
    setSelectedObjectId(null);
  }, []);

  const clearAllObjects = useCallback(() => {
    setObjects([]);
    setSelectedObjectId(null);
  }, []);

  const handleSaveLayout = async () => {
    // ... (save logic remains the same)
  };

  // HW가 추가 - "마이페이지에 저장" 기능 (JSON + 썸네일 이미지)
  const handleSaveToMyPage = async (thumbnailImage: string | null) => {
    // 🔐 로그인 체크 추가
    const token = typeof window !== 'undefined' ? localStorage.getItem("jwtToken") : null;
    console.log('🔐 [저장] JWT 토큰 상태:', token ? '있음' : '없음');

    if (!token) {
      alert("로그인이 필요합니다. 로그인 페이지로 이동합니다.");
      router.push("/login");
      return;
    }

    try {
      const layoutName = window.prompt("레이아웃 이름을 입력하세요:", "나의 배치도");
      if (!layoutName) return;

      const layoutData = JSON.stringify(objects);

      // HW가 추가 - 디버깅 로그
      console.log('썸네일 이미지:', thumbnailImage ? '있음' : 'null');
      console.log('썸네일 크기:', thumbnailImage?.length);

      const requestBody = {
        name: layoutName,
        layoutData: layoutData,
        description: null,
        thumbnailImage: thumbnailImage, // Base64 PNG 썸네일
        roomLayoutId: currentLayoutId, // HW가 추가 - 작업공간 ID 저장
      };

      let response;
      let successMessage;

      // HW 수정: savedLayoutId로 UPDATE vs CREATE 구분
      if (savedLayoutId) {
        // 기존 레이아웃 수정 (UPDATE)
        response = await api.put<LayoutResponse>(`/layouts/${savedLayoutId}`, requestBody, {
          headers: {
            "Content-Type": "application/json",
          },
        });
        successMessage = "레이아웃이 성공적으로 수정되었습니다!";
        console.log('레이아웃 수정 완료:', savedLayoutId);
      } else {
        // 새 레이아웃 저장 (CREATE)
        response = await api.post<LayoutResponse>("/layouts", requestBody, {
          headers: {
            "Content-Type": "application/json",
          },
        });
        const newLayoutId = response.data.id;
        successMessage = `마이페이지에 저장되었습니다!\n\n견적 요청 시 다음 ID를 사용하세요:\n${newLayoutId}`;

        // HW 추가: 새로 저장된 레이아웃 ID 저장 (다음 저장 시 UPDATE 가능)
        setSavedLayoutId(newLayoutId);
        console.log('새 레이아웃 저장 완료:', newLayoutId);
      }

      if (response.status === 200 || response.status === 201) {
        alert(successMessage);
        router.push("/userMyPage"); // HW가 추가
      }
    } catch (error: any) {
      console.error("마이페이지 저장 실패:", error);

      // 401 에러(인증 실패) 특별 처리
      if (error.response?.status === 401) {
        alert("로그인 세션이 만료되었습니다. 다시 로그인해주세요.");
        localStorage.removeItem("jwtToken");
        router.push("/login");
        return;
      }

      // 다른 에러는 상세 메시지 표시
      const errorMessage = error.response?.data?.message || "저장에 실패했습니다. 다시 시도해주세요.";
      alert(errorMessage);
    }
  };

  // HW가 수정 - 저장된 레이아웃 불러오기 기능 (roomLayoutId 복원 추가)
  const loadLayoutById = useCallback(async (layoutId: string) => {
    try {
      const layoutResponse = await getLayoutById(layoutId);

      // layoutData는 JSON string이므로 파싱
      const loadedObjects: SceneObject[] = JSON.parse(layoutResponse.layoutData);

      // [데이터 정규화] rotation 값이 Euler 객체 형식과 일반 객체 형식이 섞여있는 문제를 해결
      const normalizedObjects = loadedObjects.map(obj => {
        if (obj.rotation && (obj.rotation as any).isEuler) {
          const eulerRotation = obj.rotation as any;
          return {
            ...obj,
            rotation: {
              x: eulerRotation._x,
              y: eulerRotation._y,
              z: eulerRotation._z,
            },
          };
        }
        return obj;
      });

      setObjects(normalizedObjects);

      // HW가 수정 - roomLayoutId 복원 + 실제 방 렌더링 (문제 2 해결)
      if (layoutResponse.roomLayoutId) {
        setCurrentLayoutId(layoutResponse.roomLayoutId); // ✅ 올바른 room layout ID 사용
        handleSelectRoom(layoutResponse.roomLayoutId);   // ✅ 방을 실제로 그리기
        console.log('방 레이아웃 복원:', layoutResponse.roomLayoutId);
      } else {
        // roomLayoutId 없으면 기본 작업공간 설정 (첫 번째 방)
        const firstLayoutId = Object.keys(layouts)[0];
        if (firstLayoutId) {
          setCurrentLayoutId(firstLayoutId);
          handleSelectRoom(firstLayoutId); // ✅ 기본 방도 그리기
          console.log('기본 작업공간 설정:', firstLayoutId);
        }
      }

      // HW 추가 - saved layout ID도 저장 (수정 후 UPDATE 가능하도록)
      setSavedLayoutId(layoutResponse.id);
      console.log('저장된 레이아웃 ID:', layoutResponse.id);

      // HW가 수정 - alert를 먼저 실행 (문제 4 해결)
      alert(`"${layoutResponse.name}" 레이아웃을 불러왔습니다.`);

      // 그 다음 모달 닫기
      setIsRoomSelectionModalOpen(false);

      console.log(`레이아웃 "${layoutResponse.name}" 불러오기 완료`);
    } catch (error) {
      console.error('레이아웃 불러오기 실패:', error);
      alert('레이아웃을 불러오는데 실패했습니다.');
    }
  }, [layouts, handleSelectRoom]);

  // [수정] DXF 파싱 로직 전체 교체
  const handleDxfLoad = (fileContent: string) => {
    try {
      const parser = new DxfParser();
      const dxf = parser.parseSync(fileContent);
      if (!dxf || !dxf.entities) throw new Error("DXF 파일을 분석할 수 없습니다.");

      // [추가] 사용자에게 스케일 입력받기
      const scaleInput = window.prompt(
        "도면의 축척(Scale)을 입력해주세요.\n\n- 밀리미터(mm) 도면인 경우: 0.001\n- 센티미터(cm) 도면인 경우: 0.01\n- 미터(m) 도면인 경우: 1",
        "0.001"
      );

      if (scaleInput === null) { // 사용자가 '취소'를 누른 경우
        return;
      }
      const scale = parseFloat(scaleInput);
      if (isNaN(scale) || scale <= 0) {
        alert("올바른 축척 값이 아닙니다.");
        return;
      }

      const walls: { from: [number, number]; to: [number, number] }[] = [];

      for (const entity of dxf.entities) {
        // LWPOLYLINE 엔티티 처리
        if (entity.type === 'LWPOLYLINE' && entity.vertices.length > 1) {
          for (let i = 0; i < entity.vertices.length - 1; i++) {
            const start = entity.vertices[i];
            const end = entity.vertices[i + 1];
            walls.push({
              from: [start.x * scale, start.y * scale],
              to: [end.x * scale, end.y * scale]
            });
          }
          // 폴리라인이 닫혀있는 경우, 마지막 점에서 시작점으로 벽 추가
          if (entity.shape) {
             const start = entity.vertices[entity.vertices.length - 1];
             const end = entity.vertices[0];
             walls.push({
              from: [start.x * scale, start.y * scale],
              to: [end.x * scale, end.y * scale]
            });
          }
        }
        // LINE 엔티티도 계속 지원
        else if (entity.type === 'LINE') {
          const start = entity.vertices[0];
          const end = entity.vertices[1];
          walls.push({
            from: [start.x * scale, start.y * scale],
            to: [end.x * scale, end.y * scale]
          });
        }
      }
      
      if (walls.length === 0) {
        alert("DXF 파일에서 벽으로 변환할 선(LINE, LWPOLYLINE) 정보를 찾을 수 없습니다.");
        return;
      }

      const allPoints = walls.flatMap(w => [w.from, w.to]);
      const minX = Math.min(...allPoints.map(p => p[0]));
      const maxX = Math.max(...allPoints.map(p => p[0]));
      const minZ = Math.min(...allPoints.map(p => p[1]));
      const maxZ = Math.max(...allPoints.map(p => p[1]));

      // [수정] 도면의 중심을 (0,0)으로 이동시키기 위한 오프셋 계산
      const offsetX = -(minX + (maxX - minX) / 2);
      const offsetZ = -(minZ + (maxZ - minZ) / 2);

      const centeredWalls = walls.map(wall => ({
        from: [wall.from[0] + offsetX, wall.from[1] + offsetZ],
        to: [wall.to[0] + offsetX, wall.to[1] + offsetZ]
      }));
      
      const centeredFloorPoints = [
        [minX + offsetX, maxZ + offsetZ],
        [maxX + offsetX, maxZ + offsetZ],
        [maxX + offsetX, minZ + offsetZ],
        [minX + offsetX, minZ + offsetZ]
      ];

      const dxfLayout = {
        name: "DXF 도면",
        area: 0,
        floorPoints: centeredFloorPoints,
        walls: centeredWalls
      };

      console.log("✅ [useEditorState] DXF로부터 변환된 최종 레이아웃:", dxfLayout);

      const newLayoutId = `dxf_${Date.now()}`;
      setLayouts((prev: any) => ({ ...prev, [newLayoutId]: dxfLayout }));
      setCurrentLayoutId(newLayoutId);
      setIsRoomSelectionModalOpen(false);
      setObjects([]);

    } catch (err) {
      console.error(err);
      alert("DXF 파일을 읽는 중 오류가 발생했습니다.");
    }
  };


  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (selectedObjectId === null) return;
      if (event.key.toLowerCase() === "delete") {
        deleteObject(selectedObjectId);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedObjectId, deleteObject]);

  return {
    objects,
    setObjects,
    selectedObjectId,
    hoveredObjectId,
    placementInfo,
    isRoomSelectionModalOpen,
    currentLayoutId,
    savedLayoutId, // HW 추가 - 저장된 레이아웃 ID (UPDATE용)
    isCustomModalOpen,
    myFurniture,
    isDragging,
    layouts,
    selectedObject: objects.find((obj) => obj.id === selectedObjectId),
    setSelectedObjectId,
    setHoveredObjectId,
    setPlacementInfo,
    setIsRoomSelectionModalOpen, // Expose setter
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
  };
};
