// /src/api/authService.ts

import { api, setAuthToken, removeAuthToken } from "./authConfig";
// @/types는 Next.js의 절대 경로 설정이 되어 있다는 가정 하에 사용합니다.
import {
  UserLoginRequest,
  UserLoginResponse,
  UserSignUpRequest,
  UserResponse,
} from "@/types";
import { fetchMyProfile } from "./userService";

/**
 * [POST /users/signup] 회원가입 요청
 */
export async function signUp(
  userData: UserSignUpRequest
): Promise<UserResponse> {
  try {
    // 백엔드 요청 본문 타입: UserSignUpRequest, 응답 본문 타입: UserResponse
    const response = await api.post<UserResponse>("/users/signup", userData);
    return response.data;
  } catch (error: any) {
    // 백엔드에서 던진 오류 메시지를 프론트엔드로 전달
    const message =
      error.response?.data?.message || "회원가입 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [POST /users/login] 로그인, JWT 토큰 획득, 그리고 전체 프로필 정보 조회
 */
export async function login(
  loginData: UserLoginRequest
): Promise<UserResponse> { // 반환 타입을 UserResponse로 변경
  try {
    // 1. 로그인 요청으로 토큰 획득
    const loginResponse = await api.post<UserLoginResponse>(
      "/users/login",
      loginData
    );

    const { token } = loginResponse.data;

    // 2. 토큰을 로컬 저장소에 저장 (다음 요청부터 사용됨)
    setAuthToken(token);

    // 3. 토큰을 사용하여 전체 사용자 프로필 정보 조회
    const userProfile = await fetchMyProfile();

    return userProfile; // 전체 프로필 반환

  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      "이메일 또는 비밀번호가 올바르지 않습니다.";
    throw new Error(message);
  }
}

/**
 * 로그아웃 처리
 */
export function logout() {
  removeAuthToken();
  console.log("로그아웃 처리 완료");
}
