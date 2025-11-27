// /src/api/authConfig.ts

import axios, { InternalAxiosRequestConfig } from "axios";

const BASE_URL = "http://localhost:8080/api/v1";
const isClient = typeof window !== "undefined";

// ===============================================
// 1. JWT 토큰 관리 함수
// ===============================================
function getAuthToken(): string | null {
  return isClient ? localStorage.getItem("jwtToken") : null;
}

function setAuthToken(token: string): void {
  if (isClient) {
    localStorage.setItem("jwtToken", token);
  }
}

function removeAuthToken(): void {
  if (isClient) {
    localStorage.removeItem("jwtToken");
  }
}

// ===============================================
// 2. Axios 인스턴스 및 인터셉터 설정
// ===============================================

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// 요청 인터셉터: 모든 요청 전에 JWT 토큰을 헤더에 추가
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 401 응답 시 자동 로그아웃 처리 인터셉터 (선택적)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("401 Unauthorized 응답 감지. 토큰을 제거합니다.");
      removeAuthToken();
      // TODO: Next.js router를 사용하여 로그인 페이지로 리디렉션 처리
    }
    return Promise.reject(error);
  }
);

// ===============================================
// 3. 공개 API용 Axios 인스턴스 (인증 불필요)
// ===============================================

const publicApi = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// 공개 API는 401 에러 시 자동 로그아웃 처리 안 함
publicApi.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export { api, publicApi, setAuthToken, removeAuthToken, getAuthToken };
