import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { buildings, roads, trees, vehicles, streetLights, backgroundBuildings, snowDecorations } from '../data/cityMapData';
import type { BuildingData, ModelData } from '../data/cityMapData';
import gsap from 'gsap';

interface UseCitySceneProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  onBuildingClick: (building: BuildingData) => void;
  initialCameraPosition?: {
    position: { x: number; y: number; z: number };
    target: { x: number; y: number; z: number };
  };
}

interface LoadingProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export const useCityScene = ({ containerRef, onBuildingClick, initialCameraPosition }: UseCitySceneProps) => {
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const composerRef = useRef<EffectComposer | null>(null);
  const outlinePassRef = useRef<OutlinePass | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const buildingMeshesRef = useRef<Map<THREE.Object3D, BuildingData>>(new Map());
  const animationFrameRef = useRef<number | null>(null);
  const hoveredBuildingRef = useRef<BuildingData | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState<LoadingProgress>({
    loaded: 0,
    total: 0,
    percentage: 0,
  });
  const [hoveredBuilding, setHoveredBuilding] = useState<BuildingData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa8d8ea); // 따뜻한 하늘색 배경 (낮 분위기)
    scene.fog = new THREE.Fog(0xa8d8ea, 30, 120); // 안개 효과 - 더 넓은 범위

    // Camera
    // ⚙️ 카메라 줌 조정 가이드:
    // - 가까이 보려면: position 값을 줄이기 (예: 15, 22, 15)
    // - 멀리 보려면: position 값을 늘리기 (예: 25, 35, 25)
    // ⚠️ 세 값(x, y, z)의 비율을 유지하세요 (현재 5:7:5 비율)
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(6, 10, 6); // 매우 가까이 확대 - 2칸 정도만 보이게, 건물 실제 느낌
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8); // 따뜻한 낮 조명
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xfff4e6, 1.0); // 따뜻한 색조, 더 밝게
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    directionalLight.shadow.camera.far = 200;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // 🌿 Ground (바닥 평면) - 도시 주변 잔디
    // ⚙️ 바닥 크기: 200x200 (카메라를 멀리 당겨도 배경이 보임)
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x9ed99c,    // 연한 초록색 잔디 (낮 분위기)
      roughness: 0.8,     // 부드러운 질감
      metalness: 0.0      // 금속성 없음
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2; // 수평으로 회전
    ground.position.y = -0.01;        // 도로보다 약간 아래
    ground.receiveShadow = true;      // 그림자 받기
    scene.add(ground);

    // Controls
    // ⚙️ 카메라 제어: 줌 비활성화, 이동/회전만 가능
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false; // 줌 완전 비활성화 - 현재 거리 고정
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.target.set(0, 0, 0);

    // ⭐ 초기 카메라 위치 설정 (배경 모드에서 줌인된 위치 복원)
    if (initialCameraPosition) {
      camera.position.set(
        initialCameraPosition.position.x,
        initialCameraPosition.position.y,
        initialCameraPosition.position.z
      );
      controls.target.set(
        initialCameraPosition.target.x,
        initialCameraPosition.target.y,
        initialCameraPosition.target.z
      );
      controls.update();
    }

    // Post-processing
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const outlinePass = new OutlinePass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      scene,
      camera
    );
    outlinePass.edgeStrength = 3;
    outlinePass.edgeGlow = 0.5;
    outlinePass.edgeThickness = 2;
    outlinePass.visibleEdgeColor.set(0x00ff00);
    outlinePass.hiddenEdgeColor.set(0x00ff00);
    composer.addPass(outlinePass);

    // Store refs
    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    controlsRef.current = controls;
    composerRef.current = composer;
    outlinePassRef.current = outlinePass;

    // Load models
    const loader = new GLTFLoader();

    // ✨ 최적화: 공통 모델 로딩 함수 - 중복 코드 제거
    const loadModelArray = (
      modelArray: (ModelData | BuildingData)[],
      scene: THREE.Scene,
      loader: GLTFLoader,
      updateProgress: () => void,
      isClickableBuilding: boolean = false
    ): Promise<void>[] => {
      return modelArray.map((item) => {
        return new Promise<void>((resolve) => {
          loader.load(
            item.modelPath,
            (gltf) => {
              const model = gltf.scene;
              model.position.set(...item.position);
              model.rotation.set(...item.rotation);
              model.scale.set(...item.scale);

              model.traverse((child) => {
                if (child instanceof THREE.Mesh) {
                  child.castShadow = true;
                  child.receiveShadow = true;

                  // 클릭 가능한 건물인 경우 데이터 저장
                  if (isClickableBuilding && 'clickable' in item && item.clickable) {
                    child.userData.building = item;
                    buildingMeshesRef.current.set(child, item as BuildingData);
                  }
                }
              });

              scene.add(model);
              updateProgress();
              resolve();
            },
            undefined,
            () => {
              updateProgress();
              resolve();
            }
          );
        });
      });
    };

    const totalItems =
      buildings.length +
      roads.length +
      trees.length +
      vehicles.length +
      streetLights.length +
      backgroundBuildings.length +
      snowDecorations.length;
    let loadedItems = 0;

    setLoadingProgress({ loaded: 0, total: totalItems, percentage: 0 });

    const updateProgress = () => {
      loadedItems++;
      const percentage = Math.round((loadedItems / totalItems) * 100);
      setLoadingProgress({ loaded: loadedItems, total: totalItems, percentage });
    };

    // ✨ 최적화: 모든 모델을 공통 함수로 로드 (중복 제거)
    const loadPromises: Promise<void>[] = [
      ...loadModelArray(buildings, scene, loader, updateProgress, true),
      ...loadModelArray(roads, scene, loader, updateProgress),
      ...loadModelArray(trees, scene, loader, updateProgress),
      ...loadModelArray(vehicles, scene, loader, updateProgress),
      ...loadModelArray(streetLights, scene, loader, updateProgress),
      ...loadModelArray(backgroundBuildings, scene, loader, updateProgress),
      ...loadModelArray(snowDecorations, scene, loader, updateProgress),
    ];

    // Wait for all models to load
    Promise.all(loadPromises)
      .then(() => {
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Error loading models:', err);
        setError('Failed to load 3D models. Please check that all model files are present.');
        setIsLoading(false);
      });

    // Mouse move handler
    const handleMouseMove = (event: MouseEvent) => {
      if (!container) return;

      const rect = container.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const intersects = raycasterRef.current.intersectObjects(scene.children, true);

      let foundBuilding: BuildingData | null = null;
      for (const intersect of intersects) {
        const building = buildingMeshesRef.current.get(intersect.object);
        if (building) {
          foundBuilding = building;
          break;
        }
      }

      // Only update state if building changed
      if (foundBuilding?.id !== hoveredBuildingRef.current?.id) {
        hoveredBuildingRef.current = foundBuilding;
        setHoveredBuilding(foundBuilding);

        if (foundBuilding) {
          container.style.cursor = 'pointer';
          // Update outline
          const meshesToOutline: THREE.Object3D[] = [];
          buildingMeshesRef.current.forEach((data, mesh) => {
            if (data.id === foundBuilding.id) {
              meshesToOutline.push(mesh);
            }
          });
          outlinePass.selectedObjects = meshesToOutline;
        } else {
          container.style.cursor = 'default';
          outlinePass.selectedObjects = [];
        }
      }
    };

    // Click handler
    const handleClick = () => {
      if (hoveredBuildingRef.current) {
        onBuildingClick(hoveredBuildingRef.current);
      }
    };

    // Resize handler
    const handleResize = () => {
      if (!container) return;

      const width = container.clientWidth;
      const height = container.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      composer.setSize(width, height);
    };

    // Animation loop
    const animate = () => {
      controls.update();
      composer.render();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    // Add event listeners
    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('click', handleClick);
    window.addEventListener('resize', handleResize);

    // Start animation
    animate();

    // Cleanup
    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      if (renderer && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      renderer.dispose();
      controls.dispose();
    };
  }, []); // Empty dependency array - only run once on mount

  // 🎬 건물로 줌인 애니메이션
  const zoomToBuilding = (buildingId: string, onComplete: () => void) => {
    if (!cameraRef.current || !controlsRef.current) return;

    const building = buildings.find(b => b.id === buildingId);
    if (!building) return;

    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const targetPos = building.position;

    // 카메라 컨트롤 비활성화
    controls.enabled = false;

    // GSAP 애니메이션: 카메라가 건물로 "쑤우우욱"
    gsap.to(camera.position, {
      x: targetPos[0],
      y: targetPos[1] + 3,  // 건물 앞 약간 위
      z: targetPos[2] + 5,  // 건물 앞
      duration: 2,
      ease: 'power2.inOut',
      onUpdate: () => {
        camera.lookAt(targetPos[0], targetPos[1] + 2, targetPos[2]);
      },
      onComplete: () => {
        onComplete();
      }
    });
  };

  return {
    isLoading,
    loadingProgress,
    hoveredBuilding,
    error,
    scene: sceneRef.current,
    camera: cameraRef.current,
    renderer: rendererRef.current,
    zoomToBuilding,
    getCameraPosition: () => {
      if (cameraRef.current && controlsRef.current) {
        return {
          position: {
            x: cameraRef.current.position.x,
            y: cameraRef.current.position.y,
            z: cameraRef.current.position.z
          },
          target: {
            x: controlsRef.current.target.x,
            y: controlsRef.current.target.y,
            z: controlsRef.current.target.z
          }
        };
      }
      return null;
    }
  };
};
