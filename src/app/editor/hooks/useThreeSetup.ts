"use client";

import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const WALL_THICKNESS = 0.1; // 방 경계 계산 시 사용할 벽 두께 (조정 가능)
const ROOM_HEIGHT = 3; // 방의 높이 (상단이 열려있으므로 실제 벽 높이)
const CEILING_HEIGHT = ROOM_HEIGHT; // 천장 높이를 방 높이와 동일하게 설정

/**
 * 3D 씬의 기본 환경(장면, 카메라, 렌더러, 조명, 방 모델 등)을 설정하고 관리합니다。
 * @param mountRef - 캔버스로 사용될 div 요소의 ref입니다.
 * @returns 초기화된 Three.js 핵심 객체들과 로딩 상태를 반환합니다.
 */
export const useThreeSetup = (mountRef: React.RefObject<HTMLDivElement | null>) => {
  // 로딩 상태를 관리하여, room.glb 로딩이 완료된 후 다른 로직을 실행할 수 있도록 합니다.
  const [isSceneReady, setIsSceneReady] = useState(false);

  // 주요 Three.js 객체들을 ref로 관리합니다.
  const sceneRef = useRef(new THREE.Scene());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const orbitControlsRef = useRef<OrbitControls | null>(null);
  const floorYRef = useRef(0);
  const roomBoundariesRef = useRef<{
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  } | null>(null); // [추가] 방의 경계 저장
  const placementPlaneRef = useRef<THREE.Plane | null>(null); // [수정] useRef를 null로 초기화

  useEffect(() => {
    if (!mountRef.current) return;

    const currentMount = mountRef.current;

    // 1. Scene 설정
    const scene = sceneRef.current;
    scene.background = new THREE.Color(0x1a1a1a);

    // [추가] 마우스 위치 계산용 투명 평면 초기화
    placementPlaneRef.current = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // 2. Camera 설정
    const camera = new THREE.PerspectiveCamera(
      75,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 8);
    cameraRef.current = camera;

    // 3. Renderer 설정
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    currentMount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. 조명(Lights) 설정
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    // 5. 바닥 그리드(Grid) 설정
    const gridHelper = new THREE.GridHelper(10, 10, 0x888888, 0x444444);
    scene.add(gridHelper);

    // 6. OrbitControls (카메라 궤도 컨트롤) 설정
    const orbitControls = new OrbitControls(camera, renderer.domElement);
    orbitControls.target.set(0, 0, 0);
    orbitControlsRef.current = orbitControls;

    // 7. 기본 방 모델 로딩 (GLTFLoader 대신 BoxGeometry로 간단한 방 생성)
    const roomWidth = 5; // 방의 너비
    const roomDepth = 5; // 방의 깊이
    const roomGeometry = new THREE.BoxGeometry(roomWidth, ROOM_HEIGHT, roomDepth);
    const roomMaterial = new THREE.MeshStandardMaterial({ color: 0x808080, side: THREE.BackSide }); // 안쪽 면을 보이게
    const room = new THREE.Mesh(roomGeometry, roomMaterial);
    room.position.y = ROOM_HEIGHT / 2; // 바닥이 Y=0에 오도록 조정
    scene.add(room);

    // [추가] 방의 경계(바운딩 박스)를 계산하여 저장합니다.
    // 벽 두께를 고려하여 내부 배치 가능 영역을 계산합니다.
    const roomBox = new THREE.Box3().setFromObject(room);
    console.log("Debug: Raw roomBox min:", JSON.stringify(roomBox.min));
    console.log("Debug: Raw roomBox max:", JSON.stringify(roomBox.max));

    const roomCenter = new THREE.Vector3();
    roomBox.getCenter(roomCenter);
    const roomSize = new THREE.Vector3();
    roomBox.getSize(roomSize);

    // Calculate the half-size of the inner playable area
    const innerHalfSizeX = (roomSize.x / 2) - WALL_THICKNESS;
    const innerHalfSizeZ = (roomSize.z / 2) - WALL_THICKNESS;

    roomBoundariesRef.current = {
      minX: roomCenter.x - innerHalfSizeX,
      maxX: roomCenter.x + innerHalfSizeX,
      minZ: roomCenter.z - innerHalfSizeZ,
      maxZ: roomCenter.z + innerHalfSizeZ,
    };
    console.log("Debug: Calculated roomBoundaries (adjusted):", JSON.stringify(roomBoundariesRef.current));

    // [수정] 바닥 높이와 배치 평면 위치를 월드 Y=0에 맞춥니다.
    floorYRef.current = 0; // 방의 바닥이 월드 Y=0에 위치하므로
    if (placementPlaneRef.current) {
      placementPlaneRef.current.constant = 0; // 배치 평면도 월드 Y=0에 위치
    }

    // 씬이 준비되었음을 알림
    setIsSceneReady(true);

    // 8. 애니메이션 루프 설정
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Defensive checks for renderer and camera
      if (!rendererRef.current || !cameraRef.current || !orbitControlsRef.current || !sceneRef.current) {
        console.warn("Debug: Renderer, Camera, OrbitControls, or Scene not ready in animate loop.");
        return;
      }

      orbitControlsRef.current.update();
      rendererRef.current.render(sceneRef.current, cameraRef.current);
    };
    animate();

    // 9. 창 크기 변경 핸들러 설정
    const handleResize = () => {
      if (mountRef.current) {
        const width = mountRef.current.clientWidth;
        const height = mountRef.current.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      }
    };
    window.addEventListener("resize", handleResize);

    // 10. 클린업 함수: 컴포넌트 언마운트 시 리소스 해제
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      if (renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
      // orbitControls는 dispose 함수가 있으므로 호출해주는 것이 좋습니다.
      orbitControls.dispose();
    };
  }, [mountRef]);

  console.log(
    "Debug: placementPlaneRef in useThreeSetup return:",
    placementPlaneRef
  ); // [추가] 디버그 로그

  return {
    scene: sceneRef.current,
    camera: cameraRef.current,
    renderer: rendererRef.current,
    orbitControls: orbitControlsRef.current,
    placementPlane: placementPlaneRef, // [수정] placementPlaneRef 자체를 반환
    floorY: floorYRef, // ref 자체를 전달하여 .current 값의 변경이 다른 훅에 반영되도록 함
    roomBoundaries: roomBoundariesRef.current, // [추가] 방의 경계 정보
    isSceneReady,
    ceilingHeight: CEILING_HEIGHT, // [추가] 천장 높이 반환
  };
};
