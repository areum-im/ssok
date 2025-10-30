import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { buildings, roads, trees, vehicles, streetLights } from '../data/cityMapData';
import type { BuildingData } from '../data/cityMapData';

interface UseCitySceneProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  onBuildingClick: (building: BuildingData) => void;
}

interface LoadingProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export const useCityScene = ({ containerRef, onBuildingClick }: UseCitySceneProps) => {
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
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 50, 200);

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
    camera.position.set(25, 35, 25); // 4x4 도로 그리드에 맞춰 조정
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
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

    // Ground
    // ⚙️ 바닥 크기 조정: 도시 맵 크기에 맞춰 설정 (현재 블록 범위: -18 ~ 18)
    const groundGeometry = new THREE.PlaneGeometry(80, 80);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // Controls
    // ⚙️ 줌 거리 조정: 사용자가 얼마나 가까이/멀리 볼 수 있는지 제한
    // - minDistance: 최소 줌인 거리 (작을수록 더 가까이)
    // - maxDistance: 최대 줌아웃 거리 (클수록 더 멀리)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 10; // 최소 줌인 거리
    controls.maxDistance = 60; // 4x4 도로 그리드를 위한 최대 줌아웃 거리
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.target.set(0, 0, 0);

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
    const totalItems =
      buildings.length + roads.length + trees.length + vehicles.length + streetLights.length;
    let loadedItems = 0;

    setLoadingProgress({ loaded: 0, total: totalItems, percentage: 0 });

    const updateProgress = () => {
      loadedItems++;
      const percentage = Math.round((loadedItems / totalItems) * 100);
      setLoadingProgress({ loaded: loadedItems, total: totalItems, percentage });
    };

    const loadPromises: Promise<void>[] = [];

    // Load buildings
    buildings.forEach((building) => {
      const promise = new Promise<void>((resolve, reject) => {
        loader.load(
          building.modelPath,
          (gltf) => {
            const model = gltf.scene;
            model.position.set(...building.position);
            model.rotation.set(...building.rotation);
            model.scale.set(...building.scale);
            model.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                if (building.clickable) {
                  child.userData.building = building;
                  buildingMeshesRef.current.set(child, building);
                }
              }
            });
            scene.add(model);
            updateProgress();
            resolve();
          },
          undefined,
          (err) => {
            console.error(`Failed to load building: ${building.modelPath}`, err);
            updateProgress();
            resolve(); // Continue even if one fails
          }
        );
      });
      loadPromises.push(promise);
    });

    // Load roads
    roads.forEach((road) => {
      const promise = new Promise<void>((resolve) => {
        loader.load(
          road.modelPath,
          (gltf) => {
            const model = gltf.scene;
            model.position.set(...road.position);
            model.rotation.set(...road.rotation);
            model.scale.set(...road.scale);
            model.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.receiveShadow = true;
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
      loadPromises.push(promise);
    });

    // Load trees
    trees.forEach((tree) => {
      const promise = new Promise<void>((resolve) => {
        loader.load(
          tree.modelPath,
          (gltf) => {
            const model = gltf.scene;
            model.position.set(...tree.position);
            model.rotation.set(...tree.rotation);
            model.scale.set(...tree.scale);
            model.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.castShadow = true;
                child.receiveShadow = true;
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
      loadPromises.push(promise);
    });

    // Load vehicles
    vehicles.forEach((vehicle) => {
      const promise = new Promise<void>((resolve) => {
        loader.load(
          vehicle.modelPath,
          (gltf) => {
            const model = gltf.scene;
            model.position.set(...vehicle.position);
            model.rotation.set(...vehicle.rotation);
            model.scale.set(...vehicle.scale);
            model.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.castShadow = true;
                child.receiveShadow = true;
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
      loadPromises.push(promise);
    });

    // Load street lights
    streetLights.forEach((light) => {
      const promise = new Promise<void>((resolve) => {
        loader.load(
          light.modelPath,
          (gltf) => {
            const model = gltf.scene;
            model.position.set(...light.position);
            model.rotation.set(...light.rotation);
            model.scale.set(...light.scale);
            model.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.castShadow = true;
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
      loadPromises.push(promise);
    });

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

  return {
    isLoading,
    loadingProgress,
    hoveredBuilding,
    error,
    scene: sceneRef.current,
    camera: cameraRef.current,
    renderer: rendererRef.current,
  };
};
