// src/app/editor/page.tsx
"use client";

import React, { useState, useCallback } from "react";
import EditorToolbar from "./components/EditorToolbar";
import ObjectLibrary from "./components/ObjectLibrary";
import ThreeDCanvas from "./components/ThreeDCanvas";
import PropertiesPanel from "./components/PropertiesPanel";

// TypeScript를 사용하므로, 데이터의 모양을 명확하게 정의해주면 좋음
interface SceneObject {
  id: number; // 인스턴스 ID
  modelId: string; // 가구 종류 ID
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
}

/**
 * 3D 에디터의 전체 페이지 레이아웃을 담당하는 컴포넌트입니다.
 * 이 페이지는 주요 UI 컴포넌트들(툴바, 라이브러리, 3D 캔버스)을 조합하여
 * 최종적인 에디터 인터페이스를 구성합니다.
 */
export default function EditorPage() {
  const [objects, setObjects] = useState<SceneObject[]>([]);
  const [selectedObjectId, setSelectedObjectId] = useState<number | null>(null);

  // addObject 함수가 이제 modelId를 인자로 받습니다
  const addObject = (modelId: string) => {
    const newObject: SceneObject = {
      id: Date.now(),
      modelId: modelId, // 전달받은 modelId를 저장합니다
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    };
    setObjects((prevObjects) => [...prevObjects, newObject]);
  };

  // 역할: ThreeDCanvas로부터 객체의 새 위치 정보를 받아서,
  //      전체 'objects' 배열 상태를 업데이트(리렌더링)합니다.
  const updateObjectPosition = useCallback(
    (id: number, position: { x: number; y: number; z: number }) => {
      setObjects((currentObjects) =>
        currentObjects.map((obj) =>
          // id가 일치하는 객체를 찾으면, 다른 정보는 그대로 두고 position만 교체해서 새로운 객체를 반환
          obj.id === id ? { ...obj, position } : obj
        )
      );
      // [백엔드 연동] TODO: 객체 이동이 끝났으므로, 자동으로 변경사항을 저장하거나
      // 사용자가 'Save'를 누를 때까지 이 상태를 유지하는 로직을 나중에 추가할 수 있습니다.
    },
    []
  );

  const selectedObject = objects.find((obj) => obj.id === selectedObjectId);

  //save 클릭시 함수
  const handleSaveLayout = () => {
    // [백엔드 연동] TODO: 이 함수는 실제 백엔드 API와 연동될 핵심 지점입니다.

    // 1. 현재 'objects' 상태가 바로 백엔드로 보낼 데이터의 기반이 됩니다.
    //    (나중에 사용자가 3D 캔버스에서 객체를 직접 움직이면, 이 'objects' 상태를 업데이트하는 로직이 추가되어야 합니다.)

    const layoutData = {
      // [백엔드 연동] TODO: 이 레이아웃의 고유 ID 또는 이름을 보내야 할 수 있습니다.
      layoutId: "my-first-layout",
      items: objects, // 현재 씬의 모든 객체 정보를 배열 형태로 전송
    };

    console.log(
      "Saving layout to backend:",
      JSON.stringify(layoutData, null, 2)
    );

    // [백엔드 연동] TODO: 실제 API 호출 코드 작성 위치
    /*
    try {
      // 1. JWT 토큰을 헤더에 담아야 합니다. (AuthContext 등에서 가져오기)
      const token = localStorage.getItem('jwt'); // 예시
      
      // 2. fetch 또는 axios를 사용하여 POST 요청을 보냅니다.
      const response = await fetch('/api/layouts/save', { // 예시 API 엔드포인트
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(layoutData)
      });

      if (!response.ok) {
        throw new Error('Failed to save layout.');
      }

      const result = await response.json();
      console.log('Save successful:', result);
      alert('레이아웃이 성공적으로 저장되었습니다!');

    } catch (error) {
      console.error('Error saving layout:', error);
      alert('레이아웃 저장에 실패했습니다.');
    }
    */
  };

  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      <EditorToolbar onSave={handleSaveLayout} />
      <div className="flex flex-1 overflow-hidden">
        <ObjectLibrary onAddItem={addObject} />
        <ThreeDCanvas
          objects={objects}
          selectedObjectId={selectedObjectId}
          onSelectObject={setSelectedObjectId}
          onObjectMove={updateObjectPosition}
        />
        <PropertiesPanel selectedObject={selectedObject} />
      </div>
    </div>
  );
}
