import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const LayoutViewer: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const mountRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<any>(null);

  useEffect(() => {
    if (!id) return;

    const fetchLayout = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:5000/layout/${id}`);
        const data = await res.json();
        setLayout(data);
      } catch (err) {
        console.error(err);
        alert("레이아웃 불러오기 실패");
      }
    };

    fetchLayout();
  }, [id]);

  useEffect(() => {
    if (!layout || !mountRef.current) return;

    const mount = mountRef.current;

    // 씬, 카메라, 렌더러
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      mount.clientWidth / mount.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 1.6, 0); // 사람 눈높이

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    // 컨트롤
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;

    // 조명
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    // 파노라마 구
    if (layout.thumbnailImage) {
      const textureLoader = new THREE.TextureLoader();
      textureLoader.load(layout.thumbnailImage, (texture) => {
        const sphereGeo = new THREE.SphereGeometry(50, 64, 64);
        const sphereMat = new THREE.MeshBasicMaterial({
          map: texture,
          side: THREE.BackSide, // 안쪽에서 봐야함
        });
        const sphere = new THREE.Mesh(sphereGeo, sphereMat);
        scene.add(sphere);
      });
    }

    // layoutData에 있는 오브젝트 표시
    if (layout.layoutData && Array.isArray(layout.layoutData)) {
      layout.layoutData.forEach((obj: any) => {
        const geom = new THREE.BoxGeometry(
          obj.scale?.x || 1,
          obj.scale?.y || 1,
          obj.scale?.z || 1
        );
        const mat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.set(
          obj.position?.x || 0,
          obj.position?.y || 0,
          obj.position?.z || 0
        );
        scene.add(mesh);
      });
    }

    // 애니메이션
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // 언마운트 시 정리
    return () => {
      mount.removeChild(renderer.domElement);
    };
  }, [layout]);

  return (
    <div style={{ height: "100vh", width: "100%" }} ref={mountRef}>
      {!layout && <p>레이아웃 로딩 중...</p>}
    </div>
  );
};

export default LayoutViewer;
