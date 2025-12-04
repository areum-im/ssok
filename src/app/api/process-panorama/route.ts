import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export async function POST(request: NextRequest) {
  console.log("[API] /api/process-panorama 요청 시작");
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      console.error("[API] 파일이 제공되지 않음");
      return NextResponse.json(
        { message: "파일이 제공되지 않았습니다." },
        { status: 400 }
      );
    }

    console.log(`[API] 파일 수신: ${file.name}, 크기: ${file.size}`);

    // FastAPI로 전달할 FormData 생성
    const fastApiFormData = new FormData();
    fastApiFormData.append("file", file);
    fastApiFormData.append("user_id", "temp_user_001"); // TODO: 실제 user_id로 교체
    fastApiFormData.append("description", "AI 파노라마 자동 생성");

    // FastAPI /api/infer-single 호출
    const fastApiUrl = `${API_BASE_URL}/api/infer-single`;
    console.log(`[API] FastAPI 호출 시도: ${fastApiUrl}`);
    
    // 10분(600초) 타임아웃 설정
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 600000);

    try {
      // @ts-ignore - Undici custom dispatcher for extended timeout
      const response = await fetch(fastApiUrl, {
        method: "POST",
        body: fastApiFormData,
        signal: controller.signal,
        cache: 'no-store',
        // @ts-ignore
        dispatcher: new (require('undici').Agent)({
          bodyTimeout: 600000,
          headersTimeout: 600000,
          connectTimeout: 600000,
        })
      });
      clearTimeout(timeoutId);

      console.log(`[API] FastAPI 응답 상태: ${response.status}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "알 수 없는 오류" }));
        console.error("[API] FastAPI 에러:", errorData);
        return NextResponse.json(
          { message: errorData.detail || "HorizonNet 처리 실패" },
          { status: response.status }
        );
      }

      const data = await response.json();
      console.log("[API] FastAPI 데이터 수신 완료 (키):", Object.keys(data));

      // layoutData 필드를 반환 (z0, z1, uv 포함)
      if (data.layoutData) {
        console.log("[API] layoutData 반환 성공");
        return NextResponse.json(data.layoutData);
      } else {
        console.error("[API] layoutData 없음. 전체 데이터:", JSON.stringify(data).substring(0, 200) + "...");
        return NextResponse.json(
          { message: "레이아웃 데이터가 응답에 포함되지 않았습니다." },
          { status: 500 }
        );
      }
    } catch (fetchError: any) {
      clearTimeout(timeoutId);
      if (fetchError.name === 'AbortError') {
        console.error("[API] 요청 시간 초과 (10분)");
        throw new Error("AI 분석 시간이 초과되었습니다 (10분). 서버 로그를 확인해주세요.");
      }
      throw fetchError;
    }
  } catch (error) {
    console.error("[API] Panorama processing error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "파노라마 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
