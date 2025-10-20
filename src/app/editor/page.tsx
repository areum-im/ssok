'use client';
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import Image from 'next/image';
import Link from 'next/link';
import EditorToolbar from './components/EditorToolbar';
import ObjectLibrary from './components/ObjectLibrary';
import ThreeDCanvas from './components/ThreeDCanvas';

export default function EditorPage() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mountRef.current) {
      // 1. Scene, Camera, Renderer 설정
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 1000);
      const renderer = new THREE.WebGLRenderer();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
      mountRef.current.appendChild(renderer.domElement);

      // 2. 간단한 큐브 추가 (개념 증명)
      const geometry = new THREE.BoxGeometry(1, 1, 1);
      const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
      const cube = new THREE.Mesh(geometry, material);
      scene.add(cube);

      // 3. 렌더링 루프
      const animate = () => {
        requestAnimationFrame(animate);
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
        renderer.render(scene, camera);
      };
      animate();

      // 4. 창 크기 변경 시 렌더러 및 카메라 업데이트
      const handleResize = () => {
        if (mountRef.current) {
          camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
        }
      };
      window.addEventListener('resize', handleResize);

      // 5. 클린업 함수
      return () => {
        window.removeEventListener('resize', handleResize);
        mountRef.current?.removeChild(renderer.domElement);
      };
    }
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background-dark text-white">
      <EditorToolbar />
      <div className="flex flex-1 overflow-hidden">
        <ObjectLibrary />
        <ThreeDCanvas mountRef={mountRef} />
      </div>
    </div>
  );
}
