import { api } from './authConfig';
import { AuthUser } from '@/context/AuthContext';

// 백엔드의 UserUpdateRequest DTO와 일치해야 합니다.
export interface UserUpdateRequest {
  name?: string;
  nickname?: string;
  contact?: string;
  password?: string;
  profileImageUrl?: string; // 프로필 이미지 URL 필드 추가
}

/**
 * [GET /users/my] 현재 로그인된 사용자의 프로필 정보를 가져옵니다.
 */
export const fetchMyProfile = async (): Promise<AuthUser> => {
  try {
    const response = await api.get<AuthUser>('/users/my');
    return response.data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
};

/**
 * [PUT /users/my] 현재 로그인된 사용자의 프로필 정보를 업데이트합니다.
 */
export const updateMyProfile = async (payload: UserUpdateRequest): Promise<AuthUser> => {
  try {
    const response = await api.put<AuthUser>('/users/my', payload);
    return response.data;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

/**
 * [DELETE /users/my] 현재 로그인된 사용자를 탈퇴 처리합니다.
 */
export const deleteMyAccount = async (): Promise<void> => {
  try {
    await api.delete('/users/my');
  } catch (error) {
    console.error('Error deleting user account:', error);
    throw error;
  }
};

/**
 * [POST /users/my/profile-image] 프로필 이미지를 업로드하고 URL을 반환합니다.
 * @param imageFile 업로드할 이미지 파일
 * @returns 업로드된 이미지의 URL
 */
export const uploadProfileImage = async (imageFile: File): Promise<string> => {
  const formData = new FormData();
  formData.append('profileImage', imageFile);

  try {
    const response = await api.post<{ imageUrl: string }>('/users/my/profile-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.imageUrl;
  } catch (error) {
    console.error('Error uploading profile image:', error);
    throw new Error('프로필 이미지 업로드에 실패했습니다.');
  }
};