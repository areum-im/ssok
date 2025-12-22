import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ESLint 오류를 빌드 시 무시 (경고만 표시)
  eslint: {
    ignoreDuringBuilds: true,
  },
  // TypeScript 타입 체크를 빌드 시 무시
  typescript: {
    ignoreBuildErrors: true,
  },
  // 압축 설정 비활성화 (ERR_CONTENT_DECODING_FAILED 방지 시도)
  compress: false,
  // Android 에뮬레이터에서의 접근 허용
  allowedDevOrigins: ['http://10.0.2.2:3000', 'http://10.0.2.2'],
  // 백엔드 API 요청을 위한 프록시 설정
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        // Spring Boot 백엔드 서버 (8080 포트)
        destination: "http://127.0.0.1:8080/api/v1/:path*",
      },
      {
        source: "/api/:path*",
        // FastAPI 서버 (8000 포트) - Gemini AI 분석
        destination: "http://127.0.0.1:8000/api/:path*",
      },
    ];
  },
  // 웹뷰 접근을 위한 CORS 헤더 설정
  async headers() {
    return [
      {
        // 모든 경로에 CORS 헤더 적용
        source: '/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: '*' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'unsafe-none' },
          { key: 'Cross-Origin-Opener-Policy', value: 'unsafe-none' },
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
