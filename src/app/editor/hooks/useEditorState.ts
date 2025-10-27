// src/app/editor/hooks/useEditorState.ts
"use client";

import { useState, useCallback, useEffect } from "react";
import * as THREE from "three";
import { RoomData } from "../components/RoomCard";
import { CustomFurnitureData } from "../components/CustomFurnitureModal";
import { SceneObject } from "@/types";
import { api } from "../../api/authConfig";
import { NormalizedModel } from "./useModelLoader";

// [수정] 물리적 특성 추가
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

export const useEditorState = () => {
  const [objects, setObjects] = useState<SceneObject[]>([]);
  const [selectedObjectId, setSelectedObjectId] = useState<number | null>(null);
  const [hoveredObjectId, setHoveredObjectId] = useState<number | null>(null);
  const [placementInfo, setPlacementInfo] = useState<PlacementInfo>(null);
  const [isRoomSelectionModalOpen, setIsRoomSelectionModalOpen] = useState(true);
  const [currentRoomDimensions, setCurrentRoomDimensions] = useState<RoomData["dimensions"] | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [myFurniture, setMyFurniture] = useState<CustomFurnitureData[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const updateObjectProperties = (id: number, newProps: Partial<SceneObject>) => {
    setObjects((currentObjects) =>
      currentObjects.map((obj) =>
        obj.id === id ? { ...obj, ...newProps } : obj
      )
    );
  };

  const onDragStart = () => setIsDragging(true);
  const onDragEnd = () => setIsDragging(false);

  const handleSelectRoom = (dimensions: RoomData["dimensions"]) => {
    setCurrentRoomDimensions(dimensions);
    setIsRoomSelectionModalOpen(false);
  };

  const openCustomModal = () => setIsCustomModalOpen(true);
  const closeCustomModal = () => setIsCustomModalOpen(false);
  const addCustomFurniture = (data: CustomFurnitureData) => {
    setMyFurniture((prev) => [...prev, data]);
    closeCustomModal();
  };

  const placeObject = (position: THREE.Vector3, rotation: THREE.Euler, model: NormalizedModel) => {
    if (!placementInfo || placementInfo.type !== 'default') return;

    const correctedY = 0;

    const newObject: SceneObject = {
      id: Date.now(),
      modelId: placementInfo.modelId,
      position: { x: position.x, y: correctedY, z: position.z },
      rotation: { x: rotation.x, y: rotation.y, z: rotation.z },
      scale: { x: model.scene.scale.x, y: model.scene.scale.y, z: model.scene.scale.z },
      // [수정] 물리적 특성 저장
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
    const name = window.prompt("저장할 레이아웃의 이름을 입력해주세요.");
    if (!name) {
      alert("이름이 입력되지 않아 저장이 취소되었습니다.");
      return;
    }

    const layoutData = {
      roomDimensions: currentRoomDimensions,
      items: objects,
    };

    const payload = {
      name: name,
      layoutData: JSON.stringify(layoutData),
      description: "",
    };

    try {
      await api.post("/layouts", payload);
      alert("레이아웃이 성공적으로 저장되었습니다.");
    } catch (error: any) {
      const message =
        error.response?.data?.message || "저장 중 오류가 발생했습니다.";
      alert(`저장 실패: ${message}`);
      console.error("Failed to save layout:", error);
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
    selectedObjectId,
    hoveredObjectId,
    placementInfo,
    isRoomSelectionModalOpen,
    currentRoomDimensions,
    isCustomModalOpen,
    myFurniture,
    isDragging,
    selectedObject: objects.find((obj) => obj.id === selectedObjectId),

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
    clearAllObjects, // [추가]
    handleSaveLayout,
  };
};


