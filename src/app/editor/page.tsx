// src/app/editor/page.tsx
'use client';

import React, { useState } from 'react';
import EditorToolbar from './components/EditorToolbar';
import ObjectLibrary from './components/ObjectLibrary';
import ThreeDCanvas from './components/ThreeDCanvas';
import PropertiesPanel from './components/PropertiesPanel';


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
   // 이제 초기 객체에도 기본 위치, 회전, 크기 값을 포함시켜줄 수 있습니다.
  const [objects, setObjects] = useState<SceneObject[]>([
    { 
      id: 1, 
      modelId: 'chair-modern-01', // 초기 객체에도 modelId를 지정해줍니다
      position: { x: -0.75, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    }
  ]);

  // 아무것도 선택되지 않았을 때 null값 가짐 (처음엔 큐브가 선택된 상태로 시작)
  const [selectedObjectId, setSelectedObjectId] = useState<number | null>(1); 
  
  
  // addObject 함수가 이제 modelId를 인자로 받습니다
  const addObject = (modelId: string) => {
    const newObject: SceneObject = {
      id: Date.now(),
      modelId: modelId, // 전달받은 modelId를 저장합니다
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    };
    setObjects(prevObjects => [...prevObjects, newObject]);
  };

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

    console.log("Saving layout to backend:", JSON.stringify(layoutData, null, 2));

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
  }
  // 선택된 객체를 찾는 helper 함수
  const selectedObject = objects.find(obj => obj.id === selectedObjectId);

  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      <EditorToolbar onSave={handleSaveLayout} />
      <div className="flex flex-1 overflow-hidden">
        <ObjectLibrary onAddItem={addObject} />
        <ThreeDCanvas
          objects={objects}
          selectedObjectId={selectedObjectId}
          onSelectObject={setSelectedObjectId} 
        />
        <PropertiesPanel selectedObject={selectedObject} />
      </div>
    </div>
  );
}