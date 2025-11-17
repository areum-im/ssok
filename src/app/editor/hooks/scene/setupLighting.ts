import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

export interface LightingOptions {
  scene: THREE.Scene;
  isMobile: boolean;
}

/**
 * Setup lighting system for the 3D scene
 *
 * Creates a multi-light setup:
 * 1. Ambient light - Soft overall illumination
 * 2. Main light - Primary directional light with shadows (sun)
 * 3. Fill light - Secondary light from opposite side
 * 4. Rim light - Backlight for edge highlights
 *
 * Also loads HDR environment map for realistic reflections.
 *
 * @param options - Lighting setup options
 */
export function setupLighting(options: LightingOptions): void {
  const { scene, isMobile } = options;

  // Set background color (isometric style: solid color)
  scene.background = new THREE.Color(0xb8d4e8); // Light sky blue

  // Load HDR environment map (for reflections only, background is solid color)
  const rgbeLoader = new RGBELoader();
  rgbeLoader.load("/textures/hdri/studio_small_1k.hdr", (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = texture; // Use for environmental reflections only
    console.log("✅ HDR 환경맵 로드 완료");
  });

  // 1. Ambient light (soft overall illumination)
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  // 2. Main light (sun-like directional light from above)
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

  // 3. Fill light (soft side light from opposite side)
  const fillLight = new THREE.DirectionalLight(0xe6f2ff, 0.5);
  fillLight.position.set(-5, 5, -5);
  scene.add(fillLight);

  // 4. Rim light (backlight for edge highlights)
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.3);
  rimLight.position.set(0, 3, -10);
  scene.add(rimLight);

  console.log("💡 조명 시스템 설정 완료");
}
