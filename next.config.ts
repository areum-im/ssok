import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 백엔드 API 요청을 위한 프록시 설정
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        // 백엔드 서버 주소입니다. (기본값: http://localhost:8080)
        destination: "http://localhost:8080/api/v1/:path*",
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
