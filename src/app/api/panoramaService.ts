/**
 * Panorama processing service
 * Handles uploading panorama images to backend and receiving HorizonNet processed results
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export interface HorizonNetResult {
  z0: number;
  z1: number;
  uv: number[][];
}

/**
 * Upload panorama image to backend for HorizonNet processing
 *
 * @param file - Panorama image file (360° image)
 * @returns HorizonNet processing result with z0, z1, and UV coordinates
 */
export async function uploadPanorama(file: File): Promise<HorizonNetResult> {
  const formData = new FormData();
  formData.append("file", file);

  // Next.js 내부 API 라우트 호출 (상대 경로 사용)
  const response = await fetch(`/api/process-panorama`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "파노라마 처리 실패" }));
    throw new Error(error.message || "파노라마 처리 중 오류가 발생했습니다.");
  }

  const data = await response.json();

  // Validate response structure
  if (!data.z0 || !data.z1 || !data.uv) {
    throw new Error("백엔드 응답 형식이 올바르지 않습니다. (z0, z1, uv 필드가 필요합니다)");
  }

  return data;
}

/**
 * Validate HorizonNet JSON data structure
 *
 * @param data - Data to validate
 * @returns True if valid, throws error otherwise
 */
export function validateHorizonNetData(data: any): data is HorizonNetResult {
  if (typeof data !== "object" || data === null) {
    throw new Error("데이터가 객체 형식이 아닙니다.");
  }

  if (typeof data.z0 !== "number") {
    throw new Error("z0 값이 숫자가 아닙니다.");
  }

  if (typeof data.z1 !== "number") {
    throw new Error("z1 값이 숫자가 아닙니다.");
  }

  if (!Array.isArray(data.uv)) {
    throw new Error("uv 값이 배열이 아닙니다.");
  }

  // Validate UV coordinates structure
  for (const point of data.uv) {
    if (!Array.isArray(point) || point.length !== 2) {
      throw new Error("uv 좌표 형식이 올바르지 않습니다. [[u, v], ...] 형식이어야 합니다.");
    }
    if (typeof point[0] !== "number" || typeof point[1] !== "number") {
      throw new Error("uv 좌표 값이 숫자가 아닙니다.");
    }
  }

  return true;
}
