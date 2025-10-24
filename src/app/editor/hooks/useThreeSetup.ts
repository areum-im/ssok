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

      // --- 1. 최초 한 번만 실행되는 기본 환경 설정 ---

      useEffect(() => {

        if (!mountRef.current || !canvasRef.current || rendererRef.current) return; // canvasRef.current 체크 추가

    

        const currentMount = mountRef.current;
        const currentCanvas = canvasRef.current; // 캔버스 ref 사용

    

        // Scene 설정

        const scene = sceneRef.current;    scene.background = new THREE.Color(0x1a1a1a);
    placementPlaneRef.current = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // Camera 설정
    const camera = new THREE.PerspectiveCamera(
      75,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 8, 10); // 카메라 위치 조정
    cameraRef.current = camera;

    // Renderer 설정
    const renderer = new THREE.WebGLRenderer({ 
      canvas: currentCanvas, // React가 렌더링한 canvas 요소 사용
      antialias: true, 
      preserveDrawingBuffer: true 
    });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    // currentMount.appendChild(renderer.domElement); // 불필요하므로 삭제
    rendererRef.current = renderer;

    // 조명(Lights) 설정
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    // 바닥 그리드(Grid) 설정
    const gridHelper = new THREE.GridHelper(20, 20, 0x888888, 0x444444); // 그리드 크기 확장
    scene.add(gridHelper);

    // OrbitControls (카메라 궤도 컨트롤) 설정
    const orbitControls = new OrbitControls(camera, renderer.domElement);
    orbitControls.target.set(0, 0, 0);
    orbitControlsRef.current = orbitControls;

    // 씬이 준비되었음을 알림
    setIsSceneReady(true);

    // [수정] ResizeObserver를 사용하여 캔버스 크기 변경을 감지합니다.
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry && cameraRef.current && rendererRef.current) {
        const { width, height } = entry.contentRect;
        // 너비나 높이가 0이면 리사이즈를 스킵하여 불필요한 계산을 막고 잠재적 오류를 방지합니다.
        if (width === 0 || height === 0) {
          return;
        }
        cameraRef.current.aspect = width / height;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(width, height);
      }
    });

    resizeObserver.observe(currentMount);

    // 클린업 함수
    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      resizeObserver.disconnect(); // [수정] Observer 연결 해제
      // DOM을 직접 조작하지 않으므로, renderer.domElement 제거 로직은 필요 없음
      orbitControls.dispose();
    };
  }, []);

  // --- 2. roomDimensions가 변경될 때마다 실행되는 방 생성/제거 및 애니메이션 시작 로직 ---
  useEffect(() => {
    if (!isSceneReady || !rendererRef.current || !cameraRef.current || !orbitControlsRef.current) return;

    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    const orbitControls = orbitControlsRef.current;

    // 기존 방이 있으면 제거
    if (roomMeshRef.current) {
      scene.remove(roomMeshRef.current);
      roomMeshRef.current = null;
    }

    // roomDimensions가 유효한 경우에만 새 방을 생성하고 애니메이션 시작
    if (roomDimensions) {
      const { width, height, depth } = roomDimensions;
      const roomGeometry = new THREE.BoxGeometry(width, height, depth);
      const roomMaterial = new THREE.MeshStandardMaterial({ color: 0x808080, side: THREE.BackSide });
      const room = new THREE.Mesh(roomGeometry, roomMaterial);
      room.position.y = height / 2; // 바닥이 Y=0에 오도록 조정
      scene.add(room);
      roomMeshRef.current = room;

      // 새 방의 경계를 계산하여 저장
      const roomBox = new THREE.Box3().setFromObject(room);
      const roomCenter = new THREE.Vector3();
      roomBox.getCenter(roomCenter);
      const roomSize = new THREE.Vector3();
      roomBox.getSize(roomSize);

      const innerHalfSizeX = roomSize.x / 2;
      const innerHalfSizeZ = roomSize.z / 2;

      roomBoundariesRef.current = {
        minX: roomCenter.x - innerHalfSizeX,
        maxX: roomCenter.x + innerHalfSizeX,
        minZ: roomCenter.z - innerHalfSizeZ,
        maxZ: roomCenter.z + innerHalfSizeZ,
      };
      
      // 천장 높이 업데이트
      setCeilingHeight(height);

      console.log("Debug: New room created with dimensions:", roomDimensions);
      console.log("Debug: Calculated roomBoundaries:", JSON.stringify(roomBoundariesRef.current));

      // 애니메이션 루프 시작
      const animate = () => {
        animationFrameIdRef.current = requestAnimationFrame(animate);
        orbitControls.update();
        renderer.render(scene, camera);
      };
      
      // 이전에 실행중인 애니메이션이 있다면 취소
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      animate();

    } else {
      // 방 정보가 없으면 경계도 null로 설정
      roomBoundariesRef.current = null;
    }

    // 바닥 높이와 배치 평면 위치 설정 (Y=0)
    floorYRef.current = 0;
    if (placementPlaneRef.current) {
      placementPlaneRef.current.constant = 0;
    }

  }, [roomDimensions, isSceneReady]);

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
  };
};