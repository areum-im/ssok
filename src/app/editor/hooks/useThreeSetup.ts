"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

type RoomLayout = {
  name: string;
  area: number;
  floorPoints: [number, number][];
  walls?: { from: [number, number]; to: [number, number] }[];
};

export const useThreeSetup = (
  mountRef: React.RefObject<HTMLDivElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  layoutId: string | null,
  layouts: any
) => {
  const [isSceneReady, setIsSceneReady] = useState(false);
  const ceilingHeight = 3;

  // 3D الأساسيات (한 번만 생성)
  const sceneRef = useRef(new THREE.Scene());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const orbitControlsRef = useRef<OrbitControls | null>(null);
  
  // 씬의 내용물 (레이아웃 변경 시 교체됨)
  const contentGroupRef = useRef(new THREE.Group());
  const wallMeshesRef = useRef<THREE.Mesh[]>([]);
  const floorMeshRef = useRef<THREE.Mesh | null>(null);
  const roomBoundariesRef = useRef<{ minX: number; maxX: number; minZ: number; maxZ: number } | null>(null); // HW 추가

  // 헬퍼
  const placementPlaneRef = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const animationFrameIdRef = useRef<number | null>(null);

  // [리팩토링] 레이아웃을 그리는 함수를 useEffect 밖으로 분리
  const drawLayout = useCallback((layout: RoomLayout) => {
    // 1. 이전 내용물 삭제
    contentGroupRef.current.clear();
    wallMeshesRef.current = [];
    floorMeshRef.current = null;

    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });
    const wallHeight = 3;
    const wallThickness = 0.2;

    // 2. 바닥 생성
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x808080, side: THREE.DoubleSide });
    const floorShape = new THREE.Shape();
    layout.floorPoints.forEach((point, index) => {
      const [x, z] = point;
      if (index === 0) floorShape.moveTo(x, z);
      else floorShape.lineTo(x, z);
    });
    const floorGeometry = new THREE.ShapeGeometry(floorShape);

    // HW 추가: floorPoints에서 방 경계 계산
    const xCoords = layout.floorPoints.map(p => p[0]);
    const zCoords = layout.floorPoints.map(p => p[1]);
    roomBoundariesRef.current = {
      minX: Math.min(...xCoords),
      maxX: Math.max(...xCoords),
      minZ: Math.min(...zCoords),
      maxZ: Math.max(...zCoords),
    };
    console.log('🏠 [useThreeSetup] roomBoundaries 계산 완료:', roomBoundariesRef.current);
    const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
    floorMesh.rotation.x = -Math.PI / 2;
    contentGroupRef.current.add(floorMesh);
    floorMeshRef.current = floorMesh;

    // 3. 벽 생성 (헬퍼 함수 사용)
    const createWall = (from: [number, number], to: [number, number]) => {
      const [x1, z1] = from;
      const [x2, z2] = to;
      const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(z2 - z1, 2));
      if (length === 0) return;

      const wallGeometry = new THREE.BoxGeometry(length, wallHeight, wallThickness);
      const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
      wallMesh.position.set((x1 + x2) / 2, wallHeight / 2, (z1 + z2) / 2);
      wallMesh.rotation.y = Math.atan2(z2 - z1, x2 - x1);
      
      contentGroupRef.current.add(wallMesh);
      wallMeshesRef.current.push(wallMesh);
    };

    // 외벽 생성
    const points = layout.floorPoints;
    for (let i = 0; i < points.length; i++) {
      createWall(points[i], points[(i + 1) % points.length]);
    }
    // 내벽 생성
    if (layout.walls) {
      layout.walls.forEach(wall => createWall(wall.from, wall.to));
    }
  }, []); // 이 함수는 의존성이 없으므로 한 번만 생성됩니다.

  // [리팩토링] 초기 설정 useEffect (한 번만 실행)
  useEffect(() => {
    if (!mountRef.current || !canvasRef.current) return;

    const currentMount = mountRef.current;
    const currentCanvas = canvasRef.current;

    // Scene
    const scene = sceneRef.current;
    scene.background = null; // ⭐ 투명 배경
    scene.add(contentGroupRef.current);

    // Camera
    const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.set(0, 10, 12);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: currentCanvas,
      antialias: true,
      preserveDrawingBuffer: true,
      alpha: true // ⭐ 투명 배경 활성화
    });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0); // ⭐ 완전 투명 (alpha = 0)
    rendererRef.current = renderer;

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 8;
    controls.maxDistance = 25;
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.minPolarAngle = Math.PI / 6;
    orbitControlsRef.current = controls;

    // Animate
    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Resize Observer
    const resizeObserver = new ResizeObserver(entries => {
      const entry = entries[0];
      if (entry && cameraRef.current && rendererRef.current) {
        const { width, height } = entry.contentRect;
        cameraRef.current.aspect = width / height;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(width, height);
      }
    });
    resizeObserver.observe(currentMount);

    setIsSceneReady(true);

    return () => {
      if (animationFrameIdRef.current) cancelAnimationFrame(animationFrameIdRef.current);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  // [리팩토링] 레이아웃 변경 useEffect (layoutId 또는 layouts 변경 시 실행)
  useEffect(() => {
    if (layoutId && layouts && layouts[layoutId]) {
      const layout = layouts[layoutId];
      drawLayout(layout);
    } else {
      // 유효한 layoutId가 없으면 씬을 비웁니다.
      contentGroupRef.current.clear();
      wallMeshesRef.current = [];
      floorMeshRef.current = null;
    }
  }, [layoutId, layouts, drawLayout]);

  // HW가 수정 - 실제 캡처 함수 구현
  const getTopDownCapture = (): string | null => {
    if (!rendererRef.current || !sceneRef.current) {
      console.warn('Renderer or Scene not ready');
      return null;
    }

    try {
      // 평면도용 카메라 생성 (위에서 내려다보는 시점)
      const topDownCamera = new THREE.OrthographicCamera(
        -10, 10,  // left, right
        10, -10,  // top, bottom
        0.1, 100  // near, far
      );
      topDownCamera.position.set(0, 20, 0);
      topDownCamera.lookAt(0, 0, 0);
      topDownCamera.updateProjectionMatrix();

      // 현재 씬을 평면도 카메라로 렌더링
      rendererRef.current.render(sceneRef.current, topDownCamera);
      const imageData = rendererRef.current.domElement.toDataURL('image/png');

      // 원래 카메라로 다시 렌더링 (뷰 복원)
      if (cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      return imageData;
    } catch (error) {
      console.error('평면도 캡처 실패:', error);
      return null;
    }
  };

  const getCurrentViewCapture = (): string | null => {
    if (!rendererRef.current || !sceneRef.current || !cameraRef.current) {
      console.warn('Renderer, Scene, or Camera not ready');
      return null;
    }

    try {
      // 현재 뷰를 그대로 캡처
      rendererRef.current.render(sceneRef.current, cameraRef.current);
      const imageData = rendererRef.current.domElement.toDataURL('image/png');
      return imageData;
    } catch (error) {
      console.error('현재 뷰 캡처 실패:', error);
      return null;
    }
  };

  return {
    scene: sceneRef.current,
    camera: cameraRef.current,
    renderer: rendererRef.current,
    orbitControls: orbitControlsRef.current,
    placementPlane: placementPlaneRef, // .current 제거
    floorY: { current: 0 },
    floorMesh: floorMeshRef, // .current 제거
    wallMeshes: wallMeshesRef.current,
    isSceneReady,
    ceilingHeight,
    getTopDownCapture,
    getCurrentViewCapture,
    roomBoundaries: roomBoundariesRef.current, // HW 추가
  };
};
