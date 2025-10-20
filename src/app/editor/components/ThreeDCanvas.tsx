"use client";

import React, { useRef, useEffect } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// [ 1. props 타입을 정의합니다 ]
// EditorPage에서 정의한 SceneObject 타입을 그대로 사용하거나, 여기서 다시 정의할 수 있습니다.
interface SceneObject {
  id: number;
  position?: { x: number; y: number; z: number };
  rotation?: { x: number; y: number; z: number };
  scale?: { x: number; y: number; z: number };
}

interface ThreeDCanvasProps {
  objects: SceneObject[];
  selectedObjectId: number | null;
  onSelectObject: (id: number | null) => void;
}

export default function ThreeDCanvas({
  objects,
  selectedObjectId,
  onSelectObject,
}: ThreeDCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  // [ 2. 씬에 추가된 THREE 객체들을 추적하기 위한 ref를 추가합니다. ]
  // 이것은 씬을 정리할 때 필요합니다.
  const sceneRef = useRef(new THREE.Scene());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const meshesRef = useRef<Map<number, THREE.Mesh>>(new Map());

  // 레이캐스터와 마우스 위치를 저장할 ref 추가
  // const raycasterRef = useRef(new THREE.Raycaster());
  // const mouseRef = useRef(new THREE.Vector2());

  // [ 3. useEffect를 두 개로 분리합니다: 초기 설정용, 업데이트용 ]

  // 초기설정용
  useEffect(() => {
    if (!mountRef.current || rendererRef.current) return;

    const currentMount = mountRef.current; // 클린업 함수에서 참조할 수 있도록 변수에 저장
    const scene = sceneRef.current;
    scene.background = new THREE.Color(0x1a1a1a);

    const camera = new THREE.PerspectiveCamera(
      75,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 10;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    rendererRef.current = renderer;
    currentMount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    // room 설정
    const roomSize = { width: 10, height: 4, depth: 10 };

    // 방 만들기
    const roomGeometry = new THREE.BoxGeometry(
      roomSize.width,
      roomSize.height,
      roomSize.depth
    );
    const roomMaterial = new THREE.MeshStandardMaterial({
      color: "#c7c7c7", // 벽 색상
      side: THREE.BackSide,
    });
    const room = new THREE.Mesh(roomGeometry, roomMaterial);
    room.position.y = roomSize.height / 2 - 0.01; // 방의 바닥이 y=0에 오도록 위치 조정
    scene.add(room);

    // 바닥 격자 추가
    const gridHelper = new THREE.GridHelper(
      roomSize.width,
      roomSize.width,
      0x888888,
      0x444444
    ); // 격자 선 색상 추가
    scene.add(gridHelper);

    // 카메라 위치 및 컨트롤 타겟 조정
    if (cameraRef.current) {
      cameraRef.current.position.set(0, 2, 7); // 방을 잘 볼 수 있는 위치로 조정
      controls.target.set(0, 0, 0); // 카메라가 항상 씬의 중심을 보도록 설정
    }

    // 마우스 클릭 이벤트
    const handleMouseClick = (event: MouseEvent) => {
      if (!cameraRef.current) return;

      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();
      const rect = currentMount.getBoundingClientRect();

      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, cameraRef.current);

      // Raycaster는 '배열'을 인자로 받으므로, Map의 value들로 임시 배열을 만들어 전달합니다.
      const meshesForRaycast = Array.from(meshesRef.current.values());
      const intersects = raycaster.intersectObjects(meshesForRaycast);

      if (intersects.length > 0) {
        onSelectObject(intersects[0].object.userData.id);
      } else {
        onSelectObject(null);
      }
    };
    currentMount.addEventListener("click", handleMouseClick);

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

    //클린업 함수
    return () => {
      window.removeEventListener("resize", handleResize);
      currentMount.removeEventListener("click", handleMouseClick);
      if (renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      controls.dispose();
    };
  }, [onSelectObject]);

  // useEffect for updating scene based on props (runs when `objects` changes)
  useEffect(() => {
    const scene = sceneRef.current;
    const objectIds = new Set(objects.map((obj) => obj.id));

    //씬에서 제거할 메쉬 찾기
    meshesRef.current.forEach((mesh, id) => {
      if (!objectIds.has(id)) {
        scene.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
        meshesRef.current.delete(id); // 이제 Map의 .delete()가 정상 동작합니다.
      }
    });

    objects.forEach((obj) => {
      if (!meshesRef.current.has(obj.id)) {
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshStandardMaterial({
          color: obj.id === selectedObjectId ? "#ff0000" : "#00ff00",
        });
        const newMesh = new THREE.Mesh(geometry, material);

        // --- 여기부터가 교체된 부분입니다 ---
        if (obj.position) {
          // 부모(page.tsx)가 정해준 x, z 위치를 사용하고,
          // y(높이)는 큐브 높이(1)의 절반인 0.5로 설정해서 바닥에 놓습니다.
          newMesh.position.set(obj.position.x, 0.5, obj.position.z);
        }
        // rotation과 scale은 그대로 props 값을 사용합니다.
        if (obj.rotation) {
          newMesh.rotation.set(obj.rotation.x, obj.rotation.y, obj.rotation.z);
        }
        if (obj.scale) {
          newMesh.scale.set(obj.scale.x, obj.scale.y, obj.scale.z);
        }

        newMesh.userData = { id: obj.id };

        scene.add(newMesh);
        meshesRef.current.set(obj.id, newMesh);
      }
    });
  }, [objects, selectedObjectId]); // selectedObjectId도 의존성에 추가

  useEffect(() => {
    meshesRef.current.forEach((mesh, id) => {
      const material = mesh.material as THREE.MeshStandardMaterial;
      const isSelected = id === selectedObjectId;
      // 선택 여부에 따라 색상만 변경합니다.
      material.color.set(isSelected ? "#ff0000" : "#00ff00");
    });
  }, [selectedObjectId]);

  useEffect(() => {
    // 이미 존재하는 메쉬들의 색상만 업데이트
    meshesRef.current.forEach((mesh, id) => {
      const material = mesh.material as THREE.MeshStandardMaterial;
      material.color.set(id === selectedObjectId ? "#ff0000" : "#00ff00");
    });
  }, [selectedObjectId]);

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
