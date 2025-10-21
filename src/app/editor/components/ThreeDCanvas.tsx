"use client";

import React, { useRef, useEffect } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/Addons.js";

// [ 1. props 타입을 정의합니다 ]
// EditorPage에서 정의한 SceneObject 타입을 그대로 사용하거나, 여기서 다시 정의할 수 있습니다.
interface SceneObject {
  id: number;
  modelId: string;
  position?: { x: number; y: number; z: number };
  rotation?: { x: number; y: number; z: number };
  scale?: { x: number; y: number; z: number };
}

interface ThreeDCanvasProps {
  objects: SceneObject[];
  selectedObjectId: number | null;
  onSelectObject: (id: number | null) => void;
  onObjectMove: (
    id: number,
    position: { x: number; y: number; z: number }
  ) => void;
}

// [추가!] 가구 높이를 수동으로 미세 조정하기 위한 값입니다. (양수: 아래로, 음수: 위로)
const FURNITURE_Y_OFFSET = 0.28;

export default function ThreeDCanvas({
  objects,
  selectedObjectId,
  onSelectObject,
  onObjectMove,
}: ThreeDCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef(new THREE.Scene());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const meshesRef = useRef<Map<number, THREE.Object3D>>(new Map());
  const loaderRef = useRef<GLTFLoader | null>(null);
  const floorYRef = useRef(0); // [추가] 바닥 높이를 저장할 ref

  const controlsRef = useRef<OrbitControls | null>(null);
  const draggedObjectRef = useRef<THREE.Object3D | null>(null);
  const dragOffsetRef = useRef(new THREE.Vector3()); // [추가!] 드래그 시작 시의 오프셋을 저장할 변수
  const planeRef = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));

  // 초기 설정 (Scene, Camera, Renderer, Lights 등) - 이 useEffect는 한 번만 실행됩니다.
  useEffect(() => {
    if (!mountRef.current) return;
    const currentMount = mountRef.current;
    const scene = sceneRef.current;
    scene.background = new THREE.Color(0x1a1a1a);

    if (!loaderRef.current) {
      loaderRef.current = new GLTFLoader();
    }
    const loader = loaderRef.current;

    const camera = new THREE.PerspectiveCamera(
      75,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      1000
    );
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    rendererRef.current = renderer;
    currentMount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    loader.load("/models/room.glb", (gltf) => {
      const room = gltf.scene;
      scene.add(room);

      // [수정!] 모델의 바닥을 y=0에 맞추도록 자동으로 높이를 조절합니다.
      const box = new THREE.Box3().setFromObject(room);
      const verticalOffset = -box.min.y;
      room.position.y = verticalOffset;
      floorYRef.current = verticalOffset; // [추가] 계산된 바닥 높이를 저장
    });

    const gridHelper = new THREE.GridHelper(10, 10, 0x888888, 0x444444);
    scene.add(gridHelper);

    camera.position.set(0, 5, 8);
    controls.target.set(0, 0, 0);

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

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

    return () => {
      window.removeEventListener("resize", handleResize);
      currentMount.removeChild(renderer.domElement);
    };
  }, []); // 의존성 배열이 비어 있으므로, 컴포넌트가 마운트될 때 한 번만 실행됩니다.

  // 이벤트 리스너 관리 (Raycasting, Pointer Events) - 이 useEffect는 콜백 함수가 변경될 때마다 실행됩니다.
  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount || !cameraRef.current) return;

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const intersectionPoint = new THREE.Vector3(); // [수정!] 재사용을 위해 밖으로 뺌

    const findTopLevelParent = (
      object: THREE.Object3D
    ): THREE.Object3D | null => {
      let current = object;
      while (current.parent && current.parent.type !== "Scene") {
        current = current.parent;
      }
      return current.userData.id ? current : null;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!cameraRef.current) return;

      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, cameraRef.current);
      const intersects = raycaster.intersectObjects(
        Array.from(meshesRef.current.values()),
        true
      );

      console.log("Pointer Down! Intersects:", intersects.length);

      if (intersects.length > 0) {
        const topLevelParent = findTopLevelParent(intersects[0].object);
        if (topLevelParent) {
          console.log("Object Picked:", topLevelParent);
          onSelectObject(topLevelParent.userData.id);
          draggedObjectRef.current = topLevelParent;
          if (controlsRef.current) controlsRef.current.enabled = false;

          // [수정!] 드래그 시작 시 오프셋 계산
          if (
            raycaster.ray.intersectPlane(planeRef.current, intersectionPoint)
          ) {
            dragOffsetRef.current.subVectors(
              topLevelParent.position,
              intersectionPoint
            );
          }
        }
      } else {
        onSelectObject(null);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (draggedObjectRef.current && cameraRef.current) {
        const rect = currentMount.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, cameraRef.current);

        if (raycaster.ray.intersectPlane(planeRef.current, intersectionPoint)) {
          // [수정!] 오프셋을 적용하여 위치 계산
          const newPosition = intersectionPoint.add(dragOffsetRef.current);
          draggedObjectRef.current.position.set(
            newPosition.x,
            floorYRef.current - FURNITURE_Y_OFFSET, // [수정] y는 계산된 바닥 높이 + 수동 오프셋으로 고정
            newPosition.z
          );
        }
      }
    };

    const onPointerUp = () => {
      if (draggedObjectRef.current && draggedObjectRef.current.userData.id) {
        const finalPosition = draggedObjectRef.current.position;
        onObjectMove(draggedObjectRef.current.userData.id, {
          x: finalPosition.x,
          y: finalPosition.y,
          z: finalPosition.z,
        });
      }
      draggedObjectRef.current = null;
      if (controlsRef.current) controlsRef.current.enabled = true;
    };

    currentMount.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);

    return () => {
      currentMount.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
    };
  }, [onSelectObject, onObjectMove]); // onSelectObject 또는 onObjectMove가 변경될 때마다 이 effect가 다시 실행됩니다.

  // 객체 목록 변경시 실행 (메쉬 추가/삭제 담당)
  useEffect(() => {
    if (!loaderRef.current) return;
    const loader = loaderRef.current;
    const scene = sceneRef.current;
    const objectIds = new Set(objects.map((obj) => obj.id));

    //씬에서 제거할 메쉬 찾기
    meshesRef.current.forEach((mesh, id) => {
      if (!objectIds.has(id)) {
        // [수정!] 연관된 헬퍼(노란 박스)도 함께 제거합니다.
        if (mesh.userData.helper) {
          scene.remove(mesh.userData.helper);
        }
        scene.remove(mesh);
        meshesRef.current.delete(id);
      }
    });

    // 역할: 객체를 추가하거나, 드래그 중이 아닐 때만 위치를 업데이트합니다.
    objects.forEach((obj) => {
      const existingObject = meshesRef.current.get(obj.id);

      if (existingObject) {
        // 객체가 이미 존재한다면 위치만 업데이트합니다.

        // [핵심 로직!] 현재 드래그 중인 객체의 id와 이 객체의 id가 같다면,
        // 사용자가 직접 움직이고 있으므로 상태 업데이트를 건너뜁니다.
        if (draggedObjectRef.current?.userData.id === obj.id) {
          return;
        }

        // 드래그 중이 아닐 때만, 부모에게 받은 위치(obj.position)를 반영합니다.
        if (obj.position) {
          existingObject.position.set(
            obj.position.x,
            floorYRef.current - FURNITURE_Y_OFFSET, // [수정] y 위치를 항상 바닥 높이 + 수동 오프셋으로 설정
            obj.position.z
          );
          // [수정!] 모델이 움직일 때 헬퍼도 함께 업데이트합니다.
          if (existingObject.userData.helper) {
            existingObject.userData.helper.box.setFromObject(existingObject);
          }
        }
      } else {
        // 객체가 존재하지 않는다면 새로 추가합니다. (기존 추가 로직과 동일)
        const modelPath = `/models/${obj.modelId}.glb`;
        loader.load(modelPath, (gltf) => {
          const newModel = gltf.scene;
          if (obj.position) {
            newModel.position.set(
              obj.position.x,
              floorYRef.current - FURNITURE_Y_OFFSET,
              obj.position.z
            ); // [수정] y 위치를 바닥 높이 + 수동 오프셋으로 설정
          }

          // 이 모델이 실제로 차지하는 공간(Bounding Box)을 계산합니다.
          const box = new THREE.Box3().setFromObject(newModel);
          // 계산된 공간을 노란색 선으로 화면에 보여주는 도우미를 만듭니다.
          const helper = new THREE.Box3Helper(box, 0xffff00); // 0xffff00은 노란색
          scene.add(helper); // 씬에 디버깅 선을 추가합니다.

          // [수정!] 모델의 userData에 id와 helper를 모두 저장합니다.
          newModel.userData = { id: obj.id, helper: helper };

          scene.add(newModel);
          meshesRef.current.set(obj.id, newModel);
        });
      }
    });
  }, [objects]);

  useEffect(() => {
    // 모델 구조때문에 보류
  }, [selectedObjectId]);

  // 3. 선택 변경 useEffect
  useEffect(() => {
    // meshesRef 맵에 있는 모든 3D 객체(Group 또는 Mesh)를 순회합니다.
    meshesRef.current.forEach((object, id) => {
      const isSelected = id === selectedObjectId;
      object.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const material = child.material as THREE.MeshStandardMaterial;
          material.color.set(isSelected ? "#ff0000" : "#cccccc");
        }
      });
    });
  }, [selectedObjectId]); // selectedObjectId가 바뀔 때마다 실행

  return (
    // 이 div가 Three.js 캔버스의 컨테이너가 됩니다.
    <div
      ref={mountRef}
      className="flex-1 bg-gray-800 relative flex items-center justify-center"
    >
      {/* 기존의 오버레이 UI 요소들은 그대로 유지됩니다. */}
      <div className="absolute top-4 left-4 right-4">
        <div className="relative max-w-sm mx-auto">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
            search
          </span>
          <input
            className="w-full bg-white/10 dark:bg-black/30 backdrop-blur-sm text-white placeholder-gray-300 dark:placeholder-gray-400 border border-white/20 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Search in canvas"
            type="text"
          />
        </div>
      </div>
      <div className="absolute bottom-4 right-4 flex flex-col items-end gap-3">
        <div className="flex flex-col rounded-lg bg-white/10 dark:bg-black/30 backdrop-blur-sm overflow-hidden border border-white/20">
          <button className="p-2.5 text-white hover:bg-primary/20 transition-colors">
            <span className="material-symbols-outlined">add</span>
          </button>
          <div className="w-full h-[1px] bg-white/20"></div>
          <button className="p-2.5 text-white hover:bg-primary/20 transition-colors">
            <span className="material-symbols-outlined">remove</span>
          </button>
        </div>
        <button className="p-2.5 rounded-lg bg-white/10 dark:bg-black/30 backdrop-blur-sm text-white hover:bg-primary/20 transition-colors border border-white/20">
          <span className="material-symbols-outlined">navigation</span>
        </button>
      </div>
    </div>
  );
}
