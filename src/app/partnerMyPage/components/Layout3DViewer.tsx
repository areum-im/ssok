'use client';

import React, { useRef, useEffect, useState } from 'react';
import type { Layout3DData, Item } from '../../../types/partner.types';
import * as THREE from 'three';

interface Layout3DViewerProps {
  layout: Layout3DData;
  items: Item[];
}

export default function Layout3DViewer({ layout, items }: Layout3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRotating, setIsRotating] = useState<boolean>(false);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<{ isDragging: boolean; previousMousePosition: { x: number; y: number } }>({
    isDragging: false,
    previousMousePosition: { x: 0, y: 0 }
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // ========================================
    // Scene 설정
    // ========================================
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);
    sceneRef.current = scene;

    // ========================================
    // Camera 설정
    // ========================================
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    
    // 카메라 위치 설정 (layout에 정의된 위치 또는 기본값)
    if (layout.cameraPosition) {
      camera.position.set(
        layout.cameraPosition.x,
        layout.cameraPosition.y,
        layout.cameraPosition.z
      );
    } else {
      // 기본 카메라 위치 (방을 대각선에서 내려다보는 각도)
      const maxDim = Math.max(layout.roomDimensions.width, layout.roomDimensions.depth);
      camera.position.set(maxDim * 0.8, maxDim * 0.8, maxDim * 0.8);
    }
    
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // ========================================
    // Renderer 설정
    // ========================================
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // ========================================
    // 조명 설정
    // ========================================
    const ambientIntensity = layout.lighting?.ambientIntensity || 0.5;
    const directionalIntensity = layout.lighting?.directionalIntensity || 0.8;

    // 주변광 (Ambient Light)
    const ambientLight = new THREE.AmbientLight(0xffffff, ambientIntensity);
    scene.add(ambientLight);

    // 방향광 (Directional Light)
    const directionalLight = new THREE.DirectionalLight(0xffffff, directionalIntensity);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // ========================================
    // 방 그리기 (바닥, 벽)
    // ========================================
    
    // 바닥
    const floorGeometry = new THREE.PlaneGeometry(
      layout.roomDimensions.width,
      layout.roomDimensions.depth
    );
    const floorMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xe5e7eb,
      side: THREE.DoubleSide 
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // 뒷벽
    const backWallGeometry = new THREE.PlaneGeometry(
      layout.roomDimensions.width,
      layout.roomDimensions.height
    );
    const wallMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xf8fafc,
      side: THREE.DoubleSide 
    });
    const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
    backWall.position.z = -layout.roomDimensions.depth / 2;
    backWall.position.y = layout.roomDimensions.height / 2;
    scene.add(backWall);

    // 좌측벽
    const sideWallGeometry = new THREE.PlaneGeometry(
      layout.roomDimensions.depth,
      layout.roomDimensions.height
    );
    const leftWall = new THREE.Mesh(sideWallGeometry, wallMaterial);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.x = -layout.roomDimensions.width / 2;
    leftWall.position.y = layout.roomDimensions.height / 2;
    scene.add(leftWall);

    // 방 외곽선 (와이어프레임)
    const edgesGeometry = new THREE.EdgesGeometry(
      new THREE.BoxGeometry(
        layout.roomDimensions.width,
        layout.roomDimensions.height,
        layout.roomDimensions.depth
      )
    );
    const edgesMaterial = new THREE.LineBasicMaterial({ color: 0x1e293b, linewidth: 2 });
    const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
    edges.position.y = layout.roomDimensions.height / 2;
    scene.add(edges);

    // ========================================
    // 물품 그리기
    // ========================================
    layout.items.forEach(layoutItem => {
      const item = items.find(i => i.id === layoutItem.itemId);
      if (!item) return;

      // 물품 박스 생성
      const boxGeometry = new THREE.BoxGeometry(
        layoutItem.scale.x,
        layoutItem.scale.y,
        layoutItem.scale.z
      );
      const boxMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x6366f1,
        transparent: true,
        opacity: 0.7
      });
      const box = new THREE.Mesh(boxGeometry, boxMaterial);

      // 위치 설정
      box.position.set(
        layoutItem.position.x,
        layoutItem.position.y,
        layoutItem.position.z
      );

      // 회전 설정
      box.rotation.set(
        layoutItem.rotation.x,
        layoutItem.rotation.y,
        layoutItem.rotation.z
      );

      box.castShadow = true;
      box.receiveShadow = true;
      scene.add(box);

      // 물품 외곽선
      const itemEdges = new THREE.EdgesGeometry(boxGeometry);
      const itemEdgesMaterial = new THREE.LineBasicMaterial({ color: 0x4f46e5, linewidth: 2 });
      const itemLines = new THREE.LineSegments(itemEdges, itemEdgesMaterial);
      itemLines.position.copy(box.position);
      itemLines.rotation.copy(box.rotation);
      scene.add(itemLines);
    });

    // ========================================
    // 그리드 헬퍼 (바닥 그리드)
    // ========================================
    const gridHelper = new THREE.GridHelper(
      Math.max(layout.roomDimensions.width, layout.roomDimensions.depth),
      10,
      0xa3b3c1,
      0xe5e7eb
    );
    scene.add(gridHelper);

    // ========================================
    // 마우스 컨트롤 (카메라 회전)
    // ========================================
    const handleMouseDown = (e: MouseEvent): void => {
      controlsRef.current.isDragging = true;
      controlsRef.current.previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent): void => {
      if (!controlsRef.current.isDragging || !cameraRef.current) return;

      const deltaX = e.clientX - controlsRef.current.previousMousePosition.x;
      const deltaY = e.clientY - controlsRef.current.previousMousePosition.y;

      // 카메라를 중심점 주위로 회전
      const radius = cameraRef.current.position.length();
      const theta = Math.atan2(cameraRef.current.position.x, cameraRef.current.position.z);
      const phi = Math.acos(cameraRef.current.position.y / radius);

      const newTheta = theta + deltaX * 0.01;
      const newPhi = Math.max(0.1, Math.min(Math.PI - 0.1, phi + deltaY * 0.01));

      cameraRef.current.position.x = radius * Math.sin(newPhi) * Math.sin(newTheta);
      cameraRef.current.position.y = radius * Math.cos(newPhi);
      cameraRef.current.position.z = radius * Math.sin(newPhi) * Math.cos(newTheta);

      cameraRef.current.lookAt(0, 0, 0);

      controlsRef.current.previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = (): void => {
      controlsRef.current.isDragging = false;
    };

    const handleWheel = (e: WheelEvent): void => {
      e.preventDefault();
      if (!cameraRef.current) return;

      // 줌 인/아웃
      const zoomSpeed = 0.1;
      const direction = cameraRef.current.position.clone().normalize();
      
      if (e.deltaY > 0) {
        // 줌 아웃
        cameraRef.current.position.addScaledVector(direction, zoomSpeed);
      } else {
        // 줌 인
        cameraRef.current.position.addScaledVector(direction, -zoomSpeed);
      }
    };

    renderer.domElement.addEventListener('mousedown', handleMouseDown);
    renderer.domElement.addEventListener('mousemove', handleMouseMove);
    renderer.domElement.addEventListener('mouseup', handleMouseUp);
    renderer.domElement.addEventListener('wheel', handleWheel);

    // ========================================
    // 애니메이션 루프
    // ========================================
    let animationFrameId: number;

    const animate = (): void => {
      animationFrameId = requestAnimationFrame(animate);

      // 자동 회전 (옵션)
      if (isRotating && cameraRef.current) {
        const radius = cameraRef.current.position.length();
        const theta = Math.atan2(cameraRef.current.position.x, cameraRef.current.position.z);
        
        cameraRef.current.position.x = radius * Math.sin(theta + 0.005);
        cameraRef.current.position.z = radius * Math.cos(theta + 0.005);
        cameraRef.current.lookAt(0, 0, 0);
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animate();

    // ========================================
    // 윈도우 리사이즈 핸들러
    // ========================================
    const handleResize = (): void => {
      if (!container || !cameraRef.current || !rendererRef.current) return;

      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;

      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();

      rendererRef.current.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // ========================================
    // 클린업
    // ========================================
    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('mousedown', handleMouseDown);
      renderer.domElement.removeEventListener('mousemove', handleMouseMove);
      renderer.domElement.removeEventListener('mouseup', handleMouseUp);
      renderer.domElement.removeEventListener('wheel', handleWheel);
      cancelAnimationFrame(animationFrameId);
      
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      
      renderer.dispose();
    };
  }, [layout, items, isRotating]);

  // ========================================
  // 뷰 리셋 함수
  // ========================================
  const handleResetView = (): void => {
    if (!cameraRef.current) return;

    const maxDim = Math.max(layout.roomDimensions.width, layout.roomDimensions.depth);
    cameraRef.current.position.set(maxDim * 0.8, maxDim * 0.8, maxDim * 0.8);
    cameraRef.current.lookAt(0, 0, 0);
  };

  const toggleRotation = (): void => {
    setIsRotating(prev => !prev);
  };

  return (
    <div className="relative">
      {/* 3D Canvas Container */}
      <div 
        ref={containerRef} 
        className="w-full h-[600px] border border-[#A3B3C1]/30 rounded-xl bg-[#f8fafc] cursor-grab active:cursor-grabbing overflow-hidden"
      />

      {/* 컨트롤 버튼 */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button
          onClick={toggleRotation}
          className={`w-10 h-10 rounded-lg bg-white border border-[#A3B3C1]/30 hover:bg-[#F8FAFC] transition-colors flex items-center justify-center shadow-sm ${
            isRotating ? 'bg-[#6366F1] text-white' : ''
          }`}
          title={isRotating ? '자동 회전 중지' : '자동 회전'}
          type="button"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
        <button
          onClick={handleResetView}
          className="w-10 h-10 rounded-lg bg-white border border-[#A3B3C1]/30 hover:bg-[#F8FAFC] transition-colors flex items-center justify-center shadow-sm"
          title="뷰 초기화"
          type="button"
        >
          <svg className="w-5 h-5 text-[#1E293B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </button>
      </div>

      {/* 정보 패널 */}
      <div className="mt-4 flex items-center justify-between text-sm text-[#64748B]">
        <div>
          <span className="font-medium text-[#1E293B]">{layout.roomType}</span>
          {' · '}
          <span>{layout.roomDimensions.width}m × {layout.roomDimensions.depth}m × {layout.roomDimensions.height}m</span>
        </div>
        <div>
          배치된 물품: <span className="font-medium text-[#1E293B]">{layout.items.length}개</span>
        </div>
      </div>

      {/* 사용 안내 */}
      <div className="mt-2 text-xs text-[#64748B]">
        💡 마우스 드래그로 회전, 휠로 확대/축소
      </div>
    </div>
  );
}