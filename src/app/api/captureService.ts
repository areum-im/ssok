// src/app/api/captureService.ts
import { api } from "./authConfig";

/**
 * 2D 평면도와 3D 뷰 캡처 이미지 데이터를 백엔드에 전송하여 저장합니다.
 * @param layoutId - 이 캡처들이 속한 레이아웃의 고유 ID
 * @param imageData2d - 2D 평면도 이미지의 Base64 데이터 URL
 * @param imageData3d - 3D 뷰 이미지의 Base64 데이터 URL
 * @returns Promise<any> - API 응답 데이터
 */
export const saveCaptures = async (layoutId: string, imageData2d: string, imageData3d: string) => {
  // [백엔드 연동] TODO: 백엔드에서 다음 형식의 DTO를 기대합니다.
  // public class CaptureSaveRequest {
  //   private String layoutId;
  //   private String imageData2d; // Base64 평면도 데이터 URL
  //   private String imageData3d; // Base64 3D 뷰 데이터 URL
  // }
  const payload = {
    layoutId,
    imageData2d,
    imageData3d,
  };

  try {
    // [백엔드 연동] TODO: 백엔드에 POST /api/v1/captures 엔드포인트 구현이 필요합니다.
    const response = await api.post("/captures", payload);
    return response.data;
  } catch (error) {
    console.error("캡처 저장 실패:", error);
    throw error;
  }
};
