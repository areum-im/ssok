import * as THREE from "three";
import { calculateInnerPolygon } from "../../utils/geometryUtils";

export interface FloorGeometryOptions {
  floorPoints: [number, number][];
  wallThickness: number;
  diffuseTexture: THREE.Texture;
  normalTexture: THREE.Texture;
}

export interface FloorGeometryResult {
  mesh: THREE.Mesh;
  roomBoundaries: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
}

/**
 * Create floor geometry with proper inset to match wall inner faces
 *
 * The floor is created by shrinking the floorPoints inward by wallThickness/2
 * using miter length calculation for accurate corner positioning.
 *
 * @param options - Floor geometry creation options
 * @returns Floor mesh and room boundaries
 */
export function createFloorGeometry(
  options: FloorGeometryOptions
): FloorGeometryResult {
  const { floorPoints, wallThickness, diffuseTexture, normalTexture } = options;

  console.log(`🏗️ [바닥 생성] floorPoints:`, floorPoints);

  // Calculate inner polygon points (shrunk inward by wallThickness/2)
  const shrinkAmount = wallThickness / 2;
  const innerPoints = calculateInnerPolygon(floorPoints, shrinkAmount);

  // Create floor shape
  const floorShape = new THREE.Shape();
  innerPoints.forEach((point, index) => {
    console.log(
      `  점 ${index + 1}: (${point[0].toFixed(2)}, ${point[1].toFixed(2)})`
    );
    if (index === 0) {
      floorShape.moveTo(point[0], point[1]);
    } else {
      floorShape.lineTo(point[0], point[1]);
    }
  });

  // Create geometry from shape
  const floorGeometry = new THREE.ShapeGeometry(floorShape);

  // ShapeGeometry doesn't auto-generate UV coordinates, so add them manually
  const positions = floorGeometry.attributes.position;
  const uvs: number[] = [];

  // Calculate bounding box for UV normalization
  floorGeometry.computeBoundingBox();
  const bbox = floorGeometry.boundingBox!;
  const width = bbox.max.x - bbox.min.x;
  const height = bbox.max.y - bbox.min.y;

  // Calculate UV coordinates for each vertex (normalized to 0-1 range)
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    uvs.push((x - bbox.min.x) / width, (y - bbox.min.y) / height);
  }

  floorGeometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));

  // Create material
  const floorMaterial = new THREE.MeshStandardMaterial({
    map: diffuseTexture,
    normalMap: normalTexture,
    roughness: 0.8,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  // Create mesh
  const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
  floorMesh.rotation.x = Math.PI / 2; // Rotate to XZ plane
  floorMesh.receiveShadow = true;

  // Calculate room boundaries from original floorPoints
  const xCoords = floorPoints.map((p) => p[0]);
  const zCoords = floorPoints.map((p) => p[1]);
  const roomBoundaries = {
    minX: Math.min(...xCoords),
    maxX: Math.max(...xCoords),
    minZ: Math.min(...zCoords),
    maxZ: Math.max(...zCoords),
  };

  console.log("🏠 [바닥 생성] roomBoundaries 계산 완료:", roomBoundaries);

  return {
    mesh: floorMesh,
    roomBoundaries,
  };
}
