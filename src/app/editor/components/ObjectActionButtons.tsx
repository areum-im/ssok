"use client";

import React, { useEffect, useState, useRef } from "react";
import * as THREE from "three";
import { Move, Settings, Trash2, RotateCw } from "lucide-react";

interface ObjectActionButtonsProps {
  selectedMesh: THREE.Object3D | null;
  camera: THREE.PerspectiveCamera | null;
  onDelete: () => void;
  onOpenProperties: () => void;
  onStartDrag: () => void;
  onStopDrag: () => void;
  onRotate: () => void;
  canvasWidth: number;
  canvasHeight: number;
  isDragging?: boolean;
}

export default function ObjectActionButtons({
  selectedMesh,
  camera,
  onDelete,
  onOpenProperties,
  onStartDrag,
  onStopDrag,
  onRotate,
  canvasWidth,
  canvasHeight,
  isDragging = false,
}: ObjectActionButtonsProps) {
  const [buttonPositions, setButtonPositions] = useState<{
    top?: { x: number; y: number };
    right?: { x: number; y: number };
    bottom?: { x: number; y: number };
    left?: { x: number; y: number };
  }>({});
  const [isVisible, setIsVisible] = useState(false);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    if (!selectedMesh || !camera || canvasWidth === 0 || canvasHeight === 0) {
      setIsVisible(false);
      setButtonPositions({});
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      return;
    }

    // 버튼 위치를 매 프레임마다 업데이트하는 함수
    const updateButtonPositions = () => {
      // 가구의 3D 바운딩 박스 계산
      const box = new THREE.Box3().setFromObject(selectedMesh);
      const center = new THREE.Vector3();
      box.getCenter(center);
      const size = new THREE.Vector3();
      box.getSize(size);

      // 반경 (가구 크기의 절반 + 여유 공간)
      const radius = Math.max(size.x, size.z) / 2 + 0.8;

      // 4개 방향 3D 위치
      const positions = {
        top: center.clone().add(new THREE.Vector3(0, 0, -radius)),
        right: center.clone().add(new THREE.Vector3(radius, 0, 0)),
        bottom: center.clone().add(new THREE.Vector3(0, 0, radius)),
        left: center.clone().add(new THREE.Vector3(-radius, 0, 0)),
      };

      // 3D → 2D 변환
      const toScreen = (pos: THREE.Vector3) => {
        const projected = pos.clone().project(camera);
        return {
          x: (projected.x * 0.5 + 0.5) * canvasWidth,
          y: (-projected.y * 0.5 + 0.5) * canvasHeight,
        };
      };

      setButtonPositions({
        top: toScreen(positions.top),
        right: toScreen(positions.right),
        bottom: toScreen(positions.bottom),
        left: toScreen(positions.left),
      });

      // 다음 프레임에도 계속 업데이트
      animationFrameRef.current = requestAnimationFrame(updateButtonPositions);
    };

    // 애니메이션 즉시 시작
    setIsVisible(true);
    updateButtonPositions();

    // cleanup: 애니메이션 정지
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [selectedMesh, camera, canvasWidth, canvasHeight]);

  if (!selectedMesh || !isVisible || Object.keys(buttonPositions).length === 0) {
    return null;
  }

  return (
    <>
      {/* 이동 버튼 (상단) */}
      {buttonPositions.top && (
        <button
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onStartDrag();
          }}
          onMouseUp={(e) => {
            e.preventDefault();
            // stopPropagation 제거 - 전역 이벤트도 실행되도록
            onStopDrag();
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onStartDrag();
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            // stopPropagation 제거 - 전역 이벤트도 실행되도록
            onStopDrag();
          }}
          style={{
            position: "absolute",
            left: `${buttonPositions.top.x}px`,
            top: `${buttonPositions.top.y}px`,
            transform: "translate(-50%, -50%)",
            animation: "scale-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
            touchAction: "none",
          }}
          className="w-14 h-14 bg-white rounded-full shadow-xl flex items-center justify-center hover:bg-gray-50 active:bg-gray-100 transition-all duration-200 border-2 border-gray-300 cursor-pointer z-[150]"
          title="이동"
        >
          <Move className="w-7 h-7 text-gray-700" />
        </button>
      )}

      {/* 회전 버튼 (우측) */}
      {buttonPositions.right && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRotate();
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRotate();
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          style={{
            position: "absolute",
            left: `${buttonPositions.right.x}px`,
            top: `${buttonPositions.right.y}px`,
            transform: "translate(-50%, -50%)",
            animation: "scale-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
            animationDelay: "0.05s",
            touchAction: "none",
          }}
          className="w-14 h-14 bg-white rounded-full shadow-xl flex items-center justify-center hover:bg-blue-50 active:bg-blue-100 transition-all duration-200 border-2 border-blue-300 z-[150]"
          title="회전"
        >
          <RotateCw className="w-7 h-7 text-blue-600" />
        </button>
      )}

      {/* 속성 버튼 (하단) */}
      {buttonPositions.bottom && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onOpenProperties();
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onOpenProperties();
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          style={{
            position: "absolute",
            left: `${buttonPositions.bottom.x}px`,
            top: `${buttonPositions.bottom.y}px`,
            transform: "translate(-50%, -50%)",
            animation: "scale-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
            animationDelay: "0.1s",
            touchAction: "none",
          }}
          className="w-14 h-14 bg-white rounded-full shadow-xl flex items-center justify-center hover:bg-purple-50 active:bg-purple-100 transition-all duration-200 border-2 border-purple-300 z-[150]"
          title="속성"
        >
          <Settings className="w-7 h-7 text-purple-600" />
        </button>
      )}

      {/* 삭제 버튼 (좌측) */}
      {buttonPositions.left && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete();
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete();
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          style={{
            position: "absolute",
            left: `${buttonPositions.left.x}px`,
            top: `${buttonPositions.left.y}px`,
            transform: "translate(-50%, -50%)",
            animation: "scale-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
            animationDelay: "0.15s",
            touchAction: "none",
          }}
          className="w-14 h-14 bg-white rounded-full shadow-xl flex items-center justify-center hover:bg-red-50 active:bg-red-100 transition-all duration-200 border-2 border-red-300 z-[150]"
          title="삭제"
        >
          <Trash2 className="w-7 h-7 text-red-600" />
        </button>
      )}
    </>
  );
}
