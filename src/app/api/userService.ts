// src/app/api/userService.ts
import { api } from '@/app/api/authConfig'; // 올바른 경로로 수정
import { UserResponse } from '@/types'; // User -> UserResponse로 수정
import axios from 'axios'; // axios 임포트

/**
 * UserUpdateRequest DTO와 일치하는 타입
 * 백엔드의 UserUpdateRequest.java 와 필드를 맞춥니다.
 */
export interface UserUpdateRequest {
  name?: string;
  contact?: string;
  newPassword?: string;
  // VENDOR 전용 필드
  companyName?: string;
  businessRegistrationNumber?: string;
  businessLicenseUrl?: string;
  serviceAreas?: string; // 콤마로 구분된 문자열
}

/**
 * 현재 인증된 사용자의 프로필 정보를 업데이트합니다.
 * @param data - 업데이트할 사용자 정보
 * @returns 업데이트된 사용자 정보
 */
export const updateMyProfile = async (data: UserUpdateRequest): Promise<UserResponse> => {
  try {
    // [백엔드 연동] PUT /api/v1/users/my
    const response = await api.put<UserResponse>('/users/my', data);
    console.log('Profile updated successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error updating user profile:', error);
    // Axios 에러인 경우, 에러 응답에서 메시지를 추출하여 throw
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.message || '프로필 업데이트에 실패했습니다.');
    }
    // 그 외 에러
    throw new Error('프로필 업데이트 중 알 수 없는 오류가 발생했습니다.');
  }
};

/**
 * 현재 인증된 사용자의 전체 프로필 정보를 조회합니다.
 * @returns 현재 사용자의 UserResponse 객체
 */
export const fetchMyProfile = async (): Promise<UserResponse> => {
  try {
    // [백엔드 연동] GET /api/v1/users/my
    const response = await api.get<UserResponse>('/users/my');
    console.log('Fetched user profile successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.message || '사용자 프로필 조회에 실패했습니다.');
    }
    throw new Error('사용자 프로필 조회 중 알 수 없는 오류가 발생했습니다.');
  }
};
