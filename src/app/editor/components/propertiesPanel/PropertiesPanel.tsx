// src/app/editor/components/PropertiesPanel.tsx
"use client";

import React from "react";
import { SceneObject } from "@/types";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";

interface PropertiesPanelProps {
  objects: SceneObject[];
  selectedObject: SceneObject | undefined;
  onUpdateObject: (
    id: number,
    newProps: Partial<Pick<SceneObject, "position" | "rotation" | "scale">>
  ) => void;
  onDeleteObject: (id: number) => void;
  onSelectObject?: (id: number | null) => void;
}

export default function PropertiesPanel({
  objects,
  selectedObject,
  onUpdateObject,
  onDeleteObject,
  onSelectObject,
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

  const handleDelete = () => {
    if (!selectedObject) return;
    if (window.confirm("정말 이 객체를 삭제하시겠습니까?")) {
      onDeleteObject(selectedObject.id);
    }
  };

  // 부피 계산 (간단한 공식)
  const calculateVolume = () => {
    return objects.reduce((sum, obj) => {
      const vol = obj.scale.x * obj.scale.y * obj.scale.z;
      return sum + vol;
    }, 0).toFixed(2);
  };

  return (
    <aside className="w-full h-full flex flex-col lg:border-l border-beige-300 bg-white lg:rounded-xl overflow-hidden">
      <div className="hidden lg:flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800">
          속성
        </h2>
      </div>

      <div className="flex-1 p-3 sm:p-4 text-gray-800 overflow-y-auto flex flex-col gap-4">
        {/* Properties */}
        {selectedObject ? (
          <div className="space-y-4">
            <div>
              <p className="text-xs sm:text-sm text-gray-600 mb-2">선택된 객체 ID</p>
              <p className="text-sm sm:text-lg font-mono bg-beige-100 p-2 rounded-md text-gray-800">
                {selectedObject.id}
              </p>
            </div>

            {/* Position */}
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-gray-800">위치 (Position)</p>
              <div className="space-y-2">
                {(['x', 'y', 'z'] as const).map((axis) => (
                  <div key={axis} className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-600 font-mono uppercase">
                      {axis}
                    </label>
                    <Input
                      type="number"
                      step="0.1"
                      className="w-full bg-white border-beige-300 text-gray-800 text-center"
                      value={selectedObject.position[axis].toFixed(2)}
                      onChange={(e) =>
                        handlePropertyChange("position", axis, e.target.value)
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Rotation */}
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-gray-800">회전 (Rotation)</p>
              <div className="space-y-3">
                {(['x', 'y', 'z'] as const).map((axis) => (
                  <div key={axis} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-gray-600 font-mono uppercase">
                        {axis}
                      </label>
                      <Input
                        type="number"
                        step="1"
                        className="w-20 h-8 bg-white border-beige-300 text-gray-800 text-xs text-center"
                        value={selectedObject.rotation[axis].toFixed(1)}
                        onChange={(e) =>
                          handlePropertyChange("rotation", axis, e.target.value)
                        }
                      />
                    </div>
                    <Slider
                      value={[selectedObject.rotation[axis]]}
                      min={0}
                      max={360}
                      step={1}
                      onValueChange={([value]) =>
                        handlePropertyChange("rotation", axis, value.toString())
                      }
                      className="w-full"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Scale */}
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-gray-800">크기 (Scale)</p>
              <div className="space-y-2">
                {(['x', 'y', 'z'] as const).map((axis) => (
                  <div key={axis} className="flex items-center gap-2">
                    <label className="w-4 text-center text-gray-600 font-mono uppercase">
                      {axis}
                    </label>
                    <Input
                      type="number"
                      step="0.05"
                      className="w-full bg-white border-beige-300 text-gray-800 text-center"
                      value={selectedObject.scale[axis].toFixed(2)}
                      onChange={(e) =>
                        handlePropertyChange("scale", axis, e.target.value)
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Delete Button */}
            <div className="mt-8">
              <Button
                onClick={handleDelete}
                variant="destructive"
                className="w-full"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                객체 삭제
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            객체를 선택해주세요
          </p>
        )}
      </div>
    </aside>
  );
}
