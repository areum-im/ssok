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
  const textureCache = useRef<Map<string, THREE.Texture>>(new Map());
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileReady, setIsMobileReady] = useState(false);

  // 3D (한 번만 생성)
  const sceneRef = useRef(new THREE.Scene());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const orbitControlsRef = useRef<OrbitControls | null>(null);

  // 씬의 내용물 (레이아웃 변경 시 교체됨)
  const contentGroupRef = useRef(new THREE.Group());
  const wallMeshesRef = useRef<THREE.Mesh[]>([]);
  const floorMeshRef = useRef<THREE.Mesh | null>(null);
  const roomBoundariesRef = useRef<{
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  } | null>(null); // HW 추가

  // 헬퍼
  const placementPlaneRef = useRef(
    new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  );
  const animationFrameIdRef = useRef<number | null>(null);
  const lastCameraDirection = useRef(new THREE.Vector3());

  // 텍스처 캐싱 함수
  const loadCachedTexture = useCallback(
    (url: string, wrapMode: THREE.Wrapping, repeat: [number, number]) => {
      if (textureCache.current.has(url)) {
        return textureCache.current.get(url)!;
      }

      const texture = new THREE.TextureLoader().load(url);
      texture.wrapS = wrapMode;
      texture.wrapT = wrapMode;
      texture.repeat.set(...repeat);
      textureCache.current.set(url, texture);
      return texture;
    },
    []
  );

  // [리팩토링] 레이아웃을 그리는 함수를 useEffect 밖으로 분리
  const drawLayout = useCallback(
    (layout: RoomLayout) => {
      // 1. 이전 내용물 삭제 (메모리 정리 포함)

      // 기존 벽 메시 정리
      wallMeshesRef.current.forEach((wallMesh) => {
        contentGroupRef.current.remove(wallMesh);
        wallMesh.geometry?.dispose();
        if (Array.isArray(wallMesh.material)) {
          wallMesh.material.forEach((m) => m.dispose());
        } else {
          wallMesh.material?.dispose();
        }
      });
      wallMeshesRef.current = [];

      // 기존 바닥 메시 정리
      if (floorMeshRef.current) {
        contentGroupRef.current.remove(floorMeshRef.current);
        floorMeshRef.current.geometry?.dispose();
        if (Array.isArray(floorMeshRef.current.material)) {
          floorMeshRef.current.material.forEach((m) => m.dispose());
        } else {
          floorMeshRef.current.material?.dispose();
        }
        floorMeshRef.current = null;
      }

      // 남은 것들 정리
      contentGroupRef.current.clear();

      // 벽 텍스처 로드 (나무) - 캐싱 사용
      const textureSize = isMobile ? "1k" : "2k";
      const wallDiffuse = loadCachedTexture(
        `/textures/wood/wood_diff_${textureSize}.jpg`,
        THREE.RepeatWrapping,
        [1, 2]
      );
      const wallNormal = loadCachedTexture(
        `/textures/wood/wood_nor_gl_${textureSize}.jpg`,
        THREE.RepeatWrapping,
        [1, 2]
      );

      const wallMaterial = new THREE.MeshStandardMaterial({
        map: wallDiffuse,
        normalMap: wallNormal,
        roughness: 0.8, // 수동 설정
        metalness: 0.0,
      });
      const wallHeight = 3;
      const wallThickness = 0.2;

      // 2. 바닥 생성
      // 바닥 텍스처 로드 (나무 - 벽과 동일) - 캐싱 사용
      const floorDiffuse = loadCachedTexture(
        `/textures/wood/wood_diff_${textureSize}.jpg`,
        THREE.RepeatWrapping,
        [3, 3]
      );
      const floorNormal = loadCachedTexture(
        `/textures/wood/wood_nor_gl_${textureSize}.jpg`,
        THREE.RepeatWrapping,
        [3, 3]
      );

      const floorMaterial = new THREE.MeshStandardMaterial({
        map: floorDiffuse,
        normalMap: floorNormal,
        roughness: 0.8,
        metalness: 0.0,
        side: THREE.DoubleSide,
      });
      const floorShape = new THREE.Shape();
      layout.floorPoints.forEach((point, index) => {
        const [x, z] = point;
        if (index === 0) floorShape.moveTo(x, z);
        else floorShape.lineTo(x, z);
      });
      const floorGeometry = new THREE.ShapeGeometry(floorShape);

      // ShapeGeometry는 UV 좌표를 자동 생성하지 않으므로 수동으로 추가
      const positions = floorGeometry.attributes.position;
      const uvs = [];

      // 바운딩 박스 계산
      floorGeometry.computeBoundingBox();
      const bbox = floorGeometry.boundingBox!;
      const width = bbox.max.x - bbox.min.x;
      const height = bbox.max.y - bbox.min.y;

      // 각 정점에 대해 UV 좌표 계산 (0~1 범위로 정규화)
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        uvs.push((x - bbox.min.x) / width, (y - bbox.min.y) / height);
      }

      floorGeometry.setAttribute(
        "uv",
        new THREE.Float32BufferAttribute(uvs, 2)
      );

      // HW 추가: floorPoints에서 방 경계 계산
      const xCoords = layout.floorPoints.map((p) => p[0]);
      const zCoords = layout.floorPoints.map((p) => p[1]);
      roomBoundariesRef.current = {
        minX: Math.min(...xCoords),
        maxX: Math.max(...xCoords),
        minZ: Math.min(...zCoords),
        maxZ: Math.max(...zCoords),
      };
      console.log(
        "🏠 [useThreeSetup] roomBoundaries 계산 완료:",
        roomBoundariesRef.current
      );
      const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.receiveShadow = true; // 그림자 받기
      contentGroupRef.current.add(floorMesh);
      floorMeshRef.current = floorMesh;

      // 3. 벽 생성 (헬퍼 함수 사용)
      const createWall = (from: [number, number], to: [number, number]) => {
        const [x1, z1] = from;
        const [x2, z2] = to;
        const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(z2 - z1, 2));
        if (length === 0) return;

        // 벽의 중심점과 방향 계산
        const centerX = (x1 + x2) / 2;
        const centerZ = (z1 + z2) / 2;
        const wallAngle = Math.atan2(z2 - z1, x2 - x1);

        // 벽의 법선 벡터 계산 (벽이 향하는 방향)
        const wallNormal = new THREE.Vector3(
          -(z2 - z1), // 벽에 수직인 방향
          0,
          x2 - x1
        ).normalize();

        const wallGeometry = new THREE.BoxGeometry(
          length,
          wallHeight,
          wallThickness
        );

        // 투명도 조절 가능한 재질 생성 (벽마다 별도 재질)
        const wallMeshMaterial = wallMaterial.clone();
        wallMeshMaterial.transparent = true;
        wallMeshMaterial.opacity = 1.0;

        const wallMesh = new THREE.Mesh(wallGeometry, wallMeshMaterial);

        // 벽을 안쪽으로 이동 (두께의 절반만큼)
        // 벽의 법선 방향으로 wallThickness/2 만큼 안쪽으로
        const insetAmount = wallThickness / 2;
        const offsetX = centerX + wallNormal.x * insetAmount;
        const offsetZ = centerZ + wallNormal.z * insetAmount;

        wallMesh.position.set(offsetX, wallHeight / 2, offsetZ);
        wallMesh.rotation.y = wallAngle;
        wallMesh.castShadow = true;
        wallMesh.receiveShadow = true;

        // 벽의 법선 벡터를 userData에 저장 (나중에 동적 투명도 계산용)
        wallMesh.userData.wallNormal = wallNormal;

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
        layout.walls.forEach((wall) => createWall(wall.from, wall.to));
      }
    },
    [loadCachedTexture]
  ); // 텍스처 캐싱 함수 의존성 추가

  // 모바일 감지 (클라이언트에서만 실행)
  useEffect(() => {
    const checkMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
    setIsMobile(checkMobile);
    setIsMobileReady(true);
  }, []);

  // [리팩토링] 초기 설정 useEffect (한 번만 실행)
  useEffect(() => {
    if (!mountRef.current || !canvasRef.current) return;

    const currentMount = mountRef.current;
    const currentCanvas = canvasRef.current;

    // Scene
    const scene = sceneRef.current;
    scene.add(contentGroupRef.current);

    // 아이소메트릭 스타일: 단색 배경
    scene.background = new THREE.Color(0xb8d4e8); // 연한 하늘색

    // HDR 환경맵 로드 (반사광만 사용, 배경은 단색)
    const rgbeLoader = new RGBELoader();
    rgbeLoader.load("/textures/hdri/studio_small_1k.hdr", (texture) => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = texture; // 환경광 반사만 사용
      console.log("✅ HDR 환경맵 로드 완료");
    });

    // Camera (아이소메트릭 스타일)
    const camera = new THREE.PerspectiveCamera(
      50,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      1000
    );
    // 아이소메트릭 각도: 45도 각도에서 위에서 내려다봄
    camera.position.set(12, 15, 12);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: currentCanvas,
      antialias: !isMobile,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true; // 그림자 활성화
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 부드러운 그림자
    rendererRef.current = renderer;

    // Lights (개선된 조명 시스템)
    // 1. 은은한 환경광
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // 2. 주 조명 (위에서 비추는 햇빛)
    const shadowMapSize = isMobile ? 512 : 2048;
    const mainLight = new THREE.DirectionalLight(0xfff4e6, 1.5);
    mainLight.position.set(5, 10, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = shadowMapSize;
    mainLight.shadow.mapSize.height = shadowMapSize;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    mainLight.shadow.camera.left = -15;
    mainLight.shadow.camera.right = 15;
    mainLight.shadow.camera.top = 15;
    mainLight.shadow.camera.bottom = -15;
    mainLight.shadow.bias = -0.0001;
    scene.add(mainLight);

    // 3. 보조 조명 (부드러운 측면광)
    const fillLight = new THREE.DirectionalLight(0xe6f2ff, 0.5);
    fillLight.position.set(-5, 5, -5);
    scene.add(fillLight);

    // 4. 림 라이트 (윤곽 강조)
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.3);
    rimLight.position.set(0, 3, -10);
    scene.add(rimLight);

    // Controls (아이소메트릭 스타일)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -3, 0); // 방을 화면 중앙에 배치 (바닥에서 2.5미터 위)
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 12;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI / 3; // 60도 (더 제한적)
    controls.minPolarAngle = Math.PI / 6; // 30도
    controls.enablePan = true; // 팬 활성화
    orbitControlsRef.current = controls;

    // Animate
    const DIRECTION_THRESHOLD = 0.01;
    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);
      controls.update();

      // 동적 벽 투명도 처리 (카메라 방향에 따라) - 최적화: 카메라 방향 변경 시만 실행
      const cameraDirection = new THREE.Vector3();
      camera.getWorldDirection(cameraDirection);
      cameraDirection.y = 0; // Y축 무시 (수평 방향만)
      cameraDirection.normalize();

      if (
        cameraDirection.distanceTo(lastCameraDirection.current) >
        DIRECTION_THRESHOLD
      ) {
        wallMeshesRef.current.forEach((wallMesh) => {
          const wallNormal = wallMesh.userData.wallNormal;
          if (!wallNormal) return;

          // 카메라 방향과 벽 법선 벡터의 내적 계산
          // 내적이 음수면 벽이 카메라를 향함 = 투명하게
          const dot = cameraDirection.dot(wallNormal);

          const material = wallMesh.material as THREE.MeshStandardMaterial;
          if (dot < -0.3) {
            // 카메라를 향하는 벽 = 투명
            material.opacity = 0.0;
          } else if (dot < 0) {
            // 약간 향하는 벽 = 반투명
            material.opacity = 1 + dot / 0.3;
          } else {
            // 반대쪽 벽 = 불투명
            material.opacity = 1.0;
          }
        });
        lastCameraDirection.current.copy(cameraDirection);
      }

      renderer.render(scene, camera);
    };
    animate();

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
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
      if (animationFrameIdRef.current)
        cancelAnimationFrame(animationFrameIdRef.current);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  // [리팩토링] 레이아웃 변경 useEffect (layoutId 또는 layouts 변경 시 실행)
  useEffect(() => {
    if (!isMobileReady) return; // isMobile 확정 전에는 실행 안 함

    if (layoutId && layouts && layouts[layoutId]) {
      const layout = layouts[layoutId];
      drawLayout(layout);
    } else {
      // 유효한 layoutId가 없으면 씬을 비웁니다.
      contentGroupRef.current.clear();
      wallMeshesRef.current = [];
      floorMeshRef.current = null;
    }
  }, [layoutId, layouts, drawLayout, isMobileReady]);

  // HW가 수정 - 실제 캡처 함수 구현
  const getTopDownCapture = (): string | null => {
    if (!rendererRef.current || !sceneRef.current) {
      console.warn("Renderer or Scene not ready");
      return null;
    }

    try {
      // 평면도용 카메라 생성 (위에서 내려다보는 시점)
      const topDownCamera = new THREE.OrthographicCamera(
        -10,
        10, // left, right
        10,
        -10, // top, bottom
        0.1,
        100 // near, far
      );
      topDownCamera.position.set(0, 20, 0);
      topDownCamera.lookAt(0, 0, 0);
      topDownCamera.updateProjectionMatrix();

      // 현재 씬을 평면도 카메라로 렌더링
      rendererRef.current.render(sceneRef.current, topDownCamera);
      const imageData = rendererRef.current.domElement.toDataURL("image/png");

      // 원래 카메라로 다시 렌더링 (뷰 복원)
      if (cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      return imageData;
    } catch (error) {
      console.error("평면도 캡처 실패:", error);
      return null;
    }
  };

  const getCurrentViewCapture = (): string | null => {
    if (!rendererRef.current || !sceneRef.current || !cameraRef.current) {
      console.warn("Renderer, Scene, or Camera not ready");
      return null;
    }

    try {
      // 현재 뷰를 그대로 캡처
      rendererRef.current.render(sceneRef.current, cameraRef.current);
      const imageData = rendererRef.current.domElement.toDataURL("image/png");
      return imageData;
    } catch (error) {
      console.error("현재 뷰 캡처 실패:", error);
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
