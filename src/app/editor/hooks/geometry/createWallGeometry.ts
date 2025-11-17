import * as THREE from "three";
import { calculateWallTransform, calculateWallNormal } from "../../utils/geometryUtils";

export interface WallGeometryOptions {
  from: [number, number];
  to: [number, number];
  wallHeight: number;
  wallThickness: number;
  wallMaterial: THREE.Material;
}

/**
 * Create a single wall mesh between two points
 *
 * The wall is positioned at the center line between from and to points.
 * Wall normal vector is stored in userData for dynamic transparency calculations.
 *
 * @param options - Wall geometry creation options
 * @returns Wall mesh or null if length is 0
 */
export function createWallMesh(
  options: WallGeometryOptions
): THREE.Mesh | null {
  const { from, to, wallHeight, wallThickness, wallMaterial } = options;

  // Calculate wall transform (center, angle, length)
  const { centerX, centerZ, angle, length } = calculateWallTransform(from, to);

  // Skip if wall has no length
  if (length === 0) return null;

  // Calculate wall normal vector
  const wallNormal = calculateWallNormal(from, to);
  const wallNormalVec = new THREE.Vector3(wallNormal.x, 0, wallNormal.z);

  // Create wall geometry (box)
  const wallGeometry = new THREE.BoxGeometry(
    length, // Wall length = distance between points
    wallHeight,
    wallThickness
  );

  // Clone material for per-wall transparency control
  const wallMeshMaterial = wallMaterial.clone();
  (wallMeshMaterial as THREE.MeshStandardMaterial).transparent = true;
  (wallMeshMaterial as THREE.MeshStandardMaterial).opacity = 1.0;

  // Create mesh
  const wallMesh = new THREE.Mesh(wallGeometry, wallMeshMaterial);

  // Position wall at center of from-to line
  wallMesh.position.set(centerX, wallHeight / 2, centerZ);
  wallMesh.rotation.y = angle;
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;

  // Store wall normal in userData for dynamic transparency
  wallMesh.userData.wallNormal = wallNormalVec;

  return wallMesh;
}

export interface CreateWallsOptions {
  floorPoints: [number, number][];
  interiorWalls?: { from: [number, number]; to: [number, number] }[];
  wallHeight: number;
  wallThickness: number;
  wallMaterial: THREE.Material;
}

export interface CreateWallsResult {
  meshes: THREE.Mesh[];
}

/**
 * Create all walls (exterior and interior) for a room layout
 *
 * @param options - Walls creation options
 * @returns Array of wall meshes
 */
export function createWalls(options: CreateWallsOptions): CreateWallsResult {
  const { floorPoints, interiorWalls, wallHeight, wallThickness, wallMaterial } = options;

  const meshes: THREE.Mesh[] = [];

  // Create exterior walls
  console.log(`🧱 [벽 생성] 외벽 생성 시작 (벽 두께: ${wallThickness}m)`);
  for (let i = 0; i < floorPoints.length; i++) {
    const from = floorPoints[i];
    const to = floorPoints[(i + 1) % floorPoints.length];

    console.log(
      `  벽 ${i + 1}: (${from[0].toFixed(2)}, ${from[1].toFixed(2)}) → (${to[0].toFixed(2)}, ${to[1].toFixed(2)})`
    );

    const wallMesh = createWallMesh({
      from,
      to,
      wallHeight,
      wallThickness,
      wallMaterial,
    });

    if (wallMesh) {
      meshes.push(wallMesh);
    }
  }

  // Create interior walls
  if (interiorWalls) {
    console.log(`🧱 [벽 생성] 내벽 생성 시작`);
    interiorWalls.forEach((wall, index) => {
      console.log(
        `  내벽 ${index + 1}: (${wall.from[0].toFixed(2)}, ${wall.from[1].toFixed(2)}) → (${wall.to[0].toFixed(2)}, ${wall.to[1].toFixed(2)})`
      );

      const wallMesh = createWallMesh({
        from: wall.from,
        to: wall.to,
        wallHeight,
        wallThickness,
        wallMaterial,
      });

      if (wallMesh) {
        meshes.push(wallMesh);
      }
    });
  }

  return { meshes };
}
