// src/app/api/favoriteService.ts

import { api } from './authConfig';
import { FavoriteResponse } from '@/types';

/**
 * GET /api/v1/favorites/my - 내 찜 목록 조회
 */
export const getMyFavorites = async (): Promise<FavoriteResponse[]> => {
  try {
    const response = await api.get<FavoriteResponse[]>('/favorites/my');
    return response.data;
  } catch (error: any) {
    const message = error.response?.data?.message || '찜 목록 조회 중 오류가 발생했습니다.';
    console.error('Get My Favorites Error:', error);
    throw new Error(message);
  }
};

/**
 * POST /api/v1/favorites/{partnerId} - 찜 추가
 */
export const addFavorite = async (partnerId: string): Promise<void> => {
  try {
    await api.post(`/favorites/${partnerId}`);
  } catch (error: any) {
    const message = error.response?.data?.message || '찜 추가 중 오류가 발생했습니다.';
    console.error('Add Favorite Error:', error);
    throw new Error(message);
  }
};

/**
 * DELETE /api/v1/favorites/{partnerId} - 찜 제거
 */
export const removeFavorite = async (partnerId: string): Promise<void> => {
  try {
    await api.delete(`/favorites/${partnerId}`);
  } catch (error: any) {
    const message = error.response?.data?.message || '찜 제거 중 오류가 발생했습니다.';
    console.error('Remove Favorite Error:', error);
    throw new Error(message);
  }
};
