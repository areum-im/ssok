"use client";

import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomData } from "../components/RoomCard";

export const useThreeSetup = (
  mountRef: React.RefObject<HTMLDivElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  roomDimensions: RoomData['dimensions'] | null
) => {
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [ceilingHeight, setCeilingHeight] = useState(3);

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
  const animationFrameIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!mountRef.current || !canvasRef.current || !roomDimensions) {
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

    return () => {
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
  }, [roomDimensions]);

  const getTopDownCapture = (): string | null => {
    if (!rendererRef.current || !sceneRef.current || !cameraRef.current || !roomDimensions) {
      alert("씬 또는 방 정보가 준비되지 않았습니다.");
      return null;
    }

    const renderer = rendererRef.current;
    const scene = sceneRef.current;

    // [수정] 방 크기에 맞춰 여유 공간을 두고 카메라 시야각 설정
    const { width, depth } = roomDimensions;
    const padding = 1.2; // 20% 여유 공간

    const paddedWidth = width * padding;
    const paddedHeight = depth * padding;

    const orthoCamera = new THREE.OrthographicCamera(
      -paddedWidth / 2,  // left
      paddedWidth / 2,   // right
      paddedHeight / 2,  // top
      -paddedHeight / 2, // bottom
      0.1,
      1000
    );
    orthoCamera.position.set(0, 10, 0);
    orthoCamera.lookAt(0, 0, 0);

    renderer.render(scene, orthoCamera);
    const imgData = renderer.domElement.toDataURL("image/png");

    return imgData;
  };

  // [수정] 3D 뷰 캡처 로직 수정
  const getCurrentViewCapture = (): string | null => {
    if (!rendererRef.current || !sceneRef.current || !cameraRef.current) {
      alert("씬이 준비되지 않았습니다.");
      return null;
    }
    
    // 현재 사용자의 카메라(cameraRef.current)를 사용하여 렌더링합니다.
    rendererRef.current.render(sceneRef.current, cameraRef.current);
    return rendererRef.current.domElement.toDataURL("image/png");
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
    ceilingHeight,
    getTopDownCapture,
    getCurrentViewCapture,
  };
};
