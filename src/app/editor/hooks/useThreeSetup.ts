"use client";

import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomData } from "../components/RoomCard";

/**
 * 3D 씬의 기본 환경(장면, 카메라, 렌더러, 조명 등)을 설정하고, 
 * 전달받은 방 크기에 따라 동적으로 방 모델을 관리합니다.
 * @param mountRef - 캔버스로 사용될 div 요소의 ref입니다.
 * @param roomDimensions - 선택된 방의 크기 정보입니다. 이 값이 변경되면 방이 다시 생성됩니다.
 * @returns 초기화된 Three.js 핵심 객체들과 로딩 상태, 방의 경계 및 높이 정보를 반환합니다.
 */
export const useThreeSetup = (
  mountRef: React.RefObject<HTMLDivElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>, // canvasRef 인자 추가
  roomDimensions: RoomData['dimensions'] | null
) => {
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [ceilingHeight, setCeilingHeight] = useState(3); // [수정] 천장 높이를 상태로 관리

  // --- 주요 Three.js 객체들을 ref로 관리합니다. ---
  const sceneRef = useRef(new THREE.Scene());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const orbitControlsRef = useRef<OrbitControls | null>(null);
  const roomMeshRef = useRef<THREE.Mesh | null>(null);
  const floorYRef = useRef(0);
  const roomBoundariesRef = useRef<{
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  } | null>(null);
  const placementPlaneRef = useRef<THREE.Plane | null>(null);
  const animationFrameIdRef = useRef<number | null>(null); // 애니메이션 프레임 ID를 ref로 관리

  // --- 모든 Three.js 로직을 통합한 메인 useEffect ---
  useEffect(() => {
    // roomDimensions가 없으면 아무것도 하지 않고, 기존 리소스를 정리하기만 함
    if (!mountRef.current || !canvasRef.current || !roomDimensions) {
      // 이전에 생성된 리소스가 있다면 정리
      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current = null;
      }
      if (sceneRef.current) {
        sceneRef.current.clear();
      }
      setIsSceneReady(false);
      return;
    }

    const currentMount = mountRef.current;
    const currentCanvas = canvasRef.current;

    // --- 1. 기본 환경 설정 ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      75,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 8, 10);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      canvas: currentCanvas,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    rendererRef.current = renderer;

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    const gridHelper = new THREE.GridHelper(20, 20, 0x888888, 0x444444);
    scene.add(gridHelper);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    orbitControlsRef.current = controls;

    placementPlaneRef.current = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // --- 2. 방 생성 ---
    const { width, height, depth } = roomDimensions;
    const roomGeometry = new THREE.BoxGeometry(width, height, depth);
    const roomMaterial = new THREE.MeshStandardMaterial({ color: 0x808080, side: THREE.BackSide });
    const room = new THREE.Mesh(roomGeometry, roomMaterial);
    room.position.y = height / 2;
    scene.add(room);
    roomMeshRef.current = room;

    const roomBox = new THREE.Box3().setFromObject(room);
    const roomCenter = new THREE.Vector3();
    roomBox.getCenter(roomCenter);
    const roomSize = new THREE.Vector3();
    roomBox.getSize(roomSize);
    roomBoundariesRef.current = {
      minX: roomCenter.x - roomSize.x / 2,
      maxX: roomCenter.x + roomSize.x / 2,
      minZ: roomCenter.z - roomSize.z / 2,
      maxZ: roomCenter.z + roomSize.z / 2,
    };
    setCeilingHeight(height);
    floorYRef.current = 0;
    if (placementPlaneRef.current) {
      placementPlaneRef.current.constant = 0;
    }

    // --- 3. 애니메이션 및 리사이즈 핸들러 ---
    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry && cameraRef.current && rendererRef.current) {
        const { width, height } = entry.contentRect;
        if (width === 0 || height === 0) return;
        cameraRef.current.aspect = width / height;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(width, height);
      }
    });
    resizeObserver.observe(currentMount);

    setIsSceneReady(true);

    // --- 4. 클린업 함수 ---
    return () => {
      console.log("%c[Cleanup] Disposing Three.js scene...", "background: #ff0000; color: #ffffff;");
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
      scene.clear();
      rendererRef.current = null;
      orbitControlsRef.current = null;
      cameraRef.current = null;
    };
  }, [roomDimensions]); // roomDimensions가 변경될 때마다 모든 것을 새로 설정

  // [추가] 평면도 캡처를 위한 함수
  const getTopDownCapture = (): string | null => {
    if (!rendererRef.current || !sceneRef.current || !cameraRef.current || !roomDimensions) {
      alert("씬 또는 방 정보가 준비되지 않았습니다.");
      return null;
    }

    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;

    // 1. 현재 카메라 상태 저장
    const original = {
      position: camera.position.clone(),
      rotation: camera.rotation.clone(),
    };

    // 2. 평면도용 Orthographic 카메라 생성 및 설정
    const { width, depth } = roomDimensions;
    const aspect = width / depth;
    const viewSize = depth; // 방의 깊이를 기준으로 view 크기 설정
    const orthoCamera = new THREE.OrthographicCamera(
      (-aspect * viewSize) / 2,
      (aspect * viewSize) / 2,
      viewSize / 2,
      -viewSize / 2,
      0.1,
      1000
    );
    orthoCamera.position.set(0, 10, 0); // 방의 중앙 위에서 아래를 보도록 설정
    orthoCamera.lookAt(0, 0, 0);

    // 3. 임시 카메라로 1회 렌더링
    renderer.render(scene, orthoCamera);

    // 4. 캔버스에서 이미지 데이터 추출
    const imgData = renderer.domElement.toDataURL("image/png");

    // 5. 원래 카메라로 복귀 및 재 렌더링 (사용자 뷰 복원)
    camera.position.copy(original.position);
    camera.rotation.copy(original.rotation);
    camera.updateProjectionMatrix();
    // 복원된 카메라로 다시 렌더링해야 사용자 화면이 원래대로 돌아옵니다.
    // animate 함수가 다음 프레임에 어차피 렌더링하므로 명시적 호출은 생략 가능

    return imgData;
  };

  return {
    scene: sceneRef.current,
    camera: cameraRef.current,
    renderer: rendererRef.current,
    orbitControls: orbitControlsRef.current,
    placementPlane: placementPlaneRef,
    floorY: floorYRef,
    roomBoundaries: roomBoundariesRef.current,
    isSceneReady,
    ceilingHeight, // [수정] 상태로 관리되는 천장 높이 반환
    getTopDownCapture, // [추가]
  };
};