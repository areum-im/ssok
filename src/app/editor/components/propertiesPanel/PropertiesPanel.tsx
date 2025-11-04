// src/app/editor/components/PropertiesPanel.tsx
"use client";

import React from "react";
import { SceneObject } from "@/types"; // SceneObject 임포트 추가

// 1. onDeleteObject prop 타입을 추가합니다.
interface PropertiesPanelProps {
  selectedObject: SceneObject | undefined;
  onUpdateObject: (
    id: number,
    newProps: Partial<Pick<SceneObject, "position" | "rotation" | "scale">>
  ) => void;
  onDeleteObject: (id: number) => void;
}

// 2. onDeleteObject를 props로 받습니다.
export default function PropertiesPanel({
  selectedObject,
  onUpdateObject,
  onDeleteObject,
}: PropertiesPanelProps) {
  const handlePropertyChange = (
    property: "position" | "rotation" | "scale",
    axis: "x" | "y" | "z",
    value: string
  ) => {
    if (!selectedObject || value === "") return;

    const numericValue = parseFloat(value);
    if (isNaN(numericValue)) return;

    const newVector = {
      ...selectedObject[property],
      [axis]: numericValue,
    };

    onUpdateObject(selectedObject.id, { [property]: newVector });
  };

  // 3. 삭제 버튼 클릭 시 실행될 핸들러입니다.
  const handleDelete = () => {
    if (!selectedObject) return;
    // 사용자에게 정말 삭제할지 다시 한번 물어봅니다.
    if (window.confirm("Are you sure you want to delete this object?")) {
      onDeleteObject(selectedObject.id);
    }
  };

  return (
    <aside className="w-full h-full flex flex-col border-l border-white/10 bg-background-light/5 dark:bg-background-dark/50">
      <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
        <h2 className="text-lg sm:text-xl font-bold text-black dark:text-white">
          Properties
        </h2>
        {/* 모바일에서 닫기 버튼 */}
        <button
          className="lg:hidden text-white/70 hover:text-white text-2xl leading-none"
          onClick={() => window.dispatchEvent(new CustomEvent('closePropertiesPanel'))}
          title="닫기"
        >
          ✕
        </button>
      </div>
      <div className="flex-1 p-3 sm:p-4 text-white overflow-y-auto flex flex-col justify-between">
        {selectedObject ? (
          <div>
            <div className="space-y-4 sm:space-y-6">
              <div>
                <p className="text-xs sm:text-sm text-gray-400">Selected Object ID</p>
                <p className="text-sm sm:text-lg font-mono bg-black/20 p-2 rounded-md mt-1">
                  {selectedObject.id}
                </p>
              </div>

              {/* Position UI */}
              <div className="space-y-2">
                <p className="text-xs sm:text-sm font-semibold">Position</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-400 font-mono">
                      X
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      className="w-full bg-black/20 p-2 rounded-md text-center"
                      value={selectedObject.position.x.toFixed(2)}
                      onChange={(e) =>
                        handlePropertyChange("position", "x", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-400 font-mono">
                      Y
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      className="w-full bg-black/20 p-2 rounded-md text-center"
                      value={selectedObject.position.y.toFixed(2)}
                      onChange={(e) =>
                        handlePropertyChange("position", "y", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-400 font-mono">
                      Z
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      className="w-full bg-black/20 p-2 rounded-md text-center"
                      value={selectedObject.position.z.toFixed(2)}
                      onChange={(e) =>
                        handlePropertyChange("position", "z", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Rotation UI */}
              <div className="space-y-2">
                <p className="text-xs sm:text-sm font-semibold">Rotation</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-400 font-mono">
                      X
                    </label>
                    <input
                      type="number"
                      step="1"
                      className="w-full bg-black/20 p-2 rounded-md text-center"
                      value={selectedObject.rotation.x.toFixed(1)}
                      onChange={(e) =>
                        handlePropertyChange("rotation", "x", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-400 font-mono">
                      Y
                    </label>
                    <input
                      type="number"
                      step="1"
                      className="w-full bg-black/20 p-2 rounded-md text-center"
                      value={selectedObject.rotation.y.toFixed(1)}
                      onChange={(e) =>
                        handlePropertyChange("rotation", "y", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-400 font-mono">
                      Z
                    </label>
                    <input
                      type="number"
                      step="1"
                      className="w-full bg-black/20 p-2 rounded-md text-center"
                      value={selectedObject.rotation.z.toFixed(1)}
                      onChange={(e) =>
                        handlePropertyChange("rotation", "z", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Scale UI */}
              <div className="space-y-2">
                <p className="text-xs sm:text-sm font-semibold">Scale</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-400 font-mono">
                      X
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      className="w-full bg-black/20 p-2 rounded-md text-center"
                      value={selectedObject.scale.x.toFixed(2)}
                      onChange={(e) =>
                        handlePropertyChange("scale", "x", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-400 font-mono">
                      Y
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      className="w-full bg-black/20 p-2 rounded-md text-center"
                      value={selectedObject.scale.y.toFixed(2)}
                      onChange={(e) =>
                        handlePropertyChange("scale", "y", e.target.value)
                      }
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-400 font-mono">
                      Z
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      className="w-full bg-black/20 p-2 rounded-md text-center"
                      value={selectedObject.scale.z.toFixed(2)}
                      onChange={(e) =>
                        handlePropertyChange("scale", "z", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 4. 삭제 버튼을 추가합니다. */}
            <div className="mt-8">
              <button
                onClick={handleDelete}
                className="w-full py-2 bg-red-800/50 text-red-300 rounded-lg hover:bg-red-700/50 hover:text-white transition-colors"
              >
                Delete Object
              </button>
            </div>
          </div>
        ) : (
          <p className="text-gray-400">No object selected.</p>
        )}
      </div>
    </aside>
  );
}
