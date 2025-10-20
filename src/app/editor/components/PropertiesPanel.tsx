// src/app/editor/components/PropertiesPanel.tsx
'use client';

import React from 'react';

// EditorPage에서 내려주는 props의 타입을 정의합니다.
// 선택된 객체가 없을 수도 있으므로, SceneObject 또는 undefined가 될 수 있습니다.
interface PropertiesPanelProps {
  selectedObject: { id: number } | undefined;
}

export default function PropertiesPanel({ selectedObject }: PropertiesPanelProps) {
  return (
    <aside className="w-80 flex flex-col border-l border-white/10 bg-background-light/5 dark:bg-background-dark/50">
      <h2 className="text-xl font-bold text-black dark:text-white px-6 pt-5 pb-3">Properties</h2>
      <div className="flex-1 p-4">
        {/* 선택된 객체가 있을 때와 없을 때를 구분해서 다른 내용을 보여줍니다. */}
        {selectedObject ? (
          <div>
            <p className="text-white">Selected Object ID:</p>
            {/* [백엔드 연동] TODO: 선택된 객체의 상세 정보(이름, 크기, 재질 등)를 ID를 이용해 조회하는 API 연동 필요 */}
            <p className="text-lg font-mono bg-black/20 p-2 rounded-md mt-1">{selectedObject.id}</p>

            {/* 앞으로 여기에 위치, 회전, 크기 조절 입력 필드 등이 추가될 겁니다. */}

          </div>
        ) : (
          <p className="text-gray-400">No object selected.</p>
        )}
      </div>
    </aside>
  );
}