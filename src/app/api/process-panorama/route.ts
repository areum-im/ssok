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

    // Spring Boot로 전달할 FormData 생성
    const springBootFormData = new FormData();
    springBootFormData.append("file", file);

    // TODO: 실제 userId를 인증 시스템에서 가져와야 합니다.
    // 현재는 임시 사용자 ID를 사용하거나, Spring Boot의 @AuthenticationPrincipal이 처리하도록 합니다.
    // LayoutSaveRequest의 metadata 부분에 필요한 정보를 담습니다.
    const layoutSaveRequestMetadata = {
      name: file.name, // 파일 이름을 레이아웃 이름으로 사용
      description: "AI 파노라마 자동 생성", // 기본 설명
      layoutData: "{}", // 빈 JSON 객체 (AI가 생성하기 전이므로 임시값)
      roomLayoutId: null, // 필요에 따라 클라이언트에서 전달받거나 유추
    };

    // metadata를 JSON Blob으로 변환하여 FormData에 추가 (Content-Type: application/json)
    const metadataBlob = new Blob([JSON.stringify(layoutSaveRequestMetadata)], {
      type: 'application/json'
    });
    springBootFormData.append("metadata", metadataBlob);

    // Spring Boot /api/v1/layouts/upload 호출
    const springBootUrl = `${API_BASE_URL.replace(":8000", ":8080")}/api/v1/layouts/upload`; // Spring Boot URL로 변경
    console.log(`[API] Spring Boot 호출 시도: ${springBootUrl}`);
    
    // 10분(600초) 타임아웃 설정
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 600000);

    try {
      // JWT 토큰을 Next.js API 라우트에서 Spring Boot로 전달 (인증 필요 시)
      const authToken = request.headers.get('Authorization'); // 클라이언트에서 전달받은 토큰
      const headers: HeadersInit = {};
      if (authToken) {
        headers['Authorization'] = authToken;
      }

      // @ts-ignore - Undici custom dispatcher for extended timeout
      const response = await fetch(springBootUrl, {
        method: "POST",
        body: springBootFormData,
        signal: controller.signal,
        cache: 'no-store',
        headers: headers, // 인증 헤더 추가
        // @ts-ignore
        dispatcher: new (require('undici').Agent)({
          bodyTimeout: 600000,
          headersTimeout: 600000,
          connectTimeout: 600000,
        })
      });
      clearTimeout(timeoutId);

      console.log(`[API] Spring Boot 응답 상태: ${response.status}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "알 수 없는 오류" }));
        console.error("[API] Spring Boot 에러:", errorData);
        return NextResponse.json(
          { message: errorData.message || "레이아웃 업로드 및 처리 실패" },
          { status: response.status }
        );
      }

      const data = await response.json();
      console.log("[API] Spring Boot 데이터 수신 완료 (키):", Object.keys(data));

      // ✅ layoutData는 JSON 문자열이므로 파싱 필요
      const layoutData = JSON.parse(data.layoutData);
      console.log("[API] layoutData 파싱 완료:", Object.keys(layoutData));

      // ✅ 프론트엔드가 기대하는 형식으로 변환: { z0, z1, uv }
      const responseData = {
        z0: layoutData.z0,
        z1: layoutData.z1,
        uv: layoutData.uv,
        // 추가 정보도 함께 전달 (옵션)
        id: data.id,
        thumbnailImage: data.thumbnailImage,
      };

      console.log("[API] 프론트엔드 응답 형식으로 변환 완료");
      return NextResponse.json(responseData);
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

