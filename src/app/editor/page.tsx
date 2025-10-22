// src/app/editor/page.tsx
"use client";

import React, { useState, useCallback, useEffect } from "react"; // useEffect를 import합니다.
import EditorToolbar from "./components/EditorToolbar";
import ObjectLibrary from "./components/ObjectLibrary";
import ThreeDCanvas from "./components/ThreeDCanvas";
import PropertiesPanel from "./components/PropertiesPanel";

interface SceneObject {
  id: number;
  modelId: string;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
}

export default function EditorPage() {
  const [objects, setObjects] = useState<SceneObject[]>([]);
  const [selectedObjectId, setSelectedObjectId] = useState<number | null>(null);
  const [placementModelId, setPlacementModelId] = useState<string | null>(null);
  const [interactionMode, setInteractionMode] = useState<'simple' | 'precision'>('simple'); // [추가] 상호작용 모드 상태

  // 객체를 최종적으로 씬에 추가하는 함수 (이전의 addObject)
  const placeObject = (modelId: string, position: { x: number; y: number; z: number }) => {
    const newObject: SceneObject = {
      id: Date.now(),
      modelId: modelId,
      position,
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    };
    setObjects((prevObjects) => [...prevObjects, newObject]);
    setSelectedObjectId(newObject.id); // [추가] 새로 배치된 객체를 선택합니다.
    setPlacementModelId(null); // 배치 모드 종료
  };

  // ObjectLibrary에서 호출할 함수. 배치 모드를 시작함.
  const enterPlacementMode = (modelId: string) => {
    setPlacementModelId(modelId);
    setSelectedObjectId(null); // 객체 선택 해제
  };

  const updateObjectPosition = useCallback(
    (id: number, position: { x: number; y: number; z: number }) => {
      setObjects((currentObjects) =>
        currentObjects.map((obj) =>
          obj.id === id ? { ...obj, position } : obj
        )
      );
    },
    []
  );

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

  // [수정된 부분] useEffect를 deleteObject 함수 선언 아래로 이동시켰습니다.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Delete' && selectedObjectId !== null) {
        deleteObject(selectedObjectId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedObjectId, deleteObject]);

  const selectedObject = objects.find((obj) => obj.id === selectedObjectId);

  const handleSaveLayout = () => {
    const layoutData = {
      layoutId: "my-first-layout",
      items: objects,
    };
    console.log(
      "Saving layout to backend:",
      JSON.stringify(layoutData, null, 2)
    );
  };

  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      <EditorToolbar onSave={handleSaveLayout} interactionMode={interactionMode} setInteractionMode={setInteractionMode} />
      <div className="flex flex-1 overflow-hidden">
        <ObjectLibrary onAddItem={enterPlacementMode} />
        <ThreeDCanvas
          objects={objects}
          selectedObjectId={selectedObjectId}
          onSelectObject={setSelectedObjectId}
          onObjectMove={updateObjectPosition}
          placementModelId={placementModelId}
          onPlaceObject={placeObject}
          onCancelPlacement={() => setPlacementModelId(null)}
          interactionMode={interactionMode}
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
