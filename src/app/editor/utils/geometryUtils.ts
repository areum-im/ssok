/**
 * Geometry utility functions for floor and wall creation
 */

/**
 * Calculate the signed area of a polygon (Shoelace formula)
 * Positive = CCW (Counter-Clockwise)
 * Negative = CW (Clockwise)
 */
export function calculateSignedArea(points: [number, number][]): number {
  let signedArea = 0;
  const n = points.length;

  for (let i = 0; i < n; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    signedArea += p1[0] * p2[1] - p2[0] * p1[1];
  }

  return signedArea;
}

/**
 * Calculate inner polygon points by shrinking each edge inward by shrinkAmount
 * Uses miter length calculation for accurate corner positioning
 *
 * @param points - Original polygon points
 * @param shrinkAmount - Distance to shrink inward (e.g., wallThickness / 2)
 * @returns Array of inner points
 */
export function calculateInnerPolygon(
  points: [number, number][],
  shrinkAmount: number
): [number, number][] {
  const n = points.length;
  const isCCW = calculateSignedArea(points) > 0;
  const innerPoints: [number, number][] = [];

  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const curr = points[i];
    const next = points[(i + 1) % n];

    // Calculate normal vector of previous edge (prev → curr)
    const dx1 = curr[0] - prev[0];
    const dz1 = curr[1] - prev[1];
    const len1 = Math.sqrt(dx1 * dx1 + dz1 * dz1);
    let norm1_x = -dz1 / len1; // Normal: 90° rotation
    let norm1_z = dx1 / len1;

    // Calculate normal vector of next edge (curr → next)
    const dx2 = next[0] - curr[0];
    const dz2 = next[1] - curr[1];
    const len2 = Math.sqrt(dx2 * dx2 + dz2 * dz2);
    let norm2_x = -dz2 / len2;
    let norm2_z = dx2 / len2;

    // If CCW, normals point outward, so flip them inward
    if (isCCW) {
      norm1_x = -norm1_x;
      norm1_z = -norm1_z;
      norm2_x = -norm2_x;
      norm2_z = -norm2_z;
    }

    // Average of two normal vectors (inward direction)
    let avg_x = (norm1_x + norm2_x) / 2;
    let avg_z = (norm1_z + norm2_z) / 2;
    const avg_len = Math.sqrt(avg_x * avg_x + avg_z * avg_z);

    // Miter length calculation: adjust distance based on corner angle
    // dot product of norm1 and average direction to find angle
    const dot = (norm1_x * avg_x + norm1_z * avg_z) / avg_len;
    const miterLength = shrinkAmount / dot; // shrinkAmount / cos(angle)

    // Normalize direction
    avg_x /= avg_len;
    avg_z /= avg_len;

    // Move by miter length
    const innerX = curr[0] + avg_x * miterLength;
    const innerZ = curr[1] + avg_z * miterLength;

    innerPoints.push([innerX, innerZ]);
  }

  return innerPoints;
}

/**
 * Calculate wall normal vector for a wall segment
 * The normal points perpendicular to the wall
 *
 * @param from - Start point of wall
 * @param to - End point of wall
 * @returns Normalized normal vector {x, z}
 */
export function calculateWallNormal(
  from: [number, number],
  to: [number, number]
): { x: number; z: number } {
  const [x1, z1] = from;
  const [x2, z2] = to;
  const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(z2 - z1, 2));

  return {
    x: -(z2 - z1) / length, // Perpendicular to wall direction
    z: (x2 - x1) / length,
  };
}

/**
 * Calculate center point and angle for a wall segment
 *
 * @param from - Start point of wall
 * @param to - End point of wall
 * @returns Object with centerX, centerZ, angle, and length
 */
export function calculateWallTransform(
  from: [number, number],
  to: [number, number]
): {
  centerX: number;
  centerZ: number;
  angle: number;
  length: number;
} {
  const [x1, z1] = from;
  const [x2, z2] = to;

  const centerX = (x1 + x2) / 2;
  const centerZ = (z1 + z2) / 2;
  const angle = Math.atan2(z2 - z1, x2 - x1);
  const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(z2 - z1, 2));

  return { centerX, centerZ, angle, length };
}
