'use client';

import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { Canvas, useThree, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Grid, useGLTF } from '@react-three/drei';
import { useEditorStore, Furniture } from '@/store/editorStore';
import { isPointInPolygon } from '@/app/editor/new/floorplan/utils/calculations';
import * as THREE from 'three';

// 2D 픽셀을 3D 미터로 변환하는 스케일 (50px = 1m)
const PIXEL_TO_METER = 1 / 50;

// 가구 타입별 모델 경로 매핑
// 가구 타입별 모델 경로 매핑
const MODEL_MAP: Record<string, string> = {
  'bed': '/models/bed_double_A.gltf',
  'sofa': '/models/couch.gltf',
  'wardrobe': '/models/cabinet_medium.gltf',
  'desk': '/models/table_medium.gltf',
  'chair': '/models/chair_A.gltf',
  'table': '/models/table_medium_long.gltf',
  'bookshelf': '/models/shelf_B_large.gltf',
  'refrigerator': '/models/cabinet_medium_decorated.gltf', // 임시 대체
  'washing_machine': '/models/cabinet_small.gltf', // 임시 대체
  // 'tv': '/models/tv.gltf', // 파일 없음 -> 박스로 렌더링
};

// 모델 프리로딩
Object.values(MODEL_MAP).forEach(path => {
  useGLTF.preload(path);
});

// 벽을 3D 박스로 렌더링
function Wall3D({ wall }: { wall: any }) {
  const { wallHeight: storeWallHeight } = useEditorStore();
  const { camera } = useThree(); // [추가됨] 카메라 접근
  const [opacity, setOpacity] = React.useState(1); // [추가됨] 투명도 상태

  const start = wall.start;
  const end = wall.end;

  // 벽의 중심점 (3D 좌표로 변환)
  const centerX = (start.x + end.x) / 2 * PIXEL_TO_METER;
  const centerZ = (start.y + end.y) / 2 * PIXEL_TO_METER;

  // 벽의 길이 계산
  const length = Math.sqrt(
    Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)
  ) * PIXEL_TO_METER;

  // 벽의 회전 각도
  const angle = Math.atan2(end.y - start.y, end.x - start.x);

  // 벽 높이와 두께
  const wallHeight = storeWallHeight / 100; // cm -> m
  const wallThickness = 0.15; // 15cm

  // [추가됨] 카메라 거리에 따른 투명도 계산
  React.useEffect(() => {
    const updateOpacity = () => {
      const wallPos = new THREE.Vector3(centerX, wallHeight / 2, centerZ);
      const distance = camera.position.distanceTo(wallPos);

      // 거리 5m 이하: 투명화 시작 (범위 축소)
      // 거리 2.5m 이하: 최대 투명 (opacity 0.2)
      let newOpacity = 1.0;
      if (distance < 5) {
        if (distance < 2.5) {
          newOpacity = 0.2;
        } else {
          // 선형 보간: 2.5m ~ 5m = opacity 0.2 ~ 1.0
          newOpacity = 0.2 + ((distance - 2.5) / 2.5) * 0.8;
        }
      }
      setOpacity(newOpacity);
    };

    updateOpacity();
    const interval = setInterval(updateOpacity, 100); // 100ms마다 업데이트
    return () => clearInterval(interval);
  }, [camera, centerX, centerZ, wallHeight]);

  // 오프닝이 없는 경우 통벽 렌더링
  if (!wall.openings || wall.openings.length === 0) {
    return (
      <mesh
        position={[centerX, wallHeight / 2, centerZ]}
        rotation={[0, -angle, 0]}
      >
        <boxGeometry args={[length, wallHeight, wallThickness]} />
        <meshStandardMaterial color="#FFFCF5" opacity={opacity} transparent />
      </mesh>
    );
  }

  // 오프닝이 있는 경우 벽을 분할하여 렌더링
  const parts: React.ReactNode[] = [];

  // 오프닝을 위치 순으로 정렬
  const sortedOpenings = [...wall.openings].sort((a: any, b: any) => a.position - b.position);

  let currentX = 0; // 벽 시작점 (0 ~ length)

  sortedOpenings.forEach((opening: any, index: number) => {
    // 오프닝 위치 및 크기 (미터 단위)
    const openingCenter = opening.position * length;
    const openingWidth = opening.width / 100; // cm -> m
    const openingStart = openingCenter - openingWidth / 2;
    const openingEnd = openingCenter + openingWidth / 2;

    // 1. 이전 오프닝(또는 벽 시작)부터 현재 오프닝 시작까지의 벽 (Solid Wall)
    if (openingStart > currentX) {
      const segmentLength = openingStart - currentX;
      const segmentCenter = currentX + segmentLength / 2;

      // Local X 좌표 (벽의 중심이 0이므로, -length/2를 더해줌)
      const localX = -length / 2 + segmentCenter;

      parts.push(
        <mesh
          key={`wall-seg-${index}`}
          position={[localX, wallHeight / 2, 0]}
        >
          <boxGeometry args={[segmentLength, wallHeight, wallThickness]} />
          <meshStandardMaterial color="#FFFCF5" opacity={opacity} transparent />
        </mesh>
      );
    }

    // 2. 오프닝 위/아래 벽 (Lintel / Sill)
    // wallHeight 기반으로 동적 계산 (2D와 동일한 비율)
    const doorHeight = wallHeight * 0.8;         // 문: 벽 높이의 80%
    const windowHeight = wallHeight * 0.5;       // 창문: 벽 높이의 50%
    const windowSill = wallHeight * 0.2;         // 창문 아래 벽: 벽 높이의 20%
    const windowTop = windowSill + windowHeight;

    // Local X for opening part
    const openingLocalX = -length / 2 + openingCenter;

    if (opening.type === 'door') {
      // 문: 위쪽 벽 (Lintel)
      const lintelHeight = wallHeight - doorHeight;
      if (lintelHeight > 0) {
        parts.push(
          <mesh
            key={`door-lintel-${index}`}
            position={[openingLocalX, doorHeight + lintelHeight / 2, 0]}
          >
            <boxGeometry args={[openingWidth, lintelHeight, wallThickness]} />
            <meshStandardMaterial color="#FFFCF5" opacity={opacity} transparent />
          </mesh>
        );
      }

      // 문 프레임 (간단히)
      parts.push(
        <group key={`door-frame-${index}`} position={[openingLocalX, 0, 0]}>
          {/* 좌우 프레임 */}
          <mesh position={[-openingWidth / 2 + 0.02, doorHeight / 2, 0]}>
            <boxGeometry args={[0.04, doorHeight, wallThickness + 0.02]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[openingWidth / 2 - 0.02, doorHeight / 2, 0]}>
            <boxGeometry args={[0.04, doorHeight, wallThickness + 0.02]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {/* 상단 프레임 */}
          <mesh position={[0, doorHeight - 0.02, 0]}>
            <boxGeometry args={[openingWidth, 0.04, wallThickness + 0.02]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {/* 문짝 (열린 상태 - 45도) */}
          <group position={[-openingWidth / 2, 0, 0]} rotation={[0, Math.PI / 4, 0]}>
            <mesh position={[openingWidth / 2, doorHeight / 2, 0]}>
              <boxGeometry args={[openingWidth, doorHeight, 0.04]} />
              <meshStandardMaterial color="#94a3b8" transparent opacity={0.5} />
            </mesh>
          </group>
        </group>
      );

    } else if (opening.type === 'window') {
      // 창문: 위쪽 벽 (Lintel)
      const lintelHeight = wallHeight - windowTop;
      if (lintelHeight > 0) {
        parts.push(
          <mesh
            key={`window-lintel-${index}`}
            position={[openingLocalX, windowTop + lintelHeight / 2, 0]}
          >
            <boxGeometry args={[openingWidth, lintelHeight, wallThickness]} />
            <meshStandardMaterial color="#FFFCF5" opacity={opacity} transparent />
          </mesh>
        );
      }

      // 창문: 아래쪽 벽 (Sill)
      if (windowSill > 0) {
        parts.push(
          <mesh
            key={`window-sill-${index}`}
            position={[openingLocalX, windowSill / 2, 0]}
          >
            <boxGeometry args={[openingWidth, windowSill, wallThickness]} />
            <meshStandardMaterial color="#FFFCF5" opacity={opacity} transparent />
          </mesh>
        );
      }

      // 창문 프레임 및 유리
      parts.push(
        <group key={`window-frame-${index}`} position={[openingLocalX, windowSill + windowHeight / 2, 0]}>
          {/* 프레임 */}
          <mesh>
            <boxGeometry args={[openingWidth, windowHeight, wallThickness]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.3} />
          </mesh>
          {/* 십자 창살 */}
          <mesh>
            <boxGeometry args={[openingWidth, 0.04, wallThickness + 0.02]} />
            <meshStandardMaterial color="#fff" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.04, windowHeight, wallThickness + 0.02]} />
            <meshStandardMaterial color="#fff" />
          </mesh>
        </group>
      );
    }

    currentX = openingEnd;
  });

  // 마지막 오프닝부터 벽 끝까지
  if (currentX < length) {
    const segmentLength = length - currentX;
    const segmentCenter = currentX + segmentLength / 2;
    const localX = -length / 2 + segmentCenter;

    parts.push(
      <mesh
        key={`wall-seg-end`}
        position={[localX, wallHeight / 2, 0]}
      >
        <boxGeometry args={[segmentLength, wallHeight, wallThickness]} />
        <meshStandardMaterial color="#FFFCF5" opacity={opacity} transparent />
      </mesh>
    );
  }

  return (
    <group
      position={[centerX, 0, centerZ]}
      rotation={[0, -angle, 0]}
    >
      {parts}
    </group>
  );
}

// 방을 3D로 렌더링 (바닥 + 벽)
function Room3D({ room }: { room: any }) {
  if (room.points.length < 3) return null;

  // 3D 좌표로 변환
  const points3D = room.points.map((p: any) => ({
    x: p.x * PIXEL_TO_METER,
    z: p.y * PIXEL_TO_METER,
  }));

  // 중심점 계산
  const centerX = points3D.reduce((sum: number, p: any) => sum + p.x, 0) / points3D.length;
  const centerZ = points3D.reduce((sum: number, p: any) => sum + p.z, 0) / points3D.length;

  // 중심점 기준 상대 좌표
  const relativePoints = points3D.map((p: any) => ({
    x: p.x - centerX,
    z: p.z - centerZ,
  }));

  // Shape 생성 (바닥용)
  const floorShape = new THREE.Shape();
  // 3D 공간에서 X축 회전(-90도) 시 Z좌표가 반전되므로, Shape 생성 시 Y좌표(3D의 Z)를 미리 반전시켜야 함
  floorShape.moveTo(relativePoints[0].x, -relativePoints[0].z);
  for (let i = 1; i < relativePoints.length; i++) {
    floorShape.lineTo(relativePoints[i].x, -relativePoints[i].z);
  }
  floorShape.closePath();

  // 벽 높이
  const wallHeight = 2.5;

  return (
    <group position={[centerX, 0, centerZ]}>
      {/* 바닥 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <shapeGeometry args={[floorShape]} />
        <meshStandardMaterial
          color="#E5D3B3"
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 바닥 테두리 */}
      <lineSegments rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <edgesGeometry args={[new THREE.ShapeGeometry(floorShape)]} />
        <lineBasicMaterial color="#3b82f6" linewidth={2} />
      </lineSegments>

      {/* 방 벽들 - 제거됨 (Wall 객체로 별도 렌더링) */}

      {/* 방 이름 (3D 텍스트 대신 간단한 표시) */}
      {room.name && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.3, 32]} />
          <meshBasicMaterial color="#3b82f6" opacity={0.5} transparent />
        </mesh>
      )}
    </group>
  );
}

// 가구를 3D 모델로 렌더링
interface Furniture3DProps {
  item: Furniture;
  readOnly: boolean;
  rooms: any[];
}

function Furniture3D({ item, readOnly, rooms }: Furniture3DProps) {
  const { updateFurniture, setSelectedId } = useEditorStore();
  const { gl, camera, controls } = useThree(); // Access gl for pointer capture
  const groupRef = useRef<THREE.Group>(null);
  const isDragging = useRef(false);
  const floorPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const dragOffset = useRef(new THREE.Vector3());
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const [isValidPosition, setIsValidPosition] = useState(true);

  // 3D 좌표 변환
  const x = (item.position?.x || 0) * PIXEL_TO_METER;
  const z = (item.position?.y || 0) * PIXEL_TO_METER;

  // Local state for optimistic updates
  const [currentPos, setCurrentPos] = useState({ x, z });

  // 크기 변환 (cm -> m)
  const width = item.width / 100;
  const height = item.height / 100;
  const depth = item.depth / 100;

  // 회전 (도 -> 라디안)
  const rotationY = -(item.rotation * Math.PI) / 180;

  // 모델 로드
  const modelPath = MODEL_MAP[item.type];

  // Sync state with props when props change
  useEffect(() => {
    setCurrentPos({ x, z });
  }, [x, z]);

  // Sync ref with state (unless dragging)
  useEffect(() => {
    if (groupRef.current && !isDragging.current) {
      groupRef.current.position.set(currentPos.x, 0, currentPos.z);
      groupRef.current.rotation.y = rotationY;
    }
  }, [currentPos, rotationY]);

  // Helper to check if position is valid (inside any room)
  const checkValidity = useCallback((pos: THREE.Vector3) => {
    if (rooms.length === 0) return true; // No rooms defined, allow anywhere? Or deny? User said "방이 없는 그리드 공간"
    // If no rooms, maybe we should allow? But user implies "outside rooms".
    // Let's assume if rooms exist, must be inside. If no rooms, maybe allow for testing?
    // User context: "만든 방 안에선 잘 되는데 방이 없는 그리드 공간에 배치하면..." implies rooms exist.

    // Convert 3D position (m) back to 2D pixels for check
    const point2D = {
      x: pos.x / PIXEL_TO_METER,
      y: pos.z / PIXEL_TO_METER
    };

    return rooms.some(room => isPointInPolygon(point2D, room.points));
  }, [rooms]);

  // Global pointer move handler
  const handleGlobalMove = useCallback((e: PointerEvent) => {
    if (!isDragging.current || !groupRef.current) return;

    // Calculate mouse position in normalized device coordinates (-1 to +1)
    const rect = gl.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    // Update raycaster
    raycaster.setFromCamera(mouse, camera);

    // Intersect with floor plane
    const planeIntersectPoint = new THREE.Vector3();
    raycaster.ray.intersectPlane(floorPlane, planeIntersectPoint);

    if (planeIntersectPoint) {
      // Transient update
      const targetPos = new THREE.Vector3().addVectors(planeIntersectPoint, dragOffset.current);
      groupRef.current.position.set(targetPos.x, 0, targetPos.z);

      // Check validity
      const valid = checkValidity(targetPos);
      setIsValidPosition(valid);
    }
  }, [camera, checkValidity, floorPlane, gl.domElement, raycaster]);

  // Global pointer up handler
  const handleGlobalUp = useCallback((e: PointerEvent) => {
    if (!isDragging.current) return;

    isDragging.current = false;

    // Cleanup listeners
    window.removeEventListener('pointermove', handleGlobalMove);
    window.removeEventListener('pointerup', handleGlobalUp);

    // Enable controls
    if (controls) (controls as any).enabled = true;

    document.body.style.cursor = 'auto';

    // Sync final position to store
    if (groupRef.current) {
      // Check final validity
      const valid = checkValidity(groupRef.current.position);

      if (valid) {
        const finalX = groupRef.current.position.x / PIXEL_TO_METER;
        const finalY = groupRef.current.position.z / PIXEL_TO_METER;

        // Optimistic update
        setCurrentPos({ x: groupRef.current.position.x, z: groupRef.current.position.z });
        updateFurniture(item.id, { position: { x: finalX, y: finalY } });
      } else {
        // Revert to original position
        // We use the 'currentPos' state which holds the position before drag started (or last valid sync)
        // But wait, 'currentPos' might be stale if we didn't update it during drag?
        // Actually 'currentPos' is only updated on useEffect or pointerUp.
        // So 'currentPos' holds the start position.
        groupRef.current.position.set(currentPos.x, 0, currentPos.z);
        setIsValidPosition(true); // Reset validity visual
        console.log('Invalid placement, reverted to:', currentPos);
      }
    }
  }, [checkValidity, controls, currentPos, handleGlobalMove, item.id, updateFurniture]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (readOnly) return;
    e.stopPropagation();

    isDragging.current = true;
    setSelectedId(item.id);

    // Disable controls
    if (controls) (controls as any).enabled = false;

    // Capture pointer
    gl.domElement.setPointerCapture(e.pointerId);
    document.body.style.cursor = 'grabbing';

    // Calculate offset
    const planeIntersectPoint = new THREE.Vector3();
    e.ray.intersectPlane(floorPlane, planeIntersectPoint);

    if (planeIntersectPoint && groupRef.current) {
      dragOffset.current.subVectors(groupRef.current.position, planeIntersectPoint);
    }

    // Attach global listeners
    window.addEventListener('pointermove', handleGlobalMove);
    window.addEventListener('pointerup', handleGlobalUp);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.removeEventListener('pointermove', handleGlobalMove);
      window.removeEventListener('pointerup', handleGlobalUp);
    };
  }, [handleGlobalMove, handleGlobalUp]);

  // Material color based on validity
  const materialColor = isValidPosition ? undefined : '#ef4444'; // Red if invalid

  // 모델이 있는 경우
  if (modelPath) {
    const { scene } = useGLTF(modelPath);

    // 모델 복제 (여러 가구가 같은 모델을 쓸 때 문제 방지)
    const clone = useMemo(() => {
      const clonedScene = scene.clone();

      // 모델의 Bounding Box 계산하여 스케일 조정
      const box = new THREE.Box3().setFromObject(clonedScene);
      const size = new THREE.Vector3();
      box.getSize(size);

      // 스케일 비율 계산 (목표 크기 / 원본 크기)
      // 0으로 나누기 방지
      const scaleX = size.x > 0 ? width / size.x : 1;
      const scaleY = size.y > 0 ? height / size.y : 1;
      const scaleZ = size.z > 0 ? depth / size.z : 1;

      // 모델 중심점 맞추기 (바닥 기준)
      const center = new THREE.Vector3();
      box.getCenter(center);

      // 모델의 바닥이 (0,0,0)에 오도록 조정
      clonedScene.position.x = -center.x * scaleX;
      clonedScene.position.y = -box.min.y * scaleY; // 바닥 높이 맞춤
      clonedScene.position.z = -center.z * scaleZ;

      clonedScene.scale.set(scaleX, scaleY, scaleZ);

      // Apply color if invalid (traverse meshes)
      if (!isValidPosition) {
        clonedScene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            // Clone material to avoid affecting other instances
            const mesh = child as THREE.Mesh;
            if (!Array.isArray(mesh.material)) {
              mesh.material = (mesh.material as THREE.Material).clone();
              (mesh.material as THREE.MeshStandardMaterial).color.set('#ef4444');
              (mesh.material as THREE.MeshStandardMaterial).emissive.set('#ef4444');
              (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5;
            }
          }
        });
      }

      return clonedScene;
    }, [scene, width, height, depth, isValidPosition]);

    return (
      <group
        ref={groupRef}
        position={[x, 0, z]}
        rotation={[0, rotationY, 0]}
        onPointerDown={handlePointerDown}
      >
        <primitive object={clone} />
        {/* 바닥 그림자 효과 */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width + 0.2, depth + 0.2]} />
          <meshBasicMaterial color="#000000" opacity={0.2} transparent />
        </mesh>
      </group>
    );
  }

  // 모델이 없는 경우 (박스로 렌더링)
  let color = '#fb923c'; // 기본 오렌지
  if (item.type === 'sofa') color = '#f97316';
  if (item.type === 'bed') color = '#3b82f6';
  if (item.type === 'wardrobe') color = '#8b5cf6';
  if (item.type === 'desk') color = '#10b981';

  if (!isValidPosition) color = '#ef4444';

  return (
    <group
      ref={groupRef}
      position={[x, 0, z]}
      rotation={[0, rotationY, 0]}
      onPointerDown={handlePointerDown}
    >
      {/* 가구 본체 */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* 바닥 그림자 효과 */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width + 0.1, depth + 0.1]} />
        <meshBasicMaterial color="#000000" opacity={0.2} transparent />
      </mesh>

      {/* 앞쪽 표시 (작은 돌기) */}
      <mesh position={[0, height / 2, -depth / 2 - 0.05]}>
        <boxGeometry args={[0.1, 0.1, 0.1]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

// 3D 씬
const Scene = React.forwardRef<Canvas3DHandle, {
  readOnly: boolean;
  walls: any[];
  rooms: any[];
  furniture: any[];
}>(({
  readOnly,
  walls,
  rooms,
  furniture
}, ref) => {

  // 전체 요소의 중심점 계산
  const center = useMemo(() => {
    if (walls.length === 0 && rooms.length === 0 && furniture.length === 0) {
      return [0, 0, 0] as [number, number, number];
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    // 벽 좌표 포함
    walls.forEach(wall => {
      minX = Math.min(minX, wall.start.x, wall.end.x);
      maxX = Math.max(maxX, wall.start.x, wall.end.x);
      minZ = Math.min(minZ, wall.start.y, wall.end.y);
      maxZ = Math.max(maxZ, wall.start.y, wall.end.y);
    });

    // 방 좌표 포함
    rooms.forEach(room => {
      room.points.forEach((p: any) => {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minZ = Math.min(minZ, p.y);
        maxZ = Math.max(maxZ, p.y);
      });
    });

    // 가구 좌표 포함
    furniture.forEach(item => {
      if (item.position) {
        minX = Math.min(minX, item.position.x);
        maxX = Math.max(maxX, item.position.x);
        minZ = Math.min(minZ, item.position.y);
        maxZ = Math.max(maxZ, item.position.y);
      }
    });

    // 값이 없는 경우 (초기 상태 등) 처리
    if (minX === Infinity) return [0, 0, 0] as [number, number, number];

    const centerX = (minX + maxX) / 2 * PIXEL_TO_METER;
    const centerZ = (minZ + maxZ) / 2 * PIXEL_TO_METER;

    return [centerX, 0, centerZ] as [number, number, number];
  }, [walls, rooms, furniture]);

  // 초기 카메라 위치 조정
  const isAdjusted = useRef(false);
  const { camera, controls, gl, scene } = useThree();

  // Expose capture methods
  React.useImperativeHandle(ref, () => ({
    captureScreenshot: () => {
      // Force a render
      gl.render(scene, camera);
      return gl.domElement.toDataURL("image/png");
    }
  }));

  useEffect(() => {
    if (!isAdjusted.current && (walls.length > 0 || rooms.length > 0 || furniture.length > 0)) {
      // 중심점에서 일정 거리 떨어진 곳으로 카메라 이동
      const offset = 8; // 8m 거리
      camera.position.set(center[0] + offset, offset, center[2] + offset);
      camera.lookAt(center[0], 0, center[2]);

      // 컨트롤 타겟 업데이트
      if (controls) {
        (controls as any).target.set(center[0], 0, center[2]);
        (controls as any).update();
      }

      isAdjusted.current = true;
    }
  }, [center, camera, controls, walls.length, rooms.length, furniture.length]);

  return (
    <>
      {/* 조명 */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <directionalLight position={[-10, 10, -5]} intensity={0.5} />
      <hemisphereLight intensity={0.3} />

      {/* 카메라 컨트롤 - 중심점을 타겟으로 설정 */}
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.05}
        minDistance={2}
        maxDistance={100}
        maxPolarAngle={Math.PI / 2.1}
        target={center}
      />

      {/* 그리드 */}
      <Grid
        args={[30, 30]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#94a3b8"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#64748b"
        fadeDistance={50}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid={false}
        position={[center?.[0] ?? 0, -0.01, center?.[2] ?? 0]}
      />

      {/* 방 렌더링 (먼저) */}
      {
        rooms.map((room) => (
          <Room3D key={room.id} room={room} />
        ))
      }

      {/* 벽 렌더링 */}
      {
        walls.map((wall) => (
          <Wall3D key={wall.id} wall={wall} />
        ))
      }

      {/* 가구 렌더링 */}
      {
        furniture.map((item) => (
          <Furniture3D
            key={item.id}
            item={item}
            readOnly={readOnly}
            rooms={rooms}
          />
        ))
      }
    </>
  );
});

interface Canvas3DProps {
  readOnly?: boolean;
  initialData?: {
    walls: any[];
    rooms: any[];
    furniture: any[];
  };
}

export interface Canvas3DHandle {
  captureScreenshot: () => string;
}

const Canvas3D = React.forwardRef<Canvas3DHandle, Canvas3DProps>(({ readOnly = false, initialData }, ref) => {
  const storeData = useEditorStore();

  // readOnly 모드에서 initialData가 제공되면 그것을 사용, 아니면 store 사용
  const walls = initialData?.walls ?? storeData.walls;
  const rooms = initialData?.rooms ?? storeData.rooms;
  const furniture = initialData?.furniture ?? storeData.furniture;
  const setSelectedId = storeData.setSelectedId;

  return (
    <div className="w-full h-full relative bg-slate-100">
      <Canvas
        onPointerMissed={() => !readOnly && setSelectedId(null)}
        camera={{
          position: [10, 10, 10], // 초기 카메라 위치 조정
          fov: 60,
        }}
        shadows
        gl={{ preserveDrawingBuffer: true }} // 스크린샷 캡처를 위해 필수
      >
        <Scene
          ref={ref}
          readOnly={readOnly}
          walls={walls}
          rooms={rooms}
          furniture={furniture}
        />
      </Canvas>

      {/* 안내 메시지 */}
      <div className="absolute top-4 left-4 bg-card/95 backdrop-blur-sm p-4 rounded-xl border border-border shadow-lg">
        <div className="flex items-center gap-2 mb-2">
          <div className={`w-2 h-2 rounded-full ${readOnly ? 'bg-warning' : 'bg-success'} animate-pulse`} />
          <p className="text-sm font-medium">{readOnly ? '3D 뷰어 (읽기 전용)' : '3D 에디터'}</p>
        </div>
        <div className="space-y-1 text-xs text-muted">
          <p>벽: {walls.length}개 | 방: {rooms.length}개 | 가구: {furniture.length}개</p>
          <div className="pt-2 border-t border-border mt-2">
            <p className="font-medium text-foreground mb-1">조작법:</p>
            <p>• 마우스 좌클릭 드래그: 회전</p>
            <p>• 마우스 휠: 줌 인/아웃</p>
            <p>• 마우스 우클릭 드래그: 이동</p>
            {!readOnly && <p className="text-primary mt-1">• 가구 클릭: 선택 및 이동</p>}
          </div>
        </div>
      </div>

      {/* 스케일 안내 */}
      <div className="absolute bottom-4 left-4 bg-card/95 backdrop-blur-sm px-3 py-2 rounded-lg border border-border text-xs text-muted">
        스케일: 그리드 1칸 = 1m
      </div>
    </div>
  );
});

export default Canvas3D;
